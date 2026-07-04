import boto3
import time

dynamodb = boto3.client('dynamodb', region_name='ap-southeast-1')

additional_tables = [
    # Bảng 1: itcoach-topics (Lưu chủ đề theo từng chuyên ngành)
    {
        'TableName': 'itcoach-topics',
        'KeySchema': [
            {'AttributeName': 'specialty', 'KeyType': 'HASH'},  # e.g., 'frontend', 'backend'
            {'AttributeName': 'topicId', 'KeyType': 'RANGE'}   # e.g., 'topic-fe-js'
        ],
        'AttributeDefinitions': [
            {'AttributeName': 'specialty', 'AttributeType': 'S'},
            {'AttributeName': 'topicId', 'AttributeType': 'S'}
        ],
        'BillingMode': 'PAY_PER_REQUEST'
    },
    # Bảng 2: itcoach-quiz-attempts (Lưu lịch sử ôn tập & Spaced Repetition cho từng câu hỏi)
    {
        'TableName': 'itcoach-quiz-attempts',
        'KeySchema': [
            {'AttributeName': 'userId', 'KeyType': 'HASH'},
            {'AttributeName': 'questionId', 'KeyType': 'RANGE'}
        ],
        'AttributeDefinitions': [
            {'AttributeName': 'userId', 'AttributeType': 'S'},
            {'AttributeName': 'questionId', 'AttributeType': 'S'}
        ],
        'BillingMode': 'PAY_PER_REQUEST'
    },
    # Bảng 3: itcoach-gamification (Lưu XP, Level, Streak và hỗ trợ GSI lấy Bảng xếp hạng)
    {
        'TableName': 'itcoach-gamification',
        'KeySchema': [
            {'AttributeName': 'userId', 'KeyType': 'HASH'}
        ],
        'AttributeDefinitions': [
            {'AttributeName': 'userId', 'AttributeType': 'S'},
            {'AttributeName': 'leaderboardPartition', 'AttributeType': 'S'},
            {'AttributeName': 'xp', 'AttributeType': 'N'}
        ],
        'GlobalSecondaryIndexes': [
            {
                'IndexName': 'leaderboard-index',
                'KeySchema': [
                    {'AttributeName': 'leaderboardPartition', 'KeyType': 'HASH'},
                    {'AttributeName': 'xp', 'KeyType': 'RANGE'}
                ],
                'Projection': {
                    'ProjectionType': 'ALL'
                }
            }
        ],
        'BillingMode': 'PAY_PER_REQUEST'
    }
]

def create_tables():
    try:
        existing_tables = dynamodb.list_tables()['TableNames']
    except Exception as e:
        print(f"Error checking existing tables: {str(e)}")
        print("Please verify AWS credentials and connectivity.")
        return

    print("Existing tables:", existing_tables)

    created_any = False
    for table_config in additional_tables:
        table_name = table_config['TableName']
        if table_name in existing_tables:
            print(f"Table '{table_name}' already exists. Skipping.")
            continue
            
        print(f"Creating table '{table_name}'...")
        try:
            dynamodb.create_table(**table_config)
            print(f"Successfully initiated creation for '{table_name}'.")
            created_any = True
        except Exception as e:
            print(f"Error creating table '{table_name}': {str(e)}")

    if created_any:
        print("Waiting for new tables to become ACTIVE...")
        for table_config in additional_tables:
            table_name = table_config['TableName']
            # Kiểm tra nếu bảng vừa được tạo thì mới chờ
            if table_name not in existing_tables:
                while True:
                    try:
                        status = dynamodb.describe_table(TableName=table_name)['Table']['TableStatus']
                        if status == 'ACTIVE':
                            print(f"Table '{table_name}' is ACTIVE.")
                            break
                        else:
                            print(f"Table '{table_name}' is {status}. Waiting 2 seconds...")
                            time.sleep(2)
                    except Exception:
                        time.sleep(2)
    print("DynamoDB initialization completed successfully!")

if __name__ == "__main__":
    create_tables()
