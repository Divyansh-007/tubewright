// The notebook style for wide videos, 1920x1080. The page fills the left, and people stand on the right.
import {captionNow, last, ramp, stepTag, svg, talkOf} from '../styles/kit.js';
import {at, line, person, propFor, props} from '../styles/cartoon-parts.js';
import {C, advance, arrow, card, headline, note, pop, stepRow, tag, tone, width, write} from '../styles/notebook.js';
import {host} from '../styles/host.js';
import {screenScene} from '../styles/screen.js';

const X = 740; // The middle of the page area, which runs from 90 to 1390.
const paper = `<rect width="1920" height="1080" fill="${C.paper}"/>${Array.from({length: 14}, (_, i) => `<path d="M0 ${70 + i * 72} H1920" stroke="${C.rule}" stroke-width="3"/>`).join('')}<path d="M46 0 V1080" stroke="${C.margin}" stroke-width="4"/>`;
const order = ['junior', 'interviewer', 'vendor', 'mummy', 'senior'];
const people = (s, f) => {
  if (s.host) return host(f, {x: 1650, y: 690, s: .68, moods: s.host, look: s.hostLook, flip: true, talk: talkOf(s, 'senior').some(([a, b]) => f >= a + 1 && f < b - 2)});
  const said = [...new Set((s.voice ?? []).map((v) => v.who))], here = order.filter((w) => said.includes(w));
  for (const w of ['junior', 'senior']) if (here.length < 2 && !here.includes(w)) here.push(w);
  const xs = here.length > 2 ? [1490, 1645, 1800] : [1535, 1755], live = last(s.voice ?? [], f)?.who, focus = here.indexOf(live);
  return line('M1420 890 H1880', C.ink, 7) + here.slice(0, 3).map((who, i) => {
    const talk = talkOf(s, who).some(([a, b]) => f >= a + 2 && f < b - 3), lift = talk ? 1 : 0;
    return person(f, {who, x: xs[i], y: 590, s: here.length > 2 ? .44 : .5, legs: true, left: [-(170 + 14 * Math.sin(f / 7) * lift), lift ? -10 + 26 * Math.sin(f / 9) : 215], right: [140, 235], bendL: lift ? -40 : 40, turn: talk || focus < 0 ? -.4 : Math.sign(focus - i) * .75, talk, brow: talk ? .3 : 0});
  }).join('');
};
const caption = (s, f) => {
  const t = captionNow(s, f);
  if (!t) return '';
  const size = Math.min(54, 1500 / width(t, 1)), w = width(t, size) + 70;
  return card(960 - w / 2, 936, w, 88, C.ink) + write(t, {x: 960, y: 980, w: w - 30, h: 84, max: size});
};
const page = (s, f, inner, crowd = true) => svg(`${paper}${s.step ? stepTag(s.step, {...tag, x: 1876, y: 108}) : ''}${inner}${crowd ? people(s, f) : ''}${caption(s, f)}`, 1920, 1080);
const top = (s, f) => s.headline ? headline(s.headline, f, {cx: X, y: 105, h: 110, max: 80, w: 1280}) : '';

const hook = (s, f) => page(s, f, `${write(s.line1, {x: X, y: 120, w: 1250, h: 110, max: 96})}${headline(s.line2, f, {cx: X, y: 290, h: 190, max: 160, w: 1280})}
  ${s.alerts.map((a, i) => { const [ink, fill] = a.tone ? tone(a.tone) : i ? tone('bad') : [C.ink, '#fff3a6'], one = s.alerts.length < 2; return note(f, a.at, one ? 460 : 150 + i * 620, 460, 560, 390, fill, i ? 2 : -2, `${write(a.from, {x: 0, y: -120, w: 480, h: 70, max: 58, color: C.dim})}${write(a.big, {x: 0, y: -4, w: 500, h: 160, max: 142, color: ink})}${write(a.small, {x: 0, y: 118, w: 480, h: 80, max: 60})}`); }).join('')}`);

const talk = (s, f) => {
  const st = s.stamp, wrong = f >= st.at ? 'bad' : 'warn', y = s.headline ? 200 : 110, h = s.headline ? 200 : 260;
  return page(s, f, `${top(s, f)}${card(130, y, 1220, h, C.ink)}${write(s.question, {x: X, y: y + h / 2, w: 1140, h: h - 30, max: 92})}
    ${f < s.answerAt ? '' : at(X, 510, `${card(-560, -75, 1120, 150, tone(wrong)[0], tone(wrong)[1])}${write(s.answer, {x: 0, y: 0, w: 1040, h: 130, max: 84})}${f < st.at ? '' : line(`M-500 8 L${-500 + 1000 * ramp(f, st.at, 9)} -8`, tone('bad')[0], 11)}`, pop(f, s.answerAt))}
    ${f < st.at ? '' : at(X, 745, `<rect x="-480" y="-92" width="960" height="184" rx="20" stroke-width="12" stroke="${tone('bad')[0]}" fill="${C.paper}"/>${write(st.big, {x: -270, y: 0, w: 370, h: 150, max: 120, color: tone('bad')[0]})}${write(st.small, {x: 205, y: 0, w: 490, h: 150, max: 66})}`, 1 + .6 * (1 - ramp(f, st.at, 7)), -3)}`);
};

const flow = (s, f) => {
  const n = s.nodes.length, w = [0, 0, 560, 400, 304][n], gap = (1300 - n * w) / (n - 1), cx = (i) => 90 + i * (w + gap) + w / 2, y = 290, h = 420, title = last(s.notes, f), total = last(s.counter ?? [], f), cross = last(s.messages.filter((m) => m.from !== m.to), f);
  const slots = s.nodes.map((_, i) => { const m = []; for (const x of s.messages) if (x.from === i && x.to === i) { const k = x.row ?? m.length; (m[k] ??= []).push(x); } return m.filter(Boolean); });
  const rh = Math.min(92, (h - 100) / Math.max(2, ...slots.map((m) => m.length)));
  const cards = s.nodes.map((name, i) => {
    const x = cx(i) - w / 2, live = cross && f < cross.at + 24 && (cross.from === i || cross.to === i);
    return `${card(x, y, w, h, live ? C.blue : C.ink)}${at(x + 54, y + 76, (props[s.icons?.[i] ?? propFor(name)] ?? props.server)(f), .21)}${write(name, {x: cx(i) + 34, y: y + 46, w: w - 140, h: 74, max: 56})}<path d="M${x} ${y + 90} H${x + w}" stroke="${C.ink}" stroke-width="4"/>${slots[i].map((list, j) => {
      const m = last(list, f);
      if (!m) return '';
      const [ink, fill] = tone(m.tone);
      return at(cx(i), y + 98 + rh * (j + .5), `<rect x="${-w / 2 + 16}" y="${-rh / 2 + 5}" width="${w - 32}" height="${rh - 10}" rx="14" fill="${fill}" stroke="${ink}" stroke-width="${f < m.at + 20 ? 5 : 2}"/>${write(m.text, {x: 0, y: 0, w: w - 60, h: rh - 12, max: 56, color: ink})}`, .7 + .3 * pop(f, m.at));
    }).join('')}`;
  }).join('');
  let fly = '';
  if (cross) {
    const a = cx(cross.from), b = cx(cross.to), d = Math.sign(b - a), p = ramp(f, cross.at, 20), stop = cross.lost ? a + (b - a) * .55 : b - d * 20, ly = 758, [ink, fill] = tone(cross.tone), tw = Math.min(520, width(cross.text, 48) + 50), tx = Math.max(100 + tw / 2, Math.min(1380 - tw / 2, a + (stop - a) * p * .5));
    fly = `${arrow(a, a + (stop - a) * p || a + d, ly, ink)}${cross.lost && p > .98 ? line(`M${stop - 20} ${ly - 20} l40 40 m0 -40 l-40 40`, tone('bad')[0], 10) : ''}<rect x="${tx - tw / 2}" y="${ly - 34}" width="${tw}" height="68" rx="34" fill="${fill}" stroke="${ink}" stroke-width="5"/>${write(cross.text, {x: tx, y: ly, w: tw - 34, h: 64, max: 48, color: ink})}`;
  }
  const [ink, fill] = tone(total?.tone);
  return page(s, f, `${top(s, f)}${title ? at(X, s.headline ? 220 : 170, s.headline ? write(title.text, {x: 0, y: 0, w: 1280, h: 80, max: 60, color: tone(title.tone)[0]}) : headline(title.text, 0, {cx: 0, y: 0, h: 150, max: 88, w: 1280}), .85 + .15 * pop(f, title.at)) : ''}${cards}${fly}
    ${total ? at(X, 856, `<rect x="-420" y="-42" width="840" height="84" rx="42" fill="${fill}" stroke="${ink}" stroke-width="6"/>${write(total.text, {x: 0, y: 0, w: 770, h: 76, max: 60, color: ink})}`, pop(f, total.at)) : ''}`);
};

const steps = (s, f) => {
  const rh = Math.min(130, 700 / s.items.length), now = s.items.findLastIndex((i) => f >= i.at);
  return page(s, f, `${headline(s.title, f, {cx: X, y: 105, h: 120, max: 92, w: 1280})}${s.items.map((it, i) => f < it.at ? '' : stepRow(it, i, i === now, 110, 200 + i * rh, 1260, rh - 16, f)).join('')}`);
};

const compare = (s, f) => {
  const rh = Math.min(160, 560 / s.rows.length), cell = (x, t, c, cy) => { const [ink, fill] = tone(c); return `<rect x="${x}" y="${cy - rh / 2 + 7}" width="450" height="${rh - 14}" rx="16" fill="${c ? fill : '#fff'}" stroke="${ink}" stroke-width="4"/>${write(t, {x: x + 225, y: cy, w: 410, h: rh - 24, max: 62, color: ink})}`; };
  return page(s, f, `${top(s, f)}${[[440, s.left], [910, s.right]].map(([x, t]) => `<rect x="${x}" y="200" width="450" height="94" rx="18" fill="${C.ink}"/>${write(t, {x: x + 225, y: 247, w: 410, h: 84, max: 64, color: '#fff'})}`).join('')}
    ${s.rows.map((r, i) => { const cy = 306 + rh * (i + .5); return f < r.at ? '' : `<g opacity="${ramp(f, r.at, 6)}">${write(r.label, {x: 255, y: cy, w: 340, h: rh - 18, max: 56, color: C.dim})}${cell(440, r.left, r.leftTone, cy)}${cell(910, r.right, r.rightTone, cy)}</g>`; }).join('')}`);
};

const punch = (s, f) => page(s, f, `${write(s.lead, {x: X, y: 110, w: 1200, h: 90, max: 72, color: C.dim})}${headline(s.term, f, {cx: X, y: 310, h: 270, max: 200, w: 1290, from: 8})}
  ${s.lines.map((l, i) => { const from = (s.linesAt ?? 34) + i * 30, rh = Math.min(100, 220 / s.lines.length); return f < from ? '' : at(X, 540 + i * rh, write(l, {x: 0, y: 0, w: 1240, h: rh, max: 84, color: i === s.lines.length - 1 ? tone(s.linesTone ?? 'bad')[0] : C.ink}), .8 + .2 * pop(f, from)); }).join('')}
  ${f < s.ctaAt ? '' : at(X, 815, `<rect x="-430" y="-64" width="860" height="128" rx="64" fill="${C.blue}"/>${write(s.cta, {x: 0, y: 0, w: 770, h: 110, max: 72, color: '#fff'})}`, pop(f, s.ctaAt))}`);

const chapter = (s, f) => page(s, f, `<circle cx="280" cy="530" r="${150 * pop(f, 0)}" fill="${C.blue}"/>${write(s.number, {x: 280, y: 530, w: 220, h: 230, max: 200, color: '#fff'})}${headline(s.title, f, {cx: 930, y: 530, h: 420, max: 150, w: 900, from: 4})}`);

const end = (s, f) => page(s, f, `${headline(s.line, f, {cx: X, y: 115, h: 140, max: 100, w: 1280})}<rect x="110" y="250" width="860" height="484" rx="20" fill="#eaf1ff" stroke="${C.ink}" stroke-width="6" stroke-dasharray="26 18"/>${write(s.next ?? 'Agla video', {x: 540, y: 800, w: 820, h: 90, max: 68})}
  <circle cx="1200" cy="490" r="150" fill="#eaf1ff" stroke="${C.ink}" stroke-width="6" stroke-dasharray="26 18"/>${write(s.cta ?? 'Subscribe', {x: 1200, y: 710, w: 400, h: 110, max: 62})}`);

const screen = screenScene(() => ({back: paper, step: tag, caption: {advance, ink: C.ink, box: C.yellow, boxInk: C.ink}}), 'right');

export {background, text, dim} from '../styles/notebook.js';
export const handle = 'top:24px;right:44px;font-size:34px';
export const types = {hook, talk, flow, steps, compare, punch, chapter, end, screen};
