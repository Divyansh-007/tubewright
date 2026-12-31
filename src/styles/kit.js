// Helpers every style shares. Everything is worked out from the frame number, so any frame can be drawn on its own.
export const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const clamp = (x) => Math.max(0, Math.min(1, x));
export const ramp = (f, at, len = 10) => 1 - (1 - clamp((f - at) / len)) ** 3;
export const last = (list, f) => [...list].reverse().find((n) => f >= n.at);
export const talkOf = (s, who) => (s.voice ?? []).filter((v) => v.who === who).map((v) => [v.at, v.at + v.len]);
// The shape of someone's mouth at frame f, as measured from the voice: how open and how wide. false when they are quiet.
export const mouthOf = (s, f, who = 'senior') => {
  const v = (s.voice ?? []).find((v) => v.who === who && f >= v.at && f < v.at + v.len);
  return v ? v.mouth?.[f - v.at] ?? [Math.abs(Math.sin(f * .85) * Math.sin(f * .37 + 1)), .5] : false;
};
export const mixColor = (a, b, t) => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('')}`;
// Gives a flat drawing volume: light along its upper left edge, shade along the lower right, and a soft shadow behind it.
export const volume = `<filter id="vol" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="9" result="b"/><feOffset in="b" dx="9" dy="12" result="o"/><feComponentTransfer in="o" result="drop"><feFuncA type="linear" slope=".34"/></feComponentTransfer>
  <feOffset in="SourceAlpha" dx="-15" dy="-10" result="s1"/><feGaussianBlur in="s1" stdDeviation="11" result="s2"/><feComposite in="SourceAlpha" in2="s2" operator="out" result="s3"/><feFlood flood-color="#160a26" flood-opacity=".5"/><feComposite in2="s3" operator="in" result="shade"/>
  <feOffset in="SourceAlpha" dx="9" dy="8" result="l1"/><feGaussianBlur in="l1" stdDeviation="5" result="l2"/><feComposite in="SourceAlpha" in2="l2" operator="out" result="l3"/><feFlood flood-color="#fff3d6" flood-opacity=".5"/><feComposite in2="l3" operator="in" result="light"/>
  <feMerge><feMergeNode in="drop"/><feMergeNode in="SourceGraphic"/><feMergeNode in="shade"/><feMergeNode in="light"/></feMerge></filter>`;
export const lit = (inner) => `<g filter="url(#vol)">${inner}</g>`;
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
  return shown.some((t) => t && t.includes(bare(v.show))) ? '' : unstarred(v.show);
};

// Character widths of the Baloo 2 font at size 1.
const baloo = {m: .84, w: .78, M: .79, W: .85, i: .27, j: .28, l: .28, I: .29, t: .39, r: .4, f: .42, 1: .38, ' ': .2, '.': .21, ',': .22, '!': .29, ':': .24, "'": .2, '-': .36};
export const balooAdvance = (c) => baloo[c] ?? (/[A-Z]/.test(c) ? .64 : .57);

// The words of a line's caption. In "Phone ne *khud* bataya", khud is a key word.
export const captionWords = (show) => {
  let on = false;
  return String(show).trim().split(/\s+/).map((w) => { const stars = w.split('*').length - 1, key = on || stars > 0; if (stars % 2) on = !on; return {t: w.replaceAll('*', ''), key}; }).filter((w) => w.t);
};
export const unstarred = (show) => captionWords(show).map((w) => w.t).join(' ');
// The few words on screen at frame f, each with the frame it is spoken at. per is about how many letters to show at once.
export const spokenWords = (v, f, per = 24) => {
  const list = captionWords(v.show), letters = list.reduce((a, w) => a + w.t.length + 1, -1), share = letters / Math.ceil(letters / per), groups = [];
  let used = 0;
  for (const w of list) { (groups[Math.floor((used + w.t.length / 2) / share)] ??= []).push({...w, at: v.at + used / (letters + 1) * v.len}); used += w.t.length + 1; }
  const shown = groups.filter(Boolean), group = shown.findLast((g) => f >= g[0].at) ?? shown[0];
  return {words: group, active: Math.max(0, group.findLastIndex((w) => f >= w.at))};
};
// Large caption that grows word by word. The key word gets a box when it is spoken, and words still to come are faint.
export const live = (v, f, {x, y, w, h, max, advance, lead = 1.2, ink, box, boxInk, caps, outline = '', per = 26, still}) => {
  const {words} = spokenWords(v, f, per), text = words.map((k) => caps ? k.t.toUpperCase() : k.t), {size, lines} = fit(text.join(' '), {w, h, max, lead, advance}), wide = (t) => [...t].reduce((a, c) => a + advance(c), 0) * size;
  let n = 0;
  return lines.map((l, row) => {
    const cy = y + (row - (lines.length - 1) / 2) * size * lead;
    let left = x - wide(l) / 2;
    return l.split(' ').map((t) => {
      const k = words[n++], tw = wide(t), p = still ? 1 : ramp(f, k.at - 2, 6), cx = left + tw / 2, mark = k.key && (still || f >= k.at - 2);
      left += wide(`${t} `);
      return `<g transform="translate(${cx} ${cy + (1 - p) * 14})">${mark ? `<rect x="${-tw / 2 - size * .14}" y="${-size * .56}" width="${(tw + size * .28) * p}" height="${size * 1.1}" rx="${size * .12}" fill="${box}" ${outline ? 'stroke="#1c120d" stroke-width="8"' : ''}/>` : ''}<text y="${size * (caps ? .39 : .33)}" font-size="${size}" text-anchor="middle" fill="${mark ? boxInk : ink}" opacity="${.2 + .8 * p}" ${mark ? '' : outline}>${esc(t)}</text></g>`;
    }).join('');
  }).join('');
};
// Where we are in the story: "2/4" or "2/4 Server". Its right end is at x.
export const stepTag = (step, {x = 1000, y = 256, ink, fill, on}) => {
  const [, now, all, name = ''] = step.match(/^(\d)\/(\d)(?: (.+))?$/), label = `${now}/${all}${name && ` ${name}`}`, w = [...label].reduce((a, c) => a + balooAdvance(c), 0) * 32 + 34;
  let left = x - w - (all - 1) * 34;
  return Array.from({length: Number(all)}, (_, i) => {
    const here = i + 1 === Number(now), wide = here ? w : 24, at = left;
    left += wide + 10;
    return `<rect x="${at}" y="${y - (here ? 24 : 8)}" width="${wide}" height="${here ? 48 : 16}" rx="${here ? 14 : 8}" fill="${here ? fill : ink}" opacity="${here || i + 1 < now ? 1 : .3}"/>${here ? `<text x="${at + w / 2}" y="${y + 11}" font-size="32" font-family="'Baloo 2'" font-weight="700" text-anchor="middle" fill="${on}">${esc(label)}</text>` : ''}`;
  }).join('');
};
