// Helpers every style shares. Everything is worked out from the frame number, so any frame can be drawn on its own.
export const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const clamp = (x) => Math.max(0, Math.min(1, x));
export const ramp = (f, at, len = 10) => 1 - (1 - clamp((f - at) / len)) ** 3;
export const last = (list, f) => [...list].reverse().find((n) => f >= n.at);
export const talkOf = (s, who) => (s.voice ?? []).filter((v) => v.who === who).map((v) => [v.at, v.at + v.len]);
export const box = (l, t, w, h) => `position:absolute;left:${l}px;top:${t}px;width:${w}px;height:${h}px`;
export const mid = 'display:flex;align-items:center;justify-content:center;text-align:center';
export const svg = (inner, w = 1080, h = 1920) => `<svg width="${w}" height="${h}" style="position:absolute;left:0;top:0;overflow:visible">${inner}</svg>`;

// Pops in with a small bounce.
export const pop = (f, at, style, inner) => {
  if (f < at) return '';
  const t = (f - at) / 30, w0 = Math.sqrt(190), z = 13 / (2 * w0), wd = w0 * Math.sqrt(1 - z * z);
  const s = 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + (z * w0 / wd) * Math.sin(wd * t));
  return `<div style="${style};transform:scale(${0.6 + 0.4 * s});opacity:${Math.min(1, (f - at + 1) / 4)}">${inner}</div>`;
};

// The largest size at which text fits a box, and where its lines break. advance gives a character's width at size 1.
export const fit = (text, {w, h, max, lead = 1.1, advance}) => {
  const words = String(text ?? '').split(/\s+/), width = (t) => [...t].reduce((a, c) => a + advance(c), 0);
  for (let size = max; ; size -= 2) {
    const lines = [];
    for (const word of words) {
      const joined = lines.length ? `${lines.at(-1)} ${word}` : word;
      if (lines.length && width(joined) * size <= w) lines[lines.length - 1] = joined; else lines.push(word);
    }
    if (size <= 20 || (lines.length * size * lead <= h && lines.every((l) => width(l) * size <= w))) return {size, lines};
  }
};

// Character widths of the Anton font at size 1, which are far from even. Capitals only.
const anton = {' ': 0.23, I: 0.24, '.': 0.24, ',': 0.25, '!': 0.24, ':': 0.25, "'": 0.22, '-': 0.32, 1: 0.34, M: 0.76, W: 0.72};
export const antonAdvance = (c) => anton[c] ?? 0.51;

// The caption being spoken now. It is left out when the screen already says the same thing.
const bare = (t) => String(t ?? '').toLowerCase().replace(/[^a-z0-9₹]+/g, ' ').trim();
export const captionNow = (s, f) => {
  const v = (s.voice ?? []).find((v) => v.show && f >= v.at - 2 && f < v.at + v.len + 5);
  if (!v) return '';
  const shown = [`${s.line1} ${s.line2}`, s.question, s.answer, `${s.stamp?.big} ${s.stamp?.small}`, `${s.lead} ${s.term}`, s.lines?.join(' '), s.cta, s.title].map(bare);
  return shown.some((t) => t && t.includes(bare(v.show))) ? '' : v.show;
};
