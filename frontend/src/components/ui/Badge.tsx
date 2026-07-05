import { cn } from '../../lib/utils'

interface BadgeProps {
  children?: React.ReactNode
  variant?: 'new' | 'count' | 'dot'
}

export default function Badge({ children, variant = 'new' }: BadgeProps) {
  if (variant === 'dot') {
    return <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ backgroundColor: 'var(--brand)' }} />
  }

  if (variant === 'new') {
    return (
      <span className="inline-flex items-center bg-[#3b82f6]/20 text-[#60a5fa] border border-[#3b82f6]/30 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide">
        {children}
      </span>
    )
  }

  return (
    <span
      className={cn('inline-flex items-center rounded-md px-1.5 py-0.5 text-xs font-mono')}
      style={{
        backgroundColor: 'var(--badge-bg)',
        color: 'var(--text-secondary)',
        border: '1px solid var(--input-border)',
      }}
    >
      {children}
    </span>
  )
}
