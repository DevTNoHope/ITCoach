import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchAuthSession } from 'aws-amplify/auth';
import { ArrowLeft, BookOpen, CheckCircle2, XCircle, Zap, Shield, HelpCircle, Trophy } from 'lucide-react';

interface QuizQuestion {
  questionId: string;
  category: string;
  topicId: string;
  title: string;
  options: string[];
  multiSelect: boolean;
}

interface QuizResultDetail {
  questionId: string;
  title: string;
  isCorrect: boolean;
  correctAnswers: number[];
}

interface QuizResponse {
  correctCount: number;
  totalQuestions: number;
  xpGained: number;
  totalXp: number;
  currentLevel: number;
  levelUp: boolean;
  streak: number;
  details: QuizResultDetail[];
}

export const QuizPractice: React.FC = () => {
  useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  // State quản lý luồng
  const [step, setStep] = useState<'select' | 'quiz' | 'result'>('select');
  const [selectedCategory, setSelectedCategory] = useState<string>('frontend');
  const [selectedTopic, setSelectedTopic] = useState<string>('');
  const [quizzes, setQuizzes] = useState<QuizQuestion[]>([]);
  const [currentQuizIndex, setCurrentQuizIndex] = useState<number>(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, number[]>>({}); // { "q-id": [indices] }
  
  // State kết quả & loading
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<QuizResponse | null>(null);

  // Danh mục chuyên ngành & chủ đề (Static để UX load tức thì)
  // State chứa dữ liệu tải động từ DynamoDB
  const [dbTopics, setDbTopics] = useState<any[]>([]);

  // Tải dữ liệu topics và questions động từ database khi mount trang
  useEffect(() => {
    const loadInitialData = async () => {
      const apiUrl = import.meta.env.VITE_API_URL;
      if (!apiUrl) return;
      try {
        setLoading(true);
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
            data = JSON.parse(data.body);
          }
          if (data) {
            if (Array.isArray(data.topics)) setDbTopics(data.topics);
          }
        }
      } catch (e) {
        console.error("Error loading categories dynamically:", e);
      } finally {
        setLoading(false);
      }
    };
    loadInitialData();
  }, []);

  const formatSpecialtyName = (id: string): string => {
    const mapping: Record<string, string> = {
      frontend: 'Frontend Developer',
      backend: 'Backend Developer',
      fullstack: 'Fullstack Developer',
      devops: 'DevOps Engineer',
      mobile: 'Mobile Developer',
      'qa-qc': 'QA/QC Engineer',
      'data-engineer': 'Data Engineer',
      'data-analyst': 'Data Analyst',
      'ai-ml': 'AI/ML Engineer',
      cybersecurity: 'Cyber Security'
    };
    return mapping[id] || id.charAt(0).toUpperCase() + id.slice(1);
  };

  // Cấu hình tĩnh dự phòng
  const fallbackSpecialties = [
    { id: 'frontend', name: 'Frontend Developer' },
    { id: 'backend', name: 'Backend Developer' },
    { id: 'fullstack', name: 'Fullstack Developer' },
    { id: 'devops', name: 'DevOps Engineer' },
    { id: 'mobile', name: 'Mobile Developer' },
    { id: 'qa-qc', name: 'QA/QC Engineer' },
    { id: 'data-engineer', name: 'Data Engineer' },
    { id: 'data-analyst', name: 'Data Analyst' },
    { id: 'ai-ml', name: 'AI/ML Engineer' },
    { id: 'cybersecurity', name: 'Cyber Security' }
  ];

  const fallbackTopics: Record<string, { id: string; name: string; desc: string }[]> = {
    frontend: [
      { id: 'topic-fe-html-css', name: 'HTML/CSS Fundamentals', desc: 'Nền tảng HTML/CSS, Flexbox, Grid, Responsive Design và các phương pháp quản lý CSS CSS Specificity, BEM.' },
      { id: 'topic-fe-javascript', name: 'JavaScript Core & ES6+', desc: 'Kiến thức cốt lõi về JS engine, Prototype, Scope, Closure, Asynchronous (Promise, Async/Await).' },
      { id: 'topic-fe-react', name: 'React.js Core & State Management', desc: 'Lý thuyết React, Virtual DOM, Component Lifecycle, Hooks, và các phương án quản lý State (Redux, Context API).' }
    ],
    backend: [
      { id: 'topic-be-database', name: 'Databases, Indexing & Caching', desc: 'Kiến thức hệ CSDL SQL & NoSQL, tối ưu hóa câu lệnh, Indexing hoạt động thế nào, chiến lược caching với Redis.' },
      { id: 'topic-be-api-design', name: 'API Design & Architecture Styles', desc: 'Thiết kế RESTful API chuẩn, phân biệt với GraphQL, gRPC và các kiến trúc Microservices cơ bản.' },
      { id: 'topic-be-security', name: 'Backend Security & Authentication', desc: 'Cơ chế xác thực JWT, OAuth2, Session và các phương án bảo mật chống SQLi, XSS, CSRF.' }
    ]
  };

  const activeCategories = dbTopics.length > 0 
    ? Array.from(new Set(dbTopics.map(t => t.specialty))).filter(Boolean)
    : fallbackSpecialties.map(s => s.id);

  const specialties = dbTopics.length > 0
    ? activeCategories.map(catId => ({
        id: catId,
        name: formatSpecialtyName(catId)
      }))
    : fallbackSpecialties;

  const topics: Record<string, { id: string; name: string; desc: string }[]> = {};
  activeCategories.forEach(catId => {
    if (dbTopics.length > 0) {
      topics[catId] = dbTopics
        .filter(t => t.specialty === catId)
        .map(t => ({
          id: t.topicId,
          name: t.name,
          desc: t.description || t.desc || ''
        }));
    } else {
      topics[catId] = fallbackTopics[catId] || [];
    }
  });

  // Tự động chọn chủ đề đầu tiên khi đổi chuyên ngành (chỉ chạy khi không có query param từ URL)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (!params.get('category')) {
      if (topics[selectedCategory] && topics[selectedCategory].length > 0) {
        setSelectedTopic(topics[selectedCategory][0].id);
      }
    }
  }, [selectedCategory, dbTopics, location.search]);

  // Hàm core thực hiện fetch câu hỏi và bắt đầu làm bài
  const fetchAndStartQuiz = async (category: string, topicId: string) => {
    const apiUrl = import.meta.env.VITE_API_URL;
    if (!apiUrl) return;
    
    try {
      setLoading(true);
      setError(null);
      
      const session = await fetchAuthSession();
      const token = session.tokens?.idToken?.toString();
      
      const url = `${apiUrl}/quiz?category=${category}&topicId=${topicId}`;
      const response = await fetch(url, {
        headers: {
          'Authorization': token || ''
        }
      });
      
      if (!response.ok) throw new Error('Không thể tải bộ câu hỏi trắc nghiệm');
      
      let data = await response.json();
      
      // Tự động giải nén Non-Proxy response
      if (data && typeof data.body === 'string' && data.statusCode) {
        data = JSON.parse(data.body);
      }
      
      if (data && Array.isArray(data.quizzes)) {
        if (data.quizzes.length === 0) {
          throw new Error('Hiện tại chủ đề này chưa có câu hỏi trắc nghiệm nào.');
        }
        setQuizzes(data.quizzes);
        setCurrentQuizIndex(0);
        setUserAnswers({});
        setStep('quiz');
      } else {
        throw new Error('Dữ liệu trả về không đúng định dạng');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Lỗi kết nối máy chủ.');
      setStep('select');
    } finally {
      setLoading(false);
    }
  };

  // Trình kích hoạt tự động làm bài khi có tham số trên URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const cat = params.get('category');
    const topic = params.get('topicId');
    if (cat && topic) {
      setSelectedCategory(cat);
      setSelectedTopic(topic);
      fetchAndStartQuiz(cat, topic);
    }
  }, [location.search]);

  // Bắt đầu ôn luyện thủ công từ form
  const handleStartQuiz = async () => {
    await fetchAndStartQuiz(selectedCategory, selectedTopic);
  };

  // Chọn đáp án
  const handleSelectOption = (questionId: string, optionIndex: number, multiSelect: boolean) => {
    const currentAnswers = userAnswers[questionId] || [];
    
    if (multiSelect) {
      if (currentAnswers.includes(optionIndex)) {
        setUserAnswers({
          ...userAnswers,
          [questionId]: currentAnswers.filter(idx => idx !== optionIndex)
        });
      } else {
        setUserAnswers({
          ...userAnswers,
          [questionId]: [...currentAnswers, optionIndex]
        });
      }
    } else {
      setUserAnswers({
        ...userAnswers,
        [questionId]: [optionIndex]
      });
    }
  };

  // Tiến hành nộp bài làm
  const handleSubmitQuiz = async () => {
    const apiUrl = import.meta.env.VITE_API_URL;
    if (!apiUrl) return;
    
    // Kiểm tra xem đã trả lời hết chưa
    const unanswered = quizzes.filter(q => !userAnswers[q.questionId] || userAnswers[q.questionId].length === 0);
    if (unanswered.length > 0 && !window.confirm(`Bạn còn ${unanswered.length} câu chưa trả lời. Bạn vẫn muốn nộp bài?`)) {
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      
      const session = await fetchAuthSession();
      const token = session.tokens?.idToken?.toString();
      
      // Tạo map câu trả lời hoàn thiện (gán mảng rỗng cho câu chưa làm)
      const completeAnswers: Record<string, number[]> = {};
      quizzes.forEach(q => {
        completeAnswers[q.questionId] = userAnswers[q.questionId] || [];
      });
      
      const response = await fetch(`${apiUrl}/quiz`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token || ''
        },
        body: JSON.stringify({
          topicId: selectedTopic,
          answers: completeAnswers
        })
      });
      
      if (!response.ok) throw new Error('Gửi kết quả bài làm thất bại');
      
      let data = await response.json();
      
      // Tự động giải nén Non-Proxy response
      if (data && typeof data.body === 'string' && data.statusCode) {
        data = JSON.parse(data.body);
      }
      
      setResult(data);
      setStep('result');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Lỗi gửi bài làm lên hệ thống.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-8 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-4xl mx-auto">
        
        {/* HEADER */}
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-800">
          <button 
            onClick={() => navigate('/dashboard')}
            className="flex items-center text-slate-400 hover:text-slate-200 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Về Dashboard
          </button>
          <div className="flex items-center space-x-2">
            <Trophy className="w-6 h-6 text-amber-500" />
            <span className="text-lg font-bold text-slate-200">ITCoach Arena</span>
          </div>
        </div>

        {error && (
          <div className="bg-red-950/50 border border-red-500/50 text-red-200 p-4 rounded-xl mb-6">
            {error}
          </div>
        )}

        {/* STEP 1: CHỌN CHUYÊN NGÀNH & CHỦ ĐỀ */}
        {step === 'select' && (
          <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 sm:p-8 backdrop-blur-md">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
                Luyện Trắc Nghiệm Chuyên Ngành
              </h1>
              <p className="text-slate-400 mt-2">
                Nâng cao kiến thức kỹ thuật, rèn luyện phản xạ nhanh và tích lũy XP thăng cấp.
              </p>
            </div>

            {/* CHỌN CHUYÊN NGÀNH */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-slate-300 mb-3">Chọn chuyên ngành của bạn</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {specialties.map((spec) => (
                  <button
                    key={spec.id}
                    onClick={() => setSelectedCategory(spec.id)}
                    className={`py-3 px-4 rounded-xl border text-sm font-bold transition-all duration-200 ${
                      selectedCategory === spec.id
                        ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300 shadow-lg shadow-indigo-500/10'
                        : 'bg-slate-850 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-300'
                    }`}
                  >
                    {spec.name}
                  </button>
                ))}
              </div>
            </div>

            {/* CHỌN CHỦ ĐỀ */}
            <div className="mb-8">
              <label className="block text-sm font-semibold text-slate-300 mb-3">Chọn chủ đề ôn tập</label>
              <div className="space-y-3">
                {topics[selectedCategory]?.map((topic) => (
                  <div
                    key={topic.id}
                    onClick={() => setSelectedTopic(topic.id)}
                    className={`flex items-start p-4 rounded-xl border cursor-pointer transition-all duration-200 ${
                      selectedTopic === topic.id
                        ? 'bg-slate-800/80 border-indigo-500 shadow-md shadow-indigo-500/5'
                        : 'bg-slate-850/50 border-slate-800 hover:border-slate-750 hover:bg-slate-800/30'
                    }`}
                  >
                    <div className="mt-1">
                      <BookOpen className={`w-5 h-5 mr-3 ${selectedTopic === topic.id ? 'text-indigo-400' : 'text-slate-500'}`} />
                    </div>
                    <div>
                      <h4 className={`text-sm font-bold ${selectedTopic === topic.id ? 'text-indigo-300' : 'text-slate-200'}`}>
                        {topic.name}
                      </h4>
                      <p className="text-xs text-slate-400 mt-1">{topic.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={handleStartQuiz}
              disabled={loading}
              className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-600/25 transition-all duration-200 flex items-center justify-center disabled:opacity-50"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                'Bắt đầu làm bài'
              )}
            </button>
          </div>
        )}

        {/* STEP 2: LÀM BÀI TRẮC NGHIỆM */}
        {step === 'quiz' && quizzes.length > 0 && (
          <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 sm:p-8 backdrop-blur-md">
            
            {/* PROGRESS BAR */}
            <div className="mb-6">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span>Tiến độ bài làm</span>
                <span className="font-bold text-indigo-400">Câu {currentQuizIndex + 1} / {quizzes.length}</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-blue-500 to-indigo-500 h-full transition-all duration-300"
                  style={{ width: `${((currentQuizIndex + 1) / quizzes.length) * 100}%` }}
                ></div>
              </div>
            </div>

            {/* CÂU HỎI */}
            <div className="mb-8">
              <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold mb-3 ${
                quizzes[currentQuizIndex].multiSelect 
                  ? 'bg-purple-950/50 border border-purple-800/50 text-purple-300' 
                  : 'bg-blue-950/50 border border-blue-800/50 text-blue-300'
              }`}>
                {quizzes[currentQuizIndex].multiSelect ? 'Chọn nhiều đáp án' : 'Chọn 1 đáp án'}
              </span>
              <h2 className="text-lg sm:text-xl font-bold text-slate-100 leading-snug">
                {quizzes[currentQuizIndex].title}
              </h2>
            </div>

            {/* CÁC ĐÁP ÁN LỰA CHỌN */}
            <div className="space-y-3 mb-8">
              {quizzes[currentQuizIndex].options.map((option, idx) => {
                const isSelected = (userAnswers[quizzes[currentQuizIndex].questionId] || []).includes(idx);
                return (
                  <button
                    key={idx}
                    onClick={() => handleSelectOption(quizzes[currentQuizIndex].questionId, idx, quizzes[currentQuizIndex].multiSelect)}
                    className={`w-full p-4 rounded-xl border text-left text-sm transition-all duration-150 flex items-center justify-between ${
                      isSelected
                        ? 'bg-indigo-600/10 border-indigo-500 text-indigo-200'
                        : 'bg-slate-850/40 border-slate-800 text-slate-300 hover:bg-slate-800/50 hover:border-slate-700'
                    }`}
                  >
                    <span className="flex-1 pr-4">{option}</span>
                    <div className={`w-5 h-5 rounded flex items-center justify-center border transition-all duration-150 ${
                      isSelected 
                        ? 'bg-indigo-600 border-indigo-500 text-white' 
                        : 'border-slate-600'
                    }`}>
                      {isSelected && (
                        <div className="w-2.5 h-2.5 bg-white rounded-sm"></div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* NAVIGATION BUTTONS */}
            <div className="flex items-center justify-between">
              <button
                onClick={() => setCurrentQuizIndex(prev => Math.max(0, prev - 1))}
                disabled={currentQuizIndex === 0}
                className="px-5 py-3 border border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700 rounded-xl font-semibold disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Câu trước
              </button>

              {currentQuizIndex < quizzes.length - 1 ? (
                <button
                  onClick={() => setCurrentQuizIndex(prev => prev + 1)}
                  className="px-5 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-semibold transition-all duration-150"
                >
                  Câu tiếp theo
                </button>
              ) : (
                <button
                  onClick={handleSubmitQuiz}
                  disabled={loading}
                  className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-xl shadow-lg shadow-emerald-600/20 flex items-center justify-center disabled:opacity-50"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    'Nộp bài làm'
                  )}
                </button>
              )}
            </div>
          </div>
        )}

        {/* STEP 3: HIỂN THỊ KẾT QUẢ VÀ GIẢI THÍCH CHI TIẾT */}
        {step === 'result' && result && (
          <div className="space-y-6">
            
            {/* THẺ ĐIỂM SỐ GRADIENT */}
            <div className="bg-gradient-to-br from-indigo-950/80 via-slate-900/90 to-purple-950/80 border border-indigo-500/30 rounded-2xl p-6 sm:p-8 text-center shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl"></div>
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl"></div>
              
              {result.levelUp && (
                <div className="bg-amber-500/15 border border-amber-500/30 text-amber-300 py-2 px-4 rounded-full inline-block text-xs font-bold mb-4 animate-bounce">
                  ✨ LEVEL UP! BẠN ĐÃ THĂNG LÊN CẤP CẤP {result.currentLevel} ✨
                </div>
              )}

              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100">KẾT QUẢ BÀI LÀM</h2>
              
              {/* VÒNG TRÒN ĐIỂM SỐ */}
              <div className="my-6 inline-flex flex-col items-center justify-center relative w-36 h-36 rounded-full border-4 border-slate-800 bg-slate-950/50">
                <span className="text-4xl font-black text-indigo-400">{result.correctCount}</span>
                <span className="text-xs text-slate-500 border-t border-slate-800 pt-1 mt-1 w-16">trên {result.totalQuestions} câu</span>
              </div>

              {/* THÔNG TIN PHẦN THƯỞNG */}
              <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto mt-4">
                <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800/80 flex items-center justify-center space-x-3">
                  <Zap className="w-5 h-5 text-amber-500" />
                  <div>
                    <span className="block text-xs text-slate-500 text-left">XP nhận được</span>
                    <span className="text-sm font-bold text-slate-200 text-left">+{result.xpGained} XP</span>
                  </div>
                </div>
                <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800/80 flex items-center justify-center space-x-3">
                  <Shield className="w-5 h-5 text-orange-500 animate-pulse" />
                  <div>
                    <span className="block text-xs text-slate-500 text-left">Streak liên tục</span>
                    <span className="text-sm font-bold text-slate-200 text-left">{result.streak} ngày 🔥</span>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex justify-center space-x-3">
                <button
                  onClick={() => setStep('select')}
                  className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl transition-all"
                >
                  Luyện tập tiếp
                </button>
                <button
                  onClick={() => navigate('/dashboard')}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-xl shadow-md shadow-indigo-600/20"
                >
                  Quay lại Dashboard
                </button>
              </div>
            </div>

            {/* GIẢI THÍCH CHI TIẾT ĐÁP ÁN */}
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 sm:p-8 backdrop-blur-md">
              <h3 className="text-lg font-bold text-slate-200 mb-6 flex items-center">
                <HelpCircle className="w-5 h-5 mr-2 text-indigo-400" />
                Chi tiết các câu hỏi
              </h3>

              <div className="space-y-6 divide-y divide-slate-800/80">
                {result.details.map((detail, index) => {
                  const originalQuiz = quizzes.find(q => q.questionId === detail.questionId);
                  const userAnswer = userAnswers[detail.questionId] || [];
                  return (
                    <div key={detail.questionId} className={`pt-6 ${index === 0 ? 'pt-0' : ''}`}>
                      <div className="flex items-start space-x-3">
                        <div className="mt-1">
                          {detail.isCorrect ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                          ) : (
                            <XCircle className="w-5 h-5 text-red-500" />
                          )}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-bold text-slate-100 leading-snug">
                            {detail.title}
                          </h4>
                          
                          {/* HIỂN THỊ ĐÁP ÁN */}
                          <div className="mt-4 space-y-2">
                            {originalQuiz?.options.map((option, optIdx) => {
                              const isSelected = userAnswer.includes(optIdx);
                              const isCorrect = detail.correctAnswers.includes(optIdx);
                              
                              let optionStyle = 'bg-slate-850/30 border-slate-800 text-slate-400';
                              
                              if (isCorrect) {
                                optionStyle = 'bg-emerald-950/20 border-emerald-800/80 text-emerald-300 font-medium';
                              } else if (isSelected && !isCorrect) {
                                optionStyle = 'bg-red-955/20 border-red-800/80 text-red-300';
                              }

                              return (
                                <div
                                  key={optIdx}
                                  className={`p-3 rounded-lg border text-xs flex items-center justify-between ${optionStyle}`}
                                >
                                  <span>{option}</span>
                                  <div className="flex items-center space-x-2">
                                    {isSelected && <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">Lựa chọn của bạn</span>}
                                    {isCorrect && <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-900/50 text-emerald-300 font-bold">Đáp án đúng</span>}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
