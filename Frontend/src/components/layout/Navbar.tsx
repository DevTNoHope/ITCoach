import { useCallback, useRef, useState, useEffect } from 'react'
import { Search, Globe, Sun, Moon } from 'lucide-react'
import Button from '../ui/Button'
import { useLang } from '../../context/LanguageContext'
import CommandPalette from '../ui/CommandPalette'

export default function Navbar() {

  const [isDark, setIsDark] = useState(true)
  const [isPaletteOpen, setIsPaletteOpen] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const { lang, t, toggleLang } = useLang()

  // Global hotkey Ctrl+K / Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setIsPaletteOpen(prev => !prev)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const handleThemeToggle = useCallback(() => {
    const btn = toggleRef.current
    if (!btn) return

    const rect = btn.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2

    const newIsDark = !isDark

    const applyTheme = () => {
      document.documentElement.setAttribute(
        'data-theme',
        newIsDark ? 'dark' : 'light'
      )
      setIsDark(newIsDark)
    }

    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void> }
    }

    if (doc.startViewTransition) {
      const transition = doc.startViewTransition(applyTheme)

      transition.ready.then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0% at ${cx}px ${cy}px)`,
              `circle(150% at ${cx}px ${cy}px)`,
            ],
          },
          {
            duration: 600,
            easing: 'ease-out',
            pseudoElement: '::view-transition-new(root)',
          }
        )
      })
    } else {
      applyTheme()
    }
  }, [isDark])

  return (
    <nav
      className="sticky top-0 z-50 backdrop-blur-xl border-b"
      style={{
        backgroundColor: 'var(--bg-nav)',
        borderColor: 'var(--border)',
      }}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* LEFT — Logo */}
        <a href="/" className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
            <span className="text-white text-xs font-bold leading-none">I</span>
          </div>
          <div className="flex flex-col">
            <span
              className="text-sm font-bold leading-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              {t.nav.brand1}
            </span>
            <span className="text-[10px] font-semibold tracking-widest uppercase" style={{ color: 'var(--brand)' }}>
              {t.nav.brand2}
            </span>
          </div>
        </a>


        {/* RIGHT */}
        <div className="flex items-center gap-3">
          {/* Search bar (desktop) */}
          <div
            onClick={() => setIsPaletteOpen(true)}
            className="hidden lg:flex items-center gap-2 rounded-lg px-3 py-2 w-48 transition cursor-pointer hover:opacity-80"
            style={{
              backgroundColor: 'var(--input-bg)',
              border: '1px solid var(--input-border)',
            }}
          >
            <Search size={14} style={{ color: 'var(--text-muted)' }} />
            <span className="text-sm flex-1" style={{ color: 'var(--text-muted)' }}>
              {t.nav.search}
            </span>
            <kbd
              className="text-xs px-1.5 py-0.5 rounded"
              style={{
                backgroundColor: 'var(--badge-bg)',
                color: 'var(--text-muted)',
                border: '1px solid var(--input-border)',
              }}
            >
              ⌘K
            </kbd>
          </div>

          {/* Dark mode toggle */}
          <button
            ref={toggleRef}
            onClick={handleThemeToggle}
            className="p-2 rounded-lg transition-colors cursor-pointer"
            style={{
              color: 'var(--text-secondary)',
              backgroundColor: 'var(--input-bg)',
              border: '1px solid var(--input-border)',
            }}
            aria-label="Toggle theme"
          >
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          {/* Language switcher */}
          <button
            onClick={toggleLang}
            className="hidden sm:flex items-center gap-1.5 cursor-pointer text-sm transition-colors px-2 py-1.5 rounded-lg"
            style={{
              color: 'var(--text-secondary)',
              backgroundColor: 'var(--input-bg)',
              border: '1px solid var(--input-border)',
            }}
          >
            <Globe size={14} />
            <span className="font-medium">{lang === 'vi' ? 'VI' : 'EN'}</span>
          </button>

          {/* CTA Button */}
          <Button variant="primary" size="sm">
            {t.nav.signIn}
          </Button>

        </div>
      </div>
      <CommandPalette isOpen={isPaletteOpen} setIsOpen={setIsPaletteOpen} />
    </nav>
  )
}
