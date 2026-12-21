import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from '../motion/SplitText';
import { TransitionLink } from '../ui/TransitionLink';
import { projects } from '../../data/projects';

gsap.registerPlugin(ScrollTrigger);

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const metric = (slug, label) => projects.find((p) => p.slug === slug)?.metrics?.find((m) => m.label === label)?.value;

/* Small pictures of what each number counts. Drawn, not data: the number beside it is the fact. */
const JobsArt = () => (
  <div className="grid grid-cols-8 gap-1.5 w-full max-w-[220px]">
    {Array.from({ length: 24 }, (_, i) => (
      <span key={i} style={{ '--i': i }} className={`rb-cell aspect-square rounded-[4px] ${i < 20 ? 'rb-cell-on bg-[var(--color-accent)]' : 'border border-dashed border-[var(--color-border-strong)]'}`} />
    ))}
  </div>
);

const TestsArt = () => (
  <div className="w-full max-w-[240px] font-meta text-[10px] tracking-widest">
    <div className="flex items-end gap-[3px] h-14">
      {Array.from({ length: 30 }, (_, i) => (
        <span key={i} className="rb-bar flex-1 rounded-sm bg-emerald-500/80 origin-bottom" style={{ height: `${45 + ((i * 37) % 55)}%`, '--i': i }} />
      ))}
    </div>
    <div className="mt-2.5 flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
      <span>✓</span> TEST SUITE · REAL POSTGRES
    </div>
  </div>
);

const ModelsArt = () => {
  const boxes = [[8, 8], [84, 4], [160, 14], [30, 62], [112, 58], [176, 70]];
  const links = [[0, 1], [1, 2], [0, 3], [1, 4], [3, 4], [4, 5], [2, 5]];
  return (
    <svg viewBox="0 0 220 96" className="w-full max-w-[230px] h-auto" aria-hidden="true">
      {links.map(([a, b]) => (
        <line key={`${a}${b}`} className="rb-line" x1={boxes[a][0] + 20} y1={boxes[a][1] + 11} x2={boxes[b][0] + 20} y2={boxes[b][1] + 11} stroke="var(--color-border-strong)" strokeWidth="1.2" />
      ))}
      {boxes.map(([x, y], i) => (
        <g key={i} className="rb-node">
          <rect x={x} y={y} width="40" height="22" rx="5" fill="var(--color-canvas)" stroke="var(--color-accent)" strokeWidth="1.4" />
          <rect x={x} y={y} width="40" height="7" rx="3" fill="var(--color-accent)" />
        </g>
      ))}
    </svg>
  );
};

const AgentsArt = () => {
  const n = 5;
  const pts = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 - Math.PI / 2; return [110 + Math.cos(a) * 70, 48 + Math.sin(a) * 38]; });
  return (
    <svg viewBox="0 0 220 96" className="w-full max-w-[230px] h-auto" aria-hidden="true">
      {pts.map(([x, y], i) => <line key={i} className="rb-line rb-flow" x1="110" y1="48" x2={x} y2={y} stroke="var(--color-border-strong)" strokeWidth="1.2" strokeDasharray="3 3" />)}
      <circle cx="110" cy="48" r="13" fill="var(--color-text-primary)" />
      <circle cx="110" cy="48" r="4" fill="var(--color-canvas)" />
      {pts.map(([x, y], i) => (
        <g key={i} className="rb-node">
          <circle cx={x} cy={y} r="10" fill="var(--color-accent)" />
          <text x={x} y={y + 3.5} textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#fff">{i + 1}</text>
        </g>
      ))}
    </svg>
  );
};

const IMPACT = [
  { value: metric('graymat', 'background jobs') || '20+', label: 'background jobs moved to a per-client pipeline', where: 'Graymat', slug: 'graymat', art: <JobsArt /> },
  { value: metric('chota-boss-os', 'automated tests') || '393', label: 'automated tests in one product', where: 'Chota Boss OS', slug: 'chota-boss-os', art: <TestsArt /> },
  { value: metric('chota-boss-os', 'database models') || '46', label: 'database models designed', where: 'Chota Boss OS', slug: 'chota-boss-os', art: <ModelsArt /> },
  { value: metric('tandembridge', 'AI coding agents') || '5', label: 'AI coding agents coordinated', where: 'TandemBridge', slug: 'tandembridge', art: <AgentsArt /> },
];

const STACK = [
  ['Frontend', ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'GSAP']],
  ['Backend', ['Node.js', 'Express', 'REST APIs']],
  ['Data', ['PostgreSQL', 'Drizzle ORM', 'Prisma', 'MongoDB']],
  ['AI & integrations', ['MCP', 'Meta Ads API', 'TikTok Ads API']],
];

// "20+" → 20 and "+", so the digits can count up while the suffix stays put
const split = (v) => { const m = String(v).match(/^(\d+)(.*)$/); return m ? [Number(m[1]), m[2]] : [null, String(v)]; };

/* ---------- 04 / What I bring ---------- */
export const RecruiterNumbers = () => {
  const ref = useRef(null);
  useLayoutEffect(() => {
    if (reduced()) return;
    const ctx = gsap.context(() => {
      const st = { trigger: '.rb-cards', start: 'top 80%', once: true };
      gsap.fromTo('.rb-card', { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, stagger: 0.1, ease: 'power3.out', scrollTrigger: st });
      gsap.utils.toArray('.rb-count').forEach((el) => {
        const to = Number(el.dataset.to);
        const o = { v: 0 };
        el.textContent = '0';
        gsap.to(o, { v: to, duration: 1.6, ease: 'power2.out', delay: 0.2, scrollTrigger: st, onUpdate: () => { el.textContent = Math.round(o.v); } });
      });
      gsap.fromTo('.rb-cell', { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35, stagger: 0.03, ease: 'back.out(2)', scrollTrigger: st, delay: 0.3 });
      gsap.fromTo('.rb-bar', { scaleY: 0 }, { scaleY: 1, duration: 0.5, stagger: 0.025, ease: 'power3.out', scrollTrigger: st, delay: 0.3 });
      gsap.fromTo('.rb-node', { opacity: 0, scale: 0.6, transformOrigin: 'center' }, { opacity: 1, scale: 1, duration: 0.45, stagger: 0.07, ease: 'back.out(2)', scrollTrigger: st, delay: 0.4 });
      gsap.fromTo('.rb-line', { opacity: 0 }, { opacity: 1, duration: 0.6, stagger: 0.05, scrollTrigger: st, delay: 0.8 });
      gsap.fromTo('.rb-row', { y: 24, opacity: 0 }, {
        y: 0, opacity: 1, duration: 0.7, stagger: 0.08, ease: 'power3.out',
        scrollTrigger: { trigger: '.rb-stack', start: 'top 85%', once: true },
      });
      gsap.fromTo('.rb-chip', { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, stagger: 0.03, ease: 'power3.out', delay: 0.2, scrollTrigger: { trigger: '.rb-stack', start: 'top 85%', once: true } });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section data-jarvis-explain="What Ahmed brings to a team: shipped numbers from real projects, and the stack he works in every day." ref={ref} id="bring" className="jarvis-section py-20 md:py-32 bg-[var(--color-canvas)] border-t border-[var(--color-border-subtle)]">
      <div className="max-w-[1400px] mx-auto px-5 md:px-10">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12 md:mb-16">
          <div>
            <div className="text-meta text-[var(--color-text-secondary)] flex items-center gap-3 mb-5">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] inline-block" />
              04 / WHAT I BRING
            </div>
            <SplitText
              as="h2"
              text={'Numbers from\nreal work.'}
              className="font-display text-[clamp(3rem,6.5vw,5.75rem)] leading-[0.95] tracking-tight text-[var(--color-text-primary)]"
            />
          </div>
          <p className="font-body text-base md:text-lg text-[var(--color-text-secondary)] max-w-xs md:text-right">
            Counted from the code, not estimated. Each one opens the project it came from.
          </p>
        </div>

        <ul className="rb-cards grid sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5" role="list">
          {IMPACT.map((m) => {
            const [n, suffix] = split(m.value);
            return (
              <li key={m.label} className="rb-card">
                <TransitionLink
                  to={`/work/${m.slug}`}
                  data-cursor="OPEN"
                  data-tilt="8"
                  aria-label={`${m.value} ${m.label}, ${m.where}`}
                  className="fx-spot fx-tilt group h-full flex flex-col rounded-3xl border border-[var(--color-border-subtle)] bg-[var(--color-elevated)] p-6 md:p-7 hover:border-[var(--color-text-primary)] transition-[border-color] duration-300"
                >
                  <div className="h-28 flex items-center mb-6" aria-hidden="true">{m.art}</div>
                  <div className="mt-auto">
                    <div className="font-display text-[clamp(3rem,5vw,4.5rem)] leading-none tracking-[-0.04em] text-[var(--color-text-primary)] tabular-nums" aria-hidden="true">
                      {n === null ? suffix : <><span className="rb-count" data-to={n}>{n}</span>{suffix}</>}
                    </div>
                    <p className="mt-3 font-body text-[15px] leading-snug text-[var(--color-text-secondary)] min-h-[2.75em]">{m.label}</p>
                    <div className="mt-5 pt-4 border-t border-[var(--color-border-subtle)] flex items-center justify-between font-meta text-[10px] tracking-widest">
                      <span className="text-[var(--color-accent-text)]">{m.where.toUpperCase()}</span>
                      <span className="text-[var(--color-text-secondary)] group-hover:text-[var(--color-text-primary)] group-hover:translate-x-1 transition-[color,transform]">→</span>
                    </div>
                  </div>
                </TransitionLink>
              </li>
            );
          })}
        </ul>

        <div className="rb-stack mt-16 md:mt-24 grid lg:grid-cols-12 gap-8 lg:gap-16">
          <div className="lg:col-span-4">
            <h3 className="font-display text-[clamp(1.75rem,3vw,2.5rem)] leading-none tracking-[-0.03em] text-[var(--color-text-primary)] mb-3">The stack I use daily.</h3>
            <p className="font-body text-base text-[var(--color-text-secondary)] max-w-sm">The same tools I ship with at Graymat and in my own products.</p>
          </div>
          <div className="lg:col-span-8">
            {STACK.map(([k, items]) => (
              <div key={k} className="rb-row flex flex-col sm:flex-row sm:items-baseline gap-3 sm:gap-8 py-5 border-t border-[var(--color-border-subtle)] last:border-b">
                <div className="sm:w-40 shrink-0 font-meta text-[10px] tracking-widest text-[var(--color-text-secondary)]">{k.toUpperCase()}</div>
                <div className="flex flex-wrap gap-2">
                  {items.map((t) => (
                    <span key={t} className="rb-chip rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-elevated)] px-3.5 py-1.5 font-body text-[14px] text-[var(--color-text-primary)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent-text)] transition-colors">{t}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
