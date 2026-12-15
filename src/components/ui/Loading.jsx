import { useCallback, useState } from 'react';

/** "Opening as / Developer" with a running bar. Moves by CSS alone, so it keeps going while the page is being built. */
export const OpeningLabel = ({ lead, name, className = '' }) => (
  <div role="status" className={`op-label absolute inset-0 flex flex-col items-center justify-center px-6 text-center ${className}`}>
    <span className="font-body text-base md:text-lg opacity-75">{lead}</span>
    <span className="mt-2 font-display font-medium text-[clamp(2.75rem,8vw,6.5rem)] leading-[1] tracking-[-0.04em]">{name}</span>
    <span aria-hidden="true" className="op-track relative mt-8 block w-40 h-[3px] overflow-hidden rounded-full"><span className="op-bar absolute inset-y-0 left-0 w-2/5 rounded-full bg-current" /></span>
  </div>
);

/** An image that shows a quiet pulsing block in its place until it has loaded. */
export const SoftImg = ({ className = '', ...rest }) => {
  const [done, setDone] = useState(false);
  const cached = useCallback((n) => { if (n?.complete && n.naturalWidth) setDone(true); }, []);
  const end = () => setDone(true);
  return <img ref={cached} {...rest} onLoad={end} onError={end} className={`${className} ${done ? '' : 'sk'}`} />;
};

/** Stand-in for a page whose file is still on its way. */
export const PageSkeleton = () => (
  <div role="status" className="min-h-screen max-w-[1320px] mx-auto px-5 md:px-10 pt-10">
    <span className="sr-only">Loading the page</span>
    <div aria-hidden="true">
      <div className="sk h-4 w-28 rounded" />
      <div className="sk mt-6 h-14 md:h-24 w-4/5 md:w-3/5 rounded-lg" />
      <div className="sk mt-6 h-4 w-full max-w-xl rounded" />
      <div className="sk mt-3 h-4 w-3/4 max-w-md rounded" />
      <div className="mt-14 grid md:grid-cols-2 gap-6 md:gap-8">
        <div className="sk aspect-[16/10] rounded-lg" />
        <div className="sk aspect-[16/10] rounded-lg hidden md:block" />
      </div>
    </div>
  </div>
);
