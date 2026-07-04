import json
import boto3
import os
from decimal import Decimal
from boto3.dynamodb.conditions import Key

# Khởi tạo DynamoDB
dynamodb = boto3.resource('dynamodb', region_name=os.environ.get('REGION', 'ap-southeast-1'))

TABLE_NAME_GAMIFICATION = os.environ.get('DYNAMODB_TABLE_GAMIFICATION', 'itcoach-gamification')
TABLE_NAME_USERS = os.environ.get('DYNAMODB_TABLE_USERS', 'itcoach-users')

gamification_table = dynamodb.Table(TABLE_NAME_GAMIFICATION)
users_table = dynamodb.Table(TABLE_NAME_USERS)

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
        # Lấy danh sách bảng xếp hạng (GET /leaderboard)
        # Sử dụng GSI 'leaderboard-index' sắp xếp theo điểm số giảm dần
        print("Querying leaderboard from DynamoDB...")
        response = gamification_table.query(
            IndexName='leaderboard-index',
            KeyConditionExpression=Key('leaderboardPartition').eq('GLOBAL'),
            ScanIndexForward=False, # Sắp xếp giảm dần (giá trị lớn nhất lên đầu)
            Limit=20 # Giới hạn lấy top 20
        )
        leaderboard_items = response.get('Items', [])
        
        # Để bảng xếp hạng hiển thị thân thiện, chúng ta sẽ truy vấn 
        # thông tin tên hiển thị (email/name) và avatar từ bảng 'itcoach-users'
        rich_leaderboard = []
        for index, item in enumerate(leaderboard_items):
            user_id = item.get('userId')
            display_name = f"User-{user_id[:6]}"  # Tên mặc định ẩn danh
            avatar = "avatar-01" # Avatar mặc định
            
            try:
                # Đọc thông tin user từ bảng itcoach-users
                user_response = users_table.get_item(Key={'userId': user_id})
                user_data = user_response.get('Item')
                if user_data:
                    name = user_data.get('name', '').strip()
                    email = user_data.get('email', '').strip()
                    avatar = user_data.get('avatar', 'avatar-01')
                    if name:
                        display_name = name
                    elif email and '@' in email:
                        parts = email.split('@')
                        name_part = parts[0]
                        domain_part = parts[1]
                        display_name = f"{name_part[:3]}***@{domain_part}" if len(name_part) > 3 else f"{name_part}***@{domain_part}"
            except Exception as ue:
                print(f"Error fetching user profile for {user_id}: {str(ue)}")
                
            rich_leaderboard.append({
                'rank': index + 1,
                'userId': user_id,
                'name': display_name,
                'avatar': avatar,
                'xp': item.get('xp'),
                'level': item.get('level'),
                'streak': item.get('streak')
            })
            
        return {
            'statusCode': 200,
            'headers': headers,
            'body': json.dumps({
                'leaderboard': rich_leaderboard
            }, cls=DecimalEncoder)
        }
        
    except Exception as e:
        print("Error fetching leaderboard:", str(e))
        return {
            'statusCode': 500,
            'headers': headers,
            'body': json.dumps({'message': 'Internal Server Error', 'error': str(e)})
        }
