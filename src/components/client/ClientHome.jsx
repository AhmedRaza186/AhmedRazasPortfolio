import { useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { SplitText } from '../motion/SplitText';
import { Marquee } from '../motion/Marquee';
import { Magnetic } from '../ui/Magnetic';
import { TVShowcase } from './TVShowcase';
import { ReelsSection } from './ReelsSection';
import { PricingSection } from './PricingSection';
import { ContactSection } from '../sections/ContactSection';
import { Footer } from '../layout/Footer';

const WHATSAPP = 'https://wa.me/923320397145?text=' + encodeURIComponent("Hi Ahmed, I'd like to discuss a project for my business.");

const steps = [
  { n: '01', t: 'WhatsApp call', d: 'Tell me about the business and what is slowing it down. 15 minutes, free.' },
  { n: '02', t: 'Fixed quote', d: 'A clear plan, price and timeline. No hourly surprises.' },
  { n: '03', t: 'Weekly previews', d: 'You see a live link every week and change direction early.' },
  { n: '04', t: 'Launch & care', d: 'I put it live, hand it over, and stay on call if you want the Care Plan.' },
];

const ClientHero = () => {
  const ref = useRef(null);
  const ready = useRef(false);

  useLayoutEffect(() => {
    const el = ref.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const units = el.querySelectorAll('.ch-line .split-unit');
    const rest = el.querySelectorAll('.ch-fade');
    if (reduced) return;
    gsap.set(units, { yPercent: 115, rotate: 4 });
    gsap.set(rest, { opacity: 0, y: 24 });
    const play = () => {
      if (ready.current) return;
      ready.current = true;
      gsap.timeline({ defaults: { ease: 'expo.out' } })
        .to(units, { yPercent: 0, rotate: 0, duration: 1.3, stagger: 0.06 }, 0.15)
        .to(rest, { opacity: 1, y: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out' }, 0.6)
        .fromTo('.ch-photo', { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.4, ease: 'power4.inOut' }, 0.3);
    };
    // The curtain dispatches app-ready once it has lifted; on later visits it already has.
    window.addEventListener('app-ready', play);
    const fallback = setTimeout(play, 1600);
    return () => {
      window.removeEventListener('app-ready', play);
      clearTimeout(fallback);
    };
  }, []);

  return (
    <section ref={ref} className="relative min-h-[calc(100svh-80px)] flex items-center pb-16 overflow-hidden">
      <div className="max-w-[1400px] w-full mx-auto px-5 md:px-10 grid lg:grid-cols-12 gap-10 items-end">
        <div className="lg:col-span-8 relative z-10">
          <div className="ch-fade text-meta flex flex-wrap items-center gap-3 mb-8 text-[var(--color-text-secondary)]">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] inline-block" />
            <h1 className="text-meta">AHMED RAZA — WEBSITES, DASHBOARDS & AI FOR BUSINESSES</h1>
          </div>
          <h2 className="font-display text-[clamp(3.2rem,8vw,7.5rem)] leading-[0.95] tracking-tight text-[var(--color-text-primary)] mb-8">
            <SplitText text="Your business," trigger="manual" className="ch-line block" />
            <SplitText text="running on software." trigger="manual" className="ch-line block text-[var(--color-text-secondary)]" />
          </h2>
          <p className="ch-fade font-body text-lg md:text-2xl text-[var(--color-text-secondary)] max-w-2xl leading-relaxed mb-10">
            I build the website your customers see, the dashboard your team runs on, and the AI assistant that answers at 3 a.m. For shops, brands and companies in Pakistan and abroad.
          </p>
          <div className="ch-fade flex flex-wrap items-center gap-4">
            <Magnetic>
              <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[var(--color-text-primary)] text-[var(--color-canvas)] px-7 py-4 font-meta text-xs tracking-widest hover:bg-[var(--color-accent)] transition-colors">
                START A PROJECT ON WHATSAPP ↗
              </a>
            </Magnetic>
            <a href="#work" className="link-draw font-meta text-xs tracking-widest text-[var(--color-text-primary)] py-2">SEE THE WORK ↓</a>
            <a href="#pricing" className="link-draw font-meta text-xs tracking-widest text-[var(--color-text-secondary)] py-2">PRICING</a>
          </div>
        </div>
        <div className="hidden lg:block lg:col-span-4">
          <div className="ch-photo aspect-[3/4] overflow-hidden rounded-sm bg-[var(--color-border-subtle)]">
            <img src="/assets/personal/ahmedRazaPhoto.jpg" alt="Ahmed Raza" className="w-full h-full object-cover object-[center_top]" />
          </div>
        </div>
      </div>
    </section>
  );
};

const Process = () => (
  <section className="py-20 md:py-28 bg-[var(--color-canvas)] border-t border-[var(--color-border-subtle)]">
    <div className="max-w-[1400px] mx-auto px-5 md:px-10">
      <div className="text-meta text-[var(--color-text-secondary)] flex items-center gap-3 mb-5">
        <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] inline-block" />
        05 / HOW IT WORKS
      </div>
      <SplitText as="h2" text="From WhatsApp to live." className="font-display text-[clamp(3rem,7vw,6rem)] leading-[0.95] tracking-tight text-[var(--color-text-primary)] mb-14" />
      <ol className="grid md:grid-cols-2 lg:grid-cols-4 gap-px bg-[var(--color-border-subtle)] border border-[var(--color-border-subtle)] rounded-2xl overflow-hidden">
        {steps.map((s) => (
          <li key={s.n} className="group bg-[var(--color-canvas)] p-7 md:p-9 hover:bg-[var(--color-elevated)] transition-colors duration-500">
            <div className="font-meta text-xs text-[var(--color-accent)] mb-10">{s.n}</div>
            <h3 className="font-display text-3xl tracking-tight text-[var(--color-text-primary)] mb-3 transition-transform duration-500 group-hover:translate-x-1">{s.t}</h3>
            <p className="font-body text-base text-[var(--color-text-secondary)] leading-relaxed">{s.d}</p>
          </li>
        ))}
      </ol>
    </div>
  </section>
);

export const ClientHome = () => {
  // Land at the top when switching into client mode.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <ClientHero />
      <div className="border-y border-[var(--color-border-subtle)] py-5 md:py-7" aria-hidden="true">
        <Marquee
          items={['Websites', 'Admin dashboards', 'AI assistants', 'WhatsApp automation', 'Shopify', 'Redesigns', 'Karachi → worldwide']}
          duration={38}
          itemClassName="font-display text-[clamp(2rem,5vw,4.5rem)] leading-none tracking-tight text-[var(--color-text-primary)]"
        />
      </div>
      <TVShowcase />
      <ReelsSection />
      <PricingSection />
      <Process />
      <ContactSection />
      <Footer />
    </>
  );
};
