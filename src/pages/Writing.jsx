import { SEO } from '../components/common/SEO';
import { Footer } from '../components/layout/Footer';
import { WritingBook } from '../components/book/WritingBook';
import { PAGE_SEO } from '../data/seo';

export const Writing = () => (
  <div className="bg-[var(--color-canvas)] min-h-screen flex flex-col">
    <SEO {...PAGE_SEO['/writing']} />
    <div
      className="flex-grow pt-2 pb-20 md:pb-28 overflow-x-clip jarvis-section"
      data-jarvis-explain="This is the Writing section: a notebook of Ahmed's thoughts, learnings and technical articles. Turn the pages to read."
    >
      <WritingBook />
    </div>
    <Footer />
  </div>
);
