import TechIcon from '../ui/TechIcon'
import type { Topic } from '../../types/topic'
import { useLang } from '../../context/LanguageContext'

interface TopicCardProps {
  topic: Topic
  onClick?: () => void
}

export default function TopicCard({ topic, onClick }: TopicCardProps) {
  const { t } = useLang()
  const displayName = t.topicNames[topic.id] ?? topic.name

  return (
    <button
      onClick={onClick}
      className="group flex items-center gap-2.5 px-4 py-2.5 rounded-lg border transition-all duration-200 cursor-pointer text-left select-none text-sm font-medium"
      style={{
        backgroundColor: 'rgba(255, 255, 255, 0.02)',
        borderColor: 'rgba(255, 255, 255, 0.06)',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)'
        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.06)'
        e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.02)'
      }}
    >
      <TechIcon id={topic.id} size={20} />
      <span className="font-semibold text-sm transition-colors duration-200 group-hover:text-[var(--brand)]" style={{ color: 'var(--text-primary)' }}>
        {displayName}
      </span>
      <span className="text-xs font-normal" style={{ color: 'var(--text-muted)' }}>
        ({topic.count})
      </span>
      {topic.isNew && (
        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[var(--brand)] text-white scale-90">
          NEW
        </span>
      )}
    </button>
  )
}
