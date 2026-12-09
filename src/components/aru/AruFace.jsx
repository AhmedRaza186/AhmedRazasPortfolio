import { useEffect, useId, useRef, useState } from 'react';

/*
  Aru's face in 2D: beige shell, dark screen, blue eyes that follow the cursor and blink.
  mood: idle | happy | listening | thinking | speaking
  Same character as the 3D Aru in the chat window.
*/
export const AruFace = ({ mood = 'idle', size = 56, className = '' }) => {
  const eyes = useRef(null);
  const [blink, setBlink] = useState(false);
  const id = useId().replace(/:/g, '');

  useEffect(() => {
    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let raf = 0;
    const g = eyes.current;
    const host = g?.ownerSVGElement;
    if (!host) return undefined;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const move = (e) => {
      const r = host.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 400);
      tx = (dx / d) * 12 * k;
      ty = (dy / d) * 8 * k;
    };
    const loop = () => {
      x += (tx - x) * 0.12;
      y += (ty - y) * 0.12;
      g.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
      raf = requestAnimationFrame(loop);
    };
    if (!still) {
      addEventListener('pointermove', move);
      raf = requestAnimationFrame(loop);
    }
    const b = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 130);
    }, 3400);
    return () => {
      removeEventListener('pointermove', move);
      cancelAnimationFrame(raf);
      clearInterval(b);
    };
  }, []);

  const eye = (cx) => {
    if (mood === 'happy') return <path key={cx} d={`M${cx - 12} 106 Q${cx} 90 ${cx + 12} 106`} />;
    if (mood === 'thinking') return <rect key={cx} x={cx - 10} y={blink ? 92 : 78} width="20" height={blink ? 4 : 24} rx="10" />;
    const h = mood === 'listening' ? 40 : 34;
    return <rect key={cx} x={cx - 10} y={blink ? 100 : 118 - h} width="20" height={blink ? 4 : h} rx="10" />;
  };

  return (
    <svg viewBox="0 0 200 190" width={size} height={size * 0.95} className={`block overflow-visible ${className}`} aria-hidden="true">
      {/* sprout */}
      <path d="M100 34 C100 22 100 16 101 8" stroke="#4f8a2b" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M101 14 C88 2 76 6 74 12 C86 18 96 18 101 14Z" fill="#6cbf3a" className="aru-leaf" style={{ transformOrigin: '101px 14px' }} />
      <path d="M101 10 C112 -2 126 2 128 8 C116 15 106 14 101 10Z" fill="#8be04e" className="aru-leaf" style={{ transformOrigin: '101px 10px', animationDelay: '.4s' }} />
      {/* shell */}
      <rect x="14" y="32" width="172" height="140" rx="62" fill="#e9dcc3" />
      <rect x="14" y="32" width="172" height="140" rx="62" fill={`url(#s${id})`} />
      {/* screen */}
      <rect x="34" y="52" width="132" height="100" rx="44" fill="#0c0f16" />
      <g ref={eyes}>
        <g
          fill={mood === 'happy' ? 'none' : '#4d8dff'}
          stroke={mood === 'happy' ? '#4d8dff' : 'none'}
          strokeWidth="9"
          strokeLinecap="round"
          filter={`url(#g${id})`}
          className={mood === 'speaking' ? 'aru-talk' : undefined}
        >
          {eye(74)}
          {eye(126)}
        </g>
        {mood === 'thinking' && (
          <g fill="#4d8dff" opacity=".85">
            {[84, 100, 116].map((cx, i) => (
              <circle key={cx} cx={cx} cy="126" r="5" className="aru-dot" style={{ animationDelay: `${i * 0.18}s` }} />
            ))}
          </g>
        )}
      </g>
      <defs>
        <linearGradient id={`s${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".55" />
          <stop offset=".5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#7a5c2e" stopOpacity=".25" />
        </linearGradient>
        <filter id={`g${id}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
    </svg>
  );
};
