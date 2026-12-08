import { useLayoutEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useLenis } from 'lenis/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { X } from 'lucide-react';
import { TransitionLink } from '../components/ui/TransitionLink';
import { Footer } from '../components/layout/Footer';
import { SEO } from '../components/common/SEO';
import { SplitText, ScrubText } from '../components/motion/SplitText';
import { ReelPlayer, ReelCard } from '../components/client/ReelsSection';
import { Opening, Shot } from '../components/casestudy/Opening';
import { Laptop } from '../components/casestudy/Laptop';
import { apps } from '../components/os/apps';
import { usePersona } from '../context/PersonaContext';

gsap.registerPlugin(ScrollTrigger);

const wrap = 'max-w-[1400px] mx-auto px-5 md:px-10';
const solid = 'inline-flex items-center min-h-11 px-5 rounded-full text-sm font-semibold bg-[var(--color-text-primary)] text-[var(--color-canvas)] hover:bg-[var(--color-accent)] hover:text-white transition-colors';
const ghost = 'inline-flex items-center min-h-11 px-5 rounded-full text-sm font-semibold text-[var(--color-text-primary)] border border-[var(--color-border-strong)] hover:border-[var(--color-text-primary)] transition-colors';

/** Counts up the numeric part of a metric ("393", "20+", "4–7") when it scrolls in. */
const Metric = ({ value, label }) => {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const m = String(value).match(/^(\d+)(.*)$/);
    if (!m || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = ref.current;
    const obj = { n: 0 };
    el.textContent = `0${m[2]}`;
    const tween = gsap.to(obj, {
      n: Number(m[1]),
      duration: 1.6,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      onUpdate: () => (el.textContent = `${Math.round(obj.n)}${m[2]}`),
    });
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [value]);
  return (
    <div className="flex flex-col-reverse justify-end">
      <dt className="mt-2 text-sm md:text-base text-[var(--color-text-secondary)]">{label}</dt>
      <dd ref={ref} className="font-display text-[clamp(2.75rem,6vw,5rem)] leading-none tabular-nums text-[var(--color-text-primary)]">{value}</dd>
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
        className={solid}
        onClick={() => {
          setOn(true);
          lenis?.stop();
          dialog.current.showModal();
        }}
      >
        Run it here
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

// "Challenge: … Solution: …" is two parts of the story
const storyOf = (cs) => {
  const [hard, fix] = (cs.challenges || '').split(/\n+\s*Solution:\s*/);
  const upper = (t) => t && t[0].toUpperCase() + t.slice(1);
  return [
    ['The problem', cs.problem],
    ['How I went at it', cs.approach],
    ['What I built', cs.solution !== cs.intro && cs.solution],
    ['The hard part', upper(hard.replace(/^Challenge:\s*/, ''))],
    ['How I got past it', upper(fix)],
    ['Where it ended up', cs.outcome],
  ].filter(([, text]) => text);
};

const CaseStudy = ({ project, next }) => {
  const { region } = usePersona();
  const [reelOpen, setReelOpen] = useState(null);
  const cs = project.caseStudy || {};
  const { videos, shots } = project;
  const story = storyOf(cs);
  const runs = project.tabs[0] === 'Live';
  const demo = project.demo?.type === 'linkedin' && project.demo.url;
  const links = [
    project.liveUrl && [project.liveUrl, 'Open the site'],
    demo && [demo, 'Watch the demo'],
    project.githubUrl && [project.githubUrl, 'GitHub'],
  ].filter(Boolean);

  return (
    <div className="bg-[var(--color-canvas)] -mt-24 md:-mt-32">
      <SEO title={project.title} description={project.description || `Case study for ${project.title}`} image={project.thumbnail} />

      <div className="jarvis-section" data-jarvis-explain={`This is ${project.title}, a ${project.category} project from ${project.year}. ${project.description || ''}`}>
        <Opening title={project.title} shots={shots}>
          <div className={`${wrap} grid lg:grid-cols-12 gap-x-10 gap-y-4 items-end`}>
            <div className="lg:col-span-7">
              <TransitionLink to="/work" className="inline-block py-2 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]">← All work</TransitionLink>
              <SplitText as="h1" trigger="mount" delay={0.4} text={project.title} className="font-display text-[clamp(2.75rem,7vw,6.5rem)] leading-[0.95] tracking-tight text-[var(--color-text-primary)]" />
            </div>
            <div className="lg:col-span-5">
              <p className="max-w-[56ch] text-[15px] md:text-lg leading-relaxed text-[var(--color-text-secondary)]">{project.description}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {runs && <Run app={project} />}
                {links.map(([href, label], i) => (
                  <a key={href} href={href} target="_blank" rel="noopener noreferrer" className={!runs && i === 0 ? solid : ghost}>{label} ↗</a>
                ))}
                {videos.length > 0 && <button type="button" onClick={() => setReelOpen(0)} className={runs || links.length ? ghost : solid}>Watch the reel</button>}
              </div>
            </div>
          </div>
        </Opening>
      </div>

      <section className={`${wrap} pt-20 md:pt-32`}>
        {cs.intro && cs.intro !== project.description && (
          <ScrubText text={cs.intro} className="mb-16 md:mb-24 max-w-5xl font-display text-[clamp(1.75rem,3.6vw,3.25rem)] leading-[1.2] text-[var(--color-text-primary)]" />
        )}
        {project.metrics?.length > 0 && (
          <dl className="mb-16 md:mb-24 grid grid-cols-2 lg:flex lg:flex-wrap gap-x-16 gap-y-10">
            {project.metrics.map((m) => <Metric key={m.label} {...m} />)}
          </dl>
        )}
        <dl className="grid md:grid-cols-[auto_auto_1fr] gap-x-16 gap-y-6 pb-20 md:pb-28 text-[var(--color-text-primary)]">
          <div>
            <dt className="text-sm text-[var(--color-text-secondary)]">My role</dt>
            <dd className="mt-1.5 text-lg">{cs.role || 'Full Stack Developer'}</dd>
          </div>
          <div>
            <dt className="text-sm text-[var(--color-text-secondary)]">Year</dt>
            <dd className="mt-1.5 text-lg">{project.year}</dd>
          </div>
          <div>
            <dt className="text-sm text-[var(--color-text-secondary)]">Built with</dt>
            <dd className="mt-1.5 text-lg">{(project.technologies || []).join(', ')}</dd>
          </div>
        </dl>
      </section>

      {story.length > 0 && (
        <section className={`${wrap} pb-20 md:pb-32`} aria-label="The story">
          {story.map(([heading, text]) => (
            <div key={heading} className="grid lg:grid-cols-12 gap-x-10 gap-y-4 py-10 md:py-16 border-t border-[var(--color-border-strong)] jarvis-section" data-jarvis-explain={`${heading}: ${text}`}>
              <h2 className="lg:col-span-5 lg:sticky lg:top-28 self-start font-display text-3xl md:text-5xl tracking-tight text-[var(--color-text-primary)]">{heading}</h2>
              <p className="lg:col-span-7 max-w-[60ch] text-lg md:text-[1.375rem] leading-relaxed text-[var(--color-text-primary)]">{text}</p>
            </div>
          ))}
        </section>
      )}

      {cs.features?.length > 0 && (
        <section className={`${wrap} pb-20 md:pb-32`}>
          <div className="pt-10 md:pt-16 border-t border-[var(--color-border-strong)] text-[var(--color-text-primary)] grid lg:grid-cols-12 gap-x-10 gap-y-12">
            <h2 className="lg:col-span-5 lg:sticky lg:top-28 self-start font-display text-3xl md:text-5xl tracking-tight">What it does</h2>
            <dl className="lg:col-span-7 grid sm:grid-cols-2 gap-x-12 gap-y-12">
              {cs.features.map((f) => (
                <div key={f.name} className="jarvis-section" data-jarvis-explain={`${f.name}. ${f.description}`}>
                  <dt className="font-display text-2xl md:text-[1.75rem] leading-tight">{f.name}</dt>
                  <dd className="mt-3 max-w-[46ch] leading-relaxed text-[var(--color-text-secondary)]">{f.description}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      {videos.length > 0 && (
        <section className={`${wrap} pb-20 md:pb-32`}>
          <div className="pt-10 md:pt-16 border-t border-[var(--color-border-strong)]">
            <h2 className="text-[var(--color-text-primary)] font-display text-[clamp(2.5rem,5vw,4.5rem)] leading-none mb-12">Watch it get built.</h2>
            <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-5" role="list">
              {videos.map((r, i) => (
                <li key={r.slug}><ReelCard reel={r} onOpen={() => setReelOpen(i)} /></li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* The next project, with its laptop waiting to be opened */}
      <TransitionLink to={`/work/${next.slug}`} className="group relative block h-[80svh] min-h-[480px] max-h-[820px] overflow-hidden border-t border-[var(--color-border-strong)] text-[var(--color-text-primary)] [perspective:2000px] [perspective-origin:50%_35%]">
        <div className={`relative z-10 pt-12 md:pt-16 ${wrap}`}>
          <p className="text-base text-[var(--color-text-secondary)]">Next project</p>
          <p className="mt-2 font-display text-[clamp(2.6rem,7vw,6rem)] leading-[0.95] tracking-tight group-hover:text-[var(--color-accent)] transition-colors">{next.title}</p>
        </div>
        <div className="absolute bottom-[10%] left-1/2 -ml-[min(43vw,340px)] w-[min(86vw,680px)] [transform-style:preserve-3d] [--lid:52] group-hover:[--lid:24] group-focus-visible:[--lid:24]">
          <Laptop lidClass="transition-transform duration-500 ease-out motion-reduce:transition-none"><Shot src={next.shots[0]} alt="" /></Laptop>
        </div>
      </TransitionLink>

      <Footer />

      {reelOpen !== null && (
        <ReelPlayer
          reel={videos[reelOpen]}
          prevReel={videos.length > 1 ? videos[(reelOpen - 1 + videos.length) % videos.length] : null}
          nextReel={videos.length > 1 ? videos[(reelOpen + 1) % videos.length] : null}
          startLang={region && region !== 'PK' ? 'en' : 'ur'}
          onClose={() => setReelOpen(null)}
          onStep={(dir) => setReelOpen((i) => (i + dir + videos.length) % videos.length)}
        />
      )}
    </div>
  );
};

export const ProjectDetail = () => {
  const { slug } = useParams();
  const index = apps.findIndex((p) => p.slug === slug);
  if (index === -1)
    return (
      <div className="min-h-[70vh] flex flex-col justify-center items-center text-center px-6">
        <h1 className="font-display text-5xl md:text-7xl mb-8">Project not found</h1>
        <TransitionLink to="/work" className="underline underline-offset-4 hover:text-[var(--color-accent)]">All work</TransitionLink>
      </div>
    );
  return <CaseStudy key={slug} project={apps[index]} next={apps[(index + 1) % apps.length]} />;
};
