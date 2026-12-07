import { forwardRef, useEffect, useRef, useState } from 'react';

/* React Bits-inspired DecryptedText: scrambles glyphs into final label once on scroll */
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>#*';

export function DecryptedText({ text, className = '' }) {
  const ref = useRef(null);
  const [display, setDisplay] = useState(text);
  const playedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || playedRef.current) return undefined;

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return undefined;

    let rafId = null;
    const runDecrypt = () => {
      if (playedRef.current) return;
      playedRef.current = true;
      const start = performance.now();
      const duration = 560;

      const step = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        const revealCount = Math.floor(progress * text.length);
        let out = '';
        for (let i = 0; i < text.length; i++) {
          const ch = text[i];
          if (i < revealCount || ch === ' ' || ch === '/') {
            out += ch;
          } else {
            out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          }
        }
        setDisplay(out);
        if (progress < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          setDisplay(text);
        }
      };
      rafId = requestAnimationFrame(step);
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          runDecrypt();
          io.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    io.observe(el);

    return () => {
      io.disconnect();
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [text]);

  return (
    <span ref={ref} className={className} aria-label={text}>
      {display}
    </span>
  );
}

/* React Bits-inspired Magnet: pulls primary actions subtly toward cursor on desktop */
export function Magnet({ children, strength = 0.24, className = '' }) {
  const ref = useRef(null);

  const handleMove = (e) => {
    const el = ref.current;
    if (!el || window.innerWidth < 960) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const rect = el.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  const handleLeave = () => {
    if (ref.current) {
      ref.current.style.transform = 'translate3d(0, 0, 0)';
    }
  };

  return (
    <span
      ref={ref}
      className={`rb-magnet ${className}`}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      {children}
    </span>
  );
}

/* React Bits-inspired SpotlightCard: tracks cursor with zero React state re-renders */
export const SpotlightCard = forwardRef(function SpotlightCard(
  { as: Tag = 'article', className = '', children, onPointerMove, ...rest },
  forwardedRef
) {
  const innerRef = useRef(null);

  const setRefs = (node) => {
    innerRef.current = node;
    if (typeof forwardedRef === 'function') forwardedRef(node);
    else if (forwardedRef) forwardedRef.current = node;
  };

  const handleMove = (e) => {
    const el = innerRef.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
      el.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
    }
    if (onPointerMove) onPointerMove(e);
  };

  return (
    <Tag
      ref={setRefs}
      className={`rb-spotlight-card ${className}`}
      onPointerMove={handleMove}
      {...rest}
    >
      {children}
    </Tag>
  );
});

/* React Bits-inspired CountUp: animates numbers once when scrolled into view */
export function CountUp({ to, suffix = '', duration = 900 }) {
  const ref = useRef(null);
  const [value, setValue] = useState(to);
  const startedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || startedRef.current) return undefined;

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return undefined;

    let rafId = null;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || startedRef.current) return;
        startedRef.current = true;
        io.disconnect();

        const start = performance.now();
        const animate = (now) => {
          const p = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - p, 3);
          setValue(Math.round(eased * to));
          if (p < 1) {
            rafId = requestAnimationFrame(animate);
          } else {
            setValue(to);
          }
        };
        rafId = requestAnimationFrame(animate);
      },
      { threshold: 0.25 }
    );
    io.observe(el);

    return () => {
      io.disconnect();
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [to, duration]);

  return (
    <span ref={ref}>
      {value}
      {suffix}
    </span>
  );
}

/* React Bits-inspired Velocity / Architectural Tech Ticker */
const MARQUEE_ITEMS = [
  'REACT.JS',
  'NODE.JS',
  'EXPRESS.JS',
  'MONGODB',
  'JAVASCRIPT ES6+',
  'JAVA',
  'TAILWIND CSS',
  'CUSTOM WEBGL 3D',
  'REST APIS',
  'NETLIFY',
  'RENDER',
];

export function TechVelocityTicker() {
  return (
    <div className="rb-ticker-band" aria-label="Core Technologies">
      <div className="rb-ticker-track">
        {[0, 1].map((dup) => (
          <div key={dup} className="rb-ticker-group" aria-hidden={dup === 1}>
            {MARQUEE_ITEMS.map((item) => (
              <span key={`${dup}-${item}`} className="rb-ticker-item">
                <span className="rb-ticker-dot" aria-hidden="true" />
                {item}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
