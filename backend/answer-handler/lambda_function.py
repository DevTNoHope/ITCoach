import json
import boto3
import uuid
import os
import datetime

# Khởi tạo các AWS Client
s3_client = boto3.client('s3', region_name=os.environ.get('REGION', 'ap-southeast-1'))
dynamodb = boto3.resource('dynamodb', region_name=os.environ.get('REGION', 'ap-southeast-1'))
sqs_client = boto3.client('sqs', region_name=os.environ.get('REGION', 'ap-southeast-1'))

# Tên các tài nguyên lấy từ Environment Variables
BUCKET_NAME = os.environ.get('S3_AUDIO_BUCKET', 'itcoach-audio-upload')
TABLE_NAME_ANSWERS = os.environ.get('DYNAMODB_TABLE_ANSWERS', 'itcoach-answers')
TABLE_NAME_SESSIONS = os.environ.get('DYNAMODB_TABLE_SESSIONS', 'itcoach-sessions')
SQS_QUEUE_URL = os.environ.get('SQS_QUEUE_URL')

answers_table = dynamodb.Table(TABLE_NAME_ANSWERS)

def lambda_handler(event, context):
    print("Received event:", json.dumps(event))
    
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
        # Lấy userId từ Cognito Authorizer Claims
        # Nếu chạy qua test mock cục bộ không có authorizer, lấy từ body hoặc dùng mặc định
        authorizer = event.get('requestContext', {}).get('authorizer', {})
        claims = authorizer.get('claims', {})
        user_id = claims.get('sub') or claims.get('username')
        
        # Đọc dữ liệu từ body request
        body_str = event.get('body')
        if not body_str:
            return {
                'statusCode': 400,
                'headers': headers,
                'body': json.dumps({'message': 'Missing request body'})
            }
            
        body = json.loads(body_str)
        session_id = body.get('sessionId')
        question_id = body.get('questionId')
        
        if not session_id or not question_id:
            return {
                'statusCode': 400,
                'headers': headers,
                'body': json.dumps({'message': 'sessionId and questionId are required'})
            }
            
        # Nếu chạy test offline không có authen, gán tạm test-user
        if not user_id:
            user_id = body.get('userId', 'test-user-id')
            
        # 1. Tạo answerId duy nhất
        answer_id = f"ans-{uuid.uuid4().hex[:12]}"
        
        # 2. Tạo S3 key để lưu file ghi âm
        s3_key = f"uploads/{user_id}/{session_id}/{answer_id}.webm"
        
        # 3. Tạo S3 Presigned URL cho Client tải file lên (phương thức PUT)
        presigned_url = s3_client.generate_presigned_url(
            ClientMethod='put_object',
            Params={
                'Bucket': BUCKET_NAME,
                'Key': s3_key,
                'ContentType': 'audio/webm'
            },
            ExpiresIn=300 # Có hiệu lực trong 5 phút
        )
        
        # 4. Ghi nhận thông tin câu trả lời dạng PENDING vào DynamoDB
        timestamp = datetime.datetime.utcnow().isoformat()
        answers_table.put_item(
            Item={
                'answerId': answer_id,
                'sessionId': session_id,
                'userId': user_id,
                'questionId': question_id,
                's3Key': s3_key,
                'status': 'PENDING',
                'createdAt': timestamp,
                'updatedAt': timestamp
            }
        )
        
        # 5. Đẩy tin nhắn vào hàng đợi SQS để Lambda Worker xử lý AI bất đồng bộ
        if SQS_QUEUE_URL:
            message_body = {
                'action': 'PROCESS_AI_EVALUATION',
                'userId': user_id,
                'sessionId': session_id,
                'answerId': answer_id,
                'questionId': question_id,
                's3Key': s3_key,
                'timestamp': timestamp
            }
            sqs_client.send_message(
                QueueUrl=SQS_QUEUE_URL,
                MessageBody=json.dumps(message_body)
            )
            print(f"Sent message to SQS Queue: {answer_id}")
        else:
            print("Warning: SQS_QUEUE_URL env is missing. Message not sent.")
            
        return {
            'statusCode': 200,
            'headers': headers,
            'body': json.dumps({
                'answerId': answer_id,
                'presignedUrl': presigned_url
            })
        }
        
    except Exception as e:
        print("Error handling answer:", str(e))
        return {
            'statusCode': 500,
            'headers': headers,
            'body': json.dumps({'message': 'Internal Server Error', 'error': str(e)})
        }
