// The host: one person, large and seen from the waist up, who talks to the viewer, points and reacts.
import {at} from './cartoon-parts.js';

const {sin, cos, abs, max, min, exp} = Math;
const K = '#2a1510';
const p = (d, fill, w = 6, extra = '') => `<path d="${d}" fill="${fill}" stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const plain = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
const line = (d, color = K, w = 6, extra = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;

const REST = {hand: 'none', to: [235, 660, 0], bend: 30};
const MOODS = {
  explain: {right: {hand: 'open', to: [268, 150, 24], bend: 70}, left: {hand: 'open', to: [-268, 170, -24], bend: -70}, brow: [.25, 0, 0], eyes: [1, 1], look: [0, 0], smile: .5, gape: 0, tilt: 0},
  point: {right: {hand: 'point', to: [268, -28, 24], bend: 85}, left: REST, brow: [.4, 0, .3], eyes: [1, 1], look: [.8, -.6], smile: .6, gape: 0, tilt: 3},
  shock: {right: {hand: 'open', to: [184, -44, -10], bend: 105}, left: {hand: 'open', to: [-184, -44, 10], bend: -105}, brow: [1.3, .5, 0], eyes: [1.25, 1.25], look: [0, 0], smile: 0, gape: 1, tilt: 0},
  think: {right: {hand: 'fist', to: [74, 34, -24], bend: 150}, left: REST, brow: [.2, -.2, 1], eyes: [.86, 1], look: [-.6, -.8], smile: -.25, gape: 0, tilt: -5},
  wink: {right: {hand: 'thumb', to: [250, 60, 6], bend: 80}, left: REST, brow: [.5, 0, .4], eyes: [1, 0], look: [0, 0], smile: 1, gape: 0, tilt: 5},
  no: {right: {hand: 'point', to: [246, -20, -4], bend: 85}, left: REST, brow: [-.25, -.9, 0], eyes: [.82, .82], look: [0, 0], smile: -.7, gape: 0, tilt: 0},
};
export const hostMoods = Object.keys(MOODS);
export const lookNames = ['senior', 'young'];

const stops = (list) => list.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('');
const lin = (id, x1, y1, x2, y2, list) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops(list)}</linearGradient>`;
const rad = (id, cx, cy, r, list) => `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}">${stops(list)}</radialGradient>`;
// Light falls from the upper left, and a coloured rim light comes from the screen behind.
const defs = (rim, sticker) => `<defs>
  ${rad('hSkin', -46, -70, 270, [[0, '#e6a973'], [.45, '#c98552'], [1, '#8c4f29']])}${lin('hNeck', 0, -60, 0, 60, [[0, '#6f3b1d'], [1, '#b67446']])}
  ${lin('hHair', -90, -220, 110, -60, [[0, '#6b6169'], [.4, '#3f373e'], [1, '#1f191e']])}${lin('hBeard', -80, 20, 90, 190, [[0, '#574c54'], [.5, '#372f36'], [1, '#1c171b']])}
  ${lin('hShirt', -120, 0, 120, 600, [[0, '#fffaf0'], [.5, '#efe3cd'], [1, '#c9b592']])}${lin('hVest', -210, 20, 210, 500, [[0, '#35a37e'], [.45, '#1f7558'], [1, '#0f4435']])}
  ${lin('hHood', -200, 20, 200, 500, [[0, '#ffdc5e'], [.45, '#ffc400'], [1, '#cf8c00']])}${lin('hDark', -90, -240, 110, -60, [[0, '#5a3f30'], [.45, '#2e1e16'], [1, '#150c08']])}${lin('hSleeve', -60, -60, 60, 60, [[0, '#fffaf0'], [1, '#d6c4a4']])}${rad('hIris', 0, 0, 21, [[0, '#2a130a'], [.42, '#3b1c0e'], [.5, '#8a4f22'], [1, '#54290f']])}
  ${lin('hLens', -50, -60, 50, 30, [[0, '#ffffff', .5], [.42, '#ffffff', .08], [.5, '#ffffff', .24], [.62, '#ffffff', .04], [1, '#ffffff', .12]])}${rad('hCheek', 0, 0, 34, [[0, '#ff5d45', .42], [1, '#ff5d45', 0]])}
  <filter id="hLit" x="-20%" y="-10%" width="140%" height="120%" color-interpolation-filters="sRGB">
    ${sticker ? `<feMorphology in="SourceAlpha" operator="dilate" radius="9" result="fat"/><feFlood flood-color="#fff"/><feComposite in2="fat" operator="in" result="edge"/><feGaussianBlur in="fat" stdDeviation="14" result="soft"/><feOffset in="soft" dx="14" dy="16" result="drop"/><feComponentTransfer in="drop" result="shadow"><feFuncA type="linear" slope=".38"/></feComponentTransfer><feColorMatrix in="shadow" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="shadow"/>` : ''}
    <feOffset in="SourceAlpha" dx="20" dy="-6" result="s1"/><feGaussianBlur in="s1" stdDeviation="16" result="s2"/><feComposite in="SourceAlpha" in2="s2" operator="out" result="s3"/><feFlood flood-color="#1a0b22" flood-opacity=".0"/><feComposite in2="s3" operator="in" result="shade"/>
    <feOffset in="SourceAlpha" dx="-9" dy="5" result="r1"/><feGaussianBlur in="r1" stdDeviation="4" result="r2"/><feComposite in="SourceAlpha" in2="r2" operator="out" result="r3"/><feFlood flood-color="${rim}" flood-opacity=".7"/><feComposite in2="r3" operator="in" result="rim"/>
    <feMerge>${sticker ? '<feMergeNode in="shadow"/><feMergeNode in="edge"/>' : ''}<feMergeNode in="SourceGraphic"/><feMergeNode in="shade"/><feMergeNode in="rim"/></feMerge></filter></defs>`;

// Fingers and palms are rounded strokes: a dark edge, the skin, then a soft highlight on the lit side.
const capsule = (list) => list.map(([d, w]) => line(d, K, w + 11)).join('') + list.map(([d, w]) => line(d, '#c27d4b', w)).join('') + list.map(([d, w]) => `<g transform="translate(${-w * .16} ${-w * .06})">${line(d, '#e3a670', w * .42, 'opacity=".75"')}</g>`).join('');
const nail = (x, y, r) => at(x, y, `<rect x="-6" y="-9" width="12" height="14" rx="6" fill="#f0c19a" opacity=".85"/>`, 1, r);
const HANDS = {
  none: () => '',
  open: () => capsule([['M-26 -58 Q-38 -90 -45 -124', 23], ['M-8 -64 Q-14 -100 -14 -142', 24], ['M12 -64 Q18 -100 20 -138', 24], ['M30 -54 Q42 -84 50 -112', 22], ['M-24 -18 Q-54 -30 -70 -62', 25], ['M-14 -16 L-10 -46 M16 -16 L14 -46', 50]]) + line('M-24 -38 Q0 -22 28 -40 M-16 -18 Q-2 -34 -8 -52', '#8c4f29', 4, 'opacity=".8"') + line('M-32 -92 l10 -3 M-18 -102 h12 M12 -100 h12 M33 -84 l10 4', '#8c4f29', 3, 'opacity=".55"'),
  point: () => capsule([['M-18 -56 Q-22 -100 -21 -156', 25], ['M-14 -18 L-12 -48 M18 -18 L18 -46', 50]]) + nail(-21, -160, 0) + line('M5 -72 v24 M25 -66 v20', K, 5) + capsule([['M-32 -34 Q-12 -20 14 -36', 21]]) + line('M-28 -104 h13', '#8c4f29', 3, 'opacity=".6"'),
  fist: () => capsule([['M-16 -18 L-14 -54 M18 -18 L18 -52', 50]]) + line('M-10 -80 v28 M12 -80 v27 M32 -72 v20', K, 5) + capsule([['M-30 -28 Q-6 -16 18 -34', 20]]),
  thumb: () => capsule([['M-22 -54 Q-30 -92 -25 -130', 27], ['M-12 -18 L-10 -48 M20 -18 L20 -48', 50]]) + line('M6 -62 h34 M6 -42 h36 M8 -22 h32', K, 5) + nail(-25, -134, 3),
};
const SLEEVES = {senior: ['#eadcc2', '#dccbab', '#fbf4e6', '#a8926c', 'url(#hSleeve)'], young: ['#ffc400', '#e8a900', '#ffce22', '#b87f00', '#e8a900']};
const arm = (look, side, [hx, hy, r], bend, hand) => {
  const [edge, shade, sleeve, fold, cuff] = SLEEVES[look];
  const s = [side * 172, 98], e = [(s[0] + hx) / 2 + side * abs(bend) * .9, (s[1] + hy) / 2 + abs(bend) * 1.5], d = `M${s} Q${e} ${hx} ${hy}`, ang = Math.atan2(hy - e[1], hx - e[0]) * 180 / Math.PI + 90;
  const q = (color, w, o = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linejoin="round" ${o}/>`, mid = [.25 * s[0] + .5 * e[0] + .25 * hx, .25 * s[1] + .5 * e[1] + .25 * hy];
  return at(hx, hy, `<g transform="scale(${side} 1)">${HANDS[hand]()}</g>`, 1.08, r) + `<circle cx="${s[0]}" cy="${s[1]}" r="54" fill="${K}"/>${q(K, 96)}<circle cx="${s[0]}" cy="${s[1]}" r="48" fill="${edge}"/>${q(shade, 84)}<g transform="translate(-9 -9)"><circle cx="${s[0]}" cy="${s[1]}" r="32" fill="${sleeve}"/>${q(sleeve, 48)}</g>${look === 'young' ? `<circle cx="${s[0] - side * 22}" cy="${s[1] + 6}" r="42" fill="${sleeve}"/>` : ''}
    ${line(`M${mid[0] - 30} ${mid[1] - 4} q22 14 50 2 M${mid[0] - 22} ${mid[1] - 26} q18 12 40 4 M${mid[0] - 20} ${mid[1] + 20} q20 8 36 -4`, fold, 5, 'opacity=".7"')}
    ${at(hx, hy, `<rect x="-50" y="-8" width="100" height="38" rx="13" fill="${cuff}" stroke="${K}" stroke-width="6"/>${line('M-40 18 H40', '#b7a27c', 3, 'stroke-dasharray="7 7"')}<circle cx="28" cy="7" r="5" fill="#8c7a58"/>`, 1, ang)}`;
};

// turn mirrors the letter on the shirt back when the host is flipped, so it stays readable.
const SENIOR = (turn) => p('M-206 72 Q-150 14 -70 4 H70 Q150 14 206 72 L198 700 H-198Z', 'url(#hShirt)') + p('M-60 -2 L0 104 L60 -2Z', 'url(#hNeck)', 5)
  + line('M0 128 V690', '#b7a27c', 4) + [200, 290, 380].map((y) => `<circle cx="0" cy="${y}" r="9" fill="#fffaf0" stroke="#8c7a58" stroke-width="4"/><circle cx="0" cy="${y}" r="2.5" fill="#8c7a58"/>`).join('') + line('M-24 240 q-18 40 -26 96 M26 330 q14 40 18 90', '#b7a27c', 5, 'opacity=".7"')
  + p('M-66 -4 Q-96 20 -106 56 L-22 134 L2 92Z', '#fffdf7') + p('M66 -4 Q96 20 106 56 L22 134 L-2 92Z', '#efe6d4') + line('M-92 56 L-26 116 M92 56 L26 116', '#cdbd9c', 3, 'stroke-dasharray="7 7"')
  + p('M-206 72 Q-160 24 -108 14 Q-72 250 -36 700 H-200Z', 'url(#hVest)') + p('M206 72 Q160 24 108 14 Q72 250 36 700 H200Z', 'url(#hVest)')
  + p('M-108 14 Q-134 90 -128 150 L-92 176 L-104 196 Q-70 260 -52 430 Q-74 170 -108 14Z', '#2b9470', 4) + p('M108 14 Q134 90 128 150 L92 176 L104 196 Q70 260 52 430 Q74 170 108 14Z', '#175c46', 4)
  + line('M-196 84 L-190 690 M-52 440 L-44 690 M52 440 L44 690', '#0c3529', 3, 'stroke-dasharray="8 8" opacity=".7"') + p('M84 262 q34 -10 68 0 l-2 20 q-32 -8 -66 0Z', '#175c46', 4) + line('M-168 330 q22 60 20 140 M160 380 q-14 60 -8 120', '#0c3529', 6, 'opacity=".45"')
  + `<circle cx="-118" cy="236" r="31" fill="#ffc400" stroke="${K}" stroke-width="5"/><path d="M-140 226 A24 24 0 0 1 -112 213" fill="none" stroke="#fff3b8" stroke-width="6" stroke-linecap="round"/><text transform="translate(-118 254) ${turn}" font-size="48" text-anchor="middle" font-family="Anton" fill="#d92a1c">?</text>`;

const YOUNG = (turn) => p('M-206 72 Q-150 14 -70 4 H70 Q150 14 206 72 L198 700 H-198Z', 'url(#hHood)') + p('M-106 14 Q-118 82 0 126 Q118 82 106 14 Q60 74 0 76 Q-60 74 -106 14Z', '#e0a200', 5) + line('M-86 40 Q-60 86 0 104 Q60 86 86 40', '#b87f00', 4, 'opacity=".6"')
  + line('M-40 98 q-8 50 -2 92 M40 98 q8 46 2 84', '#fff', 10) + line('M-42 190 v10 M42 182 v10', '#c9c2b4', 11) + p('M-122 410 Q0 380 122 410 L140 580 H-140Z', '#f0b400', 5) + line('M-112 424 Q0 396 112 424', '#b87f00', 3, 'stroke-dasharray="7 7"') + line('M-160 300 q20 60 8 130 M158 330 q-18 60 -8 110', '#b87f00', 6, 'opacity=".5"')
  + `<circle cx="0" cy="278" r="66" fill="#17130f"/><path d="M-48 250 A56 56 0 0 1 10 224" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".35"/><text transform="translate(0 316) ${turn}" font-size="106" text-anchor="middle" font-family="Anton" fill="#ff5a48">?</text>`;

// mouth is [how open, how wide], measured from the sound of the voice.
const face = (f, m, [open, wide], turn, look) => {
  const old = look === 'senior';
  const [lift, tilt, one] = m.brow, t = turn * 15, cyc = (f + 40) % 97, blink = cyc < 7 ? sin(cyc / 7 * Math.PI) : 0, dart = [sin(f / 23) * sin(f / 41) * .16, sin(f / 31) * .08], lx = (m.look[0] + dart[0]) * 13, ly = (m.look[1] + dart[1]) * 12;
  const eye = (x, o, id) => {
    const h = max(0, o * (1 - blink)), top = -18 - 38 * min(1.12, h), wink = o < .3;
    if (wink) return line(`M${x - 30} -10 Q${x} -38 ${x + 30} -10`, K, 9) + line(`M${x + 34} -8 l12 -5 M${x + 34} 2 l12 3`, '#8c4f29', 4);
    return `<clipPath id="${id}"><path d="M${x - 34} -14 Q${x - 26} ${top} ${x} ${top - 1} Q${x + 28} ${top} ${x + 34} -14 Q${x + 26} ${20 * min(1, h) - 4} ${x} ${22 * min(1, h) - 4} Q${x - 26} ${20 * min(1, h) - 4} ${x - 34} -14Z"/></clipPath><g clip-path="url(#${id})"><rect x="${x - 40}" y="-70" width="80" height="110" fill="#fffdf8"/><g transform="translate(${x + lx} ${-17 + ly})"><circle r="21" fill="url(#hIris)" stroke="#2a130a" stroke-width="3"/><circle r="9.5" fill="#120805"/><circle cx="7" cy="-8" r="6.5" fill="#fff"/><circle cx="-7" cy="8" r="3" fill="#fff" opacity=".7"/></g><path d="M${x - 40} -80 H${x + 40} V${top + 15} Q${x} ${top + 4} ${x - 40} ${top + 15}Z" fill="#3a1c12" opacity=".28"/></g>
      ${line(`M${x - 35} -13 Q${x - 26} ${top} ${x} ${top - 1} Q${x + 28} ${top} ${x + 35} -13`, K, 8)}${line(`M${x - 24} ${16 * min(1, h)} Q${x} ${24 * min(1, h)} ${x + 24} ${16 * min(1, h)}`, '#7a4122', 4, 'opacity=".75"')}`;
  };
  const brow = (x, d, up) => { const y = -86 - lift * 20 - up * 22, a = d * tilt * 13; return plain(`M${x - d * 42} ${y + a + 4} Q${x - d * 6} ${y - 22 - abs(a) * .2} ${x + d * 40} ${y - a + 8} Q${x - d * 2} ${y - 2} ${x - d * 40} ${y + a + 14}Z`.replace(/--/g, ''), '#2b2329', `stroke="#2b2329" stroke-width="7" stroke-linejoin="round"`); };
  const c = m.smile * 20, y = 90, o = max(open, m.gape), w = 24 + 30 * (o < .06 ? .72 + max(0, m.smile) * .3 : m.gape > .5 ? .1 : wide), h = 6 + o * 50;
  const lips = `M${t - w} ${y - c * .32} Q${t} ${y - 7 + c * .1 - o * 5} ${t + w} ${y - c * .32} Q${t + w * .82} ${y + h * .72} ${t} ${y + h} Q${t - w * .82} ${y + h * .72} ${t - w} ${y - c * .32}Z`;
  const grin = m.smile > .8 && open < .12, gw = 50;
  const mouth = grin ? `<clipPath id="hGrin"><path d="M${t - gw} ${y - 12} Q${t} ${y + 8} ${t + gw} ${y - 12} Q${t + 32} ${y + 42} ${t} ${y + 42} Q${t - 32} ${y + 42} ${t - gw} ${y - 12}Z"/></clipPath><g clip-path="url(#hGrin)"><rect x="${t - 60}" y="60" width="120" height="90" fill="#fffdf8"/><path d="M${t - 60} 118 Q${t} 130 ${t + 60} 118 V150 H${t - 60}Z" fill="#6d1f1f"/><path d="M${t - 24} 80 v36 M${t} 84 v40 M${t + 24} 80 v36" stroke="#d8d2c4" stroke-width="3"/></g>${line(`M${t - gw} ${y - 12} Q${t} ${y + 8} ${t + gw} ${y - 12} Q${t + 32} ${y + 42} ${t} ${y + 42} Q${t - 32} ${y + 42} ${t - gw} ${y - 12}Z`, K, 6)}`
    : o < .06 ? line(`M${t - w} ${y + 4 - c * .4} Q${t} ${y + 4 + c} ${t + w} ${y + 4 - c * .4}`, '#8f4634', 13) + line(`M${t - w} ${y + 3 - c * .4} Q${t} ${y + 3 + c} ${t + w} ${y + 3 - c * .4}`, K, 5)
    : `<path d="${lips}" fill="#3d0d0f" stroke="#a5523d" stroke-width="13" stroke-linejoin="round"/><clipPath id="hLips"><path d="${lips}"/></clipPath><g clip-path="url(#hLips)"><path d="M${t - w} ${y - 24} H${t + w} V${y + 1 + o * 9} Q${t} ${y + 9 + o * 9} ${t - w} ${y + 1 + o * 9}Z" fill="#fffdf8"/><ellipse cx="${t}" cy="${y + h + 4}" rx="${w * .7}" ry="${h * .42}" fill="#d8605a"/></g><path d="${lips}" fill="none" stroke="${K}" stroke-width="3.5"/>`;
  const g = t * 1.25;
  return `<g transform="translate(${-t * .5} 0)">${p('M-132 -22 q-42 -26 -38 18 q6 48 44 40', 'url(#hSkin)') + p('M132 -22 q42 -26 38 18 q-6 48 -44 40', '#9a5b32')}${line('M-154 -14 q-10 16 6 34 M154 -14 q10 16 -6 34', '#7a4122', 5)}</g>`
    + p('M-140 -44 C-146 -156 -82 -186 0 -186 C82 -186 146 -156 140 -44 C138 52 112 122 60 154 Q0 180 -60 154 C-112 122 -138 52 -140 -44Z', 'url(#hSkin)')
    + (!old ? '' : p(`M-140 -34 C-142 60 -116 136 -62 166 Q0 194 62 166 C116 136 142 60 140 -34 C134 8 ${t + 104} 36 ${t + 74} 50 Q${t + 40} 42 ${t} 56 Q${t - 40} 42 ${t - 74} 50 C${t - 104} 36 -134 8 -140 -34Z`, 'url(#hBeard)', 5)
    + line(`M-118 60 q6 40 26 62 M-96 74 q8 40 28 60 M-70 120 q10 28 26 40 M116 60 q-4 34 -22 58 M94 80 q-8 34 -24 54 M-24 158 q8 12 14 16 M26 158 q-6 12 -12 16 M${t - 58} 62 q-6 14 -8 26 M${t + 58} 62 q6 14 8 26`, '#8d818a', 3.5, 'opacity=".6"') + plain(`M${t - 13} 128 q13 14 26 0 l-6 26 q-7 5 -14 0Z`, '#8d818a', 'opacity=".5"'))
    + at(t - 92, 40, '<circle r="34" fill="url(#hCheek)"/>') + at(t + 92, 40, '<circle r="34" fill="url(#hCheek)"/>')
    + eye(t - 56, m.eyes[0], 'hE1') + eye(t + 56, m.eyes[1], 'hE2') + brow(t - 56, -1, 0) + brow(t + 56, 1, one)
    + plain(`M${g - 6} -22 Q${g + 18} 14 ${g + 26} 30 Q${g + 14} 48 ${g - 4} 44 Q${g + 10} 30 ${g - 6} -22Z`, '#8c4f29', 'opacity=".5"') + line(`M${g - 22} 34 Q${g - 26} 46 ${g - 12} 45 Q${g} 52 ${g + 14} 45 Q${g + 28} 46 ${g + 24} 32`, '#6f3b1d', 6) + `<ellipse cx="${g - 4}" cy="22" rx="8" ry="10" fill="#ffd9b0" opacity=".55"/>`
    + mouth
    + (!old ? p('M-142 -20 C-160 -120 -128 -196 -60 -206 C-30 -250 80 -256 128 -206 C172 -176 156 -80 142 -20 C138 -60 130 -86 116 -104 C70 -92 -10 -100 -40 -138 C-62 -104 -110 -90 -122 -78 C-134 -60 -138 -40 -142 -20Z', 'url(#hDark)') + line('M-30 -192 Q30 -226 100 -186 M-10 -164 Q50 -164 112 -152 M20 -134 Q70 -122 122 -126 M-96 -150 Q-76 -180 -48 -190', '#80604c', 5, 'opacity=".6"') + line('M-20 -212 Q30 -232 80 -218', '#b8957c', 7, 'opacity=".5"') : p('M-140 -38 C-160 -150 -100 -216 -14 -214 C20 -240 122 -210 140 -142 C154 -112 150 -72 140 -38 C134 -80 118 -104 94 -120 C40 -104 -50 -100 -92 -134 C-118 -110 -134 -80 -140 -38Z', 'url(#hHair)')
    + line('M-96 -160 Q-40 -200 30 -196 M-78 -146 Q-10 -176 70 -178 M-50 -136 Q20 -150 104 -156 M-20 -124 Q50 -128 116 -134 M60 -206 Q100 -190 120 -158', '#8d818a', 4, 'opacity=".55"') + line('M-88 -172 Q-46 -200 6 -202', '#cfc5cb', 7, 'opacity=".5"') + line('M-130 -84 q-6 18 -7 34 M-122 -92 q-6 16 -8 32 M130 -88 q6 18 7 36', '#b8adb4', 4)
    + `<g>${[-56, 56].map((x) => at(t + x, -20, `<rect x="-49" y="-46" width="98" height="88" rx="32" fill="url(#hLens)" stroke="#191014" stroke-width="8"/><path d="M-44 -26 Q-36 -42 -16 -42" fill="none" stroke="#7d6d74" stroke-width="3" stroke-linecap="round"/>`)).join('')}${line(`M${t - 8} -34 q8 -9 16 0 M${t - 105} -34 L-138 -42 M${t + 105} -34 L138 -42`, '#191014', 8)}</g>`);
};

const lerp = (a, b, t) => Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], t)) : a + (b - a) * t;
// A soft spring: a small pull back first, then past the end, then still. late makes hands follow the arm.
const spring = (n, late = 0) => { const k = (n - late) / 30; return n - late <= 0 ? 0 : 1 - exp(-9.5 * k) * (cos(15 * k) + .5 * sin(15 * k)); };
const turned = (h, side) => [side * abs(h.to[0]), h.to[1], h.to[2]];
// x and y are the base of the neck. flip turns the host to the left. moods is a list of {at, mood}.
export const host = (f, {x, y, s = 1, moods = [], mouth = [0, .5], rim = '#bfe0ff', sticker, flip, look = 'senior'}) => {
  const i = max(0, moods.findLastIndex((m) => f >= m.at)), now = MOODS[moods[i]?.mood ?? 'explain'], was = i && MOODS[moods[i - 1].mood], n = i ? f - moods[i].at : 99, t = spring(n), late = spring(n, 2);
  const mix = (get, k = t) => was ? lerp(get(was), get(now), k) : get(now), from = was && t < .5 ? was : now, live = min(1, mouth[0] * 2.2), firm = min(1, max(0, t));
  const m = {brow: mix((m) => m.brow), eyes: mix((m) => m.eyes, firm), look: mix((m) => m.look), smile: mix((m) => m.smile), gape: mix((m) => m.gape, firm), tilt: mix((m) => m.tilt)};
  const limb = (side, name) => { const to = mix((m) => turned(m[name], side), late), hand = from[name].hand, move = hand === 'none' ? 0 : 1; return arm(look, side, [to[0] + (sin(f / 13 + side) * 6 + live * side * 7) * move, to[1] + (sin(f / 10 + side * 2) * 7 - live * 13) * move, to[2] + (now === MOODS.no && side > 0 ? sin(f / 3) * 13 : (sin(f / 11) * 4 + live * side * 5) * move)], mix((m) => m[name].bend, late), hand); };
  const breath = sin(f / 15), bob = breath * 3 + live * 5, jump = i && n < 12 ? sin(n / 12 * Math.PI) * (now === MOODS.shock ? 32 : 9) : 0, turn = m.look[0] * .75 + sin(f / 37) * .3 + sin(f / 19) * .12;
  return `${defs(rim, sticker)}<g filter="url(#hLit)">${at(x, y - jump, `<g transform="scale(${flip ? -1 : 1} 1)"><g transform="scale(${1 + breath * .004} ${1 + breath * .006})">${(look === 'young' ? YOUNG : SENIOR)(flip ? 'scale(-1 1)' : '')}</g>${p('M-50 -64 H50 V10 Q0 64 -50 10Z', 'url(#hNeck)', 5)}${plain('M-50 -30 Q0 26 50 -30 V-10 Q0 48 -50 -10Z', '#3a1c12', 'opacity=".4"')}${at(0, -190 + bob, face(f, m, mouth, turn, look), 1, m.tilt + turn * 1.6 + sin(f / 21) * 1.2 + live * sin(f / 6) * 1.5)}${limb(-1, 'left')}${limb(1, 'right')}</g>`, s)}</g>`;
};
