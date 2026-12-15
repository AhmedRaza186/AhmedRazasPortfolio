import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from '../motion/SplitText';
import { useSound } from '../../context/SoundContext';
import { useStatic } from './useStatic';
import { intro } from '../../data/intro';

gsap.registerPlugin(ScrollTrigger);

const WHATSAPP = 'https://wa.me/923320397145?text=' + encodeURIComponent("Hi Ahmed, I watched your intro. I'd like to talk about my business.");

const FACTS = [
  ['Based in', 'Karachi, Pakistan'],
  ['I build', 'Websites, dashboards & AI assistants'],
  ['Working with', 'Businesses in Pakistan and abroad'],
];

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * "Meet Ahmed": a wide, thin-bezel LCD on a stand that plays the intro video.
 * It tilts up into place as it scrolls in, boots once, and while the video
 * plays a blurred copy of the picture glows behind the set (ambient light).
 * Each knock time in data/intro.js shakes the set and ripples the glass.
 */
export const IntroSection = ({ facts = FACTS, wa = WHATSAPP, blurb = "A full-stack developer from Karachi. I build the software businesses run on, and I like to meet the people I build it for. Press play and I'll introduce myself." }) => {
  const ref = useRef(null);
  const setRef = useRef(null);
  const videoRef = useRef(null);
  const staticRef = useRef(null);
  const ambientRef = useRef(null);
  const fired = useRef(new Set());
  const [state, setState] = useState('standby'); // standby | playing | paused | ended
  const [progress, setProgress] = useState(0);
  const [muted, setMuted] = useState(false);
  const snow = useStatic(staticRef);
  const { playStatic } = useSound();
  const hasVideo = !!intro.src;
  const live = state === 'playing' || state === 'paused';

  useLayoutEffect(() => {
    if (reduced()) return;
    const ctx = gsap.context(() => {
      // The set tilts up from the floor while it scrolls into view
      gsap.fromTo('.in-lcd', { rotateX: 24, scale: 0.86, y: 90, transformPerspective: 1800, transformOrigin: '50% 100%' }, {
        rotateX: 0, scale: 1, y: 0, ease: 'none',
        scrollTrigger: { trigger: '.in-stage', start: 'top bottom', end: 'top 30%', scrub: 0.8 },
      });
      gsap.fromTo('.in-floor', { scaleX: 0.5, opacity: 0 }, {
        scaleX: 1, opacity: 1, ease: 'none',
        scrollTrigger: { trigger: '.in-stage', start: 'top bottom', end: 'top 30%', scrub: 0.8 },
      });

      // Boot once: backlight bloom, name card, then the standby screen
      gsap.timeline({ scrollTrigger: { trigger: '.in-stage', start: 'top 55%', once: true } })
        .set('.in-standby', { opacity: 0 })
        .fromTo('.in-backlight', { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power2.out' })
        .fromTo('.in-led', { backgroundColor: '#3f3f46' }, { backgroundColor: '#ef4444', duration: 0.2 }, '<')
        .fromTo('.in-boot', { opacity: 0, scale: 0.92, filter: 'blur(8px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.7, ease: 'power3.out' }, '-=0.1')
        .to('.in-boot', { opacity: 0, scale: 1.04, duration: 0.45, ease: 'power2.in' }, '+=0.7')
        .to('.in-backlight', { opacity: 0.35, duration: 0.6 }, '<')
        .to('.in-standby', { opacity: 1, duration: 0.6 }, '-=0.2');

      gsap.from('.in-fact', {
        y: 30, opacity: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out',
        scrollTrigger: { trigger: '.in-facts', start: 'top 90%', once: true },
      });
      gsap.from('.in-copy > *', {
        y: 24, opacity: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out',
        scrollTrigger: { trigger: '.in-copy', start: 'top 85%', once: true },
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  // Ambient light: a tiny copy of the current frame, blurred behind the set
  useEffect(() => {
    if (state !== 'playing' || reduced()) return;
    const c = ambientRef.current;
    const v = videoRef.current;
    if (!c || !v) return;
    const g = c.getContext('2d');
    let raf;
    let last = 0;
    const draw = (t) => {
      if (t - last > 120) {
        last = t;
        try { g.drawImage(v, 0, 0, c.width, c.height); } catch { /* frame not ready */ }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [state]);

  const knock = () => {
    if (reduced()) return;
    gsap.fromTo(setRef.current, { x: 0, rotate: 0 }, {
      keyframes: [{ x: -6, rotate: -0.35 }, { x: 5, rotate: 0.3 }, { x: -2, rotate: -0.1 }, { x: 0, rotate: 0 }],
      duration: 0.32, ease: 'power2.out',
    });
    const ring = document.createElement('span');
    ring.className = 'pointer-events-none absolute left-1/2 top-1/2 w-24 h-24 -ml-12 -mt-12 rounded-full border-2 border-white/70';
    ref.current.querySelector('.in-screen')?.appendChild(ring);
    gsap.fromTo(ring, { scale: 0.2, opacity: 0.9 }, { scale: 3.2, opacity: 0, duration: 0.7, ease: 'power2.out', onComplete: () => ring.remove() });
  };

  const onTime = (e) => {
    const v = e.currentTarget;
    setProgress(v.currentTime / (v.duration || 1));
    intro.knocks.forEach((k) => {
      if (v.currentTime >= k && v.currentTime < k + 0.5 && !fired.current.has(k)) {
        fired.current.add(k);
        knock();
      }
    });
  };

  const start = () => {
    const v = videoRef.current;
    if (!v) return;
    fired.current = new Set();
    playStatic?.();
    snow(380);
    setTimeout(() => {
      v.currentTime = 0;
      v.muted = muted;
      v.play().then(() => setState('playing')).catch(() => {
        v.muted = true;
        setMuted(true);
        v.play().then(() => setState('playing')).catch(() => {});
      });
    }, 320);
  };

  const toggle = () => {
    const v = videoRef.current;
    if (!v) return;
    if (state === 'playing') { v.pause(); setState('paused'); }
    else if (state === 'paused') { v.play(); setState('playing'); }
    else start();
  };

  return (
    <section data-jarvis-explain="Ahmed is a full-stack developer from Karachi. He builds the software businesses run on, and he likes to meet the people he builds it for." ref={ref} id="about" className="jarvis-section py-20 md:py-32 bg-[var(--color-canvas)] border-t border-[var(--color-border-subtle)] overflow-x-clip">
      <div className="max-w-[1400px] mx-auto px-5 md:px-10">
        {/* Copy */}
        <div className="grid lg:grid-cols-12 gap-6 lg:gap-12 items-end mb-12 md:mb-20">
          <div className="lg:col-span-7">
            <div className="text-meta text-[var(--color-text-secondary)] flex items-center gap-3 mb-5">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] inline-block" />
              01 / MEET AHMED
            </div>
            <SplitText
              as="h2"
              text={"Hi, I'm\nAhmed."}
              className="font-display text-[clamp(3rem,7vw,6rem)] leading-[0.95] tracking-tight text-[var(--color-text-primary)]"
            />
          </div>
          <div className="in-copy lg:col-span-5 lg:justify-self-end">
            <p className="font-body text-lg text-[var(--color-text-secondary)] leading-relaxed max-w-md">
              {blurb}
            </p>
          </div>
        </div>

        {/* The set */}
        <div className="in-stage relative mx-auto max-w-[1240px]">
          {/* ambient light behind the panel */}
          <div aria-hidden="true" className="absolute inset-x-[4%] top-[6%] bottom-[18%] pointer-events-none">
            <div className={`absolute inset-0 rounded-[40px] blur-[70px] transition-opacity duration-1000 ${live ? 'opacity-0' : 'opacity-50'}`} style={{ background: 'radial-gradient(closest-side, color-mix(in srgb, var(--color-accent) 55%, transparent), transparent)' }} />
            <canvas ref={ambientRef} width="32" height="18" className={`absolute inset-0 w-full h-full blur-[60px] saturate-150 transition-opacity duration-1000 ${live ? 'opacity-70' : 'opacity-0'}`} />
          </div>

          <div className="in-lcd relative will-change-transform">
            <div ref={setRef} className="relative">
              {/* panel */}
              <div className="relative rounded-[14px] md:rounded-[22px] bg-[#0c0c0e] p-[5px] md:p-[9px] pb-[14px] md:pb-[26px] ring-1 ring-white/10 shadow-[0_60px_120px_-40px_rgba(0,0,0,0.6),0_20px_40px_-25px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.08)]">
                <div className="in-screen relative aspect-video rounded-[9px] md:rounded-[14px] overflow-hidden bg-black">
                  {hasVideo && (
                    <video
                      ref={videoRef}
                      src={intro.src}
                      poster={intro.poster || undefined}
                      playsInline
                      preload="metadata"
                      muted={muted}
                      onTimeUpdate={onTime}
                      onEnded={() => setState('ended')}
                      onClick={toggle}
                      className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${live ? 'opacity-100' : 'opacity-40'}`}
                    >
                      {intro.vtt && <track kind="subtitles" srcLang="en" label="English" src={intro.vtt} default />}
                    </video>
                  )}

                  {/* backlight bloom used by the boot sequence */}
                  <div aria-hidden="true" className="in-backlight absolute inset-0 pointer-events-none opacity-0 bg-[radial-gradient(ellipse_at_50%_45%,#1d2333_0%,#0b0d14_55%,#000_100%)]" />

                  {/* boot card */}
                  <div aria-hidden="true" className="in-boot absolute inset-0 grid place-items-center pointer-events-none opacity-0">
                    <div className="flex flex-col items-center gap-3">
                      <img src="/assets/personal/AhmedRaza-logo-white.webp" alt="" className="h-8 md:h-12 w-auto opacity-90" />
                      <span className="font-meta text-[10px] md:text-xs tracking-[0.35em] text-white/50">AHMED RAZA</span>
                    </div>
                  </div>

                  {/* standby / end screens */}
                  {!live && (
                    <div className="in-standby absolute inset-0 grid place-items-center text-center">
                      {hasVideo ? (
                        <button type="button" onClick={start} className="group flex flex-col items-center gap-4 text-white">
                          <span className="relative grid place-items-center w-20 h-20 md:w-28 md:h-28 rounded-full bg-white/10 backdrop-blur-md ring-1 ring-white/30 text-2xl md:text-3xl transition-transform duration-500 group-hover:scale-110">
                            <span aria-hidden="true" className="absolute inset-0 rounded-full ring-1 ring-white/40 animate-ping [animation-duration:2.4s]" />
                            {state === 'ended' ? '↺' : '▶'}
                          </span>
                          <span className="font-meta text-[11px] tracking-[0.25em] text-white/80">
                            {state === 'ended' ? 'WATCH AGAIN' : 'MEET AHMED · SOUND ON'}
                          </span>
                        </button>
                      ) : (
                        <div className="in-nosignal rounded-xl border border-white/15 bg-white/[0.06] backdrop-blur-md px-5 py-3.5 md:px-7 md:py-5 text-left">
                          <div className="flex items-center gap-2.5 mb-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] animate-pulse" />
                            <span className="font-meta text-[10px] md:text-[11px] tracking-[0.3em] text-white/80">HDMI 1 · NO SIGNAL</span>
                          </div>
                          <span className="font-body text-sm text-white/55">Intro coming soon</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* playing controls */}
                  {live && (
                    <div className="absolute inset-x-0 bottom-0 p-3 md:p-5 flex items-center gap-3 bg-gradient-to-t from-black/70 to-transparent">
                      <button type="button" onClick={toggle} aria-label={state === 'playing' ? 'Pause' : 'Play'} className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-md text-white text-sm">
                        {state === 'playing' ? '❚❚' : '▶'}
                      </button>
                      <span className="flex-1 h-1 rounded-full bg-white/25 overflow-hidden">
                        <span className="block h-full bg-white origin-left" style={{ transform: `scaleX(${progress})` }} />
                      </span>
                      <button
                        type="button"
                        onClick={() => { setMuted((m) => !m); if (videoRef.current) videoRef.current.muted = !muted; }}
                        className="rounded-full bg-white/15 backdrop-blur-md px-3 py-2 font-body text-xs text-white"
                      >
                        {muted ? '🔇 Sound off' : '🔊 Sound on'}
                      </button>
                    </div>
                  )}

                  <canvas ref={staticRef} aria-hidden="true" className="absolute inset-0 w-full h-full opacity-0 pointer-events-none [image-rendering:pixelated] transition-opacity duration-150" />
                  {/* glass: a soft diagonal sheen */}
                  <div aria-hidden="true" className="absolute inset-0 pointer-events-none bg-[linear-gradient(115deg,rgba(255,255,255,0.09)_0%,rgba(255,255,255,0.02)_28%,transparent_42%)]" />
                </div>

                {/* bottom bezel: logo and power light */}
                <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[14px] md:h-[26px] flex items-center justify-center">
                  <span className="font-meta text-[6px] md:text-[8px] tracking-[0.4em] text-white/55">AHMED</span>
                  <span className={`in-led absolute right-4 md:right-7 w-1 h-1 md:w-1.5 md:h-1.5 rounded-full transition-colors duration-500 ${live ? '!bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.9)]' : 'bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.8)]'}`} />
                </div>
              </div>

              {/* stand */}
              <div aria-hidden="true" className="relative mx-auto w-[16%] min-w-[64px] h-8 md:h-20 bg-gradient-to-b from-[#3a3a3f] via-[#55555b] to-[#2c2c30] [clip-path:polygon(18%_0,82%_0,100%_100%,0_100%)]" />
              <div aria-hidden="true" className="relative mx-auto w-[38%] min-w-[150px] h-2.5 md:h-3.5 rounded-[50%] bg-gradient-to-b from-[#5c5c62] to-[#26262a] shadow-[0_8px_18px_-6px_rgba(0,0,0,0.5)]" />
            </div>
          </div>
          <div aria-hidden="true" className="in-floor mx-auto w-[60%] h-6 -mt-3 rounded-full bg-black/20 blur-xl" />
        </div>

        {state === 'ended' && (
          <div className="mt-8 flex justify-center">
            <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[var(--color-text-primary)] text-[var(--color-canvas)] pl-5 pr-2 py-2 font-body text-sm font-medium hover:bg-[var(--color-accent)] hover:text-white transition-colors">
              Now say hi on WhatsApp
              <span className="grid place-items-center w-7 h-7 rounded-full bg-[var(--color-canvas)] text-[var(--color-text-primary)]">↗</span>
            </a>
          </div>
        )}

        {/* Facts */}
        <dl className="in-facts mt-14 md:mt-20 grid md:grid-cols-3 border-t border-[var(--color-border-subtle)]">
          {facts.map(([k, v], i) => (
            <div key={k} className={`in-fact flex md:flex-col items-baseline md:items-start justify-between gap-2 py-4 md:py-6 border-b md:border-b-0 border-[var(--color-border-subtle)] ${i ? 'md:pl-8 md:border-l' : ''}`}>
              <dt className="font-meta text-[10px] tracking-widest text-[var(--color-text-secondary)] uppercase shrink-0">{k}</dt>
              <dd className="font-body text-[15px] md:text-lg text-[var(--color-text-primary)] text-right md:text-left">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};
