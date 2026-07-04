import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { LanguageProvider } from './context/LanguageContext'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import AnimatedBackground from './components/ui/AnimatedBackground'
import LandingPage from './pages/LandingPage'
import QuizPage from './pages/QuizPage'

function AppContent() {
  const location = useLocation()
  const isQuizPage = location.pathname.startsWith('/quiz/')

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-base)' }}>
      <AnimatedBackground />
      <Navbar />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/quiz/:topicId" element={<QuizPage />} />
      </Routes>
      {!isQuizPage && <Footer />}
    </div>
  )
}

export default function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </LanguageProvider>
  )
}
