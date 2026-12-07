import React, { useEffect, useRef, useState } from 'react';
import { useTransition } from '../../context/TransitionContext';
import { useSound } from '../../context/SoundContext';
import { soundEngine } from '../../utils/soundEngine';
import gsap from 'gsap';
import { Container } from '../layout/Container';
import { Grid } from '../layout/Grid';
import { Button } from '../ui/Button';
import { Magnetic } from '../ui/Magnetic';
import { siteConfig } from '../../data/site';
import { SplitText } from '../motion/SplitText';
import { Marquee } from '../motion/Marquee';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let heroAnimPlayed = false;

export const Hero = () => {
  const { navigateWithTransition } = useTransition();
  const { playDoorOpen, toggleSound, soundEnabled } = useSound();
  const heroRef = useRef(null);
  const q = gsap.utils.selector(heroRef);
  const [appReady, setAppReady] = useState(false);

  useEffect(() => {
    let ctx = gsap.context(() => {
      // Initial states MUST be set immediately before the user even clicks enter!
      if (!heroAnimPlayed) {
        gsap.set(q('.hero-meta'), { opacity: 0, y: 10 });
        gsap.set(q('.hero-title-line .split-unit'), { yPercent: 115, rotate: 4 });
        gsap.set(q('.hero-desc'), { opacity: 0, y: 20 });
        gsap.set(q('.hero-cta'), { opacity: 0, y: 20 });
        gsap.set(q('.hero-image-container'), { clipPath: 'inset(100% 0% 0% 0%)' });
        gsap.set(q('.hero-image'), { scale: 1.1 });
      }

      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // If they prefer reduced motion, or if we've already played it, just show it.
      if (prefersReducedMotion || (heroAnimPlayed && appReady)) {
        gsap.set(q('.animate-item'), { opacity: 1, y: 0, clipPath: 'inset(0% 0% 0% 0%)', scale: 1, rotateX: 0 });
        gsap.set(q('.hero-title-line .split-unit'), { yPercent: 0, rotate: 0 });
        if (heroAnimPlayed) window.dispatchEvent(new CustomEvent('hero-image-revealed'));
        return;
      }

      // If app is not ready yet, we wait.
      if (!appReady) return;

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      // Fast start since they just clicked enter
      const introDelay = 0.2; 

      tl.to(q('.hero-meta'), { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, delay: introDelay })
        .to(q('.hero-title-line .split-unit'), { yPercent: 0, rotate: 0, duration: 1.3, stagger: 0.07, ease: 'expo.out' }, '-=0.6')
        .to(q('.hero-desc'), { opacity: 1, y: 0, duration: 0.8 }, '-=0.6')
        .to(q('.hero-cta'), { opacity: 1, y: 0, duration: 0.8, stagger: 0.1 }, '-=0.6')
        .to(q('.hero-image-container'), { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'power4.inOut' }, '-=0.8')
        .to(q('.hero-image'), { scale: 1, duration: 1.2, ease: 'power4.inOut', clearProps: 'transform' }, '-=1.2')
        .add(() => {
          heroAnimPlayed = true;
          window.dispatchEvent(new CustomEvent('hero-image-revealed'));
        });
    }, heroRef);

    const handleAppReady = () => setAppReady(true);
    window.addEventListener('app-ready', handleAppReady);

    return () => {
      window.removeEventListener('app-ready', handleAppReady);
      ctx.revert();
    };
  }, [appReady]); // Rerun when appReady changes

  // Mouse parallax on the portrait + scroll-out drift of the headline.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = heroRef.current;
    const ctx = gsap.context(() => {
      gsap.to('.hero-scroll-copy', {
        yPercent: -18, opacity: 0.25, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true },
      });
      gsap.to('.hero-parallax', {
        yPercent: 10, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true },
      });
    }, el);

    if (!window.matchMedia('(pointer: fine)').matches) return () => ctx.revert();
    const img = el.querySelector('.hero-tilt');
    const copy = el.querySelector('.hero-title-wrap');
    const ix = gsap.quickTo(img, 'x', { duration: 0.9, ease: 'power3.out' });
    const iy = gsap.quickTo(img, 'y', { duration: 0.9, ease: 'power3.out' });
    const ir = gsap.quickTo(img, 'rotate', { duration: 0.9, ease: 'power3.out' });
    const cx = gsap.quickTo(copy, 'x', { duration: 1.2, ease: 'power3.out' });
    const onMove = (e) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      ix(nx * 22); iy(ny * 18); ir(nx * 1.5); cx(nx * -10);
    };
    const onLeave = () => { ix(0); iy(0); ir(0); cx(0); };
    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);
    return () => {
      el.removeEventListener('mousemove', onMove);
      el.removeEventListener('mouseleave', onLeave);
      ctx.revert();
    };
  }, []);

  const handleWhatsApp = () => {
    window.open('https://wa.me/923320397145?text=Hi%20Ahmed%2C%20I%27d%20like%20to%20discuss%20a%20project.', '_blank', 'noopener,noreferrer');
  };

  return (
    <>
      <section
        id="hero"
        ref={heroRef}
        className="relative min-h-[calc(100svh-80px)] flex flex-col justify-center pt-8 pb-24 md:pt-1 md:pb-32 overflow-hidden"
      >
      <Container>
        <Grid className="items-end">

          {/* Left Column - Content */}
          <div className="hero-scroll-copy col-span-4 md:col-span-8 lg:col-span-7 flex flex-col z-10 jarvis-section" data-jarvis-explain="Ahmed builds digital products from idea to deployment. He is a Full Stack Developer based in Karachi, Pakistan.">

            {/* Metadata */}
            <div className="flex flex-wrap items-center gap-4 mb-10 md:mb-12">
              <span className="hero-meta animate-item text-meta flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] inline-block"></span>
                KARACHI, PAKISTAN
              </span>
              <span className="hero-meta animate-item text-[var(--color-border-strong)] hidden sm:inline-block">/</span>
              {/* The page's single <h1>: carries the name search engines should rank for. Styled as the meta label. */}
              <h1 className="hero-meta animate-item text-meta text-[var(--color-text-secondary)]">
                AHMED RAZA — FULL STACK DEVELOPER
              </h1>
            </div>

            {/* Headline */}
            <h2 className="hero-title-wrap font-display text-[clamp(3rem,6vw,5.5rem)] leading-[1.1] tracking-tight mb-8 md:mb-10">
              <SplitText text="I build digital products" trigger="manual" className="hero-title-line block" />
              <SplitText text="from idea to deployment." trigger="manual" className="hero-title-line block text-[var(--color-text-secondary)]" />
            </h2>

            {/* Description */}
            <p className="hero-desc animate-item font-body text-base md:text-xl text-[var(--color-text-secondary)] max-w-xl mb-12 leading-loose">
              Product-focused Full Stack Developer building robust MERN architecture with Node.js, Express, and REST APIs, alongside seamless frontend experiences.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-4 jarvis-section" data-jarvis-explain="You can view his work, get in touch via WhatsApp, or download his CV.">
              <div className="hero-cta animate-item">
                <Magnetic>
                  <Button onClick={() => navigateWithTransition('/work')}>
                    VIEW WORK ↗
                  </Button>
                </Magnetic>
              </div>
              <div className="hero-cta animate-item">
                <Magnetic>
                  <Button variant="secondary" onClick={handleWhatsApp}>
                    LET'S TALK ↗
                  </Button>
                </Magnetic>
              </div>
              <div className="hero-cta animate-item ml-2 md:ml-4">
                <a 
                  href={siteConfig.cvUrl} 
                  download="Ahmed_Raza_CV.pdf"
                  className="font-meta text-xs tracking-widest text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:underline underline-offset-4 transition-all duration-300 uppercase"
                >
                  DOWNLOAD CV ↗
                </a>
              </div>
            </div>
          </div>

          {/* Right Column - Image (Background on mobile, Grid on desktop) */}
          <div className="absolute inset-0 w-full h-full -z-10 lg:z-auto lg:relative lg:col-span-4 lg:col-start-9 group pointer-events-none lg:pointer-events-auto jarvis-section" data-jarvis-explain="This is a portrait of Ahmed Raza.">
            <div className="hero-parallax w-full h-full"><div className="hero-tilt w-full h-full will-change-transform">
            <div className="hero-image-container animate-item relative w-full h-full lg:aspect-[3/4] overflow-hidden lg:rounded-sm bg-transparent lg:bg-[var(--color-border-subtle)]">
              <img
                src="/assets/personal/ahmedRazaPhoto.jpg"
                alt="Ahmed Raza, Full Stack Developer in Karachi, Pakistan"
                className="hero-image animate-item w-full h-full object-cover object-[center_top] grayscale opacity-15 lg:opacity-100 group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700 ease-out"
              />
            </div>
            </div></div>
            {/* Subtle decorative element */}
            <div className="hero-meta animate-item absolute -bottom-6 -right-6 w-24 h-24 border border-[var(--color-border-subtle)] rounded-full hidden lg:block -z-10"></div>
          </div>

        </Grid>
      </Container>
    </section>

    {/* Kinetic band: follows scroll speed and direction */}
    <div className="border-y border-[var(--color-border-subtle)] py-5 md:py-7 mb-16 md:mb-24" aria-hidden="true">
      <Marquee
        items={['Full Stack Developer', 'React', 'Node.js', 'PostgreSQL', 'AI Agents', 'Product Thinking', 'Karachi, PK']}
        duration={38}
        itemClassName="font-display text-[clamp(2rem,5vw,4.5rem)] leading-none tracking-tight text-[var(--color-text-primary)]"
      />
    </div>
    </>
  );
};
