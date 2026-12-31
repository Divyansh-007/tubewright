// Big text: poster type that fills the screen. The background colour says whether things are going well or badly.
import {antonAdvance as advance, box, clamp, esc, fit, last, pop, ramp, svg, talkOf} from './kit.js';
import {screenScene} from './screen.js';
import {poster} from './light.js';

const C = {ink: '#17130f', white: '#ffffff', yellow: '#ffc400', orange: '#ff8a1f', red: '#d92a1c', green: '#1fbf75'};
const paper = (t) => ({bad: C.red, good: C.green, warn: C.orange})[t] ?? C.yellow;
const on = (bg) => bg === C.red || bg === C.ink ? C.white : C.ink;

const LEAD = 1.16;
const block = (text, o, color, style = '') => {
  const {size, lines} = fit(String(text).toUpperCase(), {lead: LEAD, advance, ...o});
  return `<div style="font-size:${size}px;line-height:${LEAD};color:${color};white-space:nowrap;${style}">${lines.map(esc).join('<br>')}</div>`;
};
// The backdrop. was is the colour before the last change, which came since frames ago.
const fill = (f, color, was = color, since = 99, w = 1080, h = 1920) => svg(poster(f, color, was, since, w, h), w, h);
const shadow = 'box-shadow:0 16px 34px rgba(0,0,0,.34)', gold = `linear-gradient(160deg,#ffe26b,${C.yellow} 45%,#f29a00)`;
// Lands from slightly too large, like a stamp.
const slam = (f, at, style, inner) => f < at ? '' : `<div style="${style};transform-origin:0 50%;transform:scale(${1 + 0.35 * (1 - ramp(f, at, 7))});opacity:${clamp((f - at + 1) / 3)}">${inner}</div>`;
const shakeAt = (f, at) => f >= at && f < at + 10 ? Math.sin(f * 2.6) * 12 : 0;

const hook = (s, f) => {
  const worst = s.alerts.at(-1), hit = s.alerts.length > 1 && f >= worst.at, bg = hit ? paper(worst.tone ?? 'bad') : C.yellow;
  return `${fill(f, bg, C.yellow, hit ? f - worst.at : 99)}<div style="position:absolute;inset:0;transform:translateX(${s.alerts.length > 1 ? shakeAt(f, worst.at) : 0}px)">
  <div style="position:absolute;left:70px;top:235px">${block(s.line1, {w: 940, h: 130, max: 112}, on(bg))}</div>
  <div style="position:absolute;left:70px;top:370px">${block(s.line2, {w: 940, h: 540, max: 250}, on(bg))}</div>
  ${s.alerts.map((m, i) => slam(f, m.at, `${box(70, 930 + i * 252, 770, 234)};background:${C.ink};${shadow}`, `<div style="${box(34, 0, 400, 234)};display:flex;flex-direction:column;justify-content:center">${block(m.big, {w: 400, h: 200, max: 150}, i ? C.white : C.yellow)}</div>
    <div style="${box(450, 0, 300, 234)};display:flex;flex-direction:column;justify-content:center">${block(m.from, {w: 290, h: 60, max: 48}, C.yellow)}${block(m.small, {w: 290, h: 130, max: 54}, C.white)}</div>`)).join('')}</div>`;
};

const talk = (s, f) => {
  const st = s.stamp, up = ramp(f, s.answerAt - 4, 9), speaking = (who) => talkOf(s, who).some(([a, b]) => f >= a && f < b);
  const name = (t, color, live) => `<div style="display:flex;align-items:center;gap:22px">${block(t, {w: 600, h: 80, max: 60}, color)}<div style="width:${live ? 26 + 12 * Math.sin(f / 2) : 20}px;height:20px;background:${color}"></div></div>`;
  return `${fill(f, C.ink)}<div style="position:absolute;inset:0;transform:translateX(${shakeAt(f, st.at)}px)">
  <div style="position:absolute;left:70px;top:235px">${name('Interviewer', C.yellow, speaking('interviewer'))}</div>
  <div style="position:absolute;left:70px;top:320px">${block(s.question, {w: 940, h: 450, max: 190}, C.white)}</div>
  <div style="position:absolute;left:-20px;top:${800 + 1120 * (1 - up)}px;width:1120px;height:1140px;background:${gold};box-shadow:0 -18px 44px rgba(0,0,0,.4)"><div style="position:absolute;left:90px;top:26px">${name('Junior', C.ink, speaking('junior'))}</div>
    <div style="position:absolute;left:90px;top:104px">${block(s.answer, {w: 940, h: 190, max: 160}, C.ink, f >= st.at ? `text-decoration:line-through;text-decoration-color:${C.red};text-decoration-thickness:14px` : '')}</div></div>
  ${slam(f, st.at, `${box(70, 1130, 770, 310)};background:${C.red};${shadow}`, `<div style="position:absolute;left:36px;top:6px">${block(st.big, {w: 700, h: 210, max: 180}, C.white)}</div><div style="position:absolute;left:36px;top:212px">${block(st.small, {w: 700, h: 90, max: 70}, C.white)}</div>`)}</div>`;
};

// The arrow from one node to the next at height y, or a line under a node that talks to itself. A lost message ends in a cross.
const route = (f, m, cx, w, y, ink, bg) => {
  const p = ramp(f, m.at, 14), a = cx(m.from), b = cx(m.to), x = a + (b - a) * (m.lost ? 0.62 : 1) * p, d = Math.sign(b - a);
  return a === b ? `<rect x="${a - w / 2 * p}" y="${y - 11}" width="${w * p}" height="22" fill="${ink}"/>`
    : `<path d="M${a} ${y} H${x}" stroke="${ink}" stroke-width="22"/>${m.lost && f >= m.at + 13 ? `<path d="M${x - 34} ${y - 34} l68 68 m0 -68 l-68 68" stroke="${bg === C.red ? C.white : C.red}" stroke-width="22"/>` : `<path d="M${x - d * 6} ${y - 40} L${x + d * 44} ${y} L${x - d * 6} ${y + 40} Z" fill="${ink}"/>`}`;
};
// One step at a time: who is talking to whom on top, what they say in the biggest type below.
const flow = (s, f) => {
  const note = last(s.notes, f), total = last(s.counter ?? [], f), step = s.messages.reduce((a, m, i) => f >= m.at ? i : a, -1), m = s.messages[step];
  const bg = paper(note?.tone), ink = on(bg), n = s.nodes.length, gap = 30, w = (940 - gap * (n - 1)) / n, cx = (i) => 70 + i * (w + gap) + w / 2;
  const nodes = s.nodes.map((t, i) => {
    const live = m && (m.from === i || m.to === i);
    return `<div style="${box(cx(i) - w / 2, 510, w, 130)};border:8px solid ${ink};${live ? `background:${ink};` : ''}display:flex;align-items:center;justify-content:center">${block(t, {w: w - 50, h: 110, max: 76}, live ? bg : ink)}</div>`;
  }).join('');
  const token = m ? svg(route(f, m, cx, w, 705, ink, bg)) : '';
  const before = note && last(s.notes.filter((n) => n.at < note.at), f);
  return `${fill(f, bg, before ? paper(before.tone) : bg, note ? f - note.at : 99)}${note ? slam(f, note.at, box(70, 232, 940, 240), `<div style="height:240px;display:flex;align-items:center">${block(note.text, {w: 940, h: 240, max: 118}, ink)}</div>`) : ''}${nodes}${token}
  ${m ? slam(f, m.at, box(70, 790, 770, 400), `<div style="height:400px;display:flex;align-items:center">${block(m.text, {w: 770, h: 400, max: 240}, ink, m.lost && f >= m.at + 13 ? `text-decoration:line-through;text-decoration-thickness:16px` : '')}</div>`) : ''}
  ${total ? pop(f, total.at, `${box(70, 1230, 770, 190)};background:${C.ink};${shadow};display:flex;align-items:center;padding-left:36px`, block(total.text, {w: 700, h: 170, max: 128}, total.tone ? paper(total.tone) === C.red ? '#ff6a5c' : paper(total.tone) : C.white)) : ''}`;
};

const punch = (s, f) => {
  const {size, lines} = fit(s.term.toUpperCase(), {w: 940, h: 520, max: 280, lead: LEAD, advance});
  return `${fill(f, C.ink)}<div style="position:absolute;left:70px;top:235px;opacity:${ramp(f, -4)}">${block(s.lead, {w: 940, h: 90, max: 72}, C.white)}</div>
  <div style="position:absolute;left:70px;top:330px;font-size:${size}px;line-height:${LEAD};color:${C.yellow};white-space:nowrap">${lines.map((l, i) => slam(f, 8 + i * 7, '', esc(l)) || '<div>&#160;</div>').join('')}</div>
  <div style="position:absolute;left:70px;top:890px">${s.lines.map((l, i) => slam(f, (s.linesAt ?? 34) + i * 30, '', block(l, {w: 770, h: 130, max: 106}, i === s.lines.length - 1 ? C.green : C.white))).join('')}</div>
  ${slam(f, s.ctaAt, `${box(70, 1230, 770, 190)};background:${C.yellow};${shadow};display:flex;align-items:center;padding-left:36px`, block(s.cta, {w: 700, h: 180, max: 90}, C.ink))}`;
};

// The background follows what the screen shows: red once something is bad, green once it is good.
const screenPaper = (s, f) => paper(last(s.items.filter((i) => i.tone), f)?.tone);
// The colour before the last change, and how long ago that was. The new colour bursts out from there.
const turned = (list, f) => { const now = last(list, f), was = now && last(list.filter((n) => n.at < now.at), f); return [paper(was?.tone), now ? f - now.at : 99]; };
const screenTheme = (w, h) => (s, f) => { const bg = screenPaper(s, f), ink = on(bg), [was, since] = turned(s.items.filter((i) => i.tone), f); return {back: poster(f, bg, was, since, w, h), glow: false, sticker: true, rim: '#fff2cf', step: {ink, fill: ink, on: bg}, caption: {advance, lead: 1.24, caps: true, max: 124, ink, box: ink, boxInk: bg}}; };
const screen = screenScene(screenTheme(1080, 1920));

export {C, LEAD, block, fill, gold, on, paper, route, screenPaper, screenTheme, shadow, shakeAt, slam, turned};
export const background = C.ink;
export const text = `color:${C.ink};font-family:Anton;font-weight:400`;
export const dim = (f, s) => s.type === 'flow' ? on(paper(last(s.notes, f)?.tone)) : s.type === 'hook' ? on(s.alerts.length > 1 && f >= s.alerts.at(-1).at ? paper(s.alerts.at(-1).tone ?? 'bad') : C.yellow) : s.type === 'screen' ? on(screenPaper(s, f)) : s.type === 'talk' ? (f >= s.answerAt ? C.ink : C.white) : C.white;
export const types = {hook, talk, flow, punch, screen};
