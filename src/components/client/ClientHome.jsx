import { useEffect } from 'react';
import { ClientHero } from './ClientHero';
import { IntroSection } from './IntroSection';
import { TVShowcase } from './TVShowcase';
import { ReelsSection } from './ReelsSection';
import { PricingSection } from './PricingSection';
import { ProcessSection } from './ProcessSection';
import { ClientContact } from './ClientContact';
import { Footer } from '../layout/Footer';

export const ClientHome = () => {
  // Land at the top when switching into client mode.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <ClientHero />
      <IntroSection />
      <TVShowcase />
      <ReelsSection />
      <PricingSection />
      <ProcessSection />
      <ClientContact />
      <Footer />
    </>
  );
};
