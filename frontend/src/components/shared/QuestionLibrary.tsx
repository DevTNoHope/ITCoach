import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { fetchAuthSession } from 'aws-amplify/auth';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Clock } from 'lucide-react';
import { useLang } from '../../context/LanguageContext';

interface Question {
  questionId: string;
  category: string;
  title: string;
  difficulty: string;
  suggestedDuration: number;
}

const MOCK_QUESTIONS: Question[] = [
  {
    questionId: 'q-devops-1',
    category: 'devops',
    title: 'What is the difference between continuous integration, continuous delivery, and continuous deployment?',
    difficulty: 'Easy',
    suggestedDuration: 120
  },
  {
    questionId: 'q-devops-2',
    category: 'devops',
    title: 'Explain the concept of Infrastructure as Code (IaC) and its primary benefits.',
    difficulty: 'Easy',
    suggestedDuration: 120
  },
  {
    questionId: 'q-backend-1',
    category: 'backend',
    title: 'Explain how database indexing works and describe the trade-offs of using indexes.',
    difficulty: 'Medium',
    suggestedDuration: 180
  },
  {
    questionId: 'q-frontend-1',
    category: 'frontend',
    title: 'What are the common strategies to optimize the loading performance of a React application?',
    difficulty: 'Medium',
    suggestedDuration: 150
  },
  {
    questionId: 'q-frontend-2',
    category: 'frontend',
    title: 'What is the difference between client-side rendering (CSR) and server-side rendering (SSR) in Next.js?',
    difficulty: 'Medium',
    suggestedDuration: 150
  },
  {
    questionId: 'q-backend-2',
    category: 'backend',
    title: 'Design a system architecture to handle high concurrency in real-time chat application.',
    difficulty: 'Hard',
    suggestedDuration: 180
  }
];

export const QuestionLibrary: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { t } = useLang();
  
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loadingQuestions, setLoadingQuestions] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [error, setError] = useState<string | null>(null);

  const categories = [
    { id: 'all', name: t.questions.all, count: questions.length },
    { id: 'frontend', name: t.topics.filters.frontend || 'Frontend', count: questions.filter(q => q.category.toLowerCase() === 'frontend').length },
    { id: 'backend', name: t.topics.filters.backend || 'Backend', count: questions.filter(q => q.category.toLowerCase() === 'backend').length },
    { id: 'devops', name: t.topics.filters.devops || 'DevOps', count: questions.filter(q => q.category.toLowerCase() === 'devops').length }
  ];

  const fetchQuestions = async () => {
    const apiUrl = import.meta.env.VITE_API_URL;
    if (!apiUrl) {
      console.warn('VITE_API_URL is not configured. Falling back to mock questions.');
      setQuestions(MOCK_QUESTIONS);
      setLoadingQuestions(false);
      return;
    }
    
    try {
      setLoadingQuestions(true);
      setError(null);
      
      let token = '';
      if (user) {
        try {
          const session = await fetchAuthSession();
          token = session.tokens?.idToken?.toString() || '';
        } catch (e) {
          console.warn('Error fetching auth token:', e);
        }
      }
      
      const headers: Record<string, string> = {
        'Content-Type': 'application/json'
      };
      if (token) {
        headers['Authorization'] = token;
      }
      
      const response = await fetch(`${apiUrl}/questions`, { headers });
      
      if (!response.ok) throw new Error('Không thể tải danh sách câu hỏi từ API');
      
      let data = await response.json();
      
      if (data && typeof data.body === 'string' && data.statusCode) {
        try {
          data = JSON.parse(data.body);
        } catch (e) {
          console.error('Failed to parse nested body:', e);
        }
      }

      if (data && Array.isArray(data.questions)) {
        setQuestions(data.questions.length > 0 ? data.questions : MOCK_QUESTIONS);
      } else if (Array.isArray(data)) {
        setQuestions(data.length > 0 ? data : MOCK_QUESTIONS);
      } else {
        setQuestions(MOCK_QUESTIONS);
      }
    } catch (err: any) {
      console.error('Error fetching questions:', err);
      // Dùng mock questions làm fallback khi lỗi kết nối / auth fail
      setQuestions(MOCK_QUESTIONS);
    } finally {
      setLoadingQuestions(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, [user]);

  const handleStartInterview = async (question: Question) => {
    if (!user) {
      alert(t.questions.alertLogin);
      navigate('/login', { state: { from: '/dashboard' } });
      return;
    }

    const apiUrl = import.meta.env.VITE_API_URL;
    if (!apiUrl) {
      alert(t.questions.alertApiError);
      return;
    }
    
    try {
      const session = await fetchAuthSession();
      const token = session.tokens?.idToken?.toString();
      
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
      
      if (!response.ok) throw new Error(t.questions.alertSessionError);
      let sessionData = await response.json();
      
      if (sessionData && typeof sessionData.body === 'string' && sessionData.statusCode) {
        try {
          sessionData = JSON.parse(sessionData.body);
        } catch (e) {
          console.error('Failed to parse nested body:', e);
        }
      }
      
      navigate(`/interview/${sessionData.sessionId}`, {
        state: { question }
      });
    } catch (err: any) {
      alert(err.message || t.questions.alertSessionError);
    }
  };

  const filteredQuestions = selectedCategory === 'all' 
    ? questions 
    : questions.filter(q => q.category.toLowerCase() === selectedCategory);

  return (
    <div className="space-y-6">
      <div 
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b pb-4"
        style={{ borderBottomColor: 'var(--border)' }}
      >
        <div>
          <h2 className="text-2xl font-extrabold" style={{ color: 'var(--text-primary)' }}>{t.questions.title}</h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{t.questions.desc}</p>
        </div>
        
        {/* Category tabs */}
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className="px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer"
              style={
                selectedCategory === cat.id
                  ? {
                      backgroundColor: 'var(--brand)',
                      borderColor: 'var(--brand-dark)',
                      color: '#ffffff',
                      boxShadow: '0 6px 12px rgba(59, 130, 246, 0.2)'
                    }
                  : {
                      backgroundColor: 'var(--input-bg)',
                      borderColor: 'var(--input-border)',
                      color: 'var(--text-secondary)'
                    }
              }
              onMouseEnter={(e) => {
                if (selectedCategory !== cat.id) {
                  e.currentTarget.style.borderColor = 'var(--border-hover)';
                  e.currentTarget.style.color = 'var(--text-primary)';
                }
              }}
              onMouseLeave={(e) => {
                if (selectedCategory !== cat.id) {
                  e.currentTarget.style.borderColor = 'var(--input-border)';
                  e.currentTarget.style.color = 'var(--text-secondary)';
                }
              }}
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
          <p className="text-sm text-gray-500">{t.questions.loading}</p>
        </div>
      ) : error && questions.length === 0 ? (
        <div className="text-center py-12 bg-red-950/20 border border-red-500/20 rounded-3xl p-6 text-red-200">
          {error}
          <button onClick={fetchQuestions} className="block mx-auto mt-4 px-4 py-2 bg-red-900/40 border border-red-500/40 rounded-xl text-xs font-semibold cursor-pointer">
            {t.questions.tryAgain}
          </button>
        </div>
      ) : filteredQuestions.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          {t.questions.noQuestions}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredQuestions.map((q) => (
            <div
              key={q.questionId}
              className="backdrop-blur-xl border rounded-3xl p-6 flex flex-col justify-between transition-all duration-300 group"
              style={{
                backgroundColor: 'rgba(13, 17, 23, 0.45)',
                borderColor: 'var(--border-card)',
                boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.3)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'rgba(59, 130, 246, 0.3)';
                e.currentTarget.style.boxShadow = '0 8px 32px 0 rgba(59, 130, 246, 0.08)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-card)';
                e.currentTarget.style.boxShadow = '0 8px 32px 0 rgba(0, 0, 0, 0.3)';
              }}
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
                  <span className="flex items-center gap-1 text-[10px]" style={{ color: 'var(--text-muted)' }}>
                    <Clock className="w-3.5 h-3.5" />
                    {q.suggestedDuration} {t.questions.seconds}
                  </span>
                </div>

                <h3 className="text-base sm:text-lg font-bold leading-snug group-hover:text-blue-400 transition-colors" style={{ color: 'var(--text-primary)' }}>
                  {q.title}
                </h3>
              </div>

              <div 
                className="mt-6 pt-4 border-t flex items-center justify-between"
                style={{ borderTopColor: 'var(--border)' }}
              >
                <span className="text-xs capitalize" style={{ color: 'var(--text-muted)' }}>
                  {t.questions.topic} <strong style={{ color: 'var(--text-secondary)' }}>{q.category}</strong>
                </span>
                <button
                  onClick={() => handleStartInterview(q)}
                  className="flex items-center gap-1.5 px-4 py-2 border text-xs font-semibold rounded-xl transition-all duration-300 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--input-bg)',
                    borderColor: 'var(--input-border)',
                    color: 'var(--text-secondary)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--brand)';
                    e.currentTarget.style.borderColor = 'var(--brand)';
                    e.currentTarget.style.color = '#ffffff';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--input-bg)';
                    e.currentTarget.style.borderColor = 'var(--input-border)';
                    e.currentTarget.style.color = 'var(--text-secondary)';
                  }}
                >
                  {t.questions.startPractice}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
