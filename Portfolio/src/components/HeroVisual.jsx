import { lazy, Suspense, useEffect, useState } from 'react';
import { useTheme } from '../context/useTheme';

const HeroSculpture3D = lazy(() => import('./HeroSculpture3D'));

function ArchitecturalSvgFallback() {
  return (
    <svg
      viewBox="0 0 420 420"
      className="hero-svg-schematic"
      role="img"
      aria-label="Architectural layered software stack schematic"
    >
      <defs>
        <linearGradient id="layerCoral" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.9" />
          <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity="0.45" />
        </linearGradient>
        <linearGradient id="layerCyan" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--accent-secondary)" stopOpacity="0.85" />
          <stop offset="100%" stopColor="var(--accent-secondary)" stopOpacity="0.35" />
        </linearGradient>
        <linearGradient id="layerMint" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--accent-tertiary)" stopOpacity="0.85" />
          <stop offset="100%" stopColor="var(--accent-tertiary)" stopOpacity="0.35" />
        </linearGradient>
      </defs>

      {/* Coordinate frame */}
      <rect x="34" y="34" width="352" height="352" rx="12" fill="none" stroke="var(--border-subtle)" strokeDasharray="4 6" />
      <line x1="210" y1="24" x2="210" y2="396" stroke="var(--border-subtle)" strokeWidth="1" />
      <line x1="24" y1="210" x2="396" y2="210" stroke="var(--border-subtle)" strokeWidth="1" />

      {/* Bottom Database Layer */}
      <polygon
        points="210,260 326,304 210,348 94,304"
        fill="url(#layerMint)"
        stroke="var(--accent-tertiary)"
        strokeWidth="1.5"
      />
      {/* Middle API Layer */}
      <polygon
        points="210,174 316,214 210,254 104,214"
        fill="var(--bg-elevated)"
        fillOpacity="0.9"
        stroke="var(--border-strong)"
        strokeWidth="1.5"
      />
      {/* Central Core */}
      <polygon
        points="210,162 248,208 210,254 172,208"
        fill="url(#layerCoral)"
        stroke="var(--accent-primary)"
        strokeWidth="1.5"
      />
      {/* Top Frontend Layer */}
      <polygon
        points="210,82 318,123 210,164 102,123"
        fill="url(#layerCyan)"
        stroke="var(--accent-secondary)"
        strokeWidth="1.5"
      />

      {/* Callout annotations */}
      <text x="52" y="64" fill="var(--text-muted)" fontSize="10" fontFamily="var(--font-mono)">SYS // STACK_V4</text>
      <text x="315" y="366" fill="var(--text-muted)" fontSize="10" fontFamily="var(--font-mono)">MERN + UI</text>
    </svg>
  );
}

export default function HeroVisual() {
  const { theme } = useTheme();
  const [enable3D, setEnable3D] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const narrowMobile = window.innerWidth < 640;
    const lowCores = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 2;

    if (reducedMotion || narrowMobile || lowCores) {
      return undefined;
    }

    // Defer 3D initialization slightly so critical hero text paints immediately first
    const timer = window.setTimeout(() => {
      setEnable3D(true);
    }, 120);

    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="hero-visual-stage">
      <div className="hero-stage-chrome">
        <span className="hero-stage-tag">ARCH // STACK_MODEL</span>
        <span className="hero-stage-status">
          <span className="status-dot" aria-hidden="true" />
          {enable3D && !webglFailed ? 'Interactive 3D · Move Pointer' : 'Vector Blueprint'}
        </span>
      </div>

      <div className="hero-canvas-frame">
        <ArchitecturalSvgFallback />
        {enable3D && !webglFailed && (
          <Suspense fallback={null}>
            <HeroSculpture3D theme={theme} onContextLost={() => setWebglFailed(true)} />
          </Suspense>
        )}
      </div>

      <div className="hero-stage-legend">
        <div>
          <span className="legend-swatch swatch-ui" />
          <span>L01 · React UI</span>
        </div>
        <div>
          <span className="legend-swatch swatch-core" />
          <span>L02 · API Core</span>
        </div>
        <div>
          <span className="legend-swatch swatch-db" />
          <span>L03 · MongoDB</span>
        </div>
      </div>
    </div>
  );
}
