import { useEffect, useRef } from 'react';

export default function useSpotlightEffect({
  radius = 230,
  brightness = 0.16,
  color = '56, 189, 248',
  smoothing = 0.14,
  enabled = true,
} = {}) {
  const canvasRef = useRef(null);
  const configRef = useRef({ radius, brightness, color, smoothing });
  configRef.current = { radius, brightness, color, smoothing };

  useEffect(() => {
    if (!enabled) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const target = { x: -1000, y: -1000 };
    const current = { x: -1000, y: -1000 };
    let isActive = false;
    let isTabVisible = !document.hidden;
    let rafId = null;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const draw = () => {
      if (!isTabVisible) {
        rafId = null;
        return;
      }

      const { radius: r, brightness: b, color: rgb, smoothing: s } = configRef.current;
      current.x += (target.x - current.x) * s;
      current.y += (target.y - current.y) * s;

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      if (isActive) {
        const grad = ctx.createRadialGradient(
          current.x,
          current.y,
          0,
          current.x,
          current.y,
          r
        );
        grad.addColorStop(0, `rgba(${rgb}, ${b})`);
        grad.addColorStop(0.45, `rgba(${rgb}, ${(b * 0.45).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
      }

      const settled =
        Math.abs(target.x - current.x) < 0.4 && Math.abs(target.y - current.y) < 0.4;

      if (isActive && !settled) {
        rafId = requestAnimationFrame(draw);
      } else {
        rafId = null;
      }
    };

    const startDraw = () => {
      if (rafId === null && isTabVisible) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const onPointerMove = (e) => {
      if (!isActive) {
        current.x = e.clientX;
        current.y = e.clientY;
        isActive = true;
      }
      target.x = e.clientX;
      target.y = e.clientY;
      startDraw();
    };

    const onMouseLeave = () => {
      isActive = false;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    };

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible && isActive) startDraw();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onMouseLeave);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [enabled]);

  return canvasRef;
}
