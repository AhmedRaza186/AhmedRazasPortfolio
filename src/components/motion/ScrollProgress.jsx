import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLocation } from 'react-router-dom';

gsap.registerPlugin(ScrollTrigger);

/** Thin accent bar at the top of the viewport that fills as the page is read. */
export const ScrollProgress = () => {
  const barRef = useRef(null);
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        barRef.current,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: { trigger: document.documentElement, start: 0, end: 'max', scrub: 0.3 },
        }
      );
    });
    // Page height changes after route content mounts.
    const id = setTimeout(() => ScrollTrigger.refresh(), 600);
    return () => {
      clearTimeout(id);
      ctx.revert();
    };
  }, [pathname]);

  return (
    <div className="fixed top-0 left-0 right-0 h-[2px] z-[9000] pointer-events-none" aria-hidden="true">
      <div ref={barRef} className="h-full w-full origin-left bg-[var(--color-accent)] scale-x-0" />
    </div>
  );
};
