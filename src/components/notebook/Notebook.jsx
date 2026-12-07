import React, { useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const FONT_HREF =
  'https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&family=Kalam:wght@300;400;700&display=swap';

const loadFonts = () => {
  if (typeof document === 'undefined') return Promise.resolve();
  if (!document.getElementById('nb-fonts')) {
    const link = document.createElement('link');
    link.id = 'nb-fonts';
    link.rel = 'stylesheet';
    link.href = FONT_HREF;
    document.head.appendChild(link);
  }
  const ready = Promise.all([
    document.fonts.load('700 40px Caveat'),
    document.fonts.load('400 18px Kalam'),
  ]).catch(() => {});
  return Promise.race([ready, new Promise((r) => setTimeout(r, 1800))]);
};

const reduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* A ballpoint pen; its tip sits at the wrapper's origin. */
const Pen = () => (
  <svg width="16" height="72" viewBox="0 0 16 72" className="block -mt-[72px] -ml-[8px] origin-bottom rotate-[32deg] drop-shadow-[2px_6px_4px_rgba(0,0,0,0.18)]">
    <path d="M3 14h10v40H3z" fill="#e8ecf3" />
    <path d="M7.2 14h1.6v40H7.2z" fill="#2747b8" opacity=".85" />
    <path d="M3 14h10v40H3z" fill="none" stroke="#9aa6ba" strokeWidth=".8" />
    <path d="M3 54h10l-4.2 14.5h-1.6z" fill="#cfd5df" stroke="#9aa6ba" strokeWidth=".6" />
    <circle cx="8" cy="70" r="1.3" fill="#1b2f7a" />
    <rect x="2.5" y="1" width="11" height="17" rx="2.5" fill="#2747b8" />
    <rect x="11.5" y="3" width="2.4" height="22" rx="1.2" fill="#1d3796" />
  </svg>
);

/**
 * Text written word by word by a moving pen.
 * queue: from createWriteQueue(), shared by a page so several Handwrites write one after another.
 */
export const Handwrite = ({
  text,
  as: Tag = 'span',
  className = '',
  trigger = 'mount',
  delay = 0,
  speed = 0.05,
  underline = null, // 'single' | 'double'
  lineColor = '#e0525a',
  queue = null,
  ...rest
}) => {
  const ref = useRef(null);
  const words = String(text).split(/\s+/).filter(Boolean);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ws = el.querySelectorAll('.hw-w');
    const pen = el.querySelector('.hw-pen');
    const lines = el.querySelectorAll('.hw-line path');
    if (reduced()) {
      gsap.set(pen, { autoAlpha: 0 });
      return;
    }
    gsap.set(ws, { clipPath: 'inset(-30% 100% -40% -12%)' });
    gsap.set(lines, { strokeDashoffset: 1 });
    gsap.set(pen, { autoAlpha: 0 });

    let tl;
    let st;
    let dead = false;

    const build = () => {
      tl = gsap.timeline({ paused: true });
      let right = 0;
      ws.forEach((w) => {
        const x = w.offsetLeft;
        const y = w.offsetTop + w.offsetHeight * 0.78;
        const d = Math.max(0.14, w.textContent.length * speed);
        right = Math.max(right, x + w.offsetWidth);
        tl.set(pen, { x, y, autoAlpha: 1 })
          .to(w, { clipPath: 'inset(-30% -20% -40% -12%)', duration: d, ease: 'none' })
          .to(pen, { x: x + w.offsetWidth, duration: d, ease: 'none' }, '<')
          .to(pen, { rotation: 4, duration: d / 2, yoyo: true, repeat: 1, ease: 'sine.inOut' }, '<')
          .to({}, { duration: 0.05 });
      });
      const svg = el.querySelector('.hw-line');
      if (svg) {
        svg.style.width = `${right}px`;
        tl.to(lines, { strokeDashoffset: 0, duration: 0.45, ease: 'power1.inOut', stagger: 0.18 }, '+=0.05');
      }
      tl.to(pen, { autoAlpha: 0, y: '-=18', x: '+=10', duration: 0.35, ease: 'power2.out' });
      return tl;
    };

    const play = () =>
      loadFonts().then(() => {
        if (dead) return;
        return build().play().then(() => {});
      });

    const start = () => {
      if (queue) {
        queue.add(() => (dead ? null : play()));
      } else {
        play();
      }
    };

    let timer;
    if (trigger === 'scroll') {
      st = ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: start });
    } else if (queue) {
      // Take our place in the line now, so later scroll-triggered text waits for us.
      queue.add(() => new Promise((r) => { timer = setTimeout(r, delay * 1000); }));
      queue.add(() => (dead ? null : play()));
    } else {
      timer = setTimeout(start, delay * 1000);
    }

    return () => {
      dead = true;
      clearTimeout(timer);
      st?.kill();
      tl?.kill();
    };
  }, [text, trigger, delay, speed, queue]);

  return (
    <Tag ref={ref} aria-label={text} className={`relative ${className}`} {...rest}>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <React.Fragment key={i}>
            <span className="hw-w inline-block">{w}</span>
            {i < words.length - 1 ? ' ' : null}
          </React.Fragment>
        ))}
      </span>
      {underline && (
        <svg
          aria-hidden="true"
          className="hw-line absolute left-0 -bottom-1 h-3 w-full overflow-visible pointer-events-none"
          viewBox="0 0 200 12"
          preserveAspectRatio="none"
        >
          <path pathLength="1" strokeDasharray="1" d="M2 5 C 50 2, 120 7, 198 3" fill="none" stroke={lineColor} strokeWidth="2.2" strokeLinecap="round" />
          {underline === 'double' && (
            <path pathLength="1" strokeDasharray="1" d="M6 10 C 70 7, 140 11, 194 8" fill="none" stroke={lineColor} strokeWidth="1.8" strokeLinecap="round" />
          )}
        </svg>
      )}
      <span aria-hidden="true" className="hw-pen absolute left-0 top-0 z-10 pointer-events-none">
        <Pen />
      </span>
    </Tag>
  );
};

/** Keeps a block's height on the ruled grid, so the text after it lands on the lines. */
export const OnRule = ({ children, className = '', rule = 32, ...rest }) => {
  const outer = useRef(null);
  const inner = useRef(null);
  useEffect(() => {
    const o = outer.current;
    const i = inner.current;
    if (!o || !i) return;
    const fit = () => {
      o.style.height = `${Math.ceil(i.offsetHeight / rule) * rule}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(i);
    return () => ro.disconnect();
  }, [rule]);
  return (
    <div ref={outer} className={className} {...rest}>
      <div ref={inner}>{children}</div>
    </div>
  );
};

/** A sheet of ruled notebook paper with a red margin and punched holes. */
export const Paper = ({ children, className = '', ...rest }) => {
  useEffect(() => {
    loadFonts();
  }, []);
  return (
    <div className={`nb-paper relative rounded-[3px] ${className}`} {...rest}>
      <div aria-hidden="true" className="nb-holes absolute left-2 md:left-4 top-0 bottom-0 w-4" />
      <div aria-hidden="true" className="absolute top-0 bottom-0 left-[44px] md:left-[84px] w-[3px] border-x border-[#e0525a]/60" />
      <div className="relative pl-[58px] md:pl-[110px] pr-5 md:pr-14 pt-[64px] pb-[96px]">{children}</div>
    </div>
  );
};
