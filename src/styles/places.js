// Places for the cartoon style that fit any frame. Set one with "place" on a video or a scene, so videos don't all look alike.
import {O, line, p, plain} from './cartoon-parts.js';

const {sin, abs, floor} = Math;
const some = (i, a) => (i * a) % 97 / 97; // A fixed spread of numbers from 0 to 1, the same in every frame.
const each = (from, to, step, draw) => Array.from({length: Math.ceil((to - from) / step)}, (_, i) => draw(from + i * step, i)).join('');
const rect = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const cloud = (x, y, s, fill = '#fff') => `<path transform="translate(${x} ${y}) scale(${s})" d="M-90 26 q-20 -34 16 -40 q12 -34 50 -22 q32 -30 64 4 q44 -6 44 28 q24 20 0 30Z" fill="${fill}"/>`;
const fade = (id, stops) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([at, c]) => `<stop offset="${at}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const defs = `<defs>${fade('p-eve', [[0, '#1a1246'], [.55, '#4a2a7c'], [.8, '#b4487a'], [1, '#ff9a5a']])}${fade('p-day', [[0, '#4aa8e8'], [1, '#cdeeff']])}${fade('p-dusk', [[0, '#6a4a5e'], [1, '#2c1f3d']])}${fade('p-wall', [[0, '#2b5f78'], [1, '#3f8a96']])}${fade('p-dark', [[0, '#0f1a38'], [1, '#1d3560']])}${fade('p-warm', [[0, '#f3c98b'], [1, '#e7a866']])}</defs>`;
const city = (x, w, g, fill, step, tall, lit) => each(x, x + w, step, (at, i) => {
  const h = tall * (.45 + .55 * some(i + 3, 37));
  return rect(at, g - h, step + 1, h + 1, fill) + (lit ? each(g - h + 30, g - 70, 74, (y, j) => [0, 1].map((k) => some(i * 7 + j * 3 + k, 53) > .55 ? rect(at + step * (.18 + k * .4), y, step * .22, 38, lit, 'opacity=".7"') : '').join('')) : '');
});

const draw = {
  street: (f, x, top, w, h, g) => rect(x, top, w, g - top, 'url(#p-eve)') + each(0, 60, 1, (i) => `<circle cx="${x + some(i + 1, 41) * w}" cy="${top + some(i + 1, 59) * (g - top) * .6}" r="${2 + i % 3}" fill="#fff" opacity="${.35 + .45 * abs(sin(f / 24 + i))}"/>`)
    + city(x, w, g, '#2a1d50', 150, 620) + city(x, w, g, '#1a1538', 190, 430, '#ffcf6b')
    + each(x, x + w, 84, (at, i) => { const y = g - 700 + 26 * sin(i / 2.2); return line(`M${at} ${y - 6} L${at + 84} ${g - 706 + 26 * sin((i + 1) / 2.2)}`, '#0d0a1f', 5) + `<circle cx="${at}" cy="${y + 8}" r="26" fill="#ffb84a" opacity="${.12 + .1 * sin(f / 8 + i * 2)}"/><circle cx="${at}" cy="${y + 8}" r="9" fill="${['#ffd97a', '#ff8a6b', '#8fe3c8'][i % 3]}"/>`; })
    + rect(x, g, w, h - g, 'url(#p-dusk)') + line(`M${x} ${g} H${x + w}`, O, 9),
  day: (f, x, top, w, h, g) => rect(x, top, w, g - top, 'url(#p-day)') + `<circle cx="${x + w * .84}" cy="${g - 560}" r="70" fill="#ffd35c"/>`
    + each(0, 4, 1, (i) => cloud(x + (some(i + 2, 43) * w + f * (.4 + i * .12)) % (w + 300) - 100, g - 700 + i * 60, 1.2 + i % 2 * .5))
    + city(x, w, g, '#9ccbe4', 170, 520) + city(x, w, g, '#78a9c9', 210, 340, '#e9f7ff')
    + each(x + 60, x + w, 420, (at) => p(`M${at - 12} ${g} V${g - 130} h24 V${g}Z`, '#8a5a34', 7) + `<circle cx="${at}" cy="${g - 190}" r="86" fill="#4fae62" stroke="${O}" stroke-width="8"/>`)
    + rect(x, g, w, h - g, '#8d93a5') + rect(x, g, w, 34, '#cfd4de') + line(`M${x} ${g} H${x + w}`, O, 9),
  room: (f, x, top, w, h, g) => rect(x, top, w, g - top, 'url(#p-warm)') + each(x + 30, x + w, 130, (at) => rect(at, top, 50, g - top, '#fff', 'opacity=".09"'))
    + p(`M${x + w * .62} ${g - 560} h${w * .26} v320 h-${w * .26}Z`, '#1f2c5c', 12) + `<circle cx="${x + w * .82}" cy="${g - 480}" r="34" fill="#ffe9a8"/>` + line(`M${x + w * .75} ${g - 554} v308`, '#fff6e0', 12)
    + p(`M${x + w * .1} ${g - 520} h200 v240 h-200Z`, '#fff6e0', 9) + line(`M${x + w * .1 + 40} ${g - 450} h120 m-120 50 h80 m-80 50 h100`, '#d9572c', 11)
    + rect(x, g, w, h - g, '#8a4b32') + rect(x, g, w, 26, '#fff3da') + line(`M${x} ${g} H${x + w}`, O, 9),
  office: (f, x, top, w, h, g) => rect(x, top, w, g - top, 'url(#p-wall)') + each(x + 40, x + w, 380, (at, i) => p(`M${at} ${g - 590} h320 v380 h-320Z`, '#bfe6f5', 10) + rect(at + 5, g - 330, 310, 115, '#8dbdd6') + rect(at + 30 + i % 3 * 50, g - 440, 80, 225, '#6f9fbd') + rect(at + 190, g - 390, 70, 175, '#7aabc8') + line(`M${at + 160} ${g - 586} v372`, '#fff', 10))
    + each(x + 130, x + w, 480, (at) => p(`M${at} ${g - 760} h240 l20 34 h-280Z`, '#fff6d8', 8)) + rect(x, g, w, h - g, '#33405f') + line(`M${x} ${g} H${x + w}`, O, 9),
  servers: (f, x, top, w, h, g) => rect(x, top, w, g - top, 'url(#p-dark)') + each(x + 20, x + w, 250, (at, i) => p(`M${at} ${g} V${g - 640} h210 V${g}Z`, '#26345c', 9)
    + each(g - 616, g - 60, 82, (y, j) => rect(at + 20, y, 170, 60, '#34477a', 'rx="8"') + [0, 1, 2].map((k) => `<circle cx="${at + 46 + k * 28}" cy="${y + 30}" r="8" fill="${(floor(f / 9) + i * 2 + j + k) % 4 ? '#5fe0a0' : '#24513f'}"/>`).join('') + rect(at + 136, y + 26, 36, 8, '#8fa5dd')))
    + rect(x, g, w, h - g, '#101a33') + line(`M${x} ${g} H${x + w}`, O, 9),
  station: (f, x, top, w, h, g) => rect(x, top, w, g - top, 'url(#p-day)') + p(`M${x - 20} ${g - 760} H${x + w + 20} V${g - 690} L${x + w + 20} ${g - 660} H${x - 20}Z`, '#d6322c', 9) + each(x + 120, x + w, 520, (at) => p(`M${at} ${g} V${g - 660} h30 V${g}Z`, '#8d99b0', 8))
    + p(`M${x - 30} ${g - 70} V${g - 470} H${x + w + 30} V${g - 70}Z`, '#2f5fb3') + rect(x, g - 210, w, 40, '#ffd35c') + each(x + 40, x + w, 210, (at, i) => i % 4 === 3 ? p(`M${at + 10} ${g - 74} v-350 h130 v350Z`, '#24488a', 8) : p(`M${at} ${g - 410} h150 v130 h-150Z`, '#dff1fb', 8) + line(`M${at + 6} ${g - 360} h138 m-138 40 h138`, '#24488a', 6))
    + rect(x, g - 70, w, 70, '#3a3f4d') + rect(x, g, w, h - g, '#b9a48c') + rect(x, g + 14, w, 24, '#ffd35c') + line(`M${x} ${g} H${x + w}`, O, 9),
};
export const placeNames = Object.keys(draw);
// x and w say how wide to draw, top and h how tall, and g is where the ground starts.
export const place = (name, f, {x = 0, top = 0, w = 1920, h = 1080, g = 800} = {}) => defs + draw[name](f, x, top, w, h, g);
