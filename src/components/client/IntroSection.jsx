import { useLayoutEffect, useRef, useState } from 'react';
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

/**
 * "Meet Ahmed": a retro TV that plays the intro video. The video opens with
 * Ahmed knocking on the screen; each knock time in data/intro.js shakes the
 * set and ripples the glass.
 */
export const IntroSection = () => {
  const ref = useRef(null);
  const tvRef = useRef(null);
  const videoRef = useRef(null);
  const staticRef = useRef(null);
  const fired = useRef(new Set());
  const [state, setState] = useState('standby'); // standby | playing | paused | ended
  const [progress, setProgress] = useState(0);
  const [muted, setMuted] = useState(false);
  const snow = useStatic(staticRef);
  const { playStatic } = useSound();
  const hasVideo = !!intro.src;

  // CRT power-on when the set scrolls into view.
  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.from('.in-tv', {
        y: 70, rotate: -2, opacity: 0, duration: 1.2, ease: 'power4.out',
        scrollTrigger: { trigger: '.in-tv', start: 'top 85%', once: true },
      });
      gsap.timeline({ scrollTrigger: { trigger: '.in-tv', start: 'top 70%', once: true } })
        .fromTo('.in-crt', { scaleY: 0.004, scaleX: 0.6, opacity: 1 }, { scaleX: 1, duration: 0.25, ease: 'power2.out' })
        .to('.in-crt', { scaleY: 1, duration: 0.35, ease: 'power3.out' })
        .to('.in-crt', { opacity: 0, duration: 0.4 })
        .from('.in-standby', { opacity: 0, duration: 0.5 }, '-=0.3');
      gsap.from('.in-fact', {
        y: 24, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out',
        scrollTrigger: { trigger: '.in-facts', start: 'top 85%', once: true },
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  const knock = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.fromTo(tvRef.current, { x: 0, rotate: 0 }, {
      keyframes: [{ x: -7, rotate: -0.6 }, { x: 6, rotate: 0.5 }, { x: -3, rotate: -0.2 }, { x: 0, rotate: 0 }],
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
    snow(450);
    setTimeout(() => {
      v.currentTime = 0;
      v.muted = muted;
      v.play().then(() => setState('playing')).catch(() => {
        v.muted = true;
        setMuted(true);
        v.play().then(() => setState('playing')).catch(() => {});
      });
    }, 380);
  };

  const toggle = () => {
    const v = videoRef.current;
    if (!v) return;
    if (state === 'playing') { v.pause(); setState('paused'); }
    else if (state === 'paused') { v.play(); setState('playing'); }
    else start();
  };

  const live = state === 'playing' || state === 'paused';

  return (
    <section data-jarvis-explain="Ahmed is a full-stack developer from Karachi. He builds the software businesses run on, and he likes to meet the people he builds it for." ref={ref} id="about" className="jarvis-section py-20 md:py-32 bg-[var(--color-canvas)] border-t border-[var(--color-border-subtle)] overflow-x-clip">
      <div className="max-w-[1400px] mx-auto px-5 md:px-10 grid lg:grid-cols-12 gap-14 lg:gap-12 items-center">
        {/* Copy */}
        <div className="lg:col-span-4">
          <div className="text-meta text-[var(--color-text-secondary)] flex items-center gap-3 mb-5">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] inline-block" />
            01 / MEET AHMED
          </div>
          <SplitText
            as="h2"
            text={"Hi, I'm\nAhmed."}
            className="font-display text-[clamp(3rem,6.5vw,5.75rem)] leading-[0.95] tracking-tight text-[var(--color-text-primary)] mb-6"
          />
          <p className="font-body text-lg text-[var(--color-text-secondary)] leading-relaxed mb-10 max-w-md">
            A full-stack developer from Karachi. I build the software businesses run on, and I like to meet the people I build it for. Press play and I'll introduce myself.
          </p>
          <dl className="in-facts border-t border-[var(--color-border-subtle)]">
            {FACTS.map(([k, v]) => (
              <div key={k} className="in-fact flex items-baseline justify-between gap-6 py-3.5 border-b border-[var(--color-border-subtle)]">
                <dt className="font-meta text-[10px] tracking-widest text-[var(--color-text-secondary)] uppercase shrink-0">{k}</dt>
                <dd className="font-body text-[15px] text-[var(--color-text-primary)] text-right">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* The set */}
        <div className="lg:col-span-8">
          <div className="in-tv relative mx-auto max-w-[860px]">
            {/* antenna */}
            <div aria-hidden="true" className="relative h-10 md:h-14 mx-auto w-40">
              <span className="absolute bottom-0 left-1/2 w-[2px] h-16 md:h-20 bg-[#8a8174] origin-bottom -rotate-[28deg]" />
              <span className="absolute bottom-0 left-1/2 w-[2px] h-14 md:h-16 bg-[#8a8174] origin-bottom rotate-[24deg]" />
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-10 h-4 rounded-t-full bg-[#b9ad9c]" />
            </div>

            <div ref={tvRef} className="relative rounded-[30px] md:rounded-[44px] bg-gradient-to-b from-[#e9e1d3] to-[#d6cbb8] p-3 md:p-5 shadow-[0_50px_110px_-40px_rgba(60,40,10,0.55),inset_0_2px_0_rgba(255,255,255,0.7),inset_0_-6px_12px_rgba(0,0,0,0.08)]">
              {/* screen */}
              <div className="rounded-[20px] md:rounded-[30px] bg-[#1b1a18] p-2 md:p-3 shadow-[inset_0_4px_14px_rgba(0,0,0,0.6)]">
                <div className="in-screen relative aspect-video rounded-[14px] md:rounded-[22px] overflow-hidden bg-black">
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
                      className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${live ? 'opacity-100' : 'opacity-40'}`}
                    >
                      {intro.vtt && <track kind="subtitles" srcLang="en" label="English" src={intro.vtt} default />}
                    </video>
                  )}

                  {/* standby / end screens */}
                  {!live && (
                    <div className="in-standby absolute inset-0 grid place-items-center text-center">
                      {hasVideo ? (
                        <button type="button" onClick={start} className="group flex flex-col items-center gap-4 text-white">
                          <span className="grid place-items-center w-20 h-20 md:w-24 md:h-24 rounded-full bg-white/10 backdrop-blur-md ring-1 ring-white/30 text-2xl md:text-3xl transition-transform duration-500 group-hover:scale-110">
                            {state === 'ended' ? '↺' : '▶'}
                          </span>
                          <span className="font-meta text-[11px] tracking-[0.25em] text-white/80">
                            {state === 'ended' ? 'WATCH AGAIN' : 'MEET AHMED · SOUND ON'}
                          </span>
                        </button>
                      ) : (
                        <div className="flex flex-col items-center gap-3">
                          <span className="font-meta text-[11px] md:text-sm tracking-[0.3em] text-[#7CFF8A] [text-shadow:0_0_10px_rgba(124,255,138,0.8)] animate-pulse">NO SIGNAL</span>
                          <span className="font-body text-sm text-white/45">Intro coming soon</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* playing controls */}
                  {live && (
                    <div className="absolute inset-x-0 bottom-0 p-3 md:p-4 flex items-center gap-3 bg-gradient-to-t from-black/70 to-transparent">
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
                  <div aria-hidden="true" className="in-crt absolute inset-0 bg-white pointer-events-none opacity-0" />
                  <div aria-hidden="true" className="absolute inset-0 pointer-events-none opacity-[0.1] bg-[repeating-linear-gradient(0deg,rgba(0,0,0,0.9)_0px,rgba(0,0,0,0.9)_1px,transparent_1px,transparent_3px)]" />
                  <div aria-hidden="true" className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_25%_8%,rgba(255,255,255,0.14),transparent_50%)]" />
                  <div aria-hidden="true" className="absolute inset-0 pointer-events-none rounded-[inherit] shadow-[inset_0_0_80px_rgba(0,0,0,0.75)]" />
                </div>
              </div>

              {/* control strip */}
              <div className="flex items-center justify-between gap-4 px-2 md:px-4 pt-3 md:pt-4">
                <div className="flex items-center gap-2.5">
                  <span className={`w-2 h-2 rounded-full transition-colors ${live ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.9)]' : 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]'}`} />
                  <span className="font-meta text-[10px] tracking-[0.25em] text-[#6f665a]">AHMED · TV</span>
                </div>
                <div aria-hidden="true" className="hidden sm:flex flex-1 max-w-[220px] h-5 gap-[3px] items-center">
                  {Array.from({ length: 22 }).map((_, i) => <span key={i} className="flex-1 h-full rounded-full bg-[#c4b8a4]" />)}
                </div>
                <div aria-hidden="true" className="flex items-center gap-3">
                  <span className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-gradient-to-b from-[#cfc4b1] to-[#a89c88] shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_2px_4px_rgba(0,0,0,0.2)] relative after:absolute after:left-1/2 after:top-1 after:w-[2px] after:h-2.5 after:-ml-px after:bg-[#6f665a] after:rounded-full" />
                  <span className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-gradient-to-b from-[#cfc4b1] to-[#a89c88] shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_2px_4px_rgba(0,0,0,0.2)] relative rotate-[70deg] after:absolute after:left-1/2 after:top-1 after:w-[2px] after:h-2.5 after:-ml-px after:bg-[#6f665a] after:rounded-full" />
                </div>
              </div>
            </div>

            {/* legs */}
            <div aria-hidden="true" className="flex justify-between px-[14%]">
              <span className="w-3 h-8 md:h-10 bg-[#8a8174] rounded-b-md -skew-x-12" />
              <span className="w-3 h-8 md:h-10 bg-[#8a8174] rounded-b-md skew-x-12" />
            </div>
            <div aria-hidden="true" className="mx-auto w-[70%] h-3 rounded-full bg-black/15 blur-md -mt-1" />
          </div>

          {state === 'ended' && (
            <div className="mt-8 flex justify-center">
              <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[var(--color-text-primary)] text-[var(--color-canvas)] pl-5 pr-2 py-2 font-body text-sm font-medium hover:bg-[var(--color-accent)] hover:text-white transition-colors">
                Now say hi on WhatsApp
                <span className="grid place-items-center w-7 h-7 rounded-full bg-[var(--color-canvas)] text-[var(--color-text-primary)]">↗</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
