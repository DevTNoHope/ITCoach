export default function AnimatedBackground() {
  return (
    <div className="animated-bg" aria-hidden="true">
      {/* Dot grid */}
      <div className="dot-grid" />

      {/* Gradient orbs */}
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />

      {/* Horizontal glow line under navbar */}
      <div className="glow-line" />

      {/* Shooting stars */}
      <div className="shooting-star star-1" />
      <div className="shooting-star star-2" />
      <div className="shooting-star star-3" />
      <div className="shooting-star star-4" />
      <div className="shooting-star star-5" />

      {/* Code symbol decorations */}
      <div className="code-decoration code-deco-1">
        <span>{'{ }'}</span>
      </div>
      <div className="code-decoration code-deco-2">
        <span>{'</ >'}</span>
      </div>
      <div className="code-decoration code-deco-3">
        <span>{'( )'}</span>
      </div>
      <div className="code-decoration code-deco-4">
        <span>{'[ ]'}</span>
      </div>
    </div>
  )
}
