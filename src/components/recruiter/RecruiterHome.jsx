import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useStagedMount } from '../../utils/useStagedMount';
import { ClientHero } from '../client/ClientHero';
import { IntroSection } from '../client/IntroSection';
import { TVShowcase } from '../client/TVShowcase';
import { ProcessSection } from '../client/ProcessSection';
import { EmailModal, ContactDetails, WaIcon, NUMBER } from '../client/ClientContact';
import { SplitText } from '../motion/SplitText';
import { Footer } from '../layout/Footer';
import { siteConfig } from '../../data/site';
import { RecruiterExperience } from './RecruiterExperience';
import { RecruiterNumbers } from './RecruiterNumbers';
import { useRecruiterFx } from './useRecruiterFx';

gsap.registerPlugin(ScrollTrigger);

const LINKEDIN = siteConfig.sameAs.find((u) => u.includes('linkedin'));
const GITHUB = siteConfig.sameAs.find((u) => u.includes('github'));
const HELLO = "Hi Ahmed, I found your portfolio and I'd like to talk about a role.";
const WA = `https://wa.me/${NUMBER}?text=${encodeURIComponent(HELLO)}`;
const RESUME = { href: siteConfig.cvUrl, label: 'Download résumé', download: true };

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const HERO = {
  explain: 'Ahmed is a full-stack engineer at Graymat (IDM Pakistan) in Karachi, working on a live multi-tenant Next.js, TypeScript and PostgreSQL platform.',
  role: ' · Full-stack engineer, Karachi',
  status: 'OPEN TO ROLES',
  aria: 'I ship production software.',
  lead: 'I ship',
  words: ['production', 'full-stack', 'typed', 'tested'],
  punct: '',
  line2: 'software.',
  blurb: 'Full-stack engineer at Graymat (IDM Pakistan). I work on graymat.ai, a live multi-tenant platform for cash-on-delivery brands: background jobs, ad attribution, courier and POS integrations.',
  cta: RESUME,
  links: [
    { href: '#work', label: 'See the work ↓' },
    { href: LINKEDIN, label: 'LinkedIn ↗', external: true, muted: true },
  ],
  rowLabel: 'STACK',
  row: ['Next.js', 'TypeScript', 'React', 'Node.js', 'PostgreSQL'],
};

const INTRO_FACTS = [
  ['Based in', 'Karachi, Pakistan'],
  ['Working at', 'Graymat · IDM Pakistan'],
  ['Stack', 'Next.js, TypeScript, PostgreSQL'],
];

const LINEUP = [
  'graymat', 'tandembridge', 'auto-qa', 'chota-boss-os', 'tradesift',
  'perfume-ai-assistant', 'oral-max', 'goldenkey-estates',
];

/* ---------- 05 / How I work (illustrations are examples, not real data) ---------- */
const PlanArt = () => (
  <div className="rounded-xl bg-[var(--color-canvas)] p-4 font-body text-[13px] space-y-2">
    {['Read the ticket and the code around it', 'Split it into small steps', 'Agree on the plan, then build'].map((t, i) => (
      <div key={t} className="flex items-center gap-2.5 text-[var(--color-text-primary)]">
        <span className={`grid place-items-center w-4 h-4 rounded text-[10px] ${i < 2 ? 'bg-[var(--color-accent)] text-white' : 'border border-[var(--color-border-strong)]'}`}>{i < 2 ? '✓' : ''}</span>
        {t}
      </div>
    ))}
  </div>
);

const PrArt = () => (
  <div className="rounded-xl bg-[var(--color-canvas)] p-4 font-body text-[13px]">
    <div className="flex items-center justify-between gap-3 mb-3">
      <span className="font-medium text-[var(--color-text-primary)] truncate">Move sync job to per-client pipeline</span>
      <span className="shrink-0 font-meta text-[10px] tracking-widest rounded-full bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 px-2 py-0.5">CHECKS ✓</span>
    </div>
    <div className="flex items-center gap-3 font-meta text-[11px] text-[var(--color-text-secondary)]">
      <span className="text-emerald-800 dark:text-emerald-400">+128</span>
      <span className="text-red-700 dark:text-red-400">−42</span>
      <span>3 files · typed</span>
    </div>
  </div>
);

const ShadowArt = () => (
  <div className="rounded-xl bg-[var(--color-canvas)] p-4 font-body text-[13px]">
    {[['Old job', 'live'], ['New pipeline', 'shadow run']].map(([k, v]) => (
      <div key={k} className="flex items-center justify-between py-1.5 border-b last:border-b-0 border-[var(--color-border-subtle)] text-[var(--color-text-secondary)]">
        <span>{k}</span>
        <span className="text-[var(--color-text-primary)]">{v}</span>
      </div>
    ))}
    <div className="mt-2.5 font-meta text-[10px] tracking-widest text-emerald-800 dark:text-emerald-400">OUTPUTS MATCH → SWITCH</div>
  </div>
);

const AlertArt = () => (
  <div className="rounded-xl bg-[var(--color-canvas)] p-4 font-body text-[13px] flex items-center justify-between gap-4">
    <div className="flex items-center gap-2.5">
      <span className="relative flex w-2.5 h-2.5">
        <span className="absolute inset-0 rounded-full bg-emerald-500 animate-ping opacity-60" />
        <span className="relative w-2.5 h-2.5 rounded-full bg-emerald-500" />
      </span>
      <span className="text-[var(--color-text-primary)] font-medium">Shipped · lock on</span>
    </div>
    <span className="font-meta text-[10px] tracking-widest text-[var(--color-text-secondary)]">ALERTS · ON</span>
  </div>
);

const PROCESS = {
  explain: 'How Ahmed takes work from a ticket to production: plan first, small typed pull requests, shadow runs before switching, then ship with locks and failure alerts.',
  label: '05 / HOW I WORK',
  title: 'From ticket\nto shipped.',
  blurb: 'How I take a change to production on a live, multi-tenant platform.',
  cta: RESUME,
  steps: [
    { t: 'Plan first', d: 'Read the code around the ticket and split the work into small steps before writing any.', art: <PlanArt /> },
    { t: 'Small, typed PRs', d: 'TypeScript end to end, in pull requests one person can review in one sitting.', art: <PrArt /> },
    { t: 'Shadow runs', d: 'At Graymat I moved 20+ background jobs by running the new pipeline beside the old one first.', art: <ShadowArt /> },
    { t: 'Ship & watch', d: 'Locks so a job never runs twice, and failure alerts so I hear about a problem first.', art: <AlertArt /> },
  ],
};

/* ---------- 06 / Contact ---------- */
const RecruiterContact = () => {
  const ref = useRef(null);
  const [mailOpen, setMailOpen] = useState(false);

  useLayoutEffect(() => {
    if (reduced()) return;
    const ctx = gsap.context(() => {
      gsap.timeline({ scrollTrigger: { trigger: '.rc-card', start: 'top 85%', once: true } })
        .fromTo('.rc-card', { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'power3.out' })
        .fromTo('.rc-card .rc-in', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.08, ease: 'power3.out' }, '-=0.6');
      gsap.fromTo('.rc-side > :not(h2)', { y: 24, opacity: 0 }, {
        y: 0, opacity: 1, duration: 0.8, stagger: 0.1, ease: 'power3.out',
        scrollTrigger: { trigger: '.rc-side', start: 'top 80%', once: true },
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  const tile = 'rc-in flex items-center justify-between gap-3 rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-canvas)] px-5 py-4 font-body text-[15px] text-[var(--color-text-primary)] hover:border-[var(--color-text-primary)] transition-colors';

  return (
    <section data-jarvis-explain="Email is the fastest way to reach Ahmed about a role. His résumé and LinkedIn are one tap away." ref={ref} id="contact" className="jarvis-section py-20 md:py-32 bg-[var(--color-canvas)] border-t border-[var(--color-border-subtle)]">
      <div className="max-w-[1400px] mx-auto px-5 md:px-10 grid lg:grid-cols-12 gap-10 lg:gap-16 items-start">
        <div className="rc-side lg:col-span-5 lg:sticky lg:top-32">
          <div className="text-meta text-[var(--color-text-secondary)] flex items-center gap-3 mb-5">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] inline-block" />
            06 / HIRE AHMED
          </div>
          <SplitText as="h2" text={"Let's talk."} className="font-display text-[clamp(3rem,6.5vw,5.75rem)] leading-[0.95] tracking-tight text-[var(--color-text-primary)] mb-6" />
          <p className="font-body text-lg text-[var(--color-text-secondary)] max-w-sm mb-10">
            Email is the fastest way to reach me about a role. My résumé and LinkedIn are one tap away.
          </p>
          <ContactDetails />
        </div>

        <div className="lg:col-span-7">
          <div className="rc-card fx-spot rounded-3xl border border-[var(--color-border-subtle)] bg-[var(--color-elevated)] p-5 md:p-8 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.3)]">
            <div className="rc-in font-meta text-[10px] tracking-widest text-[var(--color-text-secondary)] mb-3">FASTEST REPLY</div>
            <button
              type="button"
              onClick={() => setMailOpen(true)}
              className="rc-in w-full flex items-center justify-between gap-4 rounded-2xl bg-[var(--color-text-primary)] text-[var(--color-canvas)] pl-6 pr-3 py-3 font-body text-[17px] font-medium hover:bg-[var(--color-accent)] hover:text-white transition-colors duration-300"
            >
              Send me an email
              <span className="grid place-items-center w-11 h-11 rounded-full bg-[var(--color-canvas)] text-[var(--color-text-primary)] text-lg">→</span>
            </button>
            <p className="rc-in mt-3 mb-7 font-body text-[13px] text-[var(--color-text-secondary)]">Opens a short form here. Your message comes straight to my inbox.</p>

            <div className="grid sm:grid-cols-2 gap-3">
              <a href={siteConfig.cvUrl} download className={tile}>
                <span>Résumé <span className="text-[var(--color-text-secondary)]">· PDF</span></span>
                <span aria-hidden="true">↓</span>
              </a>
              <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" className={tile}>
                LinkedIn <span aria-hidden="true">↗</span>
              </a>
              <a href={GITHUB} target="_blank" rel="noopener noreferrer" className={tile}>
                GitHub <span aria-hidden="true">↗</span>
              </a>
              <a href={WA} target="_blank" rel="noopener noreferrer" className={tile}>
                <span className="inline-flex items-center gap-2"><span className="text-[#25D366]"><WaIcon size={18} /></span>WhatsApp</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </div>
      </div>
      <EmailModal open={mailOpen} onClose={() => setMailOpen(false)} initialMessage={HELLO} topic="From the recruiter page" />
    </section>
  );
};

export const RecruiterHome = () => {
  const step = useStagedMount(7);
  useRecruiterFx();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <ClientHero copy={HERO} />
      {step >= 1 && (
        <IntroSection
          facts={INTRO_FACTS}
          wa={WA}
          blurb="A full-stack engineer from Karachi, working on a live platform at Graymat. Press play and I'll introduce myself."
        />
      )}
      {step >= 2 && <TVShowcase lineup={LINEUP} blurb="Professional work and my own products. Click around inside the screen, or open it in a new tab." />}
      {step >= 3 && <RecruiterExperience />}
      {step >= 4 && <RecruiterNumbers />}
      {step >= 5 && <ProcessSection content={PROCESS} />}
      {step >= 6 && <RecruiterContact />}
      {step >= 7 && <Footer />}
    </>
  );
};
