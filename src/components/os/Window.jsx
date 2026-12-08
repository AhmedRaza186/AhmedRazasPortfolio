import { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, Minus, X } from 'lucide-react';
import { AppArt, AppIcon, FolderArt } from './AppIcon';
import { AppView } from './AppView';
import { find } from './apps';

const control = 'grid place-items-center w-9 h-9 rounded-md text-white/70 hover:text-white hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white';

const Folder = ({ folder, onOpen }) => (
  <div className="flex-1 min-h-0 overflow-y-auto p-4 bg-[#171a26] grid grid-cols-[repeat(auto-fill,minmax(96px,1fr))] content-start gap-2" data-lenis-prevent>
    {folder.apps.map((a) => (
      <AppIcon key={a.id} app={a} onOpen={onOpen} />
    ))}
  </div>
);

// A window on the desktop: drag it by its bar, size it by its corner
export const Window = ({ win, active, bounds, onFocus, onClose, onMinimize, onChange, onOpen }) => {
  const app = find(win.id);
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (active) ref.current.focus({ preventScroll: true });
  }, [active]);

  const drag = (e, kind) => {
    if (e.button || win.max || e.target.closest('button')) return;
    const area = bounds.current.getBoundingClientRect();
    const start = { x: e.clientX, y: e.clientY };
    const el = ref.current;
    let next = win;
    const move = (m) => {
      const dx = m.clientX - start.x;
      const dy = m.clientY - start.y;
      next = kind === 'move'
        ? { ...win, x: Math.min(Math.max(win.x + dx, 100 - win.w), area.width - 100), y: Math.min(Math.max(win.y + dy, 0), area.height - 44) }
        : { ...win, w: Math.max(340, Math.min(win.w + dx, area.width - win.x)), h: Math.max(260, Math.min(win.h + dy, area.height - win.y)) };
      el.style.left = `${next.x}px`;
      el.style.top = `${next.y}px`;
      el.style.width = `${next.w}px`;
      el.style.height = `${next.h}px`;
    };
    const stop = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
      setBusy(false);
      onChange(next);
    };
    setBusy(true); // a page inside the window would swallow the pointer
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
  };

  return (
    <section
      ref={ref}
      role="dialog"
      aria-label={app.title}
      tabIndex={-1}
      onPointerDown={onFocus}
      onKeyDown={(e) => e.key === 'Escape' && onClose()}
      style={win.max ? { inset: 0, zIndex: win.z } : { left: win.x, top: win.y, width: win.w, height: win.h, zIndex: win.z }}
      className={`absolute flex-col overflow-hidden bg-[#14161f] outline-none motion-safe:animate-[os-open_0.22s_cubic-bezier(0.16,1,0.3,1)] ${win.min ? 'hidden' : 'flex'} ${win.max ? '' : 'rounded-xl'} ring-1 ${active ? 'ring-white/30 shadow-[0_30px_80px_rgba(0,0,0,0.6)]' : 'ring-white/15 shadow-xl'}`}
    >
      <header
        onPointerDown={(e) => drag(e, 'move')}
        onDoubleClick={(e) => !e.target.closest('button') && onChange({ ...win, max: !win.max })}
        className={`flex items-center gap-2 h-11 pl-3 pr-1 shrink-0 select-none touch-none text-white ${win.max ? '' : 'cursor-grab active:cursor-grabbing'} ${active ? 'bg-[#262a3a]' : 'bg-[#1d202c]'}`}
      >
        {app.folder ? <FolderArt apps={app.apps} className="w-6 h-6" /> : <AppArt app={app} className="w-6" small />}
        <h2 className="text-[13px] font-semibold truncate mr-auto">{app.title}</h2>
        <button type="button" className={control} aria-label="Minimise" onClick={onMinimize}><Minus size={16} /></button>
        <button type="button" className={control} aria-label={win.max ? 'Restore size' : 'Maximise'} onClick={() => onChange({ ...win, max: !win.max })}>{win.max ? <Minimize2 size={15} /> : <Maximize2 size={15} />}</button>
        <button type="button" className={`${control} hover:!bg-[#d8463b]`} aria-label="Close" onClick={onClose}><X size={17} /></button>
      </header>
      <div className={`relative flex-1 min-h-0 flex flex-col ${busy ? 'pointer-events-none' : ''}`}>
        {app.folder ? <Folder folder={app} onOpen={onOpen} /> : <AppView app={app} />}
        {/* clicking a window behind brings it forward, even over the page inside it */}
        {!active && <div className="absolute inset-0" aria-hidden="true" />}
      </div>
      {!win.max && <div onPointerDown={(e) => drag(e, 'size')} className="absolute right-0 bottom-0 w-5 h-5 cursor-nwse-resize touch-none" aria-hidden="true" />}
    </section>
  );
};
