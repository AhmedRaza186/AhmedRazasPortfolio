import { projects } from '../../data/projects';
import { achievements } from '../../data/achievements';
import { writingArticles } from '../../data/writing';
import { demoFor } from '../../data/demos';

/* The words and the order of the tour. No three.js here, so the text never waits for it. */

const pick = (slug, line, img) => {
  const p = projects.find((x) => x.slug === slug);
  const demo = demoFor(slug);
  return { slug, title: p.title, line, poster: demo?.poster || img, video: demo?.src || null };
};

export const WORK = [
  pick('graymat', 'My full-time work: an operations platform for cash-on-delivery brands.'),
  pick('chota-boss-os', 'Sales, stock, finance and staff for a trading company, in one system.', '/assets/projects/ChotaBoss/screen-1.webp'),
  pick('auto-qa', 'Reads a GitHub repo, writes the tests, runs them and explains the result.'),
  pick('oral-max', 'A 3D, scroll-driven product site for a toothbrush.'),
  pick('picthroughcode', 'Turns a photo into a portrait made of text that blinks at you.'),
];
export const PROJECT_COUNT = projects.length;

export const JOBS = [
  { name: 'Graymat', role: 'Full Stack Engineer', when: 'Aug 2026 to now' },
  { name: 'Saylani', role: 'Web & App Development Intern', when: 'May to Aug 2026' },
];

export const CLIMB = [
  { title: 'Design', line: 'Composition, type and how an interface talks.' },
  { title: 'Experiment', line: 'Small games that taught me to think past a still picture.' },
  { title: 'Web development', line: 'Where design and logic started working together.' },
  { title: 'Full stack', line: 'APIs, databases, logins: the systems behind the screen.' },
  { title: 'AI and automation', line: 'Software that can reason and do the dull part for you.' },
];

export const FRAMES = achievements.filter((a) => a.picture).slice(0, 7);
export const ARTICLES = writingArticles.map(({ slug, title, date, readTime }) => ({ slug, title, date, readTime }));

// What grows on the bookshelf: real tools, on the spines
export const SPINES = ['React', 'Next.js', 'TypeScript', 'Node.js', 'Express', 'PostgreSQL', 'MongoDB', 'Prisma', 'GSAP', 'three.js', 'Tailwind', 'Playwright'];

export const STOPS = ['Start', 'Work', 'Experience', 'Journey', 'Achievements', 'Games', 'Writing', 'Contact'];

const DWELL = 0.5; // scroll spent standing still at a stop, against 1 for walking to the next
const N = STOPS.length;
const FIRST = 1.1; // the first view lasts long enough for him to get up and leave
export const TOTAL = FIRST + (N - 1) * (1 + DWELL);
/** Scroll progress (0..1) at the middle of each stop. */
export const MARKS = STOPS.map((_, i) => (i ? (FIRST + i * 1 + (i - 0.5) * DWELL) / TOTAL : 0));

/** Where the first view rests once he has left, and where he gets up. */
export const LEFT_AT = 0.85 / TOTAL;
export const UP_AT = 0.3 / TOTAL;

/** Scroll progress -> place on the route: 2 is "at stop two", 2.5 is halfway to the next. */
export const placeAt = (p) => {
  let u = p * TOTAL - FIRST;
  if (u <= 0) return 0;
  for (let i = 0; i < N - 1; i++) {
    if (u < 1) return i + u * u * (3 - 2 * u);
    u -= 1;
    if (u < DWELL) return i + 1;
    u -= DWELL;
  }
  return N - 1;
};
