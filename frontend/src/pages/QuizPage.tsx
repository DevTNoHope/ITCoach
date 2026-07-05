import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, ChevronRight, RotateCcw, CheckCircle2, XCircle, MessageSquareText, Trophy } from 'lucide-react'
import type { Question, BilingualText } from '../types/question'
import { getQuestionsForQuiz } from '../data/questions'
import topicsData from '../data/topics'
import TechIcon from '../components/ui/TechIcon'
import { useLang } from '../context/LanguageContext'

type AnswerState = {
  selected: number[]
  essayText: string
  submitted: boolean
  essayScore?: number
}

const TYPE_LABELS: Record<string, { vi: string; en: string; icon: string }> = {
  mcq: { vi: 'Trắc nghiệm', en: 'Multiple Choice', icon: '🔘' },
  'true-false': { vi: 'Đúng / Sai', en: 'True / False', icon: '✅' },
  'multi-select': { vi: 'Chọn nhiều đáp án', en: 'Multi Select', icon: '☑️' },
  essay: { vi: 'Tự luận', en: 'Essay', icon: '✍️' },
}

function evaluateEssay(text: string, question: Question, lang: 'vi' | 'en'): number {
  if (!question.keywords || question.keywords.length === 0) return -1
  if (!text.trim()) return 0
  const lower = text.toLowerCase()
  const matched = question.keywords.filter((kw) => lower.includes(kw[lang].toLowerCase()))
  return Math.round((matched.length / question.keywords.length) * 100)
}

function getEssayMatchedKeywords(text: string, question: Question, lang: 'vi' | 'en'): { keyword: string; matched: boolean }[] {
  if (!question.keywords) return []
  const lower = text.toLowerCase()
  return question.keywords.map((kw) => ({
    keyword: kw[lang],
    matched: lower.includes(kw[lang].toLowerCase()),
  }))
}

function renderHighlightedExplanation(text: string, keywords: BilingualText[] | undefined, lang: 'vi' | 'en') {
  if (!keywords || keywords.length === 0) return <span>{text}</span>

  const sortedKws = [...keywords]
    .map((k) => k[lang])
    .filter(Boolean)
    .sort((a, b) => b.length - a.length)

  if (sortedKws.length === 0) return <span>{text}</span>

  const escapedKws = sortedKws.map((k) => k.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'))
  const pattern = new RegExp(`(${escapedKws.join('|')})`, 'gi')
  const parts = text.split(pattern)

  return (
    <span>
      {parts.map((part, i) => {
        const isKeyword = sortedKws.some(
          (kw) => kw.toLowerCase() === part.toLowerCase()
        )
        return isKeyword ? (
          <strong key={i} className="font-bold underline decoration-brand/30 px-0.5 rounded" style={{ color: 'var(--brand)' }}>
            {part}
          </strong>
        ) : (
          part
        )
      })}
    </span>
  )
}

export default function QuizPage() {
  const { topicId } = useParams<{ topicId: string }>()
  const navigate = useNavigate()
  const { lang, t } = useLang()

  const topic = topicsData.find((tp) => tp.id === topicId)
  const displayName = topic ? (t.topicNames[topic.id] ?? topic.name) : topicId

  const [questions, setQuestions] = useState<Question[]>([])
  const [currentIdx, setCurrentIdx] = useState(0)
  const [answers, setAnswers] = useState<AnswerState[]>([])
  const [showResult, setShowResult] = useState(false)

  useEffect(() => {
    if (!topicId) return
    const qs = getQuestionsForQuiz(topicId, 5)
    setQuestions(qs)
    setAnswers(qs.map(() => ({ selected: [], essayText: '', submitted: false })))
    setCurrentIdx(0)
    setShowResult(false)
    window.scrollTo(0, 0)
  }, [topicId])

  const q = questions[currentIdx]
  const answer = answers[currentIdx]

  const toggleOption = useCallback(
    (idx: number) => {
      if (!answer || answer.submitted) return
      setAnswers((prev) => {
        const next = [...prev]
        const curr = next[currentIdx]
        if (q.type === 'mcq' || q.type === 'true-false') {
          next[currentIdx] = { ...curr, selected: [idx] }
        } else {
          const has = curr.selected.includes(idx)
          next[currentIdx] = {
            ...curr,
            selected: has ? curr.selected.filter((i) => i !== idx) : [...curr.selected, idx],
          }
        }
        return next
      })
    },
    [answer, currentIdx, q]
  )

  const submitAnswer = useCallback(() => {
    setAnswers((prev) => {
      const next = [...prev]
      const curr = next[currentIdx]
      if (q.type === 'essay') {
        const score = evaluateEssay(curr.essayText, q, lang)
        next[currentIdx] = { ...curr, submitted: true, essayScore: score }
      } else {
        next[currentIdx] = { ...curr, submitted: true }
      }
      return next
    })
  }, [currentIdx, q, lang])

  const isCorrect = (a: AnswerState, question: Question): boolean => {
    if (question.type === 'essay') return (a.essayScore ?? 0) >= 50
    if (a.selected.length !== question.correctAnswers.length) return false
    return question.correctAnswers.every((c) => a.selected.includes(c))
  }

  const score = answers.filter(
    (a, i) => a.submitted && questions[i] && isCorrect(a, questions[i])
  ).length
  const totalAnswerable = questions.length
  const essayCount = questions.filter((q) => q.type === 'essay').length

  if (!topicId || questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-2 border-t-transparent rounded-full mx-auto mb-4" style={{ borderColor: 'var(--brand)', borderTopColor: 'transparent' }} />
          <p style={{ color: 'var(--text-muted)' }}>{lang === 'vi' ? 'Đang tải câu hỏi...' : 'Loading questions...'}</p>
        </div>
      </div>
    )
  }

  const typeLabel = TYPE_LABELS[q?.type ?? 'mcq']

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="max-w-3xl mx-auto px-4">
        {/* ── Back button + Topic Header ── */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-sm mb-4 cursor-pointer transition-colors"
            style={{ color: 'var(--text-muted)' }}
          >
            <ArrowLeft size={16} />
            {lang === 'vi' ? 'Quay lại' : 'Back'}
          </button>
          <div className="flex items-center gap-4">
            {topic && <TechIcon id={topic.id} size={40} />}
            <div>
              <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {displayName}
              </h1>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                {lang === 'vi'
                  ? `${questions.length} câu hỏi · Ngẫu nhiên`
                  : `${questions.length} questions · Randomized`}
              </p>
            </div>
          </div>
        </div>

        {showResult ? (
          /* ── Result Screen ── */
          <div
            className="rounded-2xl p-10 text-center animate-in"
            style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}
          >
            <Trophy size={56} style={{ color: '#fbbf24', margin: '0 auto 16px' }} />
            <h2 className="text-2xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
              {lang === 'vi' ? 'Kết quả' : 'Results'}
            </h2>
            <div
              className="text-6xl font-bold my-8"
              style={{ color: 'var(--brand)', fontFamily: "'Space Grotesk', sans-serif" }}
            >
              {score}/{totalAnswerable}
            </div>
            {essayCount > 0 && (
              <p className="text-sm mb-2" style={{ color: 'var(--text-muted)' }}>
                {lang === 'vi'
                  ? `+ ${essayCount} câu tự luận đã đánh giá theo từ khóa`
                  : `+ ${essayCount} essay question(s) evaluated by keywords`}
              </p>
            )}
            <p className="text-sm mb-8" style={{ color: 'var(--text-secondary)' }}>
              {score === totalAnswerable
                ? lang === 'vi' ? '🎉 Xuất sắc! Bạn trả lời đúng tất cả!' : '🎉 Perfect score!'
                : score >= totalAnswerable * 0.6
                ? lang === 'vi' ? '👍 Tốt lắm! Tiếp tục ôn luyện nhé!' : '👍 Good job! Keep practicing!'
                : lang === 'vi' ? '💪 Cần ôn luyện thêm. Đừng bỏ cuộc!' : '💪 Keep studying!'}
            </p>
            <div className="flex justify-center gap-3">
              <button
                onClick={() => {
                  const qs = getQuestionsForQuiz(topicId!, 5)
                  setQuestions(qs)
                  setAnswers(qs.map(() => ({ selected: [], essayText: '', submitted: false })))
                  setCurrentIdx(0)
                  setShowResult(false)
                }}
                className="flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-medium cursor-pointer"
                style={{ backgroundColor: 'var(--brand)', color: '#fff' }}
              >
                <RotateCcw size={14} />
                {lang === 'vi' ? 'Làm lại' : 'Try again'}
              </button>
              <button
                onClick={() => navigate('/')}
                className="px-6 py-3 rounded-lg text-sm font-medium cursor-pointer"
                style={{ backgroundColor: 'var(--input-bg)', color: 'var(--text-secondary)', border: '1px solid var(--input-border)' }}
              >
                {lang === 'vi' ? 'Về trang chủ' : 'Home'}
              </button>
            </div>
          </div>
        ) : q && answer ? (
          <div
            className="rounded-2xl overflow-hidden animate-in"
            style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}
          >
            {/* Progress */}
            <div className="px-6 pt-5">
              <div className="flex justify-between items-center mb-3">
                <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                  {lang === 'vi' ? 'Câu' : 'Q'} {currentIdx + 1}/{questions.length}
                </span>
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {lang === 'vi' ? `Điểm: ${score}/${totalAnswerable}` : `Score: ${score}/${totalAnswerable}`}
                </span>
              </div>
              <div className="flex gap-1.5">
                {questions.map((_, i) => (
                  <div
                    key={i}
                    className="h-1.5 flex-1 rounded-full transition-all duration-300"
                    style={{
                      backgroundColor:
                        i < currentIdx
                          ? answers[i]?.submitted && isCorrect(answers[i], questions[i])
                            ? '#22c55e'
                            : answers[i]?.submitted
                            ? '#ef4444'
                            : 'var(--brand)'
                          : i === currentIdx
                          ? 'var(--brand)'
                          : 'var(--input-border)',
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Type Badge */}
            <div className="px-6 pt-5">
              <span
                className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full"
                style={{ backgroundColor: 'var(--input-bg)', color: 'var(--brand)', border: '1px solid var(--input-border)' }}
              >
                {typeLabel.icon} {lang === 'vi' ? typeLabel.vi : typeLabel.en}
              </span>
            </div>

            {/* Question */}
            <div className="px-6 pt-4 pb-5">
              <p className="text-lg font-semibold leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                {q.question[lang]}
              </p>
              {q.type === 'multi-select' && (
                <span className="text-xs mt-1 block" style={{ color: 'var(--text-muted)' }}>
                  {lang === 'vi' ? '(Chọn tất cả đáp án đúng)' : '(Select all correct answers)'}
                </span>
              )}
            </div>

            {/* Options / Essay */}
            <div className="px-6 pb-5 space-y-3">
              {q.type === 'essay' ? (
                <div>
                  <textarea
                    rows={5}
                    value={answer.essayText}
                    onChange={(e) =>
                      setAnswers((prev) => {
                        const next = [...prev]
                        next[currentIdx] = { ...next[currentIdx], essayText: e.target.value }
                        return next
                      })
                    }
                    disabled={answer.submitted}
                    placeholder={lang === 'vi' ? 'Nhập câu trả lời của bạn...' : 'Type your answer...'}
                    className="w-full rounded-xl px-4 py-3 text-sm resize-none outline-none placeholder:opacity-40"
                    style={{ backgroundColor: 'var(--input-bg)', border: '1px solid var(--input-border)', color: 'var(--text-primary)' }}
                  />

                  {answer.submitted && (
                    <div className="mt-4 space-y-3">
                      {/* Score bar */}
                      {answer.essayScore !== undefined && answer.essayScore >= 0 && (
                        <div
                          className="p-4 rounded-xl"
                          style={{
                            backgroundColor: answer.essayScore >= 50 ? 'rgba(34,197,94,0.08)' : 'rgba(239,68,68,0.08)',
                            border: `1px solid ${answer.essayScore >= 50 ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)'}`,
                          }}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium" style={{ color: answer.essayScore >= 50 ? '#22c55e' : '#ef4444' }}>
                              {answer.essayScore >= 80
                                ? lang === 'vi' ? '🎉 Xuất sắc!' : '🎉 Excellent!'
                                : answer.essayScore >= 50
                                ? lang === 'vi' ? '👍 Khá tốt!' : '👍 Pretty good!'
                                : answer.essayScore > 0
                                ? lang === 'vi' ? '⚠️ Cần bổ sung thêm' : '⚠️ Needs more detail'
                                : lang === 'vi' ? '❌ Chưa đúng' : '❌ Incorrect'}
                            </span>
                            <span
                              className="text-2xl font-bold"
                              style={{ color: answer.essayScore >= 50 ? '#22c55e' : '#ef4444', fontFamily: "'Space Grotesk', sans-serif" }}
                            >
                              {answer.essayScore}%
                            </span>
                          </div>
                          <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--input-border)' }}>
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{
                                width: `${answer.essayScore}%`,
                                backgroundColor: answer.essayScore >= 50 ? '#22c55e' : '#ef4444',
                              }}
                            />
                          </div>
                        </div>
                      )}

                      {/* Keywords */}
                      {q.keywords && q.keywords.length > 0 && (
                        <div className="p-4 rounded-xl" style={{ backgroundColor: 'var(--input-bg)', border: '1px solid var(--input-border)' }}>
                          <p className="text-xs font-medium mb-2" style={{ color: 'var(--text-muted)' }}>
                            {lang === 'vi' ? 'Từ khóa đánh giá:' : 'Evaluation keywords:'}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {getEssayMatchedKeywords(answer.essayText, q, lang).map((kw, i) => (
                              <span
                                key={i}
                                className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-medium"
                                style={{
                                  backgroundColor: kw.matched ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.1)',
                                  color: kw.matched ? '#22c55e' : '#ef4444',
                                  border: `1px solid ${kw.matched ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.2)'}`,
                                }}
                              >
                                {kw.matched ? '✓' : '✗'} {kw.keyword}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Reference */}
                      <div
                        className="p-4 rounded-xl text-sm flex items-start gap-2"
                        style={{ backgroundColor: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.2)' }}
                      >
                        <MessageSquareText size={16} style={{ color: 'var(--brand)', flexShrink: 0, marginTop: 2 }} />
                        <div>
                          <span className="font-medium text-xs block mb-1" style={{ color: 'var(--brand)' }}>
                            {lang === 'vi' ? 'Gợi ý đáp án:' : 'Reference answer:'}
                          </span>
                          <span style={{ color: 'var(--text-secondary)' }}>{renderHighlightedExplanation(q.explanation[lang], q.keywords, lang)}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                q.options?.map((opt, i) => {
                  const isSelected = answer.selected.includes(i)
                  const isAns = q.correctAnswers.includes(i)
                  const done = answer.submitted

                  let borderColor = 'var(--input-border)'
                  let bgColor = 'var(--input-bg)'
                  if (isSelected && !done) { borderColor = 'var(--brand)'; bgColor = 'rgba(59,130,246,0.1)' }
                  if (done && isAns) { borderColor = '#22c55e'; bgColor = 'rgba(34,197,94,0.1)' }
                  if (done && isSelected && !isAns) { borderColor = '#ef4444'; bgColor = 'rgba(239,68,68,0.1)' }

                  return (
                    <button
                      key={i}
                      onClick={() => toggleOption(i)}
                      disabled={done}
                      className="w-full text-left px-4 py-3.5 rounded-xl text-sm transition-all duration-150 flex items-center gap-3 cursor-pointer disabled:cursor-default"
                      style={{ backgroundColor: bgColor, border: `1px solid ${borderColor}`, color: 'var(--text-primary)' }}
                    >
                      <span
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0"
                        style={{
                          backgroundColor: isSelected ? 'var(--brand)' : 'var(--badge-bg)',
                          color: isSelected ? '#fff' : 'var(--text-muted)',
                          border: isSelected ? 'none' : '1px solid var(--input-border)',
                        }}
                      >
                        {String.fromCharCode(65 + i)}
                      </span>
                      <span className="flex-1">{opt[lang]}</span>
                      {done && isAns && <CheckCircle2 size={18} style={{ color: '#22c55e' }} />}
                      {done && isSelected && !isAns && <XCircle size={18} style={{ color: '#ef4444' }} />}
                    </button>
                  )
                })
              )}
            </div>

            {/* Explanation for non-essay */}
            {answer.submitted && q.type !== 'essay' && (
              <div className="px-6 pb-5">
                <div
                  className="p-4 rounded-xl text-sm flex items-start gap-2"
                  style={{
                    backgroundColor: isCorrect(answer, q) ? 'rgba(34,197,94,0.08)' : 'rgba(239,68,68,0.08)',
                    border: `1px solid ${isCorrect(answer, q) ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)'}`,
                  }}
                >
                  {isCorrect(answer, q) ? (
                    <CheckCircle2 size={16} style={{ color: '#22c55e', flexShrink: 0, marginTop: 2 }} />
                  ) : (
                    <XCircle size={16} style={{ color: '#ef4444', flexShrink: 0, marginTop: 2 }} />
                  )}
                  <span style={{ color: 'var(--text-secondary)' }}>{renderHighlightedExplanation(q.explanation[lang], q.keywords, lang)}</span>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="px-6 py-4 flex items-center justify-end" style={{ borderTop: '1px solid var(--border)' }}>
              {!answer.submitted ? (
                <button
                  onClick={submitAnswer}
                  disabled={q.type !== 'essay' && answer.selected.length === 0}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  style={{ backgroundColor: 'var(--brand)', color: '#fff' }}
                >
                  {lang === 'vi' ? 'Kiểm tra' : 'Check'}
                </button>
              ) : (
                <button
                  onClick={() => {
                    if (currentIdx < questions.length - 1) {
                      setCurrentIdx((i) => i + 1)
                      window.scrollTo({ top: 0, behavior: 'smooth' })
                    } else {
                      setShowResult(true)
                      window.scrollTo({ top: 0, behavior: 'smooth' })
                    }
                  }}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium cursor-pointer"
                  style={{ backgroundColor: 'var(--brand)', color: '#fff' }}
                >
                  {currentIdx < questions.length - 1
                    ? lang === 'vi' ? 'Câu tiếp' : 'Next'
                    : lang === 'vi' ? 'Xem kết quả' : 'See results'}
                  <ChevronRight size={14} />
                </button>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}
