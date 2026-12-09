// Collects every sentence Jarvis can read from the site, so it can be pre-recorded.
//
//   1. npx vite build && npx vite preview --port 4789
//   2. PLAYWRIGHT=<path to a playwright package> node scripts/jarvis-voice/collect.mjs [http://127.0.0.1:4789]
//   3. <kokoro python> scripts/jarvis-voice/tts.py
//
// Opens each page with each persona (API calls are answered locally), reads all
// data-jarvis-explain texts, adds the fixed lines from lines.js and writes
// scripts/jarvis-voice/texts.json as [{ key, text }].
import { writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { projects } from '../../src/data/projects.js';
import { writingArticles } from '../../src/data/writing.js';
import { allFixedLines } from '../../src/components/jarvis/lines.js';
import { voiceKey, normalize } from '../../src/components/jarvis/voice.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const base = process.argv[2] || 'http://127.0.0.1:4789';

const pages = ['/', '/work', '/experience', '/achievements', '/journey', '/contact', '/writing'];
const personas = ['client', 'recruiter', 'developer', 'explorer'];
const visits = [
  ...pages.flatMap((p) => personas.map((who) => `${p}?for=${who}`)),
  ...projects.map((p) => `/work/${p.slug}?for=explorer`),
  ...writingArticles.map((a) => `/writing/${a.slug}?for=explorer`),
];

const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' });
await page.route('**/api/**', (r) => r.fulfill({ json: { success: true, country: 'PK' } }));

const texts = new Set(allFixedLines().map(normalize));
for (const url of visits) {
  await page.goto(base + url, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2500);
  // scroll through so lazy sections mount
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 700) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
  });
  const found = await page.$$eval('[data-jarvis-explain]', (els) => els.map((e) => e.getAttribute('data-jarvis-explain')));
  found.filter(Boolean).forEach((t) => texts.add(t.replace(/\s+/g, ' ').trim()));
  console.log(url.padEnd(48), found.length, 'notes');
}
await browser.close();

const out = [...texts].filter(Boolean).map((text) => ({ key: voiceKey(text), text }));
await writeFile(path.join(here, 'texts.json'), JSON.stringify(out, null, 2) + '\n');
console.log(`${out.length} sentences -> scripts/jarvis-voice/texts.json`);
