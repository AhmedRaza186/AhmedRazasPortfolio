import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLenis } from 'lenis/react';
import { TransitionLink } from '../ui/TransitionLink';
import { useSound } from '../../context/SoundContext';
import { PageReaction } from '../feedback/PageReaction';

gsap.registerPlugin(ScrollTrigger);

const EMAIL = 'ahmedrazamun@gmail.com';
const WHATSAPP = 'https://wa.me/923320397145?text=Hi%20Ahmed%2C%20I%27d%20like%20to%20discuss%20a%20project.';

const siteLinks = [
  { label: 'Work', to: '/work' },
  { label: 'Experience', to: '/experience' },
  { label: 'Journey', to: '/journey' },
  { label: 'Writing', to: '/writing' },
  { label: 'Contact', to: '/contact' },
];

const elsewhere = [
  { label: 'GitHub', href: 'https://github.com/AhmedRaza186' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/ahmed-raza-mun/' },
  { label: 'Instagram', href: 'https://www.instagram.com/the_ahmed__raza/' },
  { label: 'WhatsApp', href: WHATSAPP },
];

const WORDMARK = 'Ahmed Raza';

export const Footer = () => {
  const footerRef = useRef(null);
  const [copied, setCopied] = useState(false);
  const lenis = useLenis();
  const { playTick } = useSound();

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      playTick();
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  const backToTop = (e) => {
    e.preventDefault();
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (lenis) lenis.scrollTo(0, { immediate: reduce, duration: 1.6 });
    else window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.from('.ft-in', {
        y: 24, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out',
        scrollTrigger: { trigger: footerRef.current, start: 'top 80%' },
      });
      // Wordmark letters rise out of the glow as the page bottoms out
      gsap.fromTo('.ft-char', { yPercent: 104 }, {
        yPercent: 0, ease: 'none', stagger: 0.04,
        scrollTrigger: { trigger: '.ft-rise', start: 'top bottom', end: 'bottom bottom', scrub: 0.6 },
      });
      gsap.fromTo('.ft-glow', { opacity: 0.25, scaleX: 0.6, scaleY: 0.35 }, {
        opacity: 0.9, scaleX: 1, scaleY: 1, ease: 'none',
        scrollTrigger: { trigger: '.ft-rise', start: 'top bottom', end: 'bottom bottom', scrub: 0.6 },
      });
    }, footerRef);
    return () => ctx.revert();
  }, []);

  const linkCls = 'font-body text-[15px] text-white/55 hover:text-white transition-colors duration-300';

  return (
    <footer ref={footerRef} className="relative overflow-hidden bg-[#0b0b0d] text-white -mb-24 pb-24 md:mb-0 md:pb-0">
      <PageReaction />
      <div className="max-w-[1400px] mx-auto px-5 md:px-10 pt-24 md:pt-36">
        <div className="grid grid-cols-2 gap-x-6 gap-y-14 lg:grid-cols-12 lg:gap-16">
          <div className="col-span-2 lg:col-span-7">
            <h2 className="ft-in font-display text-[clamp(2.5rem,5vw,4.5rem)] leading-[1] tracking-tight mb-5">
              Let's build something<br />worth building.
            </h2>
            <p className="ft-in font-body text-lg text-white/55 mb-9 max-w-md">
              Tell me what's slowing your business down, and we'll figure out the fix together.
            </p>
            <div className="ft-in flex flex-wrap items-center gap-3">
              <a
                href={WHATSAPP}
                target="_blank"
                rel="noopener noreferrer"
                className="font-body text-[15px] font-medium rounded-xl bg-white text-black px-5 py-3 hover:bg-[var(--color-accent)] hover:text-white transition-colors duration-300"
              >
                Message on WhatsApp ↗
              </a>
              <button
                type="button"
                onClick={copyEmail}
                className="group flex items-center gap-3 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 font-body text-[15px] text-white/80 hover:border-white/35 transition-colors duration-300"
                aria-label={`Copy email address ${EMAIL}`}
              >
                <span>{EMAIL}</span>
                <span className="grid place-items-center w-7 h-7 rounded-md bg-white/10 text-xs" aria-hidden="true">
                  {copied ? '✓' : '⧉'}
                </span>
                <span className="sr-only" aria-live="polite">{copied ? 'Copied' : ''}</span>
              </button>
            </div>
          </div>

          <nav aria-label="Site" className="ft-in lg:col-span-2 lg:col-start-9">
            <h3 className="font-body text-[15px] font-semibold mb-5">Site</h3>
            <ul className="space-y-3">
              {siteLinks.map((l) => (
                <li key={l.to}><TransitionLink to={l.to} className={linkCls}>{l.label}</TransitionLink></li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Elsewhere" className="ft-in lg:col-span-2">
            <h3 className="font-body text-[15px] font-semibold mb-5">Elsewhere</h3>
            <ul className="space-y-3">
              {elsewhere.map((l) => (
                <li key={l.label}>
                  <a href={l.href} target="_blank" rel="noopener noreferrer" className={linkCls}>{l.label}</a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="relative z-10 mt-20 md:mt-28 pt-7 border-t border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4 font-body text-sm text-white/55">
          <p>Ahmed Raza · Full stack developer · Karachi, Pakistan</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <span className="w-full sm:w-auto">© 2026 Ahmed Raza</span>
            {[['/privacy', 'Privacy'], ['/terms', 'Terms']].map(([to, name]) => (
              <TransitionLink key={to} to={to} className="text-white/70 hover:text-white underline underline-offset-4 decoration-white/25">{name}</TransitionLink>
            ))}
            <button type="button" onClick={() => window.dispatchEvent(new CustomEvent('open-feedback'))} className="text-white/70 hover:text-white underline underline-offset-4 decoration-white/25">
              Leave feedback
            </button>
            <a href="#top" onClick={backToTop} className="text-white/70 hover:text-white underline underline-offset-4 decoration-white/25">
              Back to top ↑
            </a>
          </div>
        </div>
      </div>

      {/* Glow + giant wordmark rising from the bottom edge */}
      <div className="ft-rise pointer-events-none relative mt-16 md:mt-24 h-[13.5vw] min-h-[90px]" aria-hidden="true">
        <div
          className="ft-glow absolute left-1/2 bottom-[-60%] w-[110vw] h-[34vw] min-h-[220px] -translate-x-1/2 origin-bottom rounded-[50%]"
          style={{ background: 'radial-gradient(closest-side, color-mix(in srgb, var(--color-accent) 85%, white) 0%, color-mix(in srgb, var(--color-accent) 55%, transparent) 40%, transparent 75%)', filter: 'blur(20px)' }}
        />
        <div className="absolute inset-x-0 top-0 flex justify-center overflow-hidden h-full">
          <span className="font-display font-bold whitespace-nowrap leading-[0.8] tracking-[-0.05em] text-[14vw] md:text-[15.5vw] text-[#f4f1ec]">
            {[...WORDMARK].map((c, i) => (
              <span key={i} className="ft-char inline-block">{c === ' ' ? ' ' : c}</span>
            ))}
          </span>
        </div>
      </div>
    </footer>
  );
};
