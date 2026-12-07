import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TransitionLink } from '../components/ui/TransitionLink';
import { projects } from '../data/projects';
import { reels } from '../data/reels';
import { Footer } from '../components/layout/Footer';
import { DemoMedia } from '../components/projects/DemoMedia';
import { SEO } from '../components/common/SEO';
import { SplitText, ScrubText } from '../components/motion/SplitText';
import { ReelPlayer } from '../components/client/ReelsSection';
import { usePersona } from '../context/PersonaContext';

gsap.registerPlugin(ScrollTrigger);

const wrap = 'max-w-[1400px] mx-auto px-5 md:px-10';
const isLogo = (src = '') => /logo|\.svg$/i.test(src);

const Label = ({ children, className = '' }) => (
  <div className={`text-meta text-[var(--color-text-secondary)] flex items-center gap-3 ${className}`}>
    <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] inline-block" />
    {children}
  </div>
);

/** Counts up the numeric part of a metric ("393", "20+", "4–7") when it scrolls in. */
const Metric = ({ value, label }) => {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const m = String(value).match(/^(\d+)(.*)$/);
    if (!m || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = ref.current;
    const end = Number(m[1]);
    const obj = { n: 0 };
    el.textContent = `0${m[2]}`;
    const tween = gsap.to(obj, {
      n: end,
      duration: 1.6,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      onUpdate: () => (el.textContent = `${Math.round(obj.n)}${m[2]}`),
    });
    return () => tween.kill();
  }, [value]);
  return (
    <div className="cs-metric border-t border-[var(--color-border-strong)] pt-5">
      <div ref={ref} className="font-display text-[clamp(2.75rem,6vw,5rem)] leading-none tabular-nums text-[var(--color-text-primary)]">
        {value}
      </div>
      <div className="mt-3 font-body text-sm md:text-base text-[var(--color-text-secondary)]">{label}</div>
    </div>
  );
};

/** Browser-window frame around a screenshot. */
const Frame = ({ src, alt, className = '' }) => (
  <div className={`rounded-xl overflow-hidden bg-[var(--color-elevated)] border border-[var(--color-border-subtle)] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.35)] ${className}`}>
    <div className="h-7 flex items-center gap-1.5 px-3 border-b border-[var(--color-border-subtle)] bg-[var(--color-canvas)]">
      <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F57]" />
      <span className="w-2.5 h-2.5 rounded-full bg-[#FEBC2E]" />
      <span className="w-2.5 h-2.5 rounded-full bg-[#28C840]" />
    </div>
    <img src={src} alt={alt} loading="lazy" className="block w-full h-auto" />
  </div>
);

export const ProjectDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const pageRef = useRef(null);
  const galleryRef = useRef(null);
  const trackRef = useRef(null);
  const { region } = usePersona();
  const [reelOpen, setReelOpen] = useState(null);

  const index = useMemo(() => projects.findIndex((p) => p.slug === slug), [slug]);
  const project = index !== -1 ? projects[index] : null;
  const next = index !== -1 ? projects[(index + 1) % projects.length] : null;
  const projectReels = useMemo(() => reels.filter((r) => r.project === slug), [slug]);

  const shots = project?.uiScreenshots?.filter(Boolean) || [];
  const cover = shots[0] || project?.thumbnail;
  const coverIsLogo = !shots[0] && isLogo(project?.thumbnail);
  const nextCover = next?.uiScreenshots?.[0] || next?.thumbnail;

  useLayoutEffect(() => {
    if (!project || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      // Cover: image eases in, then drifts and zooms as the page scrolls away.
      gsap.fromTo('.cs-cover-img', { scale: 1.25 }, { scale: 1.05, duration: 2, ease: 'expo.out', delay: 0.4 });
      gsap.to('.cs-cover-img-wrap', {
        scale: 1.15, yPercent: 12, ease: 'none',
        scrollTrigger: { trigger: '.cs-cover', start: 'top top', end: 'bottom top', scrub: true },
      });
      gsap.to('.cs-cover-copy', {
        yPercent: -30, opacity: 0, ease: 'none',
        scrollTrigger: { trigger: '.cs-cover', start: 'top top', end: '70% top', scrub: true },
      });
      gsap.from('.cs-cover-fade', { y: 24, opacity: 0, duration: 1, stagger: 0.1, ease: 'power3.out', delay: 1 });

      gsap.utils.toArray('.cs-reveal').forEach((el) =>
        gsap.from(el, { y: 40, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%' } })
      );
      gsap.from('.cs-metric', { y: 30, opacity: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.cs-metrics', start: 'top 85%' } });
      gsap.from('.cs-feature', { y: 30, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: '.cs-features', start: 'top 80%' } });

      // Gallery: pinned horizontal scroll on desktop.
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        const track = trackRef.current;
        if (!track) return;
        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth + 80);
        if (distance() < 50) return;
        gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: galleryRef.current,
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });
      });

      // Next project: image zooms out as it arrives.
      gsap.fromTo('.cs-next-img', { scale: 1.3 }, {
        scale: 1, ease: 'none',
        scrollTrigger: { trigger: '.cs-next', start: 'top bottom', end: 'bottom bottom', scrub: true },
      });
    }, pageRef);
    // Images change the page height after load.
    const id = setTimeout(() => ScrollTrigger.refresh(), 800);
    return () => {
      clearTimeout(id);
      ctx.revert();
    };
  }, [project]);

  if (!project) {
    return (
      <div className="min-h-screen bg-[var(--color-canvas)] flex flex-col justify-center items-center text-center px-6">
        <h1 className="font-display text-5xl md:text-7xl mb-8">Project not found</h1>
        <button onClick={() => navigate('/work')} className="font-meta text-xs tracking-widest hover:text-[var(--color-accent)]">
          ← BACK TO WORK
        </button>
      </div>
    );
  }

  const cs = project.caseStudy || {};
  const links = [
    project.liveUrl && { href: project.liveUrl, label: 'Visit live site' },
    project.githubUrl && { href: project.githubUrl, label: 'Source code' },
    project.linkedinUrl && { href: project.linkedinUrl, label: 'LinkedIn post' },
  ].filter(Boolean);
  const startLang = region && region !== 'PK' ? 'en' : 'ur';
  const stepReel = (dir) => setReelOpen((i) => (i + dir + projectReels.length) % projectReels.length);

  return (
    <div ref={pageRef} className="bg-[var(--color-canvas)] -mt-24 md:-mt-32">
      <SEO title={project.title} description={project.description || `Case study for ${project.title}`} image={project.thumbnail} />

      {/* 1. Full-bleed cover */}
      <section
        className="cs-cover relative h-[100svh] min-h-[560px] overflow-hidden bg-[#0b0b0d] jarvis-section"
        data-jarvis-explain={`This is ${project.title}, a ${project.category} project from ${project.year}. ${project.description || ''}`}
      >
        <div className="cs-cover-img-wrap absolute inset-0">
          <img
            src={cover}
            alt=""
            className={`cs-cover-img w-full h-full ${coverIsLogo ? 'object-contain p-[18%] opacity-60' : 'object-cover object-top'}`}
          />
        </div>
        <div className="absolute inset-0 bg-black/45" />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-black/40" />
        <div className={`cs-cover-copy relative h-full ${wrap} flex flex-col justify-end pb-14 md:pb-20 text-white`}>
          <button
            onClick={() => navigate('/work')}
            className="cs-cover-fade absolute top-28 md:top-36 left-5 md:left-10 font-meta text-xs tracking-widest text-white/60 hover:text-white"
          >
            ← ALL WORK
          </button>
          <div className="cs-cover-fade font-meta text-xs tracking-widest text-white/60 mb-5">
            {project.category} · {project.year}
          </div>
          <SplitText
            as="h1"
            trigger="mount"
            delay={0.55}
            text={project.title}
            className="font-display text-[clamp(3.5rem,10vw,9.5rem)] leading-[0.9] mb-6 md:mb-8"
          />
          <p className="cs-cover-fade font-body text-lg md:text-2xl text-white/75 max-w-3xl leading-relaxed mb-8">{project.description}</p>
          <div className="cs-cover-fade flex flex-wrap gap-3">
            {links.map((l, i) => (
              <a
                key={l.href}
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`font-meta text-xs tracking-widest rounded-full px-5 py-3 transition-colors ${i === 0 ? 'bg-white text-black hover:bg-[var(--color-accent)] hover:text-white' : 'border border-white/30 text-white hover:border-white'}`}
              >
                {l.label.toUpperCase()} ↗
              </a>
            ))}
            {projectReels.length > 0 && (
              <button
                type="button"
                onClick={() => setReelOpen(0)}
                className="font-meta text-xs tracking-widest rounded-full px-5 py-3 border border-white/30 text-white hover:border-white"
              >
                ▶ WATCH THE REEL
              </button>
            )}
          </div>
        </div>
        <div aria-hidden="true" className="absolute bottom-6 right-5 md:right-10 font-meta text-[10px] tracking-[0.3em] text-white/40">SCROLL ↓</div>
      </section>

      {/* 2. Metrics */}
      {project.metrics?.length > 0 && (
        <section className={`cs-metrics ${wrap} pt-20 md:pt-28`}>
          <div className={`grid grid-cols-2 gap-x-6 gap-y-10 ${project.metrics.length > 3 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
            {project.metrics.map((m) => (
              <Metric key={m.label} {...m} />
            ))}
          </div>
        </section>
      )}

      {/* 3. Intro, brightening with the scroll */}
      {cs.intro && (
        <section className={`${wrap} py-24 md:py-36`}>
          <Label className="mb-8">OVERVIEW</Label>
          <ScrubText
            text={cs.intro}
            className="font-display text-[clamp(1.75rem,3.6vw,3.25rem)] leading-[1.2] text-[var(--color-text-primary)] max-w-5xl"
          />
        </section>
      )}

      {/* 4. Problem → Solution */}
      {(cs.problem || cs.solution) && (
        <section className={`${wrap} pb-24 md:pb-36`}>
          <div className="grid lg:grid-cols-2 gap-px bg-[var(--color-border-subtle)] border-y border-[var(--color-border-subtle)]">
          {cs.problem && (
            <div className="cs-reveal bg-[var(--color-canvas)] py-12 lg:pr-12 jarvis-section" data-jarvis-explain={`The Problem: ${cs.problem}`}>
              <Label className="mb-6">THE PROBLEM</Label>
              <p className="font-display text-2xl md:text-3xl leading-snug text-[var(--color-text-primary)]">{cs.problem}</p>
            </div>
          )}
          {cs.solution && (
            <div className="cs-reveal bg-[var(--color-canvas)] py-12 lg:pl-12 jarvis-section" data-jarvis-explain={`The Solution: ${cs.solution}`}>
              <Label className="mb-6">WHAT I BUILT</Label>
              <p className="font-body text-lg md:text-xl leading-relaxed text-[var(--color-text-secondary)]">{cs.solution}</p>
            </div>
          )}
          </div>
        </section>
      )}

      {/* 5. Screens: pinned horizontal gallery (desktop), swipe (mobile) */}
      {shots.length > 0 && (
        <section ref={galleryRef} className="relative overflow-hidden py-16 lg:py-0 lg:h-screen lg:flex lg:flex-col lg:justify-center bg-[var(--color-elevated)] border-y border-[var(--color-border-subtle)]">
          <div className={`${wrap} w-full mb-10`}>
            <Label>THE SCREENS · {shots.length}</Label>
          </div>
          <div className="overflow-x-auto lg:overflow-visible [scrollbar-width:none]" data-lenis-prevent-wheel>
            <div ref={trackRef} className="flex gap-6 md:gap-10 px-5 md:px-10 w-max will-change-transform">
              {shots.map((src, i) => (
                <Frame key={src} src={src} alt={`${project.title} screen ${i + 1}`} className="w-[82vw] md:w-[60vw] lg:w-[min(58vw,960px)] shrink-0" />
              ))}
            </div>
          </div>
        </section>
      )}

      {project.demo?.url && (
        <section className={`${wrap} pt-24`}>
          <DemoMedia demo={project.demo} />
        </section>
      )}

      {/* 6. Approach + features */}
      {(cs.approach || cs.features?.length > 0) && (
        <section className={`${wrap} py-24 md:py-36`}>
          {cs.approach && (
            <div className="cs-reveal grid lg:grid-cols-12 gap-8 mb-16 md:mb-24 jarvis-section" data-jarvis-explain={`The Approach: ${cs.approach}`}>
              <Label className="lg:col-span-3 pt-2">THE APPROACH</Label>
              <p className="lg:col-span-9 font-body text-xl md:text-2xl leading-relaxed text-[var(--color-text-primary)]">{cs.approach}</p>
            </div>
          )}
          {cs.features?.length > 0 && (
            <ol className="cs-features grid md:grid-cols-2 lg:grid-cols-3 gap-px bg-[var(--color-border-subtle)] border border-[var(--color-border-subtle)] rounded-2xl overflow-hidden">
              {cs.features.map((f, i) => (
                <li
                  key={f.name}
                  className="cs-feature group bg-[var(--color-canvas)] p-7 md:p-9 hover:bg-[var(--color-elevated)] transition-colors duration-500 jarvis-section"
                  data-jarvis-explain={`Feature ${i + 1}: ${f.name}. ${f.description}`}
                >
                  <div className="font-meta text-xs text-[var(--color-accent)] mb-8">{String(i + 1).padStart(2, '0')}</div>
                  <h3 className="font-display text-2xl md:text-[1.75rem] leading-tight text-[var(--color-text-primary)] mb-3 transition-transform duration-500 group-hover:translate-x-1">{f.name}</h3>
                  <p className="font-body text-base text-[var(--color-text-secondary)] leading-relaxed">{f.description}</p>
                </li>
              ))}
            </ol>
          )}
        </section>
      )}

      {/* 7. Reels from this build */}
      {projectReels.length > 0 && (
        <section className="py-20 md:py-28 bg-[#0b0b0d] text-white">
          <div className={wrap}>
            <div className="text-meta text-white/50 flex items-center gap-3 mb-5">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] inline-block" />
              BEHIND THE BUILD
            </div>
            <h2 className="font-display text-[clamp(2.5rem,5vw,4.5rem)] leading-none mb-12">Watch it get built.</h2>
            <ul className="flex gap-4 md:gap-5 overflow-x-auto pb-2 [scrollbar-width:none]" data-lenis-prevent-wheel>
              {projectReels.map((r, i) => (
                <li key={r.slug} className="shrink-0 w-[58vw] sm:w-[240px]">
                  <button type="button" onClick={() => setReelOpen(i)} className="group block w-full text-left" aria-label={`Play: ${r.title}`}>
                    <div className="relative aspect-[9/16] rounded-xl overflow-hidden bg-white/5">
                      <img src={`/assets/reels/${r.slug}.jpg`} alt="" loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.05]" />
                      <span className="absolute inset-0 m-auto w-12 h-12 rounded-full bg-white/90 text-black grid place-items-center opacity-0 group-hover:opacity-100 transition-opacity">▶</span>
                    </div>
                    <div className="mt-3 font-meta text-[10px] tracking-widest text-white/45">{r.series.toUpperCase()}</div>
                    <div className="font-body text-sm text-white/85">{r.title}</div>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* 8. Stack, role, challenges */}
      <section
        className={`${wrap} py-24 md:py-32 grid lg:grid-cols-12 gap-12 jarvis-section`}
        data-jarvis-explain={`Built with ${project.technologies?.join(', ') || 'various tools'}. Ahmed's role: ${cs.role || 'Full Stack Developer'}.`}
      >
        <div className="cs-reveal lg:col-span-4">
          <Label className="mb-6">BUILT WITH</Label>
          <ul className="flex flex-wrap gap-2">
            {(project.technologies || []).map((t) => (
              <li key={t} className="font-body text-sm px-3.5 py-1.5 rounded-full border border-[var(--color-border-subtle)] text-[var(--color-text-primary)]">{t}</li>
            ))}
          </ul>
          <Label className="mt-12 mb-4">MY ROLE</Label>
          <p className="font-body text-lg text-[var(--color-text-primary)]">{cs.role || 'Full Stack Developer'}</p>
        </div>
        {cs.challenges && (
          <div className="cs-reveal lg:col-span-7 lg:col-start-6">
            <Label className="mb-6">THE HARD PART</Label>
            <p className="font-body text-lg md:text-xl text-[var(--color-text-secondary)] leading-relaxed whitespace-pre-line">{cs.challenges}</p>
          </div>
        )}
      </section>

      {/* 9. Outcome */}
      {cs.outcome && (
        <section className={`${wrap} pb-24 md:pb-36`}>
          <div className="cs-reveal border-t border-[var(--color-border-strong)] pt-12 md:pt-16 jarvis-section" data-jarvis-explain={`The Outcome: ${cs.outcome}`}>
            <Label className="mb-8">OUTCOME</Label>
            <p className="font-display text-[clamp(1.75rem,4vw,3.5rem)] leading-[1.15] text-[var(--color-text-primary)] max-w-5xl">{cs.outcome}</p>
          </div>
        </section>
      )}

      {/* 10. Next project, full-bleed */}
      {next && (
        <TransitionLink
          to={`/work/${next.slug}`}
          className="cs-next group relative block h-[70vh] min-h-[420px] overflow-hidden bg-[#0b0b0d] text-white"
          data-cursor="NEXT PROJECT"
        >
          {nextCover && (
            <img
              src={nextCover}
              alt=""
              loading="lazy"
              className={`cs-next-img absolute inset-0 w-full h-full opacity-40 group-hover:opacity-60 transition-opacity duration-700 ${isLogo(nextCover) ? 'object-contain p-[15%]' : 'object-cover object-top'}`}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-black/20" />
          <div className={`relative h-full ${wrap} flex flex-col justify-end pb-14 md:pb-20`}>
            <div className="font-meta text-xs tracking-widest text-white/55 mb-4">NEXT PROJECT →</div>
            <div className="font-display text-[clamp(3rem,9vw,8rem)] leading-[0.9] transition-transform duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:translate-x-4">
              {next.title}
            </div>
            <div className="font-body text-base md:text-lg text-white/60 mt-4">{next.category}</div>
          </div>
        </TransitionLink>
      )}

      <Footer />

      {reelOpen !== null && projectReels[reelOpen] && (
        <ReelPlayer
          key={projectReels[reelOpen].slug}
          reel={projectReels[reelOpen]}
          startLang={startLang}
          onClose={() => setReelOpen(null)}
          onStep={stepReel}
        />
      )}
    </div>
  );
};
