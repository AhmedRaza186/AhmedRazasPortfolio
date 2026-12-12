import React, { createContext, useContext, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { flushSync } from 'react-dom';
import { useSound } from './SoundContext';
import { usePersona } from './PersonaContext';
import { PersonaPicker } from '../components/persona/PersonaPicker';
import { projects } from '../data/projects';

// Label shown on the curtain while moving to a route.
const routeLabel = (to) => {
  const path = String(to).split(/[?#]/)[0].replace(/\/+$/, '') || '/';
  const [, section, slug] = path.split('/');
  if (section === 'work' && slug) return projects.find((p) => p.slug === slug)?.title || 'Work';
  if (section === 'writing' && slug) return 'Writing';
  const names = { '': 'Home', work: 'Work', experience: 'Experience', journey: 'Journey', achievements: 'Achievements', writing: 'Writing', contact: 'Contact' };
  return names[section ?? ''] ?? 'Ahmed Raza';
};

const TransitionContext = createContext();

export const useTransition = () => useContext(TransitionContext);

export const TransitionProvider = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const curtainRef = useRef(null);
  const veilRef = useRef(null);
  const textRef = useRef(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [appReady, setAppReady] = useState(false);
  const [label, setLabel] = useState('Ahmed Raza');
  const { playWhoosh, playDoorOpen, toggleSound, soundEnabled } = useSound();
  const { setPersona, linked } = usePersona();

  // Initialize GSAP positions on mount
  React.useEffect(() => {
    // Start with curtain covering the screen
    gsap.set([veilRef.current], { yPercent: 100 });
    gsap.set([curtainRef.current], { yPercent: 0 }); // Curtain covers screen initially
    gsap.set(textRef.current, { opacity: 0, scale: 1.2, y: 30 });
  }, []);

  const handleInitialEnter = ({ silent = false } = {}) => {
    if (!silent) {
      if (!soundEnabled) toggleSound();

      // Play the door opening sound (needs the click as a user gesture)
      import('../utils/soundEngine').then(({ soundEngine }) => {
        soundEngine.init();
        soundEngine.resume();
        soundEngine.playDoorOpen();
      });
    }

    setAppReady(true);
    
    // Animate curtain up (opening the door)
    gsap.to(curtainRef.current, { 
      yPercent: -100, 
      duration: 1.2, 
      ease: 'expo.inOut',
      onComplete: () => {
        window.__appReady = true; window.dispatchEvent(new CustomEvent('app-ready'));
      }
    });
  };

  const handlePick = (id) => {
    setPersona(id);
    handleInitialEnter();
  };

  // A shared ?for=<persona> link has already chosen: open straight away, without sound
  // (browsers block audio before the first click).
  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time open for shared links
    if (linked) handleInitialEnter({ silent: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const navigateWithTransition = (to) => {
    // If we are already on that path, don't do anything
    if (location.pathname === to || isTransitioning) {
      if (location.pathname !== to) navigate(to); // just in case it's a hash change
      return;
    }

    flushSync(() => {
      setIsTransitioning(true);
      setLabel(routeLabel(to));
    });
    playWhoosh();
    const chars = textRef.current ? textRef.current.querySelectorAll('.split-unit') : [];

    // Reset curtain position to bottom
    gsap.set([veilRef.current, curtainRef.current], { yPercent: 100 });
    gsap.set(textRef.current, { opacity: 1, scale: 1, y: 0 });
    gsap.set(chars, { yPercent: 115 });

    const tl = gsap.timeline({
      onComplete: () => {
        // Change the route when curtain is fully up
        navigate(to);
        
        // Scroll to top immediately before revealing new page
        window.scrollTo(0, 0);

        // Use setTimeout to ensure the React render cycle finishes
        setTimeout(() => {
          const exitTl = gsap.timeline({
            onComplete: () => {
              setIsTransitioning(false);
              // Reset safely in background
              gsap.set([veilRef.current, curtainRef.current], { yPercent: 100 });
              gsap.set(textRef.current, { opacity: 0, scale: 1.2, y: 30 });
            }
          });
          
          exitTl
            .to(chars, { yPercent: -115, duration: 0.35, stagger: 0.012, ease: 'power3.in' })
            .to(curtainRef.current, { yPercent: -100, duration: 0.6, ease: 'expo.inOut' }, "<0.1")
            .to(veilRef.current, { yPercent: -100, duration: 0.6, ease: 'expo.inOut' }, "<0.15");
        }, 150);
      }
    });

    // Bring curtain up with layered offset
    tl.to(veilRef.current, { yPercent: 0, duration: 0.6, ease: 'expo.inOut' })
      .to(curtainRef.current, { yPercent: 0, duration: 0.6, ease: 'expo.inOut' }, "-=0.45")
      .to(chars, { yPercent: 0, duration: 0.55, stagger: 0.018, ease: 'expo.out' }, "-=0.35");
  };

  return (
    <TransitionContext.Provider value={{ navigateWithTransition }}>
      {children}
      
      {/* Parent Overlay Container */}
      <div 
        className={`fixed inset-0 z-[9999] overflow-hidden ${isTransitioning || !appReady ? 'pointer-events-auto' : 'pointer-events-none'}`}
      >
        {/* Layer 1: Fast Veil */}
        <div 
          ref={veilRef} 
          className="absolute inset-0 bg-[var(--color-border-strong)]"
        ></div>

        {/* Layer 2: Main Curtain with Noise */}
        <div 
          ref={curtainRef} 
          className="absolute inset-0 bg-[var(--color-canvas)] flex flex-col items-center justify-center overflow-hidden"
        >
          {/* Subtle noise texture */}
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-difference" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='150' height='150'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`, backgroundSize: '150px' }}></div>
          
          {/* Persona gate: "Who's visiting?" */}
          {!appReady && !linked && (
            <div className="absolute inset-0 z-20 overflow-y-auto" data-lenis-prevent>
              <PersonaPicker onPick={handlePick} />
            </div>
          )}

          {/* Kinetic Typography (Used during page transitions) */}
          <div ref={textRef} className={`font-display text-[clamp(3rem,9vw,8rem)] leading-none text-[var(--color-text-primary)] tracking-tighter relative z-10 flex items-center overflow-hidden ${!appReady ? 'hidden' : ''}`}>
            <span className="sr-only">{label}</span>
            <span aria-hidden="true" className="flex flex-wrap justify-center px-6 text-center">
              {[...label].map((ch, i) => (
                <span key={`${label}-${i}`} className="split-mask">
                  <span className="split-unit">{ch === ' ' ? ' ' : ch}</span>
                </span>
              ))}
            </span>
          </div>
        </div>
      </div>
    </TransitionContext.Provider>
  );
};
