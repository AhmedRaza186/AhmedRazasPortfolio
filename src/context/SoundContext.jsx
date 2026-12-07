import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { soundEngine } from '../utils/soundEngine';

const SoundContext = createContext();

export const SoundProvider = ({ children }) => {
  const [soundEnabled, setSoundEnabled] = useState(false);
  const soundEnabledRef = useRef(soundEnabled);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  // Initialize engine only when user opts in to avoid audio context warnings
  useEffect(() => {
    if (soundEnabled) {
      soundEngine.init();
      soundEngine.resume();
    }
  }, [soundEnabled]);

  const toggleSound = () => {
    setSoundEnabled(prev => !prev);
  };

  const playHover = () => {
    if (soundEnabledRef.current) soundEngine.playHover();
  };

  const playWhoosh = () => {
    if (soundEnabledRef.current) soundEngine.playWhoosh();
  };

  const playPing = () => {
    if (soundEnabledRef.current) soundEngine.playPing();
  };

  const playDoorOpen = () => {
    if (soundEnabledRef.current) soundEngine.playDoorOpen();
  };

  const playAlarm = () => {
    if (soundEnabledRef.current) soundEngine.playAlarm();
  };

  const playStatic = () => {
    if (soundEnabledRef.current) soundEngine.playStatic();
  };

  const playLightRay = () => {
    if (soundEnabledRef.current) soundEngine.playLightRay();
  };

  const playPageFlip = (strength) => {
    if (soundEnabledRef.current) soundEngine.playPageFlip(strength);
  };

  const playRing = () => {
    if (soundEnabledRef.current) soundEngine.playRing();
  };

  const playBookOpen = () => {
    if (soundEnabledRef.current) soundEngine.playBookOpen();
  };

  return (
    <SoundContext.Provider value={{ soundEnabled, toggleSound, playPageFlip, playBookOpen, playRing, playHover, playWhoosh, playPing, playDoorOpen, playLightRay, playAlarm, playStatic }}>
      {children}
    </SoundContext.Provider>
  );
};

export const useSound = () => useContext(SoundContext);
