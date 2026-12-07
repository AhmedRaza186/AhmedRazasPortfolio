import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { useLenis } from 'lenis/react';
import { reels, instagramUrl } from '../../data/reels';
import { projects } from '../../data/projects';
import { usePersona } from '../../context/PersonaContext';
import { SplitText } from '../motion/SplitText';
import { TransitionLink } from '../ui/TransitionLink';

const BASE = '/assets/reels';
const canHover = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

// Filter groups, from the series name.
const groupOf = (r) => (r.series.startsWith('Chota Boss') ? 'Chota Boss' : r.series.startsWith('Qaafla') ? 'Qaafla' : 'Client builds');
const GROUPS = ['All', 'Client builds', 'Chota Boss', 'Qaafla'];
const GROUP_NOTE = {
  All: 'Every build, filmed as it happened.',
  'Client builds': 'Real businesses, from first message to live site.',
  'Chota Boss': 'A four-part series: one kid, one business, full software.',
  Qaafla: 'Building a COD logistics product in public, episode by episode.',
};

export const ReelPlayer = ({ reel, startLang, onClose, onStep }) => {
  const [lang, setLang] = useState(reel.en ? startLang : 'ur');
  const videoRef = useRef(null);
  const lenis = useLenis();
  const project = reel.project ? projects.find((p) => p.slug === reel.project) : null;

  useEffect(() => {
    lenis?.stop();
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onStep(1);
      if (e.key === 'ArrowLeft') onStep(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      lenis?.start();
      window.removeEventListener('keydown', onKey);
    };
  }, [lenis, onClose, onStep]);

  // Switching language keeps the playback position.
  const switchLang = (next) => {
    const t = videoRef.current?.currentTime || 0;
    setLang(next);
    requestAnimationFrame(() => {
      const nv = videoRef.current;
      if (!nv) return;
      const seek = () => {
        nv.currentTime = t;
        nv.play().catch(() => {});
      };
      if (nv.readyState >= 1) seek();
      else nv.addEventListener('loadedmetadata', seek, { once: true });
    });
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={reel.title}
      className="fixed inset-0 z-[9500] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
      data-lenis-prevent
    >
      <div className="relative flex flex-col items-center gap-4" onClick={(e) => e.stopPropagation()}>
        <div className="text-center text-white">
          <div className="font-meta text-[10px] tracking-widest text-white/50">{reel.series.toUpperCase()}</div>
          <div className="font-display text-lg md:text-xl tracking-tight">{reel.title}</div>
        </div>
        <video
          ref={videoRef}
          key={`${reel.slug}-${lang}`}
          src={`${BASE}/${reel.slug}.${lang}.mp4`}
          poster={`${BASE}/${reel.slug}.jpg`}
          controls
          autoPlay
          playsInline
          className="h-[min(72vh,820px)] aspect-[9/16] rounded-2xl bg-black shadow-2xl"
        >
          {lang === 'en' && <track kind="subtitles" srcLang="en" label="English" src={`${BASE}/${reel.slug}.en.vtt`} default />}
        </video>

        <div className="flex flex-wrap items-center justify-center gap-3 text-white">
          <button type="button" onClick={() => onStep(-1)} aria-label="Previous reel" className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20">◀</button>
          <div className="flex rounded-full bg-white/10 p-1 font-meta text-[11px] tracking-widest">
            <button type="button" onClick={() => lang !== 'ur' && switchLang('ur')} className={`px-3 py-1.5 rounded-full ${lang === 'ur' ? 'bg-white text-black' : 'text-white/70'}`}>URDU</button>
            <button
              type="button"
              disabled={!reel.en}
              onClick={() => lang !== 'en' && switchLang('en')}
              title={reel.en ? 'English dub' : 'English dub coming soon'}
              className={`px-3 py-1.5 rounded-full ${lang === 'en' ? 'bg-white text-black' : 'text-white/70'} disabled:opacity-40 disabled:cursor-not-allowed`}
            >
              ENGLISH{!reel.en && ' · SOON'}
            </button>
          </div>
          <button type="button" onClick={() => onStep(1)} aria-label="Next reel" className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20">▶</button>
        </div>
        {project && (
          <TransitionLink
            to={`/work/${project.slug}`}
            onClick={onClose}
            className="font-meta text-[11px] tracking-widest text-white/70 hover:text-white border-b border-white/25 hover:border-white pb-0.5"
          >
            SEE THE {project.title.toUpperCase()} CASE STUDY →
          </TransitionLink>
        )}
      </div>
      <button type="button" onClick={onClose} className="absolute top-5 right-6 font-meta text-xs tracking-widest text-white/70 hover:text-white">CLOSE ✕</button>
    </div>,
    document.body
  );
};

/**
 * One reel poster. On desktop, hovering plays the reel muted inside the card,
 * so visitors can skim the builds without opening anything.
 */
export const ReelCard = ({ reel, onOpen, dark = false, className = '' }) => {
  const videoRef = useRef(null);
  const [live, setLive] = useState(false);

  const start = () => {
    if (!canHover()) return;
    const v = videoRef.current;
    if (!v) return;
    if (!v.getAttribute('src')) v.src = `${BASE}/${reel.slug}.ur.mp4`;
    v.currentTime = 0;
    v.play().then(() => setLive(true)).catch(() => {});
  };
  const stop = () => {
    const v = videoRef.current;
    setLive(false);
    if (v && !v.paused) v.pause();
  };

  return (
    <button
      type="button"
      onClick={onOpen}
      onPointerEnter={start}
      onPointerLeave={stop}
      onFocus={start}
      onBlur={stop}
      aria-label={`Play: ${reel.title}`}
      className={`reel-card group block w-full text-left focus:outline-none ${className}`}
    >
      <div className={`relative aspect-[9/16] rounded-2xl overflow-hidden ${dark ? 'bg-white/5' : 'bg-[var(--color-elevated)]'} group-focus-visible:ring-2 ring-[var(--color-accent)] transition-transform duration-500 ease-out group-hover:-translate-y-1.5`}>
        <img src={`${BASE}/${reel.slug}.jpg`} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
        <video
          ref={videoRef}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${live ? 'opacity-100' : 'opacity-0'}`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/20" />

        <span className="hidden md:inline absolute top-3 left-3 max-w-[calc(100%-4.5rem)] truncate font-meta text-[10px] tracking-widest rounded-full bg-black/45 backdrop-blur-sm text-white/90 px-2.5 py-1">
          {reel.series.toUpperCase()}
        </span>
        <span className="absolute top-3 right-3 font-meta text-[9px] md:text-[10px] tracking-widest rounded-full bg-white/90 text-black px-2 py-1">
          {reel.en ? 'UR · EN' : 'UR'}
        </span>

        <div className="absolute inset-x-0 bottom-0 p-3.5 md:p-4 text-white">
          <div className="md:hidden font-meta text-[9px] tracking-widest text-white/60 mb-1">{reel.series.toUpperCase()}</div>
          <div className="font-display text-[15px] md:text-base leading-tight tracking-tight">{reel.title}</div>
          <div className="mt-2 flex items-center gap-2 font-meta text-[10px] tracking-widest text-white/70">
            <span className={`grid place-items-center w-6 h-6 rounded-full text-[9px] transition-colors duration-300 ${live ? 'bg-[var(--color-accent)] text-white' : 'bg-white text-black'}`}>▶</span>
            {live ? 'CLICK FOR SOUND' : 'WATCH'}
          </div>
        </div>
      </div>
    </button>
  );
};

const INITIAL = 10;

export const ReelsSection = () => {
  const { region } = usePersona();
  const [group, setGroup] = useState('All');
  const [showAll, setShowAll] = useState(false);
  const [open, setOpen] = useState(null);
  const gridRef = useRef(null);
  const seen = useRef(false);
  // English first for visitors outside Pakistan (once a dub exists).
  const startLang = region && region !== 'PK' ? 'en' : 'ur';

  const list = useMemo(() => (group === 'All' ? reels : reels.filter((r) => groupOf(r) === group)), [group]);
  const visible = showAll || group !== 'All' ? list : list.slice(0, INITIAL);
  const count = (g) => (g === 'All' ? reels.length : reels.filter((r) => groupOf(r) === g).length);

  const step = (dir) => setOpen((i) => (i + dir + list.length) % list.length);

  // Cards rise in when the grid first scrolls into view, then quickly on each filter change.
  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray('.reel-card');
      if (!seen.current) {
        gsap.from(cards, {
          y: 60, opacity: 0, duration: 0.9, stagger: 0.06, ease: 'power3.out',
          scrollTrigger: { trigger: gridRef.current, start: 'top 85%', once: true, onEnter: () => { seen.current = true; } },
        });
      } else {
        gsap.from(cards, { y: 24, opacity: 0, duration: 0.5, stagger: 0.04, ease: 'power2.out' });
      }
    }, gridRef);
    return () => ctx.revert();
  }, [group, showAll]);

  return (
    <section id="reels" className="py-20 md:py-28 bg-[var(--color-canvas)] border-t border-[var(--color-border-subtle)]">
      <div className="max-w-[1400px] mx-auto px-5 md:px-10">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
          <div>
            <div className="text-meta text-[var(--color-text-secondary)] flex items-center gap-3 mb-5">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] inline-block" />
              03 / BEHIND THE BUILDS
            </div>
            <SplitText
              as="h2"
              text="Watch it get built."
              className="font-display text-[clamp(3rem,7vw,6rem)] leading-[0.95] tracking-tight text-[var(--color-text-primary)]"
            />
          </div>
          <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="link-draw font-meta text-xs tracking-widest text-[var(--color-text-primary)] self-start md:self-auto">
            @THE_AHMED__RAZA ON INSTAGRAM ↗
          </a>
        </div>

        {/* Series filter */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8 md:mb-10">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Reel series">
            {GROUPS.map((g) => (
              <button
                key={g}
                type="button"
                role="tab"
                aria-selected={group === g}
                onClick={() => { setGroup(g); setShowAll(false); }}
                className={`font-body text-sm rounded-full px-4 py-2 border transition-colors duration-300 ${
                  group === g
                    ? 'bg-[var(--color-text-primary)] text-[var(--color-canvas)] border-[var(--color-text-primary)]'
                    : 'border-[var(--color-border-subtle)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:border-[var(--color-border-strong)]'
                }`}
              >
                {g} <span className="opacity-50 ml-0.5">{count(g)}</span>
              </button>
            ))}
          </div>
          <p className="font-body text-sm md:text-base text-[var(--color-text-secondary)]">{GROUP_NOTE[group]}</p>
        </div>

        <ul ref={gridRef} className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4" role="list">
          {visible.map((r) => (
            <li key={r.slug}>
              <ReelCard reel={r} onOpen={() => setOpen(list.indexOf(r))} />
            </li>
          ))}
        </ul>

        {group === 'All' && !showAll && list.length > INITIAL && (
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={() => setShowAll(true)}
              className="font-meta text-xs tracking-widest rounded-full border border-[var(--color-border-strong)] px-6 py-3 text-[var(--color-text-primary)] hover:bg-[var(--color-text-primary)] hover:text-[var(--color-canvas)] transition-colors duration-300"
            >
              SHOW ALL {list.length} REELS ↓
            </button>
          </div>
        )}
      </div>
      {open !== null && list[open] && (
        <ReelPlayer reel={list[open]} startLang={startLang} onClose={() => setOpen(null)} onStep={step} key={list[open].slug} />
      )}
    </section>
  );
};
