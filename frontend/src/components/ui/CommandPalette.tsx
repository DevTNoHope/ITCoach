import { useState, useEffect, useRef, useMemo } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { Search, BookOpen, User, CreditCard, RefreshCw, Info, Shield } from 'lucide-react'
import { useLang } from '../../context/LanguageContext'
import topics from '../../data/topics'
import TechIcon from './TechIcon'
import { cn } from '../../lib/utils'

interface CommandPaletteProps {
  isOpen: boolean
  setIsOpen: (open: boolean) => void
}

interface Group {
  id: string
  titleVi: string
  titleEn: string
  topicIds: string[]
}

const PALETTE_GROUPS: Group[] = [
  {
    id: 'frontend',
    titleVi: 'FRONTEND',
    titleEn: 'FRONTEND',
    topicIds: ['html', 'css', 'javascript', 'typescript', 'react', 'nextjs', 'vuejs', 'angular', 'state-management', 'micro-frontend']
  },
  {
    id: 'backend',
    titleVi: 'BACKEND',
    titleEn: 'BACKEND',
    topicIds: ['nodejs', 'nestjs', 'python', 'fastapi', 'django', 'golang', 'java', 'php', 'laravel', 'csharp', 'ruby', 'rails']
  },
  {
    id: 'system-lang',
    titleVi: 'NGÔN NGỮ HỆ THỐNG',
    titleEn: 'SYSTEM LANGUAGES',
    topicIds: ['cpp']
  },
  {
    id: 'mobile',
    titleVi: 'MOBILE',
    titleEn: 'MOBILE',
    topicIds: ['flutter', 'android', 'react-native']
  },
  {
    id: 'architecture',
    titleVi: 'KIẾN TRÚC',
    titleEn: 'ARCHITECTURE',
    topicIds: ['system-design', 'design-patterns']
  },
  {
    id: 'algorithms',
    titleVi: 'THUẬT TOÁN',
    titleEn: 'ALGORITHMS',
    topicIds: ['dsa']
  },
  {
    id: 'database',
    titleVi: 'DATABASE',
    titleEn: 'DATABASE',
    topicIds: ['database', 'postgresql', 'mongodb']
  },
  {
    id: 'messaging',
    titleVi: 'MESSAGING',
    titleEn: 'MESSAGING',
    topicIds: ['kafka', 'redis', 'rabbitmq']
  },
  {
    id: 'infrastructure',
    titleVi: 'HẠ TẦNG',
    titleEn: 'INFRASTRUCTURE',
    topicIds: ['aws-cloud', 'docker-k8s', 'cicd', 'git', 'build-tools', 'network', 'os']
  },
  {
    id: 'ai',
    titleVi: 'AI & MACHINE LEARNING',
    titleEn: 'AI & MACHINE LEARNING',
    topicIds: ['ai-engineering']
  },
  {
    id: 'skills',
    titleVi: 'KỸ NĂNG',
    titleEn: 'SKILLS',
    topicIds: ['testing', 'performance', 'seo', 'security', 'career']
  }
]

interface PaletteItem {
  id: string
  type: 'link' | 'topic'
  name: string
  groupId: string
  groupTitle: string
  icon?: React.ReactNode
  topicId?: string
}

export default function CommandPalette({ isOpen, setIsOpen }: CommandPaletteProps) {
  const navigate = useNavigate()
  const { lang, t } = useLang()
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)

  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const activeItemRef = useRef<HTMLDivElement>(null)

  // Disable body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setQuery('')
      setActiveIndex(0)
      setTimeout(() => {
        inputRef.current?.focus()
      }, 50)
    }
  }, [isOpen])

  // Map quick links
  const quickLinks = useMemo(() => [
    { id: 'all-questions', name: lang === 'vi' ? 'Tất cả câu hỏi' : 'All questions', icon: <BookOpen size={16} /> },
    { id: 'account', name: lang === 'vi' ? 'Tài khoản' : 'Account', icon: <User size={16} /> },
    { id: 'pricing', name: lang === 'vi' ? 'Bảng giá' : 'Pricing', icon: <CreditCard size={16} /> },
    { id: 'updates', name: lang === 'vi' ? 'Cập nhật' : 'Updates', icon: <RefreshCw size={16} /> },
    { id: 'about', name: lang === 'vi' ? 'Giới thiệu' : 'About', icon: <Info size={16} /> },
    { id: 'terms', name: lang === 'vi' ? 'Điều khoản sử dụng' : 'Terms of Use', icon: <Shield size={16} /> },
  ], [lang])

  // Flatten all items for filtering and keyboard navigation
  const allFlatItems = useMemo(() => {
    const list: PaletteItem[] = []

    // 1. Add quick links
    quickLinks.forEach(link => {
      list.push({
        id: `link-${link.id}`,
        type: 'link',
        name: link.name,
        groupId: 'quick-links',
        groupTitle: lang === 'vi' ? 'ĐI NHANH TỚI' : 'QUICK LINKS',
        icon: link.icon,
      })
    })

    // 2. Add topics grouped
    PALETTE_GROUPS.forEach(group => {
      group.topicIds.forEach(topicId => {
        const topicObj = topics.find(t => t.id === topicId)
        if (topicObj) {
          const name = t.topicNames[topicId] || topicObj.name
          list.push({
            id: `topic-${topicId}`,
            type: 'topic',
            name,
            groupId: group.id,
            groupTitle: lang === 'vi' ? group.titleVi : group.titleEn,
            topicId,
          })
        }
      })
    })

    return list
  }, [quickLinks, lang, t.topicNames])

  // Filtered items
  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return allFlatItems

    return allFlatItems.filter(item => 
      item.name.toLowerCase().includes(q) ||
      item.groupTitle.toLowerCase().includes(q)
    )
  }, [query, allFlatItems])

  // Auto scroll active item into view
  useEffect(() => {
    if (activeItemRef.current) {
      activeItemRef.current.scrollIntoView({
        block: 'nearest',
        behavior: 'auto'
      })
    }
  }, [activeIndex])

  // Reset active index when filter changes
  useEffect(() => {
    setActiveIndex(0)
  }, [query])

  // Handle select action
  const handleSelect = (item: PaletteItem) => {
    if (item.type === 'topic') {
      navigate(`/quiz/${item.topicId}`)
      setIsOpen(false)
    } else {
      if (item.id === 'link-all-questions') {
        navigate('/')
        setTimeout(() => {
          document.getElementById('topics-section')?.scrollIntoView({ behavior: 'smooth' })
        }, 100)
      } else {
        alert(lang === 'vi' ? `${item.name} - Tính năng đang được phát triển!` : `${item.name} - Feature under development!`)
      }
      setIsOpen(false)
    }
  }

  // Handle keyboard keys
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex(prev => (filteredItems.length === 0 ? 0 : (prev + 1) % filteredItems.length))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex(prev => (filteredItems.length === 0 ? 0 : (prev - 1 + filteredItems.length) % filteredItems.length))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (filteredItems[activeIndex]) {
        handleSelect(filteredItems[activeIndex])
      }
    }
  }

  if (!isOpen) return null

  let lastGroupId = ''

  return createPortal(
    <div 
      className="fixed inset-0 z-[999] flex justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={() => setIsOpen(false)}
    >
      <div 
        className="relative w-full max-w-2xl bg-[#121214] border border-zinc-800 rounded-xl shadow-2xl flex flex-col h-[75vh] mt-[10vh]"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search header */}
        <div className="flex items-center gap-3 px-4 border-b border-zinc-800">
          <Search size={18} className="text-zinc-500 flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder={lang === 'vi' ? 'Tìm câu hỏi, danh mục...' : 'Search questions, categories...'}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-transparent border-0 outline-none text-white placeholder-zinc-500 py-4 text-sm"
          />
          <kbd className="text-[10px] text-zinc-400 bg-zinc-800 px-1.5 py-0.5 rounded border border-zinc-700 select-none">
            esc
          </kbd>
        </div>

        {/* Results Body */}
        <div 
          ref={listRef}
          className="flex-1 overflow-y-auto p-2 scrollbar-thin scrollbar-thumb-zinc-800"
        >
          {filteredItems.length === 0 ? (
            <div className="text-center py-12 text-sm text-zinc-500">
              {lang === 'vi' ? 'Không tìm thấy kết quả nào' : 'No results found'}
            </div>
          ) : (
            filteredItems.map((item, index) => {
              const showHeader = item.groupId !== lastGroupId
              lastGroupId = item.groupId
              const isActive = index === activeIndex

              return (
                <div key={item.id}>
                  {showHeader && (
                    <div className="text-[10px] font-bold text-zinc-500 px-3 py-2 mt-3 tracking-wider select-none">
                      {item.groupTitle}
                    </div>
                  )}
                  <div
                    ref={isActive ? activeItemRef : null}
                    onClick={() => handleSelect(item)}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all cursor-pointer",
                      isActive 
                        ? "bg-blue-600 text-white" 
                        : "text-zinc-300 hover:bg-zinc-800/40 hover:text-white"
                    )}
                  >
                    {item.type === 'link' ? (
                      <span className={cn("flex-shrink-0", isActive ? "text-white" : "text-zinc-400")}>
                        {item.icon}
                      </span>
                    ) : (
                      <TechIcon id={item.topicId!} size={16} />
                    )}
                    <span className="font-medium flex-1">{item.name}</span>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="flex items-center justify-between px-4 py-3 text-[10px] text-zinc-400 bg-[#0c0c0e] rounded-b-xl border-t border-zinc-800 select-none">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <kbd className="bg-zinc-800 px-1 py-0.5 rounded border border-zinc-700 font-sans">↑</kbd>
              <kbd className="bg-zinc-800 px-1 py-0.5 rounded border border-zinc-700 font-sans">↓</kbd>
              {lang === 'vi' ? 'di chuyển' : 'navigate'}
            </span>
            <span className="flex items-center gap-1">
              <kbd className="bg-zinc-800 px-1.5 py-0.5 rounded border border-zinc-700 font-sans">↵</kbd>
              {lang === 'vi' ? 'mở' : 'open'}
            </span>
          </div>
          <span className="flex items-center gap-1">
            <kbd className="bg-zinc-800 px-1.5 py-0.5 rounded border border-zinc-700 font-sans">esc</kbd>
            {lang === 'vi' ? 'đóng' : 'close'}
          </span>
        </div>
      </div>
    </div>,
    document.body
  )
}
