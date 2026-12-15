import React, { lazy, Suspense, useEffect } from 'react';
import { PortfolioIntro } from '../components/layout/PortfolioIntro';
import { Hero } from '../components/sections/Hero';
import { WorkSection } from '../components/sections/WorkSection';
import { AboutSection } from '../components/sections/AboutSection';
import { SkillsSection } from '../components/sections/SkillsSection';
import { ContactSection } from '../components/sections/ContactSection';
import { PortfolioGuide } from '../components/guide/PortfolioGuide';
import { Footer } from '../components/layout/Footer';
import { SEO } from '../components/common/SEO';
import { ClientHome } from '../components/client/ClientHome';
import { RecruiterHome } from '../components/recruiter/RecruiterHome';
const DeveloperHome = lazy(() => import('../components/developer/DeveloperHome').then((m) => ({ default: m.DeveloperHome })));
import { PageSkeleton } from '../components/ui/Loading';
import { syncPersonaUrl, usePersona } from '../context/PersonaContext';

export const Home = () => {
  const { persona } = usePersona();

  useEffect(() => { if (persona) syncPersonaUrl(persona, true); }, [persona]);

  if (persona === 'developer') {
    return (
      <>
        <SEO />
        <Suspense fallback={<PageSkeleton />}>
          <DeveloperHome />
        </Suspense>
      </>
    );
  }

  if (persona === 'recruiter') {
    return (
      <>
        <SEO />
        <RecruiterHome />
      </>
    );
  }

  if (persona === 'client') {
    return (
      <>
        <SEO />
        <ClientHome />
      </>
    );
  }

  return (
    <>
      <SEO />
      <PortfolioIntro />
      <PortfolioGuide />
      
      <Hero />
      <AboutSection />
      <WorkSection />
      <SkillsSection />
      <ContactSection />
      
      <Footer />
    </>
  );
};
