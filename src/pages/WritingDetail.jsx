import { useParams, Navigate } from 'react-router-dom';
import { SEO } from '../components/common/SEO';
import { Footer } from '../components/layout/Footer';
import { WritingBook } from '../components/book/WritingBook';
import { writingArticles } from '../data/writing';
import { metaDescription } from '../data/seo';

export const WritingDetail = () => {
  const { slug } = useParams();
  const article = writingArticles.find((a) => a.slug === slug);
  if (!article) return <Navigate to="/writing" replace />;
  return (
    <div className="bg-[var(--color-canvas)] min-h-screen flex flex-col">
      <SEO title={article.title} description={metaDescription(article.description)} type="article" />
      <div
        className="flex-grow pt-2 pb-20 md:pb-28 overflow-x-clip jarvis-section"
        data-jarvis-explain={`This is the article titled ${article.title}, published on ${article.date}.`}
      >
        <WritingBook initialSlug={slug} />
      </div>
      <Footer />
    </div>
  );
};
