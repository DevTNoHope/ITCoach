import json
import boto3
import os

dynamodb = boto3.resource('dynamodb', region_name=os.environ.get('REGION', 'ap-southeast-1'))
TABLE_NAME_QUESTIONS = os.environ.get('DYNAMODB_TABLE_QUESTIONS', 'itcoach-questions')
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
        # Lấy query parameters (nếu có filter theo category)
        query_params = event.get('queryStringParameters') or {}
        category = query_params.get('category')
        
        questions = []
        
        if category:
            # Query bằng GSI category-index
            response = questions_table.query(
                IndexName='category-index',
                KeyConditionExpression=boto3.dynamodb.conditions.Key('category').eq(category)
            )
            questions = response.get('Items', [])
        else:
            # Scan toàn bộ bảng nếu không truyền category (thích hợp cho quy mô ban đầu)
            response = questions_table.scan()
            questions = response.get('Items', [])
            
        # Format lại dữ liệu trả về và giữ các trường cần thiết cho Study Mode & Quiz
        formatted_questions = []
        for q in questions:
            formatted_questions.append({
                'questionId': q.get('questionId'),
                'category': q.get('category'),
                'title': q.get('title'),
                'difficulty': q.get('difficulty'),
                'suggestedDuration': int(q.get('suggestedDuration', 120)),
                'sampleAnswer': q.get('sampleAnswer'),
                'type': q.get('type'),
                'topicId': q.get('topicId'),
                'options': q.get('options') # hỗ trợ nhận diện trắc nghiệm
            })
            
        return {
            'statusCode': 200,
            'headers': headers,
            'body': json.dumps({
                'questions': formatted_questions
            })
        }
        
    except Exception as e:
        print("Error fetching questions:", str(e))
        return {
            'statusCode': 500,
            'headers': headers,
            'body': json.dumps({'message': 'Internal Server Error', 'error': str(e)})
        }
