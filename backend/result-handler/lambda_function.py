import json
import boto3
import os
from decimal import Decimal

dynamodb = boto3.resource('dynamodb', region_name=os.environ.get('REGION', 'ap-southeast-1'))

TABLE_NAME_ANSWERS = os.environ.get('DYNAMODB_TABLE_ANSWERS', 'itcoach-answers')
TABLE_NAME_HISTORY = os.environ.get('DYNAMODB_TABLE_HISTORY', 'itcoach-history')

answers_table = dynamodb.Table(TABLE_NAME_ANSWERS)
history_table = dynamodb.Table(TABLE_NAME_HISTORY)
gamification_table = dynamodb.Table(os.environ.get('DYNAMODB_TABLE_GAMIFICATION', 'itcoach-gamification'))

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
    
    if event.get('httpMethod') == 'OPTIONS':
        return {
            'statusCode': 200,
            'headers': headers,
            'body': ''
        }
        
    try:
        # Lấy userId từ Cognito Claims an toàn
        request_context = event.get('requestContext') or {}
        authorizer = request_context.get('authorizer') or {}
        claims = authorizer.get('claims') or {}
        user_id = claims.get('sub') or claims.get('username')
        
        query_params = event.get('queryStringParameters') or {}
        session_id = query_params.get('sessionId')
        
        # 1. Nếu không truyền sessionId -> Lấy lịch sử phỏng vấn của user (summary) + thông tin gamification
        if not session_id:
            if not user_id:
                # Nếu chạy test offline
                user_id = query_params.get('userId', 'test-user-id')
                
            print(f"Fetching history summary for user: {user_id}")
            response = history_table.query(
                KeyConditionExpression=boto3.dynamodb.conditions.Key('userId').eq(user_id)
            )
            history_items = response.get('Items', [])
            
            # Sắp xếp lịch sử theo timestamp giảm dần (mới nhất lên đầu)
            history_items.sort(key=lambda x: x.get('timestamp', ''), reverse=True)
            
            # Lấy thông tin gamification
            gamification = {}
            try:
                g_response = gamification_table.get_item(Key={'userId': user_id})
                if g_response.get('Item'):
                    gamification = g_response.get('Item')
            except Exception as ge:
                print("Error fetching gamification for user history:", str(ge))
            
            return {
                'statusCode': 200,
                'headers': headers,
                'body': json.dumps({
                    'history': history_items,
                    'gamification': gamification
                }, cls=DecimalEncoder)
            }
            
        # 2. Nếu có truyền sessionId -> Lấy kết quả chấm điểm của session
        else:
            print(f"Fetching evaluation result for session: {session_id}")
            
            # Query answers_table bằng GSI sessionId-index
            response = answers_table.query(
                IndexName='sessionId-index',
                KeyConditionExpression=boto3.dynamodb.conditions.Key('sessionId').eq(session_id)
            )
            answers = response.get('Items', [])
            
            # Trả về danh sách câu trả lời
            return {
                'statusCode': 200,
                'headers': headers,
                'body': json.dumps({
                    'answers': answers
                }, cls=DecimalEncoder)
            }
            
    except Exception as e:
        print("Error fetching results:", str(e))
        return {
            'statusCode': 500,
            'headers': headers,
            'body': json.dumps({'message': 'Internal Server Error', 'error': str(e)}, cls=DecimalEncoder)
        }
