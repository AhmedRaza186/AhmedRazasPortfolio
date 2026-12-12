import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { packages, regions, regionOrder } from '../../data/pricing';
import { usePersona } from '../../context/PersonaContext';
import { SplitText } from '../motion/SplitText';

gsap.registerPlugin(ScrollTrigger);

const WHATSAPP = '923320397145';
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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

/**
 * Price that counts up from zero the first time it scrolls into view, then
 * rolls in from below whenever the region changes.
 */
const Price = ({ amount, format, suffix, className = '' }) => {
  const ref = useRef(null);
  const started = useRef(false);
  const [n, setN] = useState(null); // null = show the real amount
  const [waiting, setWaiting] = useState(() => !reduced());

  useEffect(() => {
    if (started.current || reduced()) return;
    let tween;
    // IntersectionObserver, not ScrollTrigger: it can't go stale when the
    // page above changes height, so a half-finished count never sticks.
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      started.current = true;
      const obj = { v: 0 };
      setWaiting(false);
      setN(0);
      tween = gsap.to(obj, {
        v: amount, duration: 1.6, ease: 'power3.out',
        onUpdate: () => setN(obj.v),
        onComplete: () => setN(null),
      });
    }, { threshold: 0.5 });
    io.observe(ref.current);
    // Region changed mid-count: jump to the end so the new price shows
    return () => { io.disconnect(); tween?.progress(1); };
  }, [amount]);

  // Round while counting so the digits tick in tidy steps
  const step = amount >= 10000 ? 500 : amount >= 1000 ? 50 : 1;
  const shown = n === null ? amount : Math.round(n / step) * step;

  return (
    <span ref={ref} className={`inline-flex overflow-hidden align-bottom pb-[0.06em] transition-opacity duration-300 ${waiting ? 'opacity-0' : ''} ${className}`}>
      <span className="price-roll inline-block">
        {format(shown)}
        {suffix && <span className="font-body text-base tracking-normal opacity-55"> {suffix}</span>}
      </span>
    </span>
  );
};

/** A soft light that follows the cursor across a row. */
const spot = (e) => {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty('--mx', `${e.clientX - r.left}px`);
  el.style.setProperty('--my', `${e.clientY - r.top}px`);
};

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
        // Each row rises in, then its list ticks in and the button pops
        gsap.utils.toArray('.pr-row').forEach((row) => {
          gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 88%', once: true } })
            .fromTo(row,
              { y: 70, opacity: 0, clipPath: 'inset(14% 0% 0% 0% round 24px)' },
              { y: 0, opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 24px)', duration: 1, ease: 'power3.out', clearProps: 'clipPath' })
            .from(row.querySelectorAll('.pr-inc'), { x: -16, opacity: 0, duration: 0.5, stagger: 0.06, ease: 'power2.out' }, '-=0.55')
            .from(row.querySelector('.pr-cta'), { scale: 0.5, opacity: 0, duration: 0.6, ease: 'back.out(2.2)' }, '-=0.45');
        });
        gsap.timeline({ scrollTrigger: { trigger: '.pr-care', start: 'top 88%', once: true } })
          .from('.pr-care', { y: 80, scale: 0.96, opacity: 0, duration: 1.1, ease: 'power3.out' })
          .from('.pr-care .pr-inc', { y: 14, opacity: 0, duration: 0.5, stagger: 0.07, ease: 'power2.out' }, '-=0.6');
        // The care plan's light drifts slower than the page
        gsap.fromTo('.pr-care-light', { yPercent: 25 }, {
          yPercent: -25, ease: 'none',
          scrollTrigger: { trigger: '.pr-care', start: 'top bottom', end: 'bottom top', scrub: true },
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
                onMouseMove={spot}
                className={`pr-row group relative isolate grid grid-cols-1 md:grid-cols-12 gap-x-6 gap-y-5 items-start transition-colors duration-500 ${
                  dark
                    ? 'bg-[var(--color-text-primary)] text-[var(--color-canvas)] rounded-3xl px-6 md:px-8 py-8 md:py-10 my-3'
                    : 'border-t border-[var(--color-border-subtle)] last:border-b px-1 md:px-8 py-8 md:py-10 hover:bg-[var(--color-elevated)] rounded-none md:hover:rounded-3xl'
                }`}
              >
                {dark && <span aria-hidden="true" className="pr-glow" />}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{ background: `radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), ${dark ? 'rgba(49,87,255,0.28)' : 'rgba(49,87,255,0.08)'}, transparent 70%)` }}
                />
                <div className={`md:col-span-1 font-meta text-xs tracking-widest pt-2 ${dark ? 'opacity-50' : 'text-[var(--color-text-secondary)]'}`}>
                  0{i + 1}
                </div>

                <div className="md:col-span-4">
                  <div className="flex flex-wrap items-center gap-3 mb-3">
                    <h3 className="font-display text-[1.75rem] md:text-[2.25rem] leading-none tracking-[-0.03em]">{pkg.name}</h3>
                    {dark && (
                      <span className="pr-shine font-meta text-[10px] tracking-widest rounded-full text-white px-2.5 py-1">MOST ASKED</span>
                    )}
                  </div>
                  <p className={`font-body text-[15px] leading-relaxed max-w-sm ${dark ? 'opacity-65' : 'text-[var(--color-text-secondary)]'}`}>{pkg.pitch}</p>
                </div>

                <ul className="md:col-span-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 xl:grid-cols-2 gap-x-6 gap-y-2.5 font-body text-[14px] md:pt-1.5">
                  {pkg.includes.map((item) => (
                    <li key={item} className="pr-inc flex gap-2.5 items-baseline">
                      <span className={`w-1 h-1 rounded-full shrink-0 translate-y-[-2px] ${dark ? 'bg-[var(--color-accent)]' : 'bg-[var(--color-text-primary)]'}`} />
                      <span className={dark ? 'opacity-80' : 'text-[var(--color-text-primary)]'}>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="md:col-span-3 flex md:flex-col md:items-end justify-between items-end gap-4 md:text-right">
                  <div>
                    <div className={`font-meta text-[10px] tracking-widest mb-1.5 ${dark ? 'opacity-50' : 'text-[var(--color-text-secondary)]'}`}>STARTING FROM</div>
                    <Price amount={pkg.price[r.id]} format={r.format} className="font-display text-[2.1rem] md:text-[2.6rem] leading-none tracking-[-0.03em] tabular-nums" />
                  </div>
                  <a
                    href={waLink(pkg)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`pr-cta inline-flex items-center gap-2 rounded-full pl-5 pr-2 py-2 font-body text-sm font-medium transition-colors duration-300 ${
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
              className="pr-care-light absolute -right-24 -bottom-40 w-[520px] h-[520px]"
            >
              <div className="pr-blob w-full h-full rounded-full opacity-60 blur-3xl" style={{ background: 'radial-gradient(closest-side, var(--color-accent), transparent)' }} />
            </div>
            <div className="relative grid lg:grid-cols-12 gap-8 items-end">
              <div className="lg:col-span-6">
                <div className="font-meta text-[10px] tracking-widest text-white/50 mb-4">{care.name.toUpperCase()} · ADD TO ANY PROJECT</div>
                <h3 className="font-display text-[clamp(2rem,4vw,3.25rem)] leading-[1] tracking-[-0.03em] mb-4">Keep it running after launch.</h3>
                <p className="font-body text-[15px] md:text-base text-white/60 max-w-md leading-relaxed">{care.pitch}</p>
              </div>
              <ul className="lg:col-span-3 flex flex-col gap-2.5 font-body text-[14px] text-white/80">
                {care.includes.map((item) => (
                  <li key={item} className="pr-inc flex gap-2.5 items-baseline">
                    <span className="w-1 h-1 rounded-full bg-[var(--color-accent)] shrink-0 translate-y-[-2px]" />
                    {item}
                  </li>
                ))}
              </ul>
              <div className="lg:col-span-3 flex lg:flex-col lg:items-end justify-between items-end gap-4">
                <Price
                  amount={care.price[r.id]}
                  format={r.format}
                  suffix="/month"
                  className="font-display text-[2.4rem] md:text-[3rem] leading-none tracking-[-0.03em] tabular-nums"
                />
                <a
                  href={waLink(care)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 whitespace-nowrap items-center gap-2 rounded-full bg-white text-black pl-5 pr-2 py-2 font-body text-sm font-medium hover:bg-[var(--color-accent)] hover:text-white transition-colors duration-300"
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
