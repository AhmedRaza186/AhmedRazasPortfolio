const FACES = [
  { id: "idle", label: "Idle" },
  { id: "happy", label: "Happy" },
  { id: "blink", label: "Blink" },
  { id: "thinking", label: "Thinking" },
  { id: "listening", label: "Listening" },
  { id: "speaking", label: "Speaking" },
  { id: "looking", label: "Looking" },
  { id: "curious", label: "Curious" },
  { id: "cheeky", label: "Cheeky" },
  { id: "surprised", label: "Surprised" },
  { id: "dizzy", label: "Dizzy" },
  { id: "sad", label: "Sad" },
  { id: "love", label: "Love" },
  { id: "sleepy", label: "Sleepy" },
  { id: "wink", label: "Wink" },
  { id: "bloom", label: "Bloom" }
];
const BLINKABLE = /* @__PURE__ */ new Set(["idle", "looking", "curious", "sad", "speaking", "wink"]);
const canBlink = (f) => BLINKABLE.has(f);
const lazyPath = (d) => {
  let p = null;
  return () => p ??= new Path2D(d);
};
const HEART = lazyPath("M0 9 C-14 -1 -12 -19 0 -9 C12 -19 14 -1 0 9 Z");
const SPARK = lazyPath("M0 -9 L2.5 -2.5 L9 0 L2.5 2.5 L0 9 L-2.5 2.5 L-9 0 L-2.5 -2.5 Z");
const CROSS = lazyPath("M-8 -8 L8 8 M8 -8 L-8 8");
function pill(c, x, y, w, h) {
  c.beginPath();
  c.roundRect(x, y, w, h, w / 2);
  c.fill();
}
function line(c, d, w) {
  c.lineWidth = w;
  c.stroke(new Path2D(d));
}
function blinkWrap(c, b, fn) {
  c.save();
  c.translate(0, 91);
  c.scale(1, Math.max(b, 0.08));
  c.translate(0, -91);
  fn();
  c.restore();
}
function drawFace(c, face, t, blink, col, a) {
  c.fillStyle = col.eye;
  c.strokeStyle = col.eye;
  c.lineCap = "round";
  c.lineJoin = "round";
  c.globalAlpha = a;
  switch (face) {
    case "idle":
      blinkWrap(c, blink, () => {
        pill(c, 73, 78, 14, 26);
        pill(c, 113, 78, 14, 26);
      });
      break;
    case "happy":
      line(c, "M68 98 Q80 80 92 98 M108 98 Q120 80 132 98", 7);
      break;
    case "blink":
      line(c, "M70 92 L90 92 M110 92 L130 92", 7);
      break;
    case "thinking":
      for (let i = 0; i < 3; i++) {
        c.globalAlpha = a * (0.25 + 0.75 * Math.max(0, Math.sin(t * 5 - i * 0.9)));
        c.beginPath();
        c.arc(78 + i * 22, 92, 7, 0, Math.PI * 2);
        c.fill();
      }
      break;
    case "listening":
      for (let i = 0; i < 8; i++) {
        const h = 8 + 34 * Math.abs(Math.sin(t * 7 + i * 1.3)) * (0.55 + 0.45 * Math.sin(t * 2.3 + i));
        pill(c, 63 + i * 10, 92 - h / 2, 6, h);
      }
      break;
    case "speaking":
      blinkWrap(c, blink, () => {
        pill(c, 73, 72, 14, 22);
        pill(c, 113, 72, 14, 22);
      });
      c.beginPath();
      c.ellipse(100, 111, 9, 2 + 4 * Math.abs(Math.sin(t * 11)), 0, 0, Math.PI * 2);
      c.fill();
      break;
    case "looking": {
      const o = Math.sin(t * 0.7) * 2;
      blinkWrap(c, blink, () => {
        pill(c, 93 + o, 80, 14, 24);
        pill(c, 125 + o, 80, 14, 24);
      });
      break;
    }
    case "curious":
      blinkWrap(c, blink, () => {
        pill(c, 73, 82, 14, 22);
        pill(c, 113, 74, 14, 30);
      });
      line(c, "M110 62 Q120 55 131 62", 5);
      break;
    case "cheeky":
      line(c, "M72 82 L88 92 L72 102 M128 82 L112 92 L128 102", 7);
      break;
    case "surprised": {
      const s = 1 + 0.06 * Math.sin(t * 10);
      c.lineWidth = 6;
      for (const x of [80, 120]) {
        c.beginPath();
        c.arc(x, 90, 11 * s, 0, Math.PI * 2);
        c.stroke();
      }
      break;
    }
    case "dizzy":
      c.lineWidth = 6;
      for (const x of [80, 120]) {
        c.save();
        c.translate(x, 92);
        c.rotate(t * 3);
        c.stroke(CROSS());
        c.restore();
      }
      break;
    case "sad":
      blinkWrap(c, blink, () => {
        pill(c, 73, 88, 14, 18);
        pill(c, 113, 88, 14, 18);
      });
      line(c, "M68 78 L88 70 M112 70 L132 78", 5);
      break;
    case "love": {
      const s = 1 + 0.1 * Math.max(0, Math.sin(t * 8));
      for (const x of [80, 120]) {
        c.save();
        c.translate(x, 94);
        c.scale(s, s);
        c.fill(HEART());
        c.restore();
      }
      break;
    }
    case "sleepy": {
      line(c, "M70 96 Q80 101 90 96 M110 96 Q120 101 130 96", 6);
      const p = t * 0.6 % 1;
      c.globalAlpha = a * (1 - p);
      c.font = "bold 16px sans-serif";
      c.fillText("z", 134 + p * 6, 74 - p * 18);
      break;
    }
    case "wink":
      blinkWrap(c, blink, () => pill(c, 73, 78, 14, 26));
      line(c, "M108 96 Q120 82 132 96", 7);
      break;
    case "bloom": {
      c.strokeStyle = col.bloom;
      line(c, "M68 98 Q80 80 92 98 M108 98 Q120 80 132 98", 7);
      c.fillStyle = col.accent;
      const sparks = [
        [142, 64, 0],
        [60, 114, 1.7]
      ];
      for (const [x, y, ph] of sparks) {
        const s = 0.5 + 0.5 * Math.abs(Math.sin(t * 3 + ph));
        c.save();
        c.translate(x, y);
        c.scale(s, s);
        c.fill(SPARK());
        c.restore();
      }
      break;
    }
  }
  c.globalAlpha = 1;
}
export {
  FACES,
  canBlink,
  drawFace
};
