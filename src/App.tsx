function FurnitureSketch() {
  return (
    <svg
      className="furniture-sketch"
      viewBox="0 0 520 360"
      role="img"
      aria-label="Animated furniture illustration"
    >
      <defs>
        <linearGradient id="wood" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#d8a86a" />
          <stop offset="100%" stopColor="#a96235" />
        </linearGradient>
        <filter id="softGlow">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <g className="sketch-lines">
        <path d="M80 285H445" />
        <path d="M129 270V143Q129 119 153 119H365Q389 119 389 143V270" />
        <path d="M153 119V91Q153 68 176 68H341Q365 68 365 91V119" />
        <path d="M129 201H389" />
        <path d="M170 201V285" />
        <path d="M348 201V285" />
        <path d="M154 170H364" />
      </g>

      <g className="cushions">
        <rect x="151" y="138" width="101" height="52" rx="16" />
        <rect x="266" y="138" width="101" height="52" rx="16" />
        <rect x="159" y="78" width="93" height="34" rx="14" />
        <rect x="266" y="78" width="91" height="34" rx="14" />
      </g>

      <g className="wood-details" filter="url(#softGlow)">
        <path d="M108 213H410" />
        <path d="M114 213L103 270" />
        <path d="M404 213L416 270" />
      </g>

      <g className="assembly-pieces">
        <rect x="48" y="84" width="32" height="9" rx="4" />
        <circle cx="454" cy="95" r="9" />
        <path d="M448 145l24 13-22 12z" />
      </g>
    </svg>
  )
}

function App() {
  return (
    <main className="page-shell">
      <div className="noise" aria-hidden="true" />
      <div className="blueprint-grid" aria-hidden="true" />

      <header className="site-header">
        <a className="brand" href="/" aria-label="Twin City Furniture home">
          <span className="brand-mark">TC</span>
          <span className="brand-name">
            Twin City
            <small>Furniture</small>
          </span>
        </a>
        <span className="status-pill">
          <i />
          Work in progress
        </span>
      </header>

      <section className="hero">
        <div className="copy">
          <p className="eyebrow">
            Islamabad · Rawalpindi
          </p>

          <h1>
            We are building
            <span>something beautiful.</span>
          </h1>

          <p className="intro">
            Our new furniture experience is taking shape. Thoughtful design,
            reliable craftsmanship, and modern comfort are coming together.
          </p>

          <div className="build-status" aria-label="Website construction status">
            <div className="status-row">
              <span>Crafting the new website</span>
              <strong>In progress</strong>
            </div>
            <div className="progress-track">
              <span />
            </div>
          </div>

          <p className="launch-note">
            <span>Launching soon</span>
            <span className="separator">—</span>
            <a href="mailto:hello@twincityfurniture.pk">
              hello@twincityfurniture.pk
            </a>
          </p>
        </div>

        <div className="visual">
          <div className="orbit orbit-one" aria-hidden="true" />
          <div className="orbit orbit-two" aria-hidden="true" />
          <FurnitureSketch />
          <div className="dimension dimension-width" aria-hidden="true">
            <span />
            precision
            <span />
          </div>
          <div className="dimension dimension-height" aria-hidden="true">
            <span />
            comfort
            <span />
          </div>
        </div>
      </section>

      <footer>
        <span>© {new Date().getFullYear()} Twin City Furniture</span>
        <span>Designed for better living.</span>
      </footer>
    </main>
  )
}

export default App
