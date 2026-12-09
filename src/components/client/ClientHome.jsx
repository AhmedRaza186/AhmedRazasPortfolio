import { useEffect } from 'react';
import { ClientHero } from './ClientHero';
import { IntroSection } from './IntroSection';
import { TVShowcase } from './TVShowcase';
import { ReelsSection } from './ReelsSection';
import { PricingSection } from './PricingSection';
import { ProcessSection } from './ProcessSection';
import { ClientContact } from './ClientContact';
import { Footer } from '../layout/Footer';
import { Marquee } from '../motion/Marquee';

// What he builds, as a strip that speeds up with the scroll
const BUILDS = ['Websites', 'Online stores', 'Dashboards', 'AI assistants', 'Custom software', 'Redesigns'];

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
      <div aria-hidden="true" className="py-10 md:py-14 bg-[var(--color-canvas)] border-t border-[var(--color-border-subtle)]">
        <Marquee
          items={BUILDS}
          duration={36}
          itemClassName="font-display text-[clamp(2.5rem,7vw,6rem)] leading-none tracking-tight text-[var(--color-text-primary)] [&:nth-child(even)>span:first-child]:text-transparent [&:nth-child(even)>span:first-child]:[-webkit-text-stroke:1px_var(--color-text-primary)]"
        />
      </div>
      <PricingSection />
      <ProcessSection />
      <ClientContact />
      <Footer />
    </>
  );
};
