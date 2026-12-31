// Draws the thumbnail: a few very large words, one big face and one thing. It has to read at the size of a stamp.
import {lit, svg} from './styles/kit.js';
import {C, O, at, defs, person, props, words} from './styles/cartoon-parts.js';
import {place} from './styles/places.js';

const faces = {shock: {shock: 1, brow: 1}, happy: {talk: [.75, .9], brow: .4}, puzzled: {brow: 1, mood: .6}};
const colors = {bad: C.red, good: C.green};

export const drawThumb = (v) => {
  const t = v.thumbnail, wide = v.format === 'wide', W = wide ? 1920 : 1080, H = wide ? 1080 : 1920, face = faces[t.mood ?? 'shock'], f = 14, shock = (t.mood ?? 'shock') === 'shock';
  const who = (x, y, s) => person(f, {who: t.who ?? 'junior', x, y, s, turn: -.35, left: [-215, shock ? -40 : -70], bendL: -60, right: shock ? [150, -150] : [150, 230], bendR: shock ? 70 : -40, ...face});
  const thing = (x, y, s, r = 0) => t.icon ? at(x, y, lit(props[t.icon](f)), s, r) : '', accent = colors[t.tone] ?? C.yellow;
  const inner = wide
    ? `${thing(1110, 1010, 1.5, -6)}${who(1560, 760, 1.95)}${words(t.text, {x: 630, y: t.accent ? 280 : 500, w: 1130, h: t.accent ? 400 : 800, max: 330, stroke: 40})}${t.accent ? words(t.accent, {x: 600, y: 740, w: t.icon ? 860 : 1080, h: 420, max: 360, color: accent, stroke: 44}) : ''}`
    : `${thing(240, 1500, 1.35, -6)}${who(640, 1330, 1.75)}${words(t.text, {x: 540, y: 330, w: 980, h: 330, max: 230, stroke: 36})}${t.accent ? words(t.accent, {x: 540, y: 660, w: 980, h: 300, max: 270, color: accent, stroke: 40}) : ''}`;
  return `<div style="position:absolute;inset:0;font-family:Anton;background:${O}">${svg(`${defs}${place(t.place ?? v.place ?? 'street', f, {w: W, h: H, g: H * .82})}<rect width="${W}" height="${H}" fill="#120a2c" opacity=".35"/>${inner}`, W, H)}</div>`;
};
