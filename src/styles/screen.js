// The screen scene: a phone, laptop or app window where things happen, with the host below and a large live caption above.
// Every style that has it passes its own background and colours.
import {balooAdvance, esc, fit, last, live, mouthOf, ramp, stepTag, svg} from './kit.js';
import {O, at, back, line} from './cartoon-parts.js';
import {host} from './host.js';

const tones = {bad: ['#c9242f', '#ffe1e3', '#e23b45'], good: ['#0b7a4c', '#d5f6e4', '#1fae6d'], warn: ['#945300', '#ffeec4', '#f0a21b']};
const tone = (t) => tones[t] ?? ['#1d2a4d', '#eef3ff', '#2f66ee'];
const pop = (f, from) => back((f - from) / 9);
const text = (t, {x, y, w, h, max, color = '#1d2a4d', anchor = 'middle'}) => {
  const {size, lines} = fit(t, {w, h, max, lead: 1.08, advance: balooAdvance});
  return lines.map((l, i) => `<text x="${x}" y="${y + (i - (lines.length - 1) / 2) * size * 1.08 + size * .33}" font-size="${size}" text-anchor="${anchor}" fill="${color}">${esc(l)}</text>`).join('');
};
const soft = (x, y, w, h, r = 18) => `<rect x="${x + 2}" y="${y + 7}" width="${w - 4}" height="${h}" rx="${r}" fill="#23366b" opacity=".13"/>`;
const shine = (x, y, w, h, r = 18) => `<rect x="${x + 6}" y="${y + 5}" width="${w - 12}" height="${h * .42}" rx="${r * .7}" fill="#fff" opacity=".28"/>`;
const box = (x, y, w, h, fill, r = 18, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${o}/>`;
const badge = (t, x, y) => `<circle cx="${x}" cy="${y}" r="24" fill="${tone(t)[2]}"/>${line({good: `M${x - 11} ${y + 1} l8 9 l14 -18`, bad: `M${x - 9} ${y - 9} l18 18 m0 -18 l-18 18`, warn: `M${x} ${y - 12} v13 m0 10 v1`}[t] ?? `M${x - 9} ${y} h18`, '#fff', 7)}`;

// Everything that can happen on a screen. Each is drawn around 0, 0 in a box w by h.
const kinds = {
  row: (f, i, w, h) => `${soft(-w / 2, -h / 2, w, h)}${box(-w / 2, -h / 2, w, h, tone(i.tone)[1])}${box(-w / 2, -h / 2, 10, h, tone(i.tone)[2], 5)}${badge(i.tone, -w / 2 + 42, 0)}${text(i.text, {x: -w / 2 + 82, y: 0, w: w - 104, h: h - 10, max: 46, color: tone(i.tone)[0], anchor: 'start'})}`,
  field: (f, i, w, h) => { const typed = [...i.text].slice(0, Math.floor((f - i.at) / 1.6)).join(''), {size} = fit(i.text, {w: w - 60, h: h - 10, max: 46, lead: 1.08, advance: balooAdvance}), wide = [...typed].reduce((a, c) => a + balooAdvance(c), 0) * size; return `${box(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6, '#fff', 18, 'stroke="#2f66ee" stroke-width="6"')}<text x="${-w / 2 + 28}" y="${size * .33}" font-size="${size}" fill="#1d2a4d" xml:space="preserve">${esc(typed)}</text>${f % 16 < 9 ? box(-w / 2 + 32 + wide, -size * .5, 5, size, '#2f66ee', 2) : ''}`; },
  button: (f, i, w, h) => { const on = i.tap !== undefined && f >= i.tap, down = on && f < i.tap + 6 ? .94 : 1; return `<g transform="scale(${down})">${box(-w / 2, -h / 2 + 6, w, h - 6, '#00000030')}${box(-w / 2, -h / 2, w, h - 6, on ? tone(i.tone)[0] : tone(i.tone)[2])}${shine(-w / 2, -h / 2, w, h)}${text(i.text, {x: 0, y: -3, w: w - 40, h: h - 14, max: 50, color: '#fff'})}</g>${on && f < i.tap + 14 ? `<circle r="${20 + (f - i.tap) * 9}" fill="none" stroke="#fff" stroke-width="8" opacity="${1 - (f - i.tap) / 14}"/>` : ''}${i.tap === undefined || f < i.tap - 14 || f > i.tap + 16 ? '' : at(w * .22 + (1 - ramp(f, i.tap - 14, 12)) * 90, 16 + (1 - ramp(f, i.tap - 14, 12)) * 90, `<path d="M0 0 V62 L15 49 L26 74 L38 68 L27 44 H47Z" fill="#fff" stroke="${O}" stroke-width="7" stroke-linejoin="round"/>`)}`; },
  big: (f, i, w, h) => text(i.text, {x: 0, y: 0, w, h, max: 130, color: i.tone ? tone(i.tone)[2] : '#1d2a4d'}),
  in: (f, i, w, h) => `${box(-w / 2, -h / 2, w * .82, h, '#fff', 26, 'stroke="#d3dcf0" stroke-width="4"')}${text(i.text, {x: -w * .09, y: 0, w: w * .82 - 36, h: h - 10, max: 42})}`,
  out: (f, i, w, h) => `${box(w / 2 - w * .82, -h / 2, w * .82, h, '#c9f2d3', 26)}${text(i.text, {x: w * .09, y: 0, w: w * .82 - 36, h: h - 10, max: 42})}`,
  load: (f, i, w, h) => { const p = ramp(f, i.at, i.len ?? 45); return `${text(i.text, {x: -w / 2 + 4, y: -h * .22, w: w - 120, h: h * .5, max: 38, anchor: 'start'})}${text(`${Math.round(p * 100)}%`, {x: w / 2 - 4, y: -h * .22, w: 110, h: h * .5, max: 38, anchor: 'end'})}${box(-w / 2, h * .1, w, h * .3, '#dfe6f7', h * .15)}${box(-w / 2, h * .1, Math.max(h * .3, w * p), h * .3, tone(i.tone)[2], h * .15)}${box(-w / 2 + 6, h * .14, Math.max(4, w * p - 12), h * .08, '#fff', h * .04, 'opacity=".45"')}`; },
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

const metal = `<defs><linearGradient id="dMetal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f2f4f8"/><stop offset=".3" stop-color="#8b93a3"/><stop offset=".55" stop-color="#e4e8ef"/><stop offset="1" stop-color="#5a6272"/></linearGradient><linearGradient id="dHead" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b8dff"/><stop offset="1" stop-color="#2747d8"/></linearGradient><linearGradient id="dGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".38" stop-color="#fff" stop-opacity=".05"/><stop offset=".39" stop-color="#fff" stop-opacity="0"/></linearGradient><linearGradient id="dBack" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e3eafb"/></linearGradient><linearGradient id="dBase" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6fa"/><stop offset=".25" stop-color="#c2c9d6"/><stop offset="1" stop-color="#7b8496"/></linearGradient><linearGradient id="dBar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3f6fd"/><stop offset="1" stop-color="#d3dbec"/></linearGradient><filter id="dCast" x="-30%" y="-30%" width="160%" height="170%"><feGaussianBlur stdDeviation="22"/></filter><radialGradient id="dGlow"><stop offset="0" stop-color="#7fb0ff" stop-opacity=".6"/><stop offset="1" stop-color="#7fb0ff" stop-opacity="0"/></radialGradient></defs>`;
// Floats and turns a little, around its own middle.
const float = (f, x, y, inner, still = 1) => `<g transform="translate(${x} ${y + Math.sin(f / 24) * 6 * still}) skewY(${Math.sin(f / 41) * 1.1 * still}) scale(${1 - .012 * (1 + Math.sin(f / 33)) * still} 1) translate(${-x} ${-y})">${inner}</g>`;
const cast = (x, y, w, h, r) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="#0a0d1c" opacity=".42" filter="url(#dCast)"/>`;
const devices = {
  // The host stands to the left of the phone.
  phone: {host: [212, 1420, .88], light: [624, 940, 560], draw: (s, f) => float(f, 624, 945, `${cast(436, 572, 400, 820, 66)}${box(404, 522, 440, 846, 'url(#dMetal)', 74, 'stroke="#1c212c" stroke-width="3"')}${box(400, 720, 6, 84, '#6c7484', 3)}${box(400, 820, 6, 84, '#6c7484', 3)}${box(842, 760, 6, 120, '#6c7484', 3)}${box(414, 532, 420, 826, '#0b0d13', 66)}${box(430, 548, 388, 794, 'url(#dBack)', 52)}
    <path d="M430 688 V600 q0 -52 52 -52 H766 q52 0 52 52 V688Z" fill="url(#dHead)"/>${box(562, 562, 124, 34, '#0b0d13', 17)}<circle cx="668" cy="579" r="7" fill="#1d2b4d"/><circle cx="670" cy="577" r="2.5" fill="#7fa6ff"/><text x="462" y="590" font-size="26" fill="#fff">9:41</text>${[0, 1, 2].map((i) => box(730 + i * 12, 584 - i * 6, 8, 8 + i * 6, '#fff', 2)).join('')}${box(772, 570, 30, 19, '#fff', 5)}${text(s.title, {x: 624, y: 642, w: 340, h: 66, max: 48, color: '#fff'})}${screen('phone', 430, 688, 388, 616, contents(s, f, 388, 630))}${box(554, 1320, 140, 8, '#20232c', 4)}<path d="M430 600 q0 -52 52 -52 H766 q52 0 52 52 V1290 q0 52 -52 52 H482 q-52 0 -52 -52Z" fill="url(#dGlass)"/>`)},
  laptop: {host: [430, 1432, .88], light: [540, 760, 700], draw: (s, f) => float(f, 540, 1000, `${cast(110, 560, 870, 470, 40)}${box(124, 512, 832, 456, 'url(#dMetal)', 34, 'stroke="#1c212c" stroke-width="3"')}${box(133, 521, 814, 440, '#0b0d13', 27)}<circle cx="540" cy="531" r="4" fill="#33415f"/>${box(152, 541, 776, 402, 'url(#dBack)', 10)}${bar(s, 152, 541, 776)}${screen('laptop', 152, 603, 776, 340, contents(s, f, 776, 340))}<path d="M152 541 H928 V943 H152Z" fill="url(#dGlass)"/>
    <path d="M70 964 H1010 L996 994 Q990 1008 968 1008 H112 Q90 1008 84 994Z" fill="url(#dBase)" stroke="#2a3040" stroke-width="3"/><path d="M462 964 H618 q-4 16 -20 16 H482 q-16 0 -20 -16Z" fill="#7b8496"/>`, .5)},
  window: {host: [430, 1420, .88], light: [540, 740, 700], draw: (s, f) => float(f, 540, 740, `${cast(104, 560, 880, 420, 30)}${box(80, 520, 920, 440, 'url(#dBack)', 28, 'stroke="#ffffff" stroke-width="5"')}${bar(s, 82, 522, 916)}${screen('window', 84, 586, 912, 366, contents(s, f, 912, 352))}<path d="M80 548 q0 -28 28 -28 H972 q28 0 28 28 V932 q0 28 -28 28 H108 q-28 0 -28 -28Z" fill="url(#dGlass)" opacity=".7"/>`)},
};
const bar = (s, x, y, w) => `<path d="M${x} ${y + 62} V${y + 22} q0 -22 22 -22 H${x + w - 22} q22 0 22 22 V${y + 62}Z" fill="url(#dBar)"/><path d="M${x} ${y + 62} H${x + w}" stroke="#b9c4da" stroke-width="2"/>${['#ff5f57', '#febc2e', '#28c840'].map((c, i) => `<circle cx="${x + 32 + i * 34}" cy="${y + 31}" r="11" fill="${c}"/>`).join('')}${box(x + 140, y + 10, w - 170, 42, '#fff', 21)}${text(s.title, {x: x + 164, y: y + 31, w: w - 220, h: 40, max: 32, color: '#4a5678', anchor: 'start'})}`;
export const deviceNames = Object.keys(devices);

// In a wide frame the same screen is drawn larger beside the host: its middle and how much it grows.
const grown = {phone: [624, 945, .88], laptop: [540, 765, 1.35], window: [540, 740, 1.38]};
const sides = {
  left: {host: [335, 700, .9], middle: 1250, step: {x: 1876, y: 44}},
  right: {host: [1585, 700, .9], middle: 720, step: {x: 1876, y: 108}, flip: true},
};

// theme: back draws the background. The rest are the colours and letters of the caption and the step tag.
// side is for wide videos, and says where the host stands: left or right.
export const screenScene = (theme, side) => (s, f) => {
  const t = theme(s, f), name = s.device ?? 'window', d = devices[name], wide = sides[side], v = last((s.voice ?? []).filter((v) => v.show), f) ?? s.voice?.find((v) => v.show);
  const [x, y, size] = wide?.host ?? d.host, [cx, cy, k] = grown[name], [W, H] = wide ? [1920, 1080] : [1080, 1920];
  const caption = wide ? {x: wide.middle, y: 160, w: 1240, h: 160} : {x: 540, y: 400, w: 920, h: 210};
  // The camera drifts in slowly, and jumps closer when the host is shocked. The device keeps its top edge in place, clear of the caption.
  const hit = (s.host ?? []).findLast((m) => m.mood === 'shock' && f >= m.at), n = hit ? f - hit.at : -1, push = 1 + .035 * Math.min(1, f / Math.max(60, s.frames ?? 120)) + (n >= 0 ? .05 * (1 - Math.exp(-n / 3)) : 0) + .05 * Math.exp(-f / 3.2) * (s.first ? 0 : 1), shake = n >= 0 && n < 12 ? Math.sin(n * 2.4) * 9 * (1 - n / 12) : 0;
  const cam = (k, inner, y = H / 2) => `<g transform="translate(${W / 2 + shake * k} ${y}) scale(${1 + (push - 1) * k}) translate(${-W / 2} ${-y})">${inner}</g>`, [gx, gy, gr] = wide ? [wide.middle, 630, 760] : d.light;
  return svg(`${metal}${cam(.45, t.back)}${v ? live(v, f, {...caption, max: 104, ...t.caption, still: s.first && v === s.voice[0]}) : ''}${s.step ? stepTag(s.step, {...t.step, ...wide?.step}) : ''}
    ${t.glow === false ? '' : `<ellipse cx="${gx}" cy="${gy}" rx="${gr}" ry="${gr * .8}" fill="url(#dGlow)" opacity="${.8 + .08 * Math.sin(f / 9)}"/>`}${cam(.7, `<g font-family="'Baloo 2'" font-weight="700"${wide ? ` transform="translate(${wide.middle} 630) scale(${k}) translate(${-cx} ${-cy})"` : ''}>${d.draw(s, f)}</g>`, wide ? 250 : 520)}${cam(1.25, host(f, {x, y, s: size, moods: s.host, mouth: mouthOf(s, f) || undefined, look: s.hostLook, rim: t.rim, sticker: t.sticker, flip: wide?.flip}))}`, W, H);
};
