import { Fragment, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from '../motion/SplitText';
import { TransitionLink } from '../ui/TransitionLink';
import { projects } from '../../data/projects';

gsap.registerPlugin(ScrollTrigger);

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const metrics = (slug) => projects.find((p) => p.slug === slug)?.metrics || [];

// The career so far, month by month: the rail runs from the first job to this month
const START = new Date(2026, 4, 1); // May 2026
const JOINED = new Date(2026, 7, 1); // Aug 2026
const monthIndex = (d) => (d.getFullYear() - START.getFullYear()) * 12 + d.getMonth() - START.getMonth();
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const tenure = (from) => {
  const m = Math.max(1, Math.round((Date.now() - from.getTime()) / (30.44 * 864e5)));
  return `${m} mo${m > 1 ? 's' : ''}`;
};

// Numbers inside a sentence stand out, so a skim still catches them
const Emph = ({ text }) => text.split(/(\d+\+?)/).map((part, i) => (i % 2 ? <strong key={i} className="font-semibold text-white">{part}</strong> : <Fragment key={i}>{part}</Fragment>));

const GRAYMAT = {
  points: [
    'Moved 20+ background jobs to a per-client pipeline with shadow runs, locks and failure alerts, on a live multi-tenant Next.js, TypeScript, PostgreSQL and Drizzle platform.',
    'Built Meta and TikTok ad attribution, warehouse return scanning, POS and Saudi courier integration.',
    'Own the graymat.ai website, including an MCP setup so merchants connect through Claude or ChatGPT.',
  ],
  tech: ['Next.js', 'TypeScript', 'PostgreSQL', 'Drizzle', 'MCP'],
};

const SAYLANI = {
  points: [
    'Built full-stack apps with React, Node.js, Express, MongoDB and TypeScript alongside designers and AI developers.',
    'Completed and certified by Saylani Welfare International Trust.',
  ],
  tech: ['React', 'Node.js', 'Express', 'MongoDB', 'TypeScript'],
};

const Chips = ({ items }) => (
  <div className="flex flex-wrap gap-2">
    {items.map((t) => (
      <span key={t} className="rx-chip rounded-full border border-white/12 hover:border-white/40 hover:bg-white/10 transition-colors bg-white/[0.05] px-3 py-1 font-body text-[13px] text-white/85">{t}</span>
    ))}
  </div>
);

const Points = ({ items }) => (
  <ul className="space-y-3.5">
    {items.map((t) => (
      <li key={t} className="rx-pt flex gap-3 font-body text-[14px] md:text-[15px] leading-relaxed text-white/70">
        <span aria-hidden="true" className="mt-2 w-1.5 h-1.5 shrink-0 rounded-full bg-[var(--color-accent)]" />
        <span><Emph text={t} /></span>
      </li>
    ))}
  </ul>
);

/* May 2026 → now, with each job as a lit stretch of the rail */
const Rail = () => {
  const now = new Date();
  const total = monthIndex(now) + 1;
  const at = (d) => `${(monthIndex(d) / total) * 100}%`;
  const ticks = Array.from({ length: total }, (_, i) => new Date(START.getFullYear(), START.getMonth() + i, 1));
  return (
    <div className="rx-rail relative mb-10 md:mb-14" aria-hidden="true">
      <div className="relative h-px bg-white/15">
        <div className="rx-seg absolute -top-px h-[3px] rounded-full bg-white/45 origin-left" style={{ left: 0, width: at(JOINED) }} />
        <div className="rx-seg absolute -top-px h-[3px] rounded-full bg-[var(--color-accent)] origin-left" style={{ left: at(JOINED), right: 0 }} />
        <span className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 flex w-3 h-3">
          <span className="absolute inset-0 rounded-full bg-[var(--color-accent)] animate-ping opacity-60" />
          <span className="relative w-3 h-3 rounded-full bg-[var(--color-accent)]" />
        </span>
      </div>
      <div className="relative mt-3 h-4 font-meta text-[10px] tracking-widest text-white/40">
        {ticks.map((d, i) => (
          <span key={i} className={`absolute -translate-x-1/2 first:translate-x-0 ${i % 2 ? 'hidden md:inline' : ''}`} style={{ left: at(d) }}>
            {MONTHS[d.getMonth()].toUpperCase()}{d.getMonth() === 0 || i === 0 ? ` ${String(d.getFullYear()).slice(2)}` : ''}
          </span>
        ))}
      </div>
      <div className="relative mt-4 h-5 font-meta text-[10px] tracking-widest">
        <span className="absolute left-0 text-white/55">SAYLANI · INTERN</span>
        <span className="absolute text-[#8ea2ff]" style={{ left: at(JOINED) }}>GRAYMAT · FULL-TIME</span>
      </div>
    </div>
  );
};

/* Graymat: what I do there, beside the product itself in a browser window */
const GraymatCard = () => {
  const stats = metrics('graymat');
  return (
    <li className="rx-job fx-spot lg:col-span-12 rounded-3xl border border-white/10 bg-white/[0.035] overflow-hidden grid lg:grid-cols-12">
      <div className="lg:col-span-6 p-6 md:p-10 flex flex-col">
        <div className="flex items-center gap-3 mb-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 text-emerald-300 px-2.5 py-1 font-meta text-[10px] tracking-widest">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> NOW
          </span>
          <span className="font-meta text-[10px] tracking-widest text-white/50">AUG 2026 – PRESENT · {tenure(JOINED).toUpperCase()}</span>
        </div>
        <h3 className="font-display text-[clamp(2.5rem,4.5vw,4rem)] leading-none tracking-[-0.035em]">Graymat</h3>
        <div className="mt-3 font-body text-base text-white/85">Full Stack Engineer <span className="text-white/45">· IDM Pakistan · Karachi</span></div>
        <p className="mt-6 mb-7 font-body text-[15px] md:text-base text-white/75 leading-relaxed max-w-xl">
          Building graymat.ai, an operations platform for cash-on-delivery brands: orders, warehouse, couriers, ads and finance.
        </p>
        <Points items={GRAYMAT.points} />
        <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
          <Chips items={GRAYMAT.tech} />
          <TransitionLink to="/work/graymat" className="font-meta text-[11px] tracking-widest text-white/70 hover:text-white border-b border-white/25 hover:border-white pb-0.5">
            CASE STUDY →
          </TransitionLink>
        </div>
      </div>

      <div className="lg:col-span-6 relative p-6 md:p-10 lg:pl-0 flex items-center">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_40%,rgba(49,87,255,0.28),transparent_65%)]" aria-hidden="true" />
        <div className="rx-shot relative w-full">
          <div className="fx-tilt rounded-xl overflow-hidden border border-white/15 bg-[#151518] shadow-[0_40px_90px_-30px_rgba(0,0,0,0.8)]" data-tilt="7">
            <div className="flex items-center gap-1.5 h-8 px-3 border-b border-white/10">
              {['#ff5f57', '#febc2e', '#28c840'].map((c) => <span key={c} className="w-2 h-2 rounded-full" style={{ background: c }} />)}
              <span className="mx-auto -translate-x-4 font-meta text-[10px] tracking-wide text-white/50">graymat.ai</span>
            </div>
            <img src="/assets/projects/Graymat/screen-1.webp" alt="The graymat.ai website" loading="lazy" width="1440" height="835" className="block w-full h-auto" />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 lg:absolute lg:mt-0 lg:-bottom-6 lg:left-6 lg:right-auto lg:flex">
            {stats.map((m) => (
              <div key={m.label} className="rx-stat rounded-2xl border border-white/12 bg-[#0b0b0d]/90 backdrop-blur px-4 py-3">
                <div className="font-display text-3xl leading-none tracking-[-0.03em]">{m.value}</div>
                <div className="mt-1 font-body text-[12px] text-white/60">{m.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </li>
  );
};

/* Saylani: the bootcamp, with its certificate */
const SaylaniCard = () => (
  <li className="rx-job fx-spot lg:col-span-12 rounded-3xl border border-white/10 bg-white/[0.02] p-6 md:p-10 grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
    <div className="lg:col-span-4">
      <div className="font-meta text-[10px] tracking-widest text-white/50 mb-5">MAY 2026 – AUG 2026 · 3 MOS</div>
      <h3 className="font-display text-[clamp(2rem,3.4vw,3rem)] leading-none tracking-[-0.03em]">Saylani</h3>
      <div className="mt-3 font-body text-[15px] text-white/85">Web & App Development Intern</div>
      <div className="mt-1 font-body text-[14px] text-white/45">Skill Accelerator Bootcamp, Batch 5.0 · Zaitoon Ashraf IT Park</div>
    </div>
    <div className="lg:col-span-5 space-y-6">
      <Points items={SAYLANI.points} />
      <Chips items={SAYLANI.tech} />
    </div>
    <TransitionLink to="/achievements" className="fx-tilt lg:col-span-3 group block" data-tilt="10" data-cursor="VIEW">
      <div className="relative rotate-[-2deg] group-hover:rotate-0 transition-transform duration-500 rounded-lg overflow-hidden border border-white/15 shadow-[0_25px_60px_-25px_rgba(0,0,0,0.9)]">
        <img src="/assets/certificates/saylani-internship.webp" alt="Saylani internship certificate" loading="lazy" width="1400" height="991" className="block w-full h-auto" />
      </div>
      <div className="mt-4 font-meta text-[10px] tracking-widest text-white/55 group-hover:text-white transition-colors">CERTIFICATE →</div>
    </TransitionLink>
  </li>
);

/* ---------- 03 / Experience ---------- */
export const RecruiterExperience = () => {
  const ref = useRef(null);
  useLayoutEffect(() => {
    if (reduced()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.rx-seg', { scaleX: 0 }, { scaleX: 1, duration: 1.1, stagger: 0.35, ease: 'power3.inOut', scrollTrigger: { trigger: '.rx-rail', start: 'top 85%', once: true } });
      gsap.fromTo('.rx-job', { y: 50, opacity: 0 }, {
        y: 0, opacity: 1, duration: 0.9, stagger: 0.15, ease: 'power3.out',
        scrollTrigger: { trigger: '.rx-jobs', start: 'top 80%', once: true },
      });
      // the screenshot drifts only where it sits beside the text; stacked on a phone it stays put
      if (window.innerWidth >= 1024) gsap.fromTo('.rx-shot', { y: 40, rotate: 1.5 }, { y: -20, rotate: 0, ease: 'none', scrollTrigger: { trigger: '.rx-shot', start: 'top bottom', end: 'bottom top', scrub: true } });
      // inside each card, the bullets slide in one by one and the chips pop after them
      gsap.utils.toArray('.rx-job').forEach((card) => {
        const st = { trigger: card, start: 'top 75%', once: true };
        gsap.fromTo(card.querySelectorAll('.rx-pt'), { x: -18, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: 'power3.out', delay: 0.25, scrollTrigger: st });
        gsap.fromTo(card.querySelectorAll('.rx-chip'), { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, stagger: 0.05, ease: 'back.out(2.2)', delay: 0.55, scrollTrigger: st });
      });
      gsap.fromTo('.rx-stat', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: '.rx-shot', start: 'top 70%', once: true } });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section data-jarvis-explain="Ahmed is a full-stack engineer at Graymat, and before that he was a web and app development intern at Saylani." ref={ref} id="experience" className="jarvis-section relative overflow-x-clip py-20 md:py-32 bg-[#0b0b0d] text-white">
      <div className="max-w-[1400px] mx-auto px-5 md:px-10">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12 md:mb-16">
          <div>
            <div className="text-meta text-white/50 flex items-center gap-3 mb-5">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] inline-block" />
              03 / EXPERIENCE
            </div>
            <SplitText as="h2" text="Where I work." className="font-display text-[clamp(3rem,7vw,6rem)] leading-[0.95] tracking-tight text-white" />
          </div>
          <TransitionLink to="/experience" className="self-start md:self-auto font-meta text-[11px] tracking-widest text-white/70 hover:text-white border-b border-white/25 hover:border-white pb-0.5">
            THE FULL STORY →
          </TransitionLink>
        </div>

        <Rail />

        <ol className="rx-jobs grid lg:grid-cols-12 gap-5 md:gap-6" role="list">
          <GraymatCard />
          <SaylaniCard />
        </ol>
      </div>
    </section>
  );
};
