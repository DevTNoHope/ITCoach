import { cn } from '../../lib/utils'
import type { Category } from '../../types/topic'
import { useLang } from '../../context/LanguageContext'
import {
  Globe,
  Monitor,
  Server,
  Smartphone,
  Cpu,
  Database,
  MessageSquare,
  Cloud,
  Brain,
  Award,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

interface FilterTabsProps {
  active: Category
  onChange: (cat: Category) => void
}

const tabKeys: Category[] = [
  'all', 'frontend', 'backend', 'mobile', 'architecture',
  'database', 'messaging', 'devops', 'ai', 'skills',
]

const TAB_ICONS: Record<Category, LucideIcon> = {
  all: Globe,
  frontend: Monitor,
  backend: Server,
  mobile: Smartphone,
  architecture: Cpu,
  database: Database,
  messaging: MessageSquare,
  devops: Cloud,
  ai: Brain,
  skills: Award,
}

export default function FilterTabs({ active, onChange }: FilterTabsProps) {
  const { t } = useLang()

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden">
      {tabKeys.map((key) => {
        const IconComponent = TAB_ICONS[key]
        const isSel = active === key

        return (
          <button
            key={key}
            onClick={(e) => {
              onChange(key)
              e.currentTarget.scrollIntoView({
                behavior: 'smooth',
                block: 'nearest',
                inline: 'center',
              })
            }}
            className={cn(
              'flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-all cursor-pointer flex items-center gap-1.5',
              isSel ? '' : 'bg-transparent'
            )}
            style={
              isSel
                ? { backgroundColor: 'var(--tab-active-bg)', color: 'var(--tab-active-text)' }
                : { border: '1px solid var(--tab-border)', color: 'var(--text-secondary)' }
            }
          >
            {IconComponent && (
              <IconComponent
                size={14}
                className={cn(isSel ? 'opacity-100' : 'opacity-60')}
              />
            )}
            <span>{t.topics.filters[key] ?? key}</span>
          </button>
        )
      })}
    </div>
  )
}
