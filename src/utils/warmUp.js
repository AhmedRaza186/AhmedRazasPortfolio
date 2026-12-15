// The developer home is three files deep (page, section, 3D). Asking for them together,
// instead of one after the other, saves two round trips on a slow phone.
export const warmDeveloper = () => {
  const flight = window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches
    && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const skip = () => {};
  const home = import('../components/developer/DeveloperHome').catch(skip);
  (flight ? import('../components/developer/cityFlight') : import('../components/developer/CommitCity')).catch(skip);
  return home;
};

export const warmExplorer = () => {
  const home = import('../components/explorer/ExplorerHome').catch(() => {});
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) import('../components/explorer/roomScene').catch(() => {});
  return home;
};

const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const frame = () => new Promise((ok) => requestAnimationFrame(ok));

// Everything the first screen of a home needs. Never holds a visitor for more than `cap` ms.
export const homeFiles = (id, cap = 4000) => {
  if (window.location.pathname !== '/') return Promise.resolve();
  const files = [import('../pages/Home').catch(() => {})];
  if (id === 'developer') files.push(warmDeveloper());
  if (id === 'explorer') files.push(warmExplorer());
  return Promise.race([Promise.all(files), wait(cap)]);
};

// A 3D home says so when its first frames are on screen; those are the slow ones.
let sceneUp = null; // which home's 3D is showing
let onScene = () => {};
export const sceneDrawn = (home) => requestAnimationFrame(() => requestAnimationFrame(() => { sceneUp = home; onScene(); }));
export const cityDrawn = () => sceneDrawn('developer');

// Resolves once the browser has drawn and has a free moment, so an animation started
// now doesn't compete with the page being built (timers cover background tabs).
export const settled = async (id, cap = 1200) => {
  if ((id === 'developer' || id === 'explorer') && window.location.pathname === '/' && sceneUp !== id) {
    await Promise.race([new Promise((ok) => { onScene = ok; }), wait(1800)]);
  }
  await Promise.race([frame().then(frame), wait(cap)]);
  await new Promise((ok) => (window.requestIdleCallback ? requestIdleCallback(ok, { timeout: cap }) : setTimeout(ok, 120)));
};

// Fetch a home, swap it in behind the cover, and wait until it stands still. `min` keeps the
// "Opening as" line up long enough to read when everything was already there.
export const openHome = async (id, swap, min = 900) => {
  const read = wait(min);
  await homeFiles(id);
  if (!document.querySelector(id === 'developer' ? '.dv' : `[data-home="${id}"]`)) sceneUp = null;
  swap();
  await settled(id);
  await read;
};
