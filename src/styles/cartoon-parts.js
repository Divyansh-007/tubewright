// The people, places and props of the cartoon style. Everything is SVG with a thick outline.
import {antonAdvance, clamp, esc, fit, ramp} from './kit.js';

export const O = '#1c120d', C = {white: '#fff', yellow: '#ffd35c', red: '#ff8a7a', green: '#5fe0a0', gold: '#ffc531'};
const {sin, cos, abs, max, min} = Math;
const mix = (a, b, t) => Array.isArray(a) ? a.map((v, i) => mix(v, b[i], t)) : a + (b - a) * t;
const ease = (x) => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
// The value at frame f from a list of [frame, value]. Moves ease in and out.
export const key = (f, ks) => {
  const i = ks.findLastIndex((k) => f >= k[0]);
  if (i < 0) return ks[0][1];
  return i === ks.length - 1 ? ks[i][1] : mix(ks[i][1], ks[i + 1][1], ease((f - ks[i][0]) / (ks[i + 1][0] - ks[i][0])));
};
// Goes a little past the end and settles, for things that pop in.
export const back = (x) => { x = clamp(x); return 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2; };
export const p = (d, fill, w = 9, extra = '') => `<path d="${d}" fill="${fill}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
export const plain = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
export const line = (d, color = O, w = 8) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const at = (x, y, inner, s = 1, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${inner}</g>`;

// Outlined capital letters, centred on x and y and sized to fit w by h.
export const words = (text, {x, y, w, h, max: size, color = C.white, stroke = 20, pop = 1}) => {
  const b = fit(String(text).toUpperCase(), {w, h, max: size, lead: 1.18, advance: antonAdvance}), lead = b.size * 1.18;
  return at(x, y, b.lines.map((l, i) => `<text y="${(i - (b.lines.length - 1) / 2) * lead + b.size * .38}" font-size="${b.size}" text-anchor="middle" fill="${color}"${stroke ? ` stroke="${O}" stroke-width="${stroke}" stroke-linejoin="round" paint-order="stroke"` : ''}>${esc(l)}</text>`).join(''), pop);
};
export const board = (x, y, w, h, fill, inner, s = 1) => at(x + w / 2, y + h / 2, `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="28" fill="${fill}" stroke="${O}" stroke-width="10"/><g transform="translate(${-w / 2} ${-h / 2})">${inner}</g>`, s);

const arm = (s, h, bend, sleeve, skin) => {
  const dx = h[0] - s[0], dy = h[1] - s[1], L = Math.hypot(dx, dy) || 1, e = [(s[0] + h[0]) / 2 - dy / L * bend, (s[1] + h[1]) / 2 + dx / L * bend];
  const q = (t) => [0, 1].map((k) => (1 - t) ** 2 * s[k] + 2 * t * (1 - t) * e[k] + t * t * h[k]);
  const all = `M${s} Q${e} ${h}`, half = `M${s} Q${mix(s, e, .45)} ${q(.45)}`, l = (d, c, w, cap = 'round') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="${cap}"/>`;
  return l(all, O, 50) + l(all, skin, 32) + l(half, O, 64, 'butt') + `<circle cx="${s[0]}" cy="${s[1]}" r="32" fill="${O}"/><circle cx="${s[0]}" cy="${s[1]}" r="23" fill="${sleeve}"/>` + l(half, sleeve, 46, 'butt') + `<circle cx="${h[0]}" cy="${h[1]}" r="31" fill="${skin}" stroke="${O}" stroke-width="9"/>`;
};

const glasses = (t) => `<g fill="#fff" fill-opacity=".12" stroke="${O}" stroke-width="8"><rect x="${t - 82}" y="-52" width="74" height="70" rx="22"/><rect x="${t + 8}" y="-52" width="74" height="70" rx="22"/><path d="M${t - 8} -24 h16"/></g>`;
const LOOKS = {
  junior: {skin: '#c98148', shade: '#9a5a2c', neck: '#b9753f', hair: '#2a1a14', top: '#f7b52c', dark: '#d98f14', seed: 11,
    body: () => plain('M-109 170 L109 170 L107 206 L-107 206Z', '#fff4dc'),
    hat: () => p('M-130 -24 C-140 -90 -122 -122 -104 -132 L-112 -178 L-66 -156 L-46 -206 L-8 -164 L30 -210 L46 -162 L100 -180 L98 -132 C124 -114 138 -80 128 -24 C116 -44 112 -70 100 -88 C60 -72 -20 -76 -62 -104 C-84 -84 -112 -60 -130 -24Z', '#2a1a14') + line('M-60 -140 q30 14 60 10', '#6a4a3a')},
  vendor: {skin: '#a9683a', shade: '#7c4522', neck: '#8f5630', hair: '#1f1512', top: '#eef1f4', dark: '#b9c4d2', seed: 40,
    body: () => `<path d="M0 20 V300" stroke="${O}" stroke-width="5" opacity=".5"/>` + p('M-62 -4 Q-108 60 -92 210 h52 Q-54 80 -14 26Z', '#d6322c') + plain('M-96 150 h52 l1 18 h-53Z', '#ffd35c') + p('M62 -4 Q0 50 -40 20 Q0 0 40 -14Z', '#d6322c'),
    hat: () => p('M-134 -56 C-130 -150 -70 -186 0 -186 C70 -186 130 -150 134 -56 C90 -92 -90 -92 -134 -56Z', '#f4f0e6') + plain('M-128 -66 C-90 -96 90 -96 128 -66 L130 -84 C90 -114 -90 -114 -130 -84Z', '#e08a1e'),
    over: (t) => p(`M${t} 50 C${t - 26} 34 ${t - 66} 44 ${t - 76} 72 C${t - 50} 76 ${t - 20} 74 ${t} 62 C${t + 20} 74 ${t + 50} 76 ${t + 76} 72 C${t + 66} 44 ${t + 26} 34 ${t} 50Z`, '#1f1512', 6)},
  senior: {skin: '#bd7a48', shade: '#8a5228', neck: '#a4663a', hair: '#3a3338', top: '#f3ead9', dark: '#cdbfa6', seed: 63,
    body: () => p('M-92 12 Q-60 2 -38 4 L-16 340 H-100 L-112 60Z', '#23795c') + p('M92 12 Q60 2 38 4 L16 340 H100 L112 60Z', '#23795c') + [90, 160, 230].map((y) => `<circle cx="0" cy="${y}" r="7" fill="${O}"/>`).join(''),
    under: (t) => p(`M-123 10 C-112 40 -96 48 ${t * .5 - 62} 44 Q${t * .8} 26 ${t * .5 + 62} 44 C96 48 112 40 123 10 C122 96 74 148 0 150 C-74 148 -122 96 -123 10Z`, '#3a3338', 8) + plain(`M${t - 42} 70 Q${t} 56 ${t + 42} 70 Q${t + 34} 104 ${t} 106 Q${t - 34} 104 ${t - 42} 70Z`, '#bd7a48'),
    hat: () => p('M-130 -16 C-146 -110 -96 -190 10 -186 C104 -184 146 -110 128 -16 C120 -50 114 -74 98 -92 C50 -128 -30 -104 -84 -112 C-108 -84 -122 -56 -130 -16Z', '#3a3338') + line('M-40 -150 q40 -18 84 -4', '#8d868c'), over: glasses},
  mummy: {skin: '#c98148', shade: '#9a5a2c', neck: '#b9753f', hair: '#2b1d1f', top: '#c2334d', dark: '#8f1f38', seed: 52,
    behind: () => `<circle cx="-112" cy="-112" r="62" fill="#2b1d1f" stroke="${O}" stroke-width="9"/>` + line('M-146 -134 q28 -26 62 -6', '#8d868c', 6) + p('M-136 -30 C-148 -150 -70 -184 0 -184 C80 -184 146 -150 136 -30 C142 40 128 84 104 104 H-104 C-128 84 -142 40 -136 -30Z', '#2b1d1f'),
    body: () => p('M-120 64 Q-104 10 -56 2 Q-10 120 112 214 L108 350 H-108Z', '#f0a22e') + line('M-56 2 Q-10 120 112 214', '#8f1f38', 20) + line('M-56 2 Q-10 120 112 214', '#ffe08a', 7) + [[-70, 130], [-30, 210], [-78, 250], [30, 270], [-20, 310], [76, 312]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#c2334d"/>`).join(''),
    hat: () => p('M-130 -14 C-142 -112 -88 -184 0 -184 C88 -184 142 -112 130 -14 C120 -74 74 -118 0 -134 C-74 -118 -120 -74 -130 -14Z', '#2b1d1f') + line('M8 -178 Q44 -160 70 -128', '#8d868c', 7) + '<circle cx="-132" cy="40" r="11" fill="#ffc531" stroke="#1c120d" stroke-width="5"/><circle cx="132" cy="40" r="11" fill="#ffc531" stroke="#1c120d" stroke-width="5"/>',
    over: (t) => `<circle cx="${t}" cy="-62" r="11" fill="#d6322c" stroke="${O}" stroke-width="4"/>`},
  interviewer: {skin: '#d99c68', shade: '#ad6f41', neck: '#c4864f', hair: '#1d1420', top: '#8c2f5e', dark: '#661f43', seed: 27,
    behind: () => p('M-140 -40 C-150 -170 -70 -190 0 -190 C80 -190 150 -160 142 -30 C150 70 150 130 124 176 H-124 C-150 130 -150 60 -140 -40Z', '#1d1420'),
    body: () => p('M-40 0 L0 120 L40 0Z', '#fff', 7) + p('M-40 -2 L-66 60 L-4 170Z', '#a63a70', 7) + p('M40 -2 L66 60 L4 170Z', '#a63a70', 7),
    hat: () => p('M-130 -10 C-144 -110 -90 -186 6 -186 C100 -186 146 -110 130 -10 C122 -60 90 -96 30 -110 C-10 -70 -100 -70 -130 -10Z', '#1d1420') + '<circle cx="-134" cy="42" r="10" fill="#ffc531" stroke="#1c120d" stroke-width="5"/><circle cx="134" cy="42" r="10" fill="#ffc531" stroke="#1c120d" stroke-width="5"/>', over: glasses},
};

// turn runs from -1, looking left, to 1, looking right. The features slide across the face.
const head = (f, k, {turn = 0, talk, shock = 0, brow = shock, mood = shock, down = 0}) => {
  const t = turn * 38, blink = (f + k.seed) % 74 < 4 && shock < .5, open = talk ? 9 + 17 * abs(sin(f * .85) * sin(f * .37 + 1)) : 0, r = 30 + shock * 9;
  const eye = (x) => blink ? line(`M${x - 24} -12 q24 14 48 0`)
    : `<ellipse cx="${x}" cy="-14" rx="${r - 3}" ry="${r}" fill="#fff" stroke="${O}" stroke-width="7"/><circle cx="${x + turn * 11}" cy="${-14 + down * 12}" r="${15 - shock * 4}" fill="${O}"/><circle cx="${x + turn * 11 + 5}" cy="${-20 + down * 12}" r="5" fill="#fff"/>`;
  const eyebrow = (x, d) => line(`M${x - 30} ${-62 - brow * 22 + d * mood * 9} Q${x} ${-78 - brow * 24} ${x + 30} ${-62 - brow * 22 - d * mood * 9}`, k.hair, 15);
  const mouth = talk ? p(`M${t - 34} 68 Q${t} 62 ${t + 34} 68 Q${t + 26} ${74 + open * 1.7} ${t} ${74 + open * 1.8} Q${t - 26} ${74 + open * 1.7} ${t - 34} 68Z`, '#6d1f1f', 7) + plain(`M${t - 17} ${74 + open} q17 -12 34 0 q-17 14 -34 0`, '#e8736a')
    : shock > .5 ? `<ellipse cx="${t}" cy="80" rx="16" ry="21" fill="#6d1f1f" stroke="${O}" stroke-width="7"/>` : line(`M${t - 36} ${74 + mood * 12} Q${t} ${104 - mood * 44} ${t + 36} ${74 + mood * 12}`);
  const sweat = shock ? [[-104, 0], [104, 14]].map(([x, d]) => { const q = ((f + d) % 30) / 30; return `<path d="M${x} ${-70 + q * 90} q-15 24 0 30 q15 -6 0 -30Z" fill="#8fd8ff" stroke="${O}" stroke-width="5" opacity="${shock * (1 - q ** 3)}"/>`; }).join('') : '';
  return p(`M${-118 + turn * 12} 0 q-34 -26 -30 12 q4 40 34 34`, k.skin, 8) + p(`M${118 + turn * 12} 0 q34 -26 30 12 q-4 40 -34 34`, k.skin, 8)
    + p('M-124 -20 C-128 -128 -66 -150 0 -150 C66 -150 128 -128 124 -20 C122 78 72 132 0 134 C-72 132 -122 78 -124 -20Z', k.skin)
    + plain('M70 -134 C120 -110 122 -60 120 -20 C118 74 70 128 0 130 C60 100 92 50 92 -20 C92 -70 86 -110 70 -134Z', k.shade, 'opacity=".55"') + (k.under?.(t) ?? '')
    + `<ellipse cx="${t - 78}" cy="40" rx="20" ry="12" fill="#ff6f5e" opacity=".3"/><ellipse cx="${t + 78}" cy="40" rx="20" ry="12" fill="#ff6f5e" opacity=".3"/>`
    + eye(t - 42) + eye(t + 42) + eyebrow(t - 44, 1) + eyebrow(t + 44, -1) + line(`M${t + turn * 8 - 8} 14 q${14 + turn * 10} 24 ${turn * 14 - 10} 24`, O, 7) + mouth + (k.over?.(t) ?? '') + k.hat() + sweat;
};

// A person. x, y is the middle of the shoulders. left and right are where the hands go, measured from there. hold is drawn in the right hand.
export const person = (f, {who, x, y, s = 1, left = [-150, 250], right = [150, 250], bendL = 40, bendR = -40, hold = '', legs, front = true, tilt = 0, ...face}) => {
  const k = LOOKS[who] ?? LOOKS.junior, bob = sin(f / 9 + k.seed) * 4 + (face.talk ? sin(f * .7) * 4 : 0), r = arm([98, 60], right, bendR, k.top, k.skin);
  return at(x, y, `${legs ? `<ellipse cx="0" cy="610" rx="170" ry="26" fill="#000" opacity=".35"/>${p('M-74 330 L-84 580 h70 L-2 380 L14 580 h70 L78 330Z', '#33507f')}${p('M-92 572 h84 v36 h-104 q-4 -30 20 -36Z', '#f1ede4')}${p('M10 572 h78 q28 8 24 36 h-102Z', '#f1ede4')}` : ''}
    ${k.behind ? at(0, bob - 150, k.behind()) : ''}<g transform="translate(0 ${bob * .4})">${arm([-98, 60], left, bendL, k.top, k.skin)}${front ? '' : hold + r}
    ${p('M-118 58 Q-100 6 -40 0 H40 Q100 6 118 58 L110 350 H-110Z', k.top)}${plain('M60 4 Q100 10 114 58 L106 346 H46 Q88 200 60 4Z', k.dark, 'opacity=".6"')}${p('M-36 -20 h72 v26 q-36 34 -72 0Z', k.neck, 8)}${k.body()}</g>
    ${at(0, bob - 150, head(f, k, face), 1, tilt + (face.talk ? sin(f * .5) * 2 : 0))}<g transform="translate(0 ${bob * .4})">${front ? hold + r : ''}</g>`, s);
};

// The back of a phone, for someone who holds it to their ear.
export const phoneBack = (x, y, r) => at(x, y, `<rect x="-44" y="-86" width="88" height="172" rx="18" fill="#4b7bec" stroke="${O}" stroke-width="9"/><rect x="-30" y="-72" width="34" height="42" rx="10" fill="#23262e"/><circle cx="-13" cy="-58" r="7" fill="#9fc0ff"/>`, 1, r);
// state: scan, paid, bad or dead.
export const phone = (f, x, y, r, state) => at(x, y, state === 'dead'
  ? `<rect x="-54" y="-96" width="108" height="190" rx="18" fill="#2b2e36" stroke="${O}" stroke-width="9"/><rect x="-42" y="-78" width="84" height="154" rx="6" fill="#0c0d10"/><rect x="-26" y="-20" width="46" height="28" rx="5" fill="none" stroke="#ff4b3e" stroke-width="6"/><rect x="22" y="-12" width="6" height="12" fill="#ff4b3e"/><rect x="-20" y="-14" width="9" height="16" fill="#ff4b3e" opacity="${f % 16 < 9 ? 1 : .15}"/><path d="M-30 -66 L-6 -66 L-30 40Z" fill="#fff" opacity=".12"/>`
  : `<rect x="-46" y="-86" width="92" height="168" rx="16" fill="#23262e" stroke="${O}" stroke-width="9"/><rect x="-36" y="-72" width="72" height="140" rx="6" fill="${{paid: '#22b573', bad: '#e0392b'}[state] ?? '#eaf2ff'}"/>${state === 'paid' ? line('M-18 -6 l14 16 l26 -34', '#fff', 12) : state === 'bad' ? line('M0 -42 V2 M0 30 v2', '#fff', 14) : `<path d="M-22 -30 h16 v16 h-16z M6 -30 h16 v16 h-16z M-22 0 h16 v16 h-16z M8 2 h12 v12" fill="none" stroke="#23262e" stroke-width="6"/>`}`, 1, r);
export const coin = (x, y, s, spin) => `<g transform="translate(${x} ${y}) scale(${s * max(.14, abs(cos(spin)))} ${s})"><circle r="62" fill="${C.gold}" stroke="${O}" stroke-width="10"/><circle r="44" fill="none" stroke="#c98a10" stroke-width="7"/><text y="25" font-size="66" text-anchor="middle" fill="#7a4d00">₹</text></g>`;
export const letter = (x, y, s, r) => at(x, y, `${p('M-62 -42 H62 V42 H-62Z', '#fff6e0')}${line('M-60 -38 L0 12 L60 -38', O, 8)}`, s, r);
export const burst = (x, y, f, from, len = 26) => f < from || f >= from + len ? '' : Array.from({length: 12}, (_, i) => {
  const a = i / 12 * 2 * Math.PI, t = (f - from) / len, r = 60 + 260 * (1 - (1 - t) ** 3);
  return `<circle cx="${x + cos(a) * r}" cy="${y + sin(a) * r * .8}" r="${16 * (1 - t)}" fill="${i % 2 ? C.yellow : '#fff'}"/>`;
}).join('');
const steam = (f, x, y) => [0, 1].map((i) => { const k = ((f + i * 22) % 66) / 66; return `<path d="M${x + i * 12 - 10} ${y - k * 150} q${20 * sin(k * 6 + i)} -26 0 -52 q${-20 * sin(k * 6)} -24 0 -46" fill="none" stroke="#fff" stroke-width="${9 + k * 10}" stroke-linecap="round" opacity="${.34 * sin(k * Math.PI)}"/>`; }).join('');
const cloud = (f, x, y, s) => at(x + sin(f / 30 + y) * 10, y, '<path d="M-300 60 q-60 -100 50 -120 q30 -100 150 -70 q90 -90 190 10 q130 -20 130 80 q80 60 0 100Z" fill="#e9e4ff"/><path d="M-300 60 q250 -56 520 0Z" fill="#b9afe8"/>', s);

// What a node in a flow looks like. Each stands on y 0 and is about 270 wide and 300 tall.
const pillars = [-88, -40, 40, 88].map((x) => p(`M${x - 13} -30 V-170 H${x + 13} V-30Z`, '#fffaf0', 7)).join('');
export const props = {
  bank: () => p('M-134 0 V-30 H134 V0Z', '#cfc4b4') + p('M-116 -30 V-170 H116 V-30Z', '#e4d8c2') + pillars + p('M-20 -30 V-104 q20 -22 40 0 V-30Z', '#7a4326', 7) + p('M-140 -170 V-196 H140 V-170Z', '#2f8f6b') + p('M-126 -196 L0 -284 L126 -196Z', '#37a87d') + `<circle cx="0" cy="-228" r="22" fill="${C.gold}" stroke="${O}" stroke-width="7"/><text y="-218" font-size="27" text-anchor="middle" fill="#7a4d00">₹</text>`,
  phone: () => p('M-78 -10 q0 10 14 10 H64 q14 0 14 -10 V-276 q0 -18 -18 -18 H-60 q-18 0 -18 18Z', '#23262e') + plain('M-62 -26 V-266 H62 V-26Z', '#eaf2ff') + plain('M-62 -266 H62 V-222 H-62Z', '#4b7bec') + [-196, -150, -104].map((y) => plain(`M-44 ${y} h${y === -104 ? 54 : 88} v22 h-${y === -104 ? 54 : 88}Z`, '#b8c8e6')).join('') + '<circle cx="0" cy="-46" r="10" fill="#4b7bec"/>',
  qr: () => p('M-108 0 L-96 -26 H96 L108 0Z', '#a8642f') + p('M-104 -26 V-284 H104 V-26Z', '#fff') + `<text y="-240" font-size="40" text-anchor="middle" fill="#5b36b0">SCAN</text>` + [[-76, -216], [12, -216], [-76, -120]].map(([x, y]) => `<rect x="${x}" y="${y}" width="62" height="62" fill="none" stroke="${O}" stroke-width="13"/><rect x="${x + 21}" y="${y + 21}" width="20" height="20" fill="${O}"/>`).join('') + plain('M6 -126 h22 v22 h-22z M44 -126 h34 v20 h-34z M22 -92 h28 v28 h-28z M60 -84 h20 v32 h-20z', O),
  office: () => p('M-104 0 V-250 H104 V0Z', '#5a67c9') + plain('M44 -246 H100 V-4 H44Z', '#3f4aa0') + [-212, -158, -104].map((y) => [-76, -22, 32].map((x) => `<rect x="${x}" y="${y}" width="40" height="32" fill="#ffe08a" stroke="${O}" stroke-width="6"/>`).join('')).join('') + p('M-26 0 V-52 H26 V0Z', '#2a1a14', 7) + p('M-116 -250 V-278 H116 V-250Z', '#7a86e0') + line('M0 -278 V-318', O, 9) + `<circle cx="0" cy="-322" r="11" fill="#ff4b3e" stroke="${O}" stroke-width="6"/>`,
  server: (f) => p('M-96 0 V-280 H96 V0Z', '#39415a') + [-256, -170, -84].map((y, i) => p(`M-76 ${y} h152 v62 h-152Z`, '#59648a', 7) + [0, 1, 2].map((j) => `<circle cx="${-50 + j * 28}" cy="${y + 31}" r="8" fill="${(Math.floor(f / 7) + i + j) % 3 ? '#5fe0a0' : '#24513f'}"/>`).join('') + line(`M36 ${y + 31} h24`, O, 7)).join(''),
  database: () => p('M-104 -230 V-36 C-104 12 104 12 104 -36 V-230Z', '#e0784a') + line('M-104 -166 C-104 -120 104 -120 104 -166 M-104 -100 C-104 -54 104 -54 104 -100') + '<ellipse cx="0" cy="-230" rx="104" ry="42" fill="#f5a06f" stroke="#1c120d" stroke-width="9"/>',
  box: () => p('M-116 0 V-180 H116 V0Z', '#d99a55') + plain('M56 -176 H112 V-4 H56Z', '#b67a3a') + p('M-116 -180 L-156 -236 H-30 L0 -180Z', '#edb877') + p('M116 -180 L156 -236 H30 L0 -180Z', '#edb877') + line('M-60 -60 h70', O, 9) + line('M-60 -90 h40', O, 9),
  tower: (f) => line('M-70 0 L-12 -236 M70 0 L12 -236 M-56 -58 H56 M-42 -116 H42 M-28 -174 H28 M-56 -58 L42 -116 M56 -58 L-42 -116 M-42 -116 L28 -174 M42 -116 L-28 -174', O, 20) + line('M-70 0 L-12 -236 M70 0 L12 -236 M-56 -58 H56 M-42 -116 H42 M-28 -174 H28 M-56 -58 L42 -116 M56 -58 L-42 -116 M-42 -116 L28 -174 M42 -116 L-28 -174', '#e9edf5', 9) + `<circle cx="0" cy="-250" r="20" fill="#ff4b3e" stroke="${O}" stroke-width="8"/>` + [0, 1].map((i) => f % 30 < i * 8 ? '' : line(`M${-44 - i * 32} ${-282 - i * 16} q-26 32 0 ${64 + i * 32} M${44 + i * 32} ${-282 - i * 16} q26 32 0 ${64 + i * 32}`, '#4b7bec', 10)).join(''),
  lift: (f) => p('M-120 0 V-290 H120 V0Z', '#8d99b0') + p('M-84 0 V-226 H84 V0Z', '#2a3150', 7) + p('M-84 0 V-226 H-6 V0Z', '#d7deea', 7) + p('M6 0 V-226 H84 V0Z', '#d7deea', 7) + p('M-52 -240 V-278 H52 V-240Z', '#1c120d', 6) + `<path d="M-24 -250 l12 -18 12 18z" fill="${f % 30 < 18 ? '#5fe0a0' : '#24513f'}"/><path d="M4 -266 l12 18 12 -18z" fill="#6d2a2a"/><circle cx="102" cy="-116" r="8" fill="#ffd35c" stroke="${O}" stroke-width="5"/>`,
  gate: () => p('M-128 0 V-160 H-56 V0Z', '#ffd35c') + p('M-116 -146 H-68 V-96 H-116Z', '#bfe6f5', 6) + p('M-76 -150 L138 -196 V-170 L-76 -124Z', '#fff', 8) + [0, 1, 2].map((i) => plain(`M${-30 + i * 60} ${-157 - i * 13} l30 -6 v18 l-30 6Z`, '#d6322c')).join('') + p('M-140 -160 V-190 H-44 V-160Z', '#d6322c') + p('M96 0 V-120 H122 V0Z', '#8d99b0', 7) + line('M-92 -190 V-262', O, 9) + p('M-126 -262 H-58 V-292 H-126Z', '#39415a', 7) + `<circle cx="-76" cy="-277" r="7" fill="#5fe0a0"/>`,
  train: () => p('M-118 -34 V-226 Q-118 -290 -50 -290 H50 Q118 -290 118 -226 V-34Z', '#2f5fb3') + p('M-88 -150 V-236 Q-88 -258 -60 -258 H60 Q88 -258 88 -236 V-150Z', '#dff1fb', 7) + line('M0 -256 V-152', O, 7) + plain('M-113 -128 H113 V-100 H-113Z', '#ffd35c') + '<circle cx="-72" cy="-68" r="17" fill="#ffe9a8" stroke="#1c120d" stroke-width="7"/><circle cx="72" cy="-68" r="17" fill="#ffe9a8" stroke="#1c120d" stroke-width="7"/>' + p('M-134 0 L-112 -34 H112 L134 0Z', '#39415a'),
  gamepad: () => p('M-120 -40 C-150 -210 -110 -226 -60 -212 H60 C110 -226 150 -210 120 -40 C108 0 66 -20 46 -82 H-46 C-66 -20 -108 0 -120 -40Z', '#f4f0e6') + line('M-72 -178 V-126 M-98 -152 H-46', O, 20) + [[72, -180, '#5fe0a0'], [72, -124, '#4b7bec'], [44, -152, '#ff8a7a'], [100, -152, '#ffc531']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="13" fill="${c}" stroke="${O}" stroke-width="6"/>`).join(''),
  tv: (f) => p('M-60 0 L-36 -46 H36 L60 0Z', '#39415a') + p('M-138 -46 V-250 H138 V-46Z', '#23262e') + plain('M-120 -64 V-232 H120 V-64Z', '#4fae62') + `<ellipse cx="0" cy="-140" rx="96" ry="44" fill="#6cc57d"/>` + p('M-14 -116 V-172 H14 V-116Z', '#e8c98a', 5) + `<circle cx="${-60 + (f * 3) % 120}" cy="${-190 + abs(sin(f / 8)) * 20}" r="9" fill="#d6322c" stroke="${O}" stroke-width="4"/><rect x="66" y="-224" width="48" height="22" rx="5" fill="#d6322c"/><text x="90" y="-207" font-size="17" text-anchor="middle" fill="#fff">LIVE</text>`,
  laptop: () => p('M-108 -34 V-230 Q-108 -246 -92 -246 H92 Q108 -246 108 -230 V-34Z', '#39415a') + plain('M-90 -50 V-228 H90 V-50Z', '#eaf2ff') + plain('M-90 -228 H90 V-196 H-90Z', '#b8c8e6') + [-172, -138, -104].map((y, i) => plain(`M-68 ${y} h${[130, 96, 116][i]} v16 h-${[130, 96, 116][i]}Z`, '#b8c8e6')).join('') + p('M-146 0 L-112 -34 H112 L146 0Z', '#8d99b0'),
  cloud: () => p('M-92 -60 C-160 -64 -152 -160 -88 -156 C-84 -236 22 -256 46 -182 C120 -206 158 -100 98 -60Z', '#dff1fb') + line('M-40 -30 V-6 M0 -30 V-6 M40 -30 V-6', '#4b7bec', 12),
  clock: (f) => `<circle cx="0" cy="-140" r="122" fill="#fff6e0" stroke="${O}" stroke-width="12"/>` + Array.from({length: 12}, (_, i) => line(`M${96 * sin(i * Math.PI / 6)} ${-140 - 96 * cos(i * Math.PI / 6)} L${106 * sin(i * Math.PI / 6)} ${-140 - 106 * cos(i * Math.PI / 6)}`, O, 7)).join('') + line('M0 -140 L-44 -174', O, 14) + line(`M0 -140 L${78 * sin(f / 14)} ${-140 - 78 * cos(f / 14)}`, '#d6322c', 9) + `<circle cx="0" cy="-140" r="11" fill="${O}"/>`,
  shop: () => p('M-124 0 V-200 H124 V0Z', '#1f7f78') + p('M-96 -30 V-140 H8 V-30Z', '#ffe6a3', 7) + p('M34 0 V-140 H96 V0Z', '#7a4326', 7) + [0, 1, 2, 3, 4, 5].map((i) => p(`M${-138 + i * 46} -270 h46 v66 q-23 34 -46 0Z`, i % 2 ? '#fff3da' : '#d6322c', 7)).join(''),
};
const guess = [[/lift|elevator/i, 'lift'], [/toll|gate$|barrier/i, 'gate'], [/train|rail|irctc/i, 'train'], [/game|player|controller/i, 'gamepad'], [/\btv\b|match|stream/i, 'tv'], [/laptop|website|incognito/i, 'laptop'], [/cloud|internet/i, 'cloud'], [/clock|time|samay/i, 'clock'], [/network|tower|signal/i, 'tower'], [/qr|scan/i, 'qr'], [/bank|a\/c|account/i, 'bank'], [/shop|dukan|stall|store/i, 'shop'], [/cache|queue|box/i, 'box'], [/^db$|data|sql/i, 'database'], [/app|phone|tum|tu\b|user|client|browser|mobile/i, 'phone'], [/npci|visa|gateway|company|office/i, 'office']];
export const propFor = (name) => guess.find(([r]) => r.test(name))?.[1] ?? 'server';

export const defs = `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1246"/><stop offset=".45" stop-color="#3a2470"/><stop offset=".66" stop-color="#b4487a"/><stop offset=".82" stop-color="#ff9a5a"/></linearGradient>
<linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#241757"/><stop offset=".6" stop-color="#7a3a86"/><stop offset="1" stop-color="#ef7f63"/></linearGradient>
<linearGradient id="road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a4a5e"/><stop offset="1" stop-color="#2c1f3d"/></linearGradient><linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a55a34"/><stop offset="1" stop-color="#5a2f22"/></linearGradient>
<linearGradient id="room" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b5f78"/><stop offset="1" stop-color="#3f8a96"/></linearGradient><radialGradient id="glow"><stop offset="0" stop-color="#ffd87a" stop-opacity=".62"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient></defs>`;
const stars = (f, top, h, n) => Array.from({length: n}, (_, i) => `<circle cx="${(i * 397) % 1300 - 110}" cy="${top + (i * 631) % h}" r="${2 + i % 3}" fill="#fff" opacity="${.35 + .45 * abs(sin(f / 24 + i))}"/>`).join('');

export const places = {
  // An evening street. The sky goes on above the frame, so a scene can pan up.
  street: (f) => `<rect x="-300" y="-1700" width="1700" height="3700" fill="url(#sky)"/>${stars(f, -1650, 1900, 60)}
    <path d="M-300 1300 V600 H-40 V500 H230 V620 H290 V560 H480 V700 H620 V600 H800 V480 H1000 V640 H1400 V1570 H-300Z" fill="#231c47"/><path d="M-300 1400 V820 H0 V760 H40 V820 H250 V700 H470 V1570 H-300Z" fill="#1a1538"/>
    ${[[60, 560], [150, 560], [60, 690], [150, 690], [60, 820], [330, 640], [330, 770], [410, 770], [410, 900]].map(([x, y], i) => `<rect x="${x}" y="${y}" width="44" height="62" fill="#ffcf6b" opacity="${i % 3 ? .75 : .25}"/>`).join('')}
    <path d="M-300 640 Q200 760 620 560 T1400 600" fill="none" stroke="#0d0a1f" stroke-width="5"/>${Array.from({length: 9}, (_, i) => { const x = -60 + i * 90, y = 676 + 26 * sin(i / 2.2); return `<circle cx="${x}" cy="${y}" r="26" fill="#ffb84a" opacity="${.12 + .1 * sin(f / 8 + i * 2)}"/><circle cx="${x}" cy="${y}" r="9" fill="${['#ffd97a', '#ff8a6b', '#8fe3c8'][i % 3]}"/>`; }).join('')}
    <rect x="-300" y="1560" width="1700" height="700" fill="url(#road)"/><path d="M-300 1562 H1400" stroke="${O}" stroke-width="9"/>`,
  // A quiet skyline with open ground from y down, for diagrams and endings.
  plaza: (f, y = 905) => `<rect width="1080" height="${y}" fill="url(#dusk)"/>${stars(f, 0, y * .6, 26)}<path d="M0 ${y} V${y - 190} H90 V${y - 260} H210 V${y - 150} H330 V${y - 230} H430 V${y - 170} H600 V${y - 280} H700 V${y - 160} H850 V${y - 240} H960 V${y - 180} H1080 V${y}Z" fill="#2a1d50" opacity=".6"/><rect y="${y}" width="1080" height="${1920 - y}" fill="url(#road)"/><path d="M0 ${y} H1080" stroke="${O}" stroke-width="9"/>`,
  room: (f) => `<rect width="1080" height="1920" fill="url(#room)"/>${p('M560 740 H980 V1080 H560Z', '#241757', 12)}${stars(f, 760, 200, 14).replace(/cx="(-?\d+)"/g, (_, x) => `cx="${580 + (abs(x) * 7) % 380}"`)}${plain('M566 1074 V960 H640 V910 H720 V980 H800 V930 H880 V990 H974 V1074Z', '#120c30')}${line('M770 746 V1074 M566 900 H974', '#e9dcc4', 12)}${p('M110 780 H330 V1010 H110Z', '#f3ead9')}${line('M150 850 h140 M150 900 h100 M150 950 h120', '#8c2f5e', 12)}<rect y="1500" width="1080" height="420" fill="#4a2b3d"/><path d="M0 1500 H1080" stroke="${O}" stroke-width="9"/>`,
};

// Two seats in a plane. The clouds slide past outside. The laptop is on the plane's Wi-Fi, because a login needs a network; only the phone is offline.
export const cabin = {
  behind: (f) => `<rect width="1080" height="1920" fill="#dfe6f2"/>${p('M-20 -20 H1100 V250 Q540 330 -20 250Z', '#b9c6dc')}${line('M-20 300 Q540 380 1100 300', '#f7faff', 14)}${[200, 700].map((x, i) => `<clipPath id="pane${i}"><rect x="${x}" y="600" width="190" height="260" rx="86"/></clipPath><g clip-path="url(#pane${i})"><rect x="${x}" y="600" width="190" height="260" fill="#6cb8f2"/>${[0, 1, 2].map((k) => at(x + 420 - (f * 2.2 + k * 230 + i * 90) % 690, 700 + k * 60, '<path d="M-90 26 q-20 -34 16 -40 q12 -34 50 -22 q32 -30 64 4 q44 -6 44 28 q24 20 0 30Z" fill="#fff"/>')).join('')}</g><rect x="${x}" y="600" width="190" height="260" rx="86" fill="none" stroke="#1c120d" stroke-width="20"/><rect x="${x}" y="600" width="190" height="260" rx="86" fill="none" stroke="#fff" stroke-width="8"/>`).join('')}
    ${[290, 790].map((x) => p(`M${x - 190} 1960 V1010 Q${x - 190} 860 ${x - 60} 850 H${x + 60} Q${x + 190} 860 ${x + 190} 1010 V1960Z`, '#2f5fb3') + p(`M${x - 130} 1000 Q${x - 130} 880 ${x - 40} 880 H${x + 40} Q${x + 130} 880 ${x + 130} 1000Z`, '#f3f6fb')).join('')}`,
  front: (f, ok) => `${p('M-20 1500 H1100 V1570 H-20Z', '#c9d3e4')}${p('M-20 1570 H1100 V1960 H-20Z', '#24488a')}${line('M540 1575 V1960', O, 9)}${at(330, 1500, `${p('M-170 0 L-150 -200 H150 L170 0Z', '#8d99b0')}${p('M-200 0 H200 V22 H-200Z', '#6f7b93')}${words('Wi-Fi ON', {x: 0, y: -62, w: 230, h: 60, max: 54, color: ok ? '#5fe0a0' : '#fff', stroke: 9})}${[22, 44].map((r) => line(`M${-r} ${-112 - r * .4} Q0 ${-112 - r * 1.25} ${r} ${-112 - r * .4}`, '#fff', 9)).join('')}<circle cx="0" cy="-110" r="8" fill="#fff"/>`)}`,
};
// Two homes on one call, split down the middle: warm on the left, evening on the right.
export const call = {
  left: () => `<rect width="1080" height="1920" fill="#f4bd72"/>${[60, 180, 300, 420].map((x) => plain(`M${x} 0 h48 V1500 h-48Z`, '#efb060')).join('')}${p('M-40 1130 Q-40 1060 40 1060 H560 V1500 H-40Z', '#2f8f6b')}${line('M250 1066 V1500', '#23795c', 9)}`,
  right: (f) => `<rect x="540" width="540" height="1920" fill="#2f4a86"/>${p('M610 610 H1010 V900 H610Z', '#141f4a', 12)}<circle cx="930" cy="690" r="34" fill="#ffe9a8"/>${stars(f, 640, 200, 10).replace(/cx="(-?\d+)"/g, (_, x) => `cx="${640 + (abs(x) * 7) % 330}"`)}${line('M810 616 V894', '#e9dcc4', 12)}${p('M560 1110 H1100 V1500 H560Z', '#5a67c9')}${p('M600 1070 h180 q30 0 30 40 v50 h-240 v-50 q0 -40 30 -40Z', '#f3f6fb')}`,
  front: () => `${p('M-20 1500 H540 V1960 H-20Z', '#a8472f')}${p('M540 1500 H1100 V1960 H540Z', '#22376b')}${line('M548 -20 L528 380 L556 760 L526 1140 L554 1520 L532 1960', O, 34)}${line('M548 -20 L528 380 L556 760 L526 1140 L554 1520 L532 1960', '#fff', 16)}`,
};
// An enlarged phone that shows a login code, with airplane mode on and the seconds running down.
export const codePhone = (f, code, app) => {
  const left = 1 - (f % 300) / 300, a = left * 2 * Math.PI;
  return `<rect x="-215" y="-255" width="430" height="510" rx="52" fill="#23262e" stroke="${O}" stroke-width="12"/><rect x="-185" y="-225" width="370" height="450" rx="30" fill="#f4f7ff"/>
    ${p('M-168 -176 l14 -5 14 -26 q6 -10 10 0 l-4 28 22 4 7 -9 h9 l-5 15 5 15 h-9 l-7 -9 -22 4 4 28 q-4 10 -10 0 l-14 -26 -14 -5z', '#ff8a1f', 5)}${words('Airplane mode', {x: 32, y: -172, w: 260, h: 50, max: 42, color: '#c25a00', stroke: 0})}
    ${words(app, {x: 0, y: -88, w: 320, h: 50, max: 42, color: '#64719a', stroke: 0})}${words(code, {x: 0, y: 10, w: 330, h: 110, max: 96, color: '#1d2a4d', stroke: 0})}
    <circle cx="0" cy="138" r="46" fill="none" stroke="#d5e1f7" stroke-width="18"/><path d="M0 92 A46 46 0 ${a > Math.PI ? 1 : 0} 1 ${46 * sin(a)} ${138 - 46 * cos(a)}" fill="none" stroke="#2563eb" stroke-width="18"/>`;
};

const glass = (x, y) => p(`M${x - 26} ${y - 70} h52 l-8 70 h-36Z`, '#c7772e', 7) + plain(`M${x - 24} ${y - 68} h48 l-1 12 h-46Z`, '#f0c48a') + plain(`M${x - 16} ${y - 50} h8 l3 40 h-6Z`, '#fff', 'opacity=".45"');
export const stall = {
  behind: () => `${p('M470 640 H1200 V1560 H470Z', '#5a2f22')}${plain('M479 640 H1200 V1300 H479Z', 'url(#wall)')}<path d="M470 780 H1200" stroke="${O}" stroke-width="16"/>${[560, 650, 960, 1050].map((x, i) => p(`M${x - 34} 772 v-74 q0 -16 14 -16 h40 q14 0 14 16 v74Z`, ['#d9572c', '#e8b13a', '#4f9c78', '#d9572c'][i], 7) + plain(`M${x - 24} 728 h48 v24 h-48Z`, '#fff3da')).join('')}`,
  front: (f, sign) => `${p('M420 1190 H1200 V1560 H420Z', '#1f7f78')}${plain('M425 1194 H1200 V1262 H425Z', '#000', 'opacity=".22"')}${p('M392 1150 H1200 V1204 H392Z', '#a8642f')}${line('M400 1166 H1200', '#d99455', 7)}${words(sign, {x: 750, y: 1370, w: 560, h: 150, max: 112, color: C.yellow, stroke: 14})}
    ${glass(470, 1150)}${glass(536, 1150)}${steam(f, 470, 1078)}${p('M598 1150 V1010 H700 V1150Z', '#fff', 8)}<text x="649" y="1046" font-size="25" text-anchor="middle" fill="#5b36b0">UPI</text>${[[614, 1056], [660, 1056], [614, 1102]].map(([x, y]) => `<rect x="${x}" y="${y}" width="26" height="26" fill="none" stroke="${O}" stroke-width="8"/>`).join('')}<path d="M662 1104 h10 v10 h12 v14 h-24z" fill="${O}"/>
    ${at(950, 1150, `${p('M-86 0 Q-104 -96 -56 -122 H56 Q104 -96 86 0Z', '#b8c0c9')}${plain('M40 -116 Q92 -92 76 -6 H38 Q66 -60 40 -116Z', '#7f8a97')}${p('M-60 -122 h120 l-14 -22 h-92Z', '#98a2ae')}${p('M-12 -146 q12 -22 24 0Z', '#2a1a14')}${p('M-84 -76 Q-146 -90 -152 -136 l26 -4 Q-118 -108 -74 -110Z', '#b8c0c9')}<path d="M-52 -146 Q0 -226 52 -146" fill="none" stroke="${O}" stroke-width="14"/>`)}
    ${Array.from({length: 10}, (_, i) => p(`M${420 + i * 82} 560 h82 v92 q-41 60 -82 0Z`, i % 2 ? '#fff3da' : '#d6322c')).join('')}${p('M440 500 H1200 V566 H416Z', '#d6322c')}<path d="M560 640 V700" stroke="${O}" stroke-width="8"/><circle cx="560" cy="728" r="${270 + sin(f / 5) * 5}" fill="url(#glow)"/><circle cx="560" cy="724" r="30" fill="#fff2b8" stroke="${O}" stroke-width="7"/>`,
};
export const skyBank = (f, sign, hit) => {
  const h = f - hit, q = h >= 0 ? Math.exp(-h / 7) * sin(h * .8) * .09 : 0;
  return `${cloud(f, 140, -560, .5)}${cloud(f, 960, -1130, .45)}${cloud(f, 540, -330, 1.65)}<g transform="translate(540 -400) scale(${1.95 * (1 + q)} ${1.8 * (1 - q)})">${props.bank()}</g>${words(sign, {x: 540, y: -640, w: 470, h: 90, max: 64, stroke: 15})}`;
};
