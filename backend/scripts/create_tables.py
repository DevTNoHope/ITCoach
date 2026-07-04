import boto3
import time

dynamodb = boto3.client('dynamodb', region_name='ap-southeast-1')

tables_to_create = [
    # Bảng 1: itcoach-users
    {
        'TableName': 'itcoach-users',
        'KeySchema': [
            {'AttributeName': 'userId', 'KeyType': 'HASH'}
        ],
        'AttributeDefinitions': [
            {'AttributeName': 'userId', 'AttributeType': 'S'}
        ],
        'BillingMode': 'PAY_PER_REQUEST'
    },
    # Bảng 2: itcoach-questions
    {
        'TableName': 'itcoach-questions',
        'KeySchema': [
            {'AttributeName': 'questionId', 'KeyType': 'HASH'}
        ],
        'AttributeDefinitions': [
            {'AttributeName': 'questionId', 'AttributeType': 'S'},
            {'AttributeName': 'category', 'AttributeType': 'S'}
        ],
        'GlobalSecondaryIndexes': [
            {
                'IndexName': 'category-index',
                'KeySchema': [
                    {'AttributeName': 'category', 'KeyType': 'HASH'}
                ],
                'Projection': {'ProjectionType': 'ALL'}
            }
        ],
        'BillingMode': 'PAY_PER_REQUEST'
    },
    # Bảng 3: itcoach-sessions
    {
        'TableName': 'itcoach-sessions',
        'KeySchema': [
            {'AttributeName': 'sessionId', 'KeyType': 'HASH'}
        ],
        'AttributeDefinitions': [
            {'AttributeName': 'sessionId', 'AttributeType': 'S'},
            {'AttributeName': 'userId', 'AttributeType': 'S'}
        ],
        'GlobalSecondaryIndexes': [
            {
                'IndexName': 'userId-index',
                'KeySchema': [
                    {'AttributeName': 'userId', 'KeyType': 'HASH'}
                ],
                'Projection': {'ProjectionType': 'ALL'}
            }
        ],
        'BillingMode': 'PAY_PER_REQUEST'
    },
    # Bảng 4: itcoach-answers
    {
        'TableName': 'itcoach-answers',
        'KeySchema': [
            {'AttributeName': 'answerId', 'KeyType': 'HASH'}
        ],
        'AttributeDefinitions': [
            {'AttributeName': 'answerId', 'AttributeType': 'S'},
            {'AttributeName': 'sessionId', 'AttributeType': 'S'}
        ],
        'GlobalSecondaryIndexes': [
            {
                'IndexName': 'sessionId-index',
                'KeySchema': [
                    {'AttributeName': 'sessionId', 'KeyType': 'HASH'}
                ],
                'Projection': {'ProjectionType': 'ALL'}
            }
        ],
        'BillingMode': 'PAY_PER_REQUEST'
    },
    # Bảng 5: itcoach-history
    {
        'TableName': 'itcoach-history',
        'KeySchema': [
            {'AttributeName': 'userId', 'KeyType': 'HASH'},
            {'AttributeName': 'timestamp', 'KeyType': 'RANGE'}
        ],
        'AttributeDefinitions': [
            {'AttributeName': 'userId', 'AttributeType': 'S'},
            {'AttributeName': 'timestamp', 'AttributeType': 'S'}
        ],
        'BillingMode': 'PAY_PER_REQUEST'
    }
]

def create_all_tables():
    # Lấy danh sách bảng hiện tại
    try:
        existing_tables = dynamodb.list_tables()['TableNames']
    except Exception as e:
        print(f"Error checking existing tables: {str(e)}")
        print("Please verify AWS credentials and connectivity.")
        return

    print("Existing tables:", existing_tables)

    for table_config in tables_to_create:
        table_name = table_config['TableName']
        if table_name in existing_tables:
            print(f"Table '{table_name}' already exists. Skipping creation.")
            continue
            
        print(f"Creating table '{table_name}'...")
        try:
            dynamodb.create_table(**table_config)
            print(f"Successfully initiated creation for table '{table_name}'.")
        except Exception as e:
            print(f"Error creating table '{table_name}': {str(e)}")

    # Chờ các bảng chuyển sang trạng thái ACTIVE
    print("Waiting for tables to become ACTIVE...")
    for table_config in tables_to_create:
        table_name = table_config['TableName']
        while True:
            try:
                status = dynamodb.describe_table(TableName=table_name)['Table']['TableStatus']
                if status == 'ACTIVE':
                    print(f"Table '{table_name}' is ACTIVE.")
                    break
                else:
                    print(f"Table '{table_name}' is {status}. Waiting 2 seconds...")
                    time.sleep(2)
            except Exception as e:
                # Nếu bảng chưa được tạo hoặc lỗi khác
                time.sleep(2)

    print("All tables are successfully configured and ACTIVE!")

if __name__ == "__main__":
    create_all_tables()
