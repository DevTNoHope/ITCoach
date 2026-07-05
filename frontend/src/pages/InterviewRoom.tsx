import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useParams, useNavigate } from 'react-router-dom';
import { Mic, Square, Play, RefreshCw, Send, ArrowLeft, Clock, Info } from 'lucide-react';
import { fetchAuthSession } from 'aws-amplify/auth';
import AnimatedBackground from '../components/ui/AnimatedBackground';

interface Question {
  questionId: string;
  category: string;
  title: string;
  difficulty: string;
  suggestedDuration: number;
}

export const InterviewRoom: React.FC = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  
  // Hỗ trợ cả 1 câu hỏi đơn lẻ (tương thích ngược) hoặc mảng câu hỏi (Mock Interview)
  const stateQuestions = location.state?.questions as Question[];
  const singleQuestion = location.state?.question as Question;
  
  const questions: Question[] = stateQuestions || (singleQuestion ? [singleQuestion] : []);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  
  const question = questions[currentQuestionIndex];
  
  // Điều hướng về dashboard nếu không có thông tin câu hỏi
  useEffect(() => {
    if (questions.length === 0 || !sessionId) {
      navigate('/');
    }
  }, [questions, sessionId, navigate]);

  const [timeLeft, setTimeLeft] = useState(120);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingStopped, setRecordingStopped] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const uploadPromisesRef = useRef<Promise<any>[]>([]);

  // Tự động cập nhật thời gian và reset ghi âm khi chuyển câu hỏi
  useEffect(() => {
    if (question) {
      setTimeLeft(question.suggestedDuration || 120);
      setAudioBlob(null);
      setAudioUrl(null);
      setRecordingStopped(false);
      setIsRecording(false);
      setError(null);
    }
  }, [currentQuestionIndex, question]);

  // Bộ đếm thời gian
  useEffect(() => {
    if (isRecording && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleStopRecording();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRecording, timeLeft]);

  // Bắt đầu ghi âm
  const handleStartRecording = async () => {
    audioChunksRef.current = [];
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mediaRecorderRef.current = mediaRecorder;
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const audioUrl = URL.createObjectURL(audioBlob);
        setAudioBlob(audioBlob);
        setAudioUrl(audioUrl);
        setRecordingStopped(true);
        
        // Tắt tất cả mic streams để giải phóng tài nguyên
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingStopped(false);
    } catch (err) {
      console.error('Không thể truy cập microphone:', err);
      setError('Vui lòng cấp quyền truy cập Microphone để ghi âm câu trả lời.');
    }
  };

  // Dừng ghi âm
  const handleStopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  // Thử lại (Reset ghi âm)
  const handleResetRecording = () => {
    setAudioBlob(null);
    setAudioUrl(null);
    setRecordingStopped(false);
    setTimeLeft(question.suggestedDuration || 120);
  };

  // Gửi câu trả lời
  const handleSubmit = async () => {
    if (!audioBlob || !sessionId || !question) return;

    const currentBlob = audioBlob;
    const currentQ = question;
    const isLastQuestion = currentQuestionIndex === questions.length - 1;

    const apiUrl = import.meta.env.VITE_API_URL;
    if (!apiUrl) {
      setError('Cấu hình API không hợp lệ.');
      return;
    }

    // Helper function xử lý việc upload single question
    const performSingleUpload = async (blob: Blob, q: Question) => {
      const session = await fetchAuthSession();
      const token = session.tokens?.idToken?.toString();

      // 1. Gọi API Gateway để lấy Presigned URL và tạo bản ghi answers PENDING
      const response = await fetch(`${apiUrl}/answers`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token || ''
        },
        body: JSON.stringify({
          sessionId: sessionId,
          questionId: q.questionId
        })
      });

      if (!response.ok) {
        throw new Error(`Lỗi tạo yêu cầu nộp bài cho câu: ${q.title}`);
      }

      let data = await response.json();
      if (data && typeof data.body === 'string' && data.statusCode) {
        try {
          data = JSON.parse(data.body);
        } catch (e) {
          console.error('Failed to parse nested body:', e);
        }
      }

      const { presignedUrl } = data;

      // 2. Upload file nhị phân trực tiếp lên S3 qua Presigned URL
      const uploadResponse = await fetch(presignedUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': 'audio/webm'
        },
        body: blob
      });

      if (!uploadResponse.ok) {
        throw new Error(`Không thể tải file âm thanh lên S3 cho câu: ${q.title}`);
      }

      console.log("Upload audio to S3 successfully for questionId:", q.questionId);
    };

    if (!isLastQuestion) {
      // 1. Nếu không phải câu hỏi cuối -> Đẩy promise upload chạy ngầm
      const bgPromise = performSingleUpload(currentBlob, currentQ).catch(err => {
        console.error("Background upload failed:", err);
        setError(`Lỗi tải lên ngầm câu: ${currentQ.title}. AI có thể không nhận xét được câu này.`);
      });
      uploadPromisesRef.current.push(bgPromise);

      // 2. Chuyển sang câu hỏi tiếp theo ngay lập tức (trải nghiệm mượt mà)
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      // 2. Nếu là câu hỏi cuối -> Phải đợi toàn bộ các câu trước + câu này upload xong
      setLoading(true);
      setError(null);

      try {
        // Chờ cả các background uploads và câu cuối cùng này
        await Promise.all([
          ...uploadPromisesRef.current,
          performSingleUpload(currentBlob, currentQ)
        ]);

        // Điều hướng sang trang kết quả sau khi tất cả đã upload lên S3 thành công!
        navigate(`/results/${sessionId}`);
      } catch (err: any) {
        console.error("Error finalizing mock session upload:", err);
        setError(err.message || 'Lỗi gửi bài phỏng vấn. Vui lòng thử lại.');
        setLoading(false);
      }
    }
  };

  // Format thời gian hiển thị: MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (!question) return null;

  return (
    <div className="min-h-screen relative text-gray-100 flex flex-col" style={{ backgroundColor: 'var(--bg-base)' }}>
      <AnimatedBackground />
      
      {/* Top bar */}
      <header className="relative z-10 border-b border-slate-800 bg-slate-900/40 backdrop-blur-md h-16 flex items-center justify-between px-4 sm:px-6 lg:px-8">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors border-0 bg-transparent cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Quay lại Thư viện
        </button>
        
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-blue-500" />
          <span className={`text-sm font-bold font-mono ${timeLeft < 15 ? 'text-red-500 animate-pulse' : 'text-gray-200'}`}>
            Thời gian còn lại: {formatTime(timeLeft)}
          </span>
        </div>
      </header>

      {/* Main layout */}
      <main className="relative z-10 flex-1 max-w-4xl mx-auto w-full px-4 py-8 flex flex-col justify-between gap-8">
        
        {/* Card câu hỏi */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 sm:p-8 shadow-xl shadow-blue-950/10 mt-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                question.difficulty === 'Easy' ? 'bg-emerald-950/30 border-emerald-500/20 text-emerald-400' :
                question.difficulty === 'Medium' ? 'bg-amber-950/30 border-amber-500/20 text-amber-400' :
                'bg-red-950/30 border-red-500/20 text-red-400'
              }`}>
                {question.difficulty}
              </span>
              <span className="text-xs text-gray-500 capitalize">Chủ đề: {question.category}</span>
            </div>
            
            {questions.length > 1 && (
              <span className="text-xs font-bold text-indigo-400">
                Câu hỏi {currentQuestionIndex + 1} / {questions.length}
              </span>
            )}
          </div>

          <h2 className="text-xl sm:text-2xl font-extrabold text-white leading-relaxed mb-6">
            {question.title}
          </h2>

          <div className="bg-slate-950/50 border border-slate-800 rounded-2xl p-4 flex gap-3 text-xs text-gray-400">
            <Info className="w-5 h-5 text-blue-500 shrink-0" />
            <div>
              <p className="font-semibold text-gray-300 mb-1">Gợi ý cách trả lời:</p>
              <p>Nói rõ ràng, trình bày logic theo các bước: Khái niệm &rarr; Cách thức hoạt động &rarr; So sánh/Ví dụ thực tế &rarr; Trade-offs.</p>
            </div>
          </div>
        </div>

        {/* Khu vực Ghi âm & Tương tác */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-8 flex flex-col items-center justify-center gap-6 min-h-[300px] relative overflow-hidden">
          
          {error && (
            <div className="absolute top-4 left-4 right-4 p-3 bg-red-950/40 border border-red-500/30 rounded-xl text-red-200 text-xs text-center">
              {error}
            </div>
          )}

          {/* Sóng âm giả lập (Waveform Animation) khi đang ghi âm */}
          {isRecording && (
            <div className="flex items-center justify-center gap-1.5 h-16 mb-2">
              {[...Array(9)].map((_, i) => (
                <div
                  key={i}
                  className="w-1.5 bg-gradient-to-t from-blue-600 to-cyan-400 rounded-full animate-bounce"
                  style={{
                    height: '100%',
                    animationDuration: `${0.6 + i * 0.15}s`,
                    animationDelay: `${i * 0.05}s`
                  }}
                />
              ))}
            </div>
          )}

          {/* Player nghe lại khi đã dừng ghi âm */}
          {recordingStopped && audioUrl && (
            <div className="w-full max-w-md bg-slate-950/80 border border-slate-800 rounded-2xl p-4 flex flex-col items-center gap-3">
              <span className="text-xs text-gray-400 font-semibold">Nghe lại câu trả lời của bạn:</span>
              <audio src={audioUrl} controls className="w-full focus:outline-none" />
            </div>
          )}

          {/* Nút điều khiển */}
          <div className="flex items-center justify-center gap-6 mt-4">
            
            {/* Thử lại (Chỉ hiện khi đã ghi âm xong) */}
            {recordingStopped && (
              <button
                onClick={handleResetRecording}
                disabled={loading}
                className="flex flex-col items-center gap-1 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-gray-400 hover:text-white p-3 rounded-full transition-all cursor-pointer"
                title="Ghi âm lại"
              >
                <RefreshCw className="w-5 h-5" />
                <span className="text-[10px]">Ghi âm lại</span>
              </button>
            )}

            {/* Nút Record chính */}
            {!isRecording && !recordingStopped ? (
              <button
                onClick={handleStartRecording}
                className="w-20 h-20 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-500 hover:from-blue-700 hover:to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20 hover:scale-105 transition-all text-white cursor-pointer"
                title="Bắt đầu nói"
              >
                <Mic className="w-8 h-8" />
              </button>
            ) : isRecording ? (
              <button
                onClick={handleStopRecording}
                className="w-20 h-20 rounded-full bg-red-600 hover:bg-red-700 flex items-center justify-center shadow-lg shadow-red-500/25 hover:scale-105 transition-all text-white animate-pulse cursor-pointer"
                title="Dừng ghi âm"
              >
                <Square className="w-8 h-8" />
              </button>
            ) : null}

            {/* Preview nút Play nếu chưa bấm submit */}
            {recordingStopped && !audioUrl && (
              <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-gray-500">
                <Play className="w-5 h-5" />
              </div>
            )}

          </div>

          {/* Gợi ý trạng thái */}
          <div className="text-center text-sm">
            {!isRecording && !recordingStopped && (
              <p className="text-gray-400">Nhấn nút Microphone để bắt đầu trả lời bằng giọng nói</p>
            )}
            {isRecording && (
              <p className="text-red-400 font-medium animate-pulse">Hệ thống đang ghi âm... Hãy nói câu trả lời của bạn</p>
            )}
            {recordingStopped && (
              <p className="text-emerald-400 font-medium">Đã ghi âm xong! Bạn có thể nghe lại hoặc nộp bài phỏng vấn</p>
            )}
          </div>

        </div>

        {/* Nút Submit nộp bài */}
        <div className="flex items-center justify-end mb-4">
          <button
            onClick={handleSubmit}
            disabled={!audioBlob || loading}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 text-white font-semibold rounded-2xl py-3.5 px-8 shadow-lg shadow-blue-600/20 hover:shadow-blue-600/35 transition-all duration-300 cursor-pointer"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Đang gửi bài...
              </>
            ) : (
              <>
                Nộp câu trả lời
                <Send className="w-4 h-4" />
              </>
            )}
          </button>
        </div>

      </main>
    </div>
  );
};
