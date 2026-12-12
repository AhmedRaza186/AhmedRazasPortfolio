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

  const playRing = () => {
    if (soundEnabledRef.current) soundEngine.playRing();
  };

  const playBookOpen = () => {
    if (soundEnabledRef.current) soundEngine.playBookOpen();
  };

  const playSwitch = () => {
    if (soundEnabledRef.current) soundEngine.playSwitch();
  };

  const playSuccess = () => {
    if (soundEnabledRef.current) soundEngine.playSuccess();
  };

  const playError = () => {
    if (soundEnabledRef.current) soundEngine.playError();
  };

  const playTick = () => {
    if (soundEnabledRef.current) soundEngine.playTick();
  };

  const playTap = () => {
    if (soundEnabledRef.current) soundEngine.playTap();
  };

  const playPop = () => {
    if (soundEnabledRef.current) soundEngine.playPop();
  };

  const playOpen = () => {
    if (soundEnabledRef.current) soundEngine.playOpen();
  };

  const playClose = () => {
    if (soundEnabledRef.current) soundEngine.playClose();
  };

  const playKnob = () => {
    if (soundEnabledRef.current) soundEngine.playKnob();
  };

  const playPersona = () => {
    if (soundEnabledRef.current) soundEngine.playPersona();
  };

  const playPageFlip = (strength) => {
    if (soundEnabledRef.current) soundEngine.playPageFlip(strength);
  };

  return (
    <SoundContext.Provider value={{ soundEnabled, toggleSound, playPageFlip, playHover, playWhoosh, playPing, playDoorOpen, playAlarm, playStatic, playLightRay, playRing, playBookOpen, playSwitch, playSuccess, playError, playTick, playTap, playPop, playOpen, playClose, playKnob, playPersona }}>
      {children}
    </SoundContext.Provider>
  );
};

export const useSound = () => useContext(SoundContext);
