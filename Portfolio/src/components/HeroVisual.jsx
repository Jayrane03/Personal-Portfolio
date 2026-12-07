import { lazy, Suspense, useEffect, useState } from 'react';
import { useTheme } from '../context/useTheme';
import { usePortfolioData } from '../context/usePortfolioData';

const HeroSculpture3D = lazy(() => import('./HeroSculpture3D'));

function ArchitecturalRobotSvgFallback() {
  return (
    <svg
      viewBox="0 0 420 420"
      
      className="hero-svg-schematic"
      role="img"
      aria-label="Watermark-free interactive 3D engineering robot schematic"
    >
      <defs>
        <linearGradient id="botAccent" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.95" />
          <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity="0.5" />
        </linearGradient>
        <linearGradient id="botCyan" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--accent-secondary)" stopOpacity="0.9" />
          <stop offset="100%" stopColor="var(--accent-secondary)" stopOpacity="0.4" />
        </linearGradient>
      </defs>

      <rect x="34" y="34" width="352" height="352" rx="14" fill="none" stroke="var(--border-subtle)" strokeDasharray="4 6" />
      <line x1="210" y1="24" x2="210" y2="396" stroke="var(--border-subtle)" strokeWidth="1" />
      <line x1="24" y1="210" x2="396" y2="210" stroke="var(--border-subtle)" strokeWidth="1" />

      {/* Antenna */}
      <line x1="210" y1="78" x2="210" y2="106" stroke="var(--border-strong)" strokeWidth="4" />
      <polygon points="210,58 224,74 210,90 196,74" fill="url(#botAccent)" />

      {/* Robot Head & Visor */}
      <rect x="140" y="106" width="140" height="86" rx="18" fill="var(--bg-elevated)" stroke="var(--border-strong)" strokeWidth="2" />
      <rect x="156" y="126" width="108" height="42" rx="10" fill="#0b1018" />
      <circle cx="185" cy="147" r="9" fill="var(--accent-secondary)" />
      <circle cx="235" cy="147" r="9" fill="var(--accent-secondary)" />

      {/* Torso & Core */}
      <rect x="148" y="206" width="124" height="96" rx="16" fill="var(--bg-elevated)" stroke="var(--border-strong)" strokeWidth="2" />
      <polygon points="210,232 232,254 210,276 188,254" fill="url(#botAccent)" />

      {/* Floating Arms */}
      <rect x="106" y="214" width="26" height="72" rx="10" fill="url(#botCyan)" />
      <rect x="288" y="214" width="26" height="72" rx="10" fill="url(#botCyan)" />

      {/* Hover Base */}
      <ellipse cx="210" cy="334" rx="68" ry="12" fill="var(--accent-tertiary)" fillOpacity="0.45" />

      <text x="52" y="62" fill="var(--text-muted)" fontSize="10" fontFamily="var(--font-mono)">JR-BOT // NO-WATERMARK 3D</text>
    </svg>
  );
}

export default function HeroVisual() {
  const { theme } = useTheme();
  const portfolioData = usePortfolioData();
  const accentPreset = portfolioData?.accentPreset || 'coral';
  const [enable3D, setEnable3D] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [sceneMode, setSceneMode] = useState('robot');

  useEffect(() => {
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const narrowMobile = window.innerWidth < 520;
    const lowCores = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 2;

    if (reducedMotion || narrowMobile || lowCores) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setEnable3D(true);
    }, 90);

    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="hero-visual-stage">
      <div className="hero-stage-chrome">
        <span className="hero-stage-tag">
          {sceneMode === 'robot' ? 'JR-BOT // 3D COMPANION' : 'ARCH // STACK_MODEL'}
        </span>
        <div className="hero-stage-controls">
          <button
            type="button"
            className={`stage-mode-btn ${sceneMode === 'robot' ? 'is-active' : ''}`}
            onClick={() => setSceneMode('robot')}
          >
            3D Robot
          </button>
          <button
            type="button"
            className={`stage-mode-btn ${sceneMode === 'stack' ? 'is-active' : ''}`}
            onClick={() => setSceneMode('stack')}
          >
            3D Stack
          </button>
        </div>
      </div>

      <div className="hero-canvas-frame">
        <ArchitecturalRobotSvgFallback />
        {enable3D && !webglFailed && (
          <Suspense fallback={null}>
            <HeroSculpture3D
              theme={theme}
              accent={accentPreset}
              mode={sceneMode}
              onContextLost={() => setWebglFailed(true)}
            />
          </Suspense>
        )}
      </div>

      <div className="hero-stage-legend">
        <div>
          <span className="legend-swatch swatch-ui" />
          <span>{enable3D && !webglFailed ? 'Move Cursor · Click to Spin' : 'Vector Fallback'}</span>
        </div>
        <div>
          <span className="legend-swatch swatch-core" />
          <span>Zero Watermark</span>
        </div>
        <div>
          <span className="legend-swatch swatch-db" />
          <span>WebGL 3D</span>
        </div>
      </div>
    </div>
  );
}
