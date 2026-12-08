import { SIZE, drawHiker } from './drawHiker';

// Ahmed indoors: drawn off screen, tinted to the scene, then given a warm rim light
export const createSprite = () => {
  const body = document.createElement('canvas');
  const edge = document.createElement('canvas');
  const bg = body.getContext('2d');
  const eg = edge.getContext('2d');

  // sx, sy: where his feet are on screen. shade: how dark it is around him, 0–1
  return (g, { dpr, z, sx, sy, x, face, t, look = 0, stand, ground, shade }) => {
    const scale = z * 1.12;
    const res = Math.max(scale, 0.35) * dpr;
    const px = Math.ceil(SIZE * res);
    if (body.width !== px) {
      body.width = body.height = px;
      edge.width = edge.height = px;
    }
    const dir = face < 0 ? -1 : 1;
    bg.setTransform(1, 0, 0, 1, 0, 0);
    bg.globalCompositeOperation = 'source-over';
    bg.clearRect(0, 0, px, px);
    bg.setTransform(res * dir * Math.max(0.15, Math.abs(face)), 0, 0, res, px / 2, px * 0.72);
    drawHiker(bg, x, dir, t, look, { ground, indoors: true, stand });
    bg.setTransform(1, 0, 0, 1, 0, 0);
    bg.globalCompositeOperation = 'source-atop';
    bg.fillStyle = `rgba(16,14,40,${shade})`;
    bg.fillRect(0, 0, px, px);
    eg.globalCompositeOperation = 'copy';
    eg.drawImage(body, 0, 0);
    eg.globalCompositeOperation = 'destination-out';
    eg.drawImage(body, -1.5 * res, 1.2 * res);
    eg.globalCompositeOperation = 'source-in';
    eg.fillStyle = '#ffe2b0';
    eg.fillRect(0, 0, px, px);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const size = SIZE * scale;
    g.drawImage(body, sx - size / 2, sy - size * 0.72, size, size);
    g.globalAlpha = 0.7;
    g.drawImage(edge, sx - size / 2, sy - size * 0.72, size, size);
    g.globalAlpha = 1;
  };
};
