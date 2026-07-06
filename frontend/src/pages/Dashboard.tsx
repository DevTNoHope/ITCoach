import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';
import { useNavigate } from 'react-router-dom';
import { 
  BarChart3, Award, History, Mail, Calendar, ArrowRight, BookOpen, 
  Flame, Trophy, Play, X, Settings, Shield, User as UserIcon
} from 'lucide-react';
import { fetchAuthSession } from 'aws-amplify/auth';

interface Question {
  questionId: string;
  category: string;
  topicId: string;
  title: string;
  difficulty: string;
  suggestedDuration: number;
  type: string;
  options?: string[];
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
  const { user } = useAuth();
  const { lang } = useLang();
  const navigate = useNavigate();
  
  const [questions, setQuestions] = useState<Question[]>([]);
  const [topics, setTopics] = useState<any[]>([]);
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

  // Translation dictionary
  const t = {
    progress: lang === 'vi' ? 'Tiến Trình Luyện Tập' : 'Training Progress',
    sessionsDone: lang === 'vi' ? 'Phiên đã làm' : 'Sessions Done',
    avgScore: lang === 'vi' ? 'Điểm TB' : 'Avg Score',
    totalQuestions: lang === 'vi' ? 'Tổng câu hỏi' : 'Total Questions',
    arenaTitle: lang === 'vi' ? 'Đấu Trường ITCoach' : 'ITCoach Arena',
    currentLevel: lang === 'vi' ? 'Cấp độ hiện tại' : 'Current Level',
    streakCount: lang === 'vi' ? 'Streak liên tục' : 'Current Streak',
    xpProgress: lang === 'vi' ? 'Tiến trình XP' : 'XP Progress',
    xpRemaining: (xp: number) => lang === 'vi' ? `Còn ${xp} XP để lên cấp` : `${xp} XP to next level`,
    quizPractice: lang === 'vi' ? 'Luyện Trắc Nghiệm' : 'Quiz Practice',
    leaderboard: lang === 'vi' ? 'Bảng Xếp Hạng' : 'Leaderboard',
    historyTitle: lang === 'vi' ? 'Lịch Sử Luyện Tập' : 'Practice History',
    historyDesc: lang === 'vi' ? 'Các phiên gần nhất của bạn' : 'Your recent practice sessions',
    viewAllHistory: lang === 'vi' ? 'Xem tất cả lịch sử' : 'View all history',
    stackSelectTitle: lang === 'vi' ? 'Chọn stack, luyện đúng trọng tâm' : 'Choose stack, focus learning',
    stackSelectDesc: lang === 'vi' ? 'Chọn chủ đề chuyên ngành để học lý thuyết hoặc bắt đầu Mock Interview theo Lĩnh vực' : 'Select tech stack topics to study theory or start a field-specific Mock Interview',
    mockInterview: (cat: string) => lang === 'vi' ? (cat === 'ALL' ? 'Mock Interview Tổng hợp' : `Mock Interview ${cat}`) : (cat === 'ALL' ? 'Mock Interview (Mix)' : `Mock Interview ${cat}`),
    theoryStudy: lang === 'vi' ? 'Học lý thuyết' : 'Study Theory',
    quizTest: lang === 'vi' ? 'Trắc nghiệm' : 'Quiz Test',
    loadingHistory: lang === 'vi' ? 'Đang tải lịch sử...' : 'Loading history...',
    loadingQuestions: lang === 'vi' ? 'Đang tải danh sách...' : 'Loading list...',
    noSessions: lang === 'vi' ? 'Chưa có phiên phỏng vấn nào' : 'No interview sessions found',
    settingsTitle: lang === 'vi' ? 'Thiết lập tài khoản' : 'Account Settings',
    profileTab: lang === 'vi' ? 'Hồ sơ cá nhân' : 'Profile Settings',
    securityTab: lang === 'vi' ? 'Bảo mật & Mật khẩu' : 'Security & Password',
    displayNameLabel: lang === 'vi' ? 'Tên hiển thị' : 'Display Name',
    avatarLabel: lang === 'vi' ? 'Chọn ảnh đại diện' : 'Select Avatar',
    saveProfileBtn: lang === 'vi' ? 'Lưu thay đổi' : 'Save Changes',
    saving: lang === 'vi' ? 'Đang lưu...' : 'Saving...',
    currentPassLabel: lang === 'vi' ? 'Mật khẩu hiện tại' : 'Current Password',
    newPassLabel: lang === 'vi' ? 'Mật khẩu mới' : 'New Password',
    confirmPassLabel: lang === 'vi' ? 'Xác nhận mật khẩu mới' : 'Confirm New Password',
    changePassBtn: lang === 'vi' ? 'Đổi mật khẩu' : 'Change Password',
    changing: lang === 'vi' ? 'Đang xử lý...' : 'Processing...',
    closeBtn: lang === 'vi' ? 'Đóng' : 'Close',
    cancelBtn: lang === 'vi' ? 'Hủy' : 'Cancel',
    dayCount: (days: number) => lang === 'vi' ? `${days} ngày` : `${days} days`,
    essayQuestionsCount: (count: number) => lang === 'vi' ? `${count} câu tự luận` : `${count} essay questions`,
    emptyHistory: lang === 'vi' ? 'Bạn chưa thực hiện phiên luyện tập nào.' : 'You have not done any practice sessions.',
    historyForSession: (id: string) => `Session #${id}`,
    viewResults: lang === 'vi' ? 'Xem kết quả' : 'View results',
    passwordMismatch: lang === 'vi' ? 'Xác nhận mật khẩu mới không trùng khớp!' : 'New passwords do not match!',
    fillAllPassword: lang === 'vi' ? 'Vui lòng điền đầy đủ thông tin mật khẩu!' : 'Please fill in all password fields!',
    nameRequired: lang === 'vi' ? 'Tên hiển thị không được để trống!' : 'Display name cannot be empty!',
    saveSuccess: lang === 'vi' ? 'Cập nhật hồ sơ cá nhân thành công!' : 'Profile updated successfully!',
    changePassSuccess: lang === 'vi' ? 'Đổi mật khẩu thành công!' : 'Password changed successfully!',
    practiceNow: lang === 'vi' ? 'Luyện tập ngay' : 'Practice Now',
    member: lang === 'vi' ? 'Học viên ITCoach' : 'ITCoach Member',
    tryAgain: lang === 'vi' ? 'Thử lại' : 'Try Again',
    catAll: lang === 'vi' ? 'Tất Cả' : 'All Topics'
  };

  const formatSpecialtyName = (id: string): string => {
    const mapping: Record<string, string> = {
      frontend: 'Frontend',
      backend: 'Backend',
      fullstack: 'Fullstack',
      devops: 'DevOps',
      mobile: 'Mobile',
      'qa-qc': 'QA/QC',
      'data-engineer': 'Data Eng',
      'data-analyst': 'Data Analyst',
      'ai-ml': 'AI/ML',
      cybersecurity: 'Cyber Security'
    };
    return mapping[id] || id.charAt(0).toUpperCase() + id.slice(1);
  };

  const activeCategories = Array.from(new Set(topics.map(t => t.specialty))).filter(Boolean);

  const categories = [
    { id: 'all', name: t.catAll, count: questions.length },
    ...activeCategories.map(catId => ({
      id: catId,
      name: formatSpecialtyName(catId),
      count: questions.filter(q => q.category === catId).length
    }))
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
      
      if (!response.ok) throw new Error('Failed to load questions');
      
      let data = await response.json();
      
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
        if (qId === 'q-be-001' || qId === 'q-be-003') return 'topic-be-api-design';
        if (qId === 'q-be-002') return 'topic-be-database';
        if (qId === 'q-do-001') return 'topic-do-cicd';
        if (qId === 'q-do-002') return 'topic-do-iac';
        
        if (category === 'frontend') return 'topic-fe-javascript';
        if (category === 'backend') return 'topic-be-database';
        if (category === 'fullstack') return 'topic-fs-architecture';
        if (category === 'devops') return 'topic-do-cicd';
        if (category === 'mobile') return 'topic-mb-react-native';
        if (category === 'qa-qc') return 'topic-qa-testing-types';
        if (category === 'data-engineer') return 'topic-de-etl';
        if (category === 'data-analyst') return 'topic-da-sql';
        if (category === 'ai-ml') return 'topic-ai-ml-fundamentals';
        if (category === 'cybersecurity') return 'topic-sec-network';
        return 'topic-do-cicd';
      };

      let list: any[] = [];
      let loadedTopics: any[] = [];
      if (data) {
        if (Array.isArray(data.questions)) {
          list = data.questions;
        } else if (Array.isArray(data)) {
          list = data;
        }
        if (Array.isArray(data.topics)) {
          loadedTopics = data.topics;
        }
      }

      const normalized = list.map((q: any) => ({
        ...q,
        type: q.type || (q.options && q.options.length > 0 ? 'MULTIPLE_CHOICE' : 'ESSAY'),
        topicId: q.topicId || mapQuestionToTopic(q.questionId, q.category)
      }));

      setQuestions(normalized);
      if (loadedTopics.length > 0) {
        setTopics(loadedTopics);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Error connecting to server.');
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
      console.error('Error loading history:', err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const loadUserProfile = async () => {
    try {
      const { fetchUserAttributes } = await import('aws-amplify/auth');
      const attributes = await fetchUserAttributes();
      setUserDisplayName(attributes.name || user?.name || user?.email || 'Học viên');
      setUserAvatar(attributes.picture || 'avatar-01');
    } catch (e) {
      console.error("Error loading user attributes:", e);
      setUserDisplayName(user?.name || user?.email || 'Học viên');
    }
  };

  const handleSaveProfile = async () => {
    if (!editName.trim()) {
      alert(t.nameRequired);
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
      alert(t.saveSuccess);
    } catch (err: any) {
      alert('Error updating profile: ' + (err.message || err));
    } finally {
      setLoadingSave(false);
    }
  };

  const handlePasswordChange = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      alert(t.fillAllPassword);
      return;
    }
    if (newPassword !== confirmPassword) {
      alert(t.passwordMismatch);
      return;
    }
    try {
      setLoadingPass(true);
      const { updatePassword } = await import('aws-amplify/auth');
      await updatePassword({
        oldPassword: currentPassword,
        newPassword: newPassword
      });
      alert(t.changePassSuccess);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setIsSettingsModalOpen(false);
    } catch (err: any) {
      alert('Error changing password: ' + (err.message || err));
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
      
      if (!response.ok) throw new Error('Could not initialize mock session');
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
      alert(err.message || 'Error initializing mock interview.');
    } finally {
      setLoadingQuestions(false);
    }
  };

  const topicsList = topics.map(t => ({
    id: t.topicId,
    category: t.specialty,
    name: t.name,
    desc: t.description || t.desc || ''
  }));

  const filteredTopics = selectedCategory === 'all'
    ? topicsList
    : topicsList.filter(t => t.category === selectedCategory);

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 space-y-10">
      
      {/* Profile Header Card */}
      <div 
        className="relative overflow-hidden rounded-3xl p-8 border backdrop-blur-xl transition-all duration-300"
        style={{
          backgroundColor: 'rgba(13, 17, 23, 0.45)',
          borderColor: 'var(--border)',
          boxShadow: '0 20px 40px -15px rgba(0, 0, 0, 0.5)'
        }}
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -z-10" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-500/5 rounded-full blur-2xl -z-10" />

        <div className="flex flex-col md:flex-row items-center gap-6">
          {/* Avatar Container */}
          <div className={`w-20 h-20 rounded-2xl flex items-center justify-center border text-3xl font-extrabold shadow-lg shadow-indigo-650/15 shrink-0 ${
            avatarsList.find(a => a.id === userAvatar)?.bg || 'bg-blue-600/20 border-blue-500 text-blue-400'
          }`}>
            {avatarsList.find(a => a.id === userAvatar)?.emoji || (userDisplayName ? userDisplayName[0].toUpperCase() : 'U')}
          </div>
          
          <div className="flex-1 text-center md:text-left space-y-2">
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <h1 className="text-3xl font-extrabold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                {userDisplayName}
              </h1>
              
              <button 
                onClick={openSettings}
                className="p-1.5 rounded-xl border hover:opacity-85 hover:scale-105 transition-all cursor-pointer flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--input-bg)',
                  borderColor: 'var(--border)',
                  color: 'var(--text-secondary)'
                }}
                title={t.settingsTitle}
              >
                <Settings size={14} />
              </button>
            </div>
            
            <div className="flex flex-wrap justify-center md:justify-start gap-4 text-sm" style={{ color: 'var(--text-secondary)' }}>
              <div className="flex items-center gap-2">
                <Mail size={16} className="text-blue-400" />
                <span>{user?.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar size={16} className="text-purple-400" />
                <span>{t.member}</span>
              </div>
            </div>
          </div>
          
          <button
            onClick={() => navigate('/questions')}
            className="flex items-center gap-2 px-5 py-3 rounded-2xl font-semibold text-sm text-white transition-all cursor-pointer shadow-lg shadow-blue-500/10 shrink-0"
            style={{
              background: 'linear-gradient(135deg, var(--brand) 0%, var(--brand-light) 100%)',
            }}
          >
            <BookOpen size={16} />
            {t.practiceNow}
            <ArrowRight size={16} />
          </button>
        </div>
      </div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Card 1: Thống kê tiến trình */}
        <div 
          className="rounded-3xl p-6 border backdrop-blur-xl flex flex-col justify-between"
          style={{
            backgroundColor: 'rgba(13, 17, 23, 0.45)',
            borderColor: 'var(--border)'
          }}
        >
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2 text-white mb-6">
              <BarChart3 className="w-5 h-5 text-blue-500" />
              {t.progress}
            </h2>
            
            <div className="space-y-4">
              <div className="bg-white/5 p-4 border border-white/5 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold block">
                    {t.sessionsDone}
                  </span>
                  <span className="text-2xl font-extrabold text-blue-500">
                    {history.length}
                  </span>
                </div>
                <Award className="w-8 h-8 text-blue-500/20" />
              </div>

              <div className="bg-white/5 p-4 border border-white/5 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold block">
                    {t.avgScore}
                  </span>
                  <span className="text-2xl font-extrabold text-emerald-500">
                    {history.length > 0 
                      ? (history.reduce((acc, h) => acc + h.averageScore, 0) / history.length).toFixed(1) 
                      : '0.0'}
                  </span>
                </div>
                <Award className="w-8 h-8 text-emerald-500/20" />
              </div>

              <div className="bg-white/5 p-4 border border-white/5 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold block">
                    {t.totalQuestions}
                  </span>
                  <span className="text-2xl font-extrabold text-purple-400">
                    {questions.length}
                  </span>
                </div>
                <Award className="w-8 h-8 text-purple-400/20" />
              </div>
            </div>
          </div>
          
          <div className="mt-8 pt-4 border-t border-white/5 flex items-center gap-3 text-xs text-gray-400">
            <Award className="w-4 h-4 text-yellow-500 shrink-0" />
            <span>
              {lang === 'vi' 
                ? 'Hãy luyện tập thường xuyên để cải thiện kỹ năng phản xạ!' 
                : 'Practice regularly to improve your tech interview reflex!'}
            </span>
          </div>
        </div>

        {/* Card 2: Đấu trường & Gamification */}
        <div 
          className="rounded-3xl p-6 border backdrop-blur-xl flex flex-col justify-between"
          style={{
            backgroundColor: 'rgba(13, 17, 23, 0.45)',
            borderColor: 'var(--border)'
          }}
        >
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2 text-white mb-4">
              <Trophy className="w-5 h-5 text-amber-500" />
              {t.arenaTitle}
            </h2>
            
            <div className="grid grid-cols-2 gap-3 mb-4 mt-2">
              <div className="bg-white/5 p-3 border border-white/5 rounded-2xl text-center">
                <span className="text-[10px] text-gray-400 block mb-1">{t.currentLevel}</span>
                <span className="text-lg font-black text-indigo-400">LV {gamification?.level || 1}</span>
              </div>
              <div className="bg-white/5 p-3 border border-white/5 rounded-2xl text-center flex flex-col items-center justify-center">
                <span className="text-[10px] text-gray-400 block mb-1">{t.streakCount}</span>
                <span className="text-xs font-bold text-orange-400 flex items-center justify-center">
                  <Flame className="w-4 h-4 mr-0.5 fill-orange-500 text-orange-500" />
                  {t.dayCount(gamification?.streak || 0)}
                </span>
              </div>
            </div>

            <div className="mb-4 bg-white/5 p-3.5 border border-white/5 rounded-2xl">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-gray-400">{t.xpProgress}</span>
                <span className="font-bold text-slate-300">{gamification?.xp || 0} XP</span>
              </div>
              <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full transition-all duration-300"
                  style={{ width: `${(((gamification?.xp || 0) % 150) / 150) * 100}%` }}
                ></div>
              </div>
              <span className="text-[9px] text-gray-500 mt-1 block">
                {t.xpRemaining(150 - ((gamification?.xp || 0) % 150))}
              </span>
            </div>
          </div>

          <div className="space-y-2 mt-4">
            <button
              onClick={() => navigate('/quiz')}
              className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-xs font-bold text-white rounded-xl shadow-md shadow-indigo-600/10 transition-all flex items-center justify-center gap-1 cursor-pointer border-0"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              {t.quizPractice}
            </button>
            <button
              onClick={() => navigate('/leaderboard')}
              className="w-full py-2.5 bg-white/5 hover:bg-white/10 border border-white/5 text-xs font-bold text-slate-300 hover:text-white rounded-xl transition-all cursor-pointer"
            >
              {t.leaderboard}
            </button>
          </div>
        </div>

        {/* Card 3: Lịch sử phỏng vấn gần nhất */}
        <div 
          className="rounded-3xl p-6 border backdrop-blur-xl flex flex-col justify-between"
          style={{
            backgroundColor: 'rgba(13, 17, 23, 0.45)',
            borderColor: 'var(--border)'
          }}
        >
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2 text-white mb-2">
              {t.historyTitle}
            </h2>
            <p className="text-xs text-gray-400 mb-6">{t.historyDesc}</p>
            
            {loadingHistory ? (
              <div className="text-center py-6 text-sm text-gray-500">
                <div className="w-6 h-6 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mx-auto mb-2" />
                {t.loadingHistory}
              </div>
            ) : history.length === 0 ? (
              <div className="text-center py-6 text-sm text-gray-500">{t.noSessions}</div>
            ) : (
              <div className="space-y-3 max-h-40 overflow-y-auto pr-1">
                {history.slice(0, 3).map((item) => (
                  <div key={item.sessionId} className="flex items-center justify-between p-2.5 bg-white/5 border border-white/5 rounded-xl hover:border-white/10 transition-all text-xs">
                    <div className="flex items-center gap-2">
                      <History className="w-3.5 h-3.5 text-gray-500" />
                      <div>
                        <p className="font-semibold text-white">Session #{item.sessionId.slice(-6)}</p>
                        <p className="text-[10px] text-gray-500">{new Date(item.timestamp).toLocaleDateString(lang === 'vi' ? 'vi-VN' : 'en-US')}</p>
                      </div>
                    </div>
                    <span 
                      onClick={() => navigate(`/results/${item.sessionId}`)}
                      className="px-2 py-1 bg-blue-500/10 border border-blue-500/20 text-blue-400 font-bold rounded-lg cursor-pointer hover:bg-blue-500/20 transition-all"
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
            className="w-full py-2 bg-white/5 hover:bg-white/10 border border-white/5 text-xs font-semibold text-gray-300 rounded-xl transition-all mt-4 cursor-pointer"
          >
            {t.viewAllHistory}
          </button>
        </div>

      </div>

      {/* Lựa chọn Stack Luyện Tập & Topics Grid */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <h2 className="text-2xl font-extrabold text-white">{t.stackSelectTitle}</h2>
            <p className="text-sm text-gray-400">{t.stackSelectDesc}</p>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                    selectedCategory === cat.id
                      ? 'bg-blue-600 border-blue-500 text-white shadow-md shadow-blue-600/20'
                      : 'bg-white/5 border-white/5 text-gray-400 hover:text-white hover:border-white/10'
                  }`}
                >
                  {cat.name} ({cat.count})
                </button>
              ))}
            </div>
            
            <button
              onClick={() => handleStartMockSpecialtyInterview(selectedCategory)}
              className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-xs font-bold text-white rounded-xl shadow-lg shadow-indigo-600/25 transition-all flex items-center gap-1 cursor-pointer border-0"
            >
              <Play className="w-3 h-3 fill-white" />
              {t.mockInterview(selectedCategory !== 'all' ? selectedCategory.toUpperCase() : 'ALL')}
            </button>
          </div>
        </div>

        {/* Topics Grid */}
        {loadingQuestions ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mb-3"></div>
            <p className="text-sm text-gray-500">{t.loadingQuestions}</p>
          </div>
        ) : error ? (
          <div className="text-center py-12 bg-red-950/20 border border-red-500/20 rounded-3xl p-6 text-red-200">
            {error}
            <button onClick={fetchQuestions} className="block mx-auto mt-4 px-4 py-2 bg-red-900/40 border border-red-500/40 rounded-xl text-xs font-semibold cursor-pointer">
              {t.tryAgain}
            </button>
          </div>
        ) : filteredTopics.length === 0 ? (
          <div className="text-center py-16 text-gray-500">
            No topics found.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTopics.map((topic) => {
              const essayCount = questions.filter(q => q.topicId === topic.id && (q.type === 'ESSAY' || !q.options || q.options.length === 0)).length;
              const quizCount = questions.filter(q => q.topicId === topic.id && (q.type === 'QUIZ' || q.type === 'MULTIPLE_CHOICE' || (q.options && q.options.length > 0))).length;
              return (
                <div
                  key={topic.id}
                  className="bg-white/5 border border-white/5 hover:border-blue-500/30 rounded-3xl p-6 flex flex-col justify-between transition-all duration-300 hover:shadow-lg hover:shadow-blue-900/5 group"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold border bg-blue-950/30 border-blue-500/20 text-blue-400 capitalize">
                        {topic.category}
                      </span>
                      <span className="text-[10px] text-gray-500 font-semibold">
                        {essayCount} tự luận • {quizCount} trắc nghiệm
                      </span>
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-white leading-snug group-hover:text-blue-400 transition-colors">
                      {topic.name}
                    </h3>
                    <p className="text-xs text-gray-400 line-clamp-2">
                      {topic.desc}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between gap-3">
                    <button
                      onClick={() => navigate(`/quiz?category=${topic.category}&topicId=${topic.id}`)}
                      className="flex-1 py-2 bg-white/5 hover:bg-white/10 border border-white/5 text-xs font-semibold text-gray-400 hover:text-white rounded-xl transition-all cursor-pointer"
                    >
                      {t.quizTest}
                    </button>
                    <button
                      onClick={() => navigate(`/study/${topic.id}`)}
                      className="flex-1 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-xs font-bold text-white rounded-xl shadow-md shadow-indigo-600/10 transition-all flex items-center justify-center gap-1 cursor-pointer border-0"
                    >
                      {t.theoryStudy}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* MODAL LỊCH SỬ LUYỆN TẬP TOÀN BỘ */}
      {isHistoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in duration-200">
          <div 
            className="border rounded-3xl p-6 sm:p-8 max-w-2xl w-full max-h-[85vh] flex flex-col justify-between shadow-2xl relative animate-in zoom-in-95 duration-200"
            style={{
              backgroundColor: 'rgba(13, 17, 23, 0.95)',
              borderColor: 'var(--border)'
            }}
          >
            {/* Close Button */}
            <button
              onClick={() => setIsHistoryModalOpen(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-white p-1.5 hover:bg-white/5 rounded-xl transition-all cursor-pointer border-0"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div className="pb-4 border-b border-white/10 flex items-center gap-2 text-white">
              <History className="w-5 h-5 text-blue-400" />
              <h3 className="text-lg font-bold uppercase tracking-wider">
                {t.historyTitle}
              </h3>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto my-6 pr-2 space-y-3">
              {history.length === 0 ? (
                <div className="text-center py-12 text-sm text-gray-500">
                  {t.emptyHistory}
                </div>
              ) : (
                history.map((item) => (
                  <div
                    key={item.sessionId}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 bg-white/5 border border-white/5 hover:border-blue-500/20 rounded-2xl transition-all gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center shrink-0">
                        <History className="w-5 h-5 text-gray-400" />
                      </div>
                      <div>
                        <h4 className="font-bold text-white text-sm">
                          Session #{item.sessionId.slice(-6).toUpperCase()}
                        </h4>
                        <p className="text-[10px] text-gray-500 mt-0.5">
                          {new Date(item.timestamp).toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US')}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3.5 border-t sm:border-t-0 border-white/10 pt-3 sm:pt-0">
                      <span className="px-2.5 py-0.5 bg-blue-950/45 border border-blue-500/25 text-blue-400 text-[10px] font-bold rounded-md uppercase">
                        {item.category || 'general'}
                      </span>
                      <button
                        onClick={() => {
                          setIsHistoryModalOpen(false);
                          navigate(`/results/${item.sessionId}`);
                        }}
                        className="py-1.5 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-xs font-bold text-white rounded-xl shadow-md shadow-indigo-600/10 transition-all cursor-pointer border-0"
                      >
                        {t.viewResults} ({item.averageScore.toFixed(1)} đ)
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="pt-4 border-t border-white/10 flex justify-end">
              <button
                onClick={() => setIsHistoryModalOpen(false)}
                className="py-2 px-5 bg-white/5 hover:bg-white/10 border border-white/5 text-xs font-bold text-gray-400 hover:text-white rounded-xl transition-all cursor-pointer"
              >
                {t.closeBtn}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* MODAL THIẾT LẬP TÀI KHOẢN */}
      {isSettingsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in duration-200">
          <div 
            className="border rounded-3xl p-6 sm:p-8 max-w-lg w-full flex flex-col justify-between shadow-2xl relative animate-in zoom-in-95 duration-200"
            style={{
              backgroundColor: 'rgba(13, 17, 23, 0.95)',
              borderColor: 'var(--border)'
            }}
          >
            {/* Close Button */}
            <button
              onClick={() => setIsSettingsModalOpen(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-white p-1.5 hover:bg-white/5 rounded-xl transition-all cursor-pointer border-0"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Title */}
            <h3 className="text-lg font-bold text-white uppercase tracking-wider mb-6 pb-2 border-b border-white/10 flex items-center gap-2">
              <Award className="w-5 h-5 text-blue-400" />
              {t.settingsTitle}
            </h3>

            {/* Tabs */}
            <div className="flex border-b border-white/5 mb-6 gap-2">
              <button
                onClick={() => setSettingsTab('profile')}
                className={`py-2 px-4 text-xs font-bold transition-all border-b-2 cursor-pointer border-0 bg-transparent ${
                  settingsTab === 'profile'
                    ? 'border-blue-500 text-blue-400'
                    : 'border-transparent text-gray-400 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <UserIcon size={12} />
                  {t.profileTab}
                </span>
              </button>
              <button
                onClick={() => setSettingsTab('password')}
                className={`py-2 px-4 text-xs font-bold transition-all border-b-2 cursor-pointer border-0 bg-transparent ${
                  settingsTab === 'password'
                    ? 'border-blue-500 text-blue-400'
                    : 'border-transparent text-gray-400 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <Shield size={12} />
                  {t.securityTab}
                </span>
              </button>
            </div>

            {/* TAB CONTENT: PROFILE */}
            {settingsTab === 'profile' && (
              <div className="space-y-5 flex-1">
                {/* Display name */}
                <div className="space-y-2">
                  <label className="text-xs text-gray-400 font-bold uppercase tracking-wider block">{t.displayNameLabel}</label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder={lang === 'vi' ? 'Nhập tên của bạn...' : 'Enter your name...'}
                    className="w-full py-2.5 px-4 bg-white/5 border border-white/10 focus:border-blue-500 text-slate-200 text-sm rounded-xl outline-none transition-all"
                  />
                </div>

                {/* Avatar selection grid */}
                <div className="space-y-3">
                  <label className="text-xs text-gray-400 font-bold uppercase tracking-wider block">{t.avatarLabel}</label>
                  <div className="grid grid-cols-4 gap-3">
                    {avatarsList.map((av) => (
                      <button
                        key={av.id}
                        onClick={() => setEditAvatar(av.id)}
                        className={`p-3 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer bg-transparent ${
                          editAvatar === av.id
                            ? 'bg-blue-600/20 border-blue-500 scale-105 shadow-md shadow-blue-600/10'
                            : 'border-white/5 hover:border-white/20'
                        }`}
                      >
                        <span className="text-2xl">{av.emoji}</span>
                        <span className="text-[9px] text-gray-500 text-center font-medium leading-none block truncate max-w-full">{av.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-6 border-t border-white/10 flex justify-end gap-3">
                  <button
                    onClick={() => setIsSettingsModalOpen(false)}
                    className="py-2 px-5 bg-white/5 hover:bg-white/10 border border-white/5 text-xs font-bold text-gray-400 hover:text-white rounded-xl transition-all cursor-pointer"
                  >
                    {t.cancelBtn}
                  </button>
                  <button
                    onClick={handleSaveProfile}
                    disabled={loadingSave}
                    className="py-2 px-5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-xs font-bold text-white rounded-xl shadow-md shadow-indigo-600/10 transition-all cursor-pointer disabled:opacity-50 border-0"
                  >
                    {loadingSave ? t.saving : t.saveProfileBtn}
                  </button>
                </div>
              </div>
            )}

            {/* TAB CONTENT: PASSWORD */}
            {settingsTab === 'password' && (
              <div className="space-y-5 flex-1">
                {/* Current password */}
                <div className="space-y-2">
                  <label className="text-xs text-gray-400 font-bold uppercase tracking-wider block">{t.currentPassLabel}</label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full py-2.5 px-4 bg-white/5 border border-white/10 focus:border-blue-500 text-slate-200 text-sm rounded-xl outline-none transition-all"
                  />
                </div>

                {/* New password */}
                <div className="space-y-2">
                  <label className="text-xs text-gray-400 font-bold uppercase tracking-wider block">{t.newPassLabel}</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full py-2.5 px-4 bg-white/5 border border-white/10 focus:border-blue-500 text-slate-200 text-sm rounded-xl outline-none transition-all"
                  />
                </div>

                {/* Confirm new password */}
                <div className="space-y-2">
                  <label className="text-xs text-gray-400 font-bold uppercase tracking-wider block">{t.confirmPassLabel}</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full py-2.5 px-4 bg-white/5 border border-white/10 focus:border-blue-500 text-slate-200 text-sm rounded-xl outline-none transition-all"
                  />
                </div>

                <div className="pt-6 border-t border-white/10 flex justify-end gap-3">
                  <button
                    onClick={() => {
                      setCurrentPassword('');
                      setNewPassword('');
                      setConfirmPassword('');
                      setIsSettingsModalOpen(false);
                    }}
                    className="py-2 px-5 bg-white/5 hover:bg-white/10 border border-white/5 text-xs font-bold text-gray-400 hover:text-white rounded-xl transition-all cursor-pointer"
                  >
                    {t.cancelBtn}
                  </button>
                  <button
                    onClick={handlePasswordChange}
                    disabled={loadingPass}
                    className="py-2 px-5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-xs font-bold text-white rounded-xl shadow-md shadow-indigo-600/10 transition-all cursor-pointer disabled:opacity-50 border-0"
                  >
                    {loadingPass ? t.changing : t.changePassBtn}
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
