// Titles and descriptions for search results, shared by the pages (react-helmet)
// and the post-build prerender (scripts/prerender-meta.mjs), so both always agree.
// Page titles get " | Ahmed Raza" appended: keep each title + suffix under ~60 characters
// and each description between ~70 and 160.

export const PAGE_SEO = {
  '/work': {
    title: 'Projects — Full Stack, AI and Web Apps',
    description: 'Projects by Ahmed Raza, Full Stack Developer in Karachi: AI developer tools, business software, full-stack web apps, creative frontends and games.',
  },
  '/privacy': {
    title: 'Privacy Policy',
    description: "What Ahmed Raza's portfolio does with messages, developer cards, chats and feedback, what it keeps in your browser, and how to get it removed.",
  },
  '/terms': {
    title: 'Terms of Use',
    description: "The rules for using Ahmed Raza's portfolio website: prices, AI chat answers, developer cards, fair use and who owns the work shown here.",
  },
  '/experience': {
    title: 'Experience — Full Stack Engineer at Graymat',
    description: "Ahmed Raza's work history: Full Stack Engineer at Graymat, building a multi-tenant operations platform for COD brands, plus earlier internships.",
  },
  '/journey': {
    title: 'My Journey — How I Became a Developer',
    description: 'The story of how Ahmed Raza became a Full Stack Developer: where he started, what he built along the way and what he works on now.',
  },
  '/achievements': {
    title: 'Achievements — Certificates and Hackathons',
    description: "Ahmed Raza's certificates and hackathon results, hung in an interactive 3D museum you can walk through room by room.",
  },
  '/contact': {
    title: 'Contact — Full Stack Developer in Karachi',
    description: 'Contact Ahmed Raza, Full Stack Developer in Karachi, Pakistan. Open to select projects and collaborations. Reach him by email or WhatsApp.',
  },
  '/writing': {
    title: 'Writing — Full-Stack and GSAP Articles',
    description: 'Technical articles by Ahmed Raza on structuring MongoDB, Express, React and Node.js apps, and on animating React apps with GSAP.',
  },
};

// Cut text to a search-result-sized description: whole sentences if they fit, else whole words.
export const metaDescription = (text, max = 158) => {
  const t = String(text || '').replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const sentences = t.match(/[^.!?]+[.!?]+(\s|$)/g) || [];
  let out = '';
  for (const s of sentences) {
    if ((out + s).trim().length > max) break;
    out += s;
  }
  if (out.trim().length >= 70) return out.trim();
  const cut = t.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:\-—]$/, '')}…`;
};

const SUFFIX = ' | Ahmed Raza';

// "Auto-QA: AI, Developer Tools case study"; drops the category when the title would run long
export const projectSeo = (p) => {
  const cat = String(p.category || '')
    .split('/')
    .map((s) => s.trim())
    .filter((s) => s && !/^professional work$/i.test(s))
    .slice(0, 2)
    .join(', ');
  let title = cat ? `${p.title}: ${cat} case study` : `${p.title} case study`;
  if ((title + SUFFIX).length > 62) title = `${p.title} case study`;
  return { title, description: metaDescription(p.description || `Case study for ${p.title} by Ahmed Raza.`) };
};
