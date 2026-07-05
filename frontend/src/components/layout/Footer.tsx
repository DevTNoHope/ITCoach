import { useLang } from '../../context/LanguageContext'

export default function Footer() {
  const { t } = useLang()

  return (
    <footer
      className="mt-20 pt-16 pb-10"
      style={{
        backgroundColor: 'var(--bg-base)',
        borderTop: '1px solid var(--border)',
      }}
    >
      <div className="max-w-7xl mx-auto px-6">
        {/* Top section */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-12">
          {/* Left — Brand */}
          <div className="col-span-1 md:col-span-2">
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
                <span
                  className="text-[10px] font-semibold tracking-widest uppercase"
                  style={{ color: 'var(--brand)' }}
                >
                  {t.nav.brand2}
                </span>
              </div>
            </a>
            <p
              className="mt-4 text-sm leading-relaxed max-w-xs"
              style={{ color: 'var(--text-secondary)' }}
            >
              {t.footer.desc}
            </p>
            <div className="mt-6 flex items-center gap-3">
              <div
                className="w-28 h-8 rounded border border-dashed flex items-center justify-center text-[10px]"
                style={{ borderColor: 'var(--input-border)', color: 'var(--text-faint)' }}
              >
                J2TEAM Launch
              </div>
              <div
                className="w-28 h-8 rounded border border-dashed flex items-center justify-center text-[10px]"
                style={{ borderColor: 'var(--input-border)', color: 'var(--text-faint)' }}
              >
                Unikorn.vn
              </div>
            </div>
          </div>

          {/* Column 1 */}
          <div>
            <h3
              className="text-xs font-semibold tracking-widest uppercase mb-4"
              style={{ color: 'var(--text-muted)' }}
            >
              {t.footer.explore}
            </h3>
            <div className="flex flex-col gap-3">
              {t.footer.exploreLinks.map((link) => (
                <a
                  key={link}
                  href="#"
                  className="text-sm transition-colors"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {link}
                </a>
              ))}
            </div>
          </div>

          {/* Column 2 */}
          <div>
            <h3
              className="text-xs font-semibold tracking-widest uppercase mb-4"
              style={{ color: 'var(--text-muted)' }}
            >
              {t.footer.support}
            </h3>
            <div className="flex flex-col gap-3">
              {t.footer.supportLinks.map((link) => (
                <a
                  key={link}
                  href="#"
                  className="text-sm transition-colors"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {link}
                </a>
              ))}
            </div>
          </div>

          {/* Column 3 */}
          <div>
            <h3
              className="text-xs font-semibold tracking-widest uppercase mb-4"
              style={{ color: 'var(--text-muted)' }}
            >
              {t.footer.info}
            </h3>
            <div className="flex flex-col gap-3">
              {t.footer.infoLinks.map((link) => (
                <a
                  key={link}
                  href="#"
                  className="text-sm transition-colors"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {link}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div
          className="mt-12 pt-8 flex justify-between items-center"
          style={{ borderTop: '1px solid var(--border)' }}
        >
          <span className="text-xs" style={{ color: 'var(--text-faint)' }}>
            {t.footer.copyright}
          </span>
        </div>
      </div>
    </footer>
  )
}
