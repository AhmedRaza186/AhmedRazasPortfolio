import { useEffect, useRef, useState } from 'react';

/*
 * A drawn portrait that feels alive: it breathes slowly and leans a little
 * toward the pointer. Still under reduced motion or `still`. If the image
 * fails to load, `fallback` is shown instead.
 */
export const LivePortrait = ({ src, alt, still = false, className = '', fallback = null }) => {
  const host = useRef(null);
  const pic = useRef(null);
  const [broken, setBroken] = useState(false);

  useEffect(() => {
    const el = host.current;
    const im = pic.current;
    if (!el || !im || still || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const target = { x: 0, y: 0 };
    const cur = { x: 0, y: 0 };
    let visible = false;
    let raf = 0;
    let last = performance.now();
    let t = Math.random() * 10;
    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      target.x = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (window.innerWidth * 0.45)));
      target.y = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (window.innerHeight * 0.45)));
    };
    const frame = (now) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      t += dt;
      const k = 1 - Math.exp(-dt * 5);
      cur.x += (target.x - cur.x) * k;
      cur.y += (target.y - cur.y) * k;
      const breathe = Math.sin(t * 1.8);
      im.style.transform = `translate3d(${(cur.x * 4).toFixed(2)}px, ${(cur.y * 3 + breathe * 1.2).toFixed(2)}px, 0) rotate(${(cur.x * 1.6).toFixed(2)}deg) scale(${(1.04 + breathe * 0.006).toFixed(4)})`;
      if (visible) raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(el);
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
    };
  }, [src, still, broken]);

  if (broken && fallback) return fallback;
  return (
    <div ref={host} className={`overflow-hidden bg-[#efe9dc] ${className}`}>
      <img ref={pic} src={src} alt={alt} loading="lazy" decoding="async" width="640" height="640" onError={() => setBroken(true)}
        className="w-full h-full object-cover will-change-transform" style={{ transform: 'scale(1.04)' }} />
    </div>
  );
};
