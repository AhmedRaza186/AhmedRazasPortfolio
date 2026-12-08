import { useState } from 'react';
import { TransitionLink } from '../ui/TransitionLink';

const Live = ({ app }) => {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="relative flex-1 min-h-0 bg-white">
      <iframe
        src={app.liveUrl}
        title={`${app.title}, running live`}
        onLoad={() => setLoaded(true)}
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"
        className="w-full h-full border-0"
      />
      {!loaded && (
        <div className="absolute inset-0 grid place-items-center bg-[#14161f] text-white/70 text-sm">
          <p className="animate-pulse motion-reduce:animate-none">Starting {app.title}…</p>
        </div>
      )}
    </div>
  );
};

const Video = ({ app }) => {
  const [n, setN] = useState(0);
  const v = app.videos[n];
  return (
    <div className="flex-1 min-h-0 flex flex-col items-center gap-3 p-4 bg-black">
      <video key={v.slug} src={`/assets/reels/${v.slug}.ur.mp4`} poster={`/assets/reels/${v.slug}.jpg`} controls playsInline preload="none" className="flex-1 min-h-0 max-w-full rounded-lg" aria-label={v.title} />
      {app.videos.length > 1 && (
        <div className="flex flex-wrap justify-center gap-2">
          {app.videos.map((x, i) => (
            <button key={x.slug} type="button" onClick={() => setN(i)} aria-pressed={i === n} className={`min-h-9 px-3 rounded-full text-xs ${i === n ? 'bg-white text-black' : 'bg-white/10 text-white hover:bg-white/20'}`}>
              Part {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const Screens = ({ app }) => {
  const [n, setN] = useState(0);
  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#0d0f16]">
      <div className="flex-1 min-h-0 p-3">
        <img src={app.shots[n]} alt={`${app.title}, screen ${n + 1} of ${app.shots.length}`} className="w-full h-full object-contain" />
      </div>
      {app.shots.length > 1 && (
        <div className="flex gap-2 p-3 overflow-x-auto bg-black/40" data-lenis-prevent>
          {app.shots.map((s, i) => (
            <button key={s} type="button" onClick={() => setN(i)} aria-label={`Screen ${i + 1}`} aria-pressed={i === n} className={`shrink-0 w-20 h-12 rounded overflow-hidden bg-white/10 ring-2 ${i === n ? 'ring-[#8fb0ff]' : 'ring-transparent opacity-60 hover:opacity-100'}`}>
              <img src={s} alt="" loading="lazy" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const About = ({ app }) => (
  <div className="flex-1 min-h-0 overflow-y-auto p-5 md:p-7 bg-[#14161f] text-white" data-lenis-prevent>
    <p className="text-xs text-white/60">{app.category} · {app.year}</p>
    <h3 className="mt-2 font-display text-3xl tracking-tight">{app.title}</h3>
    <p className="mt-3 max-w-[60ch] text-[15px] leading-relaxed text-white/85">{app.description}</p>
    {app.metrics && (
      <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-4">
        {app.metrics.map((m) => (
          <div key={m.label} className="flex flex-col-reverse">
            <dt className="text-xs text-white/60">{m.label}</dt>
            <dd className="font-display text-2xl">{m.value}</dd>
          </div>
        ))}
      </dl>
    )}
    {app.technologies && (
      <ul className="mt-6 flex flex-wrap gap-2">
        {app.technologies.map((t) => (
          <li key={t} className="px-2.5 py-1 rounded-md bg-white/10 text-xs">{t}</li>
        ))}
      </ul>
    )}
  </div>
);

const VIEWS = { Live, Video, Screens, About };
const link = 'inline-flex items-center min-h-9 px-3 rounded-md text-xs whitespace-nowrap';

// What's inside a project's window
export const AppView = ({ app }) => {
  const [tab, setTab] = useState(app.tabs[0]);
  const View = VIEWS[tab];
  const demo = app.demo?.type === 'linkedin' && app.demo.url;
  const out = [
    app.liveUrl && [app.liveUrl, 'Open site'],
    app.githubUrl && [app.githubUrl, 'GitHub'],
    !app.liveUrl && demo && [demo, 'Demo video'],
  ].filter(Boolean);

  return (
    <>
      <div className="flex flex-wrap items-center gap-1 px-2 py-1.5 shrink-0 bg-[#1b1e2a] text-white border-b border-white/10">
        <div role="group" aria-label="View" className="flex mr-auto">
          {app.tabs.map((t) => (
            <button key={t} type="button" aria-pressed={t === tab} onClick={() => setTab(t)} className={`${link} ${t === tab ? 'bg-white/15 font-semibold' : 'text-white/65 hover:text-white'}`}>
              {t}
            </button>
          ))}
        </div>
        {out.map(([href, label]) => (
          <a key={label} href={href} target="_blank" rel="noopener noreferrer" className={`${link} text-white/75 hover:text-white hover:bg-white/10`}>
            {label} ↗
          </a>
        ))}
        <TransitionLink to={`/work/${app.slug}`} className={`${link} bg-[#e8ecff] text-[#10142a] font-semibold hover:bg-white`}>
          Case study
        </TransitionLink>
      </div>
      <View app={app} />
    </>
  );
};
