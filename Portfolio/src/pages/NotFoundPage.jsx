import { lazy, Suspense, useEffect, useState } from 'react';
import { useTheme } from '../context/useTheme';
import { usePortfolioData } from '../context/usePortfolioData';
import KineticText from '../components/KineticText';
import { IconArrowRight, IconMoon, IconSun } from '../components/Icons';

const HeroSculpture3D = lazy(() => import('../components/HeroSculpture3D'));

function LostBotSvgFallback() {
  return (
    <svg
      viewBox="0 0 360 360"
      className="hero-svg-schematic"
      role="img"
      aria-label="404 Lost Scout Robot illustration"
    >
      <rect x="30" y="30" width="300" height="300" rx="14" fill="none" stroke="var(--border-subtle)" strokeDasharray="5 5" />
      {/* Radar Dish */}
      <line x1="238" y1="92" x2="220" y2="132" stroke="var(--border-strong)" strokeWidth="4" />
      <ellipse cx="242" cy="88" rx="22" ry="9" transform="rotate(-24 242 88)" fill="var(--accent-tertiary)" />
      {/* Cyclops Head */}
      <rect x="108" y="96" width="144" height="74" rx="16" fill="var(--bg-elevated)" stroke="var(--border-strong)" strokeWidth="2" />
      <rect x="124" y="118" width="112" height="28" rx="8" fill="#0b1018" />
      <circle cx="196" cy="132" r="9" fill="var(--accent-primary)" />
      {/* Body */}
      <rect x="126" y="182" width="108" height="84" rx="14" fill="var(--bg-elevated)" stroke="var(--border-strong)" strokeWidth="2" />
      <rect x="150" y="206" width="60" height="32" rx="6" fill="var(--accent-secondary)" fillOpacity="0.4" />
      {/* Hover Pods */}
      <rect x="130" y="282" width="42" height="14" rx="7" fill="var(--accent-tertiary)" />
      <rect x="188" y="282" width="42" height="14" rx="7" fill="var(--accent-tertiary)" />
      <text x="48" y="56" fill="var(--text-muted)" fontSize="10" fontFamily="var(--font-mono)">SCOUT-404 // SIGNAL LOST</text>
    </svg>
  );
}

export default function NotFoundPage({ path, onNavigate }) {
  const { theme, toggleTheme } = useTheme();
  const portfolioData = usePortfolioData();
  const accentPreset = portfolioData?.accentPreset || 'coral';
  const [enable3D, setEnable3D] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const narrow = window.innerWidth < 520;
    if (reduced || narrow) return undefined;
    const t = window.setTimeout(() => setEnable3D(true), 80);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <div className="notfound-shell blueprint-backdrop">
      <div className="hero-glow-layer" aria-hidden="true">
        <span className="glow-blob glow-blob-a" />
        <span className="glow-blob glow-blob-b" />
        <span className="glow-blob glow-blob-c" />
      </div>

      <header className="notfound-topbar container-wide">
        <button
          type="button"
          className="brand-mark brand-btn-reset"
          onClick={() => onNavigate('/')}
        >
          <span className="brand-monogram" aria-hidden="true">JR</span>
          <span className="brand-text">
            <strong>Jay Rane</strong>
            <small>MUMBAI // DEV</small>
          </span>
        </button>

        <button
          type="button"
          className="theme-toggle-btn"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
        >
          <span className={`theme-toggle-track ${theme}`}>
            <span className="theme-icon-sun"><IconSun size={14} /></span>
            <span className="theme-icon-moon"><IconMoon size={14} /></span>
            <span className="theme-toggle-thumb" />
          </span>
        </button>
      </header>

      <main className="container-wide notfound-grid">
        <div className="notfound-content">
          <div className="hero-identity-row">
            <span className="hero-badge">
              <span className="pulse-indicator" aria-hidden="true" />
              ERR // 404_SIGNAL_LOST
            </span>
            <span className="hero-coords">ROUTE: {path || '/unknown'}</span>
          </div>

          <KineticText
            as="h1"
            className="hero-headline"
            text="Lost in Sector"
            accentText="404."
            trigger="mount"
          />

          <p className="hero-subcopy">
            Even our Cyclops Scout Bot couldn&apos;t locate <code>{path}</code>. The page may have
            moved or the URL has a typo—jump back to the main portfolio or open the project builder.
          </p>

          <div className="hero-cta-group">
            <button
              type="button"
              className="btn-primary"
              onClick={() => onNavigate('/')}
            >
              Back to Portfolio
              <IconArrowRight size={17} />
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                onNavigate('/');
                window.setTimeout(() => {
                  document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
                }, 120);
              }}
            >
              View Projects
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => onNavigate('/adminLogin')}
            >
              Admin Login
            </button>
          </div>
        </div>

        <div className="hero-visual-col">
          <div className="hero-visual-stage">
            <div className="hero-stage-chrome">
              <span className="hero-stage-tag">SCOUT-404 // CYCLOPS BOT</span>
              <span className="hero-stage-status">
                <span className="status-dot" aria-hidden="true" />
                {enable3D && !webglFailed ? 'Scanning · Move Cursor' : 'Vector Scout'}
              </span>
            </div>

            <div className="hero-canvas-frame">
              <LostBotSvgFallback />
              {enable3D && !webglFailed && (
                <Suspense fallback={null}>
                  <HeroSculpture3D
                    theme={theme}
                    accent={accentPreset}
                    mode="lostbot"
                    onContextLost={() => setWebglFailed(true)}
                  />
                </Suspense>
              )}
            </div>

            <div className="hero-stage-legend">
              <div>
                <span className="legend-swatch swatch-core" />
                <span>Cyclops Scanner</span>
              </div>
              <div>
                <span className="legend-swatch swatch-ui" />
                <span>Radar Dish</span>
              </div>
              <div>
                <span className="legend-swatch swatch-db" />
                <span>Zero Watermark</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
