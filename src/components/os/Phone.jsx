import { useEffect, useRef, useState } from 'react';
import { useLenis } from 'lenis/react';
import { ChevronLeft } from 'lucide-react';
import { AppArt, AppIcon } from './AppIcon';
import { AppView } from './AppView';
import { Wallpaper } from './Wallpaper';
import { apps, find, liveCount } from './apps';

// On a phone it's a home screen, and an app takes the whole screen
export const Phone = ({ onSound }) => {
  const lenis = useLenis();
  const dialog = useRef(null);
  const [id, setId] = useState(null);
  const app = id && find(id);

  useEffect(() => {
    if (id) dialog.current.showModal();
  }, [id]);
  // Going to a case study unmounts this with the app still open
  useEffect(() => () => lenis?.start(), [lenis]);

  const open = (next) => {
    onSound();
    lenis?.stop();
    setId(next);
  };

  return (
    <div className="relative -mt-4 pt-8 pb-32 px-4 overflow-hidden">
      <Wallpaper />
      <div className="relative">
        <h1 className="px-2 font-display text-white text-[3.4rem] leading-[0.9] tracking-tight">Everything<br />I&apos;ve built.</h1>
        <p className="px-2 mt-4 mb-7 text-[15px] text-white/90">Tap anything. {liveCount} of these {apps.length} run right here.</p>
        <div className="grid grid-cols-4 sm:grid-cols-6 gap-y-2">
          {apps.map((a) => (
            <AppIcon key={a.id} app={a} onOpen={open} />
          ))}
        </div>
      </div>

      <dialog
        ref={dialog}
        aria-label={app?.title}
        data-lenis-prevent
        onClose={() => {
          setId(null);
          lenis?.start();
        }}
        className="m-0 p-0 w-screen max-w-none h-[100dvh] max-h-none bg-[#14161f]"
      >
        {app && (
          <div className="h-full flex flex-col">
            <header className="flex items-center gap-2 h-12 px-1 shrink-0 bg-[#262a3a] text-white">
              <button type="button" onClick={() => dialog.current.close()} className="inline-flex items-center min-h-11 pl-1 pr-3 text-sm"><ChevronLeft size={22} /> Home</button>
              <AppArt app={app} className="w-6" small />
              <h2 className="text-sm font-semibold truncate">{app.title}</h2>
            </header>
            <AppView key={app.id} app={app} />
          </div>
        )}
      </dialog>
    </div>
  );
};
