// The big text style for wide videos, 1920x1080. Posters: huge words from edge to edge, on a colour that says whether things go well or badly.
import {antonAdvance as advance, box, captionNow, esc, fit, last, pop, ramp, svg, talkOf} from '../styles/kit.js';
import {C, LEAD, block, fill, gold, on, paper, route, screenPaper, screenTheme, shadow, shakeAt, slam, turned} from '../styles/big.js';
import {pair} from '../styles/cartoon.js';
import {screenScene} from '../styles/screen.js';

const L = 90, W = 1740; // The left edge and the width of the text area.
// Text centred from top to bottom in its box, against the left edge or in the middle.
const put = (text, {x = L, y, w = W, h, max, pad = 0, bg = 'none', style = '', middle}, color, own = '') => `<div style="${box(x, y, w, h)};background:${bg};display:flex;align-items:center;${middle ? 'justify-content:center;text-align:center;' : `padding-left:${pad}px;`}${style}">${block(text, {w: w - pad * 2, h: h - 8, max}, color, own)}</div>`;
// Subtitles, low in the middle and clear of YouTube's own controls.
const caption = (s, f, bg) => {
  const t = captionNow(s, f), ink = bg === C.ink ? C.white : C.ink;
  return t ? `<div style="${box(160, 922, 1600, 100)};display:flex;align-items:center;justify-content:center"><div style="background:${ink};padding:4px 30px">${block(t, {w: 1500, h: 88, max: 56}, on(ink))}</div></div>` : '';
};
// was is the colour before the last change, which came since frames ago.
const page = (s, f, bg, inner, [was, since] = [bg, 99]) => `${fill(f, bg, was, since, 1920, 1080)}${inner}${caption(s, f, bg)}`;
const slab = (color, l, t, w, h) => `<div style="${box(l, t, w, h)};background:${color};${shadow}"></div>`;
const shaken = (f, at, inner) => `<div style="position:absolute;inset:0;transform:translateX(${shakeAt(f, at)}px)">${inner}</div>`;

const hookPaper = (s, f) => s.alerts.length > 1 && f >= s.alerts.at(-1).at ? paper(s.alerts.at(-1).tone ?? 'bad') : C.yellow;
const hook = (s, f) => {
  const bg = hookPaper(s, f), ink = on(bg);
  return page(s, f, bg, shaken(f, s.alerts.length > 1 ? s.alerts.at(-1).at : 1e6, `${put(s.line1, {y: 85, h: 140, max: 118}, ink)}${put(s.line2, {y: 225, h: 370, max: 310}, ink)}
    ${s.alerts.map((a, i) => slam(f, a.at, box(L + i * 880, 625, 860, 250), `${slab(C.ink, 0, 0, 860, 250)}${put(a.big, {x: 36, y: 0, w: 450, h: 250, max: 170}, i ? C.white : C.yellow)}
      <div style="${box(510, 0, 330, 250)};display:flex;flex-direction:column;justify-content:center">${block(a.from, {w: 320, h: 70, max: 54}, C.yellow)}${block(a.small, {w: 320, h: 150, max: 62}, C.white)}</div>`)).join('')}`), [C.yellow, s.alerts.length > 1 && f >= s.alerts.at(-1).at ? f - s.alerts.at(-1).at : 99]);
};

const names = {senior: 'Senior', junior: 'Junior', interviewer: 'Interviewer', vendor: 'Dukaandar', mummy: 'Mummy'};
const talk = (s, f) => {
  const st = s.stamp, up = ramp(f, s.answerAt - 4, 9), top = 490 + 610 * (1 - up), [asks, answers] = pair(s);
  const name = (who, y, color) => { const live = talkOf(s, who).some(([a, b]) => f >= a && f < b); return `<div style="position:absolute;left:${L}px;top:${y}px;display:flex;align-items:center;gap:22px">${block(names[who], {w: 600, h: 80, max: 58}, color)}<div style="width:${live ? 26 + 12 * Math.sin(f / 2) : 20}px;height:20px;background:${color}"></div></div>`; };
  return `${fill(f, C.ink, C.ink, 99, 1920, 1080)}${shaken(f, st.at, `${name(asks, 80, C.yellow)}${put(s.question, {y: 155, h: 320, max: 190}, C.white)}
    <div style="${box(-20, top, 1960, 620)};background:${gold};box-shadow:0 -18px 44px rgba(0,0,0,.4)"></div>${name(answers, top + 18, C.ink)}${put(s.answer, {y: top + 90, w: 1080, h: 310, max: 190}, C.ink, f >= st.at ? `text-decoration:line-through;text-decoration-color:${C.red};text-decoration-thickness:14px` : '')}
    ${slam(f, st.at, box(1210, 540, 620, 340), `${slab(C.red, 0, 0, 620, 340)}${put(st.big, {x: 36, y: 10, w: 548, h: 210, max: 190}, C.white)}${put(st.small, {x: 36, y: 220, w: 548, h: 100, max: 66}, C.white)}`)}`)}${caption(s, f, up > .5 ? C.yellow : C.ink)}`;
};

// Who is talking to whom on top, and what they say in the biggest type below.
const flowPaper = (s, f) => paper(last(s.notes, f)?.tone);
const flow = (s, f) => {
  const note = last(s.notes, f), total = last(s.counter ?? [], f), m = last(s.messages, f), bg = paper(note?.tone), ink = on(bg), n = s.nodes.length, gap = 60, w = (W - gap * (n - 1)) / n, cx = (i) => L + i * (w + gap) + w / 2;
  const nodes = s.nodes.map((t, i) => { const live = m && (m.from === i || m.to === i); return put(t, {x: cx(i) - w / 2, y: 260, w, h: 130, max: 90, pad: 24, bg: live ? ink : 'none', middle: true, style: `border:8px solid ${ink};`}, live ? bg : ink); }).join('');
  return page(s, f, bg, `${note ? slam(f, note.at, box(0, 0, 1920, 240), put(note.text, {y: 85, h: 150, max: 120}, ink)) : ''}${nodes}${m ? svg(route(f, m, cx, w, 455, ink, bg), 1920, 1080) : ''}
    ${m ? slam(f, m.at, box(0, 0, 1920, 1080), put(m.text, {y: 530, w: total ? 1080 : W, h: 360, max: 300}, ink, m.lost && f >= m.at + 13 ? 'text-decoration:line-through;text-decoration-thickness:16px' : '')) : ''}
    ${total ? pop(f, total.at, box(1230, 600, 600, 220), put(total.text, {x: 0, y: 0, w: 600, h: 220, max: 130, pad: 36, bg: C.ink, style: shadow}, total.tone ? paper(total.tone) === C.red ? '#ff6a5c' : paper(total.tone) : C.white)) : ''}`, note && s.notes[0] !== note ? turned(s.notes, f) : undefined);
};

const steps = (s, f) => {
  const bg = screenPaper(s, f), ink = on(bg), rh = Math.min(150, 650 / s.items.length), now = s.items.findLastIndex((i) => f >= i.at);
  return page(s, f, bg, `${put(s.title, {y: 85, h: 140, max: 120}, ink)}${s.items.map((it, i) => { const live = i === now, h = rh - 16, y = 245 + i * rh; return slam(f, it.at, box(L, y, W, h), `<div style="${box(0, 0, W, h)};border:8px solid ${ink};${live ? `background:${ink}` : ''}"></div>${put(i + 1, {x: 0, y: 0, w: 130, h, max: 100, middle: true, bg: ink}, bg)}${put(it.text, {x: 165, y: 0, w: W - 200, h, max: 100}, live ? bg : ink)}`); }).join('')}`, turned(s.items.filter((i) => i.tone), f));
};

const compare = (s, f) => {
  const rh = Math.min(170, 555 / s.rows.length), cell = (x, t, tone, y) => { const bg = tone ? paper(tone) : C.white; return put(t, {x, y, w: 600, h: rh - 16, max: 84, pad: 24, middle: true, bg}, on(bg)); };
  return page(s, f, C.ink, `${s.headline ? put(s.headline, {y: 80, h: 125, max: 96}, C.yellow) : ''}${[[610, s.left], [1230, s.right]].map(([x, t]) => put(t, {x, y: 220, w: 600, h: 110, max: 88, pad: 24, middle: true, bg: C.yellow}, C.ink)).join('')}
    ${s.rows.map((r, i) => { const y = 346 + i * rh; return slam(f, r.at, box(0, 0, 1920, 1080), `${put(r.label, {y, w: 490, h: rh - 16, max: 80}, C.white)}${cell(610, r.left, r.leftTone, y)}${cell(1230, r.right, r.rightTone, y)}`); }).join('')}`);
};

const punch = (s, f) => {
  const {size, lines} = fit(s.term.toUpperCase(), {w: W, h: 390, max: 330, lead: LEAD, advance}), n = s.lines.length, rh = Math.min(130, 300 / n);
  return page(s, f, C.ink, `${put(s.lead, {y: 80, h: 90, max: 70}, C.white)}<div style="${box(L, 170, W, 390)};display:flex;flex-direction:column;justify-content:center;font-size:${size}px;line-height:${LEAD};color:${C.yellow};white-space:nowrap">${lines.map((l, i) => slam(f, 8 + i * 7, '', esc(l)) || '<div>&#160;</div>').join('')}</div>
    ${s.lines.map((l, i) => slam(f, (s.linesAt ?? 34) + i * 30, box(0, 0, 1920, 1080), put(l, {y: 585 + i * rh, w: 1100, h: rh, max: 110}, i === n - 1 ? C.green : C.white))).join('')}
    ${slam(f, s.ctaAt, box(1230, 640, 600, 200), put(s.cta, {x: 0, y: 0, w: 600, h: 200, max: 100, pad: 36, bg: C.yellow, style: shadow}, C.ink))}`);
};

const chapter = (s, f) => page(s, f, C.yellow, `${slab(C.ink, -600 + 600 * ramp(f, 0, 10), 0, 600, 1080)}${slam(f, 4, box(0, 0, 600, 1080), put(s.number, {x: 60, y: 200, w: 480, h: 680, max: 560, middle: true}, C.yellow))}${slam(f, 8, box(0, 0, 1920, 1080), put(s.title, {x: 680, y: 160, w: 1150, h: 720, max: 280}, C.ink))}`);

// The last seconds, with empty frames where YouTube's own end screen buttons go.
const end = (s, f) => page(s, f, C.ink, `${put(s.line, {y: 80, h: 160, max: 140}, C.yellow)}<div style="${box(L, 265, 860, 484)};border:8px dashed ${C.white}"></div>${put(s.next ?? 'Agla video', {y: 765, w: 860, h: 120, max: 88}, C.white)}
  <div style="${box(1180, 357, 300, 300)};border:8px dashed ${C.white};border-radius:50%"></div>${put(s.cta ?? 'Subscribe', {x: 1080, y: 690, w: 500, h: 120, max: 88, middle: true}, C.yellow)}`);

const screen = screenScene(screenTheme(1920, 1080), 'left');

export {background, text} from '../styles/big.js';
export const handle = `top:22px;left:${L}px;font-size:34px`;
export const dim = (f, s) => s.type === 'hook' ? on(hookPaper(s, f)) : s.type === 'flow' ? on(flowPaper(s, f)) : ['steps', 'screen'].includes(s.type) ? on(screenPaper(s, f)) : C.white;
export const types = {hook, talk, flow, steps, compare, punch, chapter, end, screen};
