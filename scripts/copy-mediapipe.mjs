// Copies the MediaPipe vision wasm runtime into public/ so the face scan on
// the developer swap cards loads it from this site, not a CDN.
import { copyFileSync, mkdirSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'node_modules/@mediapipe/tasks-vision/wasm');
const out = join(root, 'public/mediapipe/wasm');
mkdirSync(out, { recursive: true });
for (const f of ['vision_wasm_internal.js', 'vision_wasm_internal.wasm']) copyFileSync(join(src, f), join(out, f));
console.log('[mediapipe] wasm copied to public/mediapipe/wasm');
