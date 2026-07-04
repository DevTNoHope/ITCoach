import json
import boto3
import os
import datetime

# Khởi tạo DynamoDB client
dynamodb = boto3.resource('dynamodb')
TABLE_NAME = os.environ.get('DYNAMODB_TABLE_USERS', 'itcoach-users')
table = dynamodb.Table(TABLE_NAME)

def lambda_handler(event, context):
    print("Received event:", json.dumps(event))
    
    # Thiết lập headers hỗ trợ CORS
    headers = {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type,Authorization',
        'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
    }
    
    # Xử lý preflight OPTIONS request
    if event.get('httpMethod') == 'OPTIONS':
        return {
            'statusCode': 200,
            'headers': headers,
            'body': ''
        }
        
    try:
        # Lấy body từ API Gateway request
        body_str = event.get('body')
        if not body_str:
            return {
                'statusCode': 400,
                'headers': headers,
                'body': json.dumps({'message': 'Missing request body'})
            }
            
        body = json.loads(body_str)
        user_id = body.get('userId')
        email = body.get('email')
        name = body.get('name', '')
        avatar = body.get('avatar', 'avatar-01') # avatar mặc định là avatar-01
        
        if not user_id:
            return {
                'statusCode': 400,
                'headers': headers,
                'body': json.dumps({'message': 'userId is required'})
            }
            
        timestamp = datetime.datetime.utcnow().isoformat()
        
        # Kiểm tra xem user đã tồn tại trong DB chưa
        response = table.get_item(Key={'userId': user_id})
        user_item = response.get('Item')
        
        if user_item:
            print(f"User {user_id} exists. Updating name and avatar...")
            # Cập nhật thông tin mà không ghi đè email và createdAt
            table.update_item(
                Key={'userId': user_id},
                UpdateExpression="set #nm = :nm, avatar = :av, updatedAt = :ua",
                ExpressionAttributeNames={'#nm': 'name'},
                ExpressionAttributeValues={
                    ':nm': name,
                    ':av': avatar,
                    ':ua': timestamp
                }
            )
        else:
            print(f"User {user_id} does not exist. Creating new record...")
            if not email:
                return {
                    'statusCode': 400,
                    'headers': headers,
                    'body': json.dumps({'message': 'email is required to create new user'})
                }
            # Tạo mới hoàn toàn
            table.put_item(
                Item={
                    'userId': user_id,
                    'email': email,
                    'name': name,
                    'avatar': avatar,
                    'createdAt': timestamp,
                    'updatedAt': timestamp
                }
            )
            
        return {
            'statusCode': 200,
            'headers': headers,
            'body': json.dumps({
                'message': 'User synchronized successfully',
                'userId': user_id,
                'name': name,
                'avatar': avatar
            })
        }
        
    except Exception as e:
        print("Error synchronizing user:", str(e))
        return {
            'statusCode': 500,
            'headers': headers,
            'body': json.dumps({'message': 'Internal Server Error', 'error': str(e)})
        }
