import React, { lazy, Suspense, useEffect } from 'react';
import { SEO } from '../components/common/SEO';
import { ClientHome } from '../components/client/ClientHome';
import { RecruiterHome } from '../components/recruiter/RecruiterHome';
const ExplorerHome = lazy(() => import('../components/explorer/ExplorerHome').then((m) => ({ default: m.ExplorerHome })));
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
      <Suspense fallback={<PageSkeleton />}>
        <ExplorerHome />
      </Suspense>
    </>
  );
};
