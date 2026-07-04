import boto3
import uuid

# Khởi tạo DynamoDB client
# Nếu chạy ở local, script sẽ sử dụng AWS credentials cấu hình trong máy (ví dụ qua AWS CLI)
dynamodb = boto3.resource('dynamodb', region_name='ap-southeast-1')
table = dynamodb.Table('itcoach-questions')

sample_questions = [
    # FRONTEND QUESTIONS
    {
        "questionId": "q-fe-001",
        "category": "frontend",
        "title": "Explain the difference between Virtual DOM and Real DOM in React. Why does React use Virtual DOM?",
        "difficulty": "Easy",
        "suggestedDuration": 120,
        "sampleAnswer": "The Real DOM represents the HTML document as a tree structure where every node is an object. Updating the Real DOM is slow because it triggers layout recalculation and page reflow. The Virtual DOM is a lightweight, in-memory copy of the Real DOM. When state changes, React updates the Virtual DOM first, compares it with the previous snapshot using a diffing algorithm (reconciliation), and updates only the changed parts in the Real DOM. This batches updates and minimizes expensive browser reflows, improving performance."
    },
    {
        "questionId": "q-fe-002",
        "category": "frontend",
        "title": "What are the common strategies to optimize the loading performance of a React application?",
        "difficulty": "Medium",
        "suggestedDuration": 180,
        "sampleAnswer": "To optimize a React application, we can use code splitting with React.lazy and Suspense to load components on-demand. We should optimize assets by using modern formats like WebP, compressing files, and utilizing CDNs (like CloudFront). Additionally, implementing state memoization using useMemo and useCallback prevents unnecessary re-renders. Implementing virtualization for long lists using react-window, and enabling SSR (Server-Side Rendering) or SSG via Next.js can also drastically improve Core Web Vitals like LCP and FID."
    },
    {
        "questionId": "q-fe-003",
        "category": "frontend",
        "title": "How does CSS specificity work, and how can we manage it in large-scale projects?",
        "difficulty": "Easy",
        "suggestedDuration": 120,
        "sampleAnswer": "CSS specificity is a weight applied to a given CSS declaration, determined by the number of each selector type. The hierarchy is: Inline styles > IDs > Classes, attributes, and pseudo-classes > Elements and pseudo-elements. To manage specificity in large projects, we can adopt methodologies like BEM (Block Element Modifier), use CSS Modules to scope styles locally, adopt Utility-first CSS frameworks like Tailwind CSS, or leverage modern CSS features like Cascade Layers (@layer) to explicitly control override orders."
    },
    
    # BACKEND QUESTIONS
    {
        "questionId": "q-be-001",
        "category": "backend",
        "title": "Compare RESTful APIs and GraphQL APIs. In what scenarios would you choose one over the other?",
        "difficulty": "Medium",
        "suggestedDuration": 180,
        "sampleAnswer": "RESTful APIs use standard HTTP methods and resource-based URLs. They return a fixed payload structure, which can lead to over-fetching or under-fetching of data. GraphQL uses a single endpoint and allows clients to query exactly the data they need, resolving under/over-fetching. I would choose REST for simple CRUD applications, public APIs with strict standards, or when caching at the HTTP/CDN level is highly critical. I would choose GraphQL for complex frontend requirements, aggregated microservices, or mobile apps where bandwidth is limited."
    },
    {
        "questionId": "q-be-002",
        "category": "backend",
        "title": "Explain how database indexing works and describe the trade-offs of using indexes.",
        "difficulty": "Medium",
        "suggestedDuration": 150,
        "sampleAnswer": "A database index is a data structure (typically a B-Tree or Hash Table) that improves the speed of data retrieval operations on a table at the cost of additional writes and storage space. Indexes point directly to the location of rows containing specific key values, bypassing slow full-table scans. The trade-offs include: increased disk space to store the index, and decreased performance for write operations (INSERT, UPDATE, DELETE) since the index must be updated synchronously alongside the table data."
    },
    {
        "questionId": "q-be-003",
        "category": "backend",
        "title": "What is JWT (JSON Web Token)? How do you secure JWT implementation and manage token revocation?",
        "difficulty": "Hard",
        "suggestedDuration": 180,
        "sampleAnswer": "A JWT is an open standard that defines a compact, self-contained way to securely transmit information between parties as a JSON object, signed using a secret or public/private key. To secure it, we should use HTTPS, store tokens in HttpOnly cookies to prevent XSS, use short expiration times for Access Tokens, and employ Refresh Tokens. To revoke tokens, we can implement a token blacklist using Redis, maintain a token version or database tracking system, or use short-lived tokens that require frequent renewal, ensuring revoked clients are blocked quickly."
    },
    
    # DEVOPS QUESTIONS
    {
        "questionId": "q-do-001",
        "category": "devops",
        "title": "What is the difference between continuous integration, continuous delivery, and continuous deployment?",
        "difficulty": "Easy",
        "suggestedDuration": 120,
        "sampleAnswer": "Continuous Integration (CI) is the practice of automatically building and testing code changes whenever they are committed to a shared repository. Continuous Delivery (CD) automatically prepares the built artifact for release to staging or production, but deployment to production requires manual approval. Continuous Deployment goes one step further: every change that passes all stages of the CI/CD pipeline is automatically deployed directly to production without human intervention."
    },
    {
        "questionId": "q-do-002",
        "category": "devops",
        "title": "Explain the concept of Infrastructure as Code (IaC) and its primary benefits.",
        "difficulty": "Easy",
        "suggestedDuration": 120,
        "sampleAnswer": "Infrastructure as Code (IaC) is the management and provisioning of infrastructure through machine-readable definition files (like Terraform, CloudFormation, or Ansible) rather than manual interactive configuration tools. Its primary benefits include: consistency (preventing configuration drift), speed, repeatability, and version control. Since code defines the infra, you can review changes via Pull Requests, audit modifications easily, and spin up identical environments instantly."
    }
]

def seed_data():
    print("Starting seeding database 'itcoach-questions'...")
    try:
        with table.batch_writer() as batch:
            for question in sample_questions:
                print(f"Adding question: {question['questionId']} - {question['title'][:30]}...")
                batch.put_item(Item=question)
        print("Successfully seeded all sample questions!")
    except Exception as e:
        print(f"Error seeding data: {str(e)}")
        print("Make sure you are logged in to AWS CLI and the table 'itcoach-questions' exists in ap-southeast-1.")

if __name__ == "__main__":
    seed_data()
