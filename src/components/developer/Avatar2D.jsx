import { useEffect, useMemo, useRef } from 'react';
import { avatarSvg } from '../../lib/avatar';

/*
 * The 2D character, alive: it breathes, blinks every few seconds, and its head
 * and eyes turn toward the pointer. Still under reduced motion or `still`.
 * The markup comes from avatarSvg(), which only emits checked values.
 */
export const Avatar2D = ({ config, label, still = false, className = '' }) => {
  const host = useRef(null);
  const svg = useMemo(() => avatarSvg(config, label), [config, label]);

  useEffect(() => {
    const el = host.current;
    if (!el || still || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const head = el.querySelector('.av-head');
    const body = el.querySelector('.av-body');
    const eyes = el.querySelector('.av-eyes');
    const pupils = el.querySelector('.av-pupils');
    if (!head || !body || !eyes || !pupils) return undefined;

    const target = { x: 0, y: 0 };
    const cur = { x: 0, y: 0 };
    let visible = false;
    let raf = 0;
    let blinkT = 0;
    let last = performance.now();
    let nextBlink = 1.5 + Math.random() * 3;
    let t = Math.random() * 10;

    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height * 0.45;
      target.x = Math.max(-1, Math.min(1, (e.clientX - cx) / (window.innerWidth * 0.45)));
      target.y = Math.max(-1, Math.min(1, (e.clientY - cy) / (window.innerHeight * 0.45)));
    };
    const frame = (now) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      t += dt;
      const k = 1 - Math.exp(-dt * 7);
      cur.x += (target.x - cur.x) * k;
      cur.y += (target.y - cur.y) * k;
      const breathe = Math.sin(t * 1.9) * 1.1;
      body.setAttribute('transform', `translate(0 ${breathe.toFixed(2)})`);
      head.setAttribute('transform', `translate(${(cur.x * 3).toFixed(2)} ${(cur.y * 2 - breathe * 0.3).toFixed(2)}) rotate(${(cur.x * 4).toFixed(2)} 100 135)`);
      pupils.setAttribute('transform', `translate(${(cur.x * 2.6).toFixed(2)} ${(cur.y * 1.8).toFixed(2)})`);
      nextBlink -= dt;
      if (nextBlink <= 0) {
        blinkT = 0.14;
        nextBlink = 2.2 + Math.random() * 3.8;
      }
      if (blinkT > 0) blinkT -= dt;
      eyes.style.transform = blinkT > 0 ? 'scaleY(0.12)' : '';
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
  }, [svg, still]);

  // Markup is built from validated values only (see normalizeAvatar)
  return <div ref={host} className={className} dangerouslySetInnerHTML={{ __html: svg }} />;
};
