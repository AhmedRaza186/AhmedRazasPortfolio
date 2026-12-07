import { useCallback } from 'react';

/** Animated TV snow drawn on a small canvas and scaled up (cheap, looks right). */
export const useStatic = (canvasRef) =>
  useCallback(
    (ms = 420) => {
      const c = canvasRef.current;
      if (!c) return;
      const g = c.getContext('2d');
      const w = (c.width = 160);
      const h = (c.height = 100);
      const img = g.createImageData(w, h);
      const end = performance.now() + ms;
      c.style.opacity = '1';
      const frame = (t) => {
        for (let i = 0; i < img.data.length; i += 4) {
          const v = (Math.random() * 255) | 0;
          img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
          img.data[i + 3] = 255;
        }
        g.putImageData(img, 0, 0);
        if (t < end) requestAnimationFrame(frame);
        else c.style.opacity = '0';
      };
      requestAnimationFrame(frame);
    },
    [canvasRef]
  );
