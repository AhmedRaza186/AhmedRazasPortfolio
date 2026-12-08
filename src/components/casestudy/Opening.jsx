import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Wallpaper } from '../os/Wallpaper';
import { Laptop } from './Laptop';

gsap.registerPlugin(ScrollTrigger);

const clamp = (n) => Math.min(1, Math.max(0, n));
const ease = (n) => n * n * (3 - 2 * n);
const OPEN = 1; // screens of scrolling to open the laptop
const EACH = 0.8; // and to look at one screenshot
const MOVE = 0.35; // the part of that spent sliding to the next

// Full-page captures get panned; small crops and very wide ones are shown whole
const fit = (e) => {
  const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
  const kind = w > 1000 && h / w > 0.8 ? 'tall' : w < 1200 || w / h > 1.9 || e.currentTarget.src.endsWith('.svg') ? 'whole' : 'fill';
  e.currentTarget.dataset.fit = kind;
};

export const Shot = ({ src, alt }) => (
  <img
    src={src}
    alt={alt}
    ref={(el) => {
      if (el?.complete && el.naturalWidth) fit({ currentTarget: el });
    }}
    onLoad={fit}
    className="block w-full h-full object-cover object-top data-[fit=tall]:h-auto data-[fit=whole]:object-contain data-[fit=whole]:object-center"
  />
);

// The laptop opens as you scroll, comes close, and shows the project screen by screen
export const Opening = ({ title, shots, children }) => {
  const [calm] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const track = useRef(null);
  const stage = useRef(null);
  const copy = useRef(null);
  const laptop = useRef(null);
  const strip = useRef(null);
  const [at, setAt] = useState(null);
  const n = shots.length;
  const tour = OPEN + n * EACH - MOVE * EACH;

  useLayoutEffect(() => {
    if (calm) return;
    let size;
    let progress = 0;
    const intro = { lid: 86 };

    const draw = () => {
      const s = progress * tour;
      const o = ease(clamp(s / OPEN));
      const { start, drop } = size;
      laptop.current.style.setProperty('--lid', intro.lid * (1 - o));
      laptop.current.style.transform = `translateY(${drop * (1 - o)}px) scale(${start + (1 - start) * o})`;
      const gone = clamp(s / (OPEN * 0.5));
      copy.current.style.opacity = 1 - gone;
      copy.current.style.transform = `translateY(${-60 * gone}px)`;
      copy.current.style.visibility = gone === 1 ? 'hidden' : '';

      const f = Math.max(0, (s - OPEN) / EACH);
      const i = Math.min(n - 1, Math.floor(f));
      const rest = f - i;
      const slide = i < n - 1 ? ease(clamp((rest - (1 - MOVE)) / MOVE)) : 0;
      strip.current.style.transform = `translateX(${-(i + slide) * 100}%)`;
      const img = strip.current.children[i].firstElementChild;
      if (img.dataset.fit === 'tall') {
        const extra = img.offsetHeight - strip.current.offsetHeight;
        img.style.transform = `translateY(${-Math.min(extra, strip.current.offsetHeight * 2.5) * ease(clamp(rest / (1 - MOVE)))}px)`;
      }
      setAt(o < 1 ? null : Math.round(i + slide));
    };

    const measure = () => {
      const { clientWidth: w, clientHeight: h } = stage.current;
      const wide = Math.min(w * 0.94, ((h - 215) * 16) / 9);
      const tall = (wide * 9) / 16;
      const top = (h - tall) / 2 + 28;
      Object.assign(laptop.current.style, { width: `${wide}px`, top: `${top}px`, left: `${(w - wide) / 2}px` });
      const room = h - (copy.current.offsetTop + copy.current.offsetHeight); // what's left under the words
      size = { start: Math.min(w < 768 ? 1 : 0.72, Math.max(0.5, (room * 1.25) / tall)), drop: h * (w < 768 ? 0.78 : 0.9) - (top + tall) };
      draw();
    };

    measure();
    const st = ScrollTrigger.create({
      trigger: track.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        progress = self.progress;
        draw();
      },
    });
    const tween = gsap.to(intro, { lid: 48, duration: 1.6, delay: 0.5, ease: 'power3.out', onUpdate: draw });
    const ro = new ResizeObserver(measure);
    ro.observe(stage.current);
    return () => {
      st.kill();
      tween.kill();
      ro.disconnect();
    };
  }, [calm, n, tour]);

  if (calm)
    return (
      <section className="relative isolate pt-36 pb-20 bg-[#171638]">
        <div className="absolute inset-0 -z-10"><Wallpaper /></div>
        <div className="px-5">{children}</div>
        <ul className="mt-14 mx-auto max-w-5xl px-5 grid gap-6">
          {shots.map((src, i) => (
            <li key={src} className="aspect-video overflow-hidden rounded-xl bg-[#14161f]"><Shot src={src} alt={`${title}, screen ${i + 1} of ${n}`} /></li>
          ))}
        </ul>
      </section>
    );

  return (
    <section ref={track} className="relative" style={{ height: `${(tour + 1) * 100}svh` }}>
      <div ref={stage} className="sticky top-0 h-[100svh] min-h-[560px] overflow-hidden [perspective:2000px] [perspective-origin:50%_35%]">
        <Wallpaper />
        <div ref={copy} className="absolute z-10 inset-x-0 top-24 md:top-28 px-5">{children}</div>
        <div ref={laptop} className="absolute origin-bottom [transform-style:preserve-3d]">
          <Laptop>
            <div ref={strip} className="flex w-full h-full will-change-transform">
              {shots.map((src, i) => (
                <div key={src} className="w-full h-full shrink-0 overflow-hidden bg-[#14161f]"><Shot src={src} alt={`${title}, screen ${i + 1} of ${n}`} /></div>
              ))}
            </div>
          </Laptop>
        </div>
        {n > 1 && at !== null && (
          <p className="absolute top-[104px] inset-x-0 z-10 text-center text-sm text-white tabular-nums">{title}, screen {at + 1} of {n}</p>
        )}
      </div>
    </section>
  );
};
