import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Container } from '../components/layout/Container';
import { Footer } from '../components/layout/Footer';
import { writingArticles } from '../data/writing';
import { useTransition } from '../context/TransitionContext';
import { SEO } from '../components/common/SEO';
import { Paper, Handwrite } from '../components/notebook/Notebook';
import { createWriteQueue } from '../components/notebook/writeQueue';

const pad = (n) => String(n).padStart(2, '0');

export const Writing = () => {
  const pageRef = useRef(null);
  const [queue] = useState(createWriteQueue);
  const { navigateWithTransition } = useTransition();

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.from('.writing-meta', { y: 20, opacity: 0, duration: 0.6, ease: 'power2.out' });
      gsap.from('.nb-sheet', { y: 40, rotation: -1.2, opacity: 0, duration: 0.9, ease: 'power3.out', delay: 0.1 });
      gsap.from('.nb-slip', { y: -30, rotation: 8, opacity: 0, duration: 0.7, ease: 'back.out(1.6)', delay: 0.55 });
      gsap.from('.nb-fade', { opacity: 0, duration: 0.6, stagger: 0.12, delay: 0.5 });
    }, pageRef);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={pageRef} className="bg-[var(--color-canvas)] min-h-screen pt-24 md:pt-32 flex flex-col">
      <SEO title="Writing" description="Thoughts, learnings, and technical articles by Ahmed Raza." />
      <Container className="mb-24 md:mb-32 flex-grow">
        <div className="writing-meta text-meta flex items-center gap-3 text-[var(--color-text-secondary)] mb-10 md:mb-14">
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] inline-block" />
          09 / WRITING
        </div>

        <div className="relative max-w-5xl mx-auto">
          {/* Name slip, like the label on a school copy */}
          <div
            className="nb-slip absolute z-20 -top-7 right-3 md:-top-9 md:right-10 rotate-[3deg] bg-white px-4 py-2.5 md:px-5 md:py-3 rounded-[4px] border-2 border-[#2747b8]/70 shadow-[0_10px_24px_-12px_rgba(0,0,0,0.35)]"
            aria-hidden="true"
          >
            <div className="font-hand text-[#1d1d1f] text-[17px] md:text-[20px] leading-[1.15]">
              <div><span className="text-[#2747b8] text-[13px] md:text-[14px] font-meta tracking-widest mr-2">NAME</span>Ahmed Raza</div>
              <div><span className="text-[#2747b8] text-[13px] md:text-[14px] font-meta tracking-widest mr-2">SUBJECT</span>Writing</div>
            </div>
          </div>

          <Paper className="nb-sheet jarvis-section" data-jarvis-explain="This is the Writing section, where Ahmed shares his thoughts, learnings, and technical articles.">
            <Handwrite
              as="h1"
              text="Thoughts & Learnings."
              queue={queue}
              delay={0.9}
              underline="double"
              className="block font-hand font-bold text-[#1d1d1f] text-[44px] md:text-[60px] leading-[64px] w-fit"
            />
            <div className="h-[32px]" />

            {/* Index table */}
            <div className="font-hand text-[22px] md:text-[24px] leading-[32px] text-[#c0343d] grid grid-cols-[2.5rem_1fr_2.5rem] md:grid-cols-[4rem_1fr_9rem_4rem] nb-fade">
              <span>No.</span>
              <span className="pl-3 border-l border-[#e0525a]/50">Topic</span>
              <span className="hidden md:block pl-3 border-l border-[#e0525a]/50">Date</span>
              <span className="pl-3 border-l border-[#e0525a]/50">Pg.</span>
            </div>

            <ol>
              {writingArticles.map((a, i) => (
                <li key={a.slug} className="jarvis-section" data-jarvis-explain={`Article: ${a.title}. ${a.description}`}>
                  <a
                    href={`/writing/${a.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      navigateWithTransition(`/writing/${a.slug}`);
                    }}
                    className="group grid grid-cols-[2.5rem_1fr_2.5rem] md:grid-cols-[4rem_1fr_9rem_4rem] focus:outline-none"
                  >
                    <span className="font-hand text-[24px] leading-[32px] text-[#1d1d1f] nb-fade">{i + 1}.</span>
                    <span className="pl-3 pb-[32px] border-l border-[#e0525a]/50 min-w-0">
                      <span className="relative block w-fit">
                        <Handwrite
                          text={a.title}
                          queue={queue}
                          trigger="scroll"
                          speed={0.035}
                          className="block font-hand font-bold text-[25px] md:text-[28px] leading-[32px] text-[#1d1d1f] group-hover:text-[#2747b8] transition-colors"
                        />
                        <svg aria-hidden="true" className="nb-u absolute left-0 -bottom-0.5 w-full h-2.5 overflow-visible" viewBox="0 0 200 10" preserveAspectRatio="none">
                          <path pathLength="1" d="M1 6 Q 25 1, 50 6 T 100 6 T 150 6 T 199 6" fill="none" stroke="#2747b8" strokeWidth="1.8" />
                        </svg>
                      </span>
                      <span className="block font-script font-light text-[15px] md:text-[16px] leading-[32px] text-[var(--ink)]/85 nb-fade">
                        {a.description}
                      </span>
                      <span className="md:hidden block font-script text-[13px] leading-[32px] text-[#6b7590] nb-fade">
                        {a.date} · {a.readTime}
                      </span>
                    </span>
                    <span className="hidden md:block pl-3 border-l border-[#e0525a]/50 font-script text-[14px] leading-[32px] text-[var(--ink)] nb-fade">
                      {a.date}
                      <span className="block text-[#6b7590] text-[13px]">{a.readTime}</span>
                    </span>
                    <span className="pl-3 border-l border-[#e0525a]/50 font-hand text-[24px] leading-[32px] text-[#1d1d1f] nb-fade">
                      {pad(i + 1)}
                      <span className="block text-[#2747b8] opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all">→</span>
                    </span>
                  </a>
                </li>
              ))}
            </ol>

            {/* Empty columns run down the rest of the page */}
            <div aria-hidden="true" className="grid grid-cols-[2.5rem_1fr_2.5rem] md:grid-cols-[4rem_1fr_9rem_4rem] h-[192px]">
              <span />
              <span className="border-l border-[#e0525a]/50" />
              <span className="hidden md:block border-l border-[#e0525a]/50" />
              <span className="border-l border-[#e0525a]/50" />
            </div>
          </Paper>
        </div>
      </Container>
      <Footer />
    </div>
  );
};
