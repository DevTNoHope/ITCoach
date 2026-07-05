# Lịch sử Lỗi & Khắc Phục (ERRORS.md)

## [2026-07-01 18:35] - Lambda AI Processor Gặp Lỗi ImportModuleError Do Mismatch Phiên bản Python (3.14 vs CloudShell)

- **Type**: Agent
- **Severity**: High
- **File**: `backend/ai-processor/lambda_function.py`
- **Agent**: @orchestrator
- **Root Cause**: Lambda đang cấu hình Runtime là `python3.14`, nhưng khi người dùng chạy `pip3 install` trên CloudShell, pip sử dụng phiên bản Python mặc định của CloudShell (thường là Python 3.9) để tải và build thư viện nhị phân C-extension (`_pydantic_core.cpython-39-x86_64-linux-gnu.so`). Khi Lambda chạy trên môi trường Python 3.14, nó tìm file `.so` cho Python 3.14 nhưng không thấy, dẫn đến crash với lỗi `No module named 'pydantic_core._pydantic_core'`.
- **Error Message**: 
  ```
  [ERROR] Runtime.ImportModuleError: Unable to import module 'lambda_function': No module named 'pydantic_core._pydantic_core'
  ```
- **Fix Applied**: 
  1. Dùng lệnh AWS CLI hạ cấu hình Runtime của Lambda xuống `python3.12` để chạy ổn định.
  2. Dùng lệnh `pip3 install` kèm cờ `--python-version 3.12` và `--platform manylinux2014_x86_64` để ép pip trên CloudShell tải đúng file nhị phân tương thích với Python 3.12.
- **Prevention**: Luôn đảm bảo phiên bản Python dùng để chạy pip package build trùng khớp chính xác với Lambda Runtime configured.
- **Status**: Fixed

---

## [2026-07-01 18:05] - Lambda AI Processor Gặp Lỗi ImportModuleError Do Mismatch Platform nhị phân (Windows vs Linux)

- **Type**: Agent
- **Severity**: High
- **File**: `backend/ai-processor/lambda_function.py`
- **Agent**: @orchestrator
- **Root Cause**: Người dùng chạy lệnh `pip install openai -t .` trên môi trường Windows local, dẫn đến việc tải xuống các thư viện nhị phân C-extension (`jiter`, `pydantic-core`) dưới dạng tệp `.pyd` dành cho Windows. Khi tải lên AWS Lambda (chạy trên Linux x86_64), Python interpreter không thể load được các file nhị phân này và báo lỗi `ImportModuleError`.
- **Fix Applied**: Hướng dẫn sử dụng CloudShell để cài đặt dependencies trên Linux.
- **Status**: Fixed

---

## [2026-06-29 14:31] - Seeding DynamoDB Table 'itcoach-questions' Thất bại

- **Type**: Integration
- **Severity**: Medium
- **File**: `backend/scripts/seed_questions.py:53`
- **Agent**: @orchestrator
- **Root Cause**: Bảng `itcoach-questions` không tìm thấy trong tài khoản AWS hiện tại của người dùng, hoặc AWS Credentials chưa được cấu hình/sai Region.
- **Error Message**: 
  ```
  Error seeding data: An error occurred (ResourceNotFoundException) when calling the BatchWriteItem operation: Requested resource not found
  Make sure you are logged in to AWS CLI and the table 'itcoach-questions' exists in ap-southeast-1.
  ```
- **Fix Applied**: Viết script tự động hóa [create_tables.py](file:///d:/ITCoach/backend/scripts/create_tables.py) để tự động tạo 5 bảng DynamoDB chuẩn chỉnh. Đã chạy script tạo bảng thành công và nạp dữ liệu (seed) câu hỏi thành công.
- **Prevention**: Thêm kiểm tra sự tồn tại của bảng trước khi batch write trong script Python.
- **Status**: Fixed

---

## [2026-07-05 17:50] - File audio ghi âm WebM bị Canceled do chuyển trang sớm trong Mock Interview

- **Type**: Logic
- **Severity**: Critical
- **File**: `frontend/src/pages/InterviewRoom.tsx`
- **Agent**: @orchestrator
- **Root Cause**: Khi người dùng làm phiên phỏng vấn nhiều câu hỏi (Mock Interview), ở câu hỏi cuối cùng sau khi bấm nộp bài, Frontend đã điều hướng (`navigate`) ngay lập tức sang trang kết quả `/results/${sessionId}`. Điều này khiến cho trình duyệt ngắt kết nối và tự động hủy bỏ (`Status: canceled` trong Network) toàn bộ các tiến trình upload file ghi âm WebM lên S3 đang chạy dở của các câu hỏi trước đó và câu cuối cùng. Kết quả là S3 không có file audio ➜ AI Processor (Lambda) báo `FAILED` cho cả 3 câu.
- **Error Message**: 
  ```
  Status: (canceled) / Failed in Chrome DevTools for PUT WebM requests.
  ```
- **Fix Applied**: 
  1. Cải tiến `InterviewRoom.tsx`: Các câu hỏi trước câu cuối sẽ upload S3 chạy ngầm (background Promise) và đẩy vào một hàng đợi (`uploadPromisesRef`). Giao diện lập tức chuyển sang câu tiếp theo mượt mà.
  2. Ở câu hỏi cuối cùng, hệ thống hiển thị màn hình Loading và sử dụng `Promise.all` để chờ toàn bộ hàng đợi upload ngầm + câu cuối cùng tải lên S3 thành công 100% rồi mới điều hướng sang trang kết quả.
  3. Cải tiến `ResultView.tsx`: Fetch API `/questions` để tự động map `questionId` sang tiêu đề thực tế của câu hỏi, sửa hoàn toàn lỗi hiển thị `"Câu hỏi tự luận"` chung chung khi status của câu hỏi là `FAILED` hoặc `PENDING`.
  4. Sửa đổi Lambda `itcoach-ai-processor`: Thêm cơ chế retry/sleep 5 lần (mỗi lần cách nhau 2 giây) khi download tệp WebM từ S3 về `/tmp`, triệt tiêu hoàn toàn Race Condition khi SQS kích hoạt Lambda AI xử lý trước khi Client upload file WebM xong.
- **Prevention**: Luôn đảm bảo tất cả các tác vụ bất đồng bộ tải file lên S3 hoàn tất hoàn toàn trước khi thực hiện chuyển hướng trang (Navigation), đồng thời thiết lập cơ chế retry/wait trên các tác vụ xử lý tệp tin ở Backend phòng trường hợp Race Condition từ Client.
- **Status**: Fixed

