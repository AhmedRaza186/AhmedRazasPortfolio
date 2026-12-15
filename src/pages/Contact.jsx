import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Container } from '../components/layout/Container';
import { Footer } from '../components/layout/Footer';
import { SEO } from '../components/common/SEO';
import { SplitText } from '../components/motion/SplitText';
import { QuickContact, ContactDetails, EmailModal, NUMBER, PHONE, EMAIL } from '../components/client/ClientContact';
import { siteConfig } from '../data/site';
import { usePersona } from '../context/PersonaContext';
import { PAGE_SEO } from '../data/seo';

const LINKEDIN = 'https://www.linkedin.com/in/ahmed-raza-mun/';
const GITHUB = 'https://github.com/AhmedRaza186';
const HELLO = "Hi Ahmed, I found your portfolio and wanted to get in touch.";

const INTRO = {
  client: 'Tell me what you need built. One tap opens WhatsApp with the message already written.',
  recruiter: 'My résumé and LinkedIn are one tap away, or send me a note about the role.',
  developer: 'The code is on GitHub. Want to build something together? Say hi.',
};

// Every way to reach him, most useful first for each kind of visitor
const LINKS = {
  wa: { label: 'WhatsApp', value: PHONE, href: `https://wa.me/${NUMBER}?text=${encodeURIComponent(HELLO)}` },
  mail: { label: 'Email', value: EMAIL, href: `mailto:${EMAIL}?subject=${encodeURIComponent('Hello from your portfolio')}` },
  in: { label: 'LinkedIn', value: 'ahmed-raza-mun', href: LINKEDIN },
  gh: { label: 'GitHub', value: 'AhmedRaza186', href: GITHUB },
  cv: { label: 'Résumé', value: 'Download PDF', href: siteConfig.cvUrl, download: 'Ahmed_Raza_CV.pdf' },
  call: { label: 'Call', value: PHONE, href: `tel:+${NUMBER}` },
};
const ORDER = {
  recruiter: ['cv', 'in', 'mail', 'wa', 'gh'],
  developer: ['gh', 'mail', 'in', 'wa', 'cv'],
  default: ['wa', 'mail', 'in', 'gh', 'cv', 'call'],
};

const LinkList = ({ keys, onEmail }) => (
  <ul className="ct-card rounded-3xl border border-[var(--color-border-subtle)] bg-[var(--color-elevated)] divide-y divide-[var(--color-border-subtle)] overflow-hidden">
    {keys.map((k, i) => {
      const l = LINKS[k];
      const external = !l.download && l.href.startsWith('http');
      return (
        <li key={k}>
          <a
            href={l.href}
            onClick={k === 'mail' ? (e) => { e.preventDefault(); onEmail(); } : undefined}
            download={l.download}
            target={external ? '_blank' : undefined}
            rel={external ? 'noopener noreferrer' : undefined}
            className="group flex items-center justify-between gap-4 px-6 md:px-8 py-5 md:py-6 hover:bg-[var(--color-canvas)] transition-colors"
          >
            <span>
              <span className="block font-meta text-[10px] tracking-widest text-[var(--color-text-secondary)] mb-1">{l.label.toUpperCase()}</span>
              <span className={`block font-body text-[clamp(1.05rem,2vw,1.35rem)] text-[var(--color-text-primary)] ${i === 0 ? 'font-semibold' : ''}`}>{l.value}</span>
            </span>
            <span className="grid place-items-center w-10 h-10 shrink-0 rounded-full border border-[var(--color-border-subtle)] text-[var(--color-text-primary)] group-hover:bg-[var(--color-text-primary)] group-hover:text-[var(--color-canvas)] transition-colors">
              {l.download ? '↓' : '↗'}
            </span>
          </a>
        </li>
      );
    })}
  </ul>
);

export const Contact = () => {
  const pageRef = useRef(null);
  const { persona } = usePersona() || {};
  const client = persona === 'client';
  const [mailOpen, setMailOpen] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.ct-fade', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.1, ease: 'power2.out', delay: 0.3 });
      gsap.fromTo('.ct-right', { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'power3.out', delay: 0.2 });
    }, pageRef);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={pageRef} className="bg-[var(--color-canvas)] min-h-screen flex flex-col overflow-x-clip">
      <SEO {...PAGE_SEO['/contact']} />
      <Container className="mb-24 md:mb-32 flex-grow">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-12 gap-y-12 items-start lg:pt-6">
          <div className="lg:col-span-5 lg:sticky lg:top-32 jarvis-section" data-jarvis-explain="This is the Contact page: every way to reach Ahmed, most useful first.">
            <div className="ct-fade text-meta flex items-center gap-3 text-[var(--color-text-secondary)] mb-8">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] inline-block" />
              08 / CONTACT
            </div>
            <SplitText
              as="h1"
              trigger="mount"
              delay={0.45}
              text={"Let's\ntalk."}
              className="font-display text-[clamp(3.5rem,9vw,8rem)] leading-[0.88] tracking-tight text-[var(--color-text-primary)]"
            />
            <p className="ct-fade mt-8 mb-10 font-body text-lg md:text-xl text-[var(--color-text-secondary)] max-w-md leading-relaxed">
              {INTRO[persona] || "Have a project, idea or problem worth solving? Tell me what you're working on."}
            </p>
            {client && <div className="ct-fade"><ContactDetails /></div>}
          </div>

          <div className="ct-right lg:col-span-7">
            {client ? <QuickContact /> : <LinkList keys={ORDER[persona] || ORDER.default} onEmail={() => setMailOpen(true)} />}
          </div>
        </div>
      </Container>
      <EmailModal open={mailOpen} onClose={() => setMailOpen(false)} initialMessage={HELLO} topic={persona ? `Contact page, viewing as ${persona}` : 'Contact page'} />
      <Footer />
    </div>
  );
};
