import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Container } from '../components/layout/Container';
import { Footer } from '../components/layout/Footer';
import { SEO } from '../components/common/SEO';
import { SplitText } from '../components/motion/SplitText';
import { CallPhone } from '../components/contact/CallPhone';
import { usePersona } from '../context/PersonaContext';

const INTRO = {
  client: 'Tell me what you need built. One tap opens WhatsApp with the message already written.',
  recruiter: 'My résumé and LinkedIn are one tap away, or send me a note about the role.',
  developer: 'The code is on GitHub. Want to build something together? Say hi.',
};

const fmtTime = (d) => d.toLocaleTimeString('en-US', { timeZone: 'Asia/Karachi', hour: 'numeric', minute: '2-digit' });

export const Contact = () => {
  const pageRef = useRef(null);
  const [now, setNow] = useState(() => new Date());
  const { persona } = usePersona() || {};

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 20000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.from('.ct-fade', { y: 20, opacity: 0, duration: 0.7, stagger: 0.1, ease: 'power2.out', delay: 0.3 });
      gsap.from('.ct-phone', { y: 80, rotation: 4, opacity: 0, duration: 1.1, ease: 'power3.out', delay: 0.2 });
    }, pageRef);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={pageRef} className="bg-[var(--color-canvas)] min-h-screen flex flex-col overflow-x-clip">
      <SEO title="Contact" description="Get in touch. Open to select projects and collaborations." />
      <Container className="mb-24 md:mb-32 flex-grow">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-14 items-center lg:min-h-[calc(100svh-12rem)]">
          <div className="lg:col-span-6 jarvis-section" data-jarvis-explain="This is the Contact page. Ahmed is calling: accept to see every way to reach him, or leave a message.">
            <div className="ct-fade text-meta flex flex-col md:flex-row md:items-center gap-2 md:gap-4 text-[var(--color-text-secondary)] mb-8">
              <span className="flex items-center gap-3">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] inline-block" />
                08 / CONTACT
              </span>
              <span className="hidden md:inline-block text-[var(--color-border-subtle)]">|</span>
              <span className="tracking-widest">OPEN TO SELECT PROJECTS &amp; COLLABORATIONS</span>
            </div>
            <SplitText
              as="h1"
              trigger="mount"
              delay={0.45}
              text={"Let's\ntalk."}
              className="font-display text-[clamp(3.5rem,9vw,8rem)] leading-[0.88] tracking-tight text-[var(--color-text-primary)]"
            />
            <p className="ct-fade mt-8 font-body text-lg md:text-xl text-[var(--color-text-secondary)] max-w-md leading-relaxed">
              {INTRO[persona] || "Have a project, idea, or problem worth solving? Tell me what you're working on. I'll get back to you."}
            </p>
            <p className="ct-fade mt-10 flex items-center gap-3 font-meta text-[11px] tracking-[0.2em] uppercase text-[var(--color-text-secondary)]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-[#34c759] opacity-60 animate-ping" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#34c759]" />
              </span>
              Karachi, Pakistan · <span className="text-[var(--color-text-primary)] tabular-nums">{fmtTime(now)}</span>
            </p>
            <p className="ct-fade mt-4 font-meta text-[11px] tracking-[0.2em] uppercase text-[var(--color-text-secondary)]/80">
              <span className="hidden lg:inline">I&apos;m calling you. Pick up →</span>
              <span className="lg:hidden">I&apos;m calling you. Pick up ↓</span>
            </p>
          </div>

          <div className="ct-phone lg:col-span-6 flex justify-center lg:justify-end">
            <CallPhone />
          </div>
        </div>
      </Container>
      <Footer />
    </div>
  );
};
