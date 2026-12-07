import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { projects } from '../../data/projects';
import { useSound } from '../../context/SoundContext';
import { TransitionLink } from '../ui/TransitionLink';
import { SplitText } from '../motion/SplitText';

gsap.registerPlugin(ScrollTrigger);

// Channel line-up for clients: business outcomes first.
const LINEUP = [
  'chota-boss-os', 'oral-max', 'goldenkey-estates', 'vip-setup', 'noir-cafe',
  'perfume-ai-assistant', 'graymat', 'auto-qa', 'tradesift', 'luxurs',
];
// Sites that refuse to load inside a frame (X-Frame-Options / frame-ancestors).
const NO_EMBED = new Set(['graymat']);
const VIRTUAL_W = 1280; // the live site renders at this desktop width, then scales down

const channels = LINEUP.map((slug) => projects.find((p) => p.slug === slug)).filter(Boolean);
const canEmbed = (p) => !!p.liveUrl && !NO_EMBED.has(p.slug);

/** Animated TV snow drawn on a small canvas and scaled up (cheap, looks right). */
const useStatic = (canvasRef) =>
  useCallback(
    (ms = 420) => {
      const c = canvasRef.current;
      if (!c) return;
      const g = c.getContext('2d');
      const w = (c.width = 160);
      const h = (c.height = 100);
      const img = g.createImageData(w, h);
      const end = performance.now() + ms;
      c.style.opacity = '1';
      const frame = (t) => {
        for (let i = 0; i < img.data.length; i += 4) {
          const v = (Math.random() * 255) | 0;
          img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
          img.data[i + 3] = 255;
        }
        g.putImageData(img, 0, 0);
        if (t < end) requestAnimationFrame(frame);
        else c.style.opacity = '0';
      };
      requestAnimationFrame(frame);
    },
    [canvasRef]
  );

/** Screenshot slideshow for projects that can't be embedded. */
const Slides = ({ project }) => {
  const shots = project.uiScreenshots?.length ? project.uiScreenshots : [project.thumbnail];
  const [i, setI] = useState(0);
  useEffect(() => {
    if (shots.length < 2) return;
    const id = setInterval(() => setI((n) => (n + 1) % shots.length), 2800);
    return () => clearInterval(id);
  }, [shots.length]);
  return (
    <div className="absolute inset-0 bg-black">
      {shots.map((src, n) => (
        <img
          key={src}
          src={src}
          alt={n === i ? `${project.title} screen ${n + 1}` : ''}
          loading="lazy"
          className={`absolute inset-0 w-full h-full object-contain transition-opacity duration-700 ${n === i ? 'opacity-100' : 'opacity-0'}`}
        />
      ))}
    </div>
  );
};

export const TVShowcase = () => {
  const sectionRef = useRef(null);
  const screenRef = useRef(null);
  const staticRef = useRef(null);
  const [ch, setCh] = useState(0);
  const [box, setBox] = useState({ scale: 0.5, h: 400 });
  const [inView, setInView] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const { playStatic } = useSound();
  const snow = useStatic(staticRef);

  const project = channels[ch];
  const embed = canEmbed(project);

  // Scale the 1280px-wide live site to the screen's width.
  useLayoutEffect(() => {
    const el = screenRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setBox({ scale: e.contentRect.width / VIRTUAL_W, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Only start loading live sites once the TV is near the viewport.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setInView(true), { rootMargin: '200px' });
    io.observe(sectionRef.current);
    return () => io.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.tv-body', { scale: 0.9, rotateX: 8, opacity: 0.3 }, {
        scale: 1, rotateX: 0, opacity: 1, ease: 'none',
        scrollTrigger: { trigger: '.tv-body', start: 'top bottom', end: 'top 35%', scrub: 0.8 },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const go = useCallback(
    (dir) => {
      playStatic?.();
      snow();
      setLoaded(false);
      setCh((n) => (n + dir + channels.length) % channels.length);
    },
    [playStatic, snow]
  );

  const tune = (n) => {
    if (n === ch) return;
    playStatic?.();
    snow();
    setLoaded(false);
    setCh(n);
  };

  // Arrow keys change channel while the TV section is focused/hovered.
  const onKey = (e) => {
    if (e.key === 'ArrowRight') go(1);
    if (e.key === 'ArrowLeft') go(-1);
  };


  return (
    <section ref={sectionRef} id="work" className="py-20 md:py-28 bg-[var(--color-canvas)]" aria-label="Projects on TV">
      <div className="max-w-[1400px] mx-auto px-5 md:px-10">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12 md:mb-16">
          <div>
            <div className="text-meta text-[var(--color-text-secondary)] flex items-center gap-3 mb-5">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] inline-block" />
              02 / NOW SHOWING
            </div>
            <SplitText
              as="h2"
              text="Flip through the work."
              className="font-display text-[clamp(3rem,7vw,6rem)] leading-[0.95] tracking-tight text-[var(--color-text-primary)]"
            />
          </div>
          <p className="font-body text-lg text-[var(--color-text-secondary)] max-w-sm">
            Every channel is a real site. Click around inside the screen, or open it in a new tab.
          </p>
        </div>

        <div className="[perspective:1600px]" tabIndex={0} onKeyDown={onKey} aria-label="Use left and right arrow keys to change channel">
          <div className="tv-body relative mx-auto max-w-[1180px] rounded-[28px] md:rounded-[40px] bg-[#16161a] p-3 md:p-6 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.08)]">
            <div className="flex flex-col lg:flex-row gap-3 md:gap-6">
              {/* Screen */}
              <div className="relative flex-1 rounded-[18px] md:rounded-[26px] overflow-hidden bg-black ring-1 ring-black/60 shadow-[inset_0_0_60px_rgba(0,0,0,0.9)]">
                <div ref={screenRef} className="relative w-full aspect-[16/10]">
                  {inView && embed && (
                    <iframe
                      key={project.slug}
                      src={project.liveUrl}
                      title={`${project.title} — live site`}
                      onLoad={() => setLoaded(true)}
                      sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
                      loading="lazy"
                      className="absolute top-0 left-0 origin-top-left border-0 bg-white"
                      style={{ width: VIRTUAL_W, height: box.h / box.scale, transform: `scale(${box.scale})` }}
                    />
                  )}
                  {(!embed || !inView) && <Slides key={project.slug} project={project} />}
                  {embed && inView && !loaded && (
                    <div className="absolute inset-0 grid place-items-center bg-black text-white/60 font-meta text-xs tracking-widest">
                      TUNING IN…
                    </div>
                  )}
                  {/* Static, scanlines, glass */}
                  <canvas ref={staticRef} aria-hidden="true" className="absolute inset-0 w-full h-full opacity-0 pointer-events-none [image-rendering:pixelated] transition-opacity duration-150" />
                  <div aria-hidden="true" className="absolute inset-0 pointer-events-none opacity-[0.12] bg-[repeating-linear-gradient(0deg,rgba(0,0,0,0.9)_0px,rgba(0,0,0,0.9)_1px,transparent_1px,transparent_3px)]" />
                  <div aria-hidden="true" className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_30%_10%,rgba(255,255,255,0.12),transparent_55%)]" />
                  <div className="absolute top-3 left-4 font-meta text-[11px] md:text-sm tracking-widest text-[#7CFF8A] [text-shadow:0_0_8px_rgba(124,255,138,0.8)] pointer-events-none">
                    CH {String(ch + 1).padStart(2, '0')}
                  </div>
                </div>
              </div>

              {/* Control panel */}
              <div className="lg:w-[220px] flex flex-col gap-4 justify-between text-white/80 px-1 lg:px-0">
                <div className="flex-1 min-w-0">
                  <div className="font-meta text-[10px] tracking-[0.2em] text-white/40 mb-2">{project.category}</div>
                  <div className="font-display text-2xl md:text-3xl leading-tight text-white mb-2">{project.title}</div>
                  <p className="hidden lg:block font-body text-sm text-white/55 leading-relaxed line-clamp-5">{project.description}</p>
                </div>

                <div className="flex flex-wrap lg:flex-col gap-3 items-center lg:items-stretch">
                  <div className="flex gap-3">
                    <button type="button" onClick={() => go(-1)} aria-label="Previous channel" className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-[#26262c] shadow-[inset_0_2px_4px_rgba(255,255,255,0.08),0_4px_10px_rgba(0,0,0,0.5)] grid place-items-center text-lg hover:bg-[#30303a] active:scale-95 transition">◀</button>
                    <button type="button" onClick={() => go(1)} aria-label="Next channel" className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-[#26262c] shadow-[inset_0_2px_4px_rgba(255,255,255,0.08),0_4px_10px_rgba(0,0,0,0.5)] grid place-items-center text-lg hover:bg-[#30303a] active:scale-95 transition">▶</button>
                  </div>
                  {project.liveUrl && (
                    <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="font-meta text-[11px] tracking-widest text-center rounded-full border border-white/15 px-4 py-2.5 hover:border-white/40 hover:text-white transition">
                      OPEN LIVE SITE ↗
                    </a>
                  )}
                  <TransitionLink to={`/work/${project.slug}`} className="font-meta text-[11px] tracking-widest text-center rounded-full bg-white text-black px-4 py-2.5 hover:bg-[var(--color-accent)] hover:text-white transition">
                    CASE STUDY →
                  </TransitionLink>
                </div>
              </div>
            </div>

            {/* Channel strip */}
            <div className="mt-4 md:mt-6 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]" data-lenis-prevent-horizontal role="tablist" aria-label="Channels">
              {channels.map((p, n) => (
                <button
                  key={p.slug}
                  type="button"
                  role="tab"
                  aria-selected={n === ch}
                  onClick={() => tune(n)}
                  className={`shrink-0 font-meta text-[10px] tracking-widest rounded-full px-3 py-1.5 transition ${n === ch ? 'bg-[#7CFF8A] text-black' : 'bg-white/5 text-white/50 hover:text-white hover:bg-white/10'}`}
                >
                  {String(n + 1).padStart(2, '0')} {p.title.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          {/* Stand */}
          <div aria-hidden="true" className="mx-auto w-[30%] max-w-[300px] h-3 md:h-4 rounded-b-xl bg-[#0f0f12]" />
          <div aria-hidden="true" className="mx-auto w-[45%] max-w-[460px] h-2 rounded-full bg-black/20 blur-md mt-1" />
        </div>
      </div>
    </section>
  );
};
