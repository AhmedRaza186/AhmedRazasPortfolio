import { useEffect, useRef, useState } from 'react';
import { SoftImg } from '../ui/Loading';
import { ACTIVITY } from '../../data/devActivity';
import { demoFor } from '../../data/demos';
import { TransitionLink } from '../ui/TransitionLink';

/*
 * The public repos as an index. Each row carries a strip of the last 12 months,
 * one bar per week the repo got commits (from the same counts as the commit city).
 * Desktop: hovering or focusing a row plays its walkthrough in a sticky screen.
 * Phone: tapping a row opens the same screen inside the list.
 * props: repos [project], Kinetic (heading component)
 */

const MONO = 'font-mono';
const LINK = 'min-h-11 inline-flex items-center text-[var(--dv-ink)] underline decoration-[var(--dv-line-strong)] underline-offset-[5px] decoration-1 hover:decoration-[var(--dv-accent)] hover:text-[var(--dv-accent)] transition-colors';
const WEEKS = Math.ceil(ACTIVITY.days.length / 7);
const GROUPS = [
  ['all', 'All'],
  ['ai', 'AI'],
  ['full', 'Full stack'],
  ['front', 'Frontend'],
  ['api', 'APIs'],
  ['games', 'Games'],
];
const groupOf = (cat = '') => {
  if (/AI/.test(cat)) return 'ai';
  if (/Games/.test(cat)) return 'games';
  if (/API/.test(cat)) return 'api';
  if (/Full Stack/.test(cat)) return 'full';
  return 'front';
};

// weeks with commits and the last commit date, per repo name (case-insensitive)
const activityByRepo = () => {
  const out = {};
  Object.entries(ACTIVITY.log).forEach(([day, v]) => {
    v.repos.forEach((r) => {
      const k = r.toLowerCase();
      const a = (out[k] ||= { days: 0, weeks: new Array(WEEKS).fill(0), last: -1 });
      a.days += 1;
      a.weeks[Math.floor(Number(day) / 7)] += 1;
      a.last = Math.max(a.last, Number(day));
    });
  });
  return out;
};
const ACTS = activityByRepo();
const dateOf = (i) => {
  const d = new Date(`${ACTIVITY.start}T00:00:00`);
  d.setDate(d.getDate() + i);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
};

const Strip = ({ weeks, on }) => (
  <svg viewBox={`0 0 ${WEEKS * 3} 16`} preserveAspectRatio="none" className="w-full h-5" aria-hidden="true">
    {weeks.map((n, i) => (
      <rect key={i} x={i * 3} width="2" y={n ? 16 - Math.min(16, 5 + n * 4) : 15} height={n ? Math.min(16, 5 + n * 4) : 1}
        fill={n ? (on ? 'var(--dv-accent)' : 'var(--dv-ink)') : 'var(--dv-line-strong)'} opacity={n ? (on ? 1 : 0.8) : 1} />
    ))}
  </svg>
);

// the screen: walkthrough video when there is one, else the screenshot
const Screen = ({ repo, live }) => {
  const demo = demoFor(repo.slug);
  const shot = repo.uiScreenshots?.[0] || repo.thumbnail;
  const vid = useRef(null);
  useEffect(() => {
    const v = vid.current;
    if (!v) return;
    if (live) v.play().catch(() => {});
    else v.pause();
  }, [live, repo.slug]);
  return (
    <div key={repo.slug} className="dv-switch relative aspect-[16/10] overflow-hidden bg-[#0d0e11] border border-[var(--dv-line-strong)]">
      {demo ? (
        <video ref={vid} src={live ? demo.src : undefined} poster={demo.poster} muted loop playsInline preload="none"
          className="w-full h-full object-cover" aria-label={`${repo.title} walkthrough, muted`} />
      ) : shot ? (
        <SoftImg src={shot} alt={`${repo.title} screenshot`} className="w-full h-full object-cover object-top" />
      ) : null}
      <span className={`absolute left-3 top-3 ${MONO} text-[10.5px] px-1.5 py-0.5 bg-black/70 text-white/80`}>{demo ? 'walkthrough · muted' : 'screenshot'}</span>
    </div>
  );
};

const Details = ({ repo, act }) => (
  <div className="mt-5">
    <p className="text-[15px] leading-relaxed text-[var(--dv-muted)]">{repo.description}</p>
    <div className={`mt-3 ${MONO} text-[11.5px] text-[var(--dv-muted)]`}>{(repo.technologies || []).slice(0, 5).join(' / ')}</div>
    <div className={`mt-2 ${MONO} text-[11.5px] text-[var(--dv-muted)]`}>
      {act ? `${act.days} active ${act.days === 1 ? 'day' : 'days'} in 12 months · last commit ${dateOf(act.last)}` : 'No public commits in the last 12 months'}
    </div>
    <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-[15px]">
      <a href={repo.githubUrl} target="_blank" rel="noopener noreferrer" className={LINK}>Code ↗</a>
      {repo.liveUrl && <a href={repo.liveUrl} target="_blank" rel="noopener noreferrer" className={LINK}>Live ↗</a>}
      <TransitionLink to={`/work/${repo.slug}`} className={LINK}>Case study →</TransitionLink>
    </div>
  </div>
);

export const DevRepos = ({ repos, Kinetic }) => {
  const actOf = (p) => ACTS[p.githubUrl.split('/').pop().toLowerCase()];
  const activeCount = repos.filter((p) => actOf(p)).length;
  const [group, setGroup] = useState('all');
  const [all, setAll] = useState(false);
  const list = repos.filter((p) => group === 'all' || groupOf(p.category) === group);
  const shown = all || group !== 'all' ? list : list.slice(0, 10);
  const [sel, setSel] = useState(repos[0].slug);
  const [open, setOpen] = useState(null); // phone: the row that is expanded
  const cur = repos.find((p) => p.slug === sel) || repos[0];

  // only load video while the section is on screen
  const sec = useRef(null);
  const [live, setLive] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { rootMargin: '100px' });
    io.observe(sec.current);
    return () => io.disconnect();
  }, []);

  const [wide, setWide] = useState(() => window.matchMedia('(min-width: 1024px)').matches);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const on = () => setWide(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  const pick = (slug) => setSel(slug);
  const count = (g) => (g === 'all' ? repos.length : repos.filter((p) => groupOf(p.category) === g).length);

  return (
    <section ref={sec} id="repos" data-jarvis-explain={`Ahmed's ${repos.length} public repositories, with how active each one was over the last 12 months.`} className="jarvis-section py-20 md:py-28 border-t border-[var(--dv-line)]">
      <div className="max-w-[1320px] mx-auto px-5 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <Kinetic text="Repos" className="text-[clamp(3.6rem,9vw,8.5rem)]" />
          <span className={`${MONO} text-[12px] text-[var(--dv-muted)]`}>{repos.length} public · {activeCount} with commits this year</span>
        </div>

        <div role="group" aria-label="Filter repos" className="mt-8 flex gap-2 overflow-x-auto -mx-5 px-5 md:mx-0 md:px-0 pb-1">
          {GROUPS.map(([g, label]) => (
            <button key={g} type="button" aria-pressed={group === g} onClick={() => { setGroup(g); setOpen(null); setSel((repos.find((p) => g === 'all' || groupOf(p.category) === g) || repos[0]).slug); }}
              className={`shrink-0 min-h-11 px-4 border ${MONO} text-[12px] transition-colors duration-300 ${group === g ? 'bg-[var(--dv-ink)] text-[var(--dv-bg)] border-[var(--dv-ink)]' : 'border-[var(--dv-line-strong)] text-[var(--dv-ink)] hover:border-[var(--dv-ink)]'}`}>
              {label} <span className="opacity-60 tabular-nums">{count(g)}</span>
            </button>
          ))}
        </div>

        <div className="mt-8 grid lg:grid-cols-12 gap-x-12">
          <div className="lg:col-span-7">
            <div className={`hidden md:grid grid-cols-[3rem_1fr_9rem_3.5rem] gap-4 pb-3 border-b border-[var(--dv-line-strong)] ${MONO} text-[10.5px] uppercase tracking-[0.12em] text-[var(--dv-muted)]`}>
              <span>#</span><span>Repo</span><span>12 months</span><span className="text-right">Year</span>
            </div>
            <ul>
              {shown.map((p) => {
                const a = actOf(p);
                const on = p.slug === sel;
                const n = repos.indexOf(p) + 1;
                return (
                  <li key={p.slug} className="border-b border-[var(--dv-line)]">
                    <button type="button"
                      onMouseEnter={() => pick(p.slug)} onFocus={() => pick(p.slug)}
                      onClick={() => { pick(p.slug); setOpen((o) => (o === p.slug ? null : p.slug)); }}
                      aria-expanded={open === p.slug}
                      className="group w-full grid grid-cols-[2rem_1fr_auto] md:grid-cols-[3rem_1fr_9rem_3.5rem] gap-4 items-center py-3.5 md:py-3 text-left">
                      <span className={`${MONO} text-[11.5px] tabular-nums transition-colors ${on ? 'text-[var(--dv-accent)]' : 'text-[var(--dv-muted)]'}`}>{String(n).padStart(2, '0')}</span>
                      <span className="min-w-0">
                        <span className={`block truncate font-display font-medium text-[clamp(1.35rem,2.3vw,2.1rem)] leading-tight tracking-[-0.03em] transition-[color,translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${on ? 'text-[var(--dv-accent)] lg:translate-x-2' : 'text-[var(--dv-ink)]'}`}>{p.title}</span>
                        <span className={`block truncate ${MONO} text-[11px] text-[var(--dv-muted)]`}>{p.category}</span>
                      </span>
                      <span className="hidden md:block">
                        <Strip weeks={a ? a.weeks : new Array(WEEKS).fill(0)} on={on} />
                        <span className={`block mt-1 ${MONO} text-[10.5px] text-[var(--dv-muted)]`}>{a ? `${a.days} active ${a.days === 1 ? 'day' : 'days'}` : 'no commits this year'}</span>
                      </span>
                      <span className={`${MONO} text-[11.5px] text-right tabular-nums text-[var(--dv-muted)]`}>
                        <span className="md:hidden" aria-hidden="true">{open === p.slug ? '−' : '+'}</span>
                        <span className="hidden md:inline">{p.year}</span>
                      </span>
                    </button>
                    {open === p.slug && !wide && (
                      <div className="pb-6">
                        <Screen repo={p} live={live} />
                        <Details repo={p} act={a} />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
            {group === 'all' && repos.length > 10 && (
              <button type="button" onClick={() => setAll((v) => !v)} className="mt-6 min-h-11 text-[15px] text-[var(--dv-ink)] underline decoration-[var(--dv-line-strong)] underline-offset-[5px] hover:decoration-[var(--dv-accent)] hover:text-[var(--dv-accent)] transition-colors">
                {all ? 'Show fewer' : `Show all ${repos.length}`}
              </button>
            )}
          </div>

          {wide && (
          <aside className="lg:col-span-5" aria-label="Selected repo">
            <div className="sticky top-28">
              <div className="flex items-baseline justify-between gap-4 pb-3">
                <span className={`${MONO} text-[11px] text-[var(--dv-muted)]`}>{cur.githubUrl.replace('https://github.com/', '')}</span>
                <span className={`${MONO} text-[11px] text-[var(--dv-muted)] tabular-nums`}>{String(repos.indexOf(cur) + 1).padStart(2, '0')} / {repos.length}</span>
              </div>
              <Screen repo={cur} live={live} />
              <Details repo={cur} act={actOf(cur)} />
            </div>
          </aside>
          )}
        </div>
      </div>
    </section>
  );
};
