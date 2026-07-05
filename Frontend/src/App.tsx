import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';

// Import components/pages of Developer (Landing & Quiz)
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import AnimatedBackground from './components/ui/AnimatedBackground';
import LandingPage from './pages/LandingPage';
import QuizPage from './pages/QuizPage';
import { QuestionsPage } from './pages/QuestionsPage';

// Import components/pages of Main Branch (App dashboard & login)
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { InterviewRoom } from './pages/InterviewRoom';
import { ResultView } from './pages/ResultView';
import { QuizPractice } from './pages/QuizPractice';
import { Leaderboard } from './pages/Leaderboard';
import { StudyRoom } from './pages/StudyRoom';

// Protected Route Wrapper
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-950 text-gray-100 flex flex-col items-center justify-center">
        <div className="w-8 h-8 border-2 border-brand-600/30 border-t-brand-500 rounded-full animate-spin mb-3"></div>
        <p className="text-sm text-gray-500">Đang kiểm tra thông tin phiên đăng nhập...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

// Layout wrapper for Public/Landing pages
const LandingLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const isQuizPage = location.pathname.startsWith('/quiz/');

  return (
    <div className="min-h-screen relative" style={{ backgroundColor: 'var(--bg-base)' }}>
      <AnimatedBackground />
      <Navbar />
      <main className="relative z-10">{children}</main>
      {!isQuizPage && <Footer />}
    </div>
  );
};

function AppContent() {
  return (
    <Routes>
      {/* Landing page & Quiz page */}
      <Route path="/" element={<LandingLayout><LandingPage /></LandingLayout>} />
      <Route path="/quiz/:topicId" element={<LandingLayout><QuizPage /></LandingLayout>} />
      <Route path="/questions" element={<LandingLayout><QuestionsPage /></LandingLayout>} />

      {/* Login & App pages */}
      <Route path="/login" element={<Login />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <LandingLayout>
              <Dashboard />
            </LandingLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/interview/:sessionId"
        element={
          <ProtectedRoute>
            <InterviewRoom />
          </ProtectedRoute>
        }
      />
      <Route
        path="/results/:sessionId"
        element={
          <ProtectedRoute>
            <LandingLayout>
              <ResultView />
            </LandingLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/quiz"
        element={
          <ProtectedRoute>
            <LandingLayout>
              <QuizPractice />
            </LandingLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/leaderboard"
        element={
          <ProtectedRoute>
            <LandingLayout>
              <Leaderboard />
            </LandingLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/study/:topicId"
        element={
          <ProtectedRoute>
            <LandingLayout>
              <StudyRoom />
            </LandingLayout>
          </ProtectedRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <Router>
          <AppContent />
        </Router>
      </LanguageProvider>
    </AuthProvider>
  );
}

export default App;

