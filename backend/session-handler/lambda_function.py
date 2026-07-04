import json
import boto3
import uuid
import os
import datetime

dynamodb = boto3.resource('dynamodb', region_name=os.environ.get('REGION', 'ap-southeast-1'))
TABLE_NAME_SESSIONS = os.environ.get('DYNAMODB_TABLE_SESSIONS', 'itcoach-sessions')
sessions_table = dynamodb.Table(TABLE_NAME_SESSIONS)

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
        # Lấy userId từ Cognito Claims
        authorizer = event.get('requestContext', {}).get('authorizer', {})
        claims = authorizer.get('claims', {})
        user_id = claims.get('sub') or claims.get('username')
        
        body_str = event.get('body')
        body = json.loads(body_str) if body_str else {}
        
        category = body.get('category', 'general')
        
        if not user_id:
            user_id = body.get('userId', 'test-user-id')
            
        # Tạo sessionId mới
        session_id = f"sess-{uuid.uuid4().hex[:12]}"
        timestamp = datetime.datetime.utcnow().isoformat()
        
        # Ghi nhận session vào DynamoDB
        sessions_table.put_item(
            Item={
                'sessionId': session_id,
                'userId': user_id,
                'category': category,
                'status': 'STARTED',
                'createdAt': timestamp,
                'updatedAt': timestamp
            }
        )
        
        return {
            'statusCode': 200,
            'headers': headers,
            'body': json.dumps({
                'sessionId': session_id,
                'message': 'Interview session started'
            })
        }
        
    except Exception as e:
        print("Error creating session:", str(e))
        return {
            'statusCode': 500,
            'headers': headers,
            'body': json.dumps({'message': 'Internal Server Error', 'error': str(e)})
        }
