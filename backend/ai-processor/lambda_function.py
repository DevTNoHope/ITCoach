import json
import boto3
import os
import datetime
from decimal import Decimal
from openai import OpenAI

# Khởi tạo AWS clients
s3_client = boto3.client('s3', region_name=os.environ.get('REGION', 'ap-southeast-1'))
dynamodb = boto3.resource('dynamodb', region_name=os.environ.get('REGION', 'ap-southeast-1'))
polly_client = boto3.client('polly', region_name=os.environ.get('REGION', 'ap-southeast-1'))

# Tên các bảng
TABLE_NAME_ANSWERS = os.environ.get('DYNAMODB_TABLE_ANSWERS', 'itcoach-answers')
TABLE_NAME_QUESTIONS = os.environ.get('DYNAMODB_TABLE_QUESTIONS', 'itcoach-questions')
TABLE_NAME_HISTORY = os.environ.get('DYNAMODB_TABLE_HISTORY', 'itcoach-history')
BUCKET_NAME = os.environ.get('S3_AUDIO_BUCKET', 'itcoach-audio-upload')

answers_table = dynamodb.Table(TABLE_NAME_ANSWERS)
questions_table = dynamodb.Table(TABLE_NAME_QUESTIONS)
history_table = dynamodb.Table(TABLE_NAME_HISTORY)

def lambda_handler(event, context):
    print("Received SQS event:", json.dumps(event))
    
    # Một event từ SQS có thể chứa nhiều record (ở đây batch_size cấu hình = 1)
    for record in event.get('Records', []):
        try:
            body = json.loads(record.get('body', '{}'))
            user_id = body.get('userId')
            session_id = body.get('sessionId')
            answer_id = body.get('answerId')
            question_id = body.get('questionId')
            s3_key = body.get('s3Key')
            
            if not all([user_id, session_id, answer_id, question_id, s3_key]):
                print(f"Error: Missing required fields in SQS message: {body}")
                continue
                
            print(f"Processing answer_id: {answer_id} for session_id: {session_id}")
            
            # 1. Truy vấn thông tin câu hỏi từ bảng itcoach-questions
            question_response = questions_table.get_item(Key={'questionId': question_id})
            question_item = question_response.get('Item')
            
            if not question_item:
                print(f"Error: Question {question_id} not found in database.")
                mark_answer_failed(answer_id)
                continue
                
            question_title = question_item.get('title')
            sample_answer = question_item.get('sampleAnswer', '')
            
            # 2. Tải file audio ghi âm từ S3 về vùng chứa tạm /tmp
            local_audio_path = f"/tmp/{answer_id}.webm"
            import time
            file_downloaded = False
            for attempt in range(5):
                try:
                    print(f"Downloading S3 file {s3_key} to {local_audio_path} (Attempt {attempt + 1})...")
                    s3_client.download_file(BUCKET_NAME, s3_key, local_audio_path)
                    file_downloaded = True
                    break
                except Exception as download_err:
                    print(f"S3 download attempt {attempt + 1} failed: {str(download_err)}")
                    time.sleep(2)
            
            if not file_downloaded:
                print(f"Error: Failed to download audio from S3 after 5 attempts.")
                mark_answer_failed(answer_id)
                continue
            
            # 3. Gọi OpenAI Whisper cho STT & Chat Completion GPT-4o cho Evaluation
            transcript = ""
            score = 7.0
            feedback = ""
            
            openai_api_key = os.environ.get('OPENAI_API_KEY')
            
            # Fallback mock logic phòng trường hợp OpenAI API Key chưa được config thật
            if not openai_api_key or openai_api_key.startswith('sk-xxxx'):
                print("Warning: Valid OpenAI API Key is missing. Using MOCK evaluation logic.")
                transcript = "This is a mock transcript of the candidate's answer. The real Speech-to-Text will run once you configure a valid OpenAI API Key in your environment variables."
                score = 8.0
                feedback = (
                    "**Đánh giá tổng quan (MOCK):**\n"
                    "Câu trả lời của bạn trình bày rõ ràng, mạch lạc, nắm được các khái niệm cốt lõi của câu hỏi.\n\n"
                    "**Điểm mạnh:**\n"
                    "- Phát âm tốt, tốc độ nói vừa phải.\n"
                    "- Cấu trúc câu trả lời có logic (Khái niệm -> Ví dụ).\n\n"
                    "**Điểm cần cải thiện:**\n"
                    "- Cần bổ sung thêm các ví dụ thực tế liên quan đến dự án bạn đã từng làm.\n"
                    "- Nêu rõ hơn các trade-offs (ưu nhược điểm) của công nghệ này."
                )
            else:
                try:
                    # Khởi tạo OpenAI Client tiêu chuẩn
                    print("Initializing standard OpenAI Client...")
                    openai_client = OpenAI(api_key=openai_api_key)
                    
                    # 3.1. Gọi Speech-to-Text (Whisper)
                    print("Calling OpenAI Whisper STT...")
                    with open(local_audio_path, "rb") as audio_file:
                        transcript_response = openai_client.audio.transcriptions.create(
                            model="whisper-1",
                            file=audio_file
                        )
                        transcript = transcript_response.text
                    print(f"Whisper Transcript: {transcript}")
                    
                    # 3.2. Gọi Chat Completion GPT-4o để đánh giá
                    print("Calling OpenAI GPT-4o for Evaluation...")
                    prompt = (
                        "You are an elite IT technical interviewer. Evaluate the candidate's response to the technical question.\n"
                        "Compare the candidate's answer to the Sample Answer. Give a score from 1.0 to 10.0.\n"
                        "Provide a structured, helpful feedback in Vietnamese language. Detail strengths, weaknesses, and key areas for improvement.\n"
                        "You must return the response strictly in JSON format with the following keys:\n"
                        '{"score": float, "feedback": "string", "suggested_improvement": "string"}'
                    )
                    
                    evaluation_response = openai_client.chat.completions.create(
                        model="gpt-4o",
                        response_format={"type": "json_object"},
                        messages=[
                            {"role": "system", "content": prompt},
                            {"role": "user", "content": f"Question: {question_title}\nSample Answer: {sample_answer}\nCandidate's Answer: {transcript}"}
                        ]
                    )
                    
                    eval_json = json.loads(evaluation_response.choices[0].message.content)
                    score = float(eval_json.get('score', 7.0))
                    
                    # Ghép feedback và suggested_improvement thành một chuỗi markdown đẹp mắt
                    fb_text = eval_json.get('feedback', '')
                    imp_text = eval_json.get('suggested_improvement', '')
                    feedback = f"**Nhận xét từ AI:**\n{fb_text}\n\n**Gợi ý cải thiện:**\n{imp_text}"
                    
                except Exception as oe:
                    print(f"OpenAI API Error: {str(oe)}. Falling back to mock evaluation.")
                    transcript = "Speech-to-Text failed or audio was empty."
                    score = 5.0
                    feedback = f"Không thể chấm điểm tự động do lỗi kết nối OpenAI: {str(oe)}"
            
            # 4. Gọi Amazon Polly để chuyển Sample Answer thành Audio mẫu (TTS)
            polly_s3_url = ""
            try:
                print("Calling Amazon Polly to generate speech for Sample Answer...")
                # Nếu câu trả lời mẫu bằng tiếng Anh thì dùng giọng Joanna (neural), nếu tiếng Việt dùng giọng Vy (standard/neural nếu hỗ trợ)
                # Mặc định ở đây ta phỏng vấn kỹ thuật bằng tiếng Anh nên dùng Joanna
                polly_response = polly_client.synthesize_speech(
                    Text=sample_answer or "No sample answer provided.",
                    OutputFormat='mp3',
                    VoiceId='Joanna',
                    Engine='neural'
                )
                
                # Lưu file Polly Audio lên S3
                polly_s3_key = f"polly/{user_id}/{session_id}/{answer_id}_sample.mp3"
                print(f"Uploading Polly audio to S3 key {polly_s3_key}...")
                s3_client.put_object(
                    Bucket=BUCKET_NAME,
                    Key=polly_s3_key,
                    Body=polly_response['AudioStream'].read(),
                    ContentType='audio/mp3'
                )
                
                # Tạo URL công khai hoặc presigned URL cho Polly.
                # Do bucket audio-upload đang ở dạng private, ta sẽ dùng presigned URL có thời hạn lâu dài, 
                # hoặc đơn giản là tạo Presigned URL cho audio Polly với hạn dùng 1 ngày (86400s)
                polly_s3_url = s3_client.generate_presigned_url(
                    ClientMethod='get_object',
                    Params={
                        'Bucket': BUCKET_NAME,
                        'Key': polly_s3_key
                    },
                    ExpiresIn=86400 # 1 ngày
                )
                
            except Exception as pe:
                print(f"Amazon Polly Error: {str(pe)}")
                # Tiếp tục xử lý, không để lỗi Polly làm nghẽn luồng chấm điểm
            
            # 5. Cập nhật kết quả bài làm vào bảng itcoach-answers
            timestamp = datetime.datetime.utcnow().isoformat()
            score_decimal = Decimal(str(score))
            answers_table.update_item(
                Key={'answerId': answer_id},
                UpdateExpression="set #st = :st, transcript = :tr, score = :sc, feedback = :fb, sampleAnswer = :sa, pollyAudioUrl = :pa, questionTitle = :qt, updatedAt = :ua",
                ExpressionAttributeNames={
                    '#st': 'status'
                },
                ExpressionAttributeValues={
                    ':st': 'COMPLETED',
                    ':tr': transcript,
                    ':sc': score_decimal,
                    ':fb': feedback,
                    ':sa': sample_answer,
                    ':pa': polly_s3_url,
                    ':qt': question_title,
                    ':ua': timestamp
                }
            )
            print(f"Updated DynamoDB answer table: {answer_id}")
            
            # 6. Ghi nhận lịch sử vào bảng itcoach-history
            # Sử dụng timestamp làm sort key
            history_table.put_item(
                Item={
                    'userId': user_id,
                    'timestamp': timestamp,
                    'sessionId': session_id,
                    'answerId': answer_id,
                    'questionId': question_id,
                    'averageScore': score_decimal,
                    'totalQuestions': 1
                }
            )
            print(f"Saved session history for user: {user_id}")
            
        except Exception as e:
            print(f"Fatal error processing SQS Record: {str(e)}")
            # Ghi nhận trạng thái FAILED cho answer để client nhận biết
            try:
                body = json.loads(record.get('body', '{}'))
                answer_id = body.get('answerId')
                if answer_id:
                    mark_answer_failed(answer_id)
            except:
                pass

def mark_answer_failed(answer_id):
    try:
        timestamp = datetime.datetime.utcnow().isoformat()
        answers_table.update_item(
            Key={'answerId': answer_id},
            UpdateExpression="set #st = :st, updatedAt = :ua",
            ExpressionAttributeNames={'#st': 'status'},
            ExpressionAttributeValues={':st': 'FAILED', ':ua': timestamp}
        )
        print(f"Marked answer {answer_id} as FAILED.")
    except Exception as ex:
        print(f"Error marking answer as failed: {str(ex)}")
