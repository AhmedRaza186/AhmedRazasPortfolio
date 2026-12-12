import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from '../motion/SplitText';
import { usePersona } from '../../context/PersonaContext';
import { packages, regions } from '../../data/pricing';

gsap.registerPlugin(ScrollTrigger);

const WHATSAPP = 'https://wa.me/923320397145?text=' + encodeURIComponent("Hi Ahmed, I'd like to start with a quick call about my business.");

/* Small illustrations, one per step. Purely visual. */
const ChatArt = () => (
  <div className="space-y-2 font-body text-[13px]">
    <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-[var(--color-canvas)] px-3.5 py-2.5 text-[var(--color-text-primary)]">
      Hi Ahmed, orders come in on WhatsApp and we keep losing track of them.
    </div>
    <div className="ml-auto max-w-[75%] rounded-2xl rounded-tr-sm bg-[#d9fdd3] px-3.5 py-2.5 text-[#111]">
      Let's do a quick call. 15 minutes?
    </div>
  </div>
);

const QuoteArt = ({ price }) => (
  <div className="rounded-xl bg-[var(--color-canvas)] p-4 font-body text-[13px]">
    <div className="flex items-center justify-between mb-3">
      <span className="font-medium text-[var(--color-text-primary)]">Business Website</span>
      <span className="font-meta text-[10px] tracking-widest rounded-full bg-[var(--color-text-primary)] text-[var(--color-canvas)] px-2 py-0.5">FIXED</span>
    </div>
    {['Scope', 'Timeline', 'Price'].map((k) => (
      <div key={k} className="flex items-center justify-between py-1.5 border-t border-[var(--color-border-subtle)] text-[var(--color-text-secondary)]">
        <span>{k}</span>
        <span className="text-[var(--color-text-primary)]">{k === 'Price' ? price : '✓ agreed'}</span>
      </div>
    ))}
  </div>
);

const PreviewArt = () => (
  <div className="rounded-xl bg-[var(--color-canvas)] overflow-hidden font-body text-[12px]">
    <div className="flex items-center gap-1.5 px-3 py-2 border-b border-[var(--color-border-subtle)]">
      <span className="w-2 h-2 rounded-full bg-[#FF5F57]" /><span className="w-2 h-2 rounded-full bg-[#FEBC2E]" /><span className="w-2 h-2 rounded-full bg-[#28C840]" />
      <span className="ml-2 truncate text-[var(--color-text-secondary)]">preview link · this week</span>
    </div>
    <div className="p-3.5 space-y-2.5">
      {[1, 2, 3].map((w) => (
        <div key={w} className="flex items-center gap-3">
          <span className="w-14 shrink-0 text-[var(--color-text-secondary)]">Week {w}</span>
          <span className="h-1.5 flex-1 rounded-full bg-[var(--color-border-subtle)] overflow-hidden">
            <span className="block h-full rounded-full bg-[var(--color-accent)]" style={{ width: w < 3 ? '100%' : '45%' }} />
          </span>
        </div>
      ))}
    </div>
  </div>
);

const LiveArt = () => (
  <div className="rounded-xl bg-[var(--color-canvas)] p-4 font-body text-[13px] flex items-center justify-between gap-4">
    <div className="flex items-center gap-2.5">
      <span className="relative flex w-2.5 h-2.5">
        <span className="absolute inset-0 rounded-full bg-emerald-500 animate-ping opacity-60" />
        <span className="relative w-2.5 h-2.5 rounded-full bg-emerald-500" />
      </span>
      <span className="text-[var(--color-text-primary)] font-medium">Your site is live</span>
    </div>
    <span className="font-meta text-[10px] tracking-widest text-[var(--color-text-secondary)]">CARE PLAN · ON</span>
  </div>
);

export const ProcessSection = ({ content }) => {
  const ref = useRef(null);
  const { region } = usePersona();
  const r = regions[region] || regions.ROW;
  const business = packages.find((p) => p.id === 'business');

  const steps = [
    { t: 'WhatsApp call', d: 'Tell me about the business and what is slowing it down. 15 minutes, free.', art: <ChatArt /> },
    { t: 'Fixed quote', d: 'A clear plan, price and timeline. No hourly surprises.', art: <QuoteArt price={`from ${r.format(business.price[r.id])}`} /> },
    { t: 'Weekly previews', d: 'You see a live link every week and change direction early.', art: <PreviewArt /> },
    { t: 'Launch & care', d: 'I put it live, hand it over, and stay on call if you want the Care Plan.', art: <LiveArt /> },
  ];
  const c = content || {
    explain: 'Ahmed works in four steps, and at every one of them you know what is happening and what it costs.',
    label: '05 / HOW IT WORKS',
    title: 'From WhatsApp\nto live.',
    blurb: 'Four steps. At every one of them you know what is happening and what it costs.',
    cta: { href: WHATSAPP, label: 'Start with step one', external: true },
    steps,
  };

  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      // The line fills as you read down the steps.
      gsap.fromTo('.ps-fill', { scaleY: 0 }, {
        scaleY: 1, ease: 'none',
        scrollTrigger: { trigger: '.ps-steps', start: 'top 60%', end: 'bottom 60%', scrub: 0.4 },
      });
      gsap.utils.toArray('.ps-step').forEach((step) => {
        ScrollTrigger.create({ trigger: step, start: 'top 62%', toggleClass: { targets: step, className: 'is-on' } });
        gsap.from(step.querySelector('.ps-art'), {
          y: 40, opacity: 0, rotate: 1.5, duration: 0.9, ease: 'power3.out',
          scrollTrigger: { trigger: step, start: 'top 75%', once: true },
        });
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section data-jarvis-explain={c.explain} ref={ref} id="process" className="jarvis-section py-20 md:py-32 bg-[var(--color-canvas)] border-t border-[var(--color-border-subtle)]">
      <div className="max-w-[1400px] mx-auto px-5 md:px-10 grid lg:grid-cols-12 gap-14 lg:gap-16 items-start">
        <div className="lg:col-span-5 lg:sticky lg:top-32">
          <div className="text-meta text-[var(--color-text-secondary)] flex items-center gap-3 mb-5">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] inline-block" />
            {c.label}
          </div>
          <SplitText
            as="h2"
            text={c.title}
            className="font-display text-[clamp(3rem,6.5vw,5.75rem)] leading-[0.95] tracking-tight text-[var(--color-text-primary)] mb-6"
          />
          <p className="font-body text-lg text-[var(--color-text-secondary)] max-w-sm mb-8">
            {c.blurb}
          </p>
          <a
            href={c.cta.href}
            {...(c.cta.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--color-text-primary)] text-[var(--color-canvas)] pl-5 pr-2 py-2 font-body text-sm font-medium hover:bg-[var(--color-accent)] hover:text-white transition-colors duration-300"
          >
            {c.cta.label}
            <span className="grid place-items-center w-7 h-7 rounded-full bg-[var(--color-canvas)] text-[var(--color-text-primary)]">↗</span>
          </a>
        </div>

        <ol className="ps-steps relative lg:col-span-7" role="list">
          {/* timeline track + fill */}
          <span aria-hidden="true" className="absolute left-[19px] top-2 bottom-2 w-px bg-[var(--color-border-subtle)]" />
          <span aria-hidden="true" className="ps-fill absolute left-[19px] top-2 bottom-2 w-px bg-[var(--color-accent)] origin-top" />

          {c.steps.map((s, i) => (
            <li key={s.t} className="ps-step group relative pl-16 md:pl-20 pb-14 md:pb-20 last:pb-0">
              <span className="absolute left-0 top-0 grid place-items-center w-10 h-10 rounded-full border border-[var(--color-border-strong)] bg-[var(--color-canvas)] font-meta text-xs text-[var(--color-text-secondary)] transition-colors duration-500 group-[.is-on]:bg-[var(--color-accent)] group-[.is-on]:border-[var(--color-accent)] group-[.is-on]:text-white">
                0{i + 1}
              </span>
              <h3 className="font-display text-[clamp(1.75rem,3vw,2.5rem)] leading-none tracking-[-0.03em] text-[var(--color-text-primary)] pt-1 mb-3">{s.t}</h3>
              <p className="font-body text-base md:text-lg text-[var(--color-text-secondary)] max-w-md mb-6">{s.d}</p>
              <div className="ps-art max-w-md rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-elevated)] p-3 md:p-4 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.25)]">
                {s.art}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};
