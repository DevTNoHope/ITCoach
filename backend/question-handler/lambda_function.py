import json
import boto3
import os
import decimal

class DecimalEncoder(json.JSONEncoder):
    def default(self, o):
        if isinstance(o, decimal.Decimal):
            if o % 1 == 0:
                return int(o)
            return float(o)
        return super(DecimalEncoder, self).default(o)

dynamodb = boto3.resource('dynamodb', region_name=os.environ.get('REGION', 'ap-southeast-1'))
TABLE_NAME_QUESTIONS = os.environ.get('DYNAMODB_TABLE_QUESTIONS', 'itcoach-questions')
TABLE_NAME_TOPICS = os.environ.get('DYNAMODB_TABLE_TOPICS', 'itcoach-topics')

questions_table = dynamodb.Table(TABLE_NAME_QUESTIONS)
topics_table = dynamodb.Table(TABLE_NAME_TOPICS)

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
        # 1. Fetch questions
        query_params = event.get('queryStringParameters') or {}
        category = query_params.get('category')
        
        questions = []
        if category:
            response = questions_table.query(
                IndexName='category-index',
                KeyConditionExpression=boto3.dynamodb.conditions.Key('category').eq(category)
            )
            questions = response.get('Items', [])
        else:
            response = questions_table.scan()
            questions = response.get('Items', [])
            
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
                'options': q.get('options')
            })
            
        # 2. Fetch topics (dynamically from DynamoDB)
        topics = []
        try:
            topics_response = topics_table.scan()
            topics = topics_response.get('Items', [])
            # Sắp xếp theo specialty và order
            topics = sorted(topics, key=lambda x: (x.get('specialty', ''), x.get('order', 99)))
        except Exception as te:
            print("Error scanning topics table:", str(te))
            
        return {
            'statusCode': 200,
            'headers': headers,
            'body': json.dumps({
                'questions': formatted_questions,
                'topics': topics
            }, cls=DecimalEncoder)
        }
        
    except Exception as e:
        print("Error fetching questions:", str(e))
        return {
            'statusCode': 500,
            'headers': headers,
            'body': json.dumps({'message': 'Internal Server Error', 'error': str(e)}, cls=DecimalEncoder)
        }

