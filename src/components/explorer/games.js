/*
 * What the arcade machine in the room can play. To add a game, write one object and put it in
 * GAMES. The machine, its buttons and the plain version of the page pick it up by themselves.
 *
 *   { id, title, how, slug?, start() -> state, pads(state) -> [{ id, label, x, y, w, h }],
 *     press(state, padId) -> state, tick?(state) -> state | null, draw(g, state, t) }
 *
 * The screen is W x H. `pads` are the touchable areas in those units; `draw` paints them.
 * `tick` runs after `wait` ms when a state carries one: that is how the computer takes its turn.
 * `slug` links to the original in /work.
 */
export const W = 1000;
export const H = 840;

const INK = '#f4efe3';
const DIM = 'rgba(244,239,227,.45)';
const BLUE = '#7d97ff';
const GOLD = '#ffc53d';
const font = (px, w = 600) => `${w} ${px}px "Inter Tight", Inter, sans-serif`;
const text = (g, s, x, y, px, color = INK, align = 'center', w) => {
  g.font = font(px, w);
  g.fillStyle = color;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillText(s, x, y);
};
const button = (g, p, color, ink = '#14151d') => {
  g.fillStyle = color;
  g.beginPath();
  g.roundRect(p.x, p.y, p.w, p.h, 22);
  g.fill();
  text(g, p.face || p.label, p.x + p.w / 2, p.y + p.h / 2 + 3, 46, ink);
};
const AGAIN = { id: 'again', label: 'Play again', x: 330, y: 720, w: 340, h: 92 };

/* Tic Tac Toe. The computer wins or blocks when it can, otherwise it plays anywhere, so it can be beaten. */
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const won = (b, who) => LINES.find((l) => l.every((i) => b[i] === who));
const CELL = 186;
const cellAt = (i) => ({ x: 221 + (i % 3) * CELL, y: 124 + Math.floor(i / 3) * CELL });
const settle = (s) => {
  const line = won(s.b, 'X') || won(s.b, 'O');
  if (line) return { ...s, line, over: s.b[line[0]] === 'X' ? 'You win.' : 'The machine wins.', wait: 0 };
  return s.b.every(Boolean) ? { ...s, over: 'A draw.', wait: 0 } : s;
};
const ticTacToe = {
  id: 'ttt',
  title: 'Tic Tac Toe',
  how: 'You are X. Three in a row wins.',
  slug: 'tic-tac-toe',
  start: () => ({ b: Array(9).fill(''), turn: 'X' }),
  pads: (s) => (s.over ? [AGAIN] : s.b.flatMap((v, i) => (v ? [] : [{ id: i, label: `Row ${Math.floor(i / 3) + 1}, column ${(i % 3) + 1}`, ...cellAt(i), w: CELL, h: CELL }]))),
  press: (s, id) => {
    if (id === 'again') return ticTacToe.start();
    if (s.turn !== 'X' || s.over || s.b[id]) return s;
    const b = [...s.b];
    b[id] = 'X';
    return settle({ b, turn: 'O', wait: 520 });
  },
  tick: (s) => {
    const free = s.b.flatMap((v, i) => (v ? [] : [i]));
    const take = (who) => free.find((i) => won(s.b.map((v, k) => (k === i ? who : v)), who));
    const at = take('O') ?? take('X') ?? (s.b[4] || Math.random() < 0.4 ? free[Math.floor(Math.random() * free.length)] : 4);
    const b = [...s.b];
    b[at] = 'O';
    return settle({ b, turn: 'X' });
  },
  draw: (g, s) => {
    text(g, s.over || (s.turn === 'X' ? 'Your turn' : 'Thinking…'), W / 2, 66, 50, s.over ? GOLD : INK);
    g.strokeStyle = 'rgba(244,239,227,.3)';
    g.lineWidth = 7;
    g.lineCap = 'round';
    const a = cellAt(0);
    for (const k of [1, 2]) {
      g.beginPath();
      g.moveTo(a.x + CELL * k, a.y + 8);
      g.lineTo(a.x + CELL * k, a.y + CELL * 3 - 8);
      g.moveTo(a.x + 8, a.y + CELL * k);
      g.lineTo(a.x + CELL * 3 - 8, a.y + CELL * k);
      g.stroke();
    }
    s.b.forEach((v, i) => {
      if (!v) return;
      const c = cellAt(i);
      const x = c.x + CELL / 2;
      const y = c.y + CELL / 2;
      g.lineWidth = 20;
      g.globalAlpha = s.line && !s.line.includes(i) ? 0.3 : 1;
      g.strokeStyle = v === 'X' ? GOLD : BLUE;
      g.beginPath();
      if (v === 'X') {
        g.moveTo(x - 46, y - 46);
        g.lineTo(x + 46, y + 46);
        g.moveTo(x + 46, y - 46);
        g.lineTo(x - 46, y + 46);
      } else g.arc(x, y, 50, 0, 7);
      g.stroke();
      g.globalAlpha = 1;
    });
    if (s.over) button(g, AGAIN, GOLD);
  },
};

/* Roll Clash: add up rolls and bank them, but a 1 loses the round. */
const GOAL = 30;
const die = () => 1 + Math.floor(Math.random() * 6);
const ROLL = { id: 'roll', label: 'Roll the dice', face: 'Roll', x: 190, y: 690, w: 290, h: 100 };
const HOLD = { id: 'hold', label: 'Keep the points', face: 'Keep', x: 520, y: 690, w: 290, h: 100 };
const DOTS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const roll = (s) => {
  const d = die();
  const me = s.turn === 0;
  if (d === 1) return { ...s, d, n: s.n + 1, pot: 0, turn: 1 - s.turn, say: me ? 'A 1. You lose the round.' : 'It rolled a 1. Your turn.', wait: me ? 1300 : 0 };
  return { ...s, d, n: s.n + 1, pot: s.pot + d, say: me ? 'Roll again, or keep it?' : 'The machine is rolling…', wait: me ? 0 : 900 };
};
const keep = (s) => {
  const score = [...s.score];
  score[s.turn] += s.pot;
  if (score[s.turn] >= GOAL) return { ...s, score, pot: 0, over: s.turn === 0 ? 'You win.' : 'The machine wins.', wait: 0 };
  return { ...s, score, pot: 0, turn: 1 - s.turn, say: s.turn === 0 ? 'The machine is rolling…' : 'It kept its points. Your turn.', wait: s.turn === 0 ? 1000 : 0 };
};
const rollClash = {
  id: 'roll',
  title: 'Roll Clash',
  how: `First to ${GOAL}. Roll as often as you dare, but a 1 loses the round.`,
  slug: 'roll-clash',
  start: () => ({ score: [0, 0], pot: 0, turn: 0, d: 5, n: 0, say: 'Your turn' }),
  pads: (s) => (s.over ? [AGAIN] : s.turn === 0 ? (s.pot ? [ROLL, HOLD] : [ROLL]) : []),
  press: (s, id) => (id === 'again' ? rollClash.start() : s.over || s.turn !== 0 ? s : id === 'roll' ? roll(s) : s.pot ? keep(s) : s),
  tick: (s) => (s.pot >= 9 || s.score[1] + s.pot >= GOAL ? keep(s) : roll(s)),
  draw: (g, s) => {
    text(g, s.over || s.say, W / 2, 66, 46, s.over ? GOLD : INK);
    ['You', 'Machine'].forEach((n, i) => {
      const x = i ? 830 : 170;
      const on = s.turn === i && !s.over;
      text(g, n, x, 250, 38, on ? INK : DIM);
      text(g, String(s.score[i]), x, 360, 130, i ? BLUE : GOLD);
      if (on && s.pot) text(g, `+${s.pot}`, x, 470, 56, INK);
    });
    g.save();
    g.translate(W / 2, 370);
    g.rotate(((s.n * 37) % 24 - 12) * 0.012);
    g.fillStyle = s.d === 1 && s.n ? '#ff7a6b' : INK;
    g.beginPath();
    g.roundRect(-125, -125, 250, 250, 44);
    g.fill();
    g.fillStyle = '#14151d';
    DOTS[s.d].forEach((k) => {
      g.beginPath();
      g.arc(((k % 3) - 1) * 68, (Math.floor(k / 3) - 1) * 68, 23, 0, 7);
      g.fill();
    });
    g.restore();
    if (s.over) return button(g, AGAIN, GOLD);
    g.globalAlpha = s.turn === 0 ? 1 : 0.3;
    button(g, ROLL, GOLD);
    if (!s.pot || s.turn) g.globalAlpha = 0.3;
    button(g, HOLD, BLUE);
    g.globalAlpha = 1;
  },
};

/* Guess My Number, 1 to 20 */
const guess = {
  id: 'guess',
  title: 'Guess My Number',
  how: 'It picked a number from 1 to 20. You have five tries.',
  slug: 'guess-my-number',
  start: () => ({ n: 1 + Math.floor(Math.random() * 20), left: 5, tried: {}, say: 'Pick a number' }),
  pads: (s) => (s.over ? [AGAIN] : Array.from({ length: 20 }, (_, i) => ({ id: i + 1, label: String(i + 1), x: 90 + (i % 5) * 168, y: 150 + Math.floor(i / 5) * 138, w: 148, h: 118 })).filter((p) => !s.tried[p.id])),
  press: (s, id) => {
    if (id === 'again') return guess.start();
    if (s.over || s.tried[id]) return s;
    const tried = { ...s.tried, [id]: id === s.n ? 'hit' : 'miss' };
    const left = s.left - 1;
    if (id === s.n) return { ...s, tried, left, over: 'You found it.' };
    if (!left) return { ...s, tried: { ...tried, [s.n]: 'hit' }, left, over: `It was ${s.n}.` };
    return { ...s, tried, left, say: `${id} is too ${id > s.n ? 'high' : 'low'}. ${left} ${left === 1 ? 'try' : 'tries'} left` };
  },
  draw: (g, s) => {
    text(g, s.over || s.say, W / 2, 66, 48, s.over ? GOLD : INK);
    for (let i = 0; i < 20; i++) {
      const x = 90 + (i % 5) * 168;
      const y = 150 + Math.floor(i / 5) * 138;
      const t = s.tried[i + 1];
      g.fillStyle = t === 'hit' ? GOLD : t ? 'rgba(244,239,227,.06)' : 'rgba(244,239,227,.16)';
      g.beginPath();
      g.roundRect(x, y, 148, 118, 20);
      g.fill();
      text(g, String(i + 1), x + 74, y + 62, 50, t === 'hit' ? '#14151d' : t ? 'rgba(244,239,227,.25)' : INK);
    }
    if (s.over) button(g, AGAIN, GOLD);
  },
};

export const GAMES = [ticTacToe, rollClash, guess];

/** Paints the whole screen: background, the game, faint scan lines. */
export const paint = (g, game, state) => {
  g.fillStyle = '#14151d';
  g.fillRect(0, 0, W, H);
  g.save();
  game.draw(g, state);
  g.restore();
  g.fillStyle = 'rgba(0,0,0,.13)';
  for (let y = 0; y < H; y += 6) g.fillRect(0, y, W, 2);
};
