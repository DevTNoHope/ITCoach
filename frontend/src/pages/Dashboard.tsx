import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, BarChart3, ArrowRight, History, Flame, Trophy, Play, X, Award } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { fetchAuthSession } from 'aws-amplify/auth';

interface Question {
  questionId: string;
  category: string;
  topicId: string;
  title: string;
  difficulty: string;
  suggestedDuration: number;
  type: string;
}

interface HistoryItem {
  sessionId: string;
  timestamp: string;
  averageScore: number;
  totalQuestions: number;
  category?: string;
}

interface GamificationStats {
  xp: number;
  level: number;
  streak: number;
  lastActiveDate?: string;
}

export const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  
  const [questions, setQuestions] = useState<Question[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [gamification, setGamification] = useState<GamificationStats | null>(null);
  const [loadingQuestions, setLoadingQuestions] = useState(true);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [error, setError] = useState<string | null>(null);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);

  // States hồ sơ cá nhân và đổi mật khẩu
  const [userDisplayName, setUserDisplayName] = useState<string>('Học viên');
  const [userAvatar, setUserAvatar] = useState<string>('avatar-01');
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<'profile' | 'password'>('profile');
  const [editName, setEditName] = useState('');
  const [editAvatar, setEditAvatar] = useState('avatar-01');
  const [loadingSave, setLoadingSave] = useState(false);

  // Mật khẩu state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loadingPass, setLoadingPass] = useState(false);

  // Danh sách Avatar CSS & Emoji
  const avatarsList = [
    { id: 'avatar-01', emoji: '💻', name: 'Coder Boy', bg: 'bg-blue-600/20 border-blue-500 text-blue-400' },
    { id: 'avatar-02', emoji: '👩‍💻', name: 'Coder Girl', bg: 'bg-pink-600/20 border-pink-500 text-pink-400' },
    { id: 'avatar-03', emoji: '🤖', name: 'AI Helper', bg: 'bg-purple-600/20 border-purple-500 text-purple-400' },
    { id: 'avatar-04', emoji: '🕵️', name: 'Security Hacker', bg: 'bg-emerald-600/20 border-emerald-500 text-emerald-400' },
    { id: 'avatar-05', emoji: '🚀', name: 'DevOps Engine', bg: 'bg-orange-600/20 border-orange-500 text-orange-400' },
    { id: 'avatar-06', emoji: '🦊', name: 'Git Master', bg: 'bg-yellow-600/20 border-yellow-500 text-yellow-400' },
    { id: 'avatar-07', emoji: '⚡', name: 'Speed Runner', bg: 'bg-cyan-600/20 border-cyan-500 text-cyan-400' },
    { id: 'avatar-08', emoji: '🎓', name: 'Fresher Coder', bg: 'bg-teal-600/20 border-teal-500 text-teal-400' }
  ];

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

      let list: any[] = [];
      if (data && Array.isArray(data.questions)) {
        list = data.questions;
      } else if (Array.isArray(data)) {
        list = data;
      }

      const normalized = list.map((q: any) => ({
        ...q,
        type: q.type || (q.options && q.options.length > 0 ? 'MULTIPLE_CHOICE' : 'ESSAY'),
        topicId: q.topicId || mapQuestionToTopic(q.questionId, q.category)
      }));

      setQuestions(normalized);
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
        
        if (data && data.gamification) {
          setGamification(data.gamification);
        }
      }
    } catch (err) {
      console.error('Lỗi tải lịch sử:', err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const loadUserProfile = async () => {
    try {
      // Để lấy user attributes trong AWS Amplify v6
      const { fetchUserAttributes } = await import('aws-amplify/auth');
      const attributes = await fetchUserAttributes();
      setUserDisplayName(attributes.name || user?.name || user?.email || 'Học viên');
      setUserAvatar(attributes.picture || 'avatar-01');
    } catch (e) {
      console.error("Error loading user attributes:", e);
      // Fallback
      setUserDisplayName(user?.name || user?.email || 'Học viên');
    }
  };

  const handleSaveProfile = async () => {
    if (!editName.trim()) {
      alert('Tên hiển thị không được để trống!');
      return;
    }
    try {
      setLoadingSave(true);
      const { updateUserAttributes } = await import('aws-amplify/auth');
      await updateUserAttributes({
        userAttributes: {
          name: editName,
          picture: editAvatar
        }
      });
      
      // Đồng bộ xuống DynamoDB
      const session = await fetchAuthSession();
      const token = session.tokens?.idToken?.toString();
      const apiUrl = import.meta.env.VITE_API_URL;
      
      await fetch(`${apiUrl}/auth`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token || ''
        },
        body: JSON.stringify({
          userId: user?.userId,
          name: editName,
          avatar: editAvatar,
          email: user?.email
        })
      });
      
      setUserDisplayName(editName);
      setUserAvatar(editAvatar);
      setIsSettingsModalOpen(false);
      alert('Cập nhật hồ sơ cá nhân thành công!');
    } catch (err: any) {
      alert('Lỗi cập nhật hồ sơ: ' + (err.message || err));
    } finally {
      setLoadingSave(false);
    }
  };

  const handlePasswordChange = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      alert('Vui lòng điền đầy đủ thông tin mật khẩu!');
      return;
    }
    if (newPassword !== confirmPassword) {
      alert('Xác nhận mật khẩu mới không trùng khớp!');
      return;
    }
    try {
      setLoadingPass(true);
      const { updatePassword } = await import('aws-amplify/auth');
      await updatePassword({
        oldPassword: currentPassword,
        newPassword: newPassword
      });
      alert('Đổi mật khẩu thành công!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setIsSettingsModalOpen(false);
    } catch (err: any) {
      alert('Lỗi đổi mật khẩu: ' + (err.message || err));
    } finally {
      setLoadingPass(false);
    }
  };

  const openSettings = () => {
    setEditName(userDisplayName);
    setEditAvatar(userAvatar);
    setSettingsTab('profile');
    setIsSettingsModalOpen(true);
  };

  useEffect(() => {
    fetchQuestions();
    fetchHistory();
    loadUserProfile();
  }, []);



  const handleStartMockSpecialtyInterview = async (category: string) => {
    const targetCategory = category === 'all' ? 'frontend' : category;
    const apiUrl = import.meta.env.VITE_API_URL;
    if (!apiUrl) return;
    
    try {
      setLoadingQuestions(true);
      const session = await fetchAuthSession();
      const token = session.tokens?.idToken?.toString();
      
      const response = await fetch(`${apiUrl}/sessions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token || ''
        },
        body: JSON.stringify({
          category: targetCategory,
          type: 'MOCK',
          questionCount: 3
        })
      });
      
      if (!response.ok) throw new Error('Không thể khởi tạo buổi phỏng vấn thử');
      let sessionData = await response.json();
      
      if (sessionData && typeof sessionData.body === 'string' && sessionData.statusCode) {
        try {
          sessionData = JSON.parse(sessionData.body);
        } catch (e) {
          console.error(e);
        }
      }
      
      navigate(`/interview/${sessionData.sessionId}`, {
        state: { questions: sessionData.questions }
      });
    } catch (err: any) {
      alert(err.message || 'Lỗi khởi tạo phỏng vấn thử.');
    } finally {
      setLoadingQuestions(false);
    }
  };

  const topicsList = [
    { id: 'topic-fe-html-css', category: 'frontend', name: 'HTML & CSS', desc: 'Layout, responsive, Flexbox, Grid...' },
    { id: 'topic-fe-javascript', category: 'frontend', name: 'JavaScript Core', desc: 'Scope, Closures, Promise, Async/Await...' },
    { id: 'topic-fe-react', category: 'frontend', name: 'React.js', desc: 'Virtual DOM, Hooks, State Management...' },
    
    { id: 'topic-be-oop-design', category: 'backend', name: 'OOP & Patterns', desc: 'SOLID principles, Singleton, Factory...' },
    { id: 'topic-be-api-rest', category: 'backend', name: 'REST API Design', desc: 'Thiết kế RESTful, JWT, HTTP status codes...' },
    { id: 'topic-be-database', category: 'backend', name: 'Database & Caching', desc: 'Indexing tối ưu, Redis caching, SQL vs NoSQL...' },
    
    { id: 'topic-do-cicd', category: 'devops', name: 'CI/CD Pipelines', desc: 'CI/CD Concepts, GitHub Actions...' },
    { id: 'topic-do-iac', category: 'devops', name: 'Infrastructure as Code', desc: 'Terraform, Ansible, CloudFormation...' }
  ];

  const filteredTopics = selectedCategory === 'all'
    ? topicsList
    : topicsList.filter(t => t.category === selectedCategory);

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
            <div 
              onClick={openSettings}
              className="flex items-center gap-2.5 cursor-pointer hover:opacity-85 transition-all group"
            >
              {/* Avatar circle */}
              <div className={`w-8 h-8 rounded-full flex items-center justify-center border text-sm font-bold shadow-md shadow-indigo-650/15 ${
                avatarsList.find(a => a.id === userAvatar)?.bg || 'bg-indigo-600/20 border-indigo-500 text-indigo-400'
              }`}>
                {avatarsList.find(a => a.id === userAvatar)?.emoji || (userDisplayName ? userDisplayName[0].toUpperCase() : 'U')}
              </div>
              <span className="text-xs sm:text-sm text-gray-400 hidden sm:inline select-none">
                Chào, <strong className="text-white group-hover:text-indigo-400 transition-colors">{userDisplayName}</strong>
              </span>
            </div>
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
          <div className="bg-dark-900/50 border border-dark-800 rounded-3xl p-6 flex flex-col justify-between">
            <div>
              <h2 className="text-lg font-bold flex items-center gap-2 text-white mb-4">
                <BarChart3 className="w-5 h-5 text-brand-500" />
                Tiến Trình Luyện Tập
              </h2>
              <div className="flex flex-col gap-3 mt-2">
                <div className="bg-dark-950/60 p-3.5 border border-dark-850 rounded-2xl flex items-center justify-between">
                  <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold">
                    Phiên đã làm
                  </span>
                  <span className="text-xl font-extrabold text-brand-500">
                    {history.length}
                  </span>
                </div>
                <div className="bg-dark-950/60 p-3.5 border border-dark-850 rounded-2xl flex items-center justify-between">
                  <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold">
                    Điểm TB
                  </span>
                  <span className="text-xl font-extrabold text-emerald-500">
                    {history.length > 0 
                      ? (history.reduce((acc, h) => acc + h.averageScore, 0) / history.length).toFixed(1) 
                      : '0.0'}
                  </span>
                </div>
                <div className="bg-dark-950/60 p-3.5 border border-dark-850 rounded-2xl flex items-center justify-between">
                  <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold">
                    Tổng câu hỏi
                  </span>
                  <span className="text-xl font-extrabold text-purple-400">
                    {questions.length}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Box 2: Đấu Trường & Thành Tích (Gamification) */}
          <div className="bg-dark-900/50 border border-dark-800 rounded-3xl p-6 flex flex-col justify-between">
            <div>
              <h2 className="text-lg font-bold flex items-center gap-2 text-white mb-3">
                <Trophy className="w-5 h-5 text-amber-500" />
                Đấu Trường ITCoach
              </h2>
              
              <div className="grid grid-cols-2 gap-3 mb-4 mt-2">
                <div className="bg-dark-950/60 p-3 border border-dark-850 rounded-2xl text-center">
                  <span className="text-[10px] text-gray-400 block mb-1">Cấp độ hiện tại</span>
                  <span className="text-lg font-black text-indigo-400">LV {gamification?.level || 1}</span>
                </div>
                <div className="bg-dark-950/60 p-3 border border-dark-850 rounded-2xl text-center flex flex-col items-center justify-center">
                  <span className="text-[10px] text-gray-400 block mb-1">Streak liên tục</span>
                  <span className="text-xs font-bold text-orange-400 flex items-center justify-center">
                    <Flame className="w-4 h-4 mr-0.5 fill-orange-500 text-orange-500" />
                    {gamification?.streak || 0} ngày
                  </span>
                </div>
              </div>

              <div className="mb-4 bg-dark-950/40 p-3.5 border border-dark-850/60 rounded-2xl">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-gray-400">Tiến trình XP</span>
                  <span className="font-bold text-slate-300">{gamification?.xp || 0} XP</span>
                </div>
                <div className="w-full bg-dark-850 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full transition-all duration-300"
                    style={{ width: `${(((gamification?.xp || 0) % 150) / 150) * 100}%` }}
                  ></div>
                </div>
                <span className="text-[9px] text-gray-500 mt-1 block">Còn {150 - ((gamification?.xp || 0) % 150)} XP để lên cấp</span>
              </div>
            </div>

            <div className="space-y-2 mt-2">
              <button
                onClick={() => navigate('/quiz')}
                className="w-full py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-xs font-bold text-white rounded-xl shadow-md shadow-indigo-600/10 transition-all flex items-center justify-center gap-1 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                Luyện Trắc Nghiệm
              </button>
              <button
                onClick={() => navigate('/leaderboard')}
                className="w-full py-2 bg-dark-950 hover:bg-dark-850 border border-dark-850 hover:border-dark-750 text-xs font-bold text-slate-300 hover:text-white rounded-xl transition-all cursor-pointer"
              >
                Bảng Xếp Hạng (Leaderboard)
              </button>
            </div>
          </div>

          {/* Box 3: Lịch Sử Luyện Tập */}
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
                      <span 
                        onClick={() => navigate(`/results/${item.sessionId}`)}
                        className="px-2 py-1 bg-brand-950/50 border border-brand-900/50 text-brand-400 font-bold rounded-lg cursor-pointer hover:bg-brand-900/30 transition-all"
                      >
                        {item.averageScore.toFixed(1)} đ
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={() => setIsHistoryModalOpen(true)}
              className="w-full py-2 bg-dark-950 hover:bg-dark-850 border border-dark-850 text-xs font-semibold text-gray-300 rounded-xl transition-all mt-4 cursor-pointer"
            >
              Xem tất cả lịch sử
            </button>
          </div>

        </div>

        {/* Categories Toggles & Topics List */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-dark-800 pb-4">
            <div>
              <h2 className="text-2xl font-extrabold text-white">Chọn stack, luyện đúng trọng tâm</h2>
              <p className="text-sm text-gray-400">Chọn chủ đề chuyên ngành để học lý thuyết hoặc bắt đầu Mock Interview theo Lĩnh vực</p>
            </div>
            
            <div className="flex flex-wrap items-center gap-3">
              {/* Category tabs */}
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      selectedCategory === cat.id
                        ? 'bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-600/20'
                        : 'bg-dark-900 border-dark-850 text-gray-400 hover:text-white hover:border-dark-700'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
              
              {/* Nút phỏng vấn thử theo lĩnh vực */}
              <button
                onClick={() => handleStartMockSpecialtyInterview(selectedCategory)}
                className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-xs font-bold text-white rounded-xl shadow-lg shadow-indigo-600/25 transition-all flex items-center gap-1 cursor-pointer"
              >
                <Play className="w-3 h-3 fill-white" />
                Mock Interview {selectedCategory !== 'all' ? selectedCategory.toUpperCase() : 'FRONTEND'}
              </button>
            </div>
          </div>

          {/* Topics Grid */}
          {loadingQuestions ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="w-8 h-8 border-2 border-indigo-600/30 border-t-indigo-500 rounded-full animate-spin mb-3"></div>
              <p className="text-sm text-gray-500">Đang tải danh sách chủ đề...</p>
            </div>
          ) : error ? (
            <div className="text-center py-12 bg-red-950/20 border border-red-500/20 rounded-3xl p-6 text-red-200">
              {error}
              <button onClick={fetchQuestions} className="block mx-auto mt-4 px-4 py-2 bg-red-900/40 border border-red-500/40 rounded-xl text-xs font-semibold cursor-pointer">
                Thử lại
              </button>
            </div>
          ) : filteredTopics.length === 0 ? (
            <div className="text-center py-16 text-gray-500">
              Không tìm thấy chủ đề nào thuộc danh mục này.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTopics.map((topic) => {
                // Đếm số lượng câu hỏi tự luận của chủ đề này trong DB
                const essayCount = questions.filter(q => q.topicId === topic.id && q.type === 'ESSAY').length;
                return (
                  <div
                    key={topic.id}
                    className="bg-dark-900/40 border border-dark-850 hover:border-indigo-600/30 rounded-3xl p-6 flex flex-col justify-between transition-all duration-300 hover:shadow-lg hover:shadow-indigo-900/5 group"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold border bg-indigo-950/30 border-indigo-500/20 text-indigo-400 capitalize">
                          {topic.category}
                        </span>
                        <span className="text-[10px] text-gray-500 font-semibold">
                          {essayCount} câu tự luận
                        </span>
                      </div>

                      <h3 className="text-base sm:text-lg font-bold text-white leading-snug group-hover:text-indigo-400 transition-colors">
                        {topic.name}
                      </h3>
                      <p className="text-xs text-gray-400 line-clamp-2">
                        {topic.desc}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-dark-850 flex items-center justify-between gap-3">
                      <button
                        onClick={() => navigate(`/quiz?category=${topic.category}&topicId=${topic.id}`)}
                        className="flex-1 py-2 bg-dark-950 hover:bg-dark-850 border border-dark-800 text-xs font-semibold text-gray-400 hover:text-white rounded-xl transition-all cursor-pointer"
                      >
                        Trắc nghiệm
                      </button>
                      <button
                        onClick={() => navigate(`/study/${topic.id}`)}
                        className="flex-1 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-xs font-bold text-white rounded-xl shadow-md shadow-indigo-600/10 transition-all flex items-center justify-center gap-1 cursor-pointer"
                      >
                        Học lý thuyết
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </div>

      </main>

      {/* MODAL LỊCH SỬ LUYỆN TẬP TOÀN BỘ */}
      {isHistoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in">
          <div className="bg-dark-900 border border-dark-800 rounded-3xl p-6 sm:p-8 max-w-2xl w-full max-h-[85vh] flex flex-col justify-between shadow-2xl relative">
            
            {/* Close Button */}
            <button
              onClick={() => setIsHistoryModalOpen(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-white p-1 hover:bg-dark-800 rounded-xl transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div className="pb-4 border-b border-dark-800 flex items-center gap-2">
              <History className="w-5 h-5 text-indigo-400" />
              <h3 className="text-lg font-bold text-white uppercase tracking-wider">
                Lịch sử luyện tập của bạn
              </h3>
            </div>

            {/* Body - List of history */}
            <div className="flex-1 overflow-y-auto my-6 pr-2 space-y-3">
              {history.length === 0 ? (
                <div className="text-center py-12 text-sm text-gray-500">
                  Bạn chưa thực hiện phiên luyện tập nào.
                </div>
              ) : (
                history.map((item) => (
                  <div
                    key={item.sessionId}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 bg-dark-950/50 border border-dark-850 hover:border-indigo-650/30 rounded-2xl transition-all gap-4 animate-slide-up"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-dark-900 border border-dark-850 flex items-center justify-center shrink-0">
                        <History className="w-5 h-5 text-gray-400" />
                      </div>
                      <div>
                        <h4 className="font-bold text-white text-sm">
                          Session #{item.sessionId.slice(-6).toUpperCase()}
                        </h4>
                        <p className="text-[10px] text-gray-500 mt-0.5">
                          {new Date(item.timestamp).toLocaleString('vi-VN')}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3.5 border-t sm:border-t-0 border-dark-850/60 pt-3 sm:pt-0">
                      <span className="px-2.5 py-0.5 bg-indigo-950/45 border border-indigo-500/25 text-indigo-400 text-[10px] font-bold rounded-md uppercase">
                        {item.category || 'chung'}
                      </span>
                      <button
                        onClick={() => {
                          setIsHistoryModalOpen(false);
                          navigate(`/results/${item.sessionId}`);
                        }}
                        className="py-1.5 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-xs font-bold text-white rounded-xl shadow-md shadow-indigo-600/10 transition-all cursor-pointer"
                      >
                        Xem kết quả ({item.averageScore.toFixed(1)} đ)
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="pt-4 border-t border-dark-800 flex justify-end">
              <button
                onClick={() => setIsHistoryModalOpen(false)}
                className="py-2 px-5 bg-dark-950 hover:bg-dark-850 border border-dark-800 text-xs font-bold text-gray-400 hover:text-white rounded-xl transition-all cursor-pointer"
              >
                Đóng
              </button>
            </div>

          </div>
        </div>
      )}

      {/* MODAL THIẾT LẬP TÀI KHOẢN (SETTINGS MODAL) */}
      {isSettingsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in">
          <div className="bg-dark-900 border border-dark-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full flex flex-col justify-between shadow-2xl relative animate-scale-up">
            
            {/* Close Button */}
            <button
              onClick={() => setIsSettingsModalOpen(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-white p-1 hover:bg-dark-800 rounded-xl transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Title */}
            <h3 className="text-lg font-bold text-white uppercase tracking-wider mb-6 pb-2 border-b border-dark-800 flex items-center gap-2">
              <Award className="w-5 h-5 text-indigo-400" />
              Thiết lập tài khoản
            </h3>

            {/* Tabs Toggle */}
            <div className="flex border-b border-dark-850 mb-6 gap-2">
              <button
                onClick={() => setSettingsTab('profile')}
                className={`py-2 px-4 text-xs font-bold transition-all border-b-2 cursor-pointer ${
                  settingsTab === 'profile'
                    ? 'border-indigo-500 text-indigo-400'
                    : 'border-transparent text-gray-400 hover:text-white'
                }`}
              >
                Hồ sơ cá nhân
              </button>
              <button
                onClick={() => setSettingsTab('password')}
                className={`py-2 px-4 text-xs font-bold transition-all border-b-2 cursor-pointer ${
                  settingsTab === 'password'
                    ? 'border-indigo-500 text-indigo-400'
                    : 'border-transparent text-gray-400 hover:text-white'
                }`}
              >
                Bảo mật & Mật khẩu
              </button>
            </div>

            {/* TAB CONTENT: PROFILE */}
            {settingsTab === 'profile' && (
              <div className="space-y-5 flex-1">
                {/* Tên hiển thị */}
                <div className="space-y-2">
                  <label className="text-xs text-gray-400 font-bold uppercase tracking-wider">Tên hiển thị</label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder="Nhập tên hiển thị của bạn..."
                    className="w-full py-2.5 px-4 bg-dark-950/60 border border-dark-850 focus:border-indigo-500 text-slate-200 text-sm rounded-xl outline-none transition-all"
                  />
                </div>

                {/* Avatar selection grid */}
                <div className="space-y-3">
                  <label className="text-xs text-gray-400 font-bold uppercase tracking-wider block">Chọn ảnh đại diện</label>
                  <div className="grid grid-cols-4 gap-3">
                    {avatarsList.map((av) => (
                      <button
                        key={av.id}
                        onClick={() => setEditAvatar(av.id)}
                        className={`p-3 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                          editAvatar === av.id
                            ? 'bg-indigo-600/20 border-indigo-500 scale-105 shadow-md shadow-indigo-600/10'
                            : 'bg-dark-950/40 border-dark-850 hover:border-dark-750'
                        }`}
                      >
                        <span className="text-2xl">{av.emoji}</span>
                        <span className="text-[9px] text-gray-500 text-center font-medium leading-none block truncate max-w-full">{av.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-6 border-t border-dark-800 flex justify-end gap-3">
                  <button
                    onClick={() => setIsSettingsModalOpen(false)}
                    className="py-2 px-5 bg-dark-950 hover:bg-dark-850 border border-dark-800 text-xs font-bold text-gray-400 hover:text-white rounded-xl transition-all cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    onClick={handleSaveProfile}
                    disabled={loadingSave}
                    className="py-2 px-5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-xs font-bold text-white rounded-xl shadow-md shadow-indigo-600/10 transition-all cursor-pointer disabled:opacity-50"
                  >
                    {loadingSave ? 'Đang lưu...' : 'Lưu hồ sơ'}
                  </button>
                </div>
              </div>
            )}

            {/* TAB CONTENT: PASSWORD */}
            {settingsTab === 'password' && (
              <div className="space-y-5 flex-1">
                {/* Mật khẩu cũ */}
                <div className="space-y-2">
                  <label className="text-xs text-gray-400 font-bold uppercase tracking-wider">Mật khẩu hiện tại</label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full py-2.5 px-4 bg-dark-950/60 border border-dark-850 focus:border-indigo-500 text-slate-200 text-sm rounded-xl outline-none transition-all"
                  />
                </div>

                {/* Mật khẩu mới */}
                <div className="space-y-2">
                  <label className="text-xs text-gray-400 font-bold uppercase tracking-wider">Mật khẩu mới</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full py-2.5 px-4 bg-dark-950/60 border border-dark-850 focus:border-indigo-500 text-slate-200 text-sm rounded-xl outline-none transition-all"
                  />
                </div>

                {/* Xác nhận mật khẩu mới */}
                <div className="space-y-2">
                  <label className="text-xs text-gray-400 font-bold uppercase tracking-wider">Xác nhận mật khẩu mới</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full py-2.5 px-4 bg-dark-950/60 border border-dark-850 focus:border-indigo-500 text-slate-200 text-sm rounded-xl outline-none transition-all"
                  />
                </div>

                <div className="pt-6 border-t border-dark-800 flex justify-end gap-3">
                  <button
                    onClick={() => {
                      setCurrentPassword('');
                      setNewPassword('');
                      setConfirmPassword('');
                      setIsSettingsModalOpen(false);
                    }}
                    className="py-2 px-5 bg-dark-950 hover:bg-dark-850 border border-dark-800 text-xs font-bold text-gray-400 hover:text-white rounded-xl transition-all cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    onClick={handlePasswordChange}
                    disabled={loadingPass}
                    className="py-2 px-5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-xs font-bold text-white rounded-xl shadow-md shadow-indigo-600/10 transition-all cursor-pointer disabled:opacity-50"
                  >
                    {loadingPass ? 'Đang cập nhật...' : 'Đổi mật khẩu'}
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      )}
    </div>
  );
};
