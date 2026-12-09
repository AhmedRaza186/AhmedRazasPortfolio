import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Editorial masked text reveal. Each word (or character) sits in an overflow-hidden
 * mask and rises into place. Text stays in the DOM as real words, so headings keep
 * their meaning for search engines and screen readers.
 *
 * - `text` may contain "\n" for forced line breaks.
 * - `trigger`: "scroll" (on entering the viewport), "mount" (after `delay`), or
 *   "manual" (a parent timeline animates `.split-unit`).
 * - `by`: "word" or "char".
 */
export const SplitText = ({
  text,
  as: Tag = 'span',
  by = 'word',
  trigger = 'scroll',
  delay = 0,
  stagger,
  duration = 1.1,
  start = 'top 88%',
  className = '',
  lineClassName = '',
  ...rest
}) => {
  const ref = useRef(null);

  useLayoutEffect(() => {
    if (trigger === 'manual' || !ref.current) return;
    const units = ref.current.querySelectorAll('.split-unit');
    if (reduced()) return;

    const ctx = gsap.context(() => {
      gsap.set(units, { yPercent: 115, rotate: by === 'char' ? 0 : 3 });
      const vars = {
        yPercent: 0,
        rotate: 0,
        duration,
        delay,
        ease: 'expo.out',
        stagger: stagger ?? (by === 'char' ? 0.025 : 0.06),
      };
      if (trigger === 'scroll') {
        // A paused tween played by its own trigger: a tween that owns its
        // scrollTrigger stayed stuck below the mask in dev (StrictMode).
        const tween = gsap.to(units, { ...vars, paused: true });
        ScrollTrigger.create({ trigger: ref.current, start, once: true, onEnter: () => tween.play() });
      } else {
        gsap.to(units, vars);
      }
    }, ref);
    return () => ctx.revert();
  }, [text, trigger, by, delay, stagger, duration, start]);

  const lines = String(text).split('\n');

  return (
    <Tag ref={ref} className={className} {...rest}>
      {lines.map((line, li) => (
        <span key={li} className={`block ${lineClassName}`}>
          {line.split(' ').map((word, wi, words) => (
            <React.Fragment key={wi}>
              {by === 'char' ? (
                <span className="inline-block whitespace-nowrap">
                  {[...word].map((ch, ci) => (
                    <span key={ci} className="split-mask">
                      <span className="split-unit">{ch}</span>
                    </span>
                  ))}
                </span>
              ) : (
                <span className="split-mask">
                  <span className="split-unit">{word}</span>
                </span>
              )}
              {wi < words.length - 1 ? ' ' : null}
            </React.Fragment>
          ))}
        </span>
      ))}
    </Tag>
  );
};

/**
 * Words brighten one by one as the block scrolls through the viewport
 * (scrubbed to scroll position).
 */
export const ScrubText = ({ text, as: Tag = 'p', className = '', ...rest }) => {
  const ref = useRef(null);

  useLayoutEffect(() => {
    if (!ref.current || reduced()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ref.current.querySelectorAll('.scrub-word'),
        { opacity: 0.14 },
        {
          opacity: 1,
          ease: 'none',
          stagger: 0.1,
          scrollTrigger: { trigger: ref.current, start: 'top 85%', end: 'bottom 55%', scrub: 0.6 },
        }
      );
    }, ref);
    return () => ctx.revert();
  }, [text]);

  return (
    <Tag ref={ref} className={className} {...rest}>
      {text.split(' ').map((w, i, arr) => (
        <React.Fragment key={i}>
          <span className="scrub-word">{w}</span>
          {i < arr.length - 1 ? ' ' : null}
        </React.Fragment>
      ))}
    </Tag>
  );
};
