import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Star, Play, Pause, Award, CheckCircle2, MessageSquareText, Volume2 } from 'lucide-react';
import { fetchAuthSession } from 'aws-amplify/auth';

interface ResultData {
  answerId: string;
  sessionId: string;
  questionId: string;
  status: 'PENDING' | 'COMPLETED' | 'FAILED';
  transcript?: string;
  score?: number;
  feedback?: string;
  sampleAnswer?: string;
  pollyAudioUrl?: string;
  questionTitle?: string;
}

export const ResultView: React.FC = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  
  const [result, setResult] = useState<ResultData | null>(null);
  const [loading, setLoading] = useState(true);
  const [pollingStatusText, setPollingStatusText] = useState('Đang khởi tạo phân tích AI...');
  const [error, setError] = useState<string | null>(null);
  
  // Audio state
  const [isPlaying, setIsPlaying] = useState(false);
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null);

  const fetchResult = async (showLoading = false) => {
    if (!sessionId) return;
    if (showLoading) setLoading(true);
    
    const apiUrl = import.meta.env.VITE_API_URL;
    try {
      const session = await fetchAuthSession();
      const token = session.tokens?.idToken?.toString();
      
      const response = await fetch(`${apiUrl}/results?sessionId=${sessionId}`, {
        headers: {
          'Authorization': token || ''
        }
      });
      
      if (!response.ok) throw new Error('Không thể tải kết quả đánh giá.');
      
      let data = await response.json();
      
      // Hỗ trợ tự động parse cho cả API Gateway Non-Proxy Integration
      if (data && typeof data.body === 'string' && data.statusCode) {
        try {
          data = JSON.parse(data.body);
        } catch (e) {
          console.error('Failed to parse nested body:', e);
        }
      }
      
      // API có thể trả về mảng kết quả của session, lấy câu trả lời mới nhất
      const answersList = Array.isArray(data) ? data : (data.answers || [data]);
      const currentAnswer = answersList[answersList.length - 1] as ResultData;
      
      setResult(currentAnswer);

      if (currentAnswer && currentAnswer.status === 'COMPLETED') {
        setLoading(false);
      } else if (currentAnswer && currentAnswer.status === 'FAILED') {
        setError('Xử lý AI thất bại. Vui lòng ghi âm và thử lại.');
        setLoading(false);
      } else {
        // Cập nhật text trạng thái ngẫu nhiên để tăng trải nghiệm UX khi chờ
        const statusSteps = [
          'Đang chuyển đổi giọng nói thành văn bản (Speech-to-Text)...',
          'AI đang phân tích tính chính xác của câu trả lời...',
          'So sánh với đáp án mẫu và đánh giá kỹ năng...',
          'Amazon Polly đang tổng hợp giọng nói cho câu trả lời mẫu...',
          'Đang chuẩn bị đóng gói kết quả...'
        ];
        const randomStep = statusSteps[Math.floor(Math.random() * statusSteps.length)];
        setPollingStatusText(randomStep);
      }

    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Lỗi kết nối máy chủ.');
      setLoading(false);
    }
  };

  // Polling cơ chế: Cứ mỗi 3 giây gọi API 1 lần nếu trạng thái là PENDING
  useEffect(() => {
    fetchResult(true);

    const interval = setInterval(() => {
      if (result?.status !== 'COMPLETED' && result?.status !== 'FAILED') {
        fetchResult(false);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [sessionId, result?.status]);

  // Điều khiển âm thanh Polly
  useEffect(() => {
    if (result?.pollyAudioUrl) {
      const newAudio = new Audio(result.pollyAudioUrl);
      newAudio.onended = () => setIsPlaying(false);
      setAudio(newAudio);
    }
    return () => {
      if (audio) {
        audio.pause();
      }
    };
  }, [result?.pollyAudioUrl]);

  const toggleAudio = () => {
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play();
      setIsPlaying(true);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-950 text-gray-100 flex flex-col items-center justify-center p-6 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(124,58,237,0.1),rgba(255,255,255,0))]">
        <div className="relative w-24 h-24 mb-8">
          {/* Lớp vòng tròn xoay */}
          <div className="absolute inset-0 border-4 border-brand-500/20 border-t-brand-500 rounded-full animate-spin"></div>
          {/* Lớp phát sáng nhấp nháy ở giữa */}
          <div className="absolute inset-3 bg-gradient-to-tr from-brand-600 to-purple-500 rounded-full animate-pulse flex items-center justify-center">
            <Volume2 className="w-6 h-6 text-white" />
          </div>
        </div>
        <h2 className="text-xl sm:text-2xl font-extrabold text-white mb-2">Đang phân tích bài phỏng vấn</h2>
        <p className="text-sm text-gray-400 text-center max-w-sm font-medium animate-pulse">
          {pollingStatusText}
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-dark-950 text-gray-100 flex flex-col items-center justify-center p-6">
        <div className="bg-red-950/20 border border-red-500/20 rounded-3xl p-8 max-w-md w-full text-center space-y-4">
          <h2 className="text-xl font-bold text-red-400">Đã xảy ra lỗi</h2>
          <p className="text-sm text-gray-300">{error}</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-2.5 bg-dark-900 hover:bg-dark-800 border border-dark-800 rounded-xl text-xs font-semibold cursor-pointer"
          >
            Quay về trang chính
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-950 text-gray-100">
      
      {/* Header bar */}
      <header className="border-b border-dark-800 bg-dark-900/40 backdrop-blur-md h-16 flex items-center justify-between px-4 sm:px-6 lg:px-8">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors border-0 bg-transparent cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Quay lại Thư viện
        </button>
        <span className="text-sm text-gray-500 font-medium">Kết quả đánh giá phỏng vấn</span>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        
        {/* Điểm số & Tổng quan */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-dark-900/40 border border-dark-800 rounded-3xl p-6 sm:p-8">
          
          <div className="flex flex-col items-center justify-center text-center p-4 border-b md:border-b-0 md:border-r border-dark-800">
            <span className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-2">Điểm Đánh Giá</span>
            <div className="relative inline-flex items-center justify-center">
              {/* Radial Score */}
              <div className="w-28 h-28 rounded-full bg-gradient-to-tr from-brand-600 to-purple-500 flex flex-col items-center justify-center shadow-lg shadow-brand-500/25">
                <span className="text-3xl font-extrabold text-white">{(result?.score || 0).toFixed(1)}</span>
                <span className="text-[10px] text-purple-200 uppercase font-semibold">Trên 10</span>
              </div>
            </div>
          </div>

          <div className="md:col-span-2 space-y-4 flex flex-col justify-center">
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>Phân tích hoàn thành bởi Trí tuệ nhân tạo</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white leading-snug">
              {result?.questionTitle || 'Câu hỏi phỏng vấn'}
            </h1>
          </div>

        </div>

        {/* Nội dung kết quả */}
        <div className="grid grid-cols-1 gap-6">
          
          {/* 1. Transcript câu trả lời của user */}
          <div className="bg-dark-900/30 border border-dark-850 rounded-3xl p-6 sm:p-8 space-y-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <MessageSquareText className="w-5 h-5 text-brand-500" />
              Nội dung câu trả lời dịch từ giọng nói (Speech-to-Text)
            </h2>
            <div className="bg-dark-950/60 border border-dark-850 rounded-2xl p-5 text-sm text-gray-300 leading-relaxed font-light whitespace-pre-line italic">
              "{result?.transcript || 'Không dịch được câu trả lời từ tệp âm thanh.'}"
            </div>
          </div>

          {/* 2. Nhận xét chi tiết từ AI */}
          <div className="bg-dark-900/30 border border-dark-850 rounded-3xl p-6 sm:p-8 space-y-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-yellow-500" />
              Đánh giá chuyên môn & Gợi ý cải thiện từ AI
            </h2>
            <div className="bg-dark-950/60 border border-dark-850 rounded-2xl p-5 text-sm text-gray-300 leading-relaxed whitespace-pre-line">
              {result?.feedback || 'Chưa có thông tin nhận xét.'}
            </div>
          </div>

          {/* 3. Câu trả lời mẫu & Audio Polly */}
          {result?.sampleAnswer && (
            <div className="bg-dark-900/30 border border-brand-500/10 rounded-3xl p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Star className="w-5 h-5 text-brand-500" />
                  Câu trả lời mẫu đề xuất (Sample Answer)
                </h2>
                
                {/* Nút phát giọng nói của Amazon Polly */}
                {result.pollyAudioUrl && (
                  <button
                    onClick={toggleAudio}
                    className="flex items-center gap-2 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs rounded-xl shadow-md shadow-brand-600/25 hover:shadow-brand-600/35 transition-all cursor-pointer"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="w-3.5 h-3.5 fill-white" />
                        Dừng nghe câu trả lời mẫu
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-white" />
                        Nghe câu trả lời mẫu (Polly)
                      </>
                    )}
                  </button>
                )}
              </div>

              <div className="bg-dark-950/60 border border-dark-850 rounded-2xl p-5 text-sm text-gray-300 leading-relaxed whitespace-pre-line">
                {result.sampleAnswer}
              </div>
            </div>
          )}

        </div>

      </main>
    </div>
  );
};
