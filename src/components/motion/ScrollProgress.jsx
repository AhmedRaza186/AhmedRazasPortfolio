import { useEffect, useRef } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLocation } from 'react-router-dom';

/** Thin accent bar at the top of the viewport that fills as the page is read. */
export const ScrollProgress = () => {
  const barRef = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    let frame = 0;
    const draw = () => {
      frame = 0;
      const room = document.documentElement.scrollHeight - window.innerHeight;
      if (barRef.current) barRef.current.style.transform = `scaleX(${room > 0 ? Math.min(1, Math.max(0, window.scrollY / room)) : 0})`;
    };
    const ask = () => { frame ||= requestAnimationFrame(draw); };
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    // Page height changes after route content mounts.
    const id = setTimeout(() => { ScrollTrigger.refresh(); ask(); }, 600);
    return () => {
      clearTimeout(id);
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', ask);
    };
  }, [pathname]);

  return (
    <div className="fixed top-0 left-0 right-0 h-[2px] z-[9000] pointer-events-none" aria-hidden="true">
      <div ref={barRef} className="h-full w-full origin-left bg-[var(--color-accent)] transition-transform duration-200 ease-out" style={{ transform: 'scaleX(0)' }} />
    </div>
  );
};
