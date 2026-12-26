// The screen scene: a phone, laptop or app window where things happen, with the host below and a large live caption above.
// Every style that has it passes its own background and colours.
import {balooAdvance, esc, fit, last, live, ramp, stepTag, svg, talkOf} from './kit.js';
import {O, at, back, line} from './cartoon-parts.js';
import {host} from './host.js';

const tones = {bad: ['#c9242f', '#ffe1e3', '#e23b45'], good: ['#0b7a4c', '#d5f6e4', '#1fae6d'], warn: ['#945300', '#ffeec4', '#f0a21b']};
const tone = (t) => tones[t] ?? ['#1d2a4d', '#eef3ff', '#2f66ee'];
const pop = (f, from) => back((f - from) / 9);
const text = (t, {x, y, w, h, max, color = '#1d2a4d', anchor = 'middle'}) => {
  const {size, lines} = fit(t, {w, h, max, lead: 1.08, advance: balooAdvance});
  return lines.map((l, i) => `<text x="${x}" y="${y + (i - (lines.length - 1) / 2) * size * 1.08 + size * .33}" font-size="${size}" text-anchor="${anchor}" fill="${color}">${esc(l)}</text>`).join('');
};
const box = (x, y, w, h, fill, r = 18, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${o}/>`;
const badge = (t, x, y) => `<circle cx="${x}" cy="${y}" r="24" fill="${tone(t)[2]}"/>${line({good: `M${x - 11} ${y + 1} l8 9 l14 -18`, bad: `M${x - 9} ${y - 9} l18 18 m0 -18 l-18 18`, warn: `M${x} ${y - 12} v13 m0 10 v1`}[t] ?? `M${x - 9} ${y} h18`, '#fff', 7)}`;

// Everything that can happen on a screen. Each is drawn around 0, 0 in a box w by h.
const kinds = {
  row: (f, i, w, h) => `${box(-w / 2, -h / 2, w, h, tone(i.tone)[1])}${badge(i.tone, -w / 2 + 42, 0)}${text(i.text, {x: -w / 2 + 82, y: 0, w: w - 104, h: h - 10, max: 46, color: tone(i.tone)[0], anchor: 'start'})}`,
  field: (f, i, w, h) => { const typed = [...i.text].slice(0, Math.floor((f - i.at) / 1.6)).join(''), {size} = fit(i.text, {w: w - 60, h: h - 10, max: 46, lead: 1.08, advance: balooAdvance}), wide = [...typed].reduce((a, c) => a + balooAdvance(c), 0) * size; return `${box(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6, '#fff', 18, 'stroke="#2f66ee" stroke-width="6"')}<text x="${-w / 2 + 28}" y="${size * .33}" font-size="${size}" fill="#1d2a4d" xml:space="preserve">${esc(typed)}</text>${f % 16 < 9 ? box(-w / 2 + 32 + wide, -size * .5, 5, size, '#2f66ee', 2) : ''}`; },
  button: (f, i, w, h) => { const on = i.tap !== undefined && f >= i.tap, down = on && f < i.tap + 6 ? .94 : 1; return `<g transform="scale(${down})">${box(-w / 2, -h / 2 + 6, w, h - 6, '#00000030')}${box(-w / 2, -h / 2, w, h - 6, on ? tone(i.tone)[0] : tone(i.tone)[2])}${text(i.text, {x: 0, y: -3, w: w - 40, h: h - 14, max: 50, color: '#fff'})}</g>${on && f < i.tap + 14 ? `<circle r="${20 + (f - i.tap) * 9}" fill="none" stroke="#fff" stroke-width="8" opacity="${1 - (f - i.tap) / 14}"/>` : ''}${i.tap === undefined || f < i.tap - 14 || f > i.tap + 16 ? '' : at(w * .22 + (1 - ramp(f, i.tap - 14, 12)) * 90, 16 + (1 - ramp(f, i.tap - 14, 12)) * 90, `<path d="M0 0 V62 L15 49 L26 74 L38 68 L27 44 H47Z" fill="#fff" stroke="${O}" stroke-width="7" stroke-linejoin="round"/>`)}`; },
  big: (f, i, w, h) => text(i.text, {x: 0, y: 0, w, h, max: 130, color: i.tone ? tone(i.tone)[2] : '#1d2a4d'}),
  in: (f, i, w, h) => `${box(-w / 2, -h / 2, w * .82, h, '#fff', 26, 'stroke="#d3dcf0" stroke-width="4"')}${text(i.text, {x: -w * .09, y: 0, w: w * .82 - 36, h: h - 10, max: 42})}`,
  out: (f, i, w, h) => `${box(w / 2 - w * .82, -h / 2, w * .82, h, '#c9f2d3', 26)}${text(i.text, {x: w * .09, y: 0, w: w * .82 - 36, h: h - 10, max: 42})}`,
  load: (f, i, w, h) => { const p = ramp(f, i.at, i.len ?? 45); return `${text(i.text, {x: -w / 2 + 4, y: -h * .22, w: w - 120, h: h * .5, max: 38, anchor: 'start'})}${text(`${Math.round(p * 100)}%`, {x: w / 2 - 4, y: -h * .22, w: 110, h: h * .5, max: 38, anchor: 'end'})}${box(-w / 2, h * .1, w, h * .3, '#dfe6f7', h * .15)}${box(-w / 2, h * .1, Math.max(h * .3, w * p), h * .3, tone(i.tone)[2], h * .15)}`; },
};
const heights = {row: 92, field: 92, button: 100, big: 150, in: 88, out: 88, load: 92};
export const kindNames = [...Object.keys(kinds), 'alert'];

// What the screen shows, inside w by h. An alert drops in over the rest.
const contents = (s, f, w, h) => {
  const gap = 16, list = s.items.filter((i) => i.kind !== 'alert'), tall = list.reduce((a, i) => a + heights[i.kind ?? 'row'] + gap, -gap), k = Math.min(1.15, (h - 40) / tall), inner = (w - 48) / k, warned = last(s.items.filter((i) => i.kind === 'alert'), f);
  let y = 20;
  return `${list.map((i) => { const own = heights[i.kind ?? 'row'], cy = y + own * k / 2; y += (own + gap) * k; return f < i.at ? '' : at(w / 2, cy, kinds[i.kind ?? 'row'](f, i, inner, own), k * (.75 + .25 * pop(f, i.at))); }).join('')}
    ${warned ? at(w / 2, 74 - 170 * (1 - ramp(f, warned.at, 9)), `${box(-w / 2 + 16, -50, w - 32, 112, '#00000026', 26)}${box(-w / 2 + 16, -56, w - 32, 112, '#fff', 26, `stroke="${tone(warned.tone)[2]}" stroke-width="6"`)}${badge(warned.tone, -w / 2 + 60, 0)}${text(warned.text, {x: -w / 2 + 98, y: 0, w: w - 142, h: 96, max: 46, color: tone(warned.tone)[0], anchor: 'start'})}`) : ''}`;
};
const screen = (id, x, y, w, h, inner) => `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})">${box(x, y, w, h, '#f7f9ff', 0)}<g transform="translate(${x} ${y})">${inner}</g></g>`;

const devices = {
  // The host stands to the left of the phone.
  phone: {host: [212, 1420, .88], draw: (s, f) => `${box(424, 548, 424, 830, '#00000030', 66)}${box(412, 530, 424, 830, '#20232c', 66, `stroke="${O}" stroke-width="10"`)}${box(432, 550, 384, 790, '#f7f9ff', 48)}${box(432, 550, 384, 130, '#2f66ee', 48)}${box(432, 610, 384, 70, '#2f66ee', 0)}
    ${box(564, 562, 120, 30, '#20232c', 15)}<text x="462" y="588" font-size="26" fill="#fff">9:41</text>${[0, 1, 2].map((i) => box(730 + i * 12, 582 - i * 6, 8, 8 + i * 6, '#fff', 2)).join('')}${box(772, 568, 28, 18, '#fff', 4)}${text(s.title, {x: 624, y: 636, w: 340, h: 66, max: 48, color: '#fff'})}${screen('phone', 432, 680, 384, 612, contents(s, f, 384, 630))}${box(554, 1318, 140, 9, '#20232c', 5)}`},
  laptop: {host: [430, 1432, .88], draw: (s, f) => `${box(130, 520, 820, 442, '#20232c', 28, `stroke="${O}" stroke-width="10"`)}${bar(s, 152, 540, 776)}${screen('laptop', 152, 602, 776, 340, contents(s, f, 776, 340))}<path d="M84 962 H996 L968 1004 Q964 1010 950 1010 H130 Q116 1010 112 1004Z" fill="#c3cad8" stroke="${O}" stroke-width="10" stroke-linejoin="round"/>${box(470, 966, 140, 16, '#97a1b5', 8)}`},
  window: {host: [430, 1420, .88], draw: (s, f) => `${box(92, 536, 920, 440, '#00000030', 26)}${box(80, 520, 920, 440, '#f7f9ff', 26, `stroke="${O}" stroke-width="10"`)}${bar(s, 85, 525, 910)}${screen('window', 88, 588, 904, 352, contents(s, f, 904, 352))}`},
};
const bar = (s, x, y, w) => `<path d="M${x} ${y + 62} V${y + 22} q0 -22 22 -22 H${x + w - 22} q22 0 22 22 V${y + 62}Z" fill="#dfe5f3"/>${['#ff5f57', '#febc2e', '#28c840'].map((c, i) => `<circle cx="${x + 32 + i * 34}" cy="${y + 31}" r="11" fill="${c}"/>`).join('')}${box(x + 140, y + 10, w - 170, 42, '#fff', 21)}${text(s.title, {x: x + 164, y: y + 31, w: w - 220, h: 40, max: 32, color: '#4a5678', anchor: 'start'})}`;
export const deviceNames = Object.keys(devices);

// In a wide frame the same screen is drawn larger beside the host: its middle and how much it grows.
const grown = {phone: [624, 945, .88], laptop: [540, 765, 1.35], window: [540, 740, 1.38]};
const sides = {
  left: {host: [305, 700, .9], middle: 1250, step: {x: 1876, y: 44}},
  right: {host: [1615, 700, .9], middle: 720, step: {x: 1876, y: 108}, flip: true},
};

// theme: back draws the background. The rest are the colours and letters of the caption and the step tag.
// side is for wide videos, and says where the host stands: left or right.
export const screenScene = (theme, side) => (s, f) => {
  const t = theme(s, f), name = s.device ?? 'window', d = devices[name], wide = sides[side], v = last((s.voice ?? []).filter((v) => v.show), f) ?? s.voice?.find((v) => v.show);
  const talk = talkOf(s, 'senior').some(([a, b]) => f >= a + 1 && f < b - 2), [x, y, size] = wide?.host ?? d.host, [cx, cy, k] = grown[name];
  const caption = wide ? {x: wide.middle, y: 160, w: 1240, h: 160} : {x: 540, y: 400, w: 920, h: 210};
  return svg(`${t.back}${v ? live(v, f, {...caption, max: 104, ...t.caption, still: s.first && v === s.voice[0]}) : ''}${s.step ? stepTag(s.step, {...t.step, ...wide?.step}) : ''}
    <g font-family="'Baloo 2'" font-weight="700" ${wide ? `transform="translate(${wide.middle} 630) scale(${k}) translate(${-cx} ${-cy})"` : ''}>${d.draw(s, f)}</g>${host(f, {x, y, s: size, moods: s.host, talk, look: s.hostLook, flip: wide?.flip})}`, ...(wide ? [1920, 1080] : []));
};
