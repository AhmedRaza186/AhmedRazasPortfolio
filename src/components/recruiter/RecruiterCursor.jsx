import { useEffect, useRef } from 'react';
import gsap from 'gsap';

/**
 * The recruiter persona's cursor: a dot that sits exactly on the pointer and a ring that trails it.
 * Both draw in "difference" blend, so they read on the dark Experience band and the light canvas alike.
 * The ring changes with what it is over:
 *   link   - a solid disc that inverts what is under it
 *   big    - a large lens over display headings
 *   label  - an accent pill with the element's data-cursor text ("OPEN", "VIEW")
 *   text   - a thin caret in inputs
 * Styles live in index.css under .rc-ring / .rc-dot.
 */
const STATE = (t) => {
  if (!t?.closest) return '';
  if (t.closest('[data-cursor]')) return 'label';
  if (t.closest('input, textarea, select, [contenteditable="true"]')) return 'text';
  if (t.closest('a, button, [role="button"], label, summary, .cursor-pointer')) return 'link';
  if (t.closest('h1, h2, [data-cursor-big]')) return 'big';
  return '';
};

export const RecruiterCursor = () => {
  const ringRef = useRef(null);
  const skinRef = useRef(null);
  const dotRef = useRef(null);
  const labelRef = useRef(null);

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const ring = ringRef.current;
    const skin = skinRef.current;
    const dot = dotRef.current;
    const label = labelRef.current;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    gsap.set([ring, dot], { opacity: 0 });
    const lag = calm ? 0.01 : 0.45;
    const rx = gsap.quickTo(ring, 'x', { duration: lag, ease: 'power3.out' });
    const ry = gsap.quickTo(ring, 'y', { duration: lag, ease: 'power3.out' });
    const dx = gsap.quickTo(dot, 'x', { duration: 0.06, ease: 'power2.out' });
    const dy = gsap.quickTo(dot, 'y', { duration: 0.06, ease: 'power2.out' });
    const press = gsap.quickTo(ring, 'scale', { duration: 0.25, ease: 'power3.out' });

    let shown = false;
    let state = '';
    let last = { x: 0, y: 0, t: performance.now() };

    const show = (on) => {
      if (on === shown) return;
      shown = on;
      gsap.to([ring, dot], { opacity: on ? 1 : 0, duration: 0.25, overwrite: 'auto' });
    };

    const setState = (target) => {
      const next = STATE(target);
      const text = next === 'label' ? target.closest('[data-cursor]').getAttribute('data-cursor') : '';
      if (next === state && label.textContent === text) return;
      state = next;
      ring.dataset.state = next;
      dot.dataset.state = next;
      label.textContent = text;
      if (next) gsap.to(skin, { scaleX: 1, scaleY: 1, rotate: 0, duration: 0.3, overwrite: 'auto' });
    };

    const move = (e) => {
      show(true);
      rx(e.clientX);
      ry(e.clientY);
      dx(e.clientX);
      dy(e.clientY);
      // squash and stretch along the direction of travel, only in the plain ring state
      const now = performance.now();
      const vx = e.clientX - last.x;
      const vy = e.clientY - last.y;
      const speed = Math.hypot(vx, vy) / Math.max(8, now - last.t);
      last = { x: e.clientX, y: e.clientY, t: now };
      if (!calm && !state) {
        const k = Math.min(speed * 0.18, 0.45);
        gsap.to(skin, { scaleX: 1 + k, scaleY: 1 - k * 0.6, rotate: (Math.atan2(vy, vx) * 180) / Math.PI, duration: 0.2, ease: 'power2.out', overwrite: 'auto' });
        gsap.to(skin, { scaleX: 1, scaleY: 1, duration: 0.5, delay: 0.12, ease: 'power3.out' });
      }
    };

    const over = (e) => setState(e.target);
    // Leaving the window, or into an iframe (the showcase screen), stops our events: hide rather than freeze
    const out = (e) => { if (!e.relatedTarget || e.relatedTarget.tagName === 'IFRAME') show(false); };
    const down = () => press(0.82);
    const up = () => press(1);

    document.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerover', over, { passive: true });
    document.addEventListener('pointerout', out, { passive: true });
    document.addEventListener('pointerdown', down, { passive: true });
    document.addEventListener('pointerup', up, { passive: true });
    return () => {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerover', over);
      document.removeEventListener('pointerout', out);
      document.removeEventListener('pointerdown', down);
      document.removeEventListener('pointerup', up);
      gsap.killTweensOf([ring, dot, skin]);
    };
  }, []);

  return (
    <>
      <div ref={ringRef} className="rc-ring" data-state="" aria-hidden="true">
        <div ref={skinRef} className="rc-skin" />
        <span ref={labelRef} className="rc-label" />
      </div>
      <div ref={dotRef} className="rc-dot" data-state="" aria-hidden="true"><i /></div>
    </>
  );
};
