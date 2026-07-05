import { cn } from '../../lib/utils'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline'
  size?: 'sm' | 'md' | 'lg'
  icon?: React.ReactNode
  href?: string
}

export default function Button({
  variant = 'primary',
  size = 'md',
  icon,
  href,
  children,
  className,
  ...props
}: ButtonProps) {
  const baseStyles =
    'inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-all duration-200 cursor-pointer whitespace-nowrap'

  const variantStyles = {
    primary:
      'bg-[#3b82f6] hover:bg-[#2563eb] text-white shadow-lg shadow-blue-500/20',
    outline:
      'border border-white/20 hover:border-white/50 text-white bg-transparent',
  }

  const sizeStyles = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-sm',
    lg: 'px-8 py-4 text-base',
  }

  const classes = cn(baseStyles, variantStyles[variant], sizeStyles[size], className)

  if (href) {
    return (
      <a href={href} className={classes}>
        {children}
        {icon}
      </a>
    )
  }

  return (
    <button className={classes} {...props}>
      {children}
      {icon}
    </button>
  )
}
