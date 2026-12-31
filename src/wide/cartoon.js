// The cartoon style for wide videos, 1920x1080. One presenter stands on the left, and the picture fills the rest.
import {captionNow, clamp, last, lit, ramp} from '../styles/kit.js';
import {C, O, at, board, burst, coin, key, letter, line, person, phone, propFor, props, wideEdges, words} from '../styles/cartoon-parts.js';
import {bubble, guide, outlined, page as sheet, pair, pop, says, shake, stallStory, stepRow, tone} from '../styles/cartoon.js';
import {place} from '../styles/places.js';
import {screenScene} from '../styles/screen.js';
import {roomWide} from '../styles/light.js';

const NEVER = 1e6;
const page = (inner) => sheet(inner).replace('width="1080" height="1920"', 'width="1920" height="1080"');
const back = (s, f, usual, dim = .3, g = 860) => `${place(s.place ?? usual, f, {g})}<rect width="1920" height="1080" fill="#120a2c" opacity="${dim}"/>${wideEdges}`;
// Subtitles, low in the middle and clear of YouTube's own controls.
export const caption = (s, f, x = 960) => { const t = captionNow(s, f); return t ? words(t, {x, y: 972, w: 1300, h: 130, max: 62, stroke: 18}) : ''; };
// Whoever is speaking stands there, unless the scene names someone.
const presenter = (s, f, o = {}) => {
  const who = s.who ?? last(s.voice ?? [], f)?.who ?? guide(s), talk = says(s, f, who), on = talk ? 1 : 0, R = key(f, [[0, [150, 180]], [10, [200, -80]]]);
  return person(f, {who, x: 270, y: 780, s: 1.12, turn: .5, right: [R[0] + Math.sin(f / 8) * 10 * on, R[1] + Math.sin(f / 6) * 14 * on], bendR: 50, left: [-130, 230], talk, brow: talk ? .3 : 0, ...o});
};

const hook = (s, f) => {
  const hit = s.alerts.length > 1 ? s.alerts.at(-1).at : NEVER, fear = key(f, [[hit, 0], [hit + 8, 1]]), bad = s.alerts.at(-1)?.tone !== 'good', who = s.who ?? 'junior', n = s.alerts.length, w = 560;
  const R = key(f, [[0, [200, -40]], [hit, [200, -40]], [hit + 8, [180, 20]]]);
  return page(`${back(s, f, 'street')}${s.icon ? at(545, 1010, lit(props[s.icon](f)), .8) : ''}${at(shake(f, hit), 0, `${person(f, {who, x: 330, y: 720 - (f > hit && f < hit + 12 ? Math.sin((f - hit) / 12 * Math.PI) * 30 : 0), s: 1.35, right: R, bendR: 60, left: key(f, [[hit, [-150, 240]], [hit + 8, bad ? [-100, -120] : [-170, -60]]]), bendL: key(f, [[hit, 40], [hit + 8, -70]]), turn: .4, talk: says(s, f, who), shock: bad ? fear : 0, brow: fear, hold: s.icon ? '' : phone(f, R[0] + 8, R[1] - 42, 8, f >= hit && bad ? 'bad' : 'paid')})}
    ${s.alerts.map((a, i) => f < a.at ? '' : board(1230 - (n * w + (n - 1) * 40) / 2 + i * (w + 40), 545, w, 330, a.tone === 'good' ? '#14523a' : i ? '#5a1f2b' : '#241a4d', `${words(a.from, {x: w / 2, y: 58, w: w - 60, h: 66, max: 54, color: '#cfc6ee', stroke: 0})}${words(a.big, {x: w / 2, y: 165, w: w - 50, h: 150, max: 130, color: a.tone ? tone(a.tone) : i ? C.red : C.yellow, stroke: 16})}${words(a.small, {x: w / 2, y: 276, w: w - 60, h: 70, max: 58, stroke: 0})}`, pop(f, a.at))).join('')}`)}
    ${words(s.line1, {x: 1230, y: 150, w: 1180, h: 120, max: 104})}${words(s.line2, {x: 1230, y: 345, w: 1220, h: 230, max: 190, color: C.yellow, stroke: 28})}`);
};

const talk = (s, f) => {
  const st = s.stamp, fear = key(f, [[st.at, 0], [st.at + 8, 1]]), [asks, answers] = pair(s);
  return page(at(shake(f, st.at), 0, `${back(s, f, 'room', .12)}
    ${person(f, {who: asks, x: 300, y: 740, s: 1.28, turn: .6, right: key(f, [[0, [200, 20]], [s.answerAt - 6, [200, 20]], [s.answerAt + 6, [130, 210]]]), bendR: 50, left: [-130, 230], talk: says(s, f, asks), brow: key(f, [[st.at, 0], [st.at + 8, .8]]), mood: fear * .6})}
    ${person(f, {who: answers, x: 1620, y: 740, s: 1.28, turn: -.6, left: key(f, [[s.answerAt - 6, [-140, 240]], [s.answerAt + 6, [-200, -20]], [st.at, [-200, -20]], [st.at + 8, [-150, 200]]]), bendL: -50, right: key(f, [[st.at, [150, 240]], [st.at + 10, [100, -120]]]), bendR: key(f, [[st.at, -40], [st.at + 10, 70]]), talk: says(s, f, answers), shock: fear})}
    ${bubble(f, -20, 500, 50, 920, 260, -320, s.question)}${bubble(f, s.answerAt, 700, 410, 640, 170, 210, s.answer)}
    ${f < st.at ? '' : at(960, 770, `<rect x="-410" y="-126" width="820" height="252" rx="24" fill="#d6322c" stroke="${O}" stroke-width="12"/>${words(st.big, {x: 0, y: -34, w: 740, h: 160, max: 140, stroke: 18})}${words(st.small, {x: 0, y: 78, w: 740, h: 76, max: 62, color: C.yellow, stroke: 12})}`, 1 + .5 * (1 - ramp(f, st.at, 7)), -4)}`) + (f >= st.at + 4 && !captionNow(s, f) ? '' : caption(s, f)));
};

// Two to four places in a row send each other money and letters.
const flow = (s, f) => {
  const n = s.nodes.length, xs = [[], [], [800, 1540], [700, 1170, 1640], [700, 1050, 1400, 1750]][n], note = last(s.notes, f), total = last(s.counter ?? [], f);
  const step = s.messages.reduce((a, m, i) => f >= m.at ? i : a, -1), m = s.messages[step], base = 590, t = m ? clamp((f - m.at) / 20) : 0;
  const nodes = s.nodes.map((name, i) => {
    const live = m && (m.from === i || m.to === i), jump = m && m.to === i && !m.lost ? Math.max(0, Math.sin(clamp((f - m.at - (m.from === m.to ? 0 : 17)) / 12) * Math.PI)) : 0, size = pop(f, i * 3 - 12) * .95;
    return `<ellipse cx="${xs[i]}" cy="${base + 4}" rx="150" ry="20" fill="#000" opacity=".35"/><g transform="translate(${xs[i]} ${base}) scale(${(1 + jump * .06) * size} ${(1 - jump * .09) * size})">${lit((props[s.icons?.[i] ?? propFor(name)] ?? props.server)(f))}</g>
      ${board(xs[i] - 160, base + 18, 320, 84, live ? C.yellow : '#fff3da', words(name, {x: 160, y: 42, w: 290, h: 76, max: 58, color: O, stroke: 0}))}`;
  }).join('');
  let packet = '';
  if (m && m.from !== m.to) {
    const a = xs[m.from], b = xs[m.to], e = t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2, reach = m.lost ? .55 : 1, x = a + (b - a) * e * reach, y = 330 - 90 * Math.sin(e * reach * Math.PI) + (m.lost ? ramp(f, m.at + 20, 14) * 230 : 0);
    const cross = (c, w) => line('M-44 -44 L44 44 M44 -44 L-44 44', c, w);
    packet = line(`M${a} 300 Q${(a + b) / 2} 160 ${b} 300`, '#fff', 7).replace('/>', ' stroke-dasharray="4 22" opacity=".6"/>') + (!m.lost && t >= 1 ? burst(b, 310, f, m.at + 20, 18) : m.coin ? coin(x, y, .85, f * .3 * (t < 1)) : letter(x, y, .95, Math.sin(f / 3) * 8)) + (m.lost && t >= 1 ? at(x, y, cross(O, 34) + cross('#ff5a4a', 18), pop(f, m.at + 20)) : '');
  }
  const two = m && total, mx = two ? 900 : 1170;
  return page(`${back(s, f, 'street', .38, base)}${nodes}${packet}${presenter(s, f)}
    ${note ? words(note.text, {x: 1170, y: 100, w: 1380, h: 130, max: 92, color: tone(note.tone), stroke: 20, pop: .7 + .3 * pop(f, note.at)}) : ''}
    ${m ? board(mx - 250, 725, 500, 160, '#fff', words(m.text, {x: 250, y: 80, w: 450, h: 140, max: 88, color: m.tone === 'bad' ? '#c9281e' : m.tone === 'good' ? '#13804f' : O, stroke: 0}), pop(f, m.at)) : ''}
    ${total ? board(m ? 1190 : 920, 725, 500, 160, total.tone ? tone(total.tone) : C.yellow, words(total.text, {x: 250, y: 80, w: 450, h: 140, max: 78, color: O, stroke: 0}), pop(f, total.at)) : ''}${caption(s, f, 1170)}`);
};

const steps = (s, f) => {
  const rh = Math.min(140, 690 / s.items.length), now = s.items.findLastIndex((i) => f >= i.at);
  return page(`${back(s, f, 'office', .45)}${words(s.title, {x: 1190, y: 100, w: 1300, h: 130, max: 100, color: C.yellow, stroke: 22})}
    ${s.items.map((it, i) => f < it.at ? '' : stepRow(it, i, i === now, 590, 190 + i * rh, 1200, rh - 18, pop(f, it.at))).join('')}${presenter(s, f)}${caption(s, f, 1170)}`);
};

const compare = (s, f) => {
  const rh = Math.min(170, 620 / s.rows.length), cell = (x, t, c, y) => board(x, y, 440, rh - 18, c ? tone(c) : '#fff', words(t, {x: 220, y: (rh - 18) / 2, w: 400, h: rh - 34, max: 68, color: O, stroke: 0}));
  return page(`${back(s, f, 'office', .5)}${s.headline ? words(s.headline, {x: 960, y: 86, w: 1500, h: 110, max: 84, color: C.yellow}) : ''}
    ${[[840, s.left], [1320, s.right]].map(([x, t]) => board(x, 160, 440, 110, '#241a4d', words(t, {x: 220, y: 55, w: 400, h: 96, max: 78, color: C.yellow, stroke: 0}))).join('')}
    ${s.rows.map((r, i) => { const y = 290 + i * rh; return f < r.at ? '' : `<g opacity="${ramp(f, r.at, 6)}">${words(r.label, {x: 480, y: y + (rh - 18) / 2, w: 640, h: rh - 34, max: 72})}${cell(840, r.left, r.leftTone, y)}${cell(1320, r.right, r.rightTone, y)}</g>`; }).join('')}${caption(s, f)}`);
};

// One thing, opened up: a big prop on the left and what is inside it on the right.
const inside = (s, f) => {
  const n = s.items.length, rh = Math.min(150, 660 / n), top = 190 + (660 - n * rh) / 2, now = s.items.findLastIndex((i) => f >= i.at), mark = {good: 'M-20 2 L-5 18 L22 -16', bad: 'M-17 -17 L17 17 M17 -17 L-17 17'};
  return page(`${back(s, f, 'office', .45, 800)}${words(s.title, {x: 1190, y: 100, w: 1300, h: 130, max: 100, color: C.yellow, stroke: 22})}
    ${s.items.map((it, i) => f < it.at ? '' : line(`M850 560 C930 560 900 ${top + (i + .5) * rh - 9} 985 ${top + (i + .5) * rh - 9}`, i === now ? C.yellow : '#fff', 7).replace('/>', ' stroke-dasharray="4 20"/>')).join('')}
    <ellipse cx="735" cy="806" rx="210" ry="26" fill="#000" opacity=".35"/>${at(735, 800, lit((props[s.icon] ?? props.box)(f)), 1.45 * pop(f, -8) + (f >= (s.items[now]?.at ?? 1e6) ? .05 * Math.sin(clamp((f - s.items[now].at) / 12) * Math.PI) : 0))}
    ${s.items.map((it, i) => { const h = rh - 18, sign = mark[it.tone]; return f < it.at ? '' : board(990, top + i * rh, 860, h, it.tone ? tone(it.tone) : i === now ? C.yellow : '#fff3da', `${sign ? at(74, h / 2, `<circle r="38" fill="${O}"/>${line(sign, '#fff', 11)}`) : ''}${words(it.text, {x: sign ? 482 : 430, y: h / 2, w: sign ? 700 : 790, h: h - 16, max: 76, color: O, stroke: 0})}`, pop(f, it.at)); }).join('')}${presenter(s, f)}${caption(s, f, 1170)}`);
};

// A whole day as one strip, cut into slots, with pins on the hours that matter.
const hourName = (h) => `${h % 12 || 12} ${h % 24 < 12 ? 'AM' : 'PM'}`;
const timeline = (s, f) => {
  const X = (h) => 560 + h * 54, lit = last(s.lit ?? [], f), title = last(s.notes ?? [], f)?.text ?? s.title;
  return page(`${back(s, f, 'office', .5)}${words(title, {x: 1200, y: 100, w: 1300, h: 130, max: 96, color: C.yellow, stroke: 22})}
    ${s.slots.map(([a, b], i) => { const on = lit && lit.hour >= a && lit.hour < b, from = (s.slotsAt ?? 0) + i * 4; return f < from ? '' : `${board(X(a) + 4, 470, (b - a) * 54 - 8, 140, on ? C.yellow : i % 2 ? '#cfe6f2' : '#fff3da', words(i + 1, {x: (b - a) * 27 - 4, y: 70, w: (b - a) * 54 - 30, h: 100, max: 74, color: O, stroke: 0}), pop(f, from) * (on ? 1 + .06 * Math.sin(f / 5) : 1))}${words(hourName(a), {x: X(a), y: 650, w: 104, h: 50, max: 38, stroke: 10})}`; }).join('')}
    ${(s.pins ?? []).map((m) => { const x = X(m.hour), bx = Math.min(1880 - 500, Math.max(540, x - 250)), k = tone(m.tone); return f < m.at ? '' : `${line(m.below ? `M${x} ${m.hour % 1 ? 612 : 680} V740` : `M${x} 468 V330`, O, 20)}${line(m.below ? `M${x} ${m.hour % 1 ? 612 : 680} V740` : `M${x} 468 V330`, k, 9)}${board(bx, m.below ? 730 : 210, 500, 126, k, words(m.text, {x: 250, y: 63, w: 460, h: 112, max: 72, color: O, stroke: 0}), pop(f, m.at))}`; }).join('')}
    ${presenter(s, f)}${caption(s, f, 1170)}`);
};

// Two banks owe each other money. The debts cancel out and only the difference moves. The sums are worked out here, so they can't be wrong.
const netting = (s, f) => {
  const xs = [740, 1640], base = 560, owe = [0, 1].map((k) => s.items.filter((i) => i.from === k && f >= i.at).reduce((a, i) => a + i.amount, 0)), all = [0, 1].map((k) => s.items.filter((i) => i.from === k).reduce((a, i) => a + i.amount, 0));
  const net = Math.abs(all[0] - all[1]), payer = all[0] >= all[1] ? 0 : 1, go = s.moveAt, t = clamp((f - go - 14) / 40), e = t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2, a = xs[payer], b = xs[1 - payer], landed = f >= go + 54, note = last(s.notes ?? [], f)?.text ?? s.title;
  const banks = xs.map((x, k) => `<ellipse cx="${x}" cy="${base + 4}" rx="150" ry="20" fill="#000" opacity=".35"/>${at(x, base, lit(props.bank(f)), pop(f, k * 4 - 12) * (landed && k !== payer ? 1 + .06 * Math.sin(clamp((f - go - 54) / 12) * Math.PI) : 1))}${board(x - 180, base + 18, 360, 84, '#fff3da', words(k ? s.right : s.left, {x: 180, y: 42, w: 330, h: 76, max: 58, color: O, stroke: 0}))}
      ${owe[k] && f < go ? board(x - 180, base + 124, 360, 100, C.red, words(`Dene hain ₹${owe[k]}`, {x: 180, y: 50, w: 320, h: 84, max: 62, color: O, stroke: 0}), pop(f, s.items.find((i) => i.from === k).at)) : ''}`).join('');
  const rows = f >= go ? '' : s.items.map((it, i) => { const d = it.from ? -1 : 1, y = 250 + i * 104; return f < it.at ? '' : at(1190, y, `${line(`M${-250 * d} 0 H${236 * d} m${-30 * d} -26 l${30 * d} 26 l${-30 * d} 26`, O, 24)}${line(`M${-250 * d} 0 H${236 * d} m${-30 * d} -26 l${30 * d} 26 l${-30 * d} 26`, it.from ? '#8fd8ff' : C.yellow, 11)}<rect x="-90" y="-42" width="180" height="84" rx="20" fill="#fff" stroke="${O}" stroke-width="8"/>${words(`₹${it.amount}`, {x: 0, y: 0, w: 160, h: 76, max: 62, color: O, stroke: 0})}`, pop(f, it.at)); }).join('');
  const hub = f < go ? '' : `${at(1190, base, lit(props.office(f)), pop(f, go) * .95)}${board(1190 - 160, base + 18, 320, 84, C.yellow, words(s.hub ?? 'RBI', {x: 160, y: 42, w: 290, h: 76, max: 62, color: O, stroke: 0}))}${line(`M${a} 262 Q1190 170 ${b} 262`, '#fff', 7).replace('/>', ' stroke-dasharray="4 22" opacity=".6"/>')}${landed ? burst(b, 275, f, go + 54, 18) : f < go + 14 ? '' : coin(a + (b - a) * e, 262 - 46 * Math.sin(e * Math.PI), .9, f * .3)}`;
  const sum = f < s.netAt ? '' : board(1190 - 260, 740, 520, 140, landed ? C.green : C.yellow, words(landed ? `Bas ₹${net} chale` : `₹${Math.max(...all)} - ₹${Math.min(...all)} = ₹${net}`, {x: 260, y: 70, w: 480, h: 124, max: 96, color: O, stroke: 0}), pop(f, landed ? go + 54 : s.netAt));
  return page(`${back(s, f, 'office', .5, base)}${banks}${rows}${hub}${sum}${presenter(s, f)}${words(note, {x: 1190, y: 84, w: 1340, h: 120, max: 84, color: C.white, stroke: 20})}${caption(s, f, 1170)}`);
};

const punch = (s, f) => page(`${back(s, f, 'street')}${line('M760 420 V900 M1660 420 V900', O, 40)}${line('M760 420 V900 M1660 420 V900', '#8a5230', 22)}
  ${board(580, 60, 1260, 440, '#1f5c50', `<rect x="22" y="22" width="1216" height="396" rx="16" fill="none" stroke="#2f8f6b" stroke-width="8"/>${words(s.lead, {x: 630, y: 82, w: 1100, h: 80, max: 66, color: '#cfeee0', stroke: 0})}${f < 8 ? '' : words(s.term, {x: 630, y: 262, w: 1130, h: 270, max: 210, color: C.yellow, stroke: 20, pop: .6 + .4 * pop(f, 8, 12)})}`)}
  ${presenter(s, f)}
  ${s.lines.map((l, i) => { const from = (s.linesAt ?? 34) + i * 30, rh = Math.min(110, 230 / s.lines.length); return f < from ? '' : words(l, {x: 1210, y: 585 + i * rh, w: 1160, h: rh - 6, max: 92, color: i === s.lines.length - 1 ? C.yellow : C.white, stroke: 18, pop: .7 + .3 * pop(f, from)}); }).join('')}
  ${f < s.ctaAt ? '' : board(860, 775, 700, 130, C.yellow, words(s.cta, {x: 350, y: 65, w: 640, h: 116, max: 80, color: O, stroke: 0}), pop(f, s.ctaAt))}${caption(s, f, 1170)}`);

// The stall story, seen through a wide window onto the same street.
const skit = (s, f) => {
  const {cam, world} = stallStory(s, f), up = cam[1] < 700, zoom = .92 * cam[2], cy = up ? cam[1] : cam[1] + 75 - (cam[2] - 1) * 200;
  return page(`<g transform="translate(960 ${up ? 590 : 540}) scale(${zoom * (up ? .95 : 1)}) translate(${-cam[0] - 60 * !up} ${-cy})">${world(place(s.place ?? 'street', f, {x: -900, w: 3000, top: -1900, h: 2500 + 1900, g: 1560}))}</g>${wideEdges}${caption(s, f)}`);
};

const chapter = (s, f) => {
  const who = s.who ?? 'junior', slide = (1 - ramp(f, 2, 14)) * 1300;
  return page(`${back(s, f, 'day', .15)}${at(-slide, 0, `<path d="M-60 330 H1330 L1250 750 H-60Z" fill="${C.yellow}" stroke="${O}" stroke-width="14"/><path d="M-60 330 H330 L250 750 H-60Z" fill="#241a4d" stroke="${O}" stroke-width="14"/>${words(s.number, {x: 140, y: 540, w: 240, h: 330, max: 260, color: C.yellow, stroke: 0})}${words(s.title, {x: 780, y: 540, w: 850, h: 340, max: 150, color: O, stroke: 0})}`)}
    ${person(f, {who, x: 1570, y: 730, s: 1.35, turn: -.5, left: key(f, [[8, [-140, 230]], [18, [-210, -40]]]), bendL: -50, right: [140, 230], talk: says(s, f, who)})}`);
};

// The last seconds, with empty frames where YouTube's own end screen buttons go.
const end = (s, f) => page(`${back(s, f, 'street', .35)}${words(s.line, {x: 1190, y: 130, w: 1300, h: 170, max: 120, color: C.yellow, stroke: 22})}
  ${board(620, 270, 860, 484, '#241a4d', '<rect x="16" y="16" width="828" height="452" rx="18" fill="none" stroke="#6f5fb5" stroke-width="6" stroke-dasharray="26 20"/>')}
  ${words(s.next ?? 'Agla video', {x: 1050, y: 820, w: 820, h: 90, max: 72})}<circle cx="1690" cy="510" r="150" fill="#241a4d" stroke="${O}" stroke-width="10"/><circle cx="1690" cy="510" r="130" fill="none" stroke="#6f5fb5" stroke-width="6" stroke-dasharray="26 20"/>
  ${words(s.cta ?? 'Subscribe', {x: 1690, y: 735, w: 380, h: 110, max: 64})}${presenter(s, f)}${caption(s, f, 1170)}`);

const screen = screenScene((s, f) => ({back: s.place ? back(s, f, s.place, .3) : roomWide(f), rim: '#9fd0ff', step: {ink: C.white, fill: C.yellow, on: O}, caption: {...outlined, ink: C.white, max: 112}}), 'left');

export {background, text} from '../styles/cartoon.js';
export const dim = () => C.white;
export const handle = `top:26px;left:44px;font-size:38px;-webkit-text-stroke:10px ${O};paint-order:stroke fill;stroke-linejoin:round`;
export const types = {hook, talk, flow, steps, compare, inside, timeline, netting, punch, skit, chapter, end, screen};
