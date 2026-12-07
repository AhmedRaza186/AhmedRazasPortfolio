import React, { useEffect, useRef, useState } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { PrismLight as SyntaxHighlighter } from 'react-syntax-highlighter';
import jsx from 'react-syntax-highlighter/dist/esm/languages/prism/jsx';
import javascript from 'react-syntax-highlighter/dist/esm/languages/prism/javascript';
import css from 'react-syntax-highlighter/dist/esm/languages/prism/css';
import { oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Container } from '../components/layout/Container';
import { Footer } from '../components/layout/Footer';
import { writingArticles } from '../data/writing';
import { useTransition } from '../context/TransitionContext';
import { SEO } from '../components/common/SEO';
import { Paper, Handwrite, OnRule } from '../components/notebook/Notebook';
import { createWriteQueue } from '../components/notebook/writeQueue';

SyntaxHighlighter.registerLanguage('jsx', jsx);
SyntaxHighlighter.registerLanguage('javascript', javascript);
SyntaxHighlighter.registerLanguage('js', javascript);
SyntaxHighlighter.registerLanguage('css', css);
gsap.registerPlugin(ScrollTrigger);

const textOf = (children) =>
  React.Children.toArray(children)
    .map((c) => (typeof c === 'string' || typeof c === 'number' ? c : textOf(c?.props?.children)))
    .join('');

const pad = (n) => String(n).padStart(2, '0');
const strip = (p) => Object.fromEntries(Object.entries(p).filter(([k]) => k !== 'node'));

export const WritingDetail = () => {
  const { slug } = useParams();
  const { navigateWithTransition } = useTransition();
  const pageRef = useRef(null);
  const [queue] = useState(createWriteQueue);
  const index = writingArticles.findIndex((a) => a.slug === slug);
  const article = writingArticles[index];

  useEffect(() => {
    if (!article) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.from('.nb-sheet', { y: 40, rotation: 0.8, opacity: 0, duration: 0.9, ease: 'power3.out', delay: 0.1 });
      gsap.from('.nb-top', { opacity: 0, duration: 0.6, delay: 0.5 });
      ScrollTrigger.batch('.nb-ink', {
        start: 'top 90%',
        once: true,
        onEnter: (els) =>
          gsap.fromTo(els, { opacity: 0, filter: 'blur(3px)' }, { opacity: 1, filter: 'blur(0px)', duration: 0.8, stagger: 0.08, ease: 'power1.out' }),
      });
      gsap.set('.nb-ink', { opacity: 0 });
    }, pageRef);
    return () => ctx.revert();
  }, [article]);

  if (!article) return <Navigate to="/writing" replace />;

  const H = (level) =>
    function Heading({ children }) {
      const t = textOf(children);
      const cls =
        level === 2
          ? 'font-hand font-bold text-[34px] md:text-[40px] leading-[64px] text-[#1d1d1f]'
          : 'font-hand font-bold text-[28px] md:text-[30px] leading-[32px] text-[#1d1d1f] mt-[32px]';
      return (
        <div className="jarvis-section" data-jarvis-explain={t}>
          <Handwrite as={`h${level}`} text={t} queue={queue} trigger="scroll" speed={0.04} underline={level === 2 ? 'single' : null} className={`${cls} w-fit`} />
        </div>
      );
    };

  return (
    <div ref={pageRef} className="bg-[var(--color-canvas)] min-h-screen pt-24 md:pt-32 flex flex-col">
      <SEO title={article.title} description={article.description} type="article" />
      <Container className="mb-24 md:mb-32 flex-grow">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => navigateWithTransition('/writing')}
            className="group flex items-center gap-2 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] mb-8 md:mb-10 transition-colors focus:outline-none"
          >
            <span className="font-meta text-lg group-hover:-translate-x-1 transition-transform">←</span>
            <span className="font-meta text-xs tracking-widest uppercase">Back to index</span>
          </button>

          <Paper className="nb-sheet">
            {/* Page header, like the top of a copy page */}
            <div className="nb-top flex items-start justify-between gap-4 font-hand text-[20px] md:text-[22px] leading-[32px] text-[#c0343d] -mt-[32px] mb-[32px]">
              <span>Page No. <span className="text-[#1d1d1f] border-b border-[#c0343d]/60 px-1">{pad(index + 1)}</span></span>
              <span className="text-right">Date: <span className="text-[#1d1d1f] border-b border-[#c0343d]/60 px-1">{article.date}</span></span>
            </div>

            <div className="jarvis-section" data-jarvis-explain={`This is the article titled ${article.title}, published on ${article.date}.`}>
              <Handwrite
                as="h1"
                text={article.title}
                queue={queue}
                delay={0.9}
                speed={0.04}
                underline="double"
                className="block w-fit font-hand font-bold text-[40px] md:text-[54px] leading-[64px] text-[#1d1d1f]"
              />
              <p className="nb-ink font-script text-[14px] leading-[32px] text-[#6b7590] mt-[32px]">{article.readTime}</p>
            </div>

            <div className="font-script text-[17px] md:text-[19px] leading-[32px] mt-[32px]">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  h1: () => null,
                  h2: H(2),
                  h3: H(3),
                  p: ({ node, ...props }) => (
                    <p className="nb-ink mb-[32px] jarvis-section" data-jarvis-explain={node.children?.[0]?.value || 'A paragraph of text.'} {...strip(props)} />
                  ),
                  ul: (props) => <ul className="nb-ink mb-[32px] pl-6 list-[circle] marker:text-[#c0343d] jarvis-section" data-jarvis-explain="Here is a list of items." {...strip(props)} />,
                  ol: (props) => <ol className="nb-ink mb-[32px] pl-6 list-decimal marker:text-[#c0343d] marker:font-bold jarvis-section" data-jarvis-explain="Here is a numbered list of items." {...strip(props)} />,
                  li: (props) => <li className="pl-1" {...strip(props)} />,
                  strong: (props) => (
                    <strong className="font-bold text-[#1d1d1f] [box-decoration-break:clone] [-webkit-box-decoration-break:clone] bg-[linear-gradient(transparent_52%,#fff07a_52%,#fff07a_88%,transparent_88%)]" {...strip(props)} />
                  ),
                  em: (props) => <em className="not-italic text-[#c0343d]" {...strip(props)} />,
                  a: (props) => <a className="text-[#2747b8] underline decoration-wavy decoration-1 underline-offset-4" target="_blank" rel="noopener noreferrer" {...strip(props)} />,
                  blockquote: (props) => (
                    <blockquote className="nb-ink mb-[32px] pl-4 border-l-[3px] border-[#c0343d]/70 text-[#1d1d1f] jarvis-section" data-jarvis-explain="A quote." {...strip(props)} />
                  ),
                  pre: ({ children }) => <>{children}</>,
                  code({ inline, className, children, ...all }) {
                    const match = /language-(\w+)/.exec(className || '');
                    if (!inline && match) {
                      return (
                        <OnRule className="nb-ink mb-[32px] jarvis-section" data-jarvis-explain="Here is a code snippet.">
                          <div className="relative mt-3 mx-1 md:mx-2 rotate-[-0.4deg] bg-white border border-[#d9dde6] shadow-[0_12px_24px_-14px_rgba(20,20,40,0.45)]">
                            <span aria-hidden="true" className="absolute -top-3 left-1/2 -translate-x-1/2 rotate-[-3deg] w-24 h-6 bg-[#f4e9b8]/85 shadow-sm" />
                            <SyntaxHighlighter
                              {...strip(all)}
                              style={oneLight}
                              language={match[1]}
                              PreTag="div"
                              customStyle={{ margin: 0, padding: '1.5rem 1.25rem 1.25rem', background: 'transparent', fontSize: '13px', lineHeight: '1.6' }}
                            >
                              {String(children).replace(/\n$/, '')}
                            </SyntaxHighlighter>
                          </div>
                        </OnRule>
                      );
                    }
                    return (
                      <code {...strip(all)} className="font-mono text-[0.8em] leading-none text-[#1d1d1f] bg-[#eef1f7] border border-[#d9dde6] px-1 py-0.5 rounded-sm">
                        {children}
                      </code>
                    );
                  },
                }}
              >
                {article.content}
              </ReactMarkdown>
            </div>

            {/* Sign-off */}
            <div className="nb-ink flex items-end justify-end gap-3 font-hand text-[#1d1d1f]">
              <span className="text-[34px] leading-[64px] -rotate-2">— Ahmed</span>
            </div>
          </Paper>
        </div>
      </Container>
      <Footer />
    </div>
  );
};
