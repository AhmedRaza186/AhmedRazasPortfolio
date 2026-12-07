import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useSound } from '../../context/SoundContext';
import { useTheme } from '../../context/ThemeContext';
import { Container } from '../layout/Container';
import { SplitText } from '../motion/SplitText';

gsap.registerPlugin(ScrollTrigger);

const milestones = [
  { num: '01', title: 'Design', cat: 'Graphic design & visual thinking', desc: 'Started by exploring visual design and learning how composition, typography, and interfaces communicate ideas.' },
  { num: '02', title: 'Experiment', cat: 'Creative experimentation & games', desc: 'Experimenting with interactive experiences and game development taught me to think beyond static visuals.' },
  { num: '03', title: 'Web Development', cat: 'HTML / CSS / JavaScript', desc: 'Web development became the point where design and logic started working together.' },
  { num: '04', title: 'Full Stack', cat: 'React / Node.js / Databases', desc: 'I moved from building interfaces to understanding the systems behind them — APIs, databases, authentication, and application architecture.' },
  { num: '05', title: 'AI / Automation', cat: 'AI-powered products & workflows', desc: "Now I'm exploring how AI can turn software from a tool into a system that can reason, automate, and assist." },
];

/* The scene is drawn in a 1600 × 1600 box. The trail is a smooth curve through these points. */
const TRAIL = [
  [550, 1530], [770, 1470], [1000, 1400], [860, 1300], [640, 1225], [730, 1110], [950, 1020], [900, 910],
  [755, 820], [805, 720], [930, 650], [860, 560], [835, 460], [875, 360], [860, 200],
];
const CAMPS = [0, 4, 8, 11, 14]; // indexes into TRAIL, one per milestone

const curve = (pts) => {
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0]} ${p2[1]}`;
  }
  return d;
};
const TRAIL_D = curve(TRAIL);

const TREES = [
  [120, 1500, 1], [180, 1520, 0.8], [250, 1490, 1.2], [330, 1530, 0.9], [420, 1505, 1.1], [1130, 1500, 1], [1200, 1480, 1.3],
  [1280, 1515, 0.9], [1370, 1495, 1.1], [1450, 1520, 0.8], [470, 1430, 0.7], [1080, 1440, 0.8], [600, 1395, 0.6], [1040, 1380, 0.6],
];

const PALETTE = {
  light: {
    sky: ['#eef2f3', '#f3e6d4', '#f6d6b4'],
    far: '#dcd9d0', far2: '#cfcabe', main: '#bdb4a3', shade: '#a39985', snow: '#fbfaf6', ground: '#8e9a7f', ground2: '#7a876c', tree: '#5d6b52',
    trail: 'rgba(255,255,255,0.75)', cloud: 'rgba(255,255,255,0.85)', label: '#1d1d1f',
  },
  dark: {
    sky: ['#0b0e1a', '#141a2e', '#2a2340'],
    far: '#1b2033', far2: '#20263b', main: '#363d55', shade: '#272c41', snow: '#c9d2e3', ground: '#1a2420', ground2: '#141c19', tree: '#0f1714',
    trail: 'rgba(255,255,255,0.35)', cloud: 'rgba(255,255,255,0.08)', label: '#f3f3f3',
  },
};

const useViewport = () => {
  const [vp, setVp] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }));
  useEffect(() => {
    let t;
    const on = () => {
      clearTimeout(t);
      t = setTimeout(() => setVp({ w: window.innerWidth, h: window.innerHeight }), 150);
    };
    window.addEventListener('resize', on);
    return () => {
      clearTimeout(t);
      window.removeEventListener('resize', on);
    };
  }, []);
  return vp;
};

export const JourneySection = () => {
  const { theme } = useTheme();
  const P = PALETTE[theme === 'dark' ? 'dark' : 'light'];
  const { playLightRay } = useSound();
  const vp = useViewport();
  const mobile = vp.w < 1024;
  // The world is taller than the screen; the camera pans up it as you climb.
  const worldH = mobile ? Math.round((vp.w * 1600) / 560) : Math.round(Math.max(vp.w, vp.h * 1.5));
  // On desktop the card is on the left, so the mountain moves right to keep the trail clear of it.
  const shift = mobile ? 0 : Math.round(Math.min(260, vp.w * 0.15));

  const trackRef = useRef(null);
  const worldRef = useRef(null);
  const farRef = useRef(null);
  const trailRef = useRef(null);
  const drawnRef = useRef(null);
  const hikerRef = useRef(null);
  const [camp, setCamp] = useState(0);
  const soundRef = useRef(playLightRay);
  useEffect(() => {
    soundRef.current = playLightRay;
  }, [playLightRay]);

  useEffect(() => {
    const trail = trailRef.current;
    const len = trail.getTotalLength();
    // Where each camp sits along the trail, as a fraction of its length
    const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    const fracs = CAMPS.map((i) => {
      if (i === 0) return 0;
      probe.setAttribute('d', curve(TRAIL.slice(0, i + 1)));
      return probe.getTotalLength() / len;
    });
    const drawn = drawnRef.current;
    drawn.style.strokeDasharray = `${len}`;
    const vh = window.innerHeight;
    const travel = Math.max(0, worldH - vh);
    // On phones the card sits at the top, so the camera may slide past the peak to keep the summit clear of it.
    const maxY = travel + (mobile ? vh * 0.3 : 0);
    const s = worldH / 1600;
    let last = 0;

    const apply = (p) => {
      const f = Math.min(1, p * 1.04);
      drawn.style.strokeDashoffset = `${len * (1 - f)}`;
      const pt = trail.getPointAtLength(len * f);
      hikerRef.current.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
      // The world hangs from the bottom of the screen; the camera slides it down to keep the hiker in view.
      const target = vh * (mobile ? 0.74 - 0.12 * f : 0.6);
      const y = Math.min(maxY, Math.max(0, target - (vh - worldH + pt.y * s)));
      worldRef.current.style.transform = `translate3d(${shift}px, ${y}px, 0)`;
      farRef.current.style.transform = `translate3d(0, ${y * 0.8}px, 0)`;
      let c = 0;
      fracs.forEach((fr, i) => {
        if (f >= fr - 0.005) c = i;
      });
      if (c !== last) {
        last = c;
        setCamp(c);
        soundRef.current();
      }
    };
    apply(0);
    const st = ScrollTrigger.create({
      trigger: trackRef.current,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => apply(self.progress),
    });
    return () => st.kill();
  }, [worldH, mobile, shift]);

  // Swap the camp card
  const cardRef = useRef(null);
  useEffect(() => {
    if (!cardRef.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.fromTo(cardRef.current.querySelectorAll('.jc-in'), { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.06, ease: 'power2.out' });
  }, [camp]);

  const m = milestones[camp];
  const atTop = camp === milestones.length - 1;

  return (
    <section className="relative pt-6 md:pt-8 overflow-x-clip">
      <Container>
        <div className="mb-14 md:mb-20 jarvis-section" data-jarvis-explain="This is Ahmed's Journey, told as a climb: from visual design at base camp to AI and automation at the summit.">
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
      <div ref={trackRef} className="relative" style={{ height: `${milestones.length * 90 + 60}svh` }}>
        <div className="sticky top-0 h-[100svh] overflow-hidden" style={{ background: `linear-gradient(to bottom, ${P.sky[0]}, ${P.sky[1]} 55%, ${P.sky[2]})` }}>
          {theme === 'dark' && (
            <div aria-hidden="true" className="absolute inset-0 opacity-70 bg-[radial-gradient(1px_1px_at_12%_18%,#fff,transparent),radial-gradient(1px_1px_at_32%_8%,#fff,transparent),radial-gradient(1.5px_1.5px_at_58%_22%,#fff,transparent),radial-gradient(1px_1px_at_76%_12%,#fff,transparent),radial-gradient(1px_1px_at_88%_30%,#fff,transparent),radial-gradient(1px_1px_at_45%_35%,#fff,transparent),radial-gradient(1px_1px_at_20%_40%,#fff,transparent)]" />
          )}

          {/* Distant range: moves slower than the mountain */}
          <div ref={farRef} aria-hidden="true" className="absolute inset-x-0 bottom-0 will-change-transform" style={{ height: worldH }}>
            <svg viewBox="0 0 1600 1600" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
              <path d="M0 1050 L150 880 L260 960 L400 760 L520 880 L610 830 L700 1600 L0 1600Z" fill={P.far} />
              <path d="M900 1600 L1040 960 L1120 860 L1220 940 L1330 720 L1450 860 L1600 760 L1600 1600Z" fill={P.far} />
              <path d="M0 1250 L200 1080 L330 1160 L480 1020 L620 1600 L0 1600Z M1000 1600 L1150 1080 L1300 1170 L1460 1000 L1600 1100 L1600 1600Z" fill={P.far2} />
            </svg>
          </div>

          {/* The mountain and trail */}
          <div ref={worldRef} className="absolute inset-x-0 bottom-0 will-change-transform" style={{ height: worldH }}>
            <svg viewBox="0 0 1600 1600" preserveAspectRatio="xMidYMid slice" className="w-full h-full overflow-visible" role="img" aria-label="A mountain with a trail climbing past five camps">
              {/* clouds */}
              <g className="jy-cloud" fill={P.cloud}>
                <ellipse cx="420" cy="640" rx="120" ry="22" />
                <ellipse cx="470" cy="625" rx="70" ry="24" />
              </g>
              <g className="jy-cloud jy-cloud-2" fill={P.cloud}>
                <ellipse cx="1180" cy="480" rx="140" ry="24" />
                <ellipse cx="1130" cy="466" rx="70" ry="22" />
              </g>

              <path d="M340 1600 L530 1180 L600 1230 L730 800 L770 830 L860 150 L940 560 L990 520 L1090 1000 L1140 960 L1280 1600 Z" fill={P.main} />
              <path d="M860 150 L940 560 L990 520 L1090 1000 L1140 960 L1280 1600 L930 1600 L900 900 L880 520 Z" fill={P.shade} />
              <path d="M860 150 L827 400 L848 382 L866 418 L885 380 L909 400 Z" fill={P.snow} />
              <path d="M-700 1470 L0 1480 Q 220 1410 470 1490 T 1000 1470 T 1600 1450 L1600 1600 L-700 1600 Z" fill={P.ground} />
              <path d="M-700 1530 L0 1540 Q 300 1500 600 1560 T 1600 1530 L1600 1600 L-700 1600 Z" fill={P.ground2} />
              {[[-80, 1470, 1], [-170, 1495, 0.8], [-260, 1475, 1.1], [-380, 1500, 0.9]].map(([x, y, k], i) => (
                <path key={`l${i}`} d={`M${x} ${y - 70 * k} L${x + 22 * k} ${y} L${x - 22 * k} ${y} Z`} fill={P.tree} />
              ))}
              {TREES.map(([x, y, s], i) => (
                <path key={i} d={`M${x} ${y - 70 * s} L${x + 22 * s} ${y} L${x - 22 * s} ${y} Z`} fill={P.tree} />
              ))}

              {/* trail: the whole route, then the part you've climbed */}
              <path ref={trailRef} d={TRAIL_D} fill="none" stroke={P.trail} strokeWidth="5" strokeDasharray="3 12" strokeLinecap="round" />
              <path ref={drawnRef} d={TRAIL_D} fill="none" stroke="var(--color-accent)" strokeWidth="6" strokeLinecap="round" />

              {/* camps */}
              {CAMPS.map((ti, i) => {
                const [x, y] = TRAIL[ti];
                const reached = i <= camp;
                const top = i === CAMPS.length - 1;
                const right = mobile ? !top : x > 800;
                const flagLeft = top && mobile;
                return (
                  <g key={i} transform={`translate(${x} ${y})`}>
                    {top ? (
                      <g>
                        <line x1="0" y1="0" x2="0" y2="-70" stroke={P.label} strokeWidth="3" />
                        <path d="M0 -70 L44 -58 L0 -46 Z" fill={reached ? 'var(--color-accent)' : P.trail} />
                      </g>
                    ) : (
                      <path d="M-18 0 L0 -30 L18 0 Z" fill={reached ? 'var(--color-accent)' : '#ffffff'} stroke={reached ? 'var(--color-accent)' : P.shade} strokeWidth="2" />
                    )}
                    <text
                      x={flagLeft ? -16 : top ? 56 : right ? 30 : -30}
                      y={top ? -48 : -6}
                      textAnchor={flagLeft ? 'end' : top || right ? 'start' : 'end'}
                      fontFamily="Inter, sans-serif"
                      fontSize="22"
                      fontWeight="600"
                      letterSpacing="2"
                      fill={P.label}
                      opacity={reached ? 1 : 0.45}
                    >
                      {`${milestones[i].num} ${milestones[i].title.toUpperCase()}`}
                    </text>
                  </g>
                );
              })}

              {/* the hiker */}
              <g ref={hikerRef}>
                <circle r="26" fill="var(--color-accent)" opacity="0.18" className="jy-pulse" />
                <circle r="11" fill="var(--color-accent)" stroke="#fff" strokeWidth="4" />
              </g>
            </svg>
          </div>

          {/* Camp card */}
          <div
            ref={cardRef}
            className="absolute z-10 left-4 right-4 top-[100px] lg:right-auto lg:left-[max(2rem,calc((100vw-80rem)/2+2rem))] lg:top-1/2 lg:-translate-y-1/2 lg:w-[380px] rounded-2xl bg-[var(--color-canvas)]/90 border border-[var(--color-border-subtle)] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.35)] p-5 md:p-7 jarvis-section"
            data-jarvis-explain={`Camp ${m.num}: ${m.title}. ${m.desc}`}
          >
            <div className="jc-in flex items-center justify-between font-meta text-[10px] tracking-[0.25em] text-[var(--color-text-secondary)]">
              <span>{atTop ? 'THE SUMMIT · STILL CLIMBING' : `CAMP ${m.num} / 05`}</span>
              <span className="flex gap-1" aria-hidden="true">
                {milestones.map((_, i) => (
                  <span key={i} className={`h-1 rounded-full transition-all duration-500 ${i <= camp ? 'w-4 bg-[var(--color-accent)]' : 'w-1.5 bg-[var(--color-border-strong)]'}`} />
                ))}
              </span>
            </div>
            <h2 className="jc-in mt-3 lg:mt-4 font-display text-[clamp(1.9rem,3.2vw,2.6rem)] leading-none tracking-tight text-[var(--color-text-primary)]">{m.title}</h2>
            <p className="jc-in mt-3 text-xs font-semibold tracking-wider text-[var(--color-text-primary)]">{m.cat}</p>
            <p className="jc-in mt-2 lg:mt-3 font-body text-sm md:text-base leading-relaxed text-[var(--color-text-secondary)]">{m.desc}</p>
          </div>
        </div>
      </div>

      {/* Bottom context */}
      <Container>
        <div className="jarvis-section py-24 md:py-32" data-jarvis-explain="Ahmed is still figuring things out, but the direction is becoming clearer: build useful products, understand the systems behind them, and use technology to solve real problems.">
          <div className="flex flex-col items-center text-center">
            <span className="text-meta text-[var(--color-accent)] mb-6 flex items-center gap-3">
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
