import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { packages, regions, regionOrder } from '../../data/pricing';
import { usePersona } from '../../context/PersonaContext';
import { SplitText } from '../motion/SplitText';

const WHATSAPP = '923320397145';
const SHORT = { PK: 'Pakistan', GULF: 'Gulf', UKEU: 'UK & EU', NA: 'US · CA · AU', ROW: 'Global' };

const builds = packages.filter((p) => !p.monthly);
const care = packages.find((p) => p.monthly);

/** Segmented region control with a pill that slides to the selected option. */
const RegionSwitch = ({ value, onChange }) => {
  const wrapRef = useRef(null);
  const pillRef = useRef(null);
  const [ready, setReady] = useState(false);

  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    const btn = wrap?.querySelector(`[data-id="${value}"]`);
    if (!btn || !pillRef.current) return;
    const place = () => {
      gsap.to(pillRef.current, {
        x: btn.offsetLeft, width: btn.offsetWidth,
        duration: ready ? 0.5 : 0, ease: 'power3.inOut',
      });
    };
    place();
    setReady(true);
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <div className="-mx-5 px-5 md:mx-0 md:px-0 overflow-x-auto [scrollbar-width:none]" data-lenis-prevent-horizontal>
      <div
        ref={wrapRef}
        role="radiogroup"
        aria-label="Show prices for"
        className="relative inline-flex p-1 rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-elevated)]"
      >
        <span ref={pillRef} aria-hidden="true" className="absolute top-1 bottom-1 left-0 rounded-full bg-[var(--color-text-primary)]" />
        {regionOrder.map((id) => (
          <button
            key={id}
            data-id={id}
            type="button"
            role="radio"
            aria-checked={value === id}
            onClick={() => onChange(id)}
            className={`relative z-10 whitespace-nowrap rounded-full px-3.5 md:px-4 py-2 font-body text-[13px] transition-colors duration-300 ${
              value === id ? 'text-[var(--color-canvas)]' : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            <span className="font-meta text-[10px] tracking-widest opacity-60 mr-1.5">{regions[id].currency}</span>
            {SHORT[id]}
          </button>
        ))}
      </div>
    </div>
  );
};

/** Price that rolls in from below whenever the region changes. */
const Price = ({ value, suffix, className = '' }) => (
  <span className={`inline-flex overflow-hidden align-bottom pb-[0.06em] ${className}`}>
    <span className="price-roll inline-block">
      {value}
      {suffix && <span className="font-body text-base tracking-normal opacity-55"> {suffix}</span>}
    </span>
  </span>
);

export const PricingSection = () => {
  const { region, setRegion, country } = usePersona();
  const r = regions[region] || regions.ROW;
  const ref = useRef(null);
  const first = useRef(true);

  const waLink = (pkg) => {
    const price = `${r.format(pkg.price[r.id])}${pkg.monthly ? '/month' : ''}`;
    const where = country ? ` I'm in ${country}.` : '';
    const text = `Hi Ahmed, I'm interested in the ${pkg.name} package (from ${price}).${where} Can we talk about my project?`;
    return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
  };
  const askLink = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent("Hi Ahmed, I'm not sure which package fits. Here's what I need:")}`;

  // Rows rise in on first view; prices roll on every region change.
  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      if (first.current) {
        first.current = false;
        gsap.from('.pr-row', {
          y: 50, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out',
          scrollTrigger: { trigger: '.pr-list', start: 'top 85%', once: true },
        });
        gsap.from('.pr-care', {
          y: 60, opacity: 0, duration: 1, ease: 'power3.out',
          scrollTrigger: { trigger: '.pr-care', start: 'top 90%', once: true },
        });
      } else {
        gsap.from('.price-roll', { yPercent: 105, duration: 0.6, stagger: 0.05, ease: 'power3.out' });
      }
    }, ref);
    return () => ctx.revert();
  }, [r.id]);

  return (
    <section data-jarvis-explain="These are Ahmed's starting prices for websites, AI assistants and custom software. The final number depends on what you need, and you get a fixed quote before anything starts." ref={ref} id="pricing" className="jarvis-section py-20 md:py-32 bg-[var(--color-canvas)] border-t border-[var(--color-border-subtle)]">
      <div className="max-w-[1400px] mx-auto px-5 md:px-10">
        {/* Header */}
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-6 items-end mb-12 md:mb-16">
          <div className="min-w-0 lg:col-span-7">
            <div className="text-meta text-[var(--color-text-secondary)] flex items-center gap-3 mb-5">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] inline-block" />
              04 / PRICING
            </div>
            <SplitText
              as="h2"
              text={'Clear prices.\nNo surprises.'}
              className="font-display text-[clamp(3rem,7vw,6rem)] leading-[0.95] tracking-tight text-[var(--color-text-primary)]"
            />
          </div>
          <div className="min-w-0 lg:col-span-5 lg:justify-self-end flex flex-col gap-4 lg:items-end">
            <p className="font-body text-base md:text-lg text-[var(--color-text-secondary)] max-w-md lg:text-right">
              Starting prices for <span className="text-[var(--color-text-primary)]">{r.label}</span>
              {country ? ', based on where you are' : ''}. Every project gets a fixed quote after a short WhatsApp call.
            </p>
            <RegionSwitch value={r.id} onChange={setRegion} />
          </div>
        </div>

        {/* Build packages */}
        <ol className="pr-list" role="list">
          {builds.map((pkg, i) => {
            const dark = pkg.featured;
            return (
              <li
                key={pkg.id}
                className={`pr-row group relative grid grid-cols-1 md:grid-cols-12 gap-x-6 gap-y-5 items-start transition-colors duration-500 ${
                  dark
                    ? 'bg-[var(--color-text-primary)] text-[var(--color-canvas)] rounded-3xl px-6 md:px-8 py-8 md:py-10 my-3'
                    : 'border-t border-[var(--color-border-subtle)] last:border-b px-1 md:px-8 py-8 md:py-10 hover:bg-[var(--color-elevated)] rounded-none md:hover:rounded-3xl'
                }`}
              >
                <div className={`md:col-span-1 font-meta text-xs tracking-widest pt-2 ${dark ? 'opacity-50' : 'text-[var(--color-text-secondary)]'}`}>
                  0{i + 1}
                </div>

                <div className="md:col-span-4">
                  <div className="flex flex-wrap items-center gap-3 mb-3">
                    <h3 className="font-display text-[1.75rem] md:text-[2.25rem] leading-none tracking-[-0.03em]">{pkg.name}</h3>
                    {dark && (
                      <span className="font-meta text-[10px] tracking-widest rounded-full bg-[var(--color-accent)] text-white px-2.5 py-1">MOST ASKED</span>
                    )}
                  </div>
                  <p className={`font-body text-[15px] leading-relaxed max-w-sm ${dark ? 'opacity-65' : 'text-[var(--color-text-secondary)]'}`}>{pkg.pitch}</p>
                </div>

                <ul className="md:col-span-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 xl:grid-cols-2 gap-x-6 gap-y-2.5 font-body text-[14px] md:pt-1.5">
                  {pkg.includes.map((item) => (
                    <li key={item} className="flex gap-2.5 items-baseline">
                      <span className={`w-1 h-1 rounded-full shrink-0 translate-y-[-2px] ${dark ? 'bg-[var(--color-accent)]' : 'bg-[var(--color-text-primary)]'}`} />
                      <span className={dark ? 'opacity-80' : 'text-[var(--color-text-primary)]'}>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="md:col-span-3 flex md:flex-col md:items-end justify-between items-end gap-4 md:text-right">
                  <div>
                    <div className={`font-meta text-[10px] tracking-widest mb-1.5 ${dark ? 'opacity-50' : 'text-[var(--color-text-secondary)]'}`}>STARTING FROM</div>
                    <Price value={r.format(pkg.price[r.id])} className="font-display text-[2.1rem] md:text-[2.6rem] leading-none tracking-[-0.03em] tabular-nums" />
                  </div>
                  <a
                    href={waLink(pkg)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-2 rounded-full pl-5 pr-2 py-2 font-body text-sm font-medium transition-colors duration-300 ${
                      dark
                        ? 'bg-[var(--color-canvas)] text-[var(--color-text-primary)] hover:bg-[var(--color-accent)] hover:text-white'
                        : 'bg-[var(--color-text-primary)] text-[var(--color-canvas)] hover:bg-[var(--color-accent)] hover:text-white'
                    }`}
                  >
                    Start this
                    <span className={`grid place-items-center w-7 h-7 rounded-full transition-transform duration-300 group-hover:rotate-45 ${dark ? 'bg-[var(--color-text-primary)] text-[var(--color-canvas)]' : 'bg-[var(--color-canvas)] text-[var(--color-text-primary)]'}`}>↗</span>
                  </a>
                </div>
              </li>
            );
          })}
        </ol>

        {/* Care plan: the monthly add-on */}
        {care && (
          <div className="pr-care relative mt-10 md:mt-14 overflow-hidden rounded-3xl bg-[#0b0b0d] text-white px-6 md:px-12 py-10 md:py-14">
            <div
              aria-hidden="true"
              className="absolute -right-24 -bottom-40 w-[520px] h-[520px] rounded-full opacity-60 blur-3xl"
              style={{ background: 'radial-gradient(closest-side, var(--color-accent), transparent)' }}
            />
            <div className="relative grid lg:grid-cols-12 gap-8 items-end">
              <div className="lg:col-span-6">
                <div className="font-meta text-[10px] tracking-widest text-white/50 mb-4">{care.name.toUpperCase()} · ADD TO ANY PROJECT</div>
                <h3 className="font-display text-[clamp(2rem,4vw,3.25rem)] leading-[1] tracking-[-0.03em] mb-4">Keep it running after launch.</h3>
                <p className="font-body text-[15px] md:text-base text-white/60 max-w-md leading-relaxed">{care.pitch}</p>
              </div>
              <ul className="lg:col-span-3 flex flex-col gap-2.5 font-body text-[14px] text-white/80">
                {care.includes.map((item) => (
                  <li key={item} className="flex gap-2.5 items-baseline">
                    <span className="w-1 h-1 rounded-full bg-[var(--color-accent)] shrink-0 translate-y-[-2px]" />
                    {item}
                  </li>
                ))}
              </ul>
              <div className="lg:col-span-3 flex lg:flex-col lg:items-end justify-between items-end gap-4">
                <Price
                  value={r.format(care.price[r.id])}
                  suffix="/month"
                  className="font-display text-[2.4rem] md:text-[3rem] leading-none tracking-[-0.03em] tabular-nums"
                />
                <a
                  href={waLink(care)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-white text-black pl-5 pr-2 py-2 font-body text-sm font-medium hover:bg-[var(--color-accent)] hover:text-white transition-colors duration-300"
                >
                  Add care
                  <span className="grid place-items-center w-7 h-7 rounded-full bg-black text-white">↗</span>
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Not sure */}
        <div className="mt-10 md:mt-12 flex flex-col md:flex-row md:items-center justify-between gap-4 font-body text-[15px] text-[var(--color-text-secondary)]">
          <p>Prices are starting points. The final number depends on what you need, and you get a fixed quote before anything starts.</p>
          <a href={askLink} target="_blank" rel="noopener noreferrer" className="link-draw shrink-0 text-[var(--color-text-primary)] font-medium">
            Not sure which one? Tell me the problem →
          </a>
        </div>
      </div>
    </section>
  );
};
