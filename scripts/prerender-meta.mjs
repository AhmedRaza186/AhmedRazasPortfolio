// Post-build SEO step. For every known route it writes dist/<route>/index.html with:
//   - that route's <title>, description, canonical, OpenGraph and Twitter tags
//   - JSON-LD structured data (Person / WebSite / ProfilePage / CreativeWork / BlogPosting)
//   - a plain-HTML copy of the page's key text inside #root, so crawlers and link
//     previews that don't run JS still see real content. React replaces it on mount.
// It also writes dist/sitemap.xml and dist/robots.txt.
// The canonical domain comes only from src/data/site.js (siteConfig.url).
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const load = (rel) => import(pathToFileURL(path.join(root, rel)).href);

const { siteConfig } = await load('src/data/site.js');
const { projects } = await load('src/data/projects.js');
const { writingArticles } = await load('src/data/writing.js');

const SITE = siteConfig.url.replace(/\/$/, '');
const DEFAULT_IMAGE = siteConfig.ogImage;
const PERSON_ID = `${SITE}/#person`;
const WEBSITE_ID = `${SITE}/#website`;

// Social platforms don't render SVG previews reliably
const isShareableImage = (src) => typeof src === 'string' && /\.(jpe?g|png)$/i.test(src);
const absolute = (p) => (p === '/' ? `${SITE}/` : SITE + encodeURI(p));
const esc = (s) =>
  String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const parseDate = (d) => {
  const t = Date.parse(d);
  return Number.isNaN(t) ? undefined : new Date(t).toISOString().slice(0, 10);
};

// ---------- Structured data ----------
const person = {
  '@type': 'Person',
  '@id': PERSON_ID,
  name: siteConfig.name,
  alternateName: siteConfig.alternateNames,
  jobTitle: siteConfig.role,
  description: siteConfig.seoDescription,
  url: `${SITE}/`,
  image: absolute(siteConfig.photo),
  sameAs: siteConfig.sameAs,
  knowsAbout: siteConfig.knowsAbout,
  worksFor: {
    '@type': 'Organization',
    name: siteConfig.worksFor.name,
    url: siteConfig.worksFor.url,
    parentOrganization: siteConfig.worksFor.parentOrganization
      ? { '@type': 'Organization', name: siteConfig.worksFor.parentOrganization }
      : undefined,
  },
  alumniOf: { '@type': 'EducationalOrganization', name: siteConfig.alumniOf.name },
  address: {
    '@type': 'PostalAddress',
    addressLocality: siteConfig.location.city,
    addressCountry: siteConfig.location.countryCode,
  },
};
const website = {
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  url: `${SITE}/`,
  name: `${siteConfig.name} — ${siteConfig.role}`,
  alternateName: siteConfig.alternateNames,
  author: { '@id': PERSON_ID },
  inLanguage: 'en',
};
const breadcrumbs = (trail) => ({
  '@type': 'BreadcrumbList',
  itemListElement: trail.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, item: absolute(t.path) })),
});

// ---------- Routes ----------
const nav = [
  ['/work', 'Work'], ['/experience', 'Experience'], ['/journey', 'Journey'],
  ['/achievements', 'Achievements'], ['/writing', 'Writing'], ['/contact', 'Contact'],
];
const navHtml = `<nav><a href="/">${esc(siteConfig.name)}</a>${nav.map(([p, n]) => ` · <a href="${p}">${n}</a>`).join('')}</nav>`;

const page = (p) => ({ type: 'website', priority: '0.6', ...p });
const routes = [
  page({
    path: '/', title: null, description: siteConfig.seoDescription, priority: '1.0',
    schema: [person, website, { '@type': 'ProfilePage', '@id': `${SITE}/#profile`, url: `${SITE}/`, name: siteConfig.seoTitle, mainEntity: { '@id': PERSON_ID }, isPartOf: { '@id': WEBSITE_ID }, primaryImageOfPage: { '@type': 'ImageObject', url: absolute(siteConfig.photo), caption: `${siteConfig.name}, ${siteConfig.role}` }, image: absolute(siteConfig.ogImage) }],
    body: `<h1>${esc(siteConfig.name)} — ${esc(siteConfig.role)}</h1>
<p>${esc(siteConfig.seoDescription)}</p>
<p>${esc(siteConfig.description)}</p>
<h2>Featured projects</h2>
<ul>${projects.filter((p) => p.featured).map((p) => `<li><a href="/work/${esc(p.slug)}">${esc(p.title)}</a> — ${esc(p.description)}</li>`).join('')}</ul>
<p><a href="${esc(siteConfig.cvUrl)}">Download CV</a> · ${siteConfig.sameAs.map((u) => `<a href="${esc(u)}" rel="me">${esc(new URL(u).hostname.replace('www.', ''))}</a>`).join(' · ')}</p>`,
  }),
  page({ path: '/work', title: 'Selected Works', description: `Projects by ${siteConfig.name}, Full Stack Developer: AI tools, full-stack apps, creative frontends and games.`, priority: '0.9',
    body: `<h1>Projects by ${esc(siteConfig.name)}</h1><ul>${projects.map((p) => `<li><a href="/work/${esc(p.slug)}">${esc(p.title)}</a> (${esc(p.year)}) — ${esc(p.description)}</li>`).join('')}</ul>` }),
  page({ path: '/experience', title: 'Experience', description: `${siteConfig.name}'s professional experience as a Full Stack Engineer at ${siteConfig.worksFor.name}, plus internships.`, priority: '0.8' }),
  page({ path: '/journey', title: 'My Journey', description: `The story of how ${siteConfig.name} became a Full Stack Developer.` }),
  page({ path: '/achievements', title: 'Achievements', description: `${siteConfig.name}'s achievements, hackathons and certifications.` }),
  page({ path: '/writing', title: 'Writing', description: `Technical articles by ${siteConfig.name} on full-stack development and animation.`,
    body: `<h1>Writing by ${esc(siteConfig.name)}</h1><ul>${writingArticles.map((a) => `<li><a href="/writing/${esc(a.slug)}">${esc(a.title)}</a> — ${esc(a.description)}</li>`).join('')}</ul>` }),
  page({ path: '/contact', title: 'Contact', description: `Contact ${siteConfig.name}, Full Stack Developer in Karachi — open to projects and collaborations.`, priority: '0.7' }),
  ...projects.map((p) => page({
    path: `/work/${p.slug}`,
    title: p.title,
    description: p.description || `Case study for ${p.title} by ${siteConfig.name}`,
    image: isShareableImage(p.thumbnail) ? p.thumbnail : undefined,
    priority: p.featured ? '0.8' : '0.5',
    schema: [
      {
        '@type': 'CreativeWork',
        name: p.title,
        description: p.description,
        url: absolute(`/work/${p.slug}`),
        dateCreated: p.year ? String(p.year) : undefined,
        genre: p.category,
        keywords: Array.isArray(p.technologies) ? p.technologies.join(', ') : undefined,
        image: isShareableImage(p.thumbnail) ? absolute(p.thumbnail) : undefined,
        creator: { '@id': PERSON_ID, '@type': 'Person', name: siteConfig.name, url: `${SITE}/` },
        sameAs: [p.liveUrl, p.githubUrl].filter(Boolean),
      },
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Work', path: '/work' }, { name: p.title, path: `/work/${p.slug}` }]),
    ],
    body: `<h1>${esc(p.title)}</h1><p>${esc(p.description)}</p>${p.caseStudy?.solution ? `<p>${esc(p.caseStudy.solution)}</p>` : ''}<p>Built by <a href="/">${esc(siteConfig.name)}</a>${p.technologies?.length ? ` with ${esc(p.technologies.join(', '))}` : ''}.</p>`,
  })),
  ...writingArticles.map((a) => page({
    path: `/writing/${a.slug}`,
    title: a.title,
    description: a.description,
    type: 'article',
    priority: '0.5',
    schema: [
      {
        '@type': 'BlogPosting',
        headline: a.title,
        description: a.description,
        url: absolute(`/writing/${a.slug}`),
        datePublished: parseDate(a.date),
        author: { '@id': PERSON_ID, '@type': 'Person', name: siteConfig.name, url: `${SITE}/` },
        image: absolute(DEFAULT_IMAGE),
        mainEntityOfPage: absolute(`/writing/${a.slug}`),
      },
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Writing', path: '/writing' }, { name: a.title, path: `/writing/${a.slug}` }]),
    ],
    body: `<h1>${esc(a.title)}</h1><p>By <a href="/">${esc(siteConfig.name)}</a> · ${esc(a.date)}</p><p>${esc(a.description)}</p>`,
  })),
];

// ---------- HTML rendering ----------
const template = await readFile(path.join(dist, 'index.html'), 'utf8');

const setMeta = (html, attr, key, value) => {
  const re = new RegExp(`(<meta\\s+${attr}="${key}"\\s+content=")[^"]*(")`);
  if (!re.test(html)) throw new Error(`index.html is missing <meta ${attr}="${key}">`);
  return html.replace(re, `$1${esc(value)}$2`);
};

// JSON inside <script> must not be able to close the tag
const jsonLd = (graph) =>
  `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`;

const render = (route) => {
  const title = route.title ? `${route.title} | ${siteConfig.name}` : siteConfig.seoTitle;
  const url = absolute(route.path);
  const image = absolute(route.image || DEFAULT_IMAGE);

  let html = template.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);
  html = setMeta(html, 'name', 'description', route.description);
  html = setMeta(html, 'property', 'og:type', route.type);
  html = setMeta(html, 'property', 'og:url', url);
  html = setMeta(html, 'property', 'og:title', title);
  html = setMeta(html, 'property', 'og:description', route.description);
  html = setMeta(html, 'property', 'og:image', image);
  html = setMeta(html, 'name', 'twitter:url', url);
  html = setMeta(html, 'name', 'twitter:title', title);
  html = setMeta(html, 'name', 'twitter:description', route.description);
  html = setMeta(html, 'name', 'twitter:image', image);

  const schema = route.schema || [
    { '@type': 'WebPage', url, name: title, description: route.description, isPartOf: { '@id': WEBSITE_ID }, about: { '@id': PERSON_ID } },
    breadcrumbs([{ name: 'Home', path: '/' }, { name: route.title, path: route.path }]),
  ];
  html = html.replace(
    '</head>',
    `  <link rel="canonical" href="${esc(url)}" />\n    ${jsonLd(schema)}\n  </head>`
  );

  // Static fallback content inside #root (replaced by React on mount)
  const body = route.body || `<h1>${esc(route.title)} — ${esc(siteConfig.name)}</h1><p>${esc(route.description)}</p>`;
  const fallback = `<div id="root"><div style="max-width:720px;margin:0 auto;padding:96px 24px;font-family:system-ui,sans-serif;line-height:1.6;opacity:0;animation:seo-fade 0s 1.5s forwards">${navHtml}<main>${body}</main></div><style>@keyframes seo-fade{to{opacity:1}}</style></div>`;
  if (!html.includes('<div id="root"></div>')) throw new Error('index.html is missing an empty <div id="root"></div>');
  html = html.replace('<div id="root"></div>', fallback);

  return html;
};

for (const route of routes) {
  const outDir = path.join(dist, ...route.path.split('/').filter(Boolean));
  await mkdir(outDir, { recursive: true });
  await writeFile(path.join(outDir, 'index.html'), render(route), 'utf8');
}

// ---------- sitemap.xml + robots.txt ----------
const today = new Date().toISOString().slice(0, 10);
const sitemap =
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  routes
    .map((r) => `  <url>\n    <loc>${esc(absolute(r.path))}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${r.priority}</priority>\n  </url>`)
    .join('\n') +
  '\n</urlset>\n';
await writeFile(path.join(dist, 'sitemap.xml'), sitemap, 'utf8');
await writeFile(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`, 'utf8');

console.log(`[prerender-meta] ${SITE}: wrote ${routes.length} route HTML files, sitemap.xml, robots.txt`);
