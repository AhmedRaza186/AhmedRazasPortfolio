// The username inside a pasted profile link
export const handle = {
  github: (v) => v.match(/github\.com\/([A-Za-z0-9-]{1,39})(?=$|[/?#\s])/i)?.[1],
  linkedin: (v) => v.match(/linkedin\.com\/in\/([^/?#\s]+)/i)?.[1],
  instagram: (v) => (v.trim().startsWith('@') ? v.trim().slice(1) : v.match(/instagram\.com\/([^/?#\s]+)/i)?.[1]),
};

// Small seeded random, so a brick or a poster always looks the same
export const seeded = (seed) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
export const hashOf = (s) => [...String(s)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;

// A square from the photo (a little above centre, where faces are), 720 px at
// most. Re-encoding also drops the location data phones write into photos.
export const squarePhoto = (file) =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const { naturalWidth: w, naturalHeight: h } = img;
      const side = Math.min(w, h);
      const out = Math.min(720, side);
      const cv = document.createElement('canvas');
      cv.width = out;
      cv.height = out;
      const ctx = cv.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, out, out);
      ctx.drawImage(img, (w - side) / 2, (h - side) * 0.35, side, side, 0, 0, out, out);
      URL.revokeObjectURL(url);
      resolve(cv.toDataURL('image/jpeg', 0.86));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Couldn't read that image. Try a JPG or PNG."));
    };
    img.src = url;
  });

// One seamless tile of running-bond brick, painted on a canvas
export const brickTile = () => {
  const W = 1024, H = 576, BW = 128, BH = 48, M = 6;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const c = cv.getContext('2d');
  const rnd = seeded(186);
  c.fillStyle = '#4b403a';
  c.fillRect(0, 0, W, H);
  for (let r = 0; r < H / BH; r++) {
    for (let k = 0; k < W / BW; k++) {
      const burnt = rnd() < 0.14;
      const hue = 11 + rnd() * 8;
      const sat = burnt ? 20 : 34 + rnd() * 12;
      const lit = burnt ? 22 + rnd() * 5 : 31 + rnd() * 9;
      const x = k * BW + (r % 2 ? BW / 2 : 0) + M / 2 + (rnd() - 0.5) * 2;
      const y = r * BH + M / 2 + (rnd() - 0.5) * 1.5;
      const w = BW - M - rnd() * 2;
      const h = BH - M - rnd() * 1.5;
      const chips = Array.from({ length: 5 }, () => [rnd() * w, rnd() * h, 2 + rnd() * 14, 1 + rnd() * 4, rnd() - 0.5]);
      // a brick over the right edge is painted again on the left, so the tile repeats
      for (const ox of x + w > W ? [0, -W] : [0]) {
        const X = x + ox;
        c.fillStyle = 'rgba(0,0,0,.35)';
        c.beginPath(); c.roundRect(X + 1, y + 2.5, w, h, 3); c.fill();
        c.fillStyle = `hsl(${hue} ${sat}% ${lit}%)`;
        c.beginPath(); c.roundRect(X, y, w, h, 3); c.fill();
        c.save(); c.clip();
        chips.forEach(([a, b, cw, ch, d]) => {
          c.fillStyle = d > 0 ? `rgba(255,225,200,${d * 0.16})` : `rgba(0,0,0,${-d * 0.3})`;
          c.beginPath(); c.ellipse(X + a, y + b, cw, ch, d, 0, 7); c.fill();
        });
        c.fillStyle = 'rgba(255,230,210,.13)'; c.fillRect(X, y, w, 1.5);
        c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(X, y + h - 2, w, 2);
        c.restore();
      }
    }
  }
  // grain over bricks and mortar
  const px = c.getImageData(0, 0, W, H);
  for (let i = 0; i < px.data.length; i += 4) {
    const n = (rnd() - 0.5) * 26;
    px.data[i] += n; px.data[i + 1] += n; px.data[i + 2] += n;
  }
  c.putImageData(px, 0, 0);
  return new Promise((ok) => cv.toBlob((b) => ok(b ? URL.createObjectURL(b) : ''), 'image/webp', 0.86));
};
