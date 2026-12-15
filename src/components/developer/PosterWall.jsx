import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { handle, hashOf, seeded } from './cardLinks';
import { SoftImg } from '../ui/Loading';

/*
 * The brick wall. Every approved card is a paper poster hung from one pin, and
 * wind moves across the wall from the left: each poster is a small damped
 * pendulum, so it lags, overshoots and settles like paper. Moving the pointer
 * quickly past a poster pushes it; resting on one holds it still to read.
 * BrickWall is the wall with its wind; PosterWall is the public one.
 * PosterWall props: cards, me (my own poster), pending (the visitor's, not approved yet),
 * loading (the cards are still on their way), ownId, onPin (the blank poster was clicked; omit to hide it)
 */

const MONO = 'font-mono';
const BRICK = '/assets/developer/brick.webp'; // one seamless 1024x576 tile
const FIRST = 13; // posters shown before "Show all"
const PAPERS = ['#f4efe3', '#ece5d4', '#f7f4ec', '#e6e3da'];
const PINS = ['#e23b2e', '#3157ff', '#f0b323', '#f2f0ea', '#1f9d61'];

export const Strip = ({ weeks, className = '' }) => {
  const max = Math.max(1, ...weeks);
  return (
    <svg viewBox={`0 0 ${weeks.length * 4} 24`} preserveAspectRatio="none" className={`w-full h-7 ${className}`} aria-hidden="true">
      {weeks.map((n, i) => {
        const h = n ? 3 + (n / max) * 21 : 1;
        return <rect key={i} x={i * 4} y={24 - h} width="3" height={h} fill="currentColor" opacity={n ? 0.85 : 0.25} />;
      })}
    </svg>
  );
};

const lookOf = (id) => {
  const r = seeded(hashOf(id));
  return { tilt: (r() - 0.5) * 7, drop: Math.round(r() * 30), paper: PAPERS[Math.floor(r() * PAPERS.length)], pin: PINS[Math.floor(r() * PINS.length)] };
};

const useWind = (wall, count) => {
  useEffect(() => {
    const el = wall.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const items = [...el.querySelectorAll('[data-poster]')].map((node) => ({
      paper: node.querySelector('[data-paper]'),
      shadow: node.querySelector('[data-shadow]'),
      sheen: node.querySelector('[data-sheen]'),
      node,
      tilt: Number(node.dataset.tilt),
      phase: Number(node.dataset.phase),
      a: 0, v: 0, lift: 0, hold: 0, push: 0, x: 0, cx: 0, cy: 0,
    }));
    const measure = () => {
      items.forEach((p) => {
        p.cx = p.node.offsetLeft + p.node.offsetWidth / 2;
        p.cy = p.node.offsetTop + p.node.offsetHeight / 2;
        p.x = p.cx / el.offsetWidth;
      });
    };
    let raf = 0;
    let last = 0;
    let t = 0;
    const tick = (now) => {
      const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
      last = now;
      t += dt;
      for (const p of items) {
        const breeze = Math.sin(t * 1.1 - p.x * 3 + p.phase * 0.5) * 9 + Math.sin(t * 2.7 - p.x * 5 + p.phase) * 6;
        const gust = Math.max(0, Math.sin(t * 0.55 - p.x * 1.6)) ** 8;
        const held = p.node.matches(':hover, :focus-within') ? 1 : 0;
        p.hold += (held - p.hold) * Math.min(1, dt * 7);
        const wind = (breeze + gust * (25 + Math.sin(t * 13 + p.phase * 3) * 22)) * (1 - p.hold) + p.push;
        p.push *= 1 - Math.min(1, dt * 5);
        p.v += (wind - p.a * 15 - p.v * (1.9 + p.hold * 6)) * dt;
        p.a += p.v * dt;
        // gusts and swinging lift the loose bottom edge off the bricks
        const want = (3 + gust * 17 + Math.abs(p.v) * 1.1) * (1 - p.hold * 0.8);
        p.lift += (Math.min(26, want) - p.lift) * Math.min(1, dt * 5);
        const rest = p.tilt * (1 - p.hold * 0.6);
        p.paper.style.transform = `perspective(900px) rotateX(${p.lift.toFixed(2)}deg) rotateY(${(p.v * 0.5).toFixed(2)}deg) rotate(${(rest + p.a).toFixed(2)}deg) skewX(${(-p.v * 0.22).toFixed(2)}deg)`;
        p.shadow.style.transform = `translate(${(5 + p.lift * 0.35).toFixed(1)}px, ${(7 + p.lift * 0.8).toFixed(1)}px) rotate(${(rest + p.a * 0.9).toFixed(2)}deg)`;
        p.sheen.style.opacity = Math.min(1, p.lift / 22).toFixed(2);
      }
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (!e.isIntersecting) return;
      measure();
      last = performance.now();
      raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const onMove = (e) => {
      if (e.pointerType === 'touch' || !e.movementX) return;
      const w = el.getBoundingClientRect();
      const x = e.clientX - w.left;
      const y = e.clientY - w.top;
      items.forEach((p) => {
        const near = 1 - Math.hypot(x - p.cx, (y - p.cy) * 0.7) / 300;
        // the paper hangs, so a push to the right swings the bottom right (negative angle)
        if (near > 0) p.push = Math.max(-70, Math.min(70, p.push - e.movementX * near * 1.1));
      });
    };
    // sent when a poster tears off: everything near it gets hit, nearest hardest
    const onGust = (e) => {
      const x = e.detail.x - el.getBoundingClientRect().left;
      items.forEach((p) => { p.push = -95 / (1 + Math.abs(p.cx - x) / 420); });
    };
    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('gust', onGust);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('gust', onGust);
    };
  }, [wall, count]);
};

// When a poster leaves, the ones after it slide into their new places
const useSlide = (wall, key) => {
  const was = useRef(new Map());
  useLayoutEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const now = new Map();
    wall.current.querySelectorAll('[data-card]').forEach((li) => {
      const at = [li.offsetLeft, li.offsetTop];
      now.set(li.dataset.card, at);
      const old = was.current.get(li.dataset.card);
      if (calm || !old || (old[0] === at[0] && old[1] === at[1])) return;
      li.animate([{ transform: `translate(${old[0] - at[0]}px, ${old[1] - at[1]}px)` }, { transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.22,1,.36,1)' });
    });
    was.current = now;
  }, [wall, key]);
};

const Poster = ({ id, fresh, children }) => {
  const look = lookOf(id);
  return (
    <li data-poster data-card={id} data-tilt={look.tilt} data-phase={(hashOf(id) % 628) / 100} className={`relative hover:z-10 focus-within:z-10 ${fresh ? 'dv-pinned' : ''}`} style={{ marginTop: look.drop }}>
      <div data-shadow aria-hidden="true" className="absolute inset-1 bg-black/60 blur-[7px] origin-top will-change-transform" style={{ transform: `translate(5px, 8px) rotate(${look.tilt}deg)` }} />
      <div data-paper className="relative origin-top text-[#171614] will-change-transform" style={{ background: look.paper, transform: `rotate(${look.tilt}deg)`, transformOrigin: '50% 10px' }}>
        {children}
        <div data-sheen aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-20 bg-[linear-gradient(to_bottom,transparent_45%,rgba(0,0,0,.05)_62%,rgba(255,255,255,.28)_80%,rgba(0,0,0,.2))]" />
        <span data-pin aria-hidden="true" className="absolute left-1/2 top-[3px] -ml-2 w-4 h-4 rounded-full shadow-[2px_4px_4px_rgba(0,0,0,.45)]"
          style={{ background: `radial-gradient(circle at 35% 30%, #fff9 0 12%, transparent 38%), ${look.pin}` }} />
      </div>
    </li>
  );
};

const initials = (n) => n.split(/\s+/).map((w) => [...w][0]).filter(Boolean).slice(0, 2).join('').toUpperCase();
const linkCls = 'py-1 -my-1 max-w-full truncate underline decoration-[#171614]/30 underline-offset-4 hover:decoration-[#171614]';

export const CardPoster = ({ c, note, fresh, children }) => {
  const gh = c.github && handle.github(c.github);
  const ig = c.instagram && handle.instagram(c.instagram);
  return (
    <Poster id={c.id} fresh={fresh}>
      <div className="p-2.5 pt-6 md:p-3 md:pt-7">
        {c.photoUrl ? (
          <SoftImg src={c.photoUrl} alt={c.name} width="480" height="480" loading="lazy" decoding="async" draggable="false" className="w-full aspect-square object-cover bg-black/10" />
        ) : (
          <div aria-hidden="true" className="w-full aspect-square grid place-items-center bg-[#171614] text-[#f4efe3] font-display font-medium text-[clamp(3.5rem,7vw,6rem)] leading-none tracking-[-0.06em]">{initials(c.name)}</div>
        )}
        <div className="mt-3 font-display font-medium text-[clamp(1.2rem,1.9vw,1.6rem)] leading-[1.02] tracking-[-0.035em] break-words">{c.name}</div>
        <div className={`mt-2 flex flex-wrap gap-x-3 gap-y-1 ${MONO} text-[11.5px] text-[#4d4840]`}>
          {gh && <a className={linkCls} href={c.github} target="_blank" rel="noopener noreferrer nofollow">@{gh}</a>}
          {c.linkedin && <a className={linkCls} href={c.linkedin} target="_blank" rel="noopener noreferrer nofollow">LinkedIn</a>}
          {c.instagram && <a className={linkCls} href={c.instagram} target="_blank" rel="noopener noreferrer nofollow" aria-label={`${c.name} on Instagram, ${ig}`}>Instagram</a>}
        </div>
        {Array.isArray(c.weeks) && c.weeks.length > 0 && <Strip weeks={c.weeks} className="mt-3 h-5 text-[#2443d8]" />}
        {note && <div className={`mt-2.5 ${MONO} text-[11px] leading-snug text-[#2443d8]`}>{note}</div>}
        {children}
      </div>
    </Poster>
  );
};

// Blank sheets holding the places of cards that are still loading
export const PosterSkeletons = ({ count = 3 }) => Array.from({ length: count }, (_, i) => (
  <Poster key={`sk${i}`} id={`loading-${i}`}>
    <div aria-hidden="true" className="p-2.5 pt-6 md:p-3 md:pt-7">
      <div className="sk w-full aspect-square" />
      <div className="sk mt-3 h-5 w-3/4" />
      <div className="sk mt-2.5 h-3 w-1/2" />
      <div className="sk mt-3 h-5 w-full" />
    </div>
  </Poster>
));

// layoutKey: changes whenever a poster is added or removed
export const BrickWall = ({ layoutKey, title, side, className = '', children, after }) => {
  const wall = useRef(null);
  const [tile, setTile] = useState(false);
  useWind(wall, layoutKey);
  useSlide(wall, layoutKey);

  // Paint the bricks shortly before the wall comes into view
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      setTile(true);
    }, { rootMargin: '900px' });
    io.observe(wall.current);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wall} data-wall className={`relative isolate overflow-hidden bg-[#6b4034] ${className}`} style={tile ? { backgroundImage: `url(${BRICK})`, backgroundSize: '768px 432px' } : undefined}>
      {/* light from the upper left; night in the dark theme */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(120%_90%_at_25%_0%,rgba(255,214,170,.16),rgba(0,0,0,.12)_45%,rgba(0,0,0,.5))]" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[#07080c] opacity-0 dark:opacity-60 transition-opacity duration-700" />
      <div className="max-w-[1320px] mx-auto px-5 md:px-10 pt-12 md:pt-16 pb-20 md:pb-24">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 text-[#f6efe0] [text-shadow:0_2px_6px_rgba(0,0,0,.45)]">
          <h3 className="font-display font-medium text-[clamp(2.4rem,5vw,4.5rem)] leading-none tracking-[-0.045em]">{title}</h3>
          <span className="text-[15px]">{side}</span>
        </div>
        <ul className="mt-8 md:mt-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 items-start gap-x-5 gap-y-8 md:gap-x-9 md:gap-y-10">
          {children}
        </ul>
        {after}
      </div>
    </div>
  );
};

export const PosterWall = ({ cards, me, pending, loading, ownId, onPin }) => {
  const [all, setAll] = useState(false);
  const list = (cards || []).filter((c) => c.id !== pending?.id);
  const shown = all ? list : list.slice(0, FIRST);
  return (
    <BrickWall
      className="mt-16 md:mt-24"
      layoutKey={`${shown.map((c) => c.id)}|${pending?.id || ''}|${!!onPin}|${!!loading}`}
      title="The wall"
      side={loading ? 'Getting the posters…' : list.length ? `${list.length} developer${list.length > 1 ? 's' : ''} pinned up so far` : 'Plenty of brick left. Yours could be first.'}
      after={!all && list.length > FIRST && (
          <div className="mt-12 text-center">
            <button type="button" onClick={() => setAll(true)} className="px-6 h-12 bg-[#f4efe3] text-[#171614] text-[15px] font-medium hover:bg-white transition-colors active:scale-[0.97]">Show all {list.length} posters</button>
          </div>
        )}
    >
      <CardPoster c={me} />
      {pending && <CardPoster key={pending.id} c={pending} fresh note={pending.status === 'held' ? 'Not public. Only you can see this.' : 'Waiting for approval. Only you can see this.'} />}
      {loading && <PosterSkeletons />}
      {shown.map((c) => <CardPoster key={c.id} c={c} note={c.id === ownId ? 'This one is yours.' : ''} />)}
      {onPin && (
        <Poster id="blank-poster">
          <button type="button" onClick={onPin} className="group block w-full text-left p-2.5 pt-6 md:p-3 md:pt-7">
            <span className="grid place-items-center w-full aspect-square border-2 border-dashed border-[#171614]/35 group-hover:border-[#2443d8] transition-colors">
              <span aria-hidden="true" className="font-display text-[3.5rem] leading-none text-[#171614]/60 group-hover:text-[#2443d8] transition-colors">+</span>
            </span>
            <span className="block mt-3 font-display font-medium text-[clamp(1.2rem,1.9vw,1.6rem)] leading-[1.02] tracking-[-0.035em]">Your poster here</span>
            <span className="block mt-2 text-[13px] leading-snug text-[#4d4840]">Fill in the card above and I'll pin it.</span>
          </button>
        </Poster>
      )}
    </BrickWall>
  );
};
