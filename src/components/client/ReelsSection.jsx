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

/** Small animated bars shown next to the reel that is playing. */
const Equalizer = ({ className = '' }) => (
  <span className={`inline-flex items-end gap-[2px] h-3 ${className}`} aria-hidden="true">
    {[0, 0.2, 0.4].map((d) => (
      <span key={d} className="eq-bar w-[3px] h-full rounded-full bg-[var(--color-accent)]" style={{ animationDelay: `${d}s` }} />
    ))}
  </span>
);

/**
 * "Now playing" reels: a phone on the left plays the selected reel (muted until
 * the visitor unmutes), a playlist on the right picks what plays next.
 */
export const ReelsSection = () => {
  const { region } = usePersona();
  const [group, setGroup] = useState('All');
  const [activeSlug, setActiveSlug] = useState(reels[0].slug);
  const [muted, setMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const [inView, setInView] = useState(false);
  const [open, setOpen] = useState(null);
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  // English first for visitors outside Pakistan (once a dub exists).
  const startLang = region && region !== 'PK' ? 'en' : 'ur';

  const list = useMemo(() => (group === 'All' ? reels : reels.filter((r) => groupOf(r) === group)), [group]);
  const active = reels.find((r) => r.slug === activeSlug) || list[0];
  const count = (g) => (g === 'All' ? reels.length : reels.filter((r) => groupOf(r) === g).length);
  const isDesktop = () => window.matchMedia('(min-width: 1024px)').matches;

  // Only play while the section is on screen.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (inView && open === null) v.play().catch(() => {});
    else v.pause();
  }, [inView, open, activeSlug]);

  // Changing series jumps to its first reel.
  const chooseGroup = (g) => {
    setGroup(g);
    const first = g === 'All' ? reels[0] : reels.find((r) => groupOf(r) === g);
    if (first) select(first.slug);
  };

  const select = (slug) => {
    if (slug === activeSlug) return;
    setProgress(0);
    setActiveSlug(slug);
  };

  const next = () => {
    const i = list.findIndex((r) => r.slug === active.slug);
    select(list[(i + 1) % list.length].slug);
  };

  // Phone swap: a quick fade/scale when the reel changes.
  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.np-screen', { opacity: 0.2, scale: 1.04 }, { opacity: 1, scale: 1, duration: 0.6, ease: 'power3.out' });
      gsap.fromTo('.np-caption > *', { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.05, ease: 'power3.out' });
    }, sectionRef);
    return () => ctx.revert();
  }, [activeSlug]);

  // Entrance: phone rises, playlist rows stagger in.
  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.from('.np-phone', {
        y: 80, rotate: -4, opacity: 0, duration: 1.2, ease: 'power4.out',
        scrollTrigger: { trigger: '.np-phone', start: 'top 85%', once: true },
      });
      gsap.from('.np-row', {
        x: 30, opacity: 0, duration: 0.7, stagger: 0.04, ease: 'power3.out',
        scrollTrigger: { trigger: '.np-list', start: 'top 85%', once: true },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const openIndex = open === null ? -1 : list.findIndex((r) => r.slug === open);
  const step = (dir) => setOpen(list[(openIndex + dir + list.length) % list.length].slug);

  return (
    <section ref={sectionRef} id="reels" className="relative overflow-x-clip py-20 md:py-32 bg-[#0b0b0d] text-white">
      {/* ambient glow behind the phone */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[-10%] top-[20%] w-[700px] h-[700px] rounded-full opacity-40 blur-3xl"
        style={{ background: 'radial-gradient(closest-side, var(--color-accent), transparent)' }}
      />

      <div className="relative max-w-[1400px] mx-auto px-5 md:px-10">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12 md:mb-16">
          <div>
            <div className="text-meta text-white/50 flex items-center gap-3 mb-5">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] inline-block" />
              03 / BEHIND THE BUILDS
            </div>
            <SplitText
              as="h2"
              text="Watch it get built."
              className="font-display text-[clamp(3rem,7vw,6rem)] leading-[0.95] tracking-tight text-white"
            />
            <p className="font-body text-base md:text-lg text-white/55 mt-5 max-w-lg">
              {reels.length} reels from real builds, filmed as they happened. Pick one from the list.
            </p>
          </div>
          <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="font-meta text-xs tracking-widest text-white/80 hover:text-white border-b border-white/25 hover:border-white pb-1 self-start md:self-auto">
            @THE_AHMED__RAZA ON INSTAGRAM ↗
          </a>
        </div>

        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Phone */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <div className="np-phone relative mx-auto w-[min(78vw,330px)] lg:w-[min(330px,calc((100svh-11rem)*0.45))]">
              <div className="relative aspect-[9/19] rounded-[2.75rem] p-[10px] bg-gradient-to-b from-[#2a2a2e] to-[#141416] shadow-[0_50px_120px_-30px_rgba(49,87,255,0.45),inset_0_0_0_1px_rgba(255,255,255,0.08)]">
                <div className="relative w-full h-full rounded-[2.2rem] overflow-hidden bg-black">
                  <div className="np-screen absolute inset-0">
                    <video
                      ref={videoRef}
                      key={active.slug}
                      src={`${BASE}/${active.slug}.ur.mp4`}
                      poster={`${BASE}/${active.slug}.jpg`}
                      muted={muted}
                      playsInline
                      preload="metadata"
                      onTimeUpdate={(e) => setProgress(e.currentTarget.currentTime / (e.currentTarget.duration || 1))}
                      onEnded={next}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  </div>
                  {/* notch */}
                  <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-24 h-6 rounded-full bg-black" />
                  <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none" />

                  <div className="np-caption absolute inset-x-0 bottom-0 p-5">
                    <div className="font-meta text-[10px] tracking-widest text-white/60 mb-1.5">{active.series.toUpperCase()}</div>
                    <div className="font-display text-xl leading-tight tracking-tight mb-4">{active.title}</div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setMuted((m) => !m)}
                        className="rounded-full bg-white/15 backdrop-blur-md hover:bg-white/25 px-3.5 py-2 font-body text-xs"
                        aria-pressed={!muted}
                      >
                        {muted ? '🔇 Tap for sound' : '🔊 Sound on'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setOpen(active.slug)}
                        className="rounded-full bg-white text-black hover:bg-[var(--color-accent)] hover:text-white px-3.5 py-2 font-body text-xs font-medium transition-colors"
                      >
                        Full screen ⤢
                      </button>
                    </div>
                  </div>

                  {/* progress */}
                  <div className="absolute top-0 inset-x-0 h-[3px] bg-white/15">
                    <div className="h-full bg-white origin-left" style={{ transform: `scaleX(${progress})` }} />
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-6 flex justify-center gap-6 font-meta text-[10px] tracking-widest text-white/45">
              <span>{reels.indexOf(active) + 1} / {reels.length}</span>
              <span>{active.en ? 'URDU · ENGLISH' : 'URDU · ENGLISH SOON'}</span>
            </div>
          </div>

          {/* Playlist */}
          <div className="lg:col-span-7 min-w-0">
            <div className="flex flex-wrap gap-2 mb-6" role="tablist" aria-label="Reel series">
              {GROUPS.map((g) => (
                <button
                  key={g}
                  type="button"
                  role="tab"
                  aria-selected={group === g}
                  onClick={() => chooseGroup(g)}
                  className={`font-body text-sm rounded-full px-4 py-2 border transition-colors duration-300 ${
                    group === g ? 'bg-white text-black border-white' : 'border-white/15 text-white/60 hover:text-white hover:border-white/40'
                  }`}
                >
                  {g} <span className="opacity-50 ml-0.5">{count(g)}</span>
                </button>
              ))}
            </div>
            <p className="font-body text-sm text-white/45 mb-6">{GROUP_NOTE[group]}</p>

            <ol className="np-list border-t border-white/10" role="list">
              {list.map((r, i) => {
                const on = r.slug === active.slug;
                return (
                  <li key={r.slug} className="np-row border-b border-white/10">
                    <button
                      type="button"
                      onClick={() => (isDesktop() ? select(r.slug) : setOpen(r.slug))}
                      aria-current={on}
                      className={`group w-full text-left grid grid-cols-[2rem_2.5rem_1fr_auto] md:grid-cols-[2.5rem_2.75rem_1fr_auto] items-center gap-4 py-3 px-2 md:px-3 rounded-xl transition-colors duration-300 ${on ? 'bg-white/[0.06]' : 'hover:bg-white/[0.04]'}`}
                    >
                      <span className="font-meta text-[11px] tracking-widest text-white/40">
                        {on ? <Equalizer /> : String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="relative aspect-[9/16] w-full rounded-md overflow-hidden bg-white/5">
                        <img src={`${BASE}/${r.slug}.jpg`} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                      </span>
                      <span className="min-w-0">
                        <span className={`block font-body text-[15px] md:text-base truncate transition-colors ${on ? 'text-white' : 'text-white/80 group-hover:text-white'}`}>{r.title}</span>
                        <span className="block font-meta text-[10px] tracking-widest text-white/40 mt-1 truncate">{r.series.toUpperCase()}</span>
                      </span>
                      <span className={`font-meta text-[10px] tracking-widest ${on ? 'text-[var(--color-accent)]' : 'text-white/30 group-hover:text-white/70'}`}>
                        {on ? 'PLAYING' : <span className="opacity-0 group-hover:opacity-100 transition-opacity">PLAY ▶</span>}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>

      {open !== null && openIndex >= 0 && (
        <ReelPlayer reel={list[openIndex]} startLang={startLang} onClose={() => setOpen(null)} onStep={step} key={open} />
      )}
    </section>
  );
};
