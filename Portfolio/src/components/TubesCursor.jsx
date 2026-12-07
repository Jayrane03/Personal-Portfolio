import { useEffect, useRef } from 'react';

/* 21st.dev Tubes Cursor inspired multi-strand luminous ribbon trail.
   Click anywhere to cycle tube color palettes; auto-pauses when idle. */
const TUBE_PALETTES = [
  ['#38bdf8', '#818cf8', '#f472b6', '#ff6b4a', '#2dd4bf'],
  ['#ff6b4a', '#fbbf24', '#38bdf8', '#2dd4bf', '#f87171'],
  ['#2dd4bf', '#34d399', '#38bdf8', '#60a5fa', '#a7f3d0'],
  ['#60a5fa', '#38bdf8', '#a855f7', '#ec4899', '#fbbf24'],
];

const TUBE_COUNT = 5;
const NODES_PER_TUBE = 18;

export default function TubesCursor({ theme = 'dark' }) {
  const canvasRef = useRef(null);
  const themeRef = useRef(theme);
  themeRef.current = theme;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let paletteIdx = 0;
    const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2, active: false };
    let idleTicks = 0;
    let rafId = null;
    let isTabVisible = !document.hidden;

    // Each tube has slightly different stiffness & lateral offset for intertwined 3D ribbon look
    const tubes = Array.from({ length: TUBE_COUNT }, (_, tIdx) => ({
      offsetAngle: (tIdx / TUBE_COUNT) * Math.PI * 2,
      spring: 0.28 + tIdx * 0.045,
      spread: 4 + tIdx * 2.4,
      points: Array.from({ length: NODES_PER_TUBE }, () => ({ x: pointer.x, y: pointer.y })),
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const draw = (time) => {
      if (!isTabVisible) {
        rafId = null;
        return;
      }

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      if (pointer.active) {
        const colors = TUBE_PALETTES[paletteIdx];
        const t = time * 0.004;
        const isDark = themeRef.current === 'dark';

        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.globalCompositeOperation = isDark ? 'lighter' : 'source-over';

        let maxMovement = 0;

        tubes.forEach((tube, tIdx) => {
          const pts = tube.points;
          const headTargetX = pointer.x + Math.cos(t + tube.offsetAngle) * tube.spread;
          const headTargetY = pointer.y + Math.sin(t + tube.offsetAngle) * tube.spread;

          const dx0 = (headTargetX - pts[0].x) * tube.spring;
          const dy0 = (headTargetY - pts[0].y) * tube.spring;
          pts[0].x += dx0;
          pts[0].y += dy0;
          maxMovement = Math.max(maxMovement, Math.abs(dx0) + Math.abs(dy0));

          for (let i = 1; i < pts.length; i++) {
            const prev = pts[i - 1];
            const curr = pts[i];
            const dx = (prev.x - curr.x) * 0.42;
            const dy = (prev.y - curr.y) * 0.42;
            curr.x += dx;
            curr.y += dy;
            maxMovement = Math.max(maxMovement, Math.abs(dx) + Math.abs(dy));
          }

          const color = colors[tIdx % colors.length];

          // Outer glow ribbon
          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y);
          for (let i = 1; i < pts.length - 1; i++) {
            const xc = (pts[i].x + pts[i + 1].x) * 0.5;
            const yc = (pts[i].y + pts[i + 1].y) * 0.5;
            ctx.quadraticCurveTo(pts[i].x, pts[i].y, xc, yc);
          }
          ctx.strokeStyle = color;
          ctx.globalAlpha = isDark ? 0.34 : 0.28;
          ctx.lineWidth = 7.5 - tIdx * 0.65;
          ctx.stroke();

          // Bright core filament
          ctx.globalAlpha = isDark ? 0.85 : 0.72;
          ctx.lineWidth = 2.1;
          ctx.stroke();
        });

        ctx.restore();

        if (maxMovement < 0.25) {
          idleTicks += 1;
        } else {
          idleTicks = 0;
        }
      }

      if (pointer.active && idleTicks < 24) {
        rafId = requestAnimationFrame(draw);
      } else {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        rafId = null;
      }
    };

    const startDraw = () => {
      idleTicks = 0;
      if (rafId === null && isTabVisible) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const onPointerMove = (e) => {
      if (!pointer.active) {
        pointer.active = true;
        tubes.forEach((tube) => {
          tube.points.forEach((p) => {
            p.x = e.clientX;
            p.y = e.clientY;
          });
        });
      }
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      startDraw();
    };

    const onClick = () => {
      paletteIdx = (paletteIdx + 1) % TUBE_PALETTES.length;
      startDraw();
    };

    const onMouseLeave = () => {
      pointer.active = false;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    };

    const onVisibility = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible && pointer.active) startDraw();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('click', onClick, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('click', onClick);
      document.removeEventListener('mouseleave', onMouseLeave);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} className="spotlight-cursor-canvas" aria-hidden="true" />;
}
