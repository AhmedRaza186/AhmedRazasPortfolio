import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLenis } from 'lenis/react';
import { Container } from '../components/layout/Container';
import { Footer } from '../components/layout/Footer';
import { SEO } from '../components/common/SEO';
import { SplitText } from '../components/motion/SplitText';
import { useSound } from '../context/SoundContext';
import { achievements } from '../data/achievements';
import { createMuseum, stopAt } from '../components/museum/museum3d';

gsap.registerPlugin(ScrollTrigger);

// Walking order, to match where the frames hang in museum3d
const PIECES = achievements.filter((a) => a.room);
const STOPS = [
  { label: 'ENTRANCE', title: 'After hours.', text: 'You have the torch. Scroll to walk in.' },
  ...PIECES.map((a, i) => ({ ...a, label: `${a.room} · ${i + 1} / ${PIECES.length}`, text: a.description, piece: i })),
  { label: 'THE LAST FRAME', title: 'Reserved.', text: 'For the next one.' },
];

export const Achievements = () => {
  const { playLightRay } = useSound();
  const lenis = useLenis();
  const trackRef = useRef(null);
  const canvasRef = useRef(null);
  const textRef = useRef(null);
  const dialogRef = useRef(null);
  const museumRef = useRef(null);
  const [stop, setStop] = useState(0);
  const [open, setOpen] = useState(0);
  const soundRef = useRef(playLightRay);
  useEffect(() => {
    soundRef.current = playLightRay;
  }, [playLightRay]);

  useEffect(() => {
    const canvas = canvasRef.current;
    let museum = null;
    try {
      museum = createMuseum(canvas, PIECES.map((a) => a.picture), window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch { /* no WebGL: the text and the certificates still work */ }
    museumRef.current = museum;
    let last = 0;
    const st = ScrollTrigger.create({
      trigger: trackRef.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: ({ progress }) => {
        museum?.seek(progress);
        const s = stopAt(progress);
        if (s === last) return;
        last = s;
        setStop(s);
        soundRef.current();
      },
    });
    if (!museum) return () => st.kill();
    museum.jump(st.progress);
    // Only draw while the museum is on screen
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? museum.play() : museum.pause()));
    io.observe(canvas);
    const ro = new ResizeObserver(museum.resize);
    ro.observe(canvas);
    return () => {
      st.kill();
      io.disconnect();
      ro.disconnect();
      museum.dispose();
    };
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.fromTo(textRef.current.querySelectorAll('.mu-in'), { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.06, ease: 'power2.out' });
  }, [stop]);

  const view = (i) => {
    setOpen(i);
    lenis?.stop();
    dialogRef.current.showModal();
  };
  const pieceUnder = (e) => {
    const box = canvasRef.current.getBoundingClientRect();
    const spot = [e.clientX - box.left, e.clientY - box.top];
    museumRef.current?.point(...spot);
    return museumRef.current?.pieceAt(...spot) ?? -1;
  };

  const s = STOPS[stop];
  const shown = PIECES[open];

  return (
    <div className="relative bg-[var(--color-canvas)]">
      <SEO title="Achievements" description="Certificates and hackathons, hung in a museum." />
      <Container>
        <div className="mb-14 md:mb-20 pt-6 md:pt-8">
          <span className="text-meta flex items-center gap-3 text-[var(--color-text-secondary)] mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-text-primary)] inline-block" />
            ACHIEVEMENTS
          </span>
          <SplitText as="h1" trigger="mount" delay={0.55} text={"Things\nI've earned."} className="font-display text-[clamp(3.5rem,7vw,6.5rem)] leading-[0.9] tracking-tight text-[var(--color-text-primary)]" />
          <p className="mt-8 font-meta text-[11px] tracking-[0.22em] uppercase text-[var(--color-text-secondary)]">Scroll to enter the museum ↓</p>
        </div>
      </Container>

      <ul className="sr-only">
        {PIECES.map((a) => (
          <li key={a.id}>{`${a.title}, ${a.issuer}, ${a.year}`}</li>
        ))}
      </ul>

      <div ref={trackRef} className="relative h-[950svh]">
        <div className="sticky top-0 h-[100svh] overflow-hidden bg-[#05060b]">
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full"
            role="img"
            aria-label="A museum at night, walked through by torchlight. Ahmed's certificates hang in gold frames, and each spotlight comes on as you reach it."
            onPointerMove={(e) => {
              e.currentTarget.style.cursor = pieceUnder(e) < 0 ? '' : 'zoom-in';
            }}
            onClick={(e) => {
              const i = pieceUnder(e);
              if (i >= 0) view(i);
            }}
          />
          <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(#05060b_0%,#05060bd9_30%,transparent_44%)] lg:bg-[linear-gradient(90deg,#05060bfa_0%,#05060bf0_30%,transparent_48%)]" />
          <div
            ref={textRef}
            className="absolute z-10 left-5 right-5 top-[100px] lg:right-auto lg:left-[max(2rem,calc((100vw-80rem)/2+2rem))] lg:top-[calc(50%+40px)] lg:-translate-y-1/2 lg:w-[clamp(300px,28vw,420px)] text-white pointer-events-none jarvis-section"
            data-jarvis-explain={`${s.title} ${s.text}`}
          >
            <p className="mu-in font-meta text-[11px] tracking-[0.28em] text-[#e9c46a]">{s.label}</p>
            <h2 className="mu-in mt-2 lg:mt-3 font-display text-[clamp(1.9rem,3.6vw,3.4rem)] leading-[1] tracking-tight">{s.title}</h2>
            {s.note && <p className="mu-in mt-2 lg:mt-4 text-sm lg:text-base font-semibold">{s.note}</p>}
            <p className={`mu-in mt-2 lg:mt-3 font-body text-[15px] leading-relaxed text-white/75 ${s.note ? 'max-lg:hidden' : ''}`}>{s.text}</p>
            {s.piece !== undefined && (
              <button
                type="button"
                onClick={() => view(s.piece)}
                className="mu-in pointer-events-auto mt-4 lg:mt-6 min-h-11 px-5 rounded-full border border-[#e9c46a]/60 text-sm font-semibold text-[#f6e7c1] hover:bg-[#e9c46a] hover:text-[#1a1208] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e9c46a] transition-colors"
              >
                View certificate
              </button>
            )}
          </div>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        aria-label={`${shown.title} certificate`}
        data-lenis-prevent
        onClose={() => lenis?.start()}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="m-auto p-0 bg-transparent max-w-[min(94vw,1200px)] max-h-[94svh] overflow-visible backdrop:bg-black/90"
      >
        <img src={shown.picture} alt={`${shown.title} certificate, ${shown.issuer}`} className="block max-w-full max-h-[80svh] border-[10px] border-[#c79a45] bg-white" />
        <div className="mt-4 flex items-center justify-between gap-4 text-sm text-white">
          <a href={shown.image} target="_blank" rel="noopener noreferrer" className="py-3 underline underline-offset-4">Open PDF</a>
          <button type="button" onClick={() => dialogRef.current.close()} className="min-h-11 px-5 rounded-full border border-white/50 font-semibold hover:bg-white hover:text-black transition-colors">Close</button>
        </div>
      </dialog>

      <Footer />
    </div>
  );
};
