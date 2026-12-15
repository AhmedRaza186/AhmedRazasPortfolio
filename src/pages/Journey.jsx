import React, { useEffect } from 'react';
import { TransitionLink } from '../components/ui/TransitionLink';
import { Container } from '../components/layout/Container';
import { JourneySection } from '../components/sections/JourneySection';
import { SEO } from '../components/common/SEO';
import { PAGE_SEO } from '../data/seo';

export const Journey = () => {

  return (
    <div className="pt-24 md:pt-32 min-h-screen bg-[var(--color-canvas)] relative">
      <SEO {...PAGE_SEO['/journey']} />
      <Container className="relative z-10">
        <TransitionLink 
          to="/" 
          className="inline-block font-meta text-xs tracking-widest text-[var(--color-text-secondary)] hover:text-[var(--color-accent-text)] transition-colors duration-300"
        >
          ← BACK HOME
        </TransitionLink>
      </Container>
      
      {/* The Journey Section Content */}
      <div className="mt-4 md:mt-6 relative z-10">
        <JourneySection />
      </div>
    </div>
  );
};
