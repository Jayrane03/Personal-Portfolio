import { useEffect, useRef } from 'react';

const TRAIL_COUNT = 7;

export default function ClassicArrowCursor() {
  const ringRef = useRef(null);
  const trailRefs = useRef([]);

  useEffect(() => {
    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const ring = { x: pos.x, y: pos.y };
    const trail = Array.from({ length: TRAIL_COUNT }, () => ({ x: pos.x, y: pos.y }));
    let rafId = null;
    let visible = false;

    const tick = () => {
      ring.x += (pos.x - ring.x) * 0.2;
      ring.y += (pos.y - ring.y) * 0.2;

      let lx = pos.x;
      let ly = pos.y;
      for (let i = 0; i < TRAIL_COUNT; i++) {
        trail[i].x += (lx - trail[i].x) * 0.34;
        trail[i].y += (ly - trail[i].y) * 0.34;
        lx = trail[i].x;
        ly = trail[i].y;

        const node = trailRefs.current[i];
        if (node) {
          const scale = 1 - i * 0.11;
          node.style.transform = `translate3d(${trail[i].x}px, ${trail[i].y}px, 0) scale(${scale})`;
        }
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
      if (rafId === null) rafId = requestAnimationFrame(tick);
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
        ringRef.current?.classList.add('is-visible');
        trailRefs.current.forEach((n) => n?.classList.add('is-visible'));
      }
      const interactive = e.target?.closest?.('a, button, input, select, textarea, [role="button"], [role="tab"]');
      ringRef.current?.classList.toggle('is-hovering', Boolean(interactive));
      startTick();
    };

    const onPointerDown = () => ringRef.current?.classList.add('is-pressed');
    const onPointerUp = () => ringRef.current?.classList.remove('is-pressed');
    const onMouseLeave = () => {
      visible = false;
      ringRef.current?.classList.remove('is-visible');
      trailRefs.current.forEach((n) => n?.classList.remove('is-visible'));
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, []);

  return (
    <>
      {Array.from({ length: TRAIL_COUNT }).map((_, idx) => (
        <span
          key={idx}
          ref={(el) => {
            trailRefs.current[idx] = el;
          }}
          className="cursor-trail-spark"
          style={{ '--spark-o': (0.45 - idx * 0.05).toFixed(2) }}
        />
      ))}
      <div ref={ringRef} className="cursor-follower-ring" />
    </>
  );
}
