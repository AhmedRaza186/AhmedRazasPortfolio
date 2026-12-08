import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Container } from '../components/layout/Container';
import { SEO } from '../components/common/SEO';
import { SplitText } from '../components/motion/SplitText';
import { useSound } from '../context/SoundContext';
import { createLift, pointAt, stopAt } from '../components/experience/liftScene';

gsap.registerPlugin(ScrollTrigger);

const FLOORS = [
  { label: 'ZAITOON ASHRAF IT PARK', title: 'Come inside.', intro: 'Scroll to walk in.' },
  {
    label: 'ZAITOON ASHRAF · FLOOR 1',
    title: 'Saylani',
    role: 'Web & App Development Intern',
    meta: 'May 11, 2026 – August 10, 2026 · Internship (bootcamp), Karachi',
    points: [
      'A three-month bootcamp at Zaitoon Ashraf IT Park: Skill Accelerator Bootcamp, Batch 5.0.',
      'Worked on real-world projects across AI, ML, mobile and web, building full-stack apps with React, Node.js, Express, MongoDB and TypeScript alongside designers and AI developers.',
      'Completed and certified by Saylani Welfare International Trust.',
    ],
  },
  {
    label: 'IDM PAKISTAN · FLOOR 1',
    title: 'Graymat',
    role: 'Full Stack Engineer',
    meta: 'Aug 2026 – Present · IDM Pakistan · Full-time · Karachi, Pakistan',
    intro: 'Building graymat.ai, an operations platform for cash-on-delivery brands: orders, warehouse, couriers, ads and finance.',
    points: [
      'Moved 20+ background jobs to a per-client pipeline with shadow runs, locks and failure alerts, on a live multi-tenant Next.js, TypeScript, PostgreSQL and Drizzle platform.',
      'Built Meta and TikTok ad attribution, warehouse return scanning, POS and Saudi courier integration.',
      'Own the graymat.ai website, including an MCP setup so merchants connect through Claude or ChatGPT.',
    ],
  },
  { label: 'FLOOR 2', title: 'Next floor.', intro: 'Under construction.' },
];

const explain = (f) => (f.role ? `Ahmed was at ${f.title} as a ${f.role}. ${f.intro || ''} ${f.points.join(' ')}` : `${f.title} ${f.intro}`);

export const Experience = () => {
  const { playLightRay } = useSound();
  const trackRef = useRef(null);
  const canvasRef = useRef(null);
  const textRef = useRef(null);
  const [stop, setStop] = useState(0);
  const [point, setPoint] = useState(0);
  const soundRef = useRef(playLightRay);
  useEffect(() => {
    soundRef.current = playLightRay;
  }, [playLightRay]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const lift = createLift(canvas, window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    let last = 0;
    const st = ScrollTrigger.create({
      trigger: trackRef.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: ({ progress }) => {
        lift.seek(progress);
        setPoint(pointAt(progress));
        const s = stopAt(progress);
        if (s === last) return;
        last = s;
        setStop(s);
        soundRef.current();
      },
    });
    lift.jump(st.progress);
    // Only draw while the building is on screen
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? lift.play() : lift.pause()));
    io.observe(canvas);
    const ro = new ResizeObserver(lift.resize);
    ro.observe(canvas);
    return () => {
      st.kill();
      io.disconnect();
      ro.disconnect();
      lift.pause();
    };
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.fromTo(textRef.current.querySelectorAll('.ex-in'), { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.06, ease: 'power2.out' });
  }, [stop]);

  const f = FLOORS[stop];

  return (
    <div className="relative bg-[var(--color-canvas)]">
      <SEO title="Experience" description="My professional work history and internships." />
      <Container>
        <div className="mb-14 md:mb-20 pt-6 md:pt-8">
          <span className="text-meta flex items-center gap-3 text-[var(--color-text-secondary)] mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-text-primary)] inline-block" />
            EXPERIENCE
          </span>
          <SplitText as="h1" trigger="mount" delay={0.55} text={'Professional\nExperience.'} className="font-display text-[clamp(3.5rem,7vw,6.5rem)] leading-[0.9] tracking-tight text-[var(--color-text-primary)]" />
          <p className="mt-8 font-meta text-[11px] tracking-[0.22em] uppercase text-[var(--color-text-secondary)]">Scroll to walk in ↓</p>
        </div>
      </Container>

      <div ref={trackRef} className="relative h-[900svh]">
        <div className="sticky top-0 h-[100svh] overflow-hidden bg-[#060a1a]">
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" role="img" aria-label="A street at night. Zaitoon Ashraf IT Park turns see-through as Ahmed walks up, showing the classes inside. He takes the lift to Saylani on floor 1, then walks on to the Graymat office at IDM Pakistan, where the next floor is under construction." />
          <div
            ref={textRef}
            className="absolute z-10 left-5 right-5 top-[100px] lg:right-auto lg:left-[max(2rem,calc((100vw-80rem)/2+2rem))] lg:top-[calc(50%+40px)] lg:-translate-y-1/2 lg:w-[clamp(300px,26vw,380px)] text-white jarvis-section"
            data-jarvis-explain={explain(f)}
          >
            <p className="ex-in font-meta text-[11px] tracking-[0.28em] text-[#ffcf8f]">{f.label}</p>
            <h2 className="ex-in mt-2 lg:mt-3 font-display text-[clamp(2.4rem,4.8vw,4.6rem)] leading-[0.95] tracking-tight">{f.title}</h2>
            {f.role && <p className="ex-in mt-2 lg:mt-4 text-base lg:text-xl font-semibold">{f.role}</p>}
            {f.meta && <p className="ex-in mt-1 text-[11px] lg:text-sm text-white/70">{f.meta}</p>}
            {f.intro && <p className={`ex-in mt-2 lg:mt-3 font-body leading-relaxed text-white/90 ${f.points ? 'text-[13px] leading-snug lg:text-[15px] lg:leading-relaxed' : 'text-base lg:text-lg'}`}>{f.intro}</p>}
            {f.points && (
              <ul className="ex-in mt-3 lg:mt-5 lg:space-y-4">
                {f.points.map((t, i) => (
                  <li
                    key={t}
                    className={`border-l-2 pl-3 lg:pl-4 font-body text-[13px] lg:text-[15px] leading-snug lg:leading-relaxed transition-colors duration-500 ${i === point ? 'border-[#ffcf8f] text-white' : 'max-lg:sr-only border-white/20 text-white/60'}`}
                  >
                    {t}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
