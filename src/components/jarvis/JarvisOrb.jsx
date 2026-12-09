// The round "voice" mark Jarvis uses everywhere; `state` drives its animation.
export const JarvisOrb = ({ state = 'idle', size = 36 }) => (
  <span className="jv-orb shrink-0" data-state={state} style={{ width: size, height: size }} aria-hidden="true">
    {state === 'speaking' ? (
      <span className="jv-bars">
        <span className="jv-bar" />
        <span className="jv-bar" />
        <span className="jv-bar" />
        <span className="jv-bar" />
      </span>
    ) : (
      <span className="block rounded-full bg-white/90" style={{ width: size * 0.22, height: size * 0.22, opacity: state === 'paused' ? 0.5 : 0.9 }} />
    )}
  </span>
);
