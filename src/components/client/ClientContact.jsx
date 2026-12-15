import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import emailjs from '@emailjs/browser';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from '../motion/SplitText';
import { usePersona } from '../../context/PersonaContext';
import { useTheme } from '../../context/ThemeContext';
import { useSound } from '../../context/SoundContext';

gsap.registerPlugin(ScrollTrigger);

export const NUMBER = '923320397145';
export const PHONE = '+92 332 0397145';
export const EMAIL = 'ahmedrazamun@gmail.com';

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

export const WaIcon = ({ size = 22 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
    <path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.75-.72 2-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35zM12.04 21.5h-.01a9.45 9.45 0 0 1-4.82-1.32l-.35-.21-3.58.94.96-3.49-.23-.36a9.44 9.44 0 0 1-1.45-5.04c0-5.22 4.25-9.47 9.48-9.47a9.4 9.4 0 0 1 6.7 2.78 9.4 9.4 0 0 1 2.77 6.7c0 5.22-4.25 9.47-9.47 9.47zm8.06-17.53A11.33 11.33 0 0 0 12.04.63C5.76.63.65 5.74.65 12.02c0 2 .52 3.96 1.52 5.69L.55 23.62l6.05-1.59a11.37 11.37 0 0 0 5.44 1.39h.01c6.28 0 11.39-5.11 11.39-11.39 0-3.04-1.18-5.9-3.34-8.06z" />
  </svg>
);

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const sendMail = (params) => {
  const service = import.meta.env.VITE_EMAILJS_SERVICE_ID;
  const template = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
  const key = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
  if (!service || !template || !key) return Promise.resolve(false);
  // Empty fields are left out, so the template (emails/emailjs-contact.html) can hide them
  const topic = params.project_type && params.project_type !== 'Not specified' ? params.project_type : '';
  const full = Object.fromEntries(Object.entries({ subject: topic || 'Contact form', initial: [...(params.from_name || '')][0]?.toUpperCase(), ...params, project_type: topic }).filter(([, v]) => v));
  // No scripted browsers, and one message per 15 s from the same browser
  return emailjs.send(service, template, full, { publicKey: key, blockHeadless: true, limitRate: { id: 'mail', throttle: 15000 } }).then(
    () => true,
    (err) => {
      console.error(err?.text || err);
      return false;
    },
  );
};

/**
 * Sends the visitor's message to Ahmed through EmailJS. The visitor gives the
 * address he should reply to; the message arrives pre-filled and stays editable.
 */
export const EmailModal = ({ open, ...rest }) => (open ? <EmailForm {...rest} /> : null);

// Mounted fresh on every open, so it always starts from the latest draft
const EmailForm = ({ onClose: closeModal, initialMessage = '', initialName = '', topic = '' }) => {
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState(initialMessage);
  const [trap, setTrap] = useState(''); // people never see this field; bots fill it in
  const [bad, setBad] = useState([]);
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const { playSuccess, playError, playOpen, playClose } = useSound();
  const onClose = () => { playClose(); closeModal(); };
  const onCloseRef = useRef(onClose);
  useEffect(() => { onCloseRef.current = onClose; });
  const emailRef = useRef(null);

  useEffect(() => {
    const t = setTimeout(() => emailRef.current?.focus(), 50);
    playOpen();
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onCloseRef.current();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const send = async (e) => {
    e.preventDefault();
    const b = [];
    if (!EMAIL_RE.test(email.trim())) b.push('email');
    if (message.trim().length < 10) b.push('message');
    setBad(b);
    if (b.length || status === 'sending') return;
    setStatus('sending');
    if (trap) { setStatus('sent'); return; }
    const ok = await sendMail({
      from_name: name.trim() || 'Website visitor',
      from_email: email.trim(),
      project_type: topic || 'Not specified',
      message: message.trim(),
    });
    if (ok) playSuccess(); else playError();
    setStatus(ok ? 'sent' : 'error');
  };

  const field = (k) => `w-full rounded-xl border ${bad.includes(k) ? 'border-red-500' : 'border-[var(--color-border-subtle)]'} bg-[var(--color-canvas)] px-4 py-3 font-body text-[15px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)]/60 focus:outline-none focus:border-[var(--color-accent)] transition-colors`;
  const label = 'font-meta text-[10px] tracking-widest text-[var(--color-text-secondary)] mb-2 block';

  return createPortal(
    <div className="fixed inset-0 z-[9500] flex items-end sm:items-center justify-center p-0 sm:p-6" role="dialog" aria-modal="true" aria-labelledby="em-title" data-lenis-prevent>
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-black/50 backdrop-blur-sm cursor-default" />
      <div className="relative w-full sm:max-w-lg max-h-[92svh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border border-[var(--color-border-subtle)] bg-[var(--color-elevated)] p-6 md:p-8 shadow-2xl">
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 grid place-items-center w-9 h-9 rounded-full text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-canvas)]">✕</button>

        {status === 'sent' ? (
          <div className="py-6 text-center">
            <div className="mx-auto mb-5 grid place-items-center w-14 h-14 rounded-full bg-[#25D366]/15 text-[#1a9e4b] text-2xl">✓</div>
            <h3 id="em-title" className="font-display text-3xl tracking-tight text-[var(--color-text-primary)] mb-2">Message sent.</h3>
            <p className="font-body text-[var(--color-text-secondary)] mb-6">I&apos;ll reply to <span className="text-[var(--color-text-primary)]">{email.trim()}</span>.</p>
            <button type="button" onClick={onClose} className="rounded-full bg-[var(--color-text-primary)] text-[var(--color-canvas)] px-6 py-3 font-body text-[15px]">Done</button>
          </div>
        ) : (
          <form onSubmit={send} noValidate>
            <h3 id="em-title" className="font-display text-3xl tracking-tight text-[var(--color-text-primary)] mb-1">Send by email</h3>
            <p className="font-body text-[15px] text-[var(--color-text-secondary)] mb-6">Where should I reply?</p>

            <div className="space-y-5">
              <div>
                <label htmlFor="em-email" className={label}>YOUR EMAIL</label>
                <input ref={emailRef} id="em-email" type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" maxLength={120} className={field('email')} />
                {bad.includes('email') && <p className="mt-1.5 font-body text-[13px] text-red-500">Please enter a valid email.</p>}
              </div>
              <div>
                <label htmlFor="em-name" className={label}>YOUR NAME · OPTIONAL</label>
                <input id="em-name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ali" maxLength={60} className={field('name')} />
              </div>
              <div>
                <label htmlFor="em-msg" className={label}>MESSAGE</label>
                <textarea id="em-msg" rows={4} value={message} onChange={(e) => setMessage(e.target.value)} maxLength={2000} className={`${field('message')} resize-none`} />
                {bad.includes('message') && <p className="mt-1.5 font-body text-[13px] text-red-500">Write a little more, please.</p>}
              </div>
            </div>

            <div className="absolute -left-[9999px] w-px h-px overflow-hidden" aria-hidden="true">
              <label htmlFor="em-trap">Leave this empty</label>
              <input id="em-trap" name="trap" tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
            </div>

            {status === 'error' && (
              <p className="mt-4 font-body text-[14px] text-red-500">
                It didn&apos;t send. Try again, or email me at <a href={`mailto:${EMAIL}`} className="underline">{EMAIL}</a>.
              </p>
            )}

            <button type="submit" disabled={status === 'sending'} className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-full bg-[var(--color-text-primary)] text-[var(--color-canvas)] px-6 py-4 font-body text-[16px] font-medium hover:bg-[var(--color-accent)] hover:text-white transition-colors disabled:opacity-60">
              {status === 'sending' ? <span className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin" /> : null}
              {status === 'sending' ? 'Sending…' : 'Send message'}
            </button>
            <p className="mt-4 text-center font-body text-[13px] text-[var(--color-text-secondary)]">I only use this to reply. <a href="/privacy" target="_blank" className="underline underline-offset-4 hover:text-[var(--color-text-primary)]">Privacy policy</a></p>
          </form>
        )}
      </div>
    </div>,
    document.body,
  );
};

/**
 * The contact card used on the client home and the Contact page.
 * One tap opens WhatsApp with a message already written; picking what they
 * need, and the optional details, only add lines to that message.
 */
export const QuickContact = () => {
  const { country } = usePersona() || {};
  const { theme } = useTheme();
  const dark = theme === 'dark';
  const [needs, setNeeds] = useState([]);
  const [more, setMore] = useState(false);
  const [business, setBusiness] = useState('');
  const [when, setWhen] = useState('');
  const [name, setName] = useState('');
  const [mailOpen, setMailOpen] = useState(false);

  const toggle = (n) => setNeeds((cur) => (cur.includes(n) ? cur.filter((x) => x !== n) : [...cur, n]));

  const message = useMemo(() => {
    const lines = [`Hi Ahmed${name.trim() ? `, I'm ${name.trim()}` : ''}.`];
    if (business.trim()) lines.push(`I run ${business.trim()}.`);
    const picked = needs.filter((n) => n !== 'Not sure yet');
    lines.push(picked.length ? `I'm looking for: ${picked.join(', ').toLowerCase()}.` : 'I have a project in mind.');
    if (when) lines.push(`Timeline: ${when.toLowerCase()}.`);
    if (country) lines.push(`I'm in ${country}.`);
    lines.push('Can we talk?');
    return lines.join(' ');
  }, [name, business, needs, when, country]);

  const wa = `https://wa.me/${NUMBER}?text=${encodeURIComponent(message)}`;

  const label = 'font-meta text-[10px] tracking-widest text-[var(--color-text-secondary)] mb-3 block';
  const input = 'w-full rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-canvas)] px-4 py-3 font-body text-[15px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)]/60 focus:outline-none focus:border-[var(--color-accent)] transition-colors';
  const secondary = 'flex-1 inline-flex items-center justify-center gap-2 rounded-full border border-[var(--color-border-subtle)] px-5 py-3.5 font-body text-[15px] text-[var(--color-text-primary)] hover:border-[var(--color-border-strong)] transition-colors';

  return (
    <div className="cc-card rounded-3xl border border-[var(--color-border-subtle)] bg-[var(--color-elevated)] p-6 md:p-10">
      <fieldset className="cc-in">
        <legend className={label}>WHAT DO YOU NEED? · OPTIONAL</legend>
        <div className="flex flex-wrap gap-2">
          {NEEDS.map((n) => <Chip key={n} on={needs.includes(n)} onClick={() => toggle(n)}>{n}</Chip>)}
        </div>
      </fieldset>

      <div className="cc-in mt-5">
        <button
          type="button"
          onClick={() => setMore((m) => !m)}
          aria-expanded={more}
          className="font-body text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] underline underline-offset-4 decoration-[var(--color-border-strong)]"
        >
          {more ? '− Hide details' : '+ Add details (business, timeline, name)'}
        </button>
      </div>

      {more && (
        <div className="mt-6 space-y-6">
          <div>
            <label htmlFor="cc-business" className={label}>YOUR BUSINESS</label>
            <input id="cc-business" value={business} onChange={(e) => setBusiness(e.target.value)} placeholder="e.g. a clothing brand in Lahore" maxLength={120} className={input} />
          </div>
          <fieldset>
            <legend className={label}>WHEN?</legend>
            <div className="flex flex-wrap gap-2">
              {WHEN.map((w) => <Chip key={w} on={when === w} onClick={() => setWhen(when === w ? '' : w)}>{w}</Chip>)}
            </div>
          </fieldset>
          <div>
            <label htmlFor="cc-name" className={label}>YOUR NAME</label>
            <input id="cc-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ali" maxLength={60} className={input} />
          </div>
        </div>
      )}

      {/* Live preview of the message */}
      <div className={`cc-in mt-6 rounded-2xl p-4 md:p-5 ${dark ? 'bg-[#0b141a]' : 'bg-[#efeae2]'}`}>
        <div className={`font-meta text-[10px] tracking-widest mb-3 ${dark ? 'text-white/55' : 'text-black/60'}`}>YOUR MESSAGE</div>
        <div className={`ml-auto max-w-[92%] rounded-2xl rounded-tr-sm px-4 py-3 font-body text-[15px] leading-relaxed shadow-sm ${dark ? 'bg-[#005c4b] text-white' : 'bg-[#d9fdd3] text-[#111]'}`}>
          {message}
          <div className={`mt-1 text-right text-[11px] ${dark ? 'text-white/75' : 'text-black/60'}`}>now ✓✓</div>
        </div>
      </div>

      <a
        href={wa}
        target="_blank"
        rel="noopener noreferrer"
        className="cc-in mt-6 flex w-full items-center justify-center gap-3 rounded-full bg-[#25D366] text-[#0b2b17] px-6 py-4 md:py-5 font-body text-[17px] font-semibold hover:brightness-95 transition-[filter]"
      >
        <WaIcon />
        <span className="sm:hidden">Send on WhatsApp</span>
        <span className="hidden sm:inline">Send this on WhatsApp</span>
      </a>

      <div className="cc-in mt-3 flex flex-col sm:flex-row gap-3">
        <a href={`tel:+${NUMBER}`} className={secondary}>Call {PHONE}</a>
        <button type="button" onClick={() => setMailOpen(true)} className={secondary}>Send by email</button>
      </div>

      <EmailModal
        open={mailOpen}
        onClose={() => setMailOpen(false)}
        initialMessage={message}
        initialName={name}
        topic={needs.join(', ')}
      />
    </div>
  );
};

/** Client-home contact section: heading and details on the left, the card on the right. */
export const ClientContact = () => {
  const ref = useRef(null);

  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.timeline({ scrollTrigger: { trigger: '.cc-card', start: 'top 85%', once: true } })
        .fromTo('.cc-card', { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'power3.out' })
        .fromTo('.cc-card .cc-in', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.08, ease: 'power3.out' }, '-=0.6');
      gsap.fromTo('.cc-side > :not(h2)', { y: 24, opacity: 0 }, {
        y: 0, opacity: 1, duration: 0.8, stagger: 0.1, ease: 'power3.out',
        scrollTrigger: { trigger: '.cc-side', start: 'top 80%', once: true },
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section data-jarvis-explain="Tap once and WhatsApp opens with your message already written, so you only press send." ref={ref} id="contact" className="jarvis-section py-20 md:py-32 bg-[var(--color-canvas)] border-t border-[var(--color-border-subtle)]">
      <div className="max-w-[1400px] mx-auto px-5 md:px-10 grid lg:grid-cols-12 gap-10 lg:gap-16 items-start">
        <div className="cc-side lg:col-span-5 lg:sticky lg:top-32">
          <div className="text-meta text-[var(--color-text-secondary)] flex items-center gap-3 mb-5">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] inline-block" />
            06 / START A PROJECT
          </div>
          <SplitText
            as="h2"
            text={"Let's talk."}
            className="font-display text-[clamp(3rem,6.5vw,5.75rem)] leading-[0.95] tracking-tight text-[var(--color-text-primary)] mb-6"
          />
          <p className="font-body text-lg text-[var(--color-text-secondary)] max-w-sm mb-10">
            Tap the button and WhatsApp opens with your message already written. You only press send.
          </p>
          <ContactDetails />
        </div>
        <div className="lg:col-span-7">
          <QuickContact />
        </div>
      </div>
    </section>
  );
};

export const ContactDetails = () => (
  <dl className="grid grid-cols-2 gap-6 max-w-sm font-body text-[15px]">
    <div>
      <dt className="font-meta text-[10px] tracking-widest text-[var(--color-text-secondary)] mb-1.5">WHATSAPP</dt>
      <dd><a href={`https://wa.me/${NUMBER}`} target="_blank" rel="noopener noreferrer" className="link-draw text-[var(--color-text-primary)]">{PHONE}</a></dd>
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
);
