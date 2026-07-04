import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, BarChart3, ArrowRight, Award, History, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { fetchAuthSession } from 'aws-amplify/auth';

interface Question {
  questionId: string;
  category: string;
  title: string;
  difficulty: string;
  suggestedDuration: number;
}

interface HistoryItem {
  sessionId: string;
  timestamp: string;
  averageScore: number;
  totalQuestions: number;
}

export const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  
  const [questions, setQuestions] = useState<Question[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loadingQuestions, setLoadingQuestions] = useState(true);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [error, setError] = useState<string | null>(null);

  const categories = [
    { id: 'all', name: 'Tất Cả', count: questions.length },
    { id: 'frontend', name: 'Frontend', count: questions.filter(q => q.category === 'frontend').length },
    { id: 'backend', name: 'Backend', count: questions.filter(q => q.category === 'backend').length },
    { id: 'devops', name: 'DevOps', count: questions.filter(q => q.category === 'devops').length }
  ];

  // Fetch câu hỏi từ API Gateway
  const fetchQuestions = async () => {
    const apiUrl = import.meta.env.VITE_API_URL;
    if (!apiUrl) return;
    
    try {
      setLoadingQuestions(true);
      const session = await fetchAuthSession();
      const token = session.tokens?.idToken?.toString();
      
      const response = await fetch(`${apiUrl}/questions`, {
        headers: {
          'Authorization': token || ''
        }
      });
      
      if (!response.ok) throw new Error('Không thể tải danh sách câu hỏi');
      
      let data = await response.json();
      
      // Hỗ trợ tự động parse cho cả API Gateway Non-Proxy Integration
      if (data && typeof data.body === 'string' && data.statusCode) {
        try {
          data = JSON.parse(data.body);
        } catch (e) {
          console.error('Failed to parse nested body:', e);
        }
      }

      if (data && Array.isArray(data.questions)) {
        setQuestions(data.questions);
      } else if (Array.isArray(data)) {
        setQuestions(data);
      } else {
        setQuestions([]);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Lỗi kết nối server.');
    } finally {
      setLoadingQuestions(false);
    }
  };

  // Fetch lịch sử từ API Gateway
  const fetchHistory = async () => {
    const apiUrl = import.meta.env.VITE_API_URL;
    if (!apiUrl) return;
    
    try {
      setLoadingHistory(true);
      const session = await fetchAuthSession();
      const token = session.tokens?.idToken?.toString();
      
      const response = await fetch(`${apiUrl}/results`, {
        headers: {
          'Authorization': token || ''
        }
      });
      
      if (response.ok) {
        let data = await response.json();
        
        // Hỗ trợ tự động parse cho cả API Gateway Non-Proxy Integration
        if (data && typeof data.body === 'string' && data.statusCode) {
          try {
            data = JSON.parse(data.body);
          } catch (e) {
            console.error('Failed to parse nested body:', e);
          }
        }

        if (data && Array.isArray(data.history)) {
          setHistory(data.history);
        } else if (Array.isArray(data)) {
          setHistory(data);
        } else {
          setHistory([]);
        }
      }
    } catch (err) {
      console.error('Lỗi tải lịch sử:', err);
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
    fetchHistory();
  }, []);

  const handleStartInterview = async (question: Question) => {
    const apiUrl = import.meta.env.VITE_API_URL;
    if (!apiUrl) return;
    
    try {
      const session = await fetchAuthSession();
      const token = session.tokens?.idToken?.toString();
      
      // 1. Tạo session phỏng vấn mới
      const response = await fetch(`${apiUrl}/sessions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token || ''
        },
        body: JSON.stringify({
          category: question.category
        })
      });
      
      if (!response.ok) throw new Error('Không thể khởi tạo phiên phỏng vấn');
      let sessionData = await response.json();
      
      // Hỗ trợ tự động parse cho cả API Gateway Non-Proxy Integration
      if (sessionData && typeof sessionData.body === 'string' && sessionData.statusCode) {
        try {
          sessionData = JSON.parse(sessionData.body);
        } catch (e) {
          console.error('Failed to parse nested body:', e);
        }
      }
      
      // 2. Chuyển sang phòng phỏng vấn
      navigate(`/interview/${sessionData.sessionId}`, {
        state: { question }
      });
    } catch (err: any) {
      alert(err.message || 'Lỗi khởi tạo phỏng vấn.');
    }
  };

  const filteredQuestions = selectedCategory === 'all' 
    ? questions 
    : questions.filter(q => q.category === selectedCategory);

  return (
    <div className="min-h-screen bg-dark-950 text-gray-100">
      
      {/* Header / Navbar */}
      <header className="border-b border-dark-800 bg-dark-900/40 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-purple-400 flex items-center justify-center font-bold text-white shadow-md shadow-brand-500/10">
              IC
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
              ITCoach AI
            </span>
          </div>
          
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-400 hidden sm:inline">
              Chào, <strong className="text-white">{user?.name || user?.email}</strong>
            </span>
            <button
              onClick={logout}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-dark-800 text-xs font-semibold text-gray-400 hover:text-white hover:border-red-500/30 hover:bg-red-950/20 transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Đăng Xuất
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Box 1: Thống kê */}
          <div className="md:col-span-2 bg-dark-900/50 border border-dark-800 rounded-3xl p-6 flex flex-col justify-between">
            <div>
              <h2 className="text-lg font-bold flex items-center gap-2 text-white mb-4">
                <BarChart3 className="w-5 h-5 text-brand-500" />
                Tiến Trình Luyện Tập
              </h2>
              <div className="grid grid-cols-3 gap-4 text-center mt-2">
                <div className="bg-dark-950/60 p-4 border border-dark-850 rounded-2xl">
                  <span className="text-2xl sm:text-3xl font-extrabold text-brand-500 block">
                    {history.length}
                  </span>
                  <span className="text-[10px] sm:text-xs text-gray-400 uppercase tracking-wider font-semibold">
                    Phiên đã làm
                  </span>
                </div>
                <div className="bg-dark-950/60 p-4 border border-dark-850 rounded-2xl">
                  <span className="text-2xl sm:text-3xl font-extrabold text-emerald-500 block">
                    {history.length > 0 
                      ? (history.reduce((acc, h) => acc + h.averageScore, 0) / history.length).toFixed(1) 
                      : '0.0'}
                  </span>
                  <span className="text-[10px] sm:text-xs text-gray-400 uppercase tracking-wider font-semibold">
                    Điểm TB
                  </span>
                </div>
                <div className="bg-dark-950/60 p-4 border border-dark-850 rounded-2xl">
                  <span className="text-2xl sm:text-3xl font-extrabold text-purple-400 block">
                    {questions.length}
                  </span>
                  <span className="text-[10px] sm:text-xs text-gray-400 uppercase tracking-wider font-semibold">
                    Tổng câu hỏi
                  </span>
                </div>
              </div>
            </div>
            
            <div className="mt-6 pt-4 border-t border-dark-800/60 flex items-center gap-3 text-xs text-gray-400">
              <Award className="w-4 h-4 text-yellow-500" />
              <span>Chăm chỉ luyện tập để cải thiện kỹ năng phỏng vấn của bạn mỗi ngày!</span>
            </div>
          </div>

          {/* Box 2: Thông tin nhanh */}
          <div className="bg-dark-900/50 border border-dark-800 rounded-3xl p-6 flex flex-col justify-between">
            <div>
              <h2 className="text-lg font-bold flex items-center gap-2 text-white mb-2">
                Lịch Sử Luyện Tập
              </h2>
              <p className="text-xs text-gray-400 mb-4">Các phiên gần nhất của bạn</p>
              
              {loadingHistory ? (
                <div className="text-center py-6 text-sm text-gray-500">Đang tải lịch sử...</div>
              ) : history.length === 0 ? (
                <div className="text-center py-6 text-sm text-gray-500">Chưa có phiên phỏng vấn nào</div>
              ) : (
                <div className="space-y-3 max-h-40 overflow-y-auto pr-1">
                  {history.slice(0, 3).map((item) => (
                    <div key={item.sessionId} className="flex items-center justify-between p-2.5 bg-dark-950/40 border border-dark-850/60 rounded-xl hover:border-dark-700 transition-all text-xs">
                      <div className="flex items-center gap-2">
                        <History className="w-3.5 h-3.5 text-gray-500" />
                        <div>
                          <p className="font-semibold text-white">Session #{item.sessionId.slice(-6)}</p>
                          <p className="text-[10px] text-gray-500">{new Date(item.timestamp).toLocaleDateString('vi-VN')}</p>
                        </div>
                      </div>
                      <span className="px-2 py-1 bg-brand-950/50 border border-brand-900/50 text-brand-400 font-bold rounded-lg">
                        {item.averageScore.toFixed(1)} đ
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={() => alert('Xem toàn bộ lịch sử đang được phát triển!')}
              className="w-full py-2 bg-dark-950 hover:bg-dark-800 border border-dark-800 text-xs font-semibold text-gray-300 rounded-xl transition-all mt-4 cursor-pointer"
            >
              Xem tất cả lịch sử
            </button>
          </div>

        </div>

        {/* Categories Toggles & Question List */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-dark-800 pb-4">
            <div>
              <h2 className="text-2xl font-extrabold text-white">Thư Viện Câu Hỏi</h2>
              <p className="text-sm text-gray-400">Chọn câu hỏi theo chủ đề để bắt đầu luyện tập phỏng vấn</p>
            </div>
            
            {/* Category tabs */}
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                    selectedCategory === cat.id
                      ? 'bg-brand-600 border-brand-500 text-white shadow-md shadow-brand-600/20'
                      : 'bg-dark-900 border-dark-850 text-gray-400 hover:text-white hover:border-dark-700'
                  }`}
                >
                  {cat.name} ({cat.count})
                </button>
              ))}
            </div>
          </div>

          {/* Question Grid */}
          {loadingQuestions ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="w-8 h-8 border-2 border-brand-600/30 border-t-brand-500 rounded-full animate-spin mb-3"></div>
              <p className="text-sm text-gray-500">Đang tải danh sách câu hỏi...</p>
            </div>
          ) : error ? (
            <div className="text-center py-12 bg-red-950/20 border border-red-500/20 rounded-3xl p-6 text-red-200">
              {error}
              <button onClick={fetchQuestions} className="block mx-auto mt-4 px-4 py-2 bg-red-900/40 border border-red-500/40 rounded-xl text-xs font-semibold cursor-pointer">
                Thử lại
              </button>
            </div>
          ) : filteredQuestions.length === 0 ? (
            <div className="text-center py-16 text-gray-500">
              Không tìm thấy câu hỏi nào thuộc danh mục này.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredQuestions.map((q) => (
                <div
                  key={q.questionId}
                  className="bg-dark-900/40 border border-dark-850 hover:border-brand-600/30 rounded-3xl p-6 flex flex-col justify-between transition-all duration-300 hover:shadow-lg hover:shadow-brand-900/5 group"
                >
                  <div className="space-y-3">
                    {/* Badge Difficulty */}
                    <div className="flex items-center justify-between">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                        q.difficulty === 'Easy' ? 'bg-emerald-950/30 border-emerald-500/20 text-emerald-400' :
                        q.difficulty === 'Medium' ? 'bg-amber-950/30 border-amber-500/20 text-amber-400' :
                        'bg-red-950/30 border-red-500/20 text-red-400'
                      }`}>
                        {q.difficulty}
                      </span>
                      <span className="flex items-center gap-1 text-[10px] text-gray-500">
                        <Clock className="w-3.5 h-3.5" />
                        {q.suggestedDuration} giây
                      </span>
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-white leading-snug group-hover:text-brand-400 transition-colors">
                      {q.title}
                    </h3>
                  </div>

                  <div className="mt-6 pt-4 border-t border-dark-850 flex items-center justify-between">
                    <span className="text-xs text-gray-500 capitalize">
                      Chủ đề: <strong className="text-gray-400">{q.category}</strong>
                    </span>
                    <button
                      onClick={() => handleStartInterview(q)}
                      className="flex items-center gap-1 px-4 py-2 bg-dark-950 hover:bg-brand-600 border border-dark-800 hover:border-brand-500 text-xs font-semibold text-gray-300 hover:text-white rounded-xl transition-all duration-300 cursor-pointer"
                    >
                      Bắt đầu luyện tập
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>

      </main>
    </div>
  );
};
