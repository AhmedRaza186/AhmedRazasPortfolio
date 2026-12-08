const COLORS = ['#2f55ff', '#0f8f6b', '#c8553d', '#7a4fd0', '#b87a12', '#b8386f', '#17798f'];
const colorFor = (s) => COLORS[[...s].reduce((n, c) => n + c.charCodeAt(0), 0) % COLORS.length];

export const AppArt = ({ app, className = '', small = false }) =>
  app.icon ? (
    <span className={`block aspect-square overflow-hidden rounded-[24%] bg-white ${className}`}>
      <img src={app.icon} alt="" loading="lazy" draggable="false" className="w-full h-full object-contain" />
    </span>
  ) : (
    <span
      className={`grid place-items-center aspect-square rounded-[24%] text-white font-display font-bold ${small ? 'text-[9px]' : 'text-xl'} ${className}`}
      style={{ background: `linear-gradient(160deg, ${colorFor(app.title)}, color-mix(in srgb, ${colorFor(app.title)} 55%, black))` }}
    >
      {app.title.split(' ').map((w) => w[0]).join('').slice(0, 2)}
    </span>
  );

export const FolderArt = ({ apps, className = '' }) => (
  <span className={`grid grid-cols-2 content-center gap-px p-[3px] rounded-[24%] overflow-hidden bg-white/20 ring-1 ring-white/25 ${className}`}>
    {apps.slice(0, 4).map((a) => (
      <AppArt key={a.id} app={a} className="w-full" small />
    ))}
  </span>
);

// An icon with its name under it
export const AppIcon = ({ app, onOpen }) => (
  <button
    type="button"
    onClick={() => onOpen(app.id)}
    className="group flex flex-col items-center gap-1.5 w-full min-w-0 rounded-xl px-0.5 py-2 hover:bg-white/10 focus-visible:bg-white/15 focus-visible:outline-2 focus-visible:outline-white transition-colors"
  >
    {app.folder ? <FolderArt apps={app.apps} className="w-14 h-14 !p-2 !gap-1" /> : <AppArt app={app} className="w-14 shadow-lg shadow-black/30 group-active:scale-95 transition-transform" />}
    <span className="w-full text-center text-[11px] lg:text-[12px] leading-tight break-words text-white line-clamp-2 [text-shadow:0_1px_3px_rgba(0,0,0,0.9)]">{app.title}</span>
  </button>
);
