// Post-build SEO step. For every known route it writes dist/<route>/index.html with:
//   - that route's <title>, description, canonical, OpenGraph and Twitter tags
//   - JSON-LD structured data (Person / WebSite / ProfilePage / CreativeWork / BlogPosting)
//   - a plain-HTML copy of the page's key text inside #root, so crawlers and link
//     previews that don't run JS still see real content. React replaces it on mount.
// It also writes dist/404.html, dist/sitemap.xml and dist/robots.txt.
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
const { achievements } = await load('src/data/achievements.js');
const { LEGAL } = await load('src/data/legal.js');
const { PAGE_SEO, projectSeo, metaDescription } = await load('src/data/seo.js');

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

// Tiny markdown -> HTML for the static copy of articles (headings, code, lists, paragraphs)
const mdToHtml = (md) => {
  const out = [];
  const blocks = String(md || '').trim().split(/\n(?=```)|(?<=```)\n|\n{2,}/);
  for (const raw of blocks) {
    const b = raw.trim();
    if (!b) continue;
    if (b.startsWith('```')) { out.push(`<pre><code>${esc(b.replace(/^```\w*\n?|```$/g, ''))}</code></pre>`); continue; }
    const h = b.match(/^(#{1,4})\s+(.*)$/);
    if (h) { const lv = Math.min(4, h[1].length + 1); out.push(`<h${lv}>${esc(h[2])}</h${lv}>`); continue; }
    if (/^[-*]\s/m.test(b)) { out.push(`<ul>${b.split(/\n/).filter((l) => /^[-*]\s/.test(l)).map((l) => `<li>${esc(l.replace(/^[-*]\s+/, '').replace(/[*`_]/g, ''))}</li>`).join('')}</ul>`); continue; }
    out.push(`<p>${esc(b.replace(/[*`_]/g, '').replace(/\n/g, ' '))}</p>`);
  }
  return out.join('\n');
};

// Other projects to link from a project page (same category first)
const related = (p) => {
  const cat = String(p.category || '').split('/').map((x) => x.trim().toLowerCase());
  return projects
    .filter((q) => q.slug !== p.slug)
    .map((q) => ({ q, score: String(q.category || '').split('/').map((x) => x.trim().toLowerCase()).filter((x) => cat.includes(x)).length + (q.featured ? 0.5 : 0) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map(({ q }) => q);
};

const caseStudyHtml = (cs) => {
  if (!cs) return '';
  const parts = [['The problem', cs.problem], ['What I built', cs.solution], ['Challenges', cs.challenges], ['Results', cs.results || cs.impact], ['What I learned', cs.learnings]];
  return parts.filter(([, v]) => typeof v === 'string' && v.trim()).map(([h, v]) => `<h2>${h}</h2>${v.split(/\n{2,}/).map((x) => `<p>${esc(x.trim())}</p>`).join('')}`).join('');
};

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
  page({ path: '/work', ...PAGE_SEO['/work'], priority: '0.9',
    body: `<h1>Projects by ${esc(siteConfig.name)}</h1><ul>${projects.map((p) => `<li><a href="/work/${esc(p.slug)}">${esc(p.title)}</a> (${esc(p.year)}) — ${esc(p.description)}</li>`).join('')}</ul>` }),
  page({ path: '/experience', ...PAGE_SEO['/experience'], priority: '0.8',
    body: `<h1>Experience — ${esc(siteConfig.name)}</h1><p>${esc(PAGE_SEO['/experience'].description)}</p><h2>${esc(siteConfig.worksFor.name)}</h2><p>${esc(projects.find((p) => p.slug === 'graymat')?.description || '')}</p><p><a href="/work/graymat">Read the Graymat case study</a> · <a href="/work">All projects</a> · <a href="${esc(siteConfig.cvUrl)}">Download CV</a></p>` }),
  page({ path: '/journey', ...PAGE_SEO['/journey'],
    body: `<h1>My Journey — ${esc(siteConfig.name)}</h1><p>${esc(PAGE_SEO['/journey'].description)}</p><p>${esc(siteConfig.description)}</p><p>See the <a href="/work">projects</a>, the <a href="/experience">work history</a> and the <a href="/achievements">certificates</a>.</p>` }),
  page({ path: '/achievements', ...PAGE_SEO['/achievements'],
    body: `<h1>Achievements — ${esc(siteConfig.name)}</h1><p>${esc(PAGE_SEO['/achievements'].description)}</p><ul>${achievements.map((a) => `<li><strong>${esc(a.title)}</strong> — ${esc(a.issuer)}${a.year ? `, ${esc(a.year)}` : ''}. ${esc(a.description || '')}</li>`).join('')}</ul>` }),
  page({ path: '/writing', ...PAGE_SEO['/writing'],
    body: `<h1>Writing by ${esc(siteConfig.name)}</h1><ul>${writingArticles.map((a) => `<li><a href="/writing/${esc(a.slug)}">${esc(a.title)}</a> — ${esc(a.description)}</li>`).join('')}</ul>` }),
  page({ path: '/contact', ...PAGE_SEO['/contact'], priority: '0.7',
    body: `<h1>Contact ${esc(siteConfig.name)}</h1><p>${esc(PAGE_SEO['/contact'].description)}</p><p>${siteConfig.sameAs.map((u) => `<a href="${esc(u)}" rel="me">${esc(new URL(u).hostname.replace('www.', ''))}</a>`).join(' · ')}</p><p>Before you write, see the <a href="/work">projects</a> and <a href="/experience">experience</a>.</p>` }),
  ...Object.entries(LEGAL).map(([p, doc]) => page({ path: p, ...PAGE_SEO[p], priority: '0.2',
    body: `<h1>${esc(doc.heading)}</h1><p>Last updated ${esc(doc.updated)}</p><p>${esc(doc.intro)}</p>${doc.sections.map(([h, t]) => `<h2>${esc(h)}</h2>${t.map((x) => `<p>${esc(x)}</p>`).join('')}`).join('')}` })),
  ...projects.map((p) => page({
    path: `/work/${p.slug}`,
    ...projectSeo(p),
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
      ...(p.githubUrl ? [{
        '@type': 'SoftwareSourceCode',
        name: p.title,
        description: p.description,
        codeRepository: p.githubUrl,
        programmingLanguage: (p.technologies || []).filter((t) => /script|python|sql|node|react|next/i.test(t)),
        author: { '@id': PERSON_ID },
        url: absolute(`/work/${p.slug}`),
      }] : []),
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Work', path: '/work' }, { name: p.title, path: `/work/${p.slug}` }]),
    ],
    body: `<h1>${esc(p.title)}</h1><p>${esc(p.description)}</p>${caseStudyHtml(p.caseStudy)}<p>Built by <a href="/">${esc(siteConfig.name)}</a>${p.technologies?.length ? ` with ${esc(p.technologies.join(', '))}` : ''}.${p.liveUrl ? ` <a href="${esc(p.liveUrl)}">Live site</a>.` : ''}${p.githubUrl ? ` <a href="${esc(p.githubUrl)}">Source code</a>.` : ''}</p><h2>More projects</h2><ul>${related(p).map((q) => `<li><a href="/work/${esc(q.slug)}">${esc(q.title)}</a> — ${esc(metaDescription(q.description, 120))}</li>`).join('')}</ul>`,
  })),
  ...writingArticles.map((a) => page({
    path: `/writing/${a.slug}`,
    title: a.title,
    description: metaDescription(a.description),
    type: 'article',
    lastmod: parseDate(a.date),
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
    body: `<article><h1>${esc(a.title)}</h1><p>By <a href="/">${esc(siteConfig.name)}</a> · <time datetime="${esc(parseDate(a.date) || '')}">${esc(a.date)}</time>${a.readTime ? ` · ${esc(a.readTime)}` : ''}</p><p>${esc(a.description)}</p>${mdToHtml(a.content)}</article><p>More: <a href="/writing">all articles</a> · <a href="/work">projects</a></p>`,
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
    `  <link rel="canonical" href="${esc(url)}" data-rh="true" />\n    ${jsonLd(schema)}\n  </head>`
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

// ---------- 404.html: Vercel answers unknown addresses with this file and a real 404 status ----------
// Any new route that is not in `routes` above also needs a rewrite in vercel.json.
await writeFile(path.join(dist, '404.html'), template
  .replace(/<title>[^<]*<\/title>/, `<title>Page not found | ${esc(siteConfig.name)}</title>`)
  .replace(/(<meta\s+name="robots"\s+content=")[^"]*/, '$1noindex, follow'), 'utf8');

// ---------- sitemap.xml + robots.txt ----------
const sitemap =
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  routes
    // lastmod only where the real date is known: a build date on every URL teaches Google to ignore it
    .map((r) => `  <url>\n    <loc>${esc(absolute(r.path))}</loc>\n${r.lastmod ? `    <lastmod>${r.lastmod}</lastmod>\n` : ''}    <priority>${r.priority}</priority>\n  </url>`)
    .join('\n') +
  '\n</urlset>\n';
await writeFile(path.join(dist, 'sitemap.xml'), sitemap, 'utf8');
await writeFile(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: ${SITE}/sitemap.xml\n`, 'utf8');

// ---------- llms.txt: a plain summary for AI search engines ----------
const llms = [
  `# ${siteConfig.name} — ${siteConfig.role}`,
  '',
  `> ${siteConfig.seoDescription}`,
  '',
  `${siteConfig.name} works as a Full Stack Engineer at ${siteConfig.worksFor.name} (${siteConfig.worksFor.url}) and is based in ${siteConfig.location.city}, ${siteConfig.location.country}. Skills: ${siteConfig.knowsAbout.join(', ')}.`,
  '',
  '## Pages',
  `- [Home](${SITE}/): overview, featured projects, CV`,
  ...nav.map(([p, n]) => `- [${n}](${absolute(p)}): ${PAGE_SEO[p]?.description || ''}`),
  `- [CV (PDF)](${absolute(siteConfig.cvUrl)})`,
  '',
  '## Projects',
  ...projects.map((p) => `- [${p.title}](${absolute(`/work/${p.slug}`)}) (${p.year}): ${metaDescription(p.description, 200)}${p.githubUrl ? ` Code: ${p.githubUrl}` : ''}`),
  '',
  '## Writing',
  ...writingArticles.map((a) => `- [${a.title}](${absolute(`/writing/${a.slug}`)}) (${a.date}): ${a.description}`),
  '',
  '## Profiles',
  ...siteConfig.sameAs.map((u) => `- ${u}`),
  '',
].join('\n');
await writeFile(path.join(dist, 'llms.txt'), llms, 'utf8');

console.log(`[prerender-meta] ${SITE}: wrote ${routes.length} route HTML files, sitemap.xml, robots.txt`);
