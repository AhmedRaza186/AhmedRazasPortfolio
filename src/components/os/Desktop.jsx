import { useEffect, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { AppArt, AppIcon, FolderArt } from './AppIcon';
import { Wallpaper } from './Wallpaper';
import { Window } from './Window';
import { FOLDERS, apps, find, liveCount } from './apps';

const Clock = () => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 10000);
    return () => clearInterval(t);
  }, []);
  return <time className="tabular-nums">{now.toLocaleString('en-GB', { weekday: 'short', hour: '2-digit', minute: '2-digit' })}</time>;
};

const SearchBox = ({ onOpen, onClose }) => {
  const [q, setQ] = useState('');
  const input = useRef(null);
  useEffect(() => input.current.focus({ preventScroll: true }), []);
  const words = q.trim().toLowerCase();
  const found = apps.filter((a) => `${a.title} ${a.category} ${(a.technologies || []).join(' ')}`.toLowerCase().includes(words)).slice(0, 5);
  return (
    <div className="absolute inset-0 z-[9000] flex items-start justify-center pt-12 bg-black/30" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <form
        className="w-[min(520px,90%)] rounded-2xl overflow-hidden bg-[#1b1e2a] ring-1 ring-white/20 shadow-2xl text-white"
        onSubmit={(e) => {
          e.preventDefault();
          if (found[0]) onOpen(found[0].id);
        }}
        onKeyDown={(e) => e.key === 'Escape' && onClose()}
      >
        <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search projects or tech, like React" aria-label="Search projects" className="w-full px-5 h-14 bg-transparent text-lg outline-none placeholder:text-white/50" />
        <ul className="border-t border-white/10 p-2">
          {found.map((a) => (
            <li key={a.id}>
              <button type="button" onClick={() => onOpen(a.id)} className="w-full flex items-center gap-3 p-2 rounded-lg text-left hover:bg-white/10 focus-visible:bg-white/15 outline-none">
                <AppArt app={a} className="w-8 shrink-0" small />
                <span className="text-sm font-semibold whitespace-nowrap">{a.title}</span>
                <span className="ml-auto text-xs text-white/55 truncate">{a.category}</span>
              </button>
            </li>
          ))}
          {!found.length && <li className="p-3 text-sm text-white/60">Nothing by that name.</li>}
        </ul>
      </form>
    </div>
  );
};

// The laptop. Projects are apps, and most of them run in their windows.
export const Desktop = ({ onSound }) => {
  const area = useRef(null);
  const top = useRef(1);
  const [wins, setWins] = useState([]);
  const [searching, setSearching] = useState(false);
  const shown = wins.filter((w) => !w.min);
  const active = shown.length ? shown.reduce((a, b) => (a.z > b.z ? a : b)).id : null;

  const patch = (id, change) => setWins((all) => all.map((w) => (w.id === id ? { ...w, ...change } : w)));
  const raise = (id) => {
    top.current += 1;
    patch(id, { z: top.current, min: false });
  };
  const open = (id) => {
    setSearching(false);
    onSound();
    if (wins.some((w) => w.id === id)) {
      raise(id);
      return;
    }
    const { width, height } = area.current.getBoundingClientRect();
    const { folder } = find(id);
    const w = folder ? 460 : Math.min(1000, width * 0.72);
    const h = folder ? 340 : Math.min(660, height - 96);
    const n = wins.length % 5;
    top.current += 1;
    const z = top.current;
    setWins((all) => [...all, { id, w, h, z, x: Math.max(12, Math.min(width * 0.2 + n * 34, width - w - 12)), y: Math.min(12 + n * 22, Math.max(8, height - h - 80)) }]);
  };
  const dock = 'grid place-items-center w-12 h-12 rounded-xl hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white transition-transform hover:-translate-y-1 motion-reduce:hover:translate-y-0';
  const running = wins.filter((w) => !find(w.id).folder);

  return (
    <div className="absolute inset-0 flex flex-col">
      <Wallpaper />
      <div className="relative z-10 flex items-center gap-4 h-8 px-4 shrink-0 bg-black/45 text-white text-[12px]">
        <strong>AhmedOS</strong>
        <span className="truncate text-white/80">{active ? find(active).title : 'Desktop'}</span>
        <button type="button" onClick={() => setSearching(true)} className="ml-auto inline-flex items-center gap-1.5 h-8 px-2 hover:bg-white/15"><Search size={13} /> Search</button>
        <Clock />
      </div>

      <div ref={area} className="relative isolate flex-1 min-h-0 overflow-hidden">
        <div className="absolute right-[6%] top-[7%] text-right text-white pointer-events-none">
          <h1 className="font-display text-[clamp(3rem,6.4vw,6.2rem)] leading-[0.9] tracking-tight">Everything<br />I&apos;ve built.</h1>
          <p className="mt-5 text-base text-white/90">Open anything. {liveCount} of these {apps.length} run right here.</p>
        </div>
        <nav aria-label="Projects" className="absolute left-3 top-3 bottom-20 grid grid-flow-col grid-rows-[repeat(auto-fill,96px)] auto-cols-[100px] gap-1">
          {[...apps.filter((a) => a.featured), ...FOLDERS].map((a) => (
            <AppIcon key={a.id} app={a} onOpen={open} />
          ))}
        </nav>

        {wins.map((w) => (
          <Window
            key={w.id}
            win={w}
            active={w.id === active}
            bounds={area}
            onFocus={() => w.id !== active && raise(w.id)}
            onClose={() => setWins((all) => all.filter((x) => x.id !== w.id))}
            onMinimize={() => patch(w.id, { min: true })}
            onChange={({ x, y, w: wide, h, max }) => patch(w.id, { x, y, w: wide, h, max })}
            onOpen={open}
          />
        ))}
        {searching && <SearchBox onOpen={open} onClose={() => setSearching(false)} />}
      </div>

      <div className={`absolute z-20 bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1 p-1.5 rounded-2xl bg-black/55 ring-1 ring-white/20 ${shown.some((w) => w.max) ? 'hidden' : ''}`}>
        <button type="button" className={`${dock} text-white bg-white/10`} aria-label="Search" title="Search" onClick={() => setSearching(true)}><Search size={22} /></button>
        {FOLDERS.map((f) => (
          <button key={f.id} type="button" className={dock} aria-label={`${f.title} folder`} title={f.title} onClick={() => open(f.id)}>
            <FolderArt apps={f.apps} className="w-10 h-10 !p-1 !gap-0.5" />
          </button>
        ))}
        {running.length > 0 && <span className="w-px h-8 mx-1 bg-white/25" />}
        {running.map((w) => (
          <button key={w.id} type="button" className={`${dock} relative`} aria-label={`Show ${find(w.id).title}`} title={find(w.id).title} onClick={() => raise(w.id)}>
            <AppArt app={find(w.id)} className="w-10" small />
            <span className={`absolute bottom-0 w-1 h-1 rounded-full ${w.id === active ? 'bg-white' : 'bg-white/50'}`} />
          </button>
        ))}
      </div>
    </div>
  );
};
