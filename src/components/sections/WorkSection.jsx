import React, { useEffect, useRef } from 'react';
import { TransitionLink } from '../ui/TransitionLink';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Container } from '../layout/Container';
import { Grid } from '../layout/Grid';
import { ProjectMockup } from '../micro/ProjectMockup';
import { projects } from '../../data/projects';
import { SplitText } from '../motion/SplitText';

gsap.registerPlugin(ScrollTrigger);

const ProjectCard = ({ project, index }) => {
  // Intentional asymmetry via alternating grid
  const isReverse = index % 2 !== 0;

  return (
    <div className="project-card jarvis-section col-span-4 md:col-span-12 mb-32 md:mb-40 group" data-jarvis-explain={`Selected Project ${index + 1}: ${project.title}. ${project.description}`}>
      <div className={`flex flex-col ${isReverse ? 'lg:flex-row-reverse' : 'lg:flex-row'} gap-12 lg:gap-24 items-center`}>
        
        {/* Visual Block - 55% width */}
        <div className="w-full lg:w-[55%]">
          {/* Browser Window Frame Mockup */}
          <div className="project-frame w-full rounded-xl bg-[var(--color-elevated)] border border-[var(--color-border-subtle)] shadow-2xl overflow-hidden relative will-change-transform">
            
            {/* Browser Chrome */}
            <div className="h-8 border-b border-[var(--color-border-subtle)] bg-[var(--color-canvas)] flex items-center px-4 gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-[var(--color-border-strong)] opacity-50"></div>
              <div className="w-2.5 h-2.5 rounded-full bg-[var(--color-border-strong)] opacity-50"></div>
              <div className="w-2.5 h-2.5 rounded-full bg-[var(--color-border-strong)] opacity-50"></div>
            </div>
            
            {/* Project Image Wrapper */}
            <div 
              className="group/image relative w-full aspect-[4/3] md:aspect-[16/9] lg:aspect-[21/9] overflow-hidden rounded-sm cursor-pointer border border-[var(--color-border-subtle)] bg-[var(--color-canvas)] flex items-center justify-center"
              data-cursor="VIEW CASE STUDY"
            >
              {project.thumbnail ? (
                <img 
                  src={project.thumbnail} 
                  alt={project.title} 
                  loading="lazy"
                  className={`parallax-image w-[110%] h-[110%] max-w-none object-contain p-8 md:p-12 lg:p-16 ${project.thumbOnLight ? 'dark:bg-[#f5f4ef]' : ''}`}
                />
              ) : (
                <ProjectMockup slug={project.slug} />
              )}
            </div>
          </div>
        </div>

        {/* Content Block - 45% width */}
        <div className="project-content w-full lg:w-[45%] flex flex-col justify-center">
          <div className="flex flex-wrap items-center gap-4 mb-4 md:mb-6 text-meta text-[var(--color-text-secondary)] transition-transform duration-500 group-hover:translate-x-1">
            <span>0{index + 1}</span>
            <span className="w-6 h-[1px] bg-[var(--color-border-strong)]"></span>
            <span>{project.category}</span>
          </div>
          
          <TransitionLink to={`/work/${project.slug}`} className="group/title block w-fit">
            <SplitText
              as="h3"
              text={project.title}
              start="top 80%"
              className="font-display text-3xl md:text-5xl lg:text-[3.5rem] mb-4 md:mb-6 leading-[1.1] transition-colors duration-300 group-hover/title:text-[var(--color-accent)]"
            />
          </TransitionLink>
          
          <p className="font-body text-[var(--color-text-secondary)] text-base md:text-lg mb-6 leading-relaxed">
            {project.description}
          </p>

          {/* Impact Metric Block */}
          {project.impact && (
            <div className="mb-6 border-l-2 border-[var(--color-accent)] pl-4 py-1">
              <p className="font-body text-sm md:text-base text-[var(--color-text-primary)]">
                <span className="font-semibold text-[var(--color-accent)] mr-2">Impact:</span>
                {project.impact}
              </p>
            </div>
          )}

          {/* Tech Stack Pills */}
          {project.technologies && (
            <div className="flex flex-wrap items-center gap-2 mb-8 font-meta text-xs text-[var(--color-text-secondary)]">
              {project.technologies.slice(0, 5).map((tech, i) => (
                <span key={i} className="px-3 py-1.5 rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-elevated)]">
                  {tech}
                </span>
              ))}
              {project.technologies.length > 5 && (
                <span className="px-3 py-1.5 rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-elevated)]">
                  +{project.technologies.length - 5} MORE
                </span>
              )}
            </div>
          )}
          
          {/* Action Links */}
          <div className="mt-auto flex flex-col sm:flex-row items-start sm:items-center font-meta font-semibold gap-4 sm:gap-6 text-xs md:text-sm">
            <TransitionLink to={`/work/${project.slug}`} className="group/link flex items-center gap-2 text-[var(--color-text-primary)] transition-all duration-300">
              CASE STUDY 
              <span className="text-[var(--color-accent)] transition-transform duration-300 group-hover/link:translate-x-1">→</span>
            </TransitionLink>
            
            {project.liveUrl && (
              <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="group/link flex items-center gap-2 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-all duration-300">
                LIVE DEMO 
                <span className="text-[var(--color-accent)] transition-transform duration-300 group-hover/link:translate-x-1 group-hover/link:-translate-y-1">↗</span>
              </a>
            )}
            
            {project.githubUrl && (
              <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="group/link flex items-center gap-2 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-all duration-300">
                SOURCE CODE 
                <span className="text-[var(--color-accent)] transition-transform duration-300 group-hover/link:translate-x-1 group-hover/link:-translate-y-1">↗</span>
              </a>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export const WorkSection = () => {
  const sectionRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let ctx = gsap.context(() => {
      // Section Header Reveal
      gsap.from('.work-header-element', {
        scrollTrigger: {
          trigger: '.work-header',
          start: 'top 85%',
        },
        y: 40,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power3.out'
      });

      // Project frames grow into place as they scroll in (scrubbed)
      gsap.utils.toArray('.project-frame').forEach((frame) => {
        gsap.fromTo(frame,
          { scale: 0.84, yPercent: 8, opacity: 0.4 },
          {
            scale: 1, yPercent: 0, opacity: 1, ease: 'none',
            scrollTrigger: { trigger: frame, start: 'top bottom', end: 'top 40%', scrub: 0.8 }
          }
        );
      });

      // Card copy staggers in after the title mask reveal
      gsap.utils.toArray('.project-content').forEach((content) => {
        gsap.from(content.querySelectorAll(':scope > *:not(a)'), {
          scrollTrigger: { trigger: content, start: 'top 80%' },
          y: 24, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out', delay: 0.15
        });
      });

      // Parallax Effect for Images
      gsap.utils.toArray('.parallax-image').forEach((img) => {
        gsap.fromTo(img, 
          { yPercent: -15 },
          {
            yPercent: 15,
            ease: "none",
            scrollTrigger: {
              trigger: img.parentElement,
              start: "top bottom",
              end: "bottom top",
              scrub: true
            }
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="work" ref={sectionRef} className="py-12 md:py-16 relative bg-[var(--color-canvas)]">
      <Container>
        
        {/* Section Header */}
        <div className="work-header jarvis-section mb-24 md:mb-40 border-t border-[var(--color-border-subtle)] pt-12 md:pt-16" data-jarvis-explain="This is the Selected Works section, showcasing Ahmed's products and experiments across AI, automation, commerce, and full-stack development.">
          <Grid>
            <div className="col-span-4 md:col-span-8 lg:col-span-7 flex flex-col gap-6 md:gap-8">
              <span className="work-header-element text-meta flex items-center gap-3 text-[var(--color-text-secondary)]">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)] inline-block"></span>
                SELECTED WORK / 2025—2026
              </span>
              <SplitText
                as="h2"
                by="char"
                text="WORK"
                stagger={0.07}
                duration={1.3}
                className="font-display text-[clamp(4rem,12vw,11rem)] leading-[0.85] tracking-tight"
              />
              <p className="work-header-element font-body text-lg md:text-2xl text-[var(--color-text-secondary)] max-w-lg leading-relaxed">
                Selected products and experiments I've built across AI, automation, commerce, and full-stack development.
              </p>
            </div>
          </Grid>
        </div>

        {/* Projects Layout */}
        <Grid>
          {projects.filter(p => p.featured).map((project, index) => (
            <ProjectCard key={project.slug} project={project} index={index} />
          ))}
        </Grid>

        {/* View All Projects CTA */}
        <div className="mt-12 md:mt-20 text-center flex justify-center jarvis-section" data-jarvis-explain="You can click here to view all projects in the archive.">
          <TransitionLink 
            to="/work" 
            className="group flex items-center gap-4 px-8 py-4 rounded-full border border-[var(--color-border-strong)] bg-[var(--color-canvas)] hover:bg-[var(--color-elevated)] transition-all duration-300 focus:outline-none"
          >
            <span className="font-meta text-xs md:text-sm tracking-widest text-[var(--color-text-primary)]">
              VIEW ALL PROJECTS
            </span>
            <span className="font-meta text-lg text-[var(--color-text-secondary)] group-hover:text-[var(--color-accent)] group-hover:translate-x-1 group-hover:-translate-y-1 transition-all duration-300">
              ↗
            </span>
          </TransitionLink>
        </div>

      </Container>
    </section>
  );
};
