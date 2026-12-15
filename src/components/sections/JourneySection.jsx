import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useSound } from '../../context/SoundContext';
import { Container } from '../layout/Container';
import { SplitText } from '../motion/SplitText';
import { createScene, stopAt } from '../journey/scene';

gsap.registerPlugin(ScrollTrigger);

const milestones = [
  { num: '01', title: 'Design', cat: 'Graphic design & visual thinking', desc: 'Started by exploring visual design and learning how composition, typography, and interfaces communicate ideas.' },
  { num: '02', title: 'Experiment', cat: 'Creative experimentation & games', desc: 'Experimenting with interactive experiences and game development taught me to think beyond static visuals.' },
  { num: '03', title: 'Web Development', cat: 'HTML / CSS / JavaScript', desc: 'Web development became the point where design and logic started working together.' },
  { num: '04', title: 'Full Stack', cat: 'React / Node.js / Databases', desc: 'I moved from building interfaces to understanding the systems behind them — APIs, databases, authentication, and application architecture.' },
  { num: '05', title: 'AI / Automation', cat: 'AI-powered products & workflows', desc: "Now I'm exploring how AI can turn software from a tool into a system that can reason, automate, and assist." },
];

// The peak he hasn't reached
const SUMMIT = { title: 'Success', cat: 'Not there yet', desc: 'Still climbing.' };
const STOPS = [...milestones, SUMMIT];
// The same titles, broken into lines for the sky
const TITLES = [['DESIGN'], ['EXPERIMENT'], ['WEB', 'DEVELOPMENT'], ['FULL', 'STACK'], ['AI /', 'AUTOMATION'], ['SUCCESS']];

export const JourneySection = () => {
  const { playLightRay } = useSound();
  const trackRef = useRef(null);
  const canvasRef = useRef(null);
  const [camp, setCamp] = useState(0);
  const soundRef = useRef(playLightRay);
  useEffect(() => {
    soundRef.current = playLightRay;
  }, [playLightRay]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const scene = createScene(canvas, TITLES, window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    let last = 0;
    const st = ScrollTrigger.create({
      trigger: trackRef.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: ({ progress }) => {
        scene.seek(progress);
        const c = stopAt(progress);
        if (c === last) return;
        last = c;
        setCamp(c);
        soundRef.current();
      },
    });
    scene.jump(st.progress);
    // Only draw while the scene is on screen
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? scene.play() : scene.pause()));
    io.observe(canvas);
    const ro = new ResizeObserver(scene.resize);
    ro.observe(canvas);
    return () => {
      st.kill();
      io.disconnect();
      ro.disconnect();
      scene.pause();
    };
  }, []);

  // Swap the camp card
  const cardRef = useRef(null);
  useEffect(() => {
    if (!cardRef.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.fromTo(cardRef.current.querySelectorAll('.jc-in'), { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.06, ease: 'power2.out' });
  }, [camp]);

  const m = STOPS[camp];
  const atTop = camp === STOPS.length - 1;

  return (
    <section className="relative pt-6 md:pt-8 overflow-x-clip">
      <Container>
        <div className="mb-14 md:mb-20 jarvis-section" data-jarvis-explain="This is Ahmed's Journey, told as a climb: from visual design at the foot of the mountain, through AI and automation, toward a summit called success that Ahmed hasn't reached yet.">
          <span className="text-meta flex items-center gap-3 text-[var(--color-text-secondary)] mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] inline-block" />
            05 / JOURNEY
          </span>
          <SplitText as="h1" trigger="mount" delay={0.55} text={'How I got here.'} className="font-display text-[clamp(3.5rem,7vw,6.5rem)] leading-[0.9] tracking-tight mb-6" />
          <p className="font-body text-xl md:text-2xl text-[var(--color-text-secondary)] max-w-2xl">
            From visual design and experimentation to building full-stack products and exploring AI-driven systems.
          </p>
          <p className="mt-8 font-meta text-[11px] tracking-[0.22em] uppercase text-[var(--color-text-secondary)]">Scroll to climb ↓</p>
        </div>
      </Container>

      {/* The climb */}
      <div ref={trackRef} className="relative" style={{ height: `${STOPS.length * 90 + 60}svh` }}>
        <div className="sticky top-0 h-[100svh] overflow-hidden bg-[#070d1f]">
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" role="img" aria-label="Side view of Ahmed hiking up a mountain past five milestones as the sun rises. The peak, Success, is still ahead." />
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[6svh] bg-black" />

          <div
            ref={cardRef}
            className="absolute z-10 left-5 right-5 top-[37svh] lg:right-auto lg:left-[max(2rem,calc((100vw-80rem)/2+2rem))] lg:top-[58svh] lg:w-[400px] text-white jarvis-section"
            data-jarvis-explain={atTop ? `The summit: ${m.title}. Not there yet, still climbing.` : `Chapter ${m.num}: ${m.title}. ${m.desc}`}
          >
            <div className="jc-in flex items-center gap-4 font-meta text-[11px] tracking-[0.28em] text-white/75">
              <span>{atTop ? 'THE SUMMIT' : `CHAPTER ${m.num} / 05`}</span>
              <span className="flex gap-1" aria-hidden="true">
                {STOPS.map((_, i) => (
                  <span key={i} className={`h-[3px] rounded-full transition-all duration-500 ${i <= camp && i < milestones.length ? 'w-5 bg-white' : 'w-2 bg-white/35'}`} />
                ))}
              </span>
            </div>
            <h2 className="sr-only">{m.title}</h2>
            <p className="jc-in mt-3 lg:mt-4 text-base lg:text-xl font-semibold text-[#ffcf8f]">{m.cat}</p>
            <p className="jc-in mt-2 font-body text-[15px] md:text-lg leading-relaxed text-white [text-shadow:0_1px_12px_rgba(0,0,0,0.5)]">{m.desc}</p>
          </div>
        </div>
      </div>

      {/* Bottom context */}
      <Container>
        <div className="jarvis-section py-24 md:py-32" data-jarvis-explain="Ahmed is still figuring things out, but the direction is becoming clearer: build useful products, understand the systems behind them, and use technology to solve real problems.">
          <div className="flex flex-col items-center text-center">
            <span className="text-meta text-[var(--color-accent-text)] mb-6 flex items-center gap-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] inline-block" />
              THE DIRECTION
            </span>
            <h2 className="font-display text-[clamp(2rem,4vw,3.5rem)] leading-[1.1] tracking-tight text-[var(--color-text-primary)] max-w-4xl mx-auto">
              I&apos;m still figuring things out — but the direction is becoming clearer: build useful products, understand the systems behind them, and use technology to solve real problems.
            </h2>
          </div>
        </div>
      </Container>
    </section>
  );
};
