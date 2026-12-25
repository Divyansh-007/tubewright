// The "clip" scene: your own video or picture, with words on top. The file itself plays under this drawing, through a clear window.
import {captionNow, last, svg} from './styles/kit.js';
import {C, O, board, words} from './styles/cartoon-parts.js';
import {place} from './styles/places.js';

// Where the clip sits. "full" covers the frame, "card" shows all of it with the title above.
export const clipBox = (s, wide) => {
  const W = wide ? 1920 : 1080, H = wide ? 1080 : 1920;
  if (s.fit === 'full') return {x: 0, y: 0, w: W, h: H, full: true};
  const area = wide ? {x: 180, y: 170, w: 1560, h: 600} : {x: 40, y: 440, w: 1000, h: 800}, k = Math.min(area.w / s.ratio, area.h), w = Math.round(k * s.ratio), h = Math.round(k);
  return {x: Math.round(area.x + (area.w - w) / 2), y: wide ? Math.round(area.y + (area.h - h) / 2) : area.y, w, h};
};

export const clip = (s, f, wide) => {
  const b = clipBox(s, wide), W = wide ? 1920 : 1080, H = wide ? 1080 : 1920, label = last(s.labels ?? [], f), says = captionNow(s, f);
  const under = Math.min(b.y + b.h + 100, wide ? 860 : 1330), ink = {bad: C.red, good: C.green, warn: C.yellow}[label?.tone] ?? C.yellow;
  const frame = b.full ? '' : `<mask id="hole"><rect width="${W}" height="${H}" fill="#fff"/><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="22" fill="#000"/></mask><g mask="url(#hole)">${place(s.place ?? 'street', f, {w: W, h: H, g: H * .8})}<rect width="${W}" height="${H}" fill="#120a2c" opacity=".45"/></g><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="22" fill="none" stroke="${O}" stroke-width="12"/>`;
  const lw = wide ? 1100 : 760, lh = wide ? 120 : 150;
  return `<div style="font-family:Anton">${svg(`${frame}${s.title ? words(s.title, wide ? {x: 960, y: 92, w: 1500, h: 120, max: 92, stroke: 22} : {x: 540, y: 325, w: 940, h: 190, max: 110, stroke: 22}) : ''}
    ${label ? board(wide ? 960 - lw / 2 : (b.full ? 60 : 160), (wide ? 850 : b.full ? 1120 : under) - lh / 2, lw, lh, ink, words(label.text, {x: lw / 2, y: lh / 2, w: lw - 50, h: lh - 20, max: 78, color: O, stroke: 0})) : ''}
    ${says ? words(says, wide ? {x: 960, y: 985, w: 1500, h: 110, max: 58, stroke: 18} : {x: 455, y: b.full ? 1310 : Math.min(under + 160, 1350), w: 740, h: 150, max: 66, stroke: 18}) : ''}`, W, H)}</div>`;
};
