import json
import boto3
import uuid
import os
import datetime
import random
from boto3.dynamodb.conditions import Key

dynamodb = boto3.resource('dynamodb', region_name=os.environ.get('REGION', 'ap-southeast-1'))
TABLE_NAME_SESSIONS = os.environ.get('DYNAMODB_TABLE_SESSIONS', 'itcoach-sessions')
TABLE_NAME_QUESTIONS = os.environ.get('DYNAMODB_TABLE_QUESTIONS', 'itcoach-questions')

sessions_table = dynamodb.Table(TABLE_NAME_SESSIONS)
questions_table = dynamodb.Table(TABLE_NAME_QUESTIONS)

def lambda_handler(event, context):
    print("Received event:", json.dumps(event))
    
    headers = {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type,Authorization',
        'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
    }
    
    if event.get('httpMethod') == 'OPTIONS':
        return {
            'statusCode': 200,
            'headers': headers,
            'body': ''
        }
        
    try:
        # Lấy userId từ Cognito Claims an toàn chống crash
        request_context = event.get('requestContext') or {}
        authorizer = request_context.get('authorizer') or {}
        claims = authorizer.get('claims') or {}
        user_id = claims.get('sub') or claims.get('username')
        
        # Tự động parse body cho cả Proxy và Non-Proxy Integration
        if isinstance(event.get('body'), str):
            body = json.loads(event['body'])
        else:
            body = event if isinstance(event, dict) else {}
            
        category = body.get('category', 'general')
        session_type = body.get('type', 'SINGLE') # SINGLE hoặc MOCK
        question_count = int(body.get('questionCount', 3))
        
        if not user_id:
            user_id = body.get('userId', 'test-user-id')
            
        session_id = f"sess-{uuid.uuid4().hex[:12]}"
        timestamp = datetime.datetime.utcnow().isoformat()
        
        selected_questions = []
        
        # Nếu là phỏng vấn thử (Mock Interview) -> Lấy ngẫu nhiên bộ câu hỏi tự luận (ESSAY)
        if session_type == 'MOCK':
            # Ngẫu nhiên chọn từ 3 đến 5 câu hỏi
            question_count = random.randint(3, 5)
            print(f"Selecting {question_count} random essay questions for category {category}...")
            # Query GSI category-index
            response = questions_table.query(
                IndexName='category-index',
                KeyConditionExpression=Key('category').eq(category)
            )
            all_questions = response.get('Items', [])
            
            # Lọc chỉ lấy câu hỏi tự luận (ESSAY)
            essay_questions = [q for q in all_questions if q.get('type', 'ESSAY') == 'ESSAY']
            
            if len(essay_questions) > 0:
                # Random chọn ra các câu hỏi
                sample_size = min(question_count, len(essay_questions))
                chosen = random.sample(essay_questions, sample_size)
                
                # Sắp xếp hoặc map để lưu và trả về
                for q in chosen:
                    selected_questions.append({
                        'questionId': q.get('questionId'),
                        'title': q.get('title'),
                        'difficulty': q.get('difficulty'),
                        'suggestedDuration': int(q.get('suggestedDuration', 120))
                    })
            else:
                print("No essay questions found in this category. Falling back to single question logic.")
        
        # Lập danh sách ID câu hỏi lưu vết vào session
        question_ids = [q['questionId'] for q in selected_questions]
        
        # Ghi nhận session vào DynamoDB
        session_item = {
            'sessionId': session_id,
            'userId': user_id,
            'category': category,
            'type': session_type,
            'questionsList': question_ids,
            'currentQuestionIndex': 0,
            'status': 'STARTED',
            'createdAt': timestamp,
            'updatedAt': timestamp
        }
        
        sessions_table.put_item(Item=session_item)
        
        return {
            'statusCode': 200,
            'headers': headers,
            'body': json.dumps({
                'sessionId': session_id,
                'message': 'Interview session started successfully',
                'type': session_type,
                'questions': selected_questions
            })
        }
        
    except Exception as e:
        print("Error creating session:", str(e))
        return {
            'statusCode': 500,
            'headers': headers,
            'body': json.dumps({'message': 'Internal Server Error', 'error': str(e)})
        }
