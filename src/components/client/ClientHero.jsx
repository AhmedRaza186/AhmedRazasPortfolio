import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Magnetic } from '../ui/Magnetic';

const WHATSAPP = 'https://wa.me/923320397145?text=' + encodeURIComponent("Hi Ahmed, I'd like to discuss a project for my business.");
const WORDS = ['business', 'shop', 'brand', 'clinic', 'restaurant'];
const BUILT_FOR = ['Chota Boss', 'Oral Max', 'GoldenKey Estates', 'Noir Café', 'VIP Setup'];

// Illustrative assistant conversation that loops in the hero phone.
const CHAT = [
  { from: 'them', text: 'Is the black hoodie available in medium?' },
  { from: 'typing' },
  { from: 'ai', text: 'Yes, 4 left in medium. Rs 3,499 with delivery. Shall I place the order?' },
  { from: 'them', text: 'Yes please' },
  { from: 'typing' },
  { from: 'ai', text: 'Done ✓ Order #1043 is placed. You will get updates right here.' },
];
const ORDER_STEP = 5; // notifications appear once the order is placed

const Bubble = ({ m }) => {
  if (m.from === 'typing') {
    return (
      <div className="w-14 rounded-2xl rounded-tl-sm bg-white px-3 py-2.5 flex gap-1 shadow-sm">
        {[0, 0.15, 0.3].map((d) => (
          <span key={d} className="w-1.5 h-1.5 rounded-full bg-black/40 animate-bounce" style={{ animationDelay: `${d}s` }} />
        ))}
      </div>
    );
  }
  const mine = m.from === 'them';
  return (
    <div className={`ch-bubble max-w-[85%] rounded-2xl px-3 py-2 text-[11.5px] leading-snug shadow-sm ${mine ? 'ml-auto rounded-tr-sm bg-[#d9fdd3] text-[#111]' : 'rounded-tl-sm bg-white text-[#111]'}`}>
      {m.text}
    </div>
  );
};

const Phone = ({ step }) => {
  // Show the conversation up to the current step; a typing row only while it is the latest.
  const shown = CHAT.slice(0, step + 1).filter((m, i) => m.from !== 'typing' || i === step);
  return (
    <div className="relative w-[220px] md:w-[236px] aspect-[9/19] rounded-[2.4rem] p-[8px] bg-gradient-to-b from-[#2a2a2e] to-[#141416] shadow-[0_40px_90px_-30px_rgba(0,0,0,0.55)]">
      <div className="relative w-full h-full rounded-[2rem] overflow-hidden bg-[#efeae2] flex flex-col">
        <div className="absolute top-2 left-1/2 -translate-x-1/2 w-20 h-5 rounded-full bg-black z-10" />
        <div className="pt-9 pb-2.5 px-3.5 bg-[#075e54] text-white flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-full bg-white/20 grid place-items-center text-[11px] font-semibold">YS</span>
          <span className="leading-tight">
            <span className="block text-[12px] font-semibold">Your Store</span>
            <span className="block text-[10px] text-white/75">AI assistant · online</span>
          </span>
        </div>
        <div className="flex-1 flex flex-col justify-end gap-1.5 p-2.5 font-body">
          {shown.map((m, i) => <Bubble key={`${step >= CHAT.length - 1 ? 'end' : 'run'}-${i}-${m.from}`} m={m} />)}
        </div>
        <div className="m-2 rounded-full bg-white px-3 py-2 text-[10.5px] text-black/60 font-body">Message</div>
      </div>
    </div>
  );
};

const Browser = () => (
  <div className="rounded-xl overflow-hidden bg-[var(--color-elevated)] border border-[var(--color-border-subtle)] shadow-[0_40px_100px_-40px_rgba(0,0,0,0.4)]">
    <div className="h-7 flex items-center gap-1.5 px-3 border-b border-[var(--color-border-subtle)] bg-[var(--color-canvas)]">
      <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F57]" />
      <span className="w-2.5 h-2.5 rounded-full bg-[#FEBC2E]" />
      <span className="w-2.5 h-2.5 rounded-full bg-[#28C840]" />
      <span className="ml-3 h-4 w-40 rounded bg-[var(--color-border-subtle)]" />
    </div>
    <img src="/assets/projects/ChotaBoss/screen-2.webp" alt="" className="block w-full h-auto" />
  </div>
);

const Notice = ({ icon, title, sub, className = '' }) => (
  <div className={`ch-note flex items-center gap-3 rounded-2xl bg-[var(--color-elevated)]/95 backdrop-blur-md border border-[var(--color-border-subtle)] px-3.5 py-3 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.35)] ${className}`}>
    <span className="grid place-items-center w-8 h-8 rounded-xl bg-[var(--color-accent)] text-white text-sm shrink-0">{icon}</span>
    <span className="leading-tight font-body">
      <span className="block text-[13px] font-medium text-[var(--color-text-primary)]">{title}</span>
      <span className="block text-[11.5px] text-[var(--color-text-secondary)]">{sub}</span>
    </span>
  </div>
);

const CLIENT_COPY = {
  explain: "Ahmed builds the website your customers see, the dashboard your team runs on, and the AI assistant that answers at 3 a.m., for shops, brands and companies in Pakistan and abroad.",
  role: ' · Full-stack developer, Karachi',
  status: 'TAKING PROJECTS',
  aria: 'Your business, running on software.',
  lead: 'Your',
  words: WORDS,
  punct: ',',
  line2: 'running on software.',
  blurb: 'I build the website your customers see, the dashboard your team runs on, and the AI assistant that answers at 3 a.m. For shops, brands and companies in Pakistan and abroad.',
  cta: { href: WHATSAPP, label: 'Start a project on WhatsApp', external: true },
  links: [{ href: '#work', label: 'See the work ↓' }, { href: '#pricing', label: 'Pricing', muted: true }],
  rowLabel: 'RECENT BUILDS',
  row: BUILT_FOR,
};

export const ClientHero = ({ copy = CLIENT_COPY }) => {
  const WORDS = copy.words;
  const ref = useRef(null);
  const ready = useRef(false);
  const [turn, setTurn] = useState(0); // keeps counting; the word is turn % WORDS.length
  const [step, setStep] = useState(0);
  const [started, setStarted] = useState(false);
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Entrance, after the curtain lifts.
  useLayoutEffect(() => {
    const el = ref.current;
    if (reduced) return;
    const units = el.querySelectorAll('.ch-line');
    gsap.set(units, { yPercent: 110 });
    gsap.set('.ch-fade', { opacity: 0, y: 24 });
    gsap.set('.ch-layer', { opacity: 0, y: 60 });
    const play = () => {
      if (ready.current) return;
      ready.current = true;
      gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: () => setStarted(true) })
        .to(units, { yPercent: 0, duration: 1.3, stagger: 0.08 }, 0.15)
        .to('.ch-fade', { opacity: 1, y: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out' }, 0.55)
        .to('.ch-layer', { opacity: 1, y: 0, duration: 1.2, stagger: 0.15, ease: 'power4.out' }, 0.4);
    };
    window.addEventListener('app-ready', play);
    const fallback = setTimeout(play, 1600);
    return () => {
      window.removeEventListener('app-ready', play);
      clearTimeout(fallback);
    };
  }, [reduced]);

  // Rotating word.
  useEffect(() => {
    if (reduced) return;
    const t = setInterval(() => setTurn((n) => n + 1), 2400);
    return () => clearInterval(t);
  }, [reduced]);

  useLayoutEffect(() => {
    if (reduced || turn === 0) return;
    gsap.fromTo('.ch-word-in', { yPercent: 130, autoAlpha: 1 }, { yPercent: 0, duration: 0.7, ease: 'power4.out' });
    gsap.fromTo('.ch-word-out', { yPercent: 0, autoAlpha: 1 }, { yPercent: -130, autoAlpha: 0, duration: 0.7, ease: 'power4.out' });
  }, [turn, reduced]);

  // Chat loop: messages arrive one by one, then the order lands, then it restarts.
  useEffect(() => {
    if (reduced || !started) return;
    const delay = step === CHAT.length - 1 ? 4200 : CHAT[step].from === 'typing' ? 1100 : 1500;
    const t = setTimeout(() => setStep((s) => (s + 1) % CHAT.length), delay);
    return () => clearTimeout(t);
  }, [step, started, reduced]);

  // Pointer parallax on the layered visual.
  useEffect(() => {
    if (reduced || !window.matchMedia('(pointer: fine)').matches) return;
    const layers = gsap.utils.toArray(ref.current.querySelectorAll('[data-depth]')).map((el) => ({
      d: Number(el.dataset.depth),
      x: gsap.quickTo(el, 'x', { duration: 0.8, ease: 'power3.out' }),
      y: gsap.quickTo(el, 'y', { duration: 0.8, ease: 'power3.out' }),
    }));
    const move = (e) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      layers.forEach((l) => { l.x(nx * l.d); l.y(ny * l.d); });
    };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, [reduced]);

  const ordered = reduced || step >= ORDER_STEP;
  const word = turn % WORDS.length;
  const prev = turn > 0 ? (turn - 1) % WORDS.length : -1;

  return (
    <section data-jarvis-explain={copy.explain} ref={ref} className="jarvis-section relative min-h-[calc(100svh-80px)] flex items-center pb-16 overflow-x-clip">
      <div className="max-w-[1400px] w-full mx-auto px-5 md:px-10 grid lg:grid-cols-12 gap-14 lg:gap-8 items-center">
        {/* Copy */}
        <div className="lg:col-span-7 relative z-10">
          <div className="ch-fade inline-flex items-center gap-3 rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-elevated)] pl-1.5 pr-4 py-1.5 mb-8">
            <span className="w-8 h-8 rounded-full overflow-hidden shrink-0"><img src="/assets/personal/ahmedRazaPhoto-sm.webp" alt="" className="w-full h-full object-cover object-[64%_32%] scale-[1.6]" /></span>
            <span className="font-body text-sm text-[var(--color-text-primary)]">
              <span className="font-medium">Ahmed Raza</span>
              <span className="text-[var(--color-text-secondary)]">{copy.role}</span>
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 font-meta text-[10px] tracking-widest text-[var(--color-text-secondary)]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> {copy.status}
            </span>
          </div>

          <h1
            aria-label={copy.aria}
            className="font-display text-[clamp(2.5rem,7.4vw,7rem)] leading-[0.95] tracking-[-0.045em] text-[var(--color-text-primary)] mb-8"
          >
            <span aria-hidden="true" className="block overflow-hidden pb-[0.08em]">
              <span className="ch-line inline-flex items-baseline">
                {copy.lead}&nbsp;
                <span className="relative inline-grid overflow-hidden text-[var(--color-accent-text)]">
                  {WORDS.map((w, i) => (
                    <span
                      key={w}
                      className={`[grid-area:1/1] whitespace-nowrap ${i === word ? 'ch-word-in' : i === prev ? 'ch-word-out' : 'invisible'}`}
                    >
                      {w}{copy.punct}
                    </span>
                  ))}
                </span>
              </span>
            </span>
            <span aria-hidden="true" className="block overflow-hidden pb-[0.08em]">
              <span className="ch-line block text-[var(--color-text-secondary)]">{copy.line2}</span>
            </span>
          </h1>

          <p className="ch-fade font-body text-lg md:text-xl text-[var(--color-text-secondary)] max-w-xl leading-relaxed mb-10">
            {copy.blurb}
          </p>

          <div className="ch-fade flex flex-wrap items-center gap-x-6 gap-y-4 mb-12">
            <Magnetic>
              <a
                href={copy.cta.href}
                {...(copy.cta.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                {...(copy.cta.download ? { download: '' } : {})}
                className="inline-flex items-center gap-2 rounded-full bg-[var(--color-text-primary)] text-[var(--color-canvas)] pl-6 pr-2 py-2 font-body text-[15px] font-medium hover:bg-[var(--color-accent)] hover:text-white transition-colors duration-300"
              >
                {copy.cta.label}
                <span className="grid place-items-center w-8 h-8 rounded-full bg-[var(--color-canvas)] text-[var(--color-text-primary)]">↗</span>
              </a>
            </Magnetic>
            {copy.links.map((l) => (
              <a
                key={l.label}
                href={l.href}
                {...(l.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className={`link-draw font-body text-[15px] ${l.muted ? 'text-[var(--color-text-secondary)]' : 'text-[var(--color-text-primary)]'}`}
              >
                {l.label}
              </a>
            ))}
          </div>

          <div className="ch-fade flex flex-wrap items-center gap-x-5 gap-y-2 font-body text-sm text-[var(--color-text-secondary)]">
            <span className="font-meta text-[10px] tracking-widest">{copy.rowLabel}</span>
            {copy.row.map((b) => <span key={b} className="text-[var(--color-text-primary)]/80">{b}</span>)}
          </div>
        </div>

        {/* "Running on software": dashboard, assistant, live orders */}
        <div className="lg:col-span-5 relative h-[440px] sm:h-[520px] lg:h-[600px]" aria-hidden="true">
          <div className="ch-layer absolute right-[-6%] lg:right-[-18%] top-0 w-[92%] lg:w-[118%]" data-depth="14">
            <Browser />
          </div>
          <div className="ch-layer absolute left-0 lg:left-[2%] bottom-0 z-20" data-depth="34">
            <Phone step={reduced ? CHAT.length - 1 : step} />
          </div>
          <div className="absolute right-0 lg:right-[-4%] bottom-14 lg:bottom-24 z-30 flex flex-col gap-3 w-[min(250px,58%)]" data-depth="52">
            <div className={`transition-all duration-700 ease-out ${ordered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
              <Notice icon="₨" title="New order · Rs 3,499" sub="Via WhatsApp assistant" />
            </div>
            <div className={`transition-all duration-700 delay-300 ease-out ${ordered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
              <Notice icon="▤" title="Stock updated" sub="Black hoodie · M · 3 left" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
