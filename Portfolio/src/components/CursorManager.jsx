import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import useSpotlightEffect from '../hooks/useSpotlightEffect';
import { useTheme } from '../context/useTheme';
import { usePortfolioData } from '../context/usePortfolioData';

const ClassicArrowCursor = lazy(() => import('./ClassicArrowCursor'));
const TubesCursor = lazy(() => import('./TubesCursor'));

const SPOTLIGHT_RGB = {
  dark: {
    coral: '255, 107, 74',
    cobalt: '96, 165, 250',
    emerald: '45, 212, 191',
    amber: '251, 191, 36',
  },
  light: {
    coral: '200, 62, 29',
    cobalt: '29, 78, 216',
    emerald: '15, 118, 110',
    amber: '180, 83, 9',
  },
};

export default function CursorManager() {
  const { theme } = useTheme();
  const portfolioData = usePortfolioData();
  const accent = portfolioData?.accentPreset || 'coral';
  const cursorMode = portfolioData?.cursorMode || 'spotlight';

  const [enabled, setEnabled] = useState(false);
  const arrowRef = useRef(null);

  useEffect(() => {
    const finePointer = window.matchMedia?.('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const wideDesktop = window.innerWidth >= 960;

    if (!finePointer || reducedMotion || !wideDesktop) {
      return undefined;
    }

    setEnabled(true);
    document.documentElement.classList.add('has-custom-cursor');

    let visible = false;
    const onPointerMove = (e) => {
      if (!visible) {
        visible = true;
        arrowRef.current?.classList.add('is-visible');
      }
      if (arrowRef.current) {
        arrowRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }
      const interactive = e.target?.closest?.(
        'a, button, input, select, textarea, [role="button"], [role="tab"]'
      );
      arrowRef.current?.classList.toggle('is-hovering', Boolean(interactive));
    };

    const onPointerDown = () => arrowRef.current?.classList.add('is-pressed');
    const onPointerUp = () => arrowRef.current?.classList.remove('is-pressed');
    const onMouseLeave = () => {
      visible = false;
      arrowRef.current?.classList.remove('is-visible');
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);

    return () => {
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, []);

  const rgb = (SPOTLIGHT_RGB[theme] || SPOTLIGHT_RGB.dark)[accent] || '56, 189, 248';
  const spotlightCanvasRef = useSpotlightEffect({
    radius: 260,
    brightness: theme === 'dark' ? 0.16 : 0.09,
    color: rgb,
    smoothing: 0.15,
    enabled: enabled && cursorMode === 'spotlight',
  });

  if (!enabled) return null;

  return (
    <div className="custom-cursor-layer" aria-hidden="true">
      {cursorMode === 'spotlight' && (
        <canvas ref={spotlightCanvasRef} className="spotlight-cursor-canvas" />
      )}

      {cursorMode === 'classic' && (
        <Suspense fallback={null}>
          <ClassicArrowCursor />
        </Suspense>
      )}

      {cursorMode === 'tubes' && (
        <Suspense fallback={null}>
          <TubesCursor theme={theme} />
        </Suspense>
      )}

      <div ref={arrowRef} className="cursor-arrow-pointer">
        <svg width="24" height="24" viewBox="0 0 26 26" fill="none">
          <path
            d="M4 3L21.5 11.4L13.6 14.1L10.9 22L4 3Z"
            fill="var(--accent-primary)"
            stroke="var(--bg-primary)"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <circle cx="13.5" cy="14" r="1.6" fill="var(--accent-secondary)" />
        </svg>
      </div>
    </div>
  );
}
