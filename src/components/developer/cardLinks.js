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
