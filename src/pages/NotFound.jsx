import { SEO } from '../components/common/SEO';
import { TransitionLink } from '../components/ui/TransitionLink';

// Unknown URLs: tell search engines not to index them (the host still answers 200 for SPA routes)
export const NotFound = () => (
  <section className="min-h-[70vh] flex flex-col items-center justify-center px-6 text-center">
    <SEO title="Page not found" description="This page does not exist on Ahmed Raza's portfolio." noindex />
    <p className="font-mono text-sm text-[var(--color-text-secondary)]">404</p>
    <h1 className="mt-3 text-4xl md:text-6xl font-display font-medium tracking-tight">This page doesn't exist.</h1>
    <p className="mt-4 text-[var(--color-text-secondary)]">The link may be old, or the address has a typo.</p>
    <div className="mt-8 flex gap-6 text-base">
      <TransitionLink to="/" className="underline underline-offset-4">Home</TransitionLink>
      <TransitionLink to="/work" className="underline underline-offset-4">Projects</TransitionLink>
      <TransitionLink to="/contact" className="underline underline-offset-4">Contact</TransitionLink>
    </div>
  </section>
);
