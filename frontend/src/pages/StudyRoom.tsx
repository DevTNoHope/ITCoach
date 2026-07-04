import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchAuthSession } from 'aws-amplify/auth';
import { ArrowLeft, BookOpen, ChevronDown, ChevronUp, Play, MessageSquareText, Sparkles } from 'lucide-react';

interface Question {
  questionId: string;
  category: string;
  topicId: string;
  title: string;
  difficulty: string;
  suggestedDuration: number;
  sampleAnswer?: string;
  type: string;
}

export const StudyRoom: React.FC = () => {
  const { topicId } = useParams<{ topicId: string }>();
  const navigate = useNavigate();
  useAuth();

  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  // State lưu trữ các câu hỏi đang được mở Accordion
  const [expandedQuestions, setExpandedQuestions] = useState<Record<string, boolean>>({});

  // Cấu trúc danh mục Lĩnh vực & Chủ đề (Đồng bộ với Dashboard/Quiz)
  const specialties = [
    { id: 'frontend', name: 'Frontend' },
    { id: 'backend', name: 'Backend' },
    { id: 'devops', name: 'DevOps' }
  ];

  const topicsList: Record<string, { id: string; name: string; desc: string }[]> = {
    frontend: [
      { id: 'topic-fe-html-css', name: 'HTML/CSS Fundamentals', desc: 'HTML5, CSS3, Flexbox, Grid...' },
      { id: 'topic-fe-javascript', name: 'JavaScript Core & ES6+', desc: 'Scope, Closures, Async/Await...' },
      { id: 'topic-fe-react', name: 'React.js Framework', desc: 'Virtual DOM, Hooks, State Management...' }
    ],
    backend: [
      { id: 'topic-be-oop-design', name: 'OOP & Design Patterns', desc: 'SOLID principles, Design Patterns...' },
      { id: 'topic-be-api-rest', name: 'REST API Design', desc: 'RESTful API, JWT, Status Codes...' },
      { id: 'topic-be-database', name: 'Database & Caching', desc: 'Indexing, Redis, SQL vs NoSQL...' }
    ],
    devops: [
      { id: 'topic-do-cicd', name: 'CI/CD Pipelines', desc: 'CI/CD Concepts, GitHub Actions...' },
      { id: 'topic-do-iac', name: 'Infrastructure as Code', desc: 'Terraform, CloudFormation, Ansible...' }
    ]
  };

  // Tìm thông tin chủ đề hiện tại
  let currentTopic: { id: string; name: string; desc: string; category: string } | null = null;
  for (const spec of specialties) {
    const list = topicsList[spec.id] || [];
    const found = list.find(t => t.id === topicId);
    if (found) {
      currentTopic = { ...found, category: spec.id };
      break;
    }
  }

  // Tải danh sách câu hỏi
  const fetchQuestions = async () => {
    const apiUrl = import.meta.env.VITE_API_URL;
    if (!apiUrl || !currentTopic) return;

    try {
      setLoading(true);
      setError(null);
      
      const session = await fetchAuthSession();
      const token = session.tokens?.idToken?.toString();

      const response = await fetch(`${apiUrl}/questions`, {
        headers: {
          'Authorization': token || ''
        }
      });

      if (!response.ok) throw new Error('Không thể tải bộ câu hỏi học tập');

      let data = await response.json();

      // Giải nén Non-Proxy response
      if (data && typeof data.body === 'string' && data.statusCode) {
        data = JSON.parse(data.body);
      }

      const allQuestions = Array.isArray(data) ? data : (data.questions || []);

      const mapQuestionToTopic = (qId: string, category: string): string => {
        if (qId === 'q-fe-001' || qId === 'q-fe-002') return 'topic-fe-react';
        if (qId === 'q-fe-003') return 'topic-fe-html-css';
        if (qId === 'q-be-001' || qId === 'q-be-003') return 'topic-be-api-rest';
        if (qId === 'q-be-002') return 'topic-be-database';
        if (qId === 'q-do-001') return 'topic-do-cicd';
        if (qId === 'q-do-002') return 'topic-do-iac';
        
        if (category === 'frontend') return 'topic-fe-javascript';
        if (category === 'backend') return 'topic-be-oop-design';
        return 'topic-do-cicd';
      };

      // Chuẩn hóa và gán fallback (tự động nhận diện câu trắc nghiệm qua trường options)
      const normalized = allQuestions.map((q: any) => ({
        ...q,
        type: q.type || (q.options && q.options.length > 0 ? 'MULTIPLE_CHOICE' : 'ESSAY'),
        topicId: q.topicId || mapQuestionToTopic(q.questionId, q.category)
      }));
      
      // Lọc câu hỏi thuộc chủ đề hiện tại và phải là loại ESSAY (Tự luận học tập)
      const studyQuestions = normalized.filter(
        (q: Question) => q.topicId === topicId && q.type === 'ESSAY'
      );

      setQuestions(studyQuestions);
      
      // Tự động mở rộng câu hỏi đầu tiên
      if (studyQuestions.length > 0) {
        setExpandedQuestions({ [studyQuestions[0].questionId]: true });
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Lỗi kết nối máy chủ.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, [topicId]);

  // Toggle accordion
  const toggleQuestion = (questionId: string) => {
    setExpandedQuestions(prev => ({
      ...prev,
      [questionId]: !prev[questionId]
    }));
  };

  // Khởi chạy luyện phỏng vấn 1 câu hỏi đơn lẻ
  const handleStartSingleInterview = async (question: Question) => {
    const apiUrl = import.meta.env.VITE_API_URL;
    if (!apiUrl) return;

    try {
      setLoading(true);
      const session = await fetchAuthSession();
      const token = session.tokens?.idToken?.toString();

      // Tạo session đơn lẻ
      const response = await fetch(`${apiUrl}/sessions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token || ''
        },
        body: JSON.stringify({
          category: question.category,
          type: 'SINGLE'
        })
      });

      if (!response.ok) throw new Error('Không thể khởi tạo phiên phỏng vấn');
      
      let sessionData = await response.json();
      if (sessionData && typeof sessionData.body === 'string' && sessionData.statusCode) {
        sessionData = JSON.parse(sessionData.body);
      }

      navigate(`/interview/${sessionData.sessionId}`, {
        state: { questions: [question] }
      });
    } catch (err: any) {
      alert(err.message || 'Lỗi khởi tạo phỏng vấn.');
    } finally {
      setLoading(false);
    }
  };

  // Khởi chạy Mock Interview cả chủ đề này
  const handleStartMockInterview = async () => {
    const apiUrl = import.meta.env.VITE_API_URL;
    if (!apiUrl || !currentTopic) return;

    if (questions.length === 0) {
      alert("Chưa có câu hỏi tự luận nào thuộc chủ đề này để luyện phỏng vấn thử.");
      return;
    }

    try {
      setLoading(true);
      const session = await fetchAuthSession();
      const token = session.tokens?.idToken?.toString();

      // Tạo session dạng MOCK với số câu hỏi mong muốn (tối đa 3 câu)
      const response = await fetch(`${apiUrl}/sessions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token || ''
        },
        body: JSON.stringify({
          category: currentTopic.category,
          type: 'MOCK',
          questionCount: 3
        })
      });

      if (!response.ok) throw new Error('Không thể khởi tạo buổi phỏng vấn thử');
      
      let sessionData = await response.json();
      if (sessionData && typeof sessionData.body === 'string' && sessionData.statusCode) {
        sessionData = JSON.parse(sessionData.body);
      }

      navigate(`/interview/${sessionData.sessionId}`, {
        state: { questions: sessionData.questions }
      });
    } catch (err: any) {
      alert(err.message || 'Lỗi khởi tạo phỏng vấn thử.');
    } finally {
      setLoading(false);
    }
  };

  // Luyện phỏng vấn 1 câu ngẫu nhiên trong chủ đề
  const handleStartSingleRandomInterview = async () => {
    if (questions.length === 0) {
      alert("Chưa có câu hỏi tự luận nào thuộc chủ đề này.");
      return;
    }
    const randomIndex = Math.floor(Math.random() * questions.length);
    const question = questions[randomIndex];
    await handleStartSingleInterview(question);
  };

  if (!currentTopic) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6">
        <p className="text-red-400 mb-4">Chủ đề không tồn tại hoặc đã bị xóa.</p>
        <button onClick={() => navigate('/dashboard')} className="px-4 py-2 bg-slate-800 rounded-xl">Quay lại Dashboard</button>
      </div>
    );
  }

  const siblingTopics = topicsList[currentTopic.category] || [];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col">
      
      {/* NAVBAR */}
      <header className="border-b border-slate-900 bg-slate-900/40 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <button 
            onClick={() => navigate('/dashboard')}
            className="flex items-center text-slate-400 hover:text-slate-200 transition-colors text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Về Dashboard
          </button>
          <div className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            <span className="text-sm font-bold text-slate-300">Phòng Học Lý Thuyết</span>
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <div className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row gap-8">
        
        {/* SIDEBAR BÊN TRÁI - DANH SÁCH CHỦ ĐỀ */}
        <aside className="w-full md:w-64 shrink-0 space-y-4">
          <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-4">
            <h3 className="text-xs font-black uppercase text-slate-500 tracking-wider mb-3 px-2">Chủ đề liên quan</h3>
            <div className="space-y-1">
              {siblingTopics.map((topic) => (
                <button
                  key={topic.id}
                  onClick={() => navigate(`/study/${topic.id}`)}
                  className={`w-full text-left p-3 rounded-xl text-xs font-bold transition-all flex items-center ${
                    topic.id === topicId
                      ? 'bg-indigo-600/10 border border-indigo-500/30 text-indigo-300'
                      : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                  }`}
                >
                  <BookOpen className="w-4 h-4 mr-2 shrink-0" />
                  <span className="truncate">{topic.name}</span>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* VÙNG CHÍNH - CHI TIẾT LÝ THUYẾT */}
        <main className="flex-1 min-w-0 space-y-6">
          
          {/* HEADER CHỦ ĐỀ & NÚT HÀNH ĐỘNG NHANH */}
          <div className="bg-slate-900/30 border border-slate-900 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
            <div>
              <span className="text-xs text-indigo-400 font-bold uppercase tracking-wider block mb-1">
                Lĩnh vực: {specialties.find(s => s.id === currentTopic?.category)?.name}
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-100 leading-tight">
                {currentTopic.name}
              </h1>
              <p className="text-sm text-slate-400 mt-2">{currentTopic.desc}</p>
            </div>
            
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <button
                onClick={() => navigate(`/quiz?category=${currentTopic?.category}&topicId=${topicId}`)}
                className="py-2.5 px-4 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-xs font-bold text-slate-300 rounded-xl transition-all cursor-pointer"
              >
                Làm trắc nghiệm (Quiz)
              </button>
              <button
                onClick={handleStartSingleRandomInterview}
                disabled={loading || questions.length === 0}
                className="py-2.5 px-4 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-xs font-bold text-slate-300 rounded-xl transition-all cursor-pointer disabled:opacity-50"
              >
                Phỏng vấn thử 1 câu
              </button>
              <button
                onClick={handleStartMockInterview}
                disabled={loading || questions.length === 0}
                className="py-2.5 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-xs font-bold text-white rounded-xl shadow-lg shadow-indigo-600/10 transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50"
              >
                <Play className="w-3 h-3 fill-white" />
                Mock Interview (3 câu)
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-950/40 border border-red-500/30 p-4 rounded-xl text-sm text-red-200">
              {error}
            </div>
          )}

          {/* ACCORDION DANH SÁCH CÂU HỎI */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 bg-slate-900/20 border border-slate-900 rounded-2xl">
              <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mb-3"></div>
              <p className="text-xs text-slate-500">Đang nạp dữ liệu ôn tập...</p>
            </div>
          ) : questions.length === 0 ? (
            <div className="text-center py-16 bg-slate-900/20 border border-slate-900 rounded-2xl text-slate-500 text-sm">
              Chưa có câu hỏi tự luận học tập nào được cập nhật trong chủ đề này.
            </div>
          ) : (
            <div className="space-y-4">
              <h2 className="text-sm font-black text-slate-400 uppercase tracking-wider mb-2">Bộ câu hỏi ôn luyện ({questions.length})</h2>
              {questions.map((q, idx) => {
                const isExpanded = expandedQuestions[q.questionId];
                return (
                  <div 
                    key={q.questionId}
                    className={`border rounded-2xl overflow-hidden transition-all duration-350 ${
                      isExpanded 
                        ? 'bg-slate-900/50 border-slate-800' 
                        : 'bg-slate-900/20 border-slate-950 hover:border-slate-900'
                    }`}
                  >
                    
                    {/* ACCORDION HEADER */}
                    <div 
                      onClick={() => toggleQuestion(q.questionId)}
                      className="p-5 flex items-start justify-between gap-4 cursor-pointer select-none"
                    >
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <span className="text-[10px] font-bold text-slate-500">#{idx + 1}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                            q.difficulty === 'Easy' ? 'bg-emerald-950/20 border-emerald-500/25 text-emerald-400' :
                            q.difficulty === 'Medium' ? 'bg-amber-950/20 border-amber-500/25 text-amber-400' :
                            'bg-red-950/20 border-red-500/25 text-red-400'
                          }`}>
                            {q.difficulty}
                          </span>
                        </div>
                        <h3 className="text-sm sm:text-base font-bold text-slate-200 leading-snug">
                          {q.title}
                        </h3>
                      </div>
                      
                      <div className="mt-1 shrink-0 text-slate-500">
                        {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                      </div>
                    </div>

                    {/* ACCORDION CONTENT */}
                    {isExpanded && (
                      <div className="px-5 pb-5 pt-1 border-t border-slate-900/60 space-y-4">
                        <div className="bg-slate-950/50 border border-slate-900 rounded-xl p-4 space-y-2">
                          <div className="flex items-center text-xs font-black text-slate-400 uppercase tracking-wider mb-2">
                            <MessageSquareText className="w-4 h-4 mr-2 text-indigo-400" />
                            Gợi ý câu trả lời (Sample Answer)
                          </div>
                          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal whitespace-pre-line">
                            {q.sampleAnswer || 'Hiện tại chưa cập nhật câu trả lời mẫu cho câu hỏi này.'}
                          </p>
                        </div>

                        {/* NÚT LUYỆN NÓI RIÊNG CÂU NÀY */}
                        {q.type === 'ESSAY' && (
                          <div className="flex justify-end pt-1">
                            <button
                              onClick={() => handleStartSingleInterview(q)}
                              className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600/10 hover:bg-indigo-600 border border-indigo-500/20 hover:border-indigo-500 text-xs font-bold text-indigo-300 hover:text-white rounded-xl transition-all cursor-pointer"
                            >
                              <Play className="w-3 h-3 fill-current" />
                              Luyện nói câu này
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                  </div>
                );
              })}
            </div>
          )}

        </main>

      </div>
    </div>
  );
};
