import { useEffect } from 'react';
import { useStagedMount } from '../../utils/useStagedMount';
import { ClientHero } from './ClientHero';
import { IntroSection } from './IntroSection';
import { TVShowcase } from './TVShowcase';
import { ReelsSection } from './ReelsSection';
import { PricingSection } from './PricingSection';
import { ProcessSection } from './ProcessSection';
import { ClientContact } from './ClientContact';
import { Footer } from '../layout/Footer';

export const ClientHome = () => {
  const step = useStagedMount(7);
  // Land at the top when switching into client mode.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <ClientHero />
      {step >= 1 && <IntroSection />}
      {step >= 2 && <TVShowcase />}
      {step >= 3 && <ReelsSection />}
      {step >= 4 && <PricingSection />}
      {step >= 5 && <ProcessSection />}
      {step >= 6 && <ClientContact />}
      {step >= 7 && <Footer />}
    </>
  );
};
