// Notebook: an exercise book page. The headline stays on top, one drawing changes in the middle, and people stand below and talk.
import {balooAdvance as advance, esc, fit, last, lit, mouthOf, ramp, spokenWords, stepTag, svg} from './kit.js';
import {at, back, defs, line, person, propFor, props} from './cartoon-parts.js';
import {host} from './host.js';
import {screenScene} from './screen.js';
import {page as sheet} from './light.js';

const C = {ink: '#1d2a4d', dim: '#64719a', paper: '#fbfcff', rule: '#d5e1f7', margin: '#ff9aa8', yellow: '#ffe14a', blue: '#2563eb'};
const tones = {bad: ['#d92f3a', '#ffe4e6'], good: ['#0d8a57', '#d8f7e6'], warn: ['#a85f00', '#ffefc9']};
const tone = (t) => tones[t] ?? [C.ink, '#eaf1ff'];
const width = (t, size) => [...t].reduce((a, c) => a + advance(c), 0) * size;
const LEAD = 1.12;
const rows = (t, o) => fit(t, {lead: LEAD, advance, ...o});
const row = (t, x, y, size, color, anchor = 'middle') => `<text x="${x}" y="${y + size * .33}" font-size="${size}" fill="${color}" text-anchor="${anchor}">${esc(t)}</text>`;
// Text centred on x and y, as large as the box allows.
const write = (t, {x, y, color = C.ink, ...o}) => { const {size, lines} = rows(t, o); return lines.map((l, i) => row(l, x, y + (i - (lines.length - 1) / 2) * size * LEAD, size, color)).join(''); };
const card = (x, y, w, h, stroke, fill = '#fff', o = '') => `<rect x="${x + 6}" y="${y + 11}" width="${w}" height="${h}" rx="20" fill="#3a2c50" opacity=".2"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="20" fill="${fill}" stroke="${stroke}" stroke-width="5" ${o}/>`;
const pop = (f, from, len = 9) => back((f - from) / len);
const arrow = (a, b, y, color) => { const d = Math.sign(b - a); return line(`M${a} ${y} H${b} M${b - d * 20} ${y - 16} L${b} ${y} L${b - d * 20} ${y + 16}`, color, 7); };

// Marker strokes sweep in behind each line.
const headline = (t, f, {cx = 540, y = 340, h = 170, max = 82, w = 940, from = -30} = {}) => {
  const {size, lines} = rows(t, {w: w - 40, h, max}), step = size * 1.2;
  return lines.map((l, i) => {
    const cy = y + (i - (lines.length - 1) / 2) * step, lw = width(l, size) + 44, x = cx - lw / 2, p = ramp(f, from + i * 6, 12);
    return `<path d="M${x} ${cy - size * .44} L${x + lw * p} ${cy - size * .5} L${x + lw * p - 6} ${cy + size * .46} L${x + 5} ${cy + size * .52}Z" fill="${C.yellow}"/>${row(l, cx, cy, size, C.ink)}`;
  }).join('');
};

// The caption follows the voice: a few words at a time, with the word being spoken in blue.
const caption = (s, f) => {
  const v = (s.voice ?? []).find((v) => v.show && f >= v.at - 2 && f < v.at + v.len + 5);
  if (!v) return '';
  const {words, active} = spokenWords(v, f);
  const text = words.map((k) => k.t).join(' '), size = Math.min(56, 700 / width(text, 1)), w = width(text, size) + 56;
  let x = 465 - w / 2 + 28;
  return `${card(465 - w / 2, 966, w, 80, C.rule)}${words.map((k, j) => { const out = `${k.key && j <= active ? `<rect x="${x - 8}" y="974" width="${width(k.t, size) + 16}" height="64" rx="10" fill="${C.yellow}"/>` : ''}${row(k.t, x, 1006, size, j === active ? C.blue : C.ink, 'start')}`; x += width(`${k.t} `, size); return out; }).join('')}`;
};

const tag = {ink: C.ink, fill: C.blue, on: '#fff'};
const order = ['junior', 'interviewer', 'vendor', 'senior'];
const people = (s, f) => {
  if (s.host) return host(f, {x: 440, y: 1424, s: .87, moods: s.host, mouth: mouthOf(s, f) || undefined, look: s.hostLook, rim: '#ffffff'});
  const here = order.filter((w) => ['junior', 'senior'].includes(w) || s.voice?.some((v) => v.who === w)), gap = [380, 380, 380, 250, 200][here.length], x = (i) => 465 + (i - (here.length - 1) / 2) * gap;
  const live = last(s.voice ?? [], f)?.who ?? 'senior', focus = here.indexOf(live);
  return line('M90 1442 H840', C.ink, 7) + here.map((who, i) => {
    const talk = mouthOf(s, f, who), side = Math.sign(465 - x(i)) || 1, lift = talk ? 1 : 0;
    const hand = [side * (190 + 14 * Math.sin(f / 7) * lift), lift ? -10 + 26 * Math.sin(f / 9) : 215], rest = [-side * 140, 235];
    return person(f, {who, x: x(i), y: 1186, s: .42, legs: true, left: side < 0 ? hand : rest, right: side < 0 ? rest : hand, bendL: side < 0 && lift ? -40 : 40, bendR: side > 0 && lift ? 40 : -40, turn: talk ? side * .5 : Math.sign(focus - i) * .75, talk, brow: talk ? .3 : 0});
  }).join('');
};
const page = (s, f, inner) => svg(`${defs}${sheet(f)}${s.step ? stepTag(s.step, tag) : ''}${inner}${s.host ? people(s, f) + caption(s, f) : caption(s, f) + people(s, f)}`);
// The handle or a step tag above pushes the headline down a little.
const low = (s) => s.step || s.host ? {y: 368, h: 140} : {};
const top = (s, f) => s.headline ? headline(s.headline, f, low(s)) : '';

const note = (f, from, x, y, w, h, color, r, inner) => f < from ? '' : at(x + w / 2, y + h / 2, `<path d="M${-w / 2 + 10} ${-h / 2 + 14} H${w / 2 + 12} V${h / 2 + 16} H${-w / 2 + 4}Z" fill="#3a2c50" opacity=".22"/><path d="M${-w / 2} ${-h / 2} H${w / 2} V${h / 2 - 34} L${w / 2 - 40} ${h / 2} H${-w / 2}Z" fill="${color}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/><path d="M${w / 2} ${h / 2 - 34} H${w / 2 - 40} V${h / 2}Z" fill="#fff" fill-opacity=".6" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/><rect x="-60" y="${-h / 2 - 18}" width="120" height="34" fill="#b9d3ff" opacity=".85"/>${inner}`, pop(f, from), r);

const hook = (s, f) => page(s, f, `${write(s.line1, {x: 540, y: 335, w: 940, h: 90, max: 80})}${headline(s.line2, f, {y: 450, h: 130, max: 112})}
  ${s.alerts.map((a, i) => { const [ink, fill] = a.tone ? tone(a.tone) : i ? tone('bad') : [C.ink, '#fff3a6'], one = s.alerts.length < 2; return note(f, a.at, one ? 300 : 80 + i * 480, 580, one ? 480 : 440, 330, fill, i ? 2 : -2, `${write(a.from, {x: 0, y: -98, w: 370, h: 60, max: 48, color: C.dim})}${write(a.big, {x: 0, y: -4, w: 380, h: 130, max: 116, color: ink})}${write(a.small, {x: 0, y: 100, w: 370, h: 70, max: 50})}`); }).join('')}`);

const talk = (s, f) => {
  const st = s.stamp, y = s.headline ? 500 : 330, h = s.headline ? 160 : 260;
  return page(s, f, `${top(s, f)}${card(80, y, 920, h, C.ink)}${write(s.question, {x: 540, y: y + h / 2, w: 850, h: h - 24, max: 76})}
    ${f < s.answerAt ? '' : at(540, y + h + 85, `${card(-460, -65, 920, 130, tone(f < st.at ? 'warn' : 'bad')[0], tone(f < st.at ? 'warn' : 'bad')[1])}${write(s.answer, {x: 0, y: 0, w: 850, h: 110, max: 72})}${f < st.at ? '' : line(`M-400 6 L${-400 + 800 * ramp(f, st.at, 9)} -6`, tone('bad')[0], 10)}`, pop(f, s.answerAt))}
    ${f < st.at ? '' : at(540, y + h + (s.headline ? 220 : 270), `<g fill="none" stroke="${tone('bad')[0]}"><rect x="-370" y="-72" width="740" height="144" rx="18" stroke-width="11" fill="${C.paper}"/></g>${write(st.big, {x: -205, y: 0, w: 300, h: 110, max: 100, color: tone('bad')[0]})}${write(st.small, {x: 155, y: 0, w: 390, h: 120, max: 54})}`, 1 + .6 * (1 - ramp(f, st.at, 7)), -3)}`);
};

// Each node is a card that collects rows. A message to another node flies across below the cards.
const flow = (s, f) => {
  const n = s.nodes.length, w = n === 3 ? 296 : 440, gap = (940 - n * w) / (n - 1), cx = (i) => 70 + i * (w + gap) + w / 2, tall = !s.headline;
  const y = tall ? 440 : 525, h = tall ? 350 : 280, title = last(s.notes, f), total = last(s.counter ?? [], f), cross = last(s.messages.filter((m) => m.from !== m.to), f);
  const slots = s.nodes.map((_, i) => { const m = []; for (const x of s.messages) if (x.from === i && x.to === i) { const k = x.row ?? m.length; (m[k] ??= []).push(x); } return m.filter(Boolean); });
  const most = Math.max(2, ...slots.map((m) => m.length)), rh = Math.min(74, (h - 84) / most);
  const cards = s.nodes.map((name, i) => {
    const x = cx(i) - w / 2, live = cross && f < cross.at + 24 && (cross.from === i || cross.to === i);
    return `${card(x, y, w, h, live ? C.blue : C.ink)}${at(x + 44, y + 62, lit((props[s.icons?.[i] ?? propFor(name)] ?? props.server)(f)), .17)}${write(name, {x: cx(i) + 26, y: y + 38, w: w - 110, h: 60, max: 46})}<path d="M${x} ${y + 74} H${x + w}" stroke="${C.ink}" stroke-width="4"/>${slots[i].map((list, j) => {
      const m = last(list, f);
      if (!m) return '';
      const [ink, fill] = tone(m.tone);
      return at(cx(i), y + 82 + rh * (j + .5), `<rect x="${-w / 2 + 14}" y="${-rh / 2 + 4}" width="${w - 28}" height="${rh - 8}" rx="12" fill="${fill}" stroke="${ink}" stroke-width="${f < m.at + 20 ? 5 : 2}"/>${write(m.text, {x: 0, y: 0, w: w - 52, h: rh - 10, max: 48, color: ink})}`, .7 + .3 * pop(f, m.at));
    }).join('')}`;
  }).join('');
  let fly = '';
  if (cross) {
    const a = cx(cross.from), b = cx(cross.to), d = Math.sign(b - a), p = ramp(f, cross.at, 20), end = cross.lost ? a + (b - a) * .55 : b - d * 20, ly = y + h + 46, [ink, fill] = tone(cross.tone), tw = Math.min(400, width(cross.text, 40) + 40), tx = Math.max(80 + tw / 2, Math.min(1000 - tw / 2, a + (end - a) * p * .5));
    fly = `${arrow(a, a + (end - a) * p || a + d, ly, ink)}${cross.lost && p > .98 ? line(`M${end - 20} ${ly - 20} l40 40 m0 -40 l-40 40`, tone('bad')[0], 10) : ''}<rect x="${tx - tw / 2}" y="${ly - 29}" width="${tw}" height="58" rx="29" fill="${fill}" stroke="${ink}" stroke-width="5"/>${write(cross.text, {x: tx, y: ly, w: tw - 30, h: 54, max: 40, color: ink})}`;
  }
  const [ink, fill] = tone(total?.tone), ty = y + h + 113;
  return page(s, f, `${top(s, f)}${title ? at(540, tall ? 365 : 484, tall ? headline(title.text, 0, {cx: 0, y: 0, h: 150, max: 76}) : write(title.text, {x: 0, y: 0, w: 930, h: 56, max: 46, color: tone(title.tone)[0]}), .85 + .15 * pop(f, title.at)) : ''}${cards}${fly}
    ${total ? at(540, ty, `<rect x="-350" y="-37" width="700" height="74" rx="37" fill="${fill}" stroke="${ink}" stroke-width="6"/>${write(total.text, {x: 0, y: 0, w: 640, h: 66, max: 54, color: ink})}`, pop(f, total.at)) : ''}`);
};

// Two things side by side, one line at a time. Only this style has it.
const compare = (s, f) => {
  const y = s.headline ? 500 : 330, rh = Math.min(120, (930 - y - 84) / s.rows.length), cell = (x, w, t, c, big, cy) => { const [ink, fill] = tone(c); return `<rect x="${x}" y="${cy - rh / 2 + 5}" width="${w}" height="${rh - 10}" rx="14" fill="${c ? fill : '#fff'}" stroke="${ink}" stroke-width="4"/>${write(t, {x: x + w / 2, y: cy, w: w - 30, h: rh - 18, max: big, color: ink})}`; };
  return page(s, f, `${top(s, f)}${[[350, s.left], [680, s.right]].map(([x, t]) => `<rect x="${x}" y="${y}" width="320" height="76" rx="16" fill="${C.ink}"/>${write(t, {x: x + 160, y: y + 38, w: 290, h: 66, max: 50, color: '#fff'})}`).join('')}
    ${s.rows.map((r, i) => { const cy = y + 86 + rh * (i + .5); return f < r.at ? '' : `<g opacity="${ramp(f, r.at, 6)}">${write(r.label, {x: 205, y: cy, w: 260, h: rh - 14, max: 46, color: C.dim})}${cell(350, 320, r.left, r.leftTone, 48, cy)}${cell(680, 320, r.right, r.rightTone, 48, cy)}</g>`; }).join('')}`);
};

const punch = (s, f) => page(s, f, `${write(s.lead, {x: 540, y: 335, w: 900, h: 70, max: 58, color: C.dim})}${headline(s.term, f, {y: 485, h: 220, max: 170, from: 8})}
  ${s.lines.map((l, i) => { const from = (s.linesAt ?? 34) + i * 30, rh = Math.min(76, 200 / s.lines.length); return f < from ? '' : at(540, 650 + i * rh, write(l, {x: 0, y: 0, w: 900, h: rh, max: 66, color: i === s.lines.length - 1 ? tone(s.linesTone ?? 'bad')[0] : C.ink}), .8 + .2 * pop(f, from)); }).join('')}
  ${f < s.ctaAt ? '' : at(540, 880, `<rect x="-350" y="-56" width="700" height="112" rx="56" fill="${C.blue}"/>${write(s.cta, {x: 0, y: 0, w: 620, h: 100, max: 60, color: '#fff'})}`, pop(f, s.ctaAt))}`);

const stepRow = (it, i, live, x, y, w, h, f) => { const [ink, fill] = tone(it.tone); return `<g opacity="${ramp(f, it.at, 6)}">${card(x, y, w, h, live ? C.blue : ink, it.tone ? fill : '#fff')}<circle cx="${x + h / 2 + 4}" cy="${y + h / 2}" r="${h * .32}" fill="${live ? C.blue : C.ink}"/>${write(i + 1, {x: x + h / 2 + 4, y: y + h / 2, w: h, h: h * .6, max: 56, color: '#fff'})}${write(it.text, {x: x + (w + h) / 2, y: y + h / 2, w: w - h - 50, h: h - 14, max: 60, color: ink})}</g>`; };
const steps = (s, f) => {
  const rh = Math.min(130, 480 / s.items.length), now = s.items.findLastIndex((i) => f >= i.at);
  return page(s, f, `${headline(s.title, f, low(s))}${s.items.map((it, i) => f < it.at ? '' : stepRow(it, i, i === now, 80, 450 + i * rh, 920, rh - 14, f)).join('')}`);
};

const screen = screenScene((s, f) => ({back: sheet(f), glow: false, rim: '#ffffff', step: tag, caption: {advance, ink: C.ink, box: C.yellow, boxInk: C.ink}}));

export {C, advance, arrow, card, headline, note, pop, stepRow, tag, tone, width, write};
export const background = C.paper;
export const text = `color:${C.ink};font-family:'Baloo 2';font-weight:700`;
export const dim = () => C.dim;
export const types = {hook, talk, flow, punch, compare, steps, screen};
