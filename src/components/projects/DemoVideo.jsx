// The recorded walkthrough. Captions are part of the picture; the track stays off unless asked for.
export const DemoVideo = ({ demo, title, className = '' }) => (
  <video src={demo.src} poster={demo.poster} controls playsInline preload="none" className={className} aria-label={`${title} walkthrough`}>
    {demo.vtt && <track kind="captions" src={demo.vtt} srcLang="en" label="English" />}
  </video>
);
