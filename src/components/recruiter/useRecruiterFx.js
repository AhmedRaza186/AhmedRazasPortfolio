import { useEffect } from 'react';
import gsap from 'gsap';

/**
 * Pointer effects for the recruiter home, delegated from one listener:
 *   .fx-spot  - a soft accent light that follows the pointer inside the element (CSS in index.css)
 *   .fx-tilt  - leans towards the pointer in 3D; data-tilt sets the most it leans, in degrees
 * Desktop pointers only, and nothing at all with reduced motion.
 */
export const useRecruiterFx = () => {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let tilted = null;

    const settle = (el) => gsap.to(el, { rotateX: 0, rotateY: 0, duration: 0.7, ease: 'power3.out', overwrite: 'auto' });

    const move = (e) => {
      const t = e.target;
      if (!t?.closest) return;
      const spot = t.closest('.fx-spot');
      if (spot) {
        const r = spot.getBoundingClientRect();
        spot.style.setProperty('--mx', `${e.clientX - r.left}px`);
        spot.style.setProperty('--my', `${e.clientY - r.top}px`);
      }
      const tilt = t.closest('.fx-tilt');
      if (tilt !== tilted) {
        if (tilted) settle(tilted);
        tilted = tilt;
      }
      if (tilt) {
        const r = tilt.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        const max = Number(tilt.dataset.tilt || 6);
        gsap.to(tilt, { rotateY: px * max, rotateX: -py * max, transformPerspective: 1000, duration: 0.5, ease: 'power2.out', overwrite: 'auto' });
      }
    };
    const leave = () => { if (tilted) settle(tilted); tilted = null; };

    document.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    return () => {
      document.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
      if (tilted) gsap.set(tilted, { rotateX: 0, rotateY: 0 });
    };
  }, []);
};
