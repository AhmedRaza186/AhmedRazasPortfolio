import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from '../motion/SplitText';
import { usePersona } from '../../context/PersonaContext';
import { useTheme } from '../../context/ThemeContext';

gsap.registerPlugin(ScrollTrigger);

const NUMBER = '923320397145';
const EMAIL = 'ahmedrazamun@gmail.com';

const NEEDS = ['Website', 'Online store', 'Dashboard / software', 'AI assistant', 'Redesign', 'Not sure yet'];
const WHEN = ['As soon as possible', 'This month', 'In 1–3 months', 'Just exploring'];

const Chip = ({ on, onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={on}
    className={`font-body text-sm rounded-full px-4 py-2 border transition-colors duration-300 ${
      on
        ? 'bg-[var(--color-text-primary)] text-[var(--color-canvas)] border-[var(--color-text-primary)]'
        : 'border-[var(--color-border-subtle)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:border-[var(--color-border-strong)]'
    }`}
  >
    {children}
  </button>
);

/**
 * Client-mode contact: three quick answers become a ready-to-send WhatsApp
 * message (or email). Nothing is stored; it only builds a link.
 */
export const ClientContact = () => {
  const { country } = usePersona();
  const { theme } = useTheme();
  const dark = theme === 'dark';
  const [needs, setNeeds] = useState([]);
  const [business, setBusiness] = useState('');
  const [when, setWhen] = useState('');
  const [name, setName] = useState('');

  const ref = useRef(null);

  // The card rises in, then each question follows; the chips pop in a wave
  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.timeline({ scrollTrigger: { trigger: '.cc-card', start: 'top 85%', once: true } })
        .from('.cc-card', { y: 80, rotateX: 8, transformPerspective: 1400, opacity: 0, duration: 1.1, ease: 'power3.out' })
        .from('.cc-card .space-y-8 > *', { y: 26, opacity: 0, duration: 0.7, stagger: 0.12, ease: 'power3.out' }, '-=0.7')
        .from('.cc-card button[aria-pressed]', { scale: 0.7, opacity: 0, duration: 0.45, stagger: 0.03, ease: 'back.out(2)' }, '-=0.9');
      gsap.from('.cc-side > :not(h2)', {
        y: 24, opacity: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out',
        scrollTrigger: { trigger: '.cc-side', start: 'top 80%', once: true },
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  const toggle = (n) => setNeeds((cur) => (cur.includes(n) ? cur.filter((x) => x !== n) : [...cur, n]));

  const message = useMemo(() => {
    const lines = [`Hi Ahmed${name.trim() ? `, I'm ${name.trim()}` : ''}.`];
    if (business.trim()) lines.push(`I run ${business.trim()}.`);
    if (needs.length) lines.push(`I'm looking for: ${needs.join(', ').toLowerCase()}.`);
    if (when) lines.push(`Timeline: ${when.toLowerCase()}.`);
    if (country) lines.push(`I'm in ${country}.`);
    lines.push('Can we talk?');
    return lines.join(' ');
  }, [name, business, needs, when, country]);

  const wa = `https://wa.me/${NUMBER}?text=${encodeURIComponent(message)}`;
  const mail = `mailto:${EMAIL}?subject=${encodeURIComponent('New project')}&body=${encodeURIComponent(message)}`;

  const label = 'font-meta text-[10px] tracking-widest text-[var(--color-text-secondary)] mb-3 block';
  const input = 'w-full rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-canvas)] px-4 py-3 font-body text-[15px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)]/60 focus:outline-none focus:border-[var(--color-accent)] transition-colors';

  return (
    <section data-jarvis-explain="Answer three quick questions and WhatsApp opens with your message already written, so you only press send." ref={ref} id="contact" className="jarvis-section py-20 md:py-32 bg-[var(--color-canvas)] border-t border-[var(--color-border-subtle)]">
      <div className="max-w-[1400px] mx-auto px-5 md:px-10 grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        <div className="cc-side lg:col-span-5 lg:sticky lg:top-32">
          <div className="text-meta text-[var(--color-text-secondary)] flex items-center gap-3 mb-5">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] inline-block" />
            06 / START A PROJECT
          </div>
          <SplitText
            as="h2"
            text={'Tell me what\nyou need.'}
            className="font-display text-[clamp(3rem,6.5vw,5.75rem)] leading-[0.95] tracking-tight text-[var(--color-text-primary)] mb-6"
          />
          <p className="font-body text-lg text-[var(--color-text-secondary)] max-w-sm mb-10">
            Three quick answers. WhatsApp opens with your message already written, so you only press send.
          </p>
          <dl className="grid grid-cols-2 gap-6 max-w-sm font-body text-[15px]">
            <div>
              <dt className="font-meta text-[10px] tracking-widest text-[var(--color-text-secondary)] mb-1.5">WHATSAPP</dt>
              <dd><a href={`https://wa.me/${NUMBER}`} target="_blank" rel="noopener noreferrer" className="link-draw text-[var(--color-text-primary)]">+92 332 0397145</a></dd>
            </div>
            <div>
              <dt className="font-meta text-[10px] tracking-widest text-[var(--color-text-secondary)] mb-1.5">BASED IN</dt>
              <dd className="text-[var(--color-text-primary)]">Karachi, Pakistan</dd>
            </div>
            <div className="col-span-2">
              <dt className="font-meta text-[10px] tracking-widest text-[var(--color-text-secondary)] mb-1.5">EMAIL</dt>
              <dd><a href={`mailto:${EMAIL}`} className="link-draw text-[var(--color-text-primary)]">{EMAIL}</a></dd>
            </div>
          </dl>
        </div>

        <div className="cc-card lg:col-span-7 rounded-3xl border border-[var(--color-border-subtle)] bg-[var(--color-elevated)] p-6 md:p-10">
          <div className="space-y-8">
            <fieldset>
              <legend className={label}>1 · WHAT DO YOU NEED?</legend>
              <div className="flex flex-wrap gap-2">
                {NEEDS.map((n) => <Chip key={n} on={needs.includes(n)} onClick={() => toggle(n)}>{n}</Chip>)}
              </div>
            </fieldset>

            <div>
              <label htmlFor="cc-business" className={label}>2 · YOUR BUSINESS</label>
              <input
                id="cc-business"
                value={business}
                onChange={(e) => setBusiness(e.target.value)}
                placeholder="e.g. a clothing brand in Lahore"
                maxLength={120}
                className={input}
              />
            </div>

            <fieldset>
              <legend className={label}>3 · WHEN?</legend>
              <div className="flex flex-wrap gap-2">
                {WHEN.map((w) => <Chip key={w} on={when === w} onClick={() => setWhen(when === w ? '' : w)}>{w}</Chip>)}
              </div>
            </fieldset>

            <div>
              <label htmlFor="cc-name" className={label}>YOUR NAME · OPTIONAL</label>
              <input id="cc-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ali" maxLength={60} className={input} />
            </div>

            {/* Live preview of the message */}
            <div className={`rounded-2xl p-4 md:p-5 ${dark ? 'bg-[#0b141a]' : 'bg-[#efeae2]'}`}>
              <div className={`font-meta text-[10px] tracking-widest mb-3 ${dark ? 'text-white/45' : 'text-black/45'}`}>YOUR MESSAGE</div>
              <div className={`ml-auto max-w-[92%] rounded-2xl rounded-tr-sm px-4 py-3 font-body text-[15px] leading-relaxed shadow-sm ${dark ? 'bg-[#005c4b] text-white' : 'bg-[#d9fdd3] text-[#111]'}`}>
                {message}
                <div className={`mt-1 text-right text-[11px] ${dark ? 'text-white/50' : 'text-black/40'}`}>now ✓✓</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--color-text-primary)] text-[var(--color-canvas)] pl-6 pr-2 py-2 font-body text-[15px] font-medium hover:bg-[var(--color-accent)] hover:text-white transition-colors duration-300"
              >
                Send on WhatsApp
                <span className="grid place-items-center w-8 h-8 rounded-full bg-[var(--color-canvas)] text-[var(--color-text-primary)]">↗</span>
              </a>
              <a href={mail} className="link-draw font-body text-[15px] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]">
                or send it by email
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
