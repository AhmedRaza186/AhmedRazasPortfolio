import { useEffect, useState } from 'react';
import { Container } from '../components/layout/Container';
import { Footer } from '../components/layout/Footer';
import { SEO } from '../components/common/SEO';
import { TransitionLink } from '../components/ui/TransitionLink';
import { Desktop } from '../components/os/Desktop';
import { Phone } from '../components/os/Phone';
import { FOLDERS, apps } from '../components/os/apps';
import { useSound } from '../context/SoundContext';

const wide = '(min-width: 1024px)';
const useWide = () => {
  const [is, setIs] = useState(() => window.matchMedia(wide).matches);
  useEffect(() => {
    const q = window.matchMedia(wide);
    const on = () => setIs(q.matches);
    q.addEventListener('change', on);
    return () => q.removeEventListener('change', on);
  }, []);
  return is;
};

// The laptop starting up, once per visit
const Boot = () => {
  const [on, setOn] = useState(() => {
    try {
      return !sessionStorage.getItem('os-booted') && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
      return false;
    }
  });
  if (!on) return null;
  return (
    <div
      className="absolute inset-0 z-[9999] grid place-content-center gap-6 bg-black text-white text-center animate-[os-off_0.4s_2.2s_ease_forwards]"
      aria-hidden="true"
      onAnimationEnd={(e) => {
        if (e.animationName !== 'os-off') return;
        try { sessionStorage.setItem('os-booted', '1'); } catch { /* private mode */ }
        setOn(false);
      }}
    >
      <p className="font-display text-4xl tracking-tight">AhmedOS</p>
      <span className="block w-44 h-1 rounded-full bg-white/20 overflow-hidden">
        <span className="block h-full bg-white origin-left animate-[os-load_2s_cubic-bezier(0.6,0,0.2,1)_forwards]" />
      </span>
    </div>
  );
};

// Everything on one page, for anyone in a hurry
const List = () => {
  const [filter, setFilter] = useState(null);
  const shown = filter ? FOLDERS.find((f) => f.id === filter).apps : apps;
  return (
    <section id="list" aria-labelledby="list-title" className="py-20 md:py-28 scroll-mt-20">
      <Container>
        <h2 id="list-title" className="font-display text-4xl md:text-5xl tracking-tight text-[var(--color-text-primary)]">Or just the list</h2>
        <div role="group" aria-label="Filter" className="mt-8 flex flex-wrap gap-2">
          {[{ id: null, title: 'All' }, ...FOLDERS].map((f) => (
            <button
              key={f.title}
              type="button"
              aria-pressed={f.id === filter}
              onClick={() => setFilter(f.id)}
              className={`min-h-11 px-4 rounded-full border text-sm transition-colors ${f.id === filter ? 'bg-[var(--color-text-primary)] text-[var(--color-canvas)] border-transparent' : 'border-[var(--color-border-strong)] text-[var(--color-text-primary)] hover:bg-[var(--color-elevated)]'}`}
            >
              {f.title}
            </button>
          ))}
        </div>
        <ul className="mt-8 border-t border-[var(--color-border-strong)]">
          {shown.map((a) => (
            <li key={a.id} className="border-b border-[var(--color-border-subtle)]">
              <TransitionLink to={`/work/${a.slug}`} className="jarvis-section group grid grid-cols-[1fr_auto] md:grid-cols-[1.1fr_2fr_auto] gap-x-6 items-baseline py-4" data-jarvis-explain={`Project: ${a.title}. ${a.description}`}>
                <span className="font-display text-xl md:text-2xl text-[var(--color-text-primary)] group-hover:text-[var(--color-accent)] transition-colors">{a.title}</span>
                <span className="max-md:order-last max-md:col-span-2 text-sm text-[var(--color-text-secondary)] line-clamp-1">{a.description}</span>
                <span className="text-sm tabular-nums text-[var(--color-text-secondary)]">{a.year}</span>
              </TransitionLink>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
};

export const Work = () => {
  const { playPing } = useSound();
  const laptop = useWide();

  return (
    <div className="relative bg-[var(--color-canvas)]">
      <SEO title="Selected Works" description="A showcase of my recent full stack web development projects." />
      <style>{`
        @keyframes os-open { from { opacity: 0; scale: 0.94; } }
        @keyframes os-off { to { opacity: 0; } }
        @keyframes os-load { from { scale: 0 1; } }
      `}</style>
      <div className="jarvis-section" data-jarvis-explain="This is Ahmed's laptop. Every project he has built is an app on it, and most of them run live in their windows.">
        {laptop ? (
          <div className="px-6 -mt-4">
            <div className="mx-auto max-w-[1500px]">
              <div className="p-3 pb-3.5 rounded-t-[26px] bg-[#0c0d11] ring-1 ring-white/15 shadow-2xl">
                <div className="relative h-[calc(100svh-190px)] min-h-[520px] rounded-[14px] overflow-hidden isolate">
                  <Desktop onSound={playPing} />
                  <Boot />
                </div>
              </div>
              <div className="relative -mx-3 h-4 rounded-b-[18px] bg-[linear-gradient(#b9bdc6,#7b808b)]">
                <span className="absolute left-1/2 -translate-x-1/2 top-0 w-40 h-2 rounded-b-lg bg-[#646975]" />
              </div>
            </div>
            <p className="mt-4 text-center text-sm"><a href="#list" className="underline underline-offset-4 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]">In a hurry? See the list</a></p>
          </div>
        ) : (
          <Phone onSound={playPing} />
        )}
      </div>
      <List />
      <Footer />
    </div>
  );
};
