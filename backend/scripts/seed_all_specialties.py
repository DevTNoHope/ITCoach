import boto3
import sys
import io

# Ép kiểu stdout ra UTF-8 để chạy trên Console Windows không bị lỗi font tiếng Việt
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

dynamodb = boto3.resource('dynamodb', region_name='ap-southeast-1')
topics_table = dynamodb.Table('itcoach-topics')
questions_table = dynamodb.Table('itcoach-questions')

# ==========================================
# 1. DANH SÁCH CHỦ ĐỀ (TOPICS) - 10 CHUYÊN NGÀNH
# ==========================================
all_topics = [
    # 1. Front-end Developer
    {
        "specialty": "frontend",
        "topicId": "topic-fe-html-css",
        "name": "HTML5, CSS3 & Responsive Design",
        "description": "Nền tảng HTML/CSS, Flexbox, Grid, Responsive Design và các phương pháp quản lý CSS CSS Specificity, BEM.",
        "order": 1
    },
    {
        "specialty": "frontend",
        "topicId": "topic-fe-javascript",
        "name": "JavaScript Core & ES6+",
        "description": "Các khái niệm cốt lõi JavaScript: Closures, Promises, Async/Await, Event Loop, DOM manipulation và ES6+ features.",
        "order": 2
    },
    {
        "specialty": "frontend",
        "topicId": "topic-fe-react",
        "name": "React.js Core & State Management",
        "description": "Virtual DOM, Component Lifecycle, React Hooks, Optimization (useMemo, useCallback), Redux Toolkit, Zustand.",
        "order": 3
    },

    # 2. Back-end Developer
    {
        "specialty": "backend",
        "topicId": "topic-be-database",
        "name": "Databases, Indexing & Caching",
        "description": "Thiết kế CSDL SQL vs NoSQL, tối ưu hóa Indexing (B-Tree, Hash), Caching với Redis/Memcached và DB Sharding.",
        "order": 1
    },
    {
        "specialty": "backend",
        "topicId": "topic-be-api-design",
        "name": "API Design & Architecture Styles",
        "description": "Thiết kế RESTful API chuẩn, GraphQL, gRPC, HTTP Status codes và Microservices communication.",
        "order": 2
    },
    {
        "specialty": "backend",
        "topicId": "topic-be-security",
        "name": "Backend Security & Authentication",
        "description": "Xác thực người dùng (JWT, OAuth2, Session-based), cơ chế mã hóa mật khẩu, ngăn chặn SQL Injection, XSS, CSRF.",
        "order": 3
    },

    # 3. Full-stack Developer
    {
        "specialty": "fullstack",
        "topicId": "topic-fs-architecture",
        "name": "System Architecture & Web Performance",
        "description": "Kiến trúc hệ thống Web, Client-Server model, Load Balancing, Server-Side Rendering (SSR) vs Single Page App (SPA).",
        "order": 1
    },
    {
        "specialty": "fullstack",
        "topicId": "topic-fs-state-sync",
        "name": "Real-time Communication & State Sync",
        "description": "Các giao thức Real-time WebSockets, Server-Sent Events (SSE), Long Polling và đồng bộ hóa trạng thái Front-Backend.",
        "order": 2
    },

    # 4. DevOps Engineer
    {
        "specialty": "devops",
        "topicId": "topic-do-cicd",
        "name": "CI/CD Pipelines & Automation",
        "description": "Tích hợp và triển khai liên tục (CI/CD) với Jenkins, GitHub Actions, GitLab CI, tự động hóa build/test/deploy.",
        "order": 1
    },
    {
        "specialty": "devops",
        "topicId": "topic-do-iac",
        "name": "Infrastructure as Code (IaC)",
        "description": "Định nghĩa hạ tầng bằng code sử dụng Terraform, AWS CloudFormation và Ansible.",
        "order": 2
    },
    {
        "specialty": "devops",
        "topicId": "topic-do-k8s",
        "name": "Containerization & Orchestration",
        "description": "Container hóa ứng dụng với Docker, điều phối container với Kubernetes (K8s pods, services, ingress, deployments).",
        "order": 3
    },

    # 5. Mobile Developer
    {
        "specialty": "mobile",
        "topicId": "topic-mb-react-native",
        "name": "React Native & Cross-Platform Core",
        "description": "Kiến trúc React Native, Bridge model, Flutter Widget tree, State Management trên Mobile và Native Modules.",
        "order": 1
    },
    {
        "specialty": "mobile",
        "topicId": "topic-mb-native-ios-android",
        "name": "Native iOS/Android Core Concepts",
        "description": "Vòng đời ứng dụng iOS (UIViewController) và Android (Activity Lifecycle), Swift/Kotlin basics, Memory Management.",
        "order": 2
    },

    # 6. QA/QC Engineer
    {
        "specialty": "qa-qc",
        "topicId": "topic-qa-testing-types",
        "name": "Software Testing Methodologies",
        "description": "Vòng đời kiểm thử STLC, phân biệt Unit, Integration, System, E2E Testing, Manual testing techniques (Boundary Value, Equivalence Class).",
        "order": 1
    },
    {
        "specialty": "qa-qc",
        "topicId": "topic-qa-automation",
        "name": "Automation Testing & Frameworks",
        "description": "Kiểm thử tự động với Selenium Webdriver, Cypress, Playwright, thiết kế Page Object Model và tích hợp CI/CD.",
        "order": 2
    },

    # 7. Data Engineer
    {
        "specialty": "data-engineer",
        "topicId": "topic-de-etl",
        "name": "ETL Pipelines & Data Warehousing",
        "description": "Thiết kế luồng trích xuất, biến đổi, nạp dữ liệu (ETL/ELT), Data Lake vs Data Warehouse (BigQuery, Redshift), Schema design (Star, Snowflake).",
        "order": 1
    },
    {
        "specialty": "data-engineer",
        "topicId": "topic-de-bigdata",
        "name": "Big Data Systems & Distributed Computing",
        "description": "Xử lý dữ liệu phân tán với Apache Spark, MapReduce, Hadoop HDFS, Kafka streaming và quản lý tài nguyên YARN.",
        "order": 2
    },

    # 8. Data Analyst
    {
        "specialty": "data-analyst",
        "topicId": "topic-da-sql",
        "name": "Advanced SQL & Data Querying",
        "description": "Truy vấn CSDL nâng cao, Window Functions, Common Table Expressions (CTE), Subqueries, tối ưu hóa câu lệnh SQL phục vụ báo cáo.",
        "order": 1
    },
    {
        "specialty": "data-analyst",
        "topicId": "topic-da-visualization",
        "name": "Data Visualization & BI Tools",
        "description": "Trực quan hóa dữ liệu hiệu quả, xây dựng Dashboard báo cáo trên Power BI, Tableau, kỹ năng kể chuyện bằng dữ liệu (Data Storytelling).",
        "order": 2
    },

    # 9. AI/Machine Learning Engineer
    {
        "specialty": "ai-ml",
        "topicId": "topic-ai-ml-fundamentals",
        "name": "Machine Learning Fundamentals",
        "description": "Supervised vs Unsupervised learning, Linear/Logistic Regression, Decision Trees, Evaluation Metrics (Precision, Recall, F1, ROC-AUC).",
        "order": 1
    },
    {
        "specialty": "ai-ml",
        "topicId": "topic-ai-dl-nlp",
        "name": "Deep Learning & NLP Concepts",
        "description": "Mạng nơ-ron (CNN, RNN), kiến trúc Transformer, cơ chế Attention, Fine-tuning LLMs, Embeddings.",
        "order": 2
    },

    # 10. Cyber Security
    {
        "specialty": "cybersecurity",
        "topicId": "topic-sec-network",
        "name": "Network Security & Cryptography",
        "description": "Giao thức bảo mật mạng (HTTPS, SSL/TLS, SSH), hệ thống Firewall, IDS/IPS, mã hóa đối xứng (AES) và bất đối xứng (RSA).",
        "order": 1
    },
    {
        "specialty": "cybersecurity",
        "topicId": "topic-sec-appsec",
        "name": "Application Security & OWASP Top 10",
        "description": "Các lỗ hổng ứng dụng web phổ biến (SQL Injection, XSS, CSRF, Broken Auth) và phương án khắc phục bảo mật mã nguồn.",
        "order": 2
    }
]

# ==========================================
# 2. DANH SÁCH CÂU HỎI (QUESTIONS - QUIZ & ESSAY)
# ==========================================
all_questions = [
    # ------------------------------------------
    # 1. Front-end Developer
    # ------------------------------------------
    # topic-fe-html-css (Quiz)
    {
        "questionId": "q-quiz-fe-010",
        "category": "frontend",
        "topicId": "topic-fe-html-css",
        "type": "QUIZ",
        "title": "Selector nào sau đây có độ ưu tiên (Specificity) cao nhất trong CSS?",
        "difficulty": "Easy",
        "options": ["Mục chọn Class (.my-class)", "Mục chọn ID (#my-id)", "Mục chọn phần tử (div)", "Inline style (style='...')"],
        "correctAnswers": [3],
        "multiSelect": False
    },
    {
        "questionId": "q-quiz-fe-011",
        "category": "frontend",
        "topicId": "topic-fe-html-css",
        "type": "QUIZ",
        "title": "Thuộc tính display nào cho phép căn chỉnh các phần tử con theo trục một cách linh hoạt nhất (1 chiều)?",
        "difficulty": "Easy",
        "options": ["display: block", "display: grid", "display: flex", "display: inline-block"],
        "correctAnswers": [2],
        "multiSelect": False
    },
    # topic-fe-html-css (Essay)
    {
        "questionId": "q-fe-003",
        "category": "frontend",
        "topicId": "topic-fe-html-css",
        "type": "ESSAY",
        "title": "How does CSS specificity work, and how can we manage it in large-scale projects?",
        "difficulty": "Easy",
        "suggestedDuration": 120,
        "sampleAnswer": "CSS specificity is a weight applied to a given CSS declaration, determined by the number of each selector type. The hierarchy is: Inline styles > IDs > Classes, attributes, and pseudo-classes > Elements and pseudo-elements. To manage specificity in large projects, we can adopt methodologies like BEM (Block Element Modifier), use CSS Modules to scope styles locally, adopt Utility-first CSS frameworks like Tailwind CSS, or leverage modern CSS features like Cascade Layers (@layer) to explicitly control override orders."
    },
    {
        "questionId": "q-fe-012",
        "category": "frontend",
        "topicId": "topic-fe-html-css",
        "type": "ESSAY",
        "title": "Explain the CSS Box Model and how 'box-sizing: border-box' affects element rendering.",
        "difficulty": "Easy",
        "suggestedDuration": 120,
        "sampleAnswer": "The CSS Box Model is a container that wraps every HTML element, consisting of margin, border, padding, and content. By default (content-box), width and height apply only to the content. Adding padding and borders increases the element's total size. Setting 'box-sizing: border-box' forces width and height to include content, padding, and border, making sizing predictable and layout calculation much easier."
    },

    # topic-fe-javascript (Quiz)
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
    # topic-fe-javascript (Essay)
    {
        "questionId": "q-fe-013",
        "category": "frontend",
        "topicId": "topic-fe-javascript",
        "type": "ESSAY",
        "title": "What is a closure in JavaScript, and what are its practical use cases?",
        "difficulty": "Medium",
        "suggestedDuration": 150,
        "sampleAnswer": "A closure is the combination of a function bundled together with references to its surrounding state (the lexical environment). In other words, a closure gives an inner function access to the outer function's scope even after the outer function has returned. Practical use cases include: data encapsulation/private variables, creating stateful functions (like generators or counters), and caching/memoization patterns."
    },

    # topic-fe-react (Quiz)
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
    # topic-fe-react (Essay)
    {
        "questionId": "q-fe-001",
        "category": "frontend",
        "topicId": "topic-fe-react",
        "type": "ESSAY",
        "title": "Explain the difference between Virtual DOM and Real DOM in React. Why does React use Virtual DOM?",
        "difficulty": "Easy",
        "suggestedDuration": 120,
        "sampleAnswer": "The Real DOM represents the HTML document as a tree structure where every node is an object. Updating the Real DOM is slow because it triggers layout recalculation and page reflow. The Virtual DOM is a lightweight, in-memory copy of the Real DOM. When state changes, React updates the Virtual DOM first, compares it with the previous snapshot using a diffing algorithm (reconciliation), and updates only the changed parts in the Real DOM. This batches updates and minimizes expensive browser reflows, improving performance."
    },
    {
        "questionId": "q-fe-002",
        "category": "frontend",
        "topicId": "topic-fe-react",
        "type": "ESSAY",
        "title": "What are the common strategies to optimize the loading performance of a React application?",
        "difficulty": "Medium",
        "suggestedDuration": 180,
        "sampleAnswer": "To optimize a React application, we can use code splitting with React.lazy and Suspense to load components on-demand. We should optimize assets by using modern formats like WebP, compressing files, and utilizing CDNs (like CloudFront). Additionally, implementing state memoization using useMemo and useCallback prevents unnecessary re-renders. Implementing virtualization for long lists using react-window, and enabling SSR (Server-Side Rendering) or SSG via Next.js can also drastically improve Core Web Vitals like LCP and FID."
    },


    # ------------------------------------------
    # 2. Back-end Developer
    # ------------------------------------------
    # topic-be-database (Quiz)
    {
        "questionId": "q-quiz-be-003",
        "category": "backend",
        "topicId": "topic-be-database",
        "type": "QUIZ",
        "title": "Nhược điểm lớn nhất khi tạo quá nhiều Index trên một bảng cơ sở dữ liệu là gì?",
        "difficulty": "Medium",
        "options": ["Làm chậm SELECT", "Tốn bộ nhớ & Làm chậm ghi (INSERT/UPDATE/DELETE)", "Không hỗ trợ khóa ngoại", "Làm hỏng cấu trúc ACID"],
        "correctAnswers": [1],
        "multiSelect": False
    },
    {
        "questionId": "q-quiz-be-020",
        "category": "backend",
        "topicId": "topic-be-database",
        "type": "QUIZ",
        "title": "Hệ thống CSDL Redis thường được sử dụng cho mục đích nào dưới đây?",
        "difficulty": "Easy",
        "options": ["Lưu dữ liệu quan hệ phức tạp", "Caching dữ liệu truy xuất nhanh", "Lưu trữ dữ liệu lịch sử cực lớn", "Lập chỉ mục phân tích dữ liệu lớn"],
        "correctAnswers": [1],
        "multiSelect": False
    },
    # topic-be-database (Essay)
    {
        "questionId": "q-be-002",
        "category": "backend",
        "topicId": "topic-be-database",
        "type": "ESSAY",
        "title": "Explain how database indexing works and describe the trade-offs of using indexes.",
        "difficulty": "Medium",
        "suggestedDuration": 150,
        "sampleAnswer": "A database index is a data structure (typically a B-Tree or Hash Table) that improves the speed of data retrieval operations on a table at the cost of additional writes and storage space. Indexes point directly to the location of rows containing specific key values, bypassing slow full-table scans. The trade-offs include: increased disk space to store the index, and decreased performance for write operations (INSERT, UPDATE, DELETE) since the index must be updated synchronously alongside the table data."
    },

    # topic-be-api-design (Quiz)
    {
        "questionId": "q-quiz-be-001",
        "category": "backend",
        "topicId": "topic-be-api-design",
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
        "topicId": "topic-be-api-design",
        "type": "QUIZ",
        "title": "Các phương thức HTTP nào dưới đây được thiết kế để có tính chất Idempotent?",
        "difficulty": "Medium",
        "options": ["GET", "POST", "PUT", "DELETE"],
        "correctAnswers": [0, 2, 3],
        "multiSelect": True
    },
    # topic-be-api-design (Essay)
    {
        "questionId": "q-be-001",
        "category": "backend",
        "topicId": "topic-be-api-design",
        "type": "ESSAY",
        "title": "Compare RESTful APIs and GraphQL APIs. In what scenarios would you choose one over the other?",
        "difficulty": "Medium",
        "suggestedDuration": 180,
        "sampleAnswer": "RESTful APIs use standard HTTP methods and resource-based URLs. They return a fixed payload structure, which can lead to over-fetching or under-fetching of data. GraphQL uses a single endpoint and allows clients to query exactly the data they need, resolving under/over-fetching. I would choose REST for simple CRUD applications, public APIs with strict standards, or when caching at the HTTP/CDN level is highly critical. I would choose GraphQL for complex frontend requirements, aggregated microservices, or mobile apps where bandwidth is limited."
    },

    # topic-be-security (Quiz)
    {
        "questionId": "q-quiz-be-022",
        "category": "backend",
        "topicId": "topic-be-security",
        "type": "QUIZ",
        "title": "Phương án bảo vệ nào hiệu quả nhất để chống lại lỗ hổng SQL Injection?",
        "difficulty": "Medium",
        "options": ["Mã hóa cơ sở dữ liệu", "Sử dụng Parameterized Queries (Prepared Statements)", "Sử dụng giao thức HTTPS", "Xóa các tệp log lỗi của database"],
        "correctAnswers": [1],
        "multiSelect": False
    },
    # topic-be-security (Essay)
    {
        "questionId": "q-be-003",
        "category": "backend",
        "topicId": "topic-be-security",
        "type": "ESSAY",
        "title": "What is JWT (JSON Web Token)? How do you secure JWT implementation and manage token revocation?",
        "difficulty": "Hard",
        "suggestedDuration": 180,
        "sampleAnswer": "A JWT is an open standard that defines a compact, self-contained way to securely transmit information between parties as a JSON object, signed using a secret or public/private key. To secure it, we should use HTTPS, store tokens in HttpOnly cookies to prevent XSS, use short expiration times for Access Tokens, and employ Refresh Tokens. To revoke tokens, we can implement a token blacklist using Redis, maintain a token version or database tracking system, or use short-lived tokens that require frequent renewal, ensuring revoked clients are blocked quickly."
    },


    # ------------------------------------------
    # 3. Full-stack Developer
    # ------------------------------------------
    # topic-fs-architecture (Quiz)
    {
        "questionId": "q-quiz-fs-001",
        "category": "fullstack",
        "topicId": "topic-fs-architecture",
        "type": "QUIZ",
        "title": "So với SPA (Single Page Application), ưu điểm lớn nhất của SSR (Server-Side Rendering) là gì?",
        "difficulty": "Medium",
        "options": ["Dễ triển khai lên CDN tĩnh hơn", "SEO tốt hơn và thời gian hiển thị nội dung đầu tiên (FCP) nhanh hơn", "Không cần máy chủ backend", "Tiết kiệm băng thông máy chủ tối đa"],
        "correctAnswers": [1],
        "multiSelect": False
    },
    {
        "questionId": "q-quiz-fs-002",
        "category": "fullstack",
        "topicId": "topic-fs-architecture",
        "type": "QUIZ",
        "title": "Kỹ thuật Load Balancing (Cân bằng tải) được dùng ở vị trí nào để tối ưu hệ thống?",
        "difficulty": "Medium",
        "options": ["Giữa Client và Database", "Giữa Client và Web/App Servers", "Giữa CPU và RAM", "Giữa các bảng dữ liệu"],
        "correctAnswers": [1],
        "multiSelect": False
    },
    # topic-fs-architecture (Essay)
    {
        "questionId": "q-fs-001",
        "category": "fullstack",
        "topicId": "topic-fs-architecture",
        "type": "ESSAY",
        "title": "Explain the concept of Server-Side Rendering (SSR) versus Client-Side Rendering (CSR). When should you use each?",
        "difficulty": "Medium",
        "suggestedDuration": 180,
        "sampleAnswer": "In Client-Side Rendering (CSR), the browser downloads a minimal HTML page and JS files, and React/JS renders the content dynamically in the client. CSR is great for highly interactive web portals (dashboards) where SEO is not critical. In Server-Side Rendering (SSR), the server generates the full HTML on every request. SSR is ideal for content-heavy sites (blogs, e-commerce) where fast First Contentful Paint (FCP) and SEO indexability are key."
    },

    # topic-fs-state-sync (Quiz)
    {
        "questionId": "q-quiz-fs-020",
        "category": "fullstack",
        "topicId": "topic-fs-state-sync",
        "type": "QUIZ",
        "title": "Giao thức truyền thông nào hỗ trợ kết nối hai chiều toàn song công (Full-duplex) liên tục qua một cổng TCP duy nhất?",
        "difficulty": "Medium",
        "options": ["HTTP Long Polling", "WebSockets", "Server-Sent Events (SSE)", "HTTP GET Requests"],
        "correctAnswers": [1],
        "multiSelect": False
    },
    # topic-fs-state-sync (Essay)
    {
        "questionId": "q-fs-002",
        "category": "fullstack",
        "topicId": "topic-fs-state-sync",
        "type": "ESSAY",
        "title": "Compare WebSockets and Server-Sent Events (SSE) for real-time web applications.",
        "difficulty": "Hard",
        "suggestedDuration": 150,
        "sampleAnswer": "WebSockets provide bidirectional, full-duplex communication over a single TCP connection, suitable for chat apps or online gaming where client-to-server and server-to-client latency must be minimal. Server-Sent Events (SSE) are unidirectional (server-to-client) streaming over HTTP, which features auto-reconnection and HTTP/2 multiplexing natively. SSE is simpler to implement and ideal for live feeds, stock tickers, or dashboard updates where clients don't need to push high-frequency updates back."
    },


    # ------------------------------------------
    # 4. DevOps Engineer
    # ------------------------------------------
    # topic-do-cicd (Quiz)
    {
        "questionId": "q-quiz-do-002",
        "category": "devops",
        "topicId": "topic-do-cicd",
        "type": "QUIZ",
        "title": "Trong quy trình CI/CD, giai đoạn kiểm thử tự động (automated tests) nên được chạy khi nào?",
        "difficulty": "Easy",
        "options": ["Sau khi deploy lên production", "Ngay trong phase tích hợp (CI) trước khi merge code hoặc đóng gói build", "Hằng năm", "Khi khách hàng báo lỗi"],
        "correctAnswers": [1],
        "multiSelect": False
    },
    # topic-do-cicd (Essay)
    {
        "questionId": "q-do-001",
        "category": "devops",
        "topicId": "topic-do-cicd",
        "type": "ESSAY",
        "title": "What is the difference between continuous integration, continuous delivery, and continuous deployment?",
        "difficulty": "Easy",
        "suggestedDuration": 120,
        "sampleAnswer": "Continuous Integration (CI) is the practice of automatically building and testing code changes whenever they are committed to a shared repository. Continuous Delivery (CD) automatically prepares the built artifact for release to staging or production, but deployment to production requires manual approval. Continuous Deployment goes one step further: every change that passes all stages of the CI/CD pipeline is automatically deployed directly to production without human intervention."
    },

    # topic-do-iac (Quiz)
    {
        "questionId": "q-quiz-do-001",
        "category": "devops",
        "topicId": "topic-do-iac",
        "type": "QUIZ",
        "title": "Công cụ nào sau đây là công cụ quản lý hạ tầng dưới dạng Infrastructure as Code (IaC) khai báo (Declarative)?",
        "difficulty": "Easy",
        "options": ["Jenkins", "Docker", "Terraform", "GitLab CI"],
        "correctAnswers": [2],
        "multiSelect": False
    },
    # topic-do-iac (Essay)
    {
        "questionId": "q-do-002",
        "category": "devops",
        "topicId": "topic-do-iac",
        "type": "ESSAY",
        "title": "Explain the concept of Infrastructure as Code (IaC) and its primary benefits.",
        "difficulty": "Easy",
        "suggestedDuration": 120,
        "sampleAnswer": "Infrastructure as Code (IaC) is the management and provisioning of infrastructure through machine-readable definition files (like Terraform, CloudFormation, or Ansible) rather than manual interactive configuration tools. Its primary benefits include: consistency (preventing configuration drift), speed, repeatability, and version control. Since code defines the infra, you can review changes via Pull Requests, audit modifications easily, and spin up identical environments instantly."
    },

    # topic-do-k8s (Quiz)
    {
        "questionId": "q-quiz-do-030",
        "category": "devops",
        "topicId": "topic-do-k8s",
        "type": "QUIZ",
        "title": "Đối tượng (Object) nhỏ nhất có thể tạo và quản lý được trong Kubernetes (K8s) là gì?",
        "difficulty": "Easy",
        "options": ["Container", "Pod", "Service", "Node"],
        "correctAnswers": [1],
        "multiSelect": False
    },
    # topic-do-k8s (Essay)
    {
        "questionId": "q-do-031",
        "category": "devops",
        "topicId": "topic-do-k8s",
        "type": "ESSAY",
        "title": "What is the difference between a Kubernetes Pod and a Container? How does Kubernetes manage them?",
        "difficulty": "Medium",
        "suggestedDuration": 150,
        "sampleAnswer": "A container is a single executable package containing application code and dependencies (e.g., Docker container). A Pod is the smallest deployable unit in Kubernetes, representing a single instance of a running process. A Pod wraps one or more containers that share network storage, IP addresses, port ranges, and storage volumes. Kubernetes schedules and scales Pods, not individual containers, and automates their lifecycle recovery via replica control."
    },


    # ------------------------------------------
    # 5. Mobile Developer
    # ------------------------------------------
    # topic-mb-react-native (Quiz)
    {
        "questionId": "q-quiz-mb-001",
        "category": "mobile",
        "topicId": "topic-mb-react-native",
        "type": "QUIZ",
        "title": "React Native render giao diện dựa trên cơ chế nào dưới đây?",
        "difficulty": "Medium",
        "options": ["Render các phần tử HTML qua WebView", "Ánh xạ React components sang các Native UI Components tương ứng trên hệ điều hành", "Dùng canvas vẽ toàn bộ giao diện", "Dùng engine Skia của Flutter"],
        "correctAnswers": [1],
        "multiSelect": False
    },
    {
        "questionId": "q-quiz-mb-002",
        "category": "mobile",
        "topicId": "topic-mb-react-native",
        "type": "QUIZ",
        "title": "Những thành phần nào dưới đây thuộc kiến trúc Bridge truyền thống của React Native?",
        "difficulty": "Medium",
        "options": ["JS Thread", "Bridge (JSON-based asynchronous serialization)", "Native UI Thread", "JavaScriptCore Engine"],
        "correctAnswers": [0, 1, 2, 3],
        "multiSelect": True
    },
    # topic-mb-react-native (Essay)
    {
        "questionId": "q-mb-001",
        "category": "mobile",
        "topicId": "topic-mb-react-native",
        "type": "ESSAY",
        "title": "Explain how React Native bridge works and the new architecture (JSI) improvement.",
        "difficulty": "Hard",
        "suggestedDuration": 180,
        "sampleAnswer": "The traditional React Native architecture relies on the 'Bridge', where the JS Thread and the Native Thread communicate asynchronously by serializing JSON messages. This creates performance bottlenecks for high-frequency updates like animations or scrolling. The new architecture replaces the bridge with JavaScript Interface (JSI), a lightweight C++ layer that allows the JS engine to invoke native methods directly and synchronously, enabling smoother UI rendering and sharing resources natively without serialization."
    },

    # topic-mb-native-ios-android (Quiz)
    {
        "questionId": "q-quiz-mb-020",
        "category": "mobile",
        "topicId": "topic-mb-native-ios-android",
        "type": "QUIZ",
        "title": "Trong vòng đời của một Activity trong Android, hàm nào được gọi khi Activity bắt đầu tương tác được với người dùng?",
        "difficulty": "Easy",
        "options": ["onCreate()", "onStart()", "onResume()", "onPause()"],
        "correctAnswers": [2],
        "multiSelect": False
    },
    # topic-mb-native-ios-android (Essay)
    {
        "questionId": "q-mb-021",
        "category": "mobile",
        "topicId": "topic-mb-native-ios-android",
        "type": "ESSAY",
        "title": "Explain the difference between Android's Activity life cycle methods: onStart() and onResume().",
        "difficulty": "Medium",
        "suggestedDuration": 150,
        "sampleAnswer": "In Android, 'onStart()' is called when the activity becomes visible to the user but not yet in the foreground (it cannot receive user interactions). 'onResume()' is called immediately after 'onStart()', placing the activity in the foreground state where the user can actively interact with it (typing, tapping). When the app loses focus, the activity enters 'onPause()' first before becoming invisible ('onStop()')."
    },


    # ------------------------------------------
    # 6. QA/QC Engineer
    # ------------------------------------------
    # topic-qa-testing-types (Quiz)
    {
        "questionId": "q-quiz-qa-001",
        "category": "qa-qc",
        "topicId": "topic-qa-testing-types",
        "type": "QUIZ",
        "title": "Kiểm thử hồi quy (Regression Testing) nhằm mục đích gì?",
        "difficulty": "Easy",
        "options": ["Kiểm tra xem hệ thống có chạy nhanh hơn không", "Đảm bảo rằng code mới cập nhật hoặc sửa lỗi không làm ảnh hưởng/gây lỗi lên các tính năng cũ đang chạy bình thường", "Kiểm thử bảo mật chống hack", "Viết test code tự động hoàn toàn"],
        "correctAnswers": [1],
        "multiSelect": False
    },
    {
        "questionId": "q-quiz-qa-002",
        "category": "qa-qc",
        "topicId": "topic-qa-testing-types",
        "type": "QUIZ",
        "title": "Các kỹ thuật thiết kế ca kiểm thử (Test Case Design) dạng Hộp đen (Black Box Testing) bao gồm:",
        "difficulty": "Medium",
        "options": ["Phân tích giá trị biên (Boundary Value Analysis)", "Phân vùng tương đương (Equivalence Partitioning)", "Kiểm thử luồng dữ liệu (Data Flow Testing)", "Bảng quyết định (Decision Table)"],
        "correctAnswers": [0, 1, 3],
        "multiSelect": True
    },
    # topic-qa-testing-types (Essay)
    {
        "questionId": "q-qa-001",
        "category": "qa-qc",
        "topicId": "topic-qa-testing-types",
        "type": "ESSAY",
        "title": "What is the difference between Functional Testing and Non-Functional Testing? Give examples.",
        "difficulty": "Easy",
        "suggestedDuration": 120,
        "sampleAnswer": "Functional Testing verifies WHAT the system does. It tests the software against functional requirements (e.g., verifying user login, checkout process, API responses). Non-Functional Testing verifies HOW the system performs. It evaluates performance, reliability, security, scalability, and usability under load (e.g., Load Testing, Stress Testing, Vulnerability Scanning, Accessibility compliance)."
    },

    # topic-qa-automation (Quiz)
    {
        "questionId": "q-quiz-qa-020",
        "category": "qa-qc",
        "topicId": "topic-qa-automation",
        "type": "QUIZ",
        "title": "Ưu điểm nổi bật nhất của thiết kế Page Object Model (POM) trong Automation Testing là gì?",
        "difficulty": "Medium",
        "options": ["Làm các test case chạy nhanh gấp đôi", "Tăng tính tái sử dụng mã nguồn và dễ bảo trì khi UI thay đổi", "Không cần viết code", "Tự động tạo báo cáo test định dạng PDF"],
        "correctAnswers": [1],
        "multiSelect": False
    },
    # topic-qa-automation (Essay)
    {
        "questionId": "q-qa-021",
        "category": "qa-qc",
        "topicId": "topic-qa-automation",
        "type": "ESSAY",
        "title": "Explain Page Object Model (POM) design pattern and its advantages in UI automation testing.",
        "difficulty": "Medium",
        "suggestedDuration": 150,
        "sampleAnswer": "Page Object Model (POM) is a design pattern in automation testing where web pages are represented as classes, and elements on the page are defined as variables while interactions (click, type) are methods within these classes. Its advantages include: clean code separation (separating page UI actions from test assertions), high code reusability, and low maintenance effort. If a button's selector changes, you only need to update it in one place (the Page Class) instead of altering dozens of test scripts."
    },


    # ------------------------------------------
    # 7. Data Engineer
    # ------------------------------------------
    # topic-de-etl (Quiz)
    {
        "questionId": "q-quiz-de-001",
        "category": "data-engineer",
        "topicId": "topic-de-etl",
        "type": "QUIZ",
        "title": "Trong quy trình ETL truyền thống, giai đoạn Transform (Biến đổi) thực hiện những việc gì?",
        "difficulty": "Easy",
        "options": ["Đọc dữ liệu từ nguồn gốc", "Làm sạch, định dạng lại, lọc dữ liệu trùng lặp và chuẩn hóa dữ liệu", "Ghi dữ liệu vào Data Warehouse", "Tạo các biểu đồ trực quan hóa dữ liệu"],
        "correctAnswers": [1],
        "multiSelect": False
    },
    {
        "questionId": "q-quiz-de-002",
        "category": "data-engineer",
        "topicId": "topic-de-etl",
        "type": "QUIZ",
        "title": "Lược đồ cơ sở dữ liệu phân tích dạng Star Schema bao gồm những loại bảng nào?",
        "difficulty": "Medium",
        "options": ["Fact table", "Dimension table", "Lookup table", "Temporary table"],
        "correctAnswers": [0, 1],
        "multiSelect": True
    },
    # topic-de-etl (Essay)
    {
        "questionId": "q-de-001",
        "category": "data-engineer",
        "topicId": "topic-de-etl",
        "type": "ESSAY",
        "title": "Explain the difference between ETL (Extract, Transform, Load) and ELT (Extract, Load, Transform). When would you prefer ELT?",
        "difficulty": "Medium",
        "suggestedDuration": 180,
        "sampleAnswer": "ETL transforms data on a separate staging server before loading it into target storage, ideal for small databases or legacy data warehouses. ELT loads raw data directly into a high-performance modern cloud data warehouse (like BigQuery or Snowflake) and utilizes its computing power to perform transformations asynchronously. ELT is preferred in Big Data pipelines because it eliminates pipeline bottlenecks, speeds up ingestion, and leverages native cloud database processing power."
    },

    # topic-de-bigdata (Quiz)
    {
        "questionId": "q-quiz-de-020",
        "category": "data-engineer",
        "topicId": "topic-de-bigdata",
        "type": "QUIZ",
        "title": "Apache Spark thực hiện xử lý dữ liệu nhanh vượt trội so với MapReduce truyền thống là do cơ chế nào?",
        "difficulty": "Medium",
        "options": ["Chạy trên máy tính lượng tử", "Xử lý dữ liệu chủ yếu trong bộ nhớ RAM (In-Memory Processing)", "Không ghi nhận dữ liệu lỗi", "Chỉ chạy trên hệ điều hành Linux"],
        "correctAnswers": [1],
        "multiSelect": False
    },
    # topic-de-bigdata (Essay)
    {
        "questionId": "q-de-021",
        "category": "data-engineer",
        "topicId": "topic-de-bigdata",
        "type": "ESSAY",
        "title": "What is Apache Spark's RDD (Resilient Distributed Dataset) and what are its key features?",
        "difficulty": "Hard",
        "suggestedDuration": 180,
        "sampleAnswer": "A Resilient Distributed Dataset (RDD) is the fundamental data abstraction in Apache Spark, representing a read-only, partitioned collection of records that can be operated on in parallel across a cluster. Key features include: resilience (automatic fault tolerance through lineage graphs that track transformations), distributed nature (data partitioned across cluster nodes), in-memory computation, and lazy evaluation (execution plan built, but only triggered when an action like collect/count is called)."
    },


    # ------------------------------------------
    # 8. Data Analyst
    # ------------------------------------------
    # topic-da-sql (Quiz)
    {
        "questionId": "q-quiz-da-001",
        "category": "data-analyst",
        "topicId": "topic-da-sql",
        "type": "QUIZ",
        "title": "Hàm phân tích Window Function nào dùng để xếp hạng các hàng trong phân vùng nhưng KHÔNG để lại khoảng trống điểm xếp hạng (1, 2, 2, 3...)?",
        "difficulty": "Medium",
        "options": ["RANK()", "DENSE_RANK()", "ROW_NUMBER()", "LAG()"],
        "correctAnswers": [1],
        "multiSelect": False
    },
    {
        "questionId": "q-quiz-da-002",
        "category": "data-analyst",
        "topicId": "topic-da-sql",
        "type": "QUIZ",
        "title": "Từ khóa nào dùng để khai báo một Common Table Expression (CTE) trong SQL?",
        "difficulty": "Easy",
        "options": ["WITH", "CREATE VIEW", "AS SELECT", "DECLARE"],
        "correctAnswers": [0],
        "multiSelect": False
    },
    # topic-da-sql (Essay)
    {
        "questionId": "q-da-001",
        "category": "data-analyst",
        "topicId": "topic-da-sql",
        "type": "ESSAY",
        "title": "Explain the difference between ROW_NUMBER(), RANK(), and DENSE_RANK() window functions in SQL.",
        "difficulty": "Medium",
        "suggestedDuration": 150,
        "sampleAnswer": "ROW_NUMBER() assigns a unique sequential integer to each row starting at 1, regardless of duplicate values. RANK() assigns the same rank to identical values, but skips the next rank numbers, leaving gaps (e.g., 1, 2, 2, 4). DENSE_RANK() also assigns the same rank to identical values, but does not skip any ranks, leaving no gaps (e.g., 1, 2, 2, 3)."
    },

    # topic-da-visualization (Quiz)
    {
        "questionId": "q-quiz-da-020",
        "category": "data-analyst",
        "topicId": "topic-da-visualization",
        "type": "QUIZ",
        "title": "Loại biểu đồ nào thích hợp nhất để thể hiện sự đóng góp của từng thành phần vào tổng thể (ví dụ tỷ lệ thị phần doanh nghiệp)?",
        "difficulty": "Easy",
        "options": ["Biểu đồ đường (Line chart)", "Biểu đồ cột (Bar chart)", "Biểu đồ tròn (Pie/Donut chart)", "Biểu đồ phân tán (Scatter plot)"],
        "correctAnswers": [2],
        "multiSelect": False
    },
    # topic-da-visualization (Essay)
    {
        "questionId": "q-da-021",
        "category": "data-analyst",
        "topicId": "topic-da-visualization",
        "type": "ESSAY",
        "title": "What are the key principles of designing an effective data visualization dashboard for business users?",
        "difficulty": "Medium",
        "suggestedDuration": 150,
        "sampleAnswer": "Key principles for dashboard design include: 1. Keep it simple and focused (visual hierarchy, placing the most critical KPI metrics at the top left). 2. Use appropriate chart types (e.g., line charts for trends, bar charts for comparisons). 3. Avoid excessive colors (use consistent color schemes to highlight insights). 4. Ensure interactivity (filters, drilldowns) to let users explore data easily. 5. Keep the dashboard responsive and load times low."
    },


    # ------------------------------------------
    # 9. AI/Machine Learning Engineer
    # ------------------------------------------
    # topic-ai-ml-fundamentals (Quiz)
    {
        "questionId": "q-quiz-ai-001",
        "category": "ai-ml",
        "topicId": "topic-ai-ml-fundamentals",
        "type": "QUIZ",
        "title": "Khi một mô hình Machine Learning đạt điểm số rất cao trên tập huấn luyện (Training set) nhưng cực kỳ kém trên tập kiểm thử (Test set), mô hình đang gặp vấn đề gì?",
        "difficulty": "Easy",
        "options": ["Underfitting (Chưa khớp)", "Overfitting (Quá khớp)", "Imbalanced data (Dữ liệu mất cân bằng)", "Data drift"],
        "correctAnswers": [1],
        "multiSelect": False
    },
    {
        "questionId": "q-quiz-ai-002",
        "category": "ai-ml",
        "topicId": "topic-ai-ml-fundamentals",
        "type": "QUIZ",
        "title": "Để đánh giá hiệu năng mô hình phân loại nhị phân khi dữ liệu cực kỳ mất cân bằng (imbalanced data), các chỉ số nào là phù hợp hơn Accuracy?",
        "difficulty": "Medium",
        "options": ["Precision", "Recall", "F1-Score", "ROC-AUC"],
        "correctAnswers": [0, 1, 2, 3],
        "multiSelect": True
    },
    # topic-ai-ml-fundamentals (Essay)
    {
        "questionId": "q-ai-001",
        "category": "ai-ml",
        "topicId": "topic-ai-ml-fundamentals",
        "type": "ESSAY",
        "title": "What is the bias-variance trade-off in Machine Learning? How do you prevent overfitting?",
        "difficulty": "Medium",
        "suggestedDuration": 180,
        "sampleAnswer": "The bias-variance trade-off is the conflict between minimizing bias (error from erroneous assumptions, leading to underfitting) and variance (error from sensitivity to small fluctuations in the training set, leading to overfitting). To prevent overfitting and achieve a balanced model, we can: use regularization techniques (L1/L2), collect more training data, simplify the model architecture, use cross-validation, and implement early stopping during training."
    },

    # topic-ai-dl-nlp (Quiz)
    {
        "questionId": "q-quiz-ai-020",
        "category": "ai-ml",
        "topicId": "topic-ai-dl-nlp",
        "type": "QUIZ",
        "title": "Cơ chế cốt lõi nào giúp kiến trúc Transformer xử lý ngôn ngữ song song và ghi nhận mối quan hệ từ ngữ ở khoảng cách xa hiệu quả?",
        "difficulty": "Hard",
        "options": ["Convolution (Phép tích chập)", "Self-Attention Mechanism (Cơ chế tự chú ý)", "Max Pooling", "Gradient Descent"],
        "correctAnswers": [1],
        "multiSelect": False
    },
    # topic-ai-dl-nlp (Essay)
    {
        "questionId": "q-ai-021",
        "category": "ai-ml",
        "topicId": "topic-ai-dl-nlp",
        "type": "ESSAY",
        "title": "Explain how the Self-Attention mechanism works in Transformer models.",
        "difficulty": "Hard",
        "suggestedDuration": 180,
        "sampleAnswer": "Self-attention allows the model to associate each word in the input sequence with every other word to measure their relationship strength, regardless of distance. It computes three vectors for each input embedding: Query (Q), Key (K), and Value (V). The attention score between words is calculated by taking the dot product of the Query vector of one word and the Key vector of another. These scores are scaled, passed through a Softmax function, and multiplied by the Value vector to produce a weighted contextual representation."
    },


    # ------------------------------------------
    # 10. Cyber Security
    # ------------------------------------------
    # topic-sec-network (Quiz)
    {
        "questionId": "q-quiz-sec-001",
        "category": "cybersecurity",
        "topicId": "topic-sec-network",
        "type": "QUIZ",
        "title": "Giao thức bảo mật HTTPS kết hợp HTTP truyền thống cùng giao thức mã hóa nào để đảm bảo an toàn truyền dữ liệu?",
        "difficulty": "Easy",
        "options": ["SSL/TLS", "SSH", "FTP", "DNSSEC"],
        "correctAnswers": [0],
        "multiSelect": False
    },
    {
        "questionId": "q-quiz-sec-002",
        "category": "cybersecurity",
        "topicId": "topic-sec-network",
        "type": "QUIZ",
        "title": "Thuật toán mã hóa nào thuộc nhóm mã hóa bất đối xứng (Asymmetric Cryptography)?",
        "difficulty": "Medium",
        "options": ["AES", "DES", "RSA", "Blowfish"],
        "correctAnswers": [2],
        "multiSelect": False
    },
    # topic-sec-network (Essay)
    {
        "questionId": "q-sec-001",
        "category": "cybersecurity",
        "topicId": "topic-sec-network",
        "type": "ESSAY",
        "title": "Explain how a TLS handshake works and how it secures client-server communication.",
        "difficulty": "Hard",
        "suggestedDuration": 180,
        "sampleAnswer": "A TLS handshake secures communication in 4 main steps: 1. Client Hello & Server Hello: Client and server exchange protocol versions, cipher suites, and random values. 2. Certificate Verification: Server sends its digital certificate. The client verifies it against trusted Certificate Authorities (CAs). 3. Key Exchange: Client encrypts a pre-master secret key using the Server's Public Key (from the certificate) and sends it back. 4. Symmetric Encryption: Both parties generate a shared symmetric Session Key. All subsequent traffic is encrypted using this session key, ensuring confidentiality."
    },

    # topic-sec-appsec (Quiz)
    {
        "questionId": "q-quiz-sec-020",
        "category": "cybersecurity",
        "topicId": "topic-sec-appsec",
        "type": "QUIZ",
        "title": "Lỗ hổng bảo mật nào cho phép hacker tiêm script độc hại (JS) vào trang web để chạy trên trình duyệt của người dùng khác?",
        "difficulty": "Medium",
        "options": ["SQL Injection", "XSS (Cross-Site Scripting)", "CSRF (Cross-Site Request Forgery)", "DDoS"],
        "correctAnswers": [1],
        "multiSelect": False
    },
    # topic-sec-appsec (Essay)
    {
        "questionId": "q-sec-021",
        "category": "cybersecurity",
        "topicId": "topic-sec-appsec",
        "type": "ESSAY",
        "title": "Explain the difference between Cross-Site Scripting (XSS) and Cross-Site Request Forgery (CSRF). How do you mitigate them?",
        "difficulty": "Hard",
        "suggestedDuration": 180,
        "sampleAnswer": "XSS occurs when an attacker injects malicious client-side script into a trusted website, executing it in a victim's browser to steal cookies or session tokens. Mitigation: Input sanitization, output encoding, and strong Content Security Policies (CSP). CSRF occurs when a malicious site tricks a victim's browser into performing unauthorized actions on a trusted site where the user is currently authenticated (utilizing auto-sent cookies). Mitigation: Using Anti-CSRF Tokens, setting SameSite attributes on cookies to 'Strict' or 'Lax', and requiring re-authentication for sensitive actions."
    }
]

def seed_data():
    # 1. Seed bảng itcoach-topics
    print("==========================================")
    print("Starting seeding database table 'itcoach-topics'...")
    print("==========================================")
    try:
        with topics_table.batch_writer() as batch:
            for topic in all_topics:
                print(f"Adding topic: {topic['topicId']} - {topic['name']}...")
                batch.put_item(Item=topic)
        print("Successfully seeded all topics!")
    except Exception as e:
        print(f"Error seeding topics: {str(e)}")

    # 2. Seed bảng itcoach-questions
    print("\n==========================================")
    print("Starting seeding database table 'itcoach-questions'...")
    print("==========================================")
    try:
        with questions_table.batch_writer() as batch:
            for question in all_questions:
                print(f"Adding question [{question['type']}]: {question['questionId']} - {question['title'][:40]}...")
                batch.put_item(Item=question)
        print("Successfully seeded all questions (Quiz & Essay)!")
    except Exception as e:
        print(f"Error seeding questions: {str(e)}")

    print("\nAll database seeding completed successfully!")

if __name__ == "__main__":
    seed_data()
