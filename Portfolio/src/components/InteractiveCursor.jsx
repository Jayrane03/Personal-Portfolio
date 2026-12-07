import { useEffect, useRef, useState } from 'react';

/* MIT-inspired open-source cursor engine (React Bits / Curzr style):
   - Precision architectural arrow pointer
   - Magnetic outer halo that morphs over interactive elements
   - 7-node GPU spark trail with zero React re-renders and idle auto-pause */
const TRAIL_COUNT = 7;

export default function InteractiveCursor() {
  const [enabled, setEnabled] = useState(false);
  const arrowRef = useRef(null);
  const ringRef = useRef(null);
  const trailRefs = useRef([]);

  useEffect(() => {
    const finePointer = window.matchMedia?.('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const wideDesktop = window.innerWidth >= 960;

    if (!finePointer || reducedMotion || !wideDesktop) {
      return undefined;
    }

    setEnabled(true);
    document.documentElement.classList.add('has-custom-cursor');

    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const ring = { x: pos.x, y: pos.y };
    const trail = Array.from({ length: TRAIL_COUNT }, () => ({ x: pos.x, y: pos.y }));
    let rafId = null;
    let visible = false;

    const setHoverState = (target) => {
      const interactive = target?.closest?.(
        'a, button, input, select, textarea, [role="button"], [role="tab"]'
      );
      ringRef.current?.classList.toggle('is-hovering', Boolean(interactive));
      arrowRef.current?.classList.toggle('is-hovering', Boolean(interactive));
    };

    const tick = () => {
      ring.x += (pos.x - ring.x) * 0.2;
      ring.y += (pos.y - ring.y) * 0.2;

      let leaderX = pos.x;
      let leaderY = pos.y;
      for (let i = 0; i < TRAIL_COUNT; i++) {
        trail[i].x += (leaderX - trail[i].x) * 0.34;
        trail[i].y += (leaderY - trail[i].y) * 0.34;
        leaderX = trail[i].x;
        leaderY = trail[i].y;

        const node = trailRefs.current[i];
        if (node) {
          const scale = 1 - i * 0.11;
          node.style.transform = `translate3d(${trail[i].x}px, ${trail[i].y}px, 0) scale(${scale})`;
        }
      }

      if (arrowRef.current) {
        arrowRef.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ring.x}px, ${ring.y}px, 0)`;
      }

      const last = trail[TRAIL_COUNT - 1];
      const settled =
        Math.abs(pos.x - ring.x) < 0.35 &&
        Math.abs(pos.y - ring.y) < 0.35 &&
        Math.abs(pos.x - last.x) < 0.4 &&
        Math.abs(pos.y - last.y) < 0.4;

      if (!settled) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const startTick = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (!visible) {
        visible = true;
        ring.x = pos.x;
        ring.y = pos.y;
        trail.forEach((pt) => {
          pt.x = pos.x;
          pt.y = pos.y;
        });
        arrowRef.current?.classList.add('is-visible');
        ringRef.current?.classList.add('is-visible');
        trailRefs.current.forEach((n) => n?.classList.add('is-visible'));
      }
      if (arrowRef.current) {
        arrowRef.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      }
      setHoverState(e.target);
      startTick();
    };

    const onPointerDown = () => {
      ringRef.current?.classList.add('is-pressed');
      arrowRef.current?.classList.add('is-pressed');
    };

    const onPointerUp = () => {
      ringRef.current?.classList.remove('is-pressed');
      arrowRef.current?.classList.remove('is-pressed');
    };

    const onMouseLeave = () => {
      visible = false;
      arrowRef.current?.classList.remove('is-visible');
      ringRef.current?.classList.remove('is-visible');
      trailRefs.current.forEach((n) => n?.classList.remove('is-visible'));
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div className="custom-cursor-layer" aria-hidden="true">
      {Array.from({ length: TRAIL_COUNT }).map((_, idx) => (
        <span
          key={idx}
          ref={(el) => {
            trailRefs.current[idx] = el;
          }}
          className="cursor-trail-spark"
          style={{ opacity: undefined, '--spark-o': (0.45 - idx * 0.05).toFixed(2) }}
        />
      ))}
      <div ref={ringRef} className="cursor-follower-ring" />
      <div ref={arrowRef} className="cursor-arrow-pointer">
        <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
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
