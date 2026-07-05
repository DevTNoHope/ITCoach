import { useEffect, useState } from 'react'
import { useLang } from '../../context/LanguageContext'

export default function StatsBar() {
  const { t } = useLang()
  const [statsData, setStatsData] = useState({
    questions: '2,484',
    topics: '48',
    devs: '5,302+',
  })

  useEffect(() => {
    const fetchStats = async () => {
      const apiUrl = import.meta.env.VITE_API_URL
      if (!apiUrl) return

      try {
        // Fetch questions count & calculate topics count
        const questionsRes = await fetch(`${apiUrl}/questions`)
        if (questionsRes.ok) {
          let questionsData = await questionsRes.json()
          // Support non-proxy integration response
          if (questionsData && typeof questionsData.body === 'string' && questionsData.statusCode) {
            questionsData = JSON.parse(questionsData.body)
          }

          if (Array.isArray(questionsData)) {
            const totalQuestions = questionsData.length
            
            // Extract unique topicIds
            const uniqueTopics = new Set(
              questionsData
                .map((q: any) => q.topicId)
                .filter((id: any) => id)
            )
            const totalTopics = uniqueTopics.size > 0 ? uniqueTopics.size : 8

            setStatsData(prev => ({
              ...prev,
              questions: totalQuestions.toLocaleString(),
              topics: totalTopics.toString(),
            }))
          }
        }
      } catch (err) {
        console.warn('Error fetching questions stats:', err)
      }

      try {
        // Fetch leaderboard to count active developers
        const leaderboardRes = await fetch(`${apiUrl}/leaderboard`)
        if (leaderboardRes.ok) {
          let leaderboardData = await leaderboardRes.json()
          if (leaderboardData && typeof leaderboardData.body === 'string' && leaderboardData.statusCode) {
            leaderboardData = JSON.parse(leaderboardData.body)
          }

          if (leaderboardData && Array.isArray(leaderboardData.leaderboard)) {
            const totalDevs = leaderboardData.leaderboard.length
            setStatsData(prev => ({
              ...prev,
              devs: totalDevs > 0 ? `${totalDevs}+` : prev.devs,
            }))
          }
        }
      } catch (err) {
        console.warn('Error fetching leaderboard stats:', err)
      }
    }

    fetchStats()
  }, [])

  const stats = [
    { number: statsData.questions, label: t.stats.questions },
    { number: statsData.topics, label: t.stats.topics },
    { number: statsData.devs, label: t.stats.devs },
  ]

  return (
    <div className="flex justify-center items-center gap-0">
      {stats.map((stat, index) => (
        <div key={stat.label} className="flex items-center gap-0">
          <div
            className={`px-12 text-center ${
              index === 0 ? 'pl-0' : ''
            } ${index === stats.length - 1 ? 'pr-0' : ''}`}
          >
            <div
              className="text-4xl font-bold tabular-nums"
              style={{ color: 'var(--text-primary)' }}
            >
              {stat.number}
            </div>
            <div className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
              {stat.label}
            </div>
          </div>
          {index < stats.length - 1 && (
            <div className="w-px h-12" style={{ backgroundColor: 'var(--input-border)' }} />
          )}
        </div>
      ))}
    </div>
  )
}

