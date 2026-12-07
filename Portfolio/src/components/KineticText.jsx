import { useEffect, useRef, useState } from 'react';

export default function KineticText({
  text,
  accentText = '',
  as: Tag = 'h2',
  className = '',
  trigger = 'scroll',
}) {
  const ref = useRef(null);
  const [revealed, setRevealed] = useState(trigger === 'mount');

  useEffect(() => {
    if (trigger === 'mount') {
      const t = window.setTimeout(() => setRevealed(true), 20);
      return () => window.clearTimeout(t);
    }

    const el = ref.current;
    if (!el) return undefined;

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setRevealed(true);
      return undefined;
    }

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.98) {
      setRevealed(true);
      return undefined;
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setRevealed(true);
          io.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [trigger]);

  const baseWords = text.trim().split(/\s+/).filter(Boolean);
  const accentWords = accentText ? accentText.trim().split(/\s+/).filter(Boolean) : [];

  return (
    <Tag ref={ref} className={`${className} kinetic-heading ${revealed ? 'is-revealed' : ''}`}>
      {baseWords.map((word, idx) => (
        <span key={`b-${idx}-${word}`}>
          <span className="kword-mask">
            <span className="kword" style={{ '--wi': idx }}>
              {word}
            </span>
          </span>
          {idx < baseWords.length - 1 || accentWords.length > 0 ? ' ' : ''}
        </span>
      ))}
      {accentWords.length > 0 && (
        <span className="headline-accent">
          {accentWords.map((word, idx) => (
            <span key={`a-${idx}-${word}`}>
              <span className="kword-mask">
                <span className="kword" style={{ '--wi': baseWords.length + idx }}>
                  {word}
                </span>
              </span>
              {idx < accentWords.length - 1 ? ' ' : ''}
            </span>
          ))}
        </span>
      )}
    </Tag>
  );
}
