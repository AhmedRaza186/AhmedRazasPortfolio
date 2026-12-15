import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLenis } from 'lenis/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { X } from 'lucide-react';
import { TransitionLink } from '../components/ui/TransitionLink';
import { apps as projects } from '../components/os/apps';
import { Opening } from '../components/casestudy/Opening';
import { Footer } from '../components/layout/Footer';
import { DemoMedia } from '../components/projects/DemoMedia';
import { DemoVideo } from '../components/projects/DemoVideo';
import { ProjectReaction } from '../components/feedback/ProjectReaction';
import { demoFor } from '../data/demos';
import { SEO } from '../components/common/SEO';
import { SplitText, ScrubText } from '../components/motion/SplitText';
import { ReelPlayer, ReelCard } from '../components/client/ReelsSection';
import { usePersona } from '../context/PersonaContext';
import { projectSeo } from '../data/seo';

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

// The real site, running over the page
const Run = ({ app }) => {
  const lenis = useLenis();
  const dialog = useRef(null);
  const [on, setOn] = useState(false);
  return (
    <>
      <button
        type="button"
        className="font-meta text-xs tracking-widest rounded-full px-5 py-3 bg-[var(--color-text-primary)] text-[var(--color-canvas)] hover:bg-[var(--color-accent)] hover:text-white transition-colors"
        onClick={() => {
          setOn(true);
          lenis?.stop();
          dialog.current.showModal();
        }}
      >
        RUN IT HERE
      </button>
      <dialog
        ref={dialog}
        aria-label={`${app.title}, running live`}
        data-lenis-prevent
        onClose={() => {
          setOn(false);
          lenis?.start();
        }}
        className="m-auto p-0 w-full max-w-none h-[100dvh] max-h-none md:w-[94vw] md:h-[92dvh] md:rounded-xl overflow-hidden bg-[#14161f] text-white backdrop:bg-black/75"
      >
        <div className="h-full flex flex-col">
          <header className="flex items-center h-12 pl-4 pr-1 gap-2 shrink-0 bg-[#262a3a]">
            <p className="mr-auto text-sm font-semibold truncate">{app.title}</p>
            <a href={app.liveUrl} target="_blank" rel="noopener noreferrer" className="px-3 py-3 text-xs whitespace-nowrap hover:underline">Open in a new tab ↗</a>
            <button type="button" aria-label="Close" onClick={() => dialog.current.close()} className="grid place-items-center w-11 h-11 rounded-md hover:bg-white/15"><X size={18} /></button>
          </header>
          {on && (
            <iframe src={app.liveUrl} title={app.title} sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals" className="flex-1 w-full border-0 bg-white" />
          )}
        </div>
      </dialog>
    </>
  );
};

export const ProjectDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const pageRef = useRef(null);
  const { region } = usePersona();
  const [reelOpen, setReelOpen] = useState(null);

  const index = useMemo(() => projects.findIndex((p) => p.slug === slug), [slug]);
  const project = index !== -1 ? projects[index] : null;
  const next = index !== -1 ? projects[(index + 1) % projects.length] : null;

  const shots = project?.uiScreenshots?.filter(Boolean) || [];
  const walkthrough = demoFor(slug);
  const cover = shots[0] || project?.thumbnail;
  const coverIsLogo = !shots[0] && isLogo(project?.thumbnail);
  const nextCover = next?.uiScreenshots?.[0] || next?.thumbnail;

  useLayoutEffect(() => {
    if (!project || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      // Cover: the image eases in; the words lift away with the scroll.
      gsap.fromTo('.cs-cover-zoom', { scale: 1.2 }, { scale: 1.04, duration: 2, ease: 'expo.out', delay: 0.4 });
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
        <button onClick={() => navigate('/work')} className="font-meta text-xs tracking-widest hover:text-[var(--color-accent-text)]">
          ← BACK TO WORK
        </button>
      </div>
    );
  }

  const cs = project.caseStudy || {};
  const solution = cs.solution !== cs.intro && cs.solution;
  const hard = cs.challenges?.split(/\n+/).map((t) => t.replace(/^(?:Challenge|Solution):\s*(.)/, (_, c) => c.toUpperCase()));
  const runs = project.tabs[0] === 'Live';
  const { videos: projectReels } = project;
  const links = [
    project.liveUrl && { href: project.liveUrl, label: 'Visit live site' },
    project.githubUrl && { href: project.githubUrl, label: 'Source code' },
    project.linkedinUrl && { href: project.linkedinUrl, label: 'LinkedIn post' },
  ].filter(Boolean);
  const startLang = region && region !== 'PK' ? 'en' : 'ur';
  const stepReel = (dir) => setReelOpen((i) => (i + dir + projectReels.length) % projectReels.length);

  return (
    <div ref={pageRef} className="bg-[var(--color-canvas)] -mt-24 md:-mt-32">
      <SEO {...projectSeo(project)} image={/\.(jpe?g|png)$/i.test(project.thumbnail || '') ? project.thumbnail : undefined} />

      {/* 1. Cover, over a soft full-bleed view of the project */}
      <section
        className="cs-cover relative h-[100svh] min-h-[640px] overflow-hidden bg-[var(--color-canvas)] jarvis-section"
        data-jarvis-explain={`This is ${project.title}, a ${project.category} project from ${project.year}. ${project.description || ''}`}
      >
        <div className="absolute inset-0 overflow-hidden [mask-image:linear-gradient(#000_75%,transparent)]">
          <img
            src={cover}
            alt=""
            className={`cs-cover-zoom w-full h-full blur-[5px] ${coverIsLogo ? 'object-contain p-[18%]' : 'object-cover object-top'}`}
          />
        </div>
        <div className="absolute inset-0 bg-[color-mix(in_srgb,var(--color-canvas)_82%,transparent)]" />
        <div className={`cs-cover-copy relative h-full ${wrap} flex flex-col justify-end pb-60 md:pb-40 text-[var(--color-text-primary)]`}>
          <button
            onClick={() => navigate('/work')}
            className="cs-cover-fade self-start mb-4 font-meta text-xs tracking-widest text-[var(--color-text-primary)] hover:text-[var(--color-text-primary)]"
          >
            ← ALL WORK
          </button>
          <div className="cs-cover-fade font-meta text-xs tracking-widest text-[var(--color-text-primary)] mb-5">
            {project.category} · {project.year}
          </div>
          <SplitText
            as="h1"
            trigger="mount"
            delay={0.55}
            text={project.title}
            className="font-display text-[clamp(3rem,min(9vw,15svh),9rem)] leading-[0.95] mb-5 md:mb-7 md:max-w-[80%]"
          />
          <p className="cs-cover-fade font-body text-lg md:text-xl text-[var(--color-text-primary)] max-w-3xl leading-relaxed mb-8">{project.description}</p>
          <div className="cs-cover-fade flex flex-wrap gap-3">
            {runs && <Run app={project} />}
            {links.map((l, i) => (
              <a
                key={l.href}
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`font-meta text-xs tracking-widest rounded-full px-5 py-3 transition-colors ${i === 0 && !runs ? 'bg-[var(--color-text-primary)] text-[var(--color-canvas)] hover:bg-[var(--color-accent)] hover:text-white' : 'border border-[var(--color-border-strong)] hover:border-[var(--color-text-primary)]'}`}
              >
                {l.label.toUpperCase()} ↗
              </a>
            ))}
            {projectReels.length > 0 && (
              <button
                type="button"
                onClick={() => setReelOpen(0)}
                className="font-meta text-xs tracking-widest rounded-full px-5 py-3 border border-[var(--color-border-strong)] hover:border-[var(--color-text-primary)]"
              >
                ▶ WATCH THE REEL
              </button>
            )}
          </div>
        </div>
        <div aria-hidden="true" className="absolute bottom-6 right-5 md:right-10 font-meta text-[10px] tracking-[0.3em] text-[var(--color-text-primary)]">SCROLL ↓</div>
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
      {cs.intro && cs.intro !== project.description && (
        <section className={`${wrap} py-24 md:py-36`}>
          <Label className="mb-8">OVERVIEW</Label>
          <ScrubText
            text={cs.intro}
            className="font-display text-[clamp(1.75rem,3.6vw,3.25rem)] leading-[1.2] text-[var(--color-text-primary)] max-w-5xl"
          />
        </section>
      )}

      {walkthrough && (
        <section className={`${wrap} pt-16 pb-24 md:pb-36`}>
          <Label className="mb-8">{walkthrough.vtt ? 'WATCH THE WALKTHROUGH' : 'DEMO'}</Label>
          <DemoVideo key={slug} demo={walkthrough} title={project.title} className="block w-full aspect-video rounded-xl border border-[var(--color-border-subtle)] bg-[#F5F4EF]" />
        </section>
      )}

      {/* 4. Problem → Solution */}
      {(cs.problem || solution) && (
        <section className={`${wrap} pb-24 md:pb-36`}>
          <div className="grid lg:grid-cols-2 gap-px bg-[var(--color-border-subtle)] border-y border-[var(--color-border-subtle)]">
          {cs.problem && (
            <div className="cs-reveal bg-[var(--color-canvas)] py-12 lg:pr-12 jarvis-section" data-jarvis-explain={`The Problem: ${cs.problem}`}>
              <Label className="mb-6">THE PROBLEM</Label>
              <p className="font-display text-2xl md:text-3xl leading-snug text-[var(--color-text-primary)]">{cs.problem}</p>
            </div>
          )}
          {solution && (
            <div className="cs-reveal bg-[var(--color-canvas)] py-12 lg:pl-12 jarvis-section" data-jarvis-explain={`The Solution: ${solution}`}>
              <Label className="mb-6">WHAT I BUILT</Label>
              <p className="font-body text-lg md:text-xl leading-relaxed text-[var(--color-text-secondary)]">{solution}</p>
            </div>
          )}
          </div>
        </section>
      )}

      {/* 5. The laptop opens and goes through the screens */}
      {shots.length > 0 && (
        <Opening key={slug} title={project.title} shots={shots}>
          <div className={wrap}><Label>THE SCREENS · {shots.length}</Label></div>
        </Opening>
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
                  <div className="font-meta text-xs text-[var(--color-accent-text)] mb-8">{String(i + 1).padStart(2, '0')}</div>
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
            <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-5" role="list">
              {projectReels.map((r, i) => (
                <li key={r.slug}>
                  <ReelCard reel={r} dark onOpen={() => setReelOpen(i)} />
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
        {hard && (
          <div className="cs-reveal lg:col-span-7 lg:col-start-6">
            <Label className="mb-6">THE HARD PART</Label>
            <div className="space-y-5 font-body text-lg md:text-xl text-[var(--color-text-secondary)] leading-relaxed">
              {hard.map((t) => <p key={t}>{t}</p>)}
            </div>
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

      {/* 9b. One-tap reaction */}
      <section className={`${wrap} pb-24 md:pb-32`}>
        <ProjectReaction slug={slug} title={project.title} />
      </section>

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
          reel={projectReels[reelOpen]}
          prevReel={projectReels.length > 1 ? projectReels[(reelOpen - 1 + projectReels.length) % projectReels.length] : null}
          nextReel={projectReels.length > 1 ? projectReels[(reelOpen + 1) % projectReels.length] : null}
          startLang={startLang}
          onClose={() => setReelOpen(null)}
          onStep={stepReel}
        />
      )}
    </div>
  );
};
