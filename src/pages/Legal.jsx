import { useLocation } from 'react-router-dom';
import { Container } from '../components/layout/Container';
import { Footer } from '../components/layout/Footer';
import { SEO } from '../components/common/SEO';
import { TransitionLink } from '../components/ui/TransitionLink';
import { EMAIL } from '../components/client/ClientContact';
import { LEGAL } from '../data/legal';
import { PAGE_SEO } from '../data/seo';

// /privacy and /terms: plain reading pages, the words are in data/legal.js
export const Legal = () => {
  const path = useLocation().pathname.replace(/\/+$/, '');
  const doc = LEGAL[path];
  const other = path === '/privacy' ? ['/terms', 'Terms of use'] : ['/privacy', 'Privacy policy'];
  const link = 'text-[var(--color-text-primary)] underline underline-offset-4 decoration-[var(--color-border-strong)] hover:decoration-current';
  return (
    <>
      <SEO {...PAGE_SEO[path]} />
      <Container>
        <article className="pt-10 md:pt-16 pb-24 md:pb-36 font-body text-[17px] leading-relaxed text-[var(--color-text-secondary)]">
          <h1 className="font-display font-medium text-[clamp(2.6rem,7vw,6rem)] leading-[0.98] tracking-[-0.04em] text-[var(--color-text-primary)]">{doc.heading}</h1>
          <p className="mt-4 text-[15px]">Last updated {doc.updated}</p>
          <p className="mt-8 md:mt-10 max-w-[42ch] text-[21px] md:text-[26px] leading-snug tracking-[-0.01em] text-[var(--color-text-primary)] text-pretty">{doc.intro}</p>
          <div className="mt-14 md:mt-20">
            {doc.sections.map(([title, paras]) => (
              <section key={title} className="grid md:grid-cols-12 gap-x-8 gap-y-3 py-8 md:py-10 border-t border-[var(--color-border-subtle)]">
                <h2 className="md:col-span-4 font-display text-[22px] md:text-[24px] leading-tight tracking-tight text-[var(--color-text-primary)] text-balance">{title}</h2>
                <div className="md:col-span-7 md:col-start-6 space-y-4 max-w-[65ch]">
                  {paras.map((t) => <p key={t}>{t}</p>)}
                </div>
              </section>
            ))}
          </div>
          <p className="pt-8 border-t border-[var(--color-border-subtle)]">
            Questions? Email <a href={`mailto:${EMAIL}`} className={link}>{EMAIL}</a>. See also the <TransitionLink to={other[0]} className={link}>{other[1].toLowerCase()}</TransitionLink>.
          </p>
        </article>
      </Container>
      <Footer />
    </>
  );
};
