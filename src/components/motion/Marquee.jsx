import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Infinite marquee that follows the scroll: it speeds up with scroll velocity
 * and flips direction when the reader scrolls back up.
 */
export const Marquee = ({ items, duration = 40, reverse = false, className = '', itemClassName = '', separator = '✦' }) => {
  const rootRef = useRef(null);
  const trackRef = useRef(null);

  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const base = reverse ? -1 : 1;
    const ctx = gsap.context(() => {
      const tween = gsap
        .to(trackRef.current, { xPercent: -50, duration, ease: 'none', repeat: -1 })
        .totalProgress(0.5);
      tween.timeScale(base);

      ScrollTrigger.create({
        trigger: rootRef.current,
        start: 'top bottom',
        end: 'bottom top',
        onToggle: (self) => (self.isActive ? tween.resume() : tween.pause()),
        onUpdate: (self) => {
          const dir = self.direction * base;
          const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 350, 6);
          gsap.to(tween, {
            timeScale: dir * boost,
            duration: 0.25,
            overwrite: true,
            onComplete: () => gsap.to(tween, { timeScale: dir, duration: 1.2, ease: 'power2.out' }),
          });
        },
      });
    }, rootRef);
    return () => ctx.revert();
  }, [duration, reverse]);

  const row = (copy) =>
    items.map((item, i) => (
      <span key={`${copy}-${i}`} className={`flex items-center shrink-0 ${itemClassName}`} aria-hidden={copy > 0 || undefined}>
        <span>{item}</span>
        <span className="mx-[0.6em] text-[var(--color-accent)] text-[0.45em]">{separator}</span>
      </span>
    ));

  return (
    <div ref={rootRef} className={`overflow-hidden select-none ${className}`}>
      <div ref={trackRef} className="flex w-max whitespace-nowrap will-change-transform">
        {row(0)}
        {row(1)}
      </div>
    </div>
  );
};
