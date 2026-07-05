import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import type { Category, Topic } from '../../types/topic'
import topicsData from '../../data/topics'
import FilterTabs from './FilterTabs'
import TopicGrid from './TopicGrid'
import { useLang } from '../../context/LanguageContext'

export default function TopicSection() {
  const [activeCategory, setActiveCategory] = useState<Category>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [topics, setTopics] = useState<Topic[]>(topicsData)
  const navigate = useNavigate()
  const { t } = useLang()

  useEffect(() => {
    const fetchQuestionsCount = async () => {
      const apiUrl = import.meta.env.VITE_API_URL
      if (!apiUrl) return

      try {
        const response = await fetch(`${apiUrl}/questions`)
        if (response.ok) {
          let questions = await response.json()
          // Support non-proxy integration response
          if (questions && typeof questions.body === 'string' && questions.statusCode) {
            questions = JSON.parse(questions.body)
          }

          if (Array.isArray(questions)) {
            const counts: Record<string, number> = {}
            
            // Initialize count to 0 for all topics
            topicsData.forEach((topic) => {
              counts[topic.id] = 0
            })

            const mapBackendTopicToFrontendTopicId = (backendTopicId: string): string[] => {
              const tid = (backendTopicId || '').toLowerCase()
              
              if (tid.includes('react')) return ['react']
              if (tid.includes('javascript')) return ['javascript']
              if (tid.includes('html-css')) return ['html', 'css']
              if (tid.includes('oop-design')) return ['design-patterns']
              if (tid.includes('api-rest')) return ['nodejs', 'nestjs']
              if (tid.includes('database')) return ['database', 'postgresql']
              if (tid.includes('cicd')) return ['cicd', 'git']
              if (tid.includes('iac')) return ['aws-cloud', 'docker-k8s']
              
              return []
            }

            questions.forEach((q: any) => {
              let fTopicIds: string[] = []
              if (q.topicId) {
                fTopicIds = mapBackendTopicToFrontendTopicId(q.topicId)
              } else if (q.category) {
                const cat = q.category.toLowerCase()
                if (cat === 'frontend') fTopicIds = ['javascript']
                else if (cat === 'backend') fTopicIds = ['nodejs']
                else if (cat === 'devops' || cat === 'architecture') fTopicIds = ['docker-k8s']
              }

              fTopicIds.forEach((id) => {
                if (counts[id] !== undefined) {
                  counts[id] += 1
                }
              })
            })

            const updatedTopics = topicsData.map((topic) => ({
              ...topic,
              count: counts[topic.id] !== undefined ? counts[topic.id] : 0,
            }))

            setTopics(updatedTopics)
          }
        }
      } catch (err) {
        console.warn('Error fetching questions count for topics:', err)
      }
    }

    fetchQuestionsCount()
  }, [])

  const filteredTopics = topics.filter((topic) => {
    const matchesCategory =
      activeCategory === 'all' || topic.category === activeCategory
    const matchesSearch =
      searchQuery.trim() === '' ||
      topic.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      topic.id.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch
  })

  const displayedTopics = filteredTopics

  return (
    <section id="topics-section" className="max-w-7xl mx-auto px-6 py-20">
      {/* Header */}
      <div className="mb-10 text-left">
        <span
          className="text-xs font-semibold tracking-widest uppercase mb-3 block"
          style={{ color: 'var(--brand)' }}
        >
          {t.topics.sectionLabel}
        </span>
        <h2
          className="text-2xl font-bold mb-2"
          style={{ color: 'var(--text-primary)' }}
        >
          {t.topics.heading}
        </h2>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          {t.topics.subtitle}
        </p>
      </div>

      {/* Filter Tabs + Search */}
      <div
        className="mb-6 pb-4 flex flex-col md:flex-row items-center justify-between gap-4"
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        <div className="w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
          <FilterTabs
            active={activeCategory}
            onChange={(cat) => {
              setActiveCategory(cat)
            }}
          />
        </div>
        <div
          className="flex items-center gap-2 rounded-full px-4 py-2 w-full md:w-48"
          style={{
            backgroundColor: 'var(--input-bg)',
            border: '1px solid var(--input-border)',
          }}
        >
          <Search size={14} style={{ color: 'var(--text-muted)' }} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.topics.searchPlaceholder}
            className="bg-transparent outline-none text-sm flex-1 min-w-0 placeholder:opacity-50"
            style={{ color: 'var(--text-primary)' }}
          />
        </div>
      </div>

      {/* Grid */}
      <TopicGrid
        topics={displayedTopics}
        onTopicClick={(topic) => navigate(`/quiz/${topic.id}`)}
      />

      {/* Footer note */}
      <div className="mt-8 text-center text-xs" style={{ color: 'var(--text-faint)' }}>
        {t.topics.footerNote}
      </div>
    </section>
  )
}

