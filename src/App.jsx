import React, { useEffect } from 'react';
import { HelmetProvider } from 'react-helmet-async';
import { AppRoutes } from './routes/AppRoutes';
import { Navbar } from './components/layout/Navbar';
import { MobileDock } from './components/layout/MobileDock';
import { CustomCursor } from './components/ui/CustomCursor';
import { SmoothScroll } from './components/layout/SmoothScroll';
import { ScrollProgress } from './components/motion/ScrollProgress';
import { ChatWidget } from './components/chat/ChatWidget';
import { FeedbackWidget } from './components/ui/FeedbackWidget';
import { TransitionProvider } from './context/TransitionContext';
import { PersonaProvider } from './context/PersonaContext';
import { PersonaModal } from './components/persona/PersonaSwitch';
import { SoundProvider } from './context/SoundContext';
import { ThemeProvider } from './context/ThemeContext';
import { SoundToggle } from './components/ui/SoundToggle';
import { IOSInstallPrompt } from './components/ui/IOSInstallPrompt';
import { JarvisCore } from './components/ui/JarvisCore';
import { RoamingAru } from './components/aru/RoamingAru';
import { EasterEgg } from './components/ui/EasterEgg';
import gsap from 'gsap';

function App() {
  return (
    <HelmetProvider>
      <ThemeProvider>
        <SoundProvider>
          <PersonaProvider>
          <TransitionProvider>
            <SmoothScroll>
              <div className="min-h-screen flex flex-col">
                <ScrollProgress />
                <CustomCursor />
                <SoundToggle />
                <Navbar />
                <main className="flex-grow pt-24 md:pt-32 pb-24 md:pb-0">
                  <AppRoutes />
                </main>
                <MobileDock />
                <ChatWidget />
                <FeedbackWidget />
                <EasterEgg />
                <IOSInstallPrompt />
                <JarvisCore />
                <RoamingAru />
                <PersonaModal />
              </div>
            </SmoothScroll>
          </TransitionProvider>
          </PersonaProvider>
        </SoundProvider>
      </ThemeProvider>
    </HelmetProvider>
  );
}

export default App;
