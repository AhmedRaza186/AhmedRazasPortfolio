// The developer home is three files deep (page, section, 3D). Asking for them together,
// instead of one after the other, saves two round trips on a slow phone.
export const warmDeveloper = () => {
  const flight = window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches
    && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const skip = () => {};
  import('../components/developer/DeveloperHome').catch(skip);
  (flight ? import('../components/developer/cityFlight') : import('../components/developer/CommitCity')).catch(skip);
};
