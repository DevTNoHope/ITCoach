import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Star, Play, Pause, Award, CheckCircle2, 
  MessageSquareText, Volume2, ChevronDown, ChevronUp 
} from 'lucide-react';
import { fetchAuthSession } from 'aws-amplify/auth';
import { useLang } from '../context/LanguageContext';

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
  const { lang } = useLang();
  
  const [result, setResult] = useState<ResultData | null>(null);
  const [resultsList, setResultsList] = useState<ResultData[]>([]);
  const [loading, setLoading] = useState(true);
  const [pollingStatusText, setPollingStatusText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [allQuestions, setAllQuestions] = useState<any[]>([]);
  
  // State quản lý âm thanh cho từng câu hỏi riêng biệt
  const [playingAnswerId, setPlayingAnswerId] = useState<string | null>(null);
  const [currentAudio, setCurrentAudio] = useState<HTMLAudioElement | null>(null);

  // State mở rộng accordion của các câu hỏi (cho Mock Interview Report)
  const [expandedAnswers, setExpandedAnswers] = useState<Record<string, boolean>>({});

  // Dictionary nội bộ hỗ trợ đa ngôn ngữ
  const t = {
    vi: {
      analyzing: 'Đang phân tích bài phỏng vấn',
      initAi: 'Đang khởi tạo phân tích AI...',
      errorTitle: 'Đã xảy ra lỗi',
      backHome: 'Quay về trang chính',
      backProfile: 'Quay lại Hồ sơ cá nhân',
      evalResult: 'Kết quả đánh giá phỏng vấn',
      evalScore: 'Điểm Đánh Giá',
      outOf10: 'Trên 10',
      completedByAi: 'Phân tích hoàn thành bởi Trí tuệ nhân tạo',
      transcriptTitle: 'Nội dung câu trả lời dịch từ giọng nói (Speech-to-Text)',
      transcriptEmpty: 'Không dịch được câu trả lời từ tệp âm thanh.',
      feedbackTitle: 'Đánh giá chuyên môn & Gợi ý cải thiện từ AI',
      feedbackEmpty: 'Chưa có thông tin nhận xét.',
      sampleAnswerTitle: 'Câu trả lời mẫu đề xuất (Sample Answer)',
      stopAudio: 'Dừng nghe câu trả lời mẫu',
      playAudio: 'Nghe câu trả lời mẫu (Polly)',
      loadingHistory: 'Đang chuẩn bị đóng gói kết quả...',
      sttProcess: 'Đang chuyển đổi giọng nói thành văn bản (Speech-to-Text)...',
      aiProcess: 'AI đang phân tích tính chính xác của câu trả lời...',
      compareProcess: 'So sánh với đáp án mẫu và đánh giá kỹ năng...',
      pollyProcess: 'Amazon Polly đang tổng hợp giọng nói cho câu trả lời mẫu...',
      mockReportTitle: 'Báo cáo đánh giá chi tiết từng câu hỏi',
      questionLabel: (idx: number) => `Câu hỏi #${idx}`,
      overallScoreLabel: 'Điểm trung bình',
      mockSessionTitle: (field: string) => `Mock Interview Session - Lĩnh vực: ${field}`,
      listenSample: 'Nghe mẫu (Polly)',
      stopListen: 'Dừng nghe',
      emptyResultTitle: 'Không tìm thấy kết quả',
      emptyResultDesc: 'Không tìm thấy dữ liệu đánh giá nào cho phiên phỏng vấn này.',
      backDashboardBtn: 'Quay về Dashboard'
    },
    en: {
      analyzing: 'Analyzing your interview',
      initAi: 'Initializing AI analysis...',
      errorTitle: 'An error occurred',
      backHome: 'Return to Home Page',
      backProfile: 'Back to My Profile',
      evalResult: 'Interview Evaluation Results',
      evalScore: 'Evaluation Score',
      outOf10: 'Out of 10',
      completedByAi: 'Analysis completed by Artificial Intelligence',
      transcriptTitle: 'Transcript translated from voice (Speech-to-Text)',
      transcriptEmpty: 'Could not transcribe answer from audio file.',
      feedbackTitle: 'Professional evaluation & AI improvement suggestions',
      feedbackEmpty: 'No feedback available.',
      sampleAnswerTitle: 'Suggested Sample Answer',
      stopAudio: 'Stop sample audio',
      playAudio: 'Listen to sample answer (Polly)',
      loadingHistory: 'Preparing result package...',
      sttProcess: 'Converting speech to text (Speech-to-Text)...',
      aiProcess: 'AI is analyzing answer accuracy...',
      compareProcess: 'Comparing with sample answer and grading skills...',
      pollyProcess: 'Amazon Polly is generating sample audio...',
      mockReportTitle: 'Detailed Evaluation Report for Each Question',
      questionLabel: (idx: number) => `Question #${idx}`,
      overallScoreLabel: 'Average Score',
      mockSessionTitle: (field: string) => `Mock Interview Session - Field: ${field}`,
      listenSample: 'Listen Sample (Polly)',
      stopListen: 'Stop listening',
      emptyResultTitle: 'No results found',
      emptyResultDesc: 'Could not find any evaluation data for this interview session.',
      backDashboardBtn: 'Back to Dashboard'
    }
  }[lang];

  const fetchAllQuestions = async () => {
    const apiUrl = import.meta.env.VITE_API_URL;
    if (!apiUrl) return;
    try {
      const session = await fetchAuthSession();
      const token = session.tokens?.idToken?.toString();
      const response = await fetch(`${apiUrl}/questions`, {
        headers: {
          'Authorization': token || ''
        }
      });
      if (response.ok) {
        let data = await response.json();
        if (data && typeof data.body === 'string' && data.statusCode) {
          try {
            data = JSON.parse(data.body);
          } catch (e) {}
        }
        const list = Array.isArray(data) ? data : (data.questions || []);
        setAllQuestions(list);
      }
    } catch (e) {
      console.error("Failed to fetch questions list in ResultView:", e);
    }
  };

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
        // Mặc định lấy câu đầu tiên làm fallback giao diện đơn câu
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
        const statusSteps = [
          t.sttProcess,
          t.aiProcess,
          t.compareProcess,
          t.pollyProcess,
          t.loadingHistory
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

  useEffect(() => {
    setPollingStatusText(t.initAi);
  }, [lang]);

  // Fetch kết quả lần đầu khi sessionId thay đổi
  useEffect(() => {
    fetchAllQuestions();
    fetchResult(true);
  }, [sessionId]);

  // Polling cơ chế: Cứ mỗi 3.5 giây gọi API 1 lần nếu có câu hỏi chưa COMPLETED hoặc FAILED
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
      <div className="max-w-4xl mx-auto px-6 py-24 flex flex-col items-center justify-center min-h-[60vh]">
        <div className="relative w-20 h-20 mb-8">
          <div className="absolute inset-0 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
          <div className="absolute inset-3 bg-gradient-to-tr from-blue-600 to-purple-500 rounded-full animate-pulse flex items-center justify-center">
            <Volume2 className="w-5 h-5 text-white" />
          </div>
        </div>
        <h2 className="text-xl sm:text-2xl font-extrabold text-white mb-2">{t.analyzing}</h2>
        <p className="text-sm text-gray-400 text-center max-w-sm font-medium animate-pulse">
          {pollingStatusText}
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-md mx-auto px-6 py-24 min-h-[60vh] flex items-center justify-center">
        <div 
          className="rounded-3xl p-8 text-center space-y-4 border backdrop-blur-xl"
          style={{
            backgroundColor: 'rgba(239, 68, 68, 0.05)',
            borderColor: 'rgba(239, 68, 68, 0.2)'
          }}
        >
          <h2 className="text-xl font-bold text-red-400">{t.errorTitle}</h2>
          <p className="text-sm text-gray-300">{error}</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-semibold cursor-pointer text-white transition-colors"
          >
            {t.backHome}
          </button>
        </div>
      </div>
    );
  }

  if (!loading && resultsList.length === 0) {
    return (
      <div className="max-w-md mx-auto px-6 py-24 min-h-[60vh] flex items-center justify-center">
        <div 
          className="rounded-3xl p-8 text-center space-y-4 border backdrop-blur-xl"
          style={{
            backgroundColor: 'rgba(13, 17, 23, 0.45)',
            borderColor: 'var(--border)'
          }}
        >
          <h2 className="text-xl font-bold text-gray-300">{t.emptyResultTitle}</h2>
          <p className="text-sm text-gray-400">{t.emptyResultDesc}</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-semibold cursor-pointer text-white transition-colors"
          >
            {t.backDashboardBtn}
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
    <div className="max-w-4xl mx-auto px-6 py-12 space-y-8">
      
      {/* Breadcrumb Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors border-0 bg-transparent cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          {t.backProfile}
        </button>
        <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider">{t.evalResult}</span>
      </div>

      {/* Điểm số & Tổng quan */}
      <div 
        className="grid grid-cols-1 md:grid-cols-3 gap-6 rounded-3xl p-6 sm:p-8 border backdrop-blur-xl animate-in fade-in duration-300"
        style={{
          backgroundColor: 'rgba(13, 17, 23, 0.45)',
          borderColor: 'var(--border)'
        }}
      >
        <div className="flex flex-col items-center justify-center text-center p-4 border-b md:border-b-0 md:border-r border-white/5">
          <span className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-3">
            {isMockSession ? t.overallScoreLabel : t.evalScore}
          </span>
          <div className="relative inline-flex items-center justify-center">
            <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-blue-600 to-purple-500 flex flex-col items-center justify-center shadow-lg shadow-blue-500/25">
              <span className="text-3xl font-extrabold text-white">{overallScore.toFixed(1)}</span>
              <span className="text-[10px] text-blue-200 uppercase font-semibold">{t.outOf10}</span>
            </div>
          </div>
        </div>

        <div className="md:col-span-2 space-y-4 flex flex-col justify-center text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-2 text-emerald-400 font-bold text-sm">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>
              {isMockSession 
                ? (lang === 'vi' 
                    ? `Đánh giá hoàn tất cho buổi phỏng vấn thử (${resultsList.length} câu hỏi)`
                    : `Evaluation completed for mock session (${resultsList.length} questions)`)
                : t.completedByAi
              }
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white leading-snug">
            {isMockSession 
              ? t.mockSessionTitle(
                  allQuestions.find(q => q.questionId === resultsList[0]?.questionId)?.category || 
                  resultsList[0]?.questionTitle?.split(':')[0] || 
                  (lang === 'vi' ? 'Chuyên môn' : 'Technical')
                )
              : (allQuestions.find(q => q.questionId === result?.questionId)?.title || result?.questionTitle || 'Interview Question')
            }
          </h1>
        </div>
      </div>

      {/* 1. GIAO DIỆN ĐƠN CÂU HỎI (Tương thích ngược / Phiên 1 câu hỏi) */}
      {!isMockSession && result && (
        <div className="grid grid-cols-1 gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
          
          <div 
            className="rounded-3xl p-6 sm:p-8 space-y-4 border backdrop-blur-xl"
            style={{
              backgroundColor: 'rgba(13, 17, 23, 0.45)',
              borderColor: 'var(--border)'
            }}
          >
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <MessageSquareText className="w-5 h-5 text-blue-500" />
              {t.transcriptTitle}
            </h2>
            <div className="bg-white/5 border border-white/5 rounded-2xl p-5 text-sm text-gray-300 leading-relaxed font-light whitespace-pre-line italic">
              "{result.transcript || t.transcriptEmpty}"
            </div>
          </div>

          <div 
            className="rounded-3xl p-6 sm:p-8 space-y-4 border backdrop-blur-xl"
            style={{
              backgroundColor: 'rgba(13, 17, 23, 0.45)',
              borderColor: 'var(--border)'
            }}
          >
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-yellow-500" />
              {t.feedbackTitle}
            </h2>
            <div className="bg-white/5 border border-white/5 rounded-2xl p-5 text-sm text-gray-300 leading-relaxed whitespace-pre-line">
              {result.feedback || t.feedbackEmpty}
            </div>
          </div>

          {result.sampleAnswer && (
            <div 
              className="rounded-3xl p-6 sm:p-8 space-y-6 border backdrop-blur-xl"
              style={{
                backgroundColor: 'rgba(13, 17, 23, 0.45)',
                borderColor: 'var(--border)'
              }}
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Star className="w-5 h-5 text-yellow-500" />
                  {t.sampleAnswerTitle}
                </h2>
                
                {result.pollyAudioUrl && (
                  <button
                    onClick={() => toggleAudioForAnswer(result.answerId, result.pollyAudioUrl!)}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold text-xs rounded-xl shadow-md transition-all cursor-pointer border-0 shrink-0 animate-in fade-in"
                  >
                    {playingAnswerId === result.answerId ? (
                      <>
                        <Pause className="w-3.5 h-3.5 fill-white" />
                        {t.stopAudio}
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-white" />
                        {t.playAudio}
                      </>
                    )}
                  </button>
                )}
              </div>

              <div className="bg-white/5 border border-white/5 rounded-2xl p-5 text-sm text-gray-300 leading-relaxed whitespace-pre-line">
                {result.sampleAnswer}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. GIAO DIỆN BÁO CÁO MOCK INTERVIEW PHỨC HỢP (Nhận diện nhiều câu) */}
      {isMockSession && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <h2 className="text-lg font-extrabold text-white tracking-wide uppercase">
            {t.mockReportTitle}
          </h2>
          
          <div className="space-y-4">
            {resultsList.map((item, idx) => {
              const isExpanded = expandedAnswers[item.answerId];
              return (
                <div 
                  key={item.answerId}
                  className={`border rounded-3xl overflow-hidden transition-all duration-300 ${
                    isExpanded 
                      ? 'shadow-xl' 
                      : 'hover:border-white/10'
                  }`}
                  style={{
                    backgroundColor: isExpanded ? 'rgba(13, 17, 23, 0.45)' : 'rgba(13, 17, 23, 0.15)',
                    borderColor: isExpanded ? 'var(--border)' : 'rgba(255, 255, 255, 0.04)'
                  }}
                >
                  {/* Header câu hỏi */}
                  <div 
                    onClick={() => toggleExpandedAnswer(item.answerId)}
                    className="p-5 sm:p-6 flex items-start justify-between gap-4 cursor-pointer select-none"
                  >
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1.5">
                        <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">{t.questionLabel(idx + 1)}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                          item.status === 'COMPLETED' 
                            ? 'bg-emerald-950/20 border-emerald-500/25 text-emerald-400'
                            : 'bg-amber-950/20 border-amber-500/25 text-amber-400'
                        }`}>
                          {item.status}
                        </span>
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-slate-200 leading-snug">
                        {allQuestions.find(q => q.questionId === item.questionId)?.title || item.questionTitle || (lang === 'vi' ? 'Câu hỏi tự luận' : 'Essay Question')}
                      </h3>
                    </div>
                    
                    <div className="flex items-center space-x-4 shrink-0">
                      {item.status === 'COMPLETED' && (
                        <span className="px-2.5 py-1 bg-indigo-950/50 border border-indigo-900/50 text-indigo-400 text-xs font-black rounded-lg">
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
                    <div className="px-5 pb-6 sm:px-6 space-y-5 border-t border-white/5 pt-4 animate-in slide-in-from-top-1 duration-200">
                      
                      {/* 1. Speech-to-Text */}
                      <div className="space-y-2">
                        <span className="text-[11px] font-black text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                          <MessageSquareText className="w-4 h-4 text-blue-400" />
                          {t.transcriptTitle}
                        </span>
                        <div className="bg-white/5 border border-white/5 rounded-xl p-4 text-xs sm:text-sm text-gray-300 italic">
                          "{item.transcript || t.transcriptEmpty}"
                        </div>
                      </div>

                      {/* 2. Nhận xét AI */}
                      <div className="space-y-2">
                        <span className="text-[11px] font-black text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                          <Award className="w-4 h-4 text-yellow-500" />
                          {t.feedbackTitle}
                        </span>
                        <div className="bg-white/5 border border-white/5 rounded-xl p-4 text-xs sm:text-sm text-gray-300 leading-relaxed whitespace-pre-line">
                          {item.feedback || t.feedbackEmpty}
                        </div>
                      </div>

                      {/* 3. Gợi ý đáp án mẫu */}
                      {item.sampleAnswer && (
                        <div className="space-y-3 bg-white/5 border border-white/5 rounded-xl p-4">
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-white/5">
                            <span className="text-[11px] font-black text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                              <Star className="w-4 h-4 text-yellow-500" />
                              {t.sampleAnswerTitle}
                            </span>
                            
                            {item.pollyAudioUrl && (
                              <button
                                onClick={() => toggleAudioForAnswer(item.answerId, item.pollyAudioUrl!)}
                                className="flex items-center gap-1 px-3 py-1.5 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-[10px] rounded-lg shadow-md transition-all cursor-pointer border-0 shrink-0"
                              >
                                {playingAnswerId === item.answerId ? (
                                  <>
                                    <Pause className="w-3 h-3 fill-white" />
                                    {t.stopListen}
                                  </>
                                ) : (
                                  <>
                                    <Play className="w-3 h-3 fill-white" />
                                    {t.listenSample}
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

    </div>
  );
};
