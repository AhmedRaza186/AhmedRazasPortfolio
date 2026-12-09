// Everything Jarvis says that isn't read from the page or written by the AI.
// These lines (and every data-jarvis-explain text) are pre-recorded with Kokoro
// by scripts/jarvis-voice; anything else falls back to the browser's voice.

export const LINES = {
  hello: "Hi, I'm Jarvis, Ahmed's voice guide. Ask me anything about his work, or say: give me a tour.",
  helloNoMic: "Hi, I'm Jarvis, Ahmed's voice guide. Use the buttons to take a tour or have a section explained.",
  tourEnd: "That's the tour. Ask me anything, or message Ahmed on WhatsApp to start a project.",
  stopped: 'Okay, stopping.',
  noNote: "There's no guided note for this part of the page yet. Ask me a question about it instead.",
  aiError: "Sorry, I couldn't get an answer right now. Please try the chat instead.",
  busy: "I'm getting a lot of questions right now. Please try again in a minute.",
};

export const PAGE_NAMES = {
  '/': 'Home',
  '/work': 'Work',
  '/experience': 'Experience',
  '/achievements': 'Achievements',
  '/journey': 'Journey',
  '/writing': 'Writing',
  '/contact': 'Contact',
};

export const opening = (name) => `Opening ${name}.`;
export const nextPage = (name) => `Next, the ${name} page.`;

// Every name Jarvis can announce, so all of them get recorded
export const ANNOUNCED_NAMES = ['Home', 'Work', 'Work Archive', 'Experience', 'Achievements', 'Journey', 'Writing', 'Contact', 'About', 'Expertise', 'Selected Work', 'Introduction', 'Pricing'];

// Tours per persona: pages in order, how many guided sections to read on each,
// and optionally the section id to start from.
export const TOURS = {
  client: {
    label: 'Business tour',
    intro: "Here's what Ahmed can build for your business. I'll keep it short.",
    stops: [{ path: '/', max: 6 }, { path: '/work', max: 1 }, { path: '/contact', max: 1 }],
  },
  recruiter: {
    label: 'Recruiter tour',
    intro: "Here's a quick look at Ahmed's experience, his work, and his certificates.",
    stops: [{ path: '/experience', max: 4 }, { path: '/', from: 'work', max: 3 }, { path: '/achievements', max: 3 }],
  },
  developer: {
    label: 'Developer tour',
    intro: "Let's look at how Ahmed builds: his stack first, then the projects.",
    stops: [{ path: '/', from: 'expertise', max: 4 }, { path: '/work', max: 2 }, { path: '/journey', max: 2 }],
  },
  explorer: {
    label: 'Full tour',
    intro: "Let's take a quick tour of Ahmed's portfolio.",
    stops: [{ path: '/', max: 5 }, { path: '/work', max: 1 }, { path: '/journey', max: 3 }, { path: '/contact', max: 1 }],
  },
};

export const tourFor = (persona) => TOURS[persona] || TOURS.explorer;

// Every fixed sentence, for the recording script
export const allFixedLines = () => [
  ...Object.values(LINES),
  ...ANNOUNCED_NAMES.map(opening),
  ...Object.values(PAGE_NAMES).map(nextPage),
  ...Object.values(TOURS).map((t) => t.intro),
];
