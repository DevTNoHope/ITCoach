import { useLang } from '../../context/LanguageContext'

export default function StatsBar() {
  const { t } = useLang()

  const stats = [
    { number: '2,484', label: t.stats.questions },
    { number: '48', label: t.stats.topics },
    { number: '5,302+', label: t.stats.devs },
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
