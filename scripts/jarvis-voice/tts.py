"""Records Jarvis's lines with Kokoro (voice am_michael, same as the walkthrough videos).

    <python with kokoro_onnx> scripts/jarvis-voice/tts.py [path/to/kokoro/models]

Reads scripts/jarvis-voice/texts.json (from collect.mjs), writes
public/assets/jarvis/<key>.mp3 for every new sentence, removes clips that are
no longer used, and writes public/assets/jarvis/manifest.json {key: seconds}.
Needs ffmpeg on PATH.
"""
import json, os, subprocess, sys, tempfile
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(ROOT, 'public', 'assets', 'jarvis')
MODELS = sys.argv[1] if len(sys.argv) > 1 else 'D:/editing-assets/models/kokoro/'
VOICE, SPEED = 'am_michael', 1.0
# How to read names aloud
SAY = {'GSAP': 'Gee-sap', 'Three.js': 'Three J S', 'Node.js': 'Node J S', 'Next.js': 'Next J S', 'Socket.io': 'Socket I O',
       'Auto-QA': 'Auto Q A', 'Elyscents': 'Ely-scents', 'HTML': 'H T M L', 'CSS': 'C S S', 'MERN': 'Mern', 'REST APIs': 'Rest A P Is',
       'API': 'A P I', 'UI': 'U I', 'AI': 'A I', 'COD': 'C O D', 'POS': 'P O S', 'MCP': 'M C P', 'PostgreSQL': 'Postgres', 'CV': 'C V'}

texts = json.load(open(os.path.join(HERE, 'texts.json'), encoding='utf8'))
os.makedirs(OUT, exist_ok=True)
man_path = os.path.join(OUT, 'manifest.json')
manifest = json.load(open(man_path, encoding='utf8')) if os.path.exists(man_path) else {}

k = None
keep = {}
for item in texts:
    key, text = item['key'], item['text']
    mp3 = os.path.join(OUT, f'{key}.mp3')
    if key in manifest and os.path.exists(mp3):
        keep[key] = manifest[key]
        continue
    k = k or Kokoro(os.path.join(MODELS, 'kokoro-v1.0.onnx'), os.path.join(MODELS, 'voices-v1.0.bin'))
    spoken = text
    for a, b in sorted(SAY.items(), key=lambda kv: -len(kv[0])):
        spoken = spoken.replace(a, b)
    audio, rate = k.create(spoken, voice=VOICE, speed=SPEED, lang='en-us')
    loud = np.flatnonzero(np.abs(audio) > 0.01)
    if len(loud):
        audio = audio[max(0, loud[0] - 600): loud[-1] + 2400]
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as tmp:
        wav = tmp.name
    sf.write(wav, audio, rate)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-ac', '1', '-ar', '24000', '-b:a', '48k', mp3], check=True)
    os.remove(wav)
    keep[key] = round(len(audio) / rate, 2)
    print(f'{keep[key]:5.1f}s  {text[:70]}')

for f in os.listdir(OUT):
    if f.endswith('.mp3') and f[:-4] not in keep:
        os.remove(os.path.join(OUT, f))
json.dump(keep, open(man_path, 'w', encoding='utf8'), indent=0)
total = sum(os.path.getsize(os.path.join(OUT, f'{x}.mp3')) for x in keep)
print(f'{len(keep)} clips, {sum(keep.values()):.0f}s of voice, {total / 1e6:.1f} MB')
