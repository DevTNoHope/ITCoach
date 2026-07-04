import json
import boto3
import os
import datetime
from decimal import Decimal
from boto3.dynamodb.conditions import Key

dynamodb = boto3.resource('dynamodb', region_name=os.environ.get('REGION', 'ap-southeast-1'))

TABLE_NAME_QUESTIONS = os.environ.get('DYNAMODB_TABLE_QUESTIONS', 'itcoach-questions')
TABLE_NAME_ATTEMPTS = os.environ.get('DYNAMODB_TABLE_ATTEMPTS', 'itcoach-quiz-attempts')
TABLE_NAME_GAMIFICATION = os.environ.get('DYNAMODB_TABLE_GAMIFICATION', 'itcoach-gamification')

questions_table = dynamodb.Table(TABLE_NAME_QUESTIONS)
attempts_table = dynamodb.Table(TABLE_NAME_ATTEMPTS)
gamification_table = dynamodb.Table(TABLE_NAME_GAMIFICATION)

class DecimalEncoder(json.JSONEncoder):
    def default(self, o):
        if isinstance(o, Decimal):
            if o % 1 > 0:
                return float(o)
            else:
                return int(o)
        return super(DecimalEncoder, self).default(o)

def lambda_handler(event, context):
    print("Received event:", json.dumps(event))
    
    headers = {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type,Authorization',
        'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
    }
    
    # 1. Tự động nhận diện httpMethod (Hỗ trợ cả Proxy và Non-Proxy Integration)
    http_method = event.get('httpMethod')
    if not http_method:
        # Nếu là Non-Proxy, API Gateway chỉ gửi request body qua event
        if isinstance(event, dict) and ('answers' in event or 'topicId' in event):
            http_method = 'POST'
        else:
            http_method = 'GET'
            
    print(f"Detected HTTP Method: {http_method}")
    
    if http_method == 'OPTIONS':
        return {'statusCode': 200, 'headers': headers, 'body': ''}
        
    try:
        # 2. Lấy userId từ Cognito Claims an toàn chống crash
        request_context = event.get('requestContext') or {}
        authorizer = request_context.get('authorizer') or {}
        claims = authorizer.get('claims') or {}
        user_id = claims.get('sub') or claims.get('username') or event.get('userId') or 'test-user-id'
        
        # 3. XỬ LÝ GET /quiz (Lấy bộ câu hỏi)
        if http_method == 'GET':
            query_params = event.get('queryStringParameters') or {}
            category = query_params.get('category') or event.get('category')
            topic_id = query_params.get('topicId') or event.get('topicId')
            
            if not category:
                return {
                    'statusCode': 400, 
                    'headers': headers, 
                    'body': json.dumps({'message': 'Missing required parameter: category'})
                }
                
            print(f"Querying questions for category: {category}, topic: {topic_id}")
            response = questions_table.query(
                IndexName='category-index',
                KeyConditionExpression=Key('category').eq(category)
            )
            all_questions = response.get('Items', [])
            
            quizzes = []
            for q in all_questions:
                if q.get('type') == 'QUIZ':
                    if not topic_id or q.get('topicId') == topic_id:
                        quizzes.append({
                            'questionId': q.get('questionId'),
                            'category': q.get('category'),
                            'topicId': q.get('topicId'),
                            'type': q.get('type'),
                            'title': q.get('title'),
                            'difficulty': q.get('difficulty'),
                            'options': q.get('options'),
                            'multiSelect': q.get('multiSelect', False)
                        })
            
            import random
            random.shuffle(quizzes)
            quizzes = quizzes[:10]
            
            return {
                'statusCode': 200, 
                'headers': headers, 
                'body': json.dumps({'quizzes': quizzes}, cls=DecimalEncoder)
            }
            
        # 4. XỬ LÝ POST /quiz (Nộp bài làm)
        elif http_method == 'POST':
            # Tự động parse request body cho cả 2 loại Integration
            if isinstance(event.get('body'), str):
                body = json.loads(event['body'])
            else:
                body = event if isinstance(event, dict) else {}
                
            topic_id = body.get('topicId')
            user_answers = body.get('answers', {})
            
            if not user_answers:
                return {
                    'statusCode': 400, 
                    'headers': headers, 
                    'body': json.dumps({'message': 'Missing user answers in payload'})
                }
                
            print(f"Processing submission for user: {user_id}, topic: {topic_id}")
            total_questions = len(user_answers)
            correct_count = 0
            details = []
            xp_gained = 0
            today = datetime.date.today()
            
            for q_id, selected_indices in user_answers.items():
                q_response = questions_table.get_item(Key={'questionId': q_id})
                question = q_response.get('Item')
                if not question:
                    continue
                    
                correct_answers_raw = question.get('correctAnswers') or []
                correct_indices = [int(i) for i in correct_answers_raw]
                selected_indices = [int(i) for i in selected_indices]
                is_correct = sorted(correct_indices) == sorted(selected_indices)
                
                if is_correct:
                    correct_count += 1
                    quality = 5
                    xp_gained += 10
                else:
                    intersection = set(correct_indices).intersection(set(selected_indices))
                    quality = 3 if len(intersection) > 0 else 0
                    xp_gained += 3 if quality == 3 else 0
                
                details.append({
                    'questionId': q_id,
                    'isCorrect': is_correct,
                    'correctAnswers': correct_indices,
                    'title': question.get('title')
                })
                
                # --- SM-2 Spaced Repetition ---
                attempt_response = attempts_table.get_item(Key={'userId': user_id, 'questionId': q_id})
                attempt = attempt_response.get('Item')
                
                ease_factor = Decimal(str(attempt.get('easeFactor', '2.5'))) if attempt else Decimal('2.5')
                repetitions = int(attempt.get('repetitions', 0)) if attempt else 0
                interval = int(attempt.get('interval', 1)) if attempt else 1
                
                if quality < 3:
                    repetitions = 0
                    interval = 1
                else:
                    if repetitions == 0:
                        interval = 1
                    elif repetitions == 1:
                        interval = 6
                    else:
                        interval = int(round(interval * float(ease_factor)))
                    repetitions += 1
                
                q_diff = 5 - quality
                ease_factor = ease_factor + Decimal(str(0.1 - q_diff * (0.08 + q_diff * 0.02)))
                if ease_factor < Decimal('1.3'):
                    ease_factor = Decimal('1.3')
                
                next_review = today + datetime.timedelta(days=interval)
                attempts_table.put_item(
                    Item={
                        'userId': user_id,
                        'questionId': q_id,
                        'lastAttemptDate': datetime.datetime.utcnow().isoformat(),
                        'nextReviewDate': next_review.isoformat(),
                        'interval': interval,
                        'easeFactor': ease_factor,
                        'repetitions': repetitions
                    }
                )
            
            # --- Gamification (XP, Level, Streak) ---
            gamification_response = gamification_table.get_item(Key={'userId': user_id})
            gamification = gamification_response.get('Item')
            
            if not gamification:
                current_xp = xp_gained
                current_level = 1
                streak = 1
                last_active = today.isoformat()
            else:
                current_xp = int(gamification.get('xp', 0)) + xp_gained
                current_level = int(gamification.get('level', 1))
                streak = int(gamification.get('streak', 1))
                last_active = gamification.get('lastActiveDate', today.isoformat())
                
                last_active_date = datetime.date.fromisoformat(last_active)
                delta_days = (today - last_active_date).days
                if delta_days == 1:
                    streak += 1
                elif delta_days > 1:
                    streak = 1
                last_active = today.isoformat()
            
            new_level = int(current_xp / 150) + 1
            level_up = new_level > current_level
            
            gamification_table.put_item(
                Item={
                    'userId': user_id,
                    'leaderboardPartition': 'GLOBAL',
                    'xp': current_xp,
                    'level': new_level,
                    'streak': streak,
                    'lastActiveDate': last_active
                }
            )
            
            return {
                'statusCode': 200,
                'headers': headers,
                'body': json.dumps({
                    'correctCount': correct_count,
                    'totalQuestions': total_questions,
                    'xpGained': xp_gained,
                    'totalXp': current_xp,
                    'currentLevel': new_level,
                    'levelUp': level_up,
                    'streak': streak,
                    'details': details
                }, cls=DecimalEncoder)
            }
            
        # Fallback return rỗng nếu method không hợp lệ (Tránh lỗi trả về None)
        return {
            'statusCode': 405,
            'headers': headers,
            'body': json.dumps({'message': 'Method not allowed'})
        }
        
    except Exception as e:
        print("Error processing quiz request:", str(e))
        return {
            'statusCode': 500,
            'headers': headers,
            'body': json.dumps({'message': 'Internal Server Error', 'error': str(e)})
        }
