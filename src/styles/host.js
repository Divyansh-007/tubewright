// The host: one person, large and seen from the waist up, who talks to the viewer, points and reacts.
import {O, at, key, line, p, plain} from './cartoon-parts.js';

const {sin, abs, max} = Math;

// Arms run from the shoulder to the wrist [x, y], with the hand turned by its last number. bend pushes the elbow out.
// brow: height, tilt (up is worried, down is stern) and how far one brow lifts. eyes: how open each is. look: where the pupils go. smile: from -1 to 1. gape: an open mouth.
const REST = {hand: 'none', to: [235, 660, 0], bend: 30};
const MOODS = {
  explain: {right: {hand: 'open', to: [262, 150, 28], bend: 70}, left: {hand: 'open', to: [-262, 170, -28], bend: -70}, brow: [.25, 0, 0], eyes: [1, 1], look: [0, 0], smile: .5, gape: 0, tilt: 0},
  point: {right: {hand: 'point', to: [268, -28, 24], bend: 85}, left: REST, brow: [.4, 0, .3], eyes: [1, 1], look: [.7, -.5], smile: .6, gape: 0, tilt: 3},
  shock: {right: {hand: 'open', to: [176, -52, -10], bend: 105}, left: {hand: 'open', to: [-176, -52, 10], bend: -105}, brow: [1.3, .5, 0], eyes: [1.28, 1.28], look: [0, 0], smile: 0, gape: 1, tilt: 0},
  think: {right: {hand: 'fist', to: [74, 28, -24], bend: 150}, left: REST, brow: [.2, -.2, 1], eyes: [.86, 1], look: [-.6, -.8], smile: -.25, gape: 0, tilt: -5},
  wink: {right: {hand: 'thumb', to: [250, 60, 6], bend: 80}, left: REST, brow: [.5, 0, .4], eyes: [1, 0], look: [0, 0], smile: 1, gape: 0, tilt: 5},
  no: {right: {hand: 'point', to: [246, -20, -4], bend: 85}, left: REST, brow: [-.25, -.9, 0], eyes: [.82, .82], look: [0, 0], smile: -.7, gape: 0, tilt: 0},
};
export const hostMoods = Object.keys(MOODS);

const LOOKS = {
  senior: {skin: '#bd7a48', shade: '#96592f', hair: '#3a3338', seam: true, sleeve: '#f3ead9', fold: '#cdbfa6',
    body: (turn) => p('M-206 70 Q-150 14 -70 4 H70 Q150 14 206 70 L196 620 H-196Z', '#f3ead9', 11) + p('M-64 0 L0 96 L64 0Z', '#bd7a48', 9) + p('M-66 -2 L-104 54 L-20 128 L0 92Z', '#fffaf0', 9) + p('M66 -2 L104 54 L20 128 L0 92Z', '#fffaf0', 9)
      + p('M-206 70 Q-160 24 -106 14 Q-70 250 -34 620 H-198Z', '#23795c', 11) + p('M206 70 Q160 24 106 14 Q70 250 34 620 H198Z', '#23795c', 11) + plain('M202 80 L192 614 H138 Q176 330 160 40Z', '#185a44', 'opacity=".7"') + [210, 300, 390].map((y) => `<circle cx="2" cy="${y}" r="8" fill="#cdbfa6" stroke="${O}" stroke-width="5"/>`).join('') + `<circle cx="-116" cy="190" r="33" fill="#ffc400" stroke="${O}" stroke-width="8"/><text transform="translate(-116 209) ${turn}" font-size="52" text-anchor="middle" font-family="Anton" fill="#d92a1c">?</text>`,
    under: (t) => p(`M-142 -26 C-142 60 -116 134 -62 164 Q0 192 62 164 C116 134 142 60 142 -26 C130 14 ${t + 92} 40 ${t + 70} 48 Q${t} 24 ${t - 70} 48 C${t - 92} 40 -130 14 -142 -26Z`, '#3a3338', 9) + line('M-84 118 q14 22 32 32 M92 104 q-12 26 -30 38 M-4 150 v18', '#8d868c', 6),
    cut: () => p('M-142 -38 C-158 -150 -96 -214 -10 -212 C20 -236 120 -206 138 -140 C152 -110 150 -70 142 -38 C134 -80 118 -106 92 -122 C40 -104 -50 -100 -92 -134 C-118 -110 -134 -80 -142 -38Z', '#3a3338', 11) + line('M-70 -184 Q-20 -200 30 -190 M-30 -160 Q30 -160 80 -176 M-126 -90 q-6 14 -8 26 M128 -92 q6 14 8 28', '#8d868c', 7),
    over: (t) => `<g fill="#fff" fill-opacity=".14" stroke="${O}" stroke-width="9"><rect x="${t - 104}" y="-66" width="94" height="86" rx="30"/><rect x="${t + 10}" y="-66" width="94" height="86" rx="30"/><path d="M${t - 10} -34 q10 -8 20 0 M${t - 104} -36 L-140 -44 M${t + 104} -36 L140 -44"/></g>` + line(`M${t - 88} -44 l18 -14 M${t + 26} -44 l18 -14`, '#fff', 6)},
  young: {skin: '#c98148', shade: '#a2622f', hair: '#231712', sleeve: '#ffc400', fold: '#dc9c00',
    body: (turn) => p('M-206 70 Q-150 14 -70 4 H70 Q150 14 206 70 L196 620 H-196Z', '#ffc400', 11) + plain('M200 80 L190 614 H132 Q176 330 156 36Z', '#dc9c00', 'opacity=".7"') + p('M-104 14 Q-116 78 0 120 Q116 78 104 14 Q60 72 0 74 Q-60 72 -104 14Z', '#e0a500', 10) + line('M-40 98 v84 M40 98 v74', '#fff', 11) + p('M-120 400 Q0 370 120 400 L136 560 H-136Z', '#eeb300', 9)
      + `<circle cx="0" cy="270" r="66" fill="#17130f"/><text transform="translate(0 308) ${turn}" font-size="106" text-anchor="middle" font-family="Anton" fill="#ff5a48">?</text>`,
    under: () => '',
    cut: () => p('M-142 -20 C-160 -120 -128 -196 -60 -206 C-30 -250 80 -256 128 -206 C172 -176 156 -80 142 -20 C138 -60 130 -86 116 -104 C70 -92 -10 -100 -40 -138 C-62 -104 -110 -90 -122 -78 C-134 -60 -138 -40 -142 -20Z', '#231712', 11) + line('M-30 -196 Q30 -226 96 -190 M0 -160 Q50 -150 104 -158', '#5a3d2e', 8),
    over: () => ''},
};
export const lookNames = Object.keys(LOOKS);

const capsule = (list, skin) => list.map(([d, w]) => `<path d="${d}" fill="none" stroke="${O}" stroke-width="${w + 16}" stroke-linecap="round" stroke-linejoin="round"/>`).join('') + list.map(([d, w]) => `<path d="${d}" fill="none" stroke="${skin}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
// Each hand starts at the wrist and points up. side is 1 for the hand on the right of the picture.
const HANDS = {
  none: () => '',
  open: (k) => capsule([['M-26 -58 L-42 -122', 25], ['M-8 -64 L-13 -140', 25], ['M12 -64 L18 -136', 25], ['M30 -54 L46 -112', 24], ['M-26 -20 L-66 -58', 26], ['M-14 -16 L-10 -46 M16 -16 L14 -46', 50]], k.skin) + line('M-22 -34 Q2 -20 26 -36', k.shade, 5),
  point: (k) => capsule([['M-18 -56 L-20 -152', 27], ['M-14 -18 L-12 -48 M18 -18 L18 -46', 50]], k.skin) + line('M4 -72 v26 M26 -66 v22 M-34 -40 Q-12 -22 12 -34', O, 7),
  fist: (k) => capsule([['M-16 -18 L-14 -54 M18 -18 L18 -52', 50]], k.skin) + line('M-10 -80 v30 M12 -80 v28 M32 -72 v22', O, 7),
  thumb: (k) => capsule([['M-22 -54 L-26 -128', 29], ['M-12 -18 L-10 -48 M20 -18 L20 -48', 50]], k.skin) + line('M6 -62 h36 M6 -42 h38 M8 -22 h34', O, 7),
};
const arm = (k, side, [hx, hy, r], bend, hand) => {
  const s = [side * 172, 96], dx = hx - s[0], dy = hy - s[1], L = Math.hypot(dx, dy) || 1, e = [(s[0] + hx) / 2 + side * abs(bend) * .9, (s[1] + hy) / 2 + abs(bend) * 1.5], d = `M${s} Q${e} ${hx} ${hy}`;
  const wrist = Math.atan2(hy - e[1], hx - e[0]) * 180 / Math.PI + 90, q = (color, w) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="butt" stroke-linejoin="round"/>`;
  return L < 1 ? '' : at(hx, hy, `<g transform="scale(${side} 1)">${HANDS[hand](k)}</g>`, 1.08, r) + `<circle cx="${s[0]}" cy="${s[1]}" r="58" fill="${O}"/>` + q(O, 104) + `<circle cx="${s[0]}" cy="${s[1]}" r="47" fill="${k.sleeve}"/>` + q(k.sleeve, 82) + (k.seam ? '' : `<circle cx="${s[0] - side * 24}" cy="${s[1] + 4}" r="44" fill="${k.sleeve}"/>`)
    + at(hx, hy, `<rect x="-50" y="-8" width="100" height="34" rx="14" fill="${k.fold}" stroke="${O}" stroke-width="10"/>`, 1, wrist);
};

const face = (f, k, m, talk) => {
  const [lift, tilt, one] = m.brow, t = m.look[0] * 12, blink = (f + 40) % 83 < 4, r = 33;
  const open = talk ? 8 + 22 * abs(sin(f * .8) * sin(f * .37 + 1)) : 0;
  const eye = (x, wide) => { const h = blink ? 0 : wide; return h < .12 ? line(`M${x - 28} -14 q28 ${wide < .12 ? -20 : 16} 56 0`, O, 10) : `<ellipse cx="${x}" cy="-18" rx="${r - 2}" ry="${r * 1.12 * h}" fill="#fff" stroke="${O}" stroke-width="8"/><circle cx="${x + m.look[0] * 13}" cy="${-16 + m.look[1] * 13}" r="${wide > 1.1 ? 13 : 17}" fill="${O}"/><circle cx="${x + m.look[0] * 13 + 6}" cy="${-23 + m.look[1] * 13}" r="6" fill="#fff"/>`; };
  const brow = (x, d, up) => { const y = -76 - lift * 22 - up * 24, a = d * tilt * 13; return line(`M${x - 34} ${y + a + 5} Q${x} ${y - 15} ${x + 34} ${y - a + 5}`, k.hair, 18); };
  const w = 44 + max(0, m.smile) * 12, y = 88, c = m.smile * 22;
  const mouth = m.gape > .5 ? `<ellipse cx="${t}" cy="100" rx="27" ry="${34 + open * .4}" fill="#5b1717" stroke="${O}" stroke-width="9"/><path d="M${t - 16} 118 q16 -16 32 0 q-16 14 -32 0" fill="#e8736a"/>`
    : talk ? p(`M${t - w} ${y - c * .3} Q${t} ${y + c * .2} ${t + w} ${y - c * .3} Q${t + w * .7} ${y + 8 + open * 1.7} ${t} ${y + 10 + open * 1.8} Q${t - w * .7} ${y + 8 + open * 1.7} ${t - w} ${y - c * .3}Z`, '#5b1717', 9) + plain(`M${t - w * .72} ${y + 3} Q${t} ${y + 9} ${t + w * .72} ${y + 3} L${t + w * .6} ${y + 6 + open * .35} Q${t} ${y + 12 + open * .4} ${t - w * .6} ${y + 6 + open * .35}Z`, '#fff')
    : m.smile > .8 ? p(`M${t - w} ${y - 10} Q${t} ${y + 6} ${t + w} ${y - 10} Q${t + 34} ${y + 44} ${t} ${y + 44} Q${t - 34} ${y + 44} ${t - w} ${y - 10}Z`, '#fff', 9)
    : line(`M${t - w * .85} ${y + 6 - c * .4} Q${t} ${y + 6 + c} ${t + w * .85} ${y + 6 - c * .4}`, O, 10);
  return p('M-134 -20 q-42 -26 -38 18 q6 48 46 40', k.skin, 10) + p('M134 -20 q42 -26 38 18 q-6 48 -46 40', k.skin, 10)
    + p('M-142 -44 C-148 -156 -82 -186 0 -186 C82 -186 148 -156 142 -44 C140 52 112 122 60 154 Q0 180 -60 154 C-112 122 -140 52 -142 -44Z', k.skin, 11)
    + plain('M88 -166 C140 -140 138 -70 136 -40 C134 50 108 118 58 149 Q34 162 10 164 C82 116 108 50 108 -40 C108 -90 104 -140 88 -166Z', k.shade, 'opacity=".5"') + k.under(t)
    + `<ellipse cx="${t - 92}" cy="42" rx="24" ry="13" fill="#ff6f5e" opacity=".32"/><ellipse cx="${t + 92}" cy="42" rx="24" ry="13" fill="#ff6f5e" opacity=".32"/>`
    + eye(t - 56, m.eyes[0]) + eye(t + 56, m.eyes[1]) + brow(t - 56, 1, 0) + brow(t + 56, -1, one) + line(`M${t + 2} 4 q24 30 -10 32`, O, 9) + mouth + k.cut() + k.over(t);
};

const lerp = (a, b, t) => Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], t)) : a + (b - a) * t;
const turned = (h, side) => [side * abs(h.to[0]), h.to[1], h.to[2]];
// x and y are the base of the neck. flip turns the host to the left, but keeps the letter on the shirt readable. moods is a list of {at, mood}. The pose moves from one mood to the next in a third of a second.
export const host = (f, {x, y, s = 1, moods = [], talk = false, look = 'senior', flip = false}) => {
  const k = LOOKS[look], i = max(0, moods.findLastIndex((m) => f >= m.at)), now = MOODS[moods[i]?.mood ?? 'explain'], was = i && MOODS[moods[i - 1].mood], t = i ? key(f, [[moods[i].at, 0], [moods[i].at + 9, 1]]) : 1;
  const mix = (get) => was ? lerp(get(was), get(now), t) : get(now), from = was && t < .5 ? was : now, live = talk ? 1 : 0;
  const m = {brow: mix((m) => m.brow), eyes: mix((m) => m.eyes), look: mix((m) => m.look), smile: mix((m) => m.smile), gape: mix((m) => m.gape), tilt: mix((m) => m.tilt)};
  const limb = (side, name) => { const to = mix((m) => turned(m[name], side)), hand = from[name].hand, move = hand === 'none' ? 0 : 1 + live; return arm(k, side, [to[0] + sin(f / 11 + side) * 4 * move, to[1] + sin(f / 8 + side * 2) * 5 * move, to[2] + (now === MOODS.no && side > 0 ? sin(f / 2.6) * 13 : sin(f / 9) * 2 * move)], mix((m) => m[name].bend), hand); };
  const bob = sin(f / 13) * 4 + (talk ? sin(f * .6) * 3 : 0), jump = i && f < moods[i].at + 10 ? sin((f - moods[i].at) / 10 * Math.PI) * (now === MOODS.shock ? 34 : 12) : 0;
  return at(x, y - jump, `<g transform="scale(${flip ? -1 : 1} 1)">${p('M-52 -60 H52 V22 Q0 62 -52 22Z', k.shade, 10)}${k.body(flip ? 'scale(-1 1)' : '')}${at(0, -190 + bob, face(f, k, m, talk), 1, m.tilt + (talk ? sin(f * .45) * 1.6 : 0))}${limb(-1, 'left')}${limb(1, 'right')}</g>`, s);
};
