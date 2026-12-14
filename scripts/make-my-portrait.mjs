// Draws my own swap-card portrait in the same style the site uses for
// visitors, and saves it as public/assets/personal/ahmed-portrait.webp.
//
//   AI_GATEWAY_API_KEY=... node scripts/make-my-portrait.mjs [photo]   (Vercel AI Gateway, free monthly credit)
//   GEMINI_API_KEY=... node scripts/make-my-portrait.mjs [photo]       (Google directly, needs billing)
//
// Needs ffmpeg on PATH for the webp step. Run it again for a different take.
import { readFileSync, writeFileSync, unlinkSync } from 'fs';
import { execFileSync } from 'child_process';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const gateway = process.env.AI_GATEWAY_API_KEY;
const key = process.env.GEMINI_API_KEY;
if (!gateway && !key) {
  console.error('Set AI_GATEWAY_API_KEY or GEMINI_API_KEY first.');
  process.exit(1);
}
// Same models as the backend (Gemini 3.1 Flash Image)
const model = gateway
  ? process.env.GATEWAY_IMAGE_MODEL || 'google/gemini-3.1-flash-image-preview'
  : process.env.GEMINI_IMAGE_MODEL || 'gemini-3.1-flash-image';
const photoPath = process.argv[2] || join(root, 'public/assets/personal/ahmedRazaPhoto-clean.jpg');
const out = join(root, 'public/assets/personal/ahmed-portrait.webp');

// Same words as the backend's portrait.controller.ts, so mine matches the wall
const PROMPT = [
  'Redraw the person in this photo as a flat vector illustration portrait.',
  'Head and shoulders, facing forward, centred, square format.',
  'Keep their real likeness: face shape, hairstyle and hair colour, facial hair, glasses if any, skin tone, expression and the clothes they wear.',
  'Clean flat colour shapes with soft, slightly darker outlines and minimal shading, like a modern editorial illustration.',
  'Plain solid background in warm off-white (#efe9dc). No text, no logos, no frame, no extra people.',
].join(' ');

const mime = photoPath.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';
const b64 = readFileSync(photoPath).toString('base64');
let data;
if (gateway) {
  const r = await fetch('https://ai-gateway.vercel.sh/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${gateway}` },
    body: JSON.stringify({
      model,
      stream: false,
      modalities: ['text', 'image'],
      messages: [{ role: 'user', content: [{ type: 'text', text: PROMPT }, { type: 'image_url', image_url: { url: `data:${mime};base64,${b64}` } }] }],
    }),
  });
  const json = await r.json().catch(() => ({}));
  if (!r.ok) {
    console.error('Gateway error:', r.status, json?.error?.message || JSON.stringify(json).slice(0, 300));
    process.exit(1);
  }
  const url = json?.choices?.[0]?.message?.images?.find((i) => i?.image_url?.url)?.image_url?.url;
  data = url?.split(',')[1];
} else {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      contents: [{ parts: [{ text: PROMPT }, { inlineData: { mimeType: mime, data: b64 } }] }],
      generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: '1:1', imageSize: '1K' } },
    }),
  });
  const json = await r.json().catch(() => ({}));
  if (!r.ok) {
    console.error('Gemini error:', r.status, json?.error?.message);
    process.exit(1);
  }
  data = json?.candidates?.[0]?.content?.parts?.find((p) => p?.inlineData?.data)?.inlineData?.data;
}
if (!data) {
  console.error('No image came back.');
  process.exit(1);
}
const tmp = join(root, 'public/assets/personal/.ahmed-portrait-raw.png');
writeFileSync(tmp, Buffer.from(data, 'base64'));
execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', tmp, '-vf', 'scale=640:640:force_original_aspect_ratio=increase,crop=640:640', '-quality', '88', out]);
unlinkSync(tmp);
console.log('Saved', out);
