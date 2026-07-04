import boto3

dynamodb = boto3.resource('dynamodb', region_name='ap-southeast-1')
topics_table = dynamodb.Table('itcoach-topics')
questions_table = dynamodb.Table('itcoach-questions')

# 1. DANH SÁCH CHỦ ĐỀ (TOPICS)
sample_topics = [
    # Frontend
    {
        "specialty": "frontend",
        "topicId": "topic-fe-html-css",
        "name": "HTML/CSS Fundamentals",
        "description": "Các kiến thức nền tảng về HTML5, CSS3, Flexbox, Grid và Responsive design.",
        "order": 1
    },
    {
        "specialty": "frontend",
        "topicId": "topic-fe-javascript",
        "name": "JavaScript Core & ES6+",
        "description": "Scope, Closure, Promise, Async/Await, DOM manipulation và ES6 features.",
        "order": 2
    },
    {
        "specialty": "frontend",
        "topicId": "topic-fe-react",
        "name": "React.js Framework",
        "description": "Virtual DOM, Component Lifecycle, Hooks, State Management (Redux/Zustand).",
        "order": 3
    },
    # Backend
    {
        "specialty": "backend",
        "topicId": "topic-be-oop-design",
        "name": "OOP & Design Patterns",
        "description": "Lập trình hướng đối tượng, nguyên lý SOLID và các Design Patterns phổ biến.",
        "order": 1
    },
    {
        "specialty": "backend",
        "topicId": "topic-be-api-rest",
        "name": "REST API Design",
        "description": "Thiết kế API chuẩn RESTful, HTTP status codes, Authentication (JWT/OAuth).",
        "order": 2
    },
    {
        "specialty": "backend",
        "topicId": "topic-be-database",
        "name": "Database Indexing & Caching",
        "description": "Tối ưu hóa Database, Indexing (B-Tree), Caching (Redis), SQL vs NoSQL.",
        "order": 3
    },
    # DevOps
    {
        "specialty": "devops",
        "topicId": "topic-do-cicd",
        "name": "CI/CD & DevOps Practices",
        "description": "Khái niệm Continuous Integration, Continuous Delivery/Deployment, GitOps.",
        "order": 1
    },
    {
        "specialty": "devops",
        "topicId": "topic-do-iac",
        "name": "Infrastructure as Code (IaC)",
        "description": "Quản lý hạ tầng bằng code sử dụng Terraform, CloudFormation, Ansible.",
        "order": 2
    }
]

# 2. DANH SÁCH CÂU HỎI TRẮC NGHIỆM (QUIZ)
sample_quizzes = [
    # Frontend - JS Quiz
    {
        "questionId": "q-quiz-fe-001",
        "category": "frontend",
        "topicId": "topic-fe-javascript",
        "type": "QUIZ",
        "title": "Kết quả của biểu thức 'typeof null' trong JavaScript là gì?",
        "difficulty": "Easy",
        "options": ["'null'", "'undefined'", "'object'", "'string'"],
        "correctAnswers": [2],
        "multiSelect": False
    },
    {
        "questionId": "q-quiz-fe-002",
        "category": "frontend",
        "topicId": "topic-fe-javascript",
        "type": "QUIZ",
        "title": "Những từ khóa nào sau đây dùng để khai báo biến có block scope trong ES6?",
        "difficulty": "Easy",
        "options": ["var", "let", "const", "function"],
        "correctAnswers": [1, 2],
        "multiSelect": True
    },
    # Frontend - React Quiz
    {
        "questionId": "q-quiz-fe-003",
        "category": "frontend",
        "topicId": "topic-fe-react",
        "type": "QUIZ",
        "title": "Hook nào sau đây trong React được dùng để ghi nhớ giá trị tính toán đắt đỏ giữa các lần render?",
        "difficulty": "Medium",
        "options": ["useCallback", "useMemo", "useRef", "useEffect"],
        "correctAnswers": [1],
        "multiSelect": False
    },
    # Backend - API Quiz
    {
        "questionId": "q-quiz-be-001",
        "category": "backend",
        "topicId": "topic-be-api-rest",
        "type": "QUIZ",
        "title": "Mã trạng thái HTTP (HTTP status code) nào biểu thị lỗi 'Unauthorized' (Người dùng chưa xác thực)?",
        "difficulty": "Easy",
        "options": ["400 Bad Request", "401 Unauthorized", "403 Forbidden", "404 Not Found"],
        "correctAnswers": [1],
        "multiSelect": False
    },
    {
        "questionId": "q-quiz-be-002",
        "category": "backend",
        "topicId": "topic-be-api-rest",
        "type": "QUIZ",
        "title": "Các phương thức HTTP nào dưới đây được thiết kế để có tính chất Idempotent (Chạy nhiều lần với cùng input cho ra cùng kết quả)?",
        "difficulty": "Medium",
        "options": ["GET", "POST", "PUT", "DELETE"],
        "correctAnswers": [0, 2, 3],
        "multiSelect": True
    },
    # Backend - Database Quiz
    {
        "questionId": "q-quiz-be-003",
        "category": "backend",
        "topicId": "topic-be-database",
        "type": "QUIZ",
        "title": "Nhược điểm lớn nhất khi tạo quá nhiều Index trên một bảng cơ sở dữ liệu là gì?",
        "difficulty": "Medium",
        "options": [
            "Làm chậm tốc độ đọc (SELECT).",
            "Tốn dung lượng đĩa và làm chậm tốc độ ghi (INSERT/UPDATE/DELETE).",
            "Không hỗ trợ truy vấn phức tạp.",
            "Gây khóa bảng (deadlock)."
        ],
        "correctAnswers": [1],
        "multiSelect": False
    },
    # DevOps - IaC Quiz
    {
        "questionId": "q-quiz-do-001",
        "category": "devops",
        "topicId": "topic-do-iac",
        "type": "QUIZ",
        "title": "Công cụ nào sau đây là công cụ quản lý hạ tầng theo dạng Infrastructure as Code (IaC) khai báo (Declarative IaC)?",
        "difficulty": "Easy",
        "options": ["Jenkins", "Docker", "Terraform", "GitLab CI"],
        "correctAnswers": [2],
        "multiSelect": False
    }
]

# 3. CẬP NHẬT CÂU HỎI TỰ LUẬN CŨ (Thêm trường type="ESSAY" và liên kết topicId)
essay_updates = [
    {"questionId": "q-fe-001", "type": "ESSAY", "topicId": "topic-fe-react"},
    {"questionId": "q-fe-002", "type": "ESSAY", "topicId": "topic-fe-react"},
    {"questionId": "q-fe-003", "type": "ESSAY", "topicId": "topic-fe-html-css"},
    {"questionId": "q-be-001", "type": "ESSAY", "topicId": "topic-be-api-rest"},
    {"questionId": "q-be-002", "type": "ESSAY", "topicId": "topic-be-database"},
    {"questionId": "q-be-003", "type": "ESSAY", "topicId": "topic-be-api-rest"},
    {"questionId": "q-do-001", "type": "ESSAY", "topicId": "topic-do-cicd"},
    {"questionId": "q-do-002", "type": "ESSAY", "topicId": "topic-do-iac"}
]

def seed_data():
    # 3.1. Seed bảng itcoach-topics
    print("Seeding 'itcoach-topics'...")
    try:
        with topics_table.batch_writer() as batch:
            for topic in sample_topics:
                print(f"Adding topic: {topic['topicId']} - {topic['name']}...")
                batch.put_item(Item=topic)
        print("Successfully seeded all topics!")
    except Exception as e:
        print(f"Error seeding topics: {str(e)}")

    # 3.2. Seed câu hỏi trắc nghiệm (QUIZ) vào bảng itcoach-questions
    print("\nSeeding Quiz questions into 'itcoach-questions'...")
    try:
        with questions_table.batch_writer() as batch:
            for quiz in sample_quizzes:
                print(f"Adding quiz: {quiz['questionId']} - {quiz['title'][:30]}...")
                batch.put_item(Item=quiz)
        print("Successfully seeded all quiz questions!")
    except Exception as e:
        print(f"Error seeding quizzes: {str(e)}")

    # 3.3. Cập nhật thuộc tính type="ESSAY" cho các câu hỏi tự luận cũ
    print("\nUpdating old essay questions to include type='ESSAY'...")
    for update in essay_updates:
        try:
            questions_table.update_item(
                Key={'questionId': update['questionId']},
                UpdateExpression="set #t = :t, topicId = :tp",
                ExpressionAttributeNames={'#t': 'type'},
                ExpressionAttributeValues={':t': update['type'], ':tp': update['topicId']}
            )
            print(f"Updated essay question: {update['questionId']}")
        except Exception as e:
            print(f"Error updating essay question {update['questionId']}: {str(e)}")

    print("\nAll seed operations completed successfully!")

if __name__ == "__main__":
    seed_data()
