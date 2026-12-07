import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLenis } from 'lenis/react';
import { reels, instagramUrl } from '../../data/reels';
import { usePersona } from '../../context/PersonaContext';
import { SplitText } from '../motion/SplitText';

const BASE = '/assets/reels';

export const ReelPlayer = ({ reel, startLang, onClose, onStep }) => {
  const [lang, setLang] = useState(reel.en ? startLang : 'ur');
  const videoRef = useRef(null);
  const lenis = useLenis();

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
    const v = videoRef.current;
    const t = v?.currentTime || 0;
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
        <video
          ref={videoRef}
          key={`${reel.slug}-${lang}`}
          src={`${BASE}/${reel.slug}.${lang}.mp4`}
          poster={`${BASE}/${reel.slug}.jpg`}
          controls
          autoPlay
          playsInline
          className="h-[min(78vh,880px)] aspect-[9/16] rounded-2xl bg-black shadow-2xl"
        >
          {lang === 'en' && <track kind="subtitles" srcLang="en" label="English" src={`${BASE}/${reel.slug}.en.vtt`} default />}
        </video>

        <div className="flex items-center gap-3 text-white">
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
      </div>
      <button type="button" onClick={onClose} className="absolute top-5 right-6 font-meta text-xs tracking-widest text-white/70 hover:text-white">CLOSE ✕</button>
    </div>,
    document.body
  );
};

export const ReelsSection = () => {
  const { region } = usePersona();
  const [open, setOpen] = useState(null);
  // English first for visitors outside Pakistan (once a dub exists).
  const startLang = region && region !== 'PK' ? 'en' : 'ur';

  const step = (dir) => setOpen((i) => (i + dir + reels.length) % reels.length);

  return (
    <section id="reels" className="py-20 md:py-28 bg-[var(--color-canvas)] border-t border-[var(--color-border-subtle)]">
      <div className="max-w-[1400px] mx-auto px-5 md:px-10">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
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

        <ul className="flex gap-4 md:gap-5 overflow-x-auto snap-x snap-mandatory pb-4 -mx-5 px-5 md:-mx-10 md:px-10 [scrollbar-width:thin]" data-lenis-prevent-wheel>
          {reels.map((r, i) => (
            <li key={r.slug} className="snap-start shrink-0 w-[62vw] sm:w-[260px] md:w-[280px]">
              <button type="button" onClick={() => setOpen(i)} className="group block w-full text-left" aria-label={`Play: ${r.title}`}>
                <div className="relative aspect-[9/16] rounded-2xl overflow-hidden bg-[var(--color-elevated)]">
                  <img src={`/assets/reels/${r.slug}.jpg`} alt="" loading="lazy" className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  <span className="absolute inset-0 m-auto w-14 h-14 rounded-full bg-white/90 text-black grid place-items-center text-lg opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100 transition-all duration-300">▶</span>
                  <span className="absolute top-3 left-3 font-meta text-[10px] tracking-widest rounded-full bg-black/50 text-white px-2.5 py-1">
                    {r.en ? 'UR · EN' : 'URDU'}
                  </span>
                </div>
                <div className="mt-3 font-meta text-[10px] tracking-widest text-[var(--color-text-secondary)]">{r.series.toUpperCase()}</div>
                <div className="font-body text-base text-[var(--color-text-primary)] leading-snug">{r.title}</div>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {open !== null && <ReelPlayer reel={reels[open]} startLang={startLang} onClose={() => setOpen(null)} onStep={step} key={reels[open].slug} />}
    </section>
  );
};
