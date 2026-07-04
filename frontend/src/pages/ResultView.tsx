import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Star, Play, Pause, Award, CheckCircle2, MessageSquareText, Volume2, ChevronDown, ChevronUp } from 'lucide-react';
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
  const [resultsList, setResultsList] = useState<ResultData[]>([]);
  const [loading, setLoading] = useState(true);
  const [pollingStatusText, setPollingStatusText] = useState('Đang khởi tạo phân tích AI...');
  const [error, setError] = useState<string | null>(null);
  
  // State quản lý âm thanh cho từng câu hỏi riêng biệt
  const [playingAnswerId, setPlayingAnswerId] = useState<string | null>(null);
  const [currentAudio, setCurrentAudio] = useState<HTMLAudioElement | null>(null);

  // State mở rộng accordion của các câu hỏi (cho Mock Interview Report)
  const [expandedAnswers, setExpandedAnswers] = useState<Record<string, boolean>>({});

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
      
      const answersList = Array.isArray(data) ? data : (data.answers || [data]);
      setResultsList(answersList);
      
      if (answersList.length > 0) {
        // Mặc định lấy câu đầu tiên để fallback giao diện đơn câu
        setResult(answersList[answersList.length - 1]);
        
        // Tự động mở rộng câu hỏi đầu tiên trên danh sách báo cáo
        if (Object.keys(expandedAnswers).length === 0) {
          setExpandedAnswers({ [answersList[0].answerId]: true });
        }
      }
      
      // Kiểm tra xem tất cả các câu trả lời trong session đã xử lý xong chưa
      const isAllFinished = answersList.every(
        (a: ResultData) => a.status === 'COMPLETED' || a.status === 'FAILED'
      );

      if (isAllFinished) {
        setLoading(false);
      } else {
        // Cập nhật text trạng thái ngẫu nhiên để tăng trải nghiệm UX khi chờ
        const statusSteps = [
          'Đang dịch giọng nói thành văn bản (Speech-to-Text)...',
          'AI đang chấm điểm chi tiết chuyên môn...',
          'Phân tích các gợi ý cải thiện của chuyên gia...',
          'Amazon Polly đang chuẩn bị file phát âm câu mẫu...',
          'Đang hoàn tất đóng gói toàn bộ buổi phỏng vấn...'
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

  // Fetch kết quả lần đầu khi sessionId thay đổi
  useEffect(() => {
    fetchResult(true);
  }, [sessionId]);

  // Polling cơ chế: Cứ mỗi 3 giây gọi API 1 lần nếu có câu hỏi chưa COMPLETED hoặc FAILED
  useEffect(() => {
    if (resultsList.length === 0) return;

    const isAllFinished = resultsList.every(
      (a) => a.status === 'COMPLETED' || a.status === 'FAILED'
    );

    if (isAllFinished) return;

    const interval = setInterval(() => {
      fetchResult(false); // fetch ngầm, không set loading = true để tránh nhấp nháy UI
    }, 3500);

    return () => clearInterval(interval);
  }, [sessionId, resultsList]);

  // Giải phóng tài nguyên âm thanh khi unmount
  useEffect(() => {
    return () => {
      if (currentAudio) {
        currentAudio.pause();
      }
    };
  }, [currentAudio]);

  const toggleAudioForAnswer = (answerId: string, audioUrl: string) => {
    if (playingAnswerId === answerId) {
      currentAudio?.pause();
      setPlayingAnswerId(null);
    } else {
      if (currentAudio) {
        currentAudio.pause();
      }
      const newAudio = new Audio(audioUrl);
      newAudio.play();
      newAudio.onended = () => setPlayingAnswerId(null);
      setCurrentAudio(newAudio);
      setPlayingAnswerId(answerId);
    }
  };

  const toggleExpandedAnswer = (answerId: string) => {
    setExpandedAnswers(prev => ({
      ...prev,
      [answerId]: !prev[answerId]
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-950 text-gray-100 flex flex-col items-center justify-center p-6 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(124,58,237,0.1),rgba(255,255,255,0))]">
        <div className="relative w-24 h-24 mb-8">
          <div className="absolute inset-0 border-4 border-brand-500/20 border-t-brand-500 rounded-full animate-spin"></div>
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

  // Fallback nếu không tìm thấy bất kỳ câu trả lời nào
  if (!loading && resultsList.length === 0) {
    return (
      <div className="min-h-screen bg-dark-950 text-gray-100 flex flex-col items-center justify-center p-6">
        <div className="bg-dark-900/40 border border-dark-800 rounded-3xl p-8 max-w-md w-full text-center space-y-4">
          <h2 className="text-xl font-bold text-gray-300">Không tìm thấy kết quả</h2>
          <p className="text-sm text-gray-400">Không tìm thấy dữ liệu đánh giá nào cho phiên phỏng vấn này.</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-2.5 bg-dark-950 hover:bg-dark-850 border border-dark-800 rounded-xl text-xs font-semibold cursor-pointer"
          >
            Quay về Dashboard
          </button>
        </div>
      </div>
    );
  }

  // TÍNH TOÁN ĐIỂM TRUNG BÌNH KHI LÀ PHIÊN NHIỀU CÂU HỎI
  const isMockSession = resultsList.length > 1;
  const overallScore = isMockSession
    ? resultsList.reduce((acc, r) => acc + (r.score || 0), 0) / resultsList.length
    : (result?.score || 0);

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
        <span className="text-sm text-gray-500 font-medium">
          {isMockSession ? 'Báo cáo Mock Interview' : 'Kết quả đánh giá phỏng vấn'}
        </span>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        
        {/* ĐIỂM SỐ TỔNG QUAN */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-dark-900/40 border border-dark-800 rounded-3xl p-6 sm:p-8">
          <div className="flex flex-col items-center justify-center text-center p-4 border-b md:border-b-0 md:border-r border-dark-800">
            <span className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-2">
              {isMockSession ? 'Điểm trung bình' : 'Điểm Đánh Giá'}
            </span>
            <div className="relative inline-flex items-center justify-center">
              <div className="w-28 h-28 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-500 flex flex-col items-center justify-center shadow-lg shadow-indigo-500/25">
                <span className="text-3xl font-extrabold text-white">{overallScore.toFixed(1)}</span>
                <span className="text-[10px] text-purple-200 uppercase font-semibold">Trên 10</span>
              </div>
            </div>
          </div>

          <div className="md:col-span-2 space-y-4 flex flex-col justify-center">
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>
                {isMockSession 
                  ? `Đánh giá hoàn tất cho buổi phỏng vấn thử (${resultsList.length} câu hỏi)`
                  : 'Phân tích hoàn thành bởi Trí tuệ nhân tạo'
                }
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white leading-snug">
              {isMockSession 
                ? `Mock Interview Session - Lĩnh vực: ${resultsList[0]?.questionTitle?.split(':')[0] || 'Chuyên môn'}`
                : (result?.questionTitle || 'Câu hỏi phỏng vấn')
              }
            </h1>
          </div>
        </div>

        {/* 1. GIAO DIỆN ĐƠN CÂU HỎI CŨ (Tương thích ngược) */}
        {!isMockSession && result && (
          <div className="grid grid-cols-1 gap-6">
            <div className="bg-dark-900/30 border border-dark-850 rounded-3xl p-6 sm:p-8 space-y-4">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <MessageSquareText className="w-5 h-5 text-brand-500" />
                Nội dung câu trả lời dịch từ giọng nói (Speech-to-Text)
              </h2>
              <div className="bg-dark-950/60 border border-dark-850 rounded-2xl p-5 text-sm text-gray-300 leading-relaxed font-light whitespace-pre-line italic">
                "{result.transcript || 'Không dịch được câu trả lời từ tệp âm thanh.'}"
              </div>
            </div>

            <div className="bg-dark-900/30 border border-dark-850 rounded-3xl p-6 sm:p-8 space-y-4">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Award className="w-5 h-5 text-yellow-500" />
                Đánh giá chuyên môn & Gợi ý cải thiện từ AI
              </h2>
              <div className="bg-dark-950/60 border border-dark-850 rounded-2xl p-5 text-sm text-gray-300 leading-relaxed whitespace-pre-line">
                {result.feedback || 'Chưa có thông tin nhận xét.'}
              </div>
            </div>

            {result.sampleAnswer && (
              <div className="bg-dark-900/30 border border-brand-500/10 rounded-3xl p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <Star className="w-5 h-5 text-brand-500" />
                    Câu trả lời mẫu đề xuất (Sample Answer)
                  </h2>
                  
                  {result.pollyAudioUrl && (
                    <button
                      onClick={() => toggleAudioForAnswer(result.answerId, result.pollyAudioUrl!)}
                      className="flex items-center gap-2 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs rounded-xl shadow-md shadow-brand-600/25 hover:shadow-brand-600/35 transition-all cursor-pointer"
                    >
                      {playingAnswerId === result.answerId ? (
                        <>
                          <Pause className="w-3.5 h-3.5 fill-white" />
                          Dừng nghe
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
        )}

        {/* 2. GIAO DIỆN BÁO CÁO MOCK INTERVIEW PHỨC HỢP (Nhận diện nhiều câu) */}
        {isMockSession && (
          <div className="space-y-6">
            <h2 className="text-lg font-extrabold text-white tracking-wide uppercase">Báo cáo đánh giá chi tiết từng câu hỏi</h2>
            
            <div className="space-y-4">
              {resultsList.map((item, idx) => {
                const isExpanded = expandedAnswers[item.answerId];
                return (
                  <div 
                    key={item.answerId}
                    className={`border rounded-3xl overflow-hidden transition-all duration-300 ${
                      isExpanded 
                        ? 'bg-dark-900/40 border-dark-800 shadow-xl' 
                        : 'bg-dark-900/10 border-dark-900 hover:border-dark-850'
                    }`}
                  >
                    
                    {/* Header câu hỏi */}
                    <div 
                      onClick={() => toggleExpandedAnswer(item.answerId)}
                      className="p-5 sm:p-6 flex items-start justify-between gap-4 cursor-pointer select-none"
                    >
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1.5">
                          <span className="text-[10px] text-gray-500 font-bold">Câu hỏi #{idx + 1}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                            item.status === 'COMPLETED' 
                              ? 'bg-emerald-950/20 border-emerald-500/25 text-emerald-400'
                              : 'bg-amber-950/20 border-amber-500/25 text-amber-400'
                          }`}>
                            {item.status}
                          </span>
                        </div>
                        <h3 className="text-sm sm:text-base font-bold text-slate-200 leading-snug">
                          {item.questionTitle || 'Câu hỏi tự luận'}
                        </h3>
                      </div>
                      
                      <div className="flex items-center space-x-4 shrink-0">
                        {item.status === 'COMPLETED' && (
                          <span className="px-2.5 py-1 bg-indigo-950 border border-indigo-900/80 text-indigo-400 text-xs font-black rounded-lg">
                            {item.score?.toFixed(1)} đ
                          </span>
                        )}
                        <div className="text-gray-500">
                          {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                        </div>
                      </div>
                    </div>

                    {/* Chi tiết câu trả lời mở rộng */}
                    {isExpanded && (
                      <div className="px-5 pb-6 sm:px-6 space-y-5 border-t border-dark-850/60 pt-4">
                        
                        {/* 1. Speech-to-Text */}
                        <div className="space-y-2">
                          <span className="text-[11px] font-black text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                            <MessageSquareText className="w-4 h-4 text-indigo-400" />
                            Câu trả lời của bạn (Speech-to-Text)
                          </span>
                          <div className="bg-dark-950/60 border border-dark-850 rounded-xl p-4 text-xs sm:text-sm text-gray-300 italic">
                            "{item.transcript || 'Không dịch được âm thanh.'}"
                          </div>
                        </div>

                        {/* 2. Nhận xét AI */}
                        <div className="space-y-2">
                          <span className="text-[11px] font-black text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                            <Award className="w-4 h-4 text-yellow-500" />
                            Đánh giá chi tiết từ AI
                          </span>
                          <div className="bg-dark-950/60 border border-dark-850 rounded-xl p-4 text-xs sm:text-sm text-gray-300 leading-relaxed whitespace-pre-line">
                            {item.feedback || 'Đang phân tích nhận xét...'}
                          </div>
                        </div>

                        {/* 3. Gợi ý đáp án mẫu */}
                        {item.sampleAnswer && (
                          <div className="space-y-3 bg-dark-950/40 border border-dark-850 rounded-xl p-4">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-dark-850/60">
                              <span className="text-[11px] font-black text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                                <Star className="w-4 h-4 text-indigo-400" />
                                Gợi ý câu trả lời mẫu (Sample Answer)
                              </span>
                              
                              {item.pollyAudioUrl && (
                                <button
                                  onClick={() => toggleAudioForAnswer(item.answerId, item.pollyAudioUrl!)}
                                  className="flex items-center gap-1 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[10px] rounded-lg shadow-md transition-all cursor-pointer"
                                >
                                  {playingAnswerId === item.answerId ? (
                                    <>
                                      <Pause className="w-3 h-3 fill-white" />
                                      Dừng nghe
                                    </>
                                  ) : (
                                    <>
                                      <Play className="w-3 h-3 fill-white" />
                                      Nghe mẫu (Polly)
                                    </>
                                  )}
                                </button>
                              )}
                            </div>
                            <p className="text-xs sm:text-sm text-gray-300 leading-relaxed whitespace-pre-line pt-1">
                              {item.sampleAnswer}
                            </p>
                          </div>
                        )}

                      </div>
                    )}

                  </div>
                );
              })}
            </div>
          </div>
        )}

      </main>
    </div>
  );
};
