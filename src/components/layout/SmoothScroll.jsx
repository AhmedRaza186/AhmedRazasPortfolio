import React from 'react';
import { ReactLenis, useLenis } from 'lenis/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Keep every ScrollTrigger in step with Lenis' smoothed scroll position, so
// scrubbed animations follow the eased scroll instead of lagging a frame behind.
const ScrollTriggerSync = () => {
  useLenis(ScrollTrigger.update);
  return null;
};

export const SmoothScroll = ({ children }) => {
  return (
    <ReactLenis
      root
      options={{
        lerp: 0.1,
        duration: 1.5,
        smoothWheel: true
      }}
    >
      <ScrollTriggerSync />
      {children}
    </ReactLenis>
  );
};
