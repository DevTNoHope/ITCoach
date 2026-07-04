import json
import boto3
import os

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
        
        if not user_id or not email:
            return {
                'statusCode': 400,
                'headers': headers,
                'body': json.dumps({'message': 'userId and email are required fields'})
            }
            
        # Ghi dữ liệu người dùng vào DynamoDB
        # Nếu đã tồn tại, sẽ cập nhật (overwrite)
        table.put_item(
            Item={
                'userId': user_id,
                'email': email,
                'name': name,
                'createdAt': boto3.resource('dynamodb').meta.client.generate_presigned_url.__self__._endpoint.host # (hoặc tạo timestamp ở python)
            }
        )
        
        # Tạo timestamp đơn giản bằng cách dùng ISO format
        import datetime
        timestamp = datetime.datetime.utcnow().isoformat()
        
        table.put_item(
            Item={
                'userId': user_id,
                'email': email,
                'name': name,
                'createdAt': timestamp,
                'updatedAt': timestamp
            }
        )
        
        return {
            'statusCode': 200,
            'headers': headers,
            'body': json.dumps({
                'message': 'User synchronized successfully',
                'userId': user_id
            })
        }
        
    except Exception as e:
        print("Error synchronizing user:", str(e))
        return {
            'statusCode': 500,
            'headers': headers,
            'body': json.dumps({'message': 'Internal Server Error', 'error': str(e)})
        }
