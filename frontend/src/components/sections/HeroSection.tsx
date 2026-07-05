import { useState, useEffect } from 'react'
import { ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import Button from '../ui/Button'
import Badge from '../ui/Badge'
import StatsBar from './StatsBar'
import { useLang } from '../../context/LanguageContext'

const rotatingGroups = [
  {
    words: [
      { text: 'Frontend', color: '#60a5fa' },
      { text: 'Backend', color: '#34d399' },
      { text: 'System Design', color: '#f472b6' },
    ],
  },
  {
    words: [
      { text: 'DevOps', color: '#fb923c' },
      { text: 'Cloud & AWS', color: '#38bdf8' },
      { text: 'AI Engineering', color: '#a78bfa' },
    ],
  },
  {
    words: [
      { text: 'React', color: '#61dafb' },
      { text: 'Node.js', color: '#68d391' },
      { text: 'TypeScript', color: '#3b82f6' },
      { text: 'Python', color: '#fbbf24' },
    ],
  },
  {
    words: [
      { text: 'Docker', color: '#2496ed' },
      { text: 'Kafka', color: '#e2e8f0' },
      { text: 'PostgreSQL', color: '#60a5fa' },
      { text: 'Redis', color: '#f87171' },
    ],
  },
]

export default function HeroSection() {
  const { t } = useLang()
  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % rotatingGroups.length)
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  const navigate = useNavigate()
  const handleViewQuestions = () => {
    navigate('/questions')
  }

  return (
    <section className="pt-16 pb-14 text-center max-w-3xl mx-auto px-6">
      {/* Badge */}
      <div
        className="inline-flex items-center gap-2 mb-5 rounded-full px-4 py-1.5"
        style={{
          backgroundColor: 'var(--input-bg)',
          border: '1px solid var(--input-border)',
        }}
      >
        <Badge variant="dot" />
        <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          {t.hero.badge}
        </span>
      </div>

      {/* Rotating Text Groups */}
      <div className="mb-10 md:mb-12 h-10 md:h-12 relative overflow-hidden">
        {rotatingGroups.map((group, index) => {
          if (index !== currentIndex) return null
          return (
            <span
              key={currentIndex}
              className="rotating-word text-sm sm:text-lg md:text-2xl font-bold tracking-tight gap-3 whitespace-nowrap"
            >
              {group.words.map((word, wi) => (
                <span key={wi} className="inline-flex items-center gap-3">
                  {wi > 0 && (
                    <span className="opacity-30" style={{ color: 'var(--text-muted)' }}>
                      ·
                    </span>
                  )}
                  <span style={{ color: word.color }}>{word.text}</span>
                </span>
              ))}
            </span>
          )
        })}
      </div>

      {/* Heading */}
      <h1 className="text-4xl md:text-5xl font-bold leading-tight tracking-tight mb-4">
        <span style={{ color: 'var(--text-primary)' }}>{t.hero.heading1}</span>
        <br />
        <span style={{ color: 'var(--brand)' }}>{t.hero.heading2}</span>
      </h1>

      {/* Subtitle */}
      <p
        className="max-w-md mx-auto text-sm md:text-base leading-relaxed mb-8"
        style={{ color: 'var(--text-secondary)' }}
      >
        {t.hero.subtitle}
      </p>

      {/* Divider */}
      <hr className="max-w-xs mx-auto mb-8" style={{ borderColor: 'var(--border-card)' }} />

      {/* Stats */}
      <StatsBar />

      {/* Divider */}
      <hr className="max-w-xs mx-auto mb-8 mt-8" style={{ borderColor: 'var(--border-card)' }} />

      {/* CTA Buttons */}
      <div className="flex justify-center items-center gap-4 flex-wrap">
        <Button
          variant="primary"
          size="md"
          className="group"
          onClick={handleViewQuestions}
          icon={
            <ArrowRight
              size={16}
              className="group-hover:translate-x-1 transition-transform"
            />
          }
        >
          {t.hero.cta1}
        </Button>
        <Button variant="outline" size="md">
          {t.hero.cta2}
        </Button>
      </div>
    </section>
  )
}
