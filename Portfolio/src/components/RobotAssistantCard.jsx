import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useTheme } from '../context/useTheme';
import { usePortfolioData } from '../context/usePortfolioData';

const HeroSculpture3D = lazy(() => import('./HeroSculpture3D'));

export default function RobotAssistantCard() {
  const { theme } = useTheme();
  const portfolioData = usePortfolioData();
  const accentPreset = portfolioData?.accentPreset || 'coral';
  const cardRef = useRef(null);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced || window.innerWidth < 640) return undefined;

    const el = cardRef.current;
    if (!el) return undefined;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldLoad(true);
          io.disconnect();
        }
      },
      { rootMargin: '150px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={cardRef} className="assistant-bot-widget">
      <div className="assistant-bot-viewport">
        <div className="assistant-bot-badge">ARCH-BOT // LIVE 3D</div>
        {shouldLoad && !webglFailed ? (
          <Suspense fallback={null}>
            <HeroSculpture3D
              theme={theme}
              accent={accentPreset}
              mode="robot"
              onContextLost={() => setWebglFailed(true)}
            />
          </Suspense>
        ) : (
          <svg viewBox="0 0 120 120" className="assistant-bot-svg" aria-hidden="true">
            <rect x="30" y="24" width="60" height="40" rx="10" fill="var(--bg-elevated)" stroke="var(--border-strong)" strokeWidth="2" />
            <rect x="38" y="34" width="44" height="20" rx="6" fill="#0b1018" />
            <circle cx="50" cy="44" r="4" fill="var(--accent-secondary)" />
            <circle cx="70" cy="44" r="4" fill="var(--accent-secondary)" />
            <rect x="34" y="70" width="52" height="32" rx="8" fill="var(--bg-elevated)" stroke="var(--border-strong)" strokeWidth="2" />
            <polygon points="60,78 68,86 60,94 52,86" fill="var(--accent-primary)" />
          </svg>
        )}
      </div>
      <div className="assistant-bot-copy">
        <strong>Interactive 3D Assistant</strong>
        <span>Click the robot to spin · Send your project brief anytime.</span>
      </div>
    </div>
  );
}
