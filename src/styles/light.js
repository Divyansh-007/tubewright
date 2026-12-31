// Backgrounds with depth for the big, cartoon and notebook styles. far and near layers move at different speeds.
const {sin, cos, PI} = Math;
const stops = (l) => l.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('');
const R = (id, cx, cy, r, l) => `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}">${stops(l)}</radialGradient>`;
const L = (id, x1, y1, x2, y2, l) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops(l)}</linearGradient>`;
const rnd = (i, k = 1) => { const x = sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const r = (x, y, w, h, fill, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${o}/>`;

// A room at night: a city behind the glass, a lamp, shelves and a desk.
export const room = (f) => {
  const pan = sin(f / 90) * 9;
  const city = (n, base, tall, fill, k, lit) => Array.from({length: n}, (_, i) => { const w = 46 + rnd(i, k) * 44, x = 500 + i * (620 / n), h = tall * (.45 + rnd(i, k + 1) * .55); return r(x, base - h, w, h, fill) + (lit ? Array.from({length: 14}, (_, j) => rnd(i * 20 + j, k) > .5 ? r(x + 8 + (j % 3) * 14, base - h + 14 + Math.floor(j / 3) * 24, 7, 11, rnd(j + i, 9) > .3 ? '#ffd98a' : '#9fd4ff', `opacity="${.55 + .3 * rnd(j, i)}"`) : '').join('') : ''); }).join('');
  const books = (x, y, k) => { let at = x; return Array.from({length: 9}, (_, i) => { const w = 16 + rnd(i, k) * 14, h = 74 + rnd(i, k + 3) * 34, out = `<rect x="${at}" y="${y - h}" width="${w}" height="${h}" rx="3" fill="${['#c8553d', '#e8b04a', '#3f7f78', '#5b6bb5', '#d9c7a0', '#8c4a6b'][Math.floor(rnd(i, k + 7) * 6)]}"/><rect x="${at + 3}" y="${y - h + 10}" width="${w - 6}" height="5" fill="#fff" opacity=".45"/><rect x="${at + w - 5}" y="${y - h}" width="5" height="${h}" fill="#000" opacity=".22"/>`; at += w + 2; return out; }).join(''); };
  return `<defs>${L('lWall', 0, 0, 900, 1500, [[0, '#2d5d78'], [.5, '#1f4560'], [1, '#132a40']])}${R('lLamp', 170, 760, 780, [[0, '#ffcf87', .75], [.35, '#ff9d4d', .28], [1, '#ff9d4d', 0]])}${L('lSky', 0, 560, 0, 1130, [[0, '#0d1238'], [.55, '#33276b'], [1, '#c2587a']])}${L('lDesk', 0, 1470, 0, 1920, [[0, '#8a5638'], [.08, '#6b3f29'], [1, '#2f1a14']])}${R('lVig', 540, 900, 1250, [[.45, '#050914', 0], [1, '#050914', .62]])}${R('lBokeh', 0, 0, 30, [[0, '#fff', .9], [.75, '#fff', .55], [1, '#fff', 0]])}<filter id="lSoft" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="3.2"/></filter></defs>
  ${r(0, 0, 1080, 1920, 'url(#lWall)')}<g filter="url(#lSoft)" transform="translate(${pan} 0) scale(1.02) translate(-11 0)">
    ${r(560, 520, 560, 650, '#0c1a28')}<svg x="580" y="540" width="520" height="610" viewBox="580 540 520 610">${r(580, 540, 520, 610, 'url(#lSky)')}<g transform="translate(${-pan * 1.6} 0)"><circle cx="980" cy="640" r="34" fill="#fff3cf"/><circle cx="966" cy="632" r="32" fill="#1a1a4a" opacity=".5"/>${city(11, 1150, 330, '#231c52', 2)}${city(9, 1150, 220, '#120f33', 5, true)}</g></svg>
    ${r(826, 540, 14, 610, '#e4d3b8')}${r(580, 836, 520, 12, '#e4d3b8')}${r(552, 1146, 560, 26, '#e9dabf')}${r(552, 1166, 560, 12, '#000', 'opacity=".3"')}
    ${r(40, 640, 400, 18, '#7a4b30')}${r(40, 658, 400, 14, '#000', 'opacity=".28"')}${books(64, 640, 3)}<g transform="translate(350 640)"><path d="M-30 0 L-38 -48 H38 L30 0Z" fill="#d9744a"/>${[-50, -26, 0, 26, 50].map((a) => `<path d="M0 -46 Q${a * .5} -110 ${a * 1.5} ${-128 + Math.abs(a)} Q${a * 1.5 + 16} -78 0 -46Z" fill="${a % 52 ? '#2f8f5f' : '#46b57c'}"/>`).join('')}</g>
    ${r(40, 880, 400, 18, '#7a4b30')}${r(40, 898, 400, 14, '#000', 'opacity=".28"')}${books(210, 880, 11)}<rect x="66" y="776" width="104" height="104" rx="8" fill="#e9dabf"/><rect x="78" y="788" width="80" height="80" fill="#3f7f78"/><circle cx="118" cy="820" r="16" fill="#ffd98a"/><path d="M78 868 L108 836 L128 852 L144 838 L158 868Z" fill="#1c4a46"/>
  </g>${r(0, 0, 1080, 1920, 'url(#lLamp)', `opacity="${.92 + sin(f / 17) * .03}"`)}
  ${Array.from({length: 16}, (_, i) => { const y = (rnd(i, 4) * 1500 - f * (.4 + rnd(i, 5)) + 3000) % 1500; return `<circle cx="${rnd(i, 6) * 1080 + sin(f / 40 + i) * 18}" cy="${y}" r="${2 + rnd(i, 7) * 3}" fill="#ffe2b0" opacity="${.2 + .3 * rnd(i, 8)}"/>`; }).join('')}
  ${r(0, 1470, 1080, 450, 'url(#lDesk)')}${r(0, 1470, 1080, 6, '#c98b5c')}${r(0, 0, 1080, 1920, 'url(#lVig)')}`;
};

// The same room for wide videos: the shelves and the window, larger, above the same desk.
export const roomWide = (f) => `<g transform="scale(1.778) translate(0 -545)">${room(f)}</g>${r(0, 950, 1920, 130, '#5a3424')}${r(0, 950, 1920, 6, '#c98b5c')}`;

// A poster: rays, dots and light. When the colour changes, the new one spreads out from the screen.
const dark = {'#ffc400': '#f08a00', '#d92a1c': '#8f0f1f', '#1fbf75': '#0b7f56', '#ff8a1f': '#c9510a', '#17130f': '#050308'}, light = {'#ffc400': '#ffe26b', '#d92a1c': '#ff5a3c', '#1fbf75': '#5fe7a3', '#ff8a1f': '#ffc067', '#17130f': '#4a3a6e'};
export const poster = (f, color, before, since, W = 1080, H = 1920) => {
  const wide = W > H, cx = W / 2, cy = wide ? 460 : 760, rows = wide ? 7 : 12, top = wide ? 665 : 1240, grow = wide ? 3 : 1.75;
  const one = (c, id, clip) => `<defs>${R(id, cx, cy, 1250, [[0, light[c]], [.42, c], [1, dark[c]]])}</defs><g ${clip}>${r(0, 0, W, H, `url(#${id})`)}<g transform="translate(${cx} ${cy}) rotate(${f * .12})" opacity="${c === '#17130f' ? .05 : .13}">${Array.from({length: 16}, (_, i) => { const a = i / 16 * 2 * PI, b = a + PI / 16; return `<path d="M0 0 L${cos(a) * 1700} ${sin(a) * 1700} L${cos(b) * 1700} ${sin(b) * 1700}Z" fill="#fff"/>`; }).join('')}</g><g fill="${dark[c]}" opacity=".5">${Array.from({length: rows}, (_, y) => Array.from({length: Math.ceil(W / 58) + 1}, (_, x) => `<circle cx="${x * 58 + (y % 2) * 29}" cy="${top + y * 62}" r="${2 + y * grow}"/>`).join('')).join('')}</g></g>`;
  const t = Math.min(1, since / 13), e = 1 - (1 - t) ** 3;
  return t < 1 && before !== color ? `${one(before, 'pA', '')}<clipPath id="pClip"><circle cx="${cx}" cy="${cy}" r="${e * 1500}"/></clipPath>${one(color, 'pB', 'clip-path="url(#pClip)"')}<circle cx="${cx}" cy="${cy}" r="${e * 1500}" fill="none" stroke="#fff" stroke-width="${26 * (1 - e)}"/>` : one(color, 'pA', '');
};

// A real page: soft light, shadow at the binding, rings, and a pencil lying on it.
export const page = (f, W = 1080, H = 1920) => {
  const wide = W > H, lines = Array.from({length: wide ? 14 : 26}, (_, i) => `<path d="M0 ${(wide ? 70 : 110) + i * 72} H${W}" stroke="#a9c3ec" stroke-width="2.5" opacity=".6"/>`).join('');
  return `<defs>${R('nLight', 330, 480, 1500, [[0, '#fffefa'], [.45, '#fbf7ec'], [1, '#d9cfbb']])}${L('nBind', 0, 0, 120, 0, [[0, '#4a3a2a', .5], [.35, '#4a3a2a', .16], [1, '#4a3a2a', 0]])}${L('nShade', W, 0, W - 460, 900, [[0, '#6b5a86', .2], [.4, '#6b5a86', .07], [1, '#6b5a86', 0]])}${L('nRing', 0, 0, 0, 26, [[0, '#f4f6fa'], [.45, '#9aa3b2'], [1, '#4d5564']])}</defs>
  ${r(0, 0, W, H, 'url(#nLight)')}${Array.from({length: 90}, (_, i) => `<path d="M${rnd(i, 1) * W} ${rnd(i, 2) * H} q${rnd(i, 3) * 16 - 8} ${rnd(i, 4) * 10} ${rnd(i, 5) * 26 - 13} ${rnd(i, 6) * 14}" stroke="#8d7a58" stroke-width="1.4" fill="none" opacity=".16"/>`).join('')}${lines}<path d="M72 0 V${H}" stroke="#ff8796" stroke-width="3" opacity=".8"/>
  ${r(0, 0, W, H, 'url(#nShade)')}${r(0, 0, 120, H, 'url(#nBind)')}${Array.from({length: wide ? 9 : 17}, (_, i) => `<g transform="translate(0 ${60 + i * 116})"><circle cx="34" cy="13" r="13" fill="#2b2230" opacity=".75"/><rect x="-16" y="2" width="56" height="16" rx="8" fill="#000" opacity=".22" transform="translate(4 7)"/><rect x="-16" y="0" width="54" height="17" rx="8.5" fill="url(#nRing)"/></g>`).join('')}`;
};
