// Cartoon: people who talk and react, in drawn places. The skit scene is a short acted story and only exists here.
import {antonAdvance, captionNow, clamp, last, lit, live, mouthOf, ramp, svg} from './kit.js';
import {place} from './places.js';
import {C, O, back, board, burst, cabin, call, codePhone, coin, cricket, defs, edges, key, letter, line, matchPhone, person, phone, phoneBack, places, propFor, props, skyBank, stadium, stall, at, words} from './cartoon-parts.js';
import {screenScene} from './screen.js';
import {room} from './light.js';

const upright = {w: 1080, h: 1920};
// The place the script asks for, or the one this scene always had.
const where = (s, f, usual, g, o = {}) => s.place ? place(s.place, f, {...upright, g, ...o}) : usual;

export const tone = (t) => ({bad: C.red, good: C.green, warn: C.yellow})[t] ?? C.white;
export const says = (s, f, who) => mouthOf(s, f, who);
export const pop = (f, from, len = 9) => back((f - from) / len);
export const shake = (f, from) => f >= from && f < from + 10 ? Math.sin(f * 2.6) * 10 : 0;
export const page = (inner) => svg(defs + inner);
const NEVER = 1e6;

// Who asks and who answers in a talk: the first two people heard, unless there is only one.
export const pair = (s) => { const said = [...new Set((s.voice ?? []).map((v) => v.who))], a = said[0] ?? 'interviewer'; return said.length > 1 ? [a, said[1]] : ['interviewer', a === 'interviewer' ? 'junior' : a]; };
export const guide = (s) => s.voice?.[0]?.who ?? 'senior';
export const outlined = {advance: antonAdvance, lead: 1.24, caps: true, box: C.yellow, boxInk: O, outline: `stroke="${O}" stroke-width="22" stroke-linejoin="round" paint-order="stroke"`};
// A line's caption. One with a *key word* appears word by word. The first line of a scene stands still, so the first frame can be read.
const title = (s, f, now, o) => now.show.includes('*') ? live(now, f, {...o, ...outlined, ink: tone(now.tone), per: 40, still: now === s.voice[0]}) : words(now.show, {...o, color: tone(now.tone), stroke: 22, pop: now === s.voice[0] ? 1 : .7 + .3 * pop(f, now.at)});
const spoken = (s, f, y) => {
  const now = last(s.voice, f) ?? s.voice[0];
  return now.show ? title(s, f, now, {x: 540, y, w: 940, h: 260, max: 112}) : '';
};

// The caption on a white strip, for scenes where the top belongs to one huge word.
const strip = (now, f, still) => live(now, f, {x: 540, y: 702, w: 920, h: 142, max: 74, advance: antonAdvance, lead: 1.1, caps: true, ink: O, box: C.yellow, boxInk: O, per: 60, still});

// Someone logs in on a plane while their phone is in airplane mode.
const plane = (s, f) => {
  const show = s.codeAt, ok = s.loginAt, fear = key(f, [[ok, 0], [ok + 8, 1], [ok + 40, 1], [ok + 52, 0]]), big = key(f, [[ok, 1], [ok + 14, 0]]), zoom = key(f, [[0, 1], [ok, 1.04], [ok + 14, 1]]), sway = Math.sin(f / 16) * 5;
  const R = key(f, [[0, [165, 60]], [ok, [165, 60]], [ok + 10, [190, -90]], [ok + 44, [190, -90]], [ok + 58, [165, 60]]]), hop = f > ok && f < ok + 12 ? Math.sin((f - ok) / 12 * Math.PI) * 34 : 0;
  return page(`<g transform="translate(540 960) scale(${zoom}) translate(-540 ${sway - 960})">${cabin.behind(f)}
    ${person(f, {who: 'senior', x: 790, y: 1200, turn: key(f, [[0, -.2], [ok, -.2], [ok + 14, -.8]]), left: [-130, 230], right: [120, 230], talk: false, down: key(f, [[0, .8], [ok, .8], [ok + 10, 0]]), brow: fear * .7})}
    ${person(f, {who: 'junior', x: 290, y: 1200 - hop, turn: key(f, [[0, .7], [ok, .7], [ok + 14, .2], [ok + 44, .2], [ok + 58, .8]]), left: key(f, [[0, [-60, 230]], [ok, [-60, 230]], [ok + 10, [-130, -110]], [ok + 44, [-130, -110]], [ok + 58, [-60, 230]]]), bendL: key(f, [[ok, 40], [ok + 10, -60], [ok + 44, -60], [ok + 58, 40]]), right: R, bendR: 50, talk: says(s, f, 'junior'), brow: fear + .2, mood: 0, down: key(f, [[0, .4], [ok, .4], [ok + 10, 0]]), hold: phone(f, R[0] + 8, R[1] - 42, 8, 'paid')})}
    ${cabin.front(f, f >= ok)}</g>${edges}
    ${f < show || big < .02 ? '' : at(690, 960, codePhone(f, s.code, s.app ?? 'Authenticator'), .95 * big * pop(f, show, 11), 3)}
    ${f < ok ? '' : board(446, 1290, 400, 140, '#22b573', words('Login OK', {x: 200, y: 70, w: 350, h: 120, max: 92, stroke: 14}), pop(f, ok))}${burst(620, 1300, f, ok)}${spoken(s, f, 430)}`);
};

// Mummy calls a phone that is switched off, and hears the announcement. On the other side, its owner wonders who told the network.
const phoneCall = (s, f) => {
  const ask = s.askAt, puzzled = key(f, [[ask - 4, 0], [ask + 8, 1]]), R = key(f, [[ask - 8, [-60, 170]], [ask + 6, [-84, 150]]]), hop = f > ask && f < ask + 12 ? Math.sin((f - ask) / 12 * Math.PI) * 26 : 0, wave = f % 24;
  return page(`${call.left()}${call.right(f)}
    ${person(f, {who: 'mummy', x: 255, y: 1220, s: .96, turn: key(f, [[ask, .35], [ask + 14, .8]]), left: [-120, 240], right: [150, -96], bendR: 74, talk: false, brow: .9, mood: .8, down: key(f, [[0, 0], [40, .5], [ask, 0]]), hold: phoneBack(146, -140, 10)})}
    ${person(f, {who: 'junior', x: 800, y: 1220 - hop, s: .96, turn: key(f, [[0, -.3], [ask, -.3], [ask + 12, -.7]]), left: key(f, [[ask + 10, [-140, 240]], [ask + 22, [-170, 40]]]), right: R, bendR: -70, talk: says(s, f, 'junior'), brow: puzzled, shock: puzzled * .45, mood: puzzled * .4, down: key(f, [[0, .9], [ask - 4, .9], [ask + 10, 0]]), hold: at(R[0] - 4, R[1] - 60, phone(f, 0, 0, -6, 'dead'), 1.25)})}
    ${call.front()}${edges}
    ${[0, 1].map((i) => line(`M${420 + i * 26} ${1010 - i * 22} q30 ${34 + i * 22} 0 ${68 + i * 44}`, C.yellow, wave > i * 8 ? 10 : 0)).join('')}
    ${bubble(f, -20, 60, 640, 560, 190, 90, s.message)}
    ${f < ask + 16 ? '' : at(706, 790, words('?', {x: 0, y: 0, w: 200, h: 220, max: 190, color: C.yellow, stroke: 24}), pop(f, ask + 16, 11), Math.sin(f / 9) * 8)}${spoken(s, f, 430)}`);
};

// A neighbour celebrates what the TV shows, in huge letters, while the phone in front is still behind. Each reacts to their own screen.
const FEEL = {
  joy: {shock: 0, brow: 1.1, mood: -.4, down: 0, turn: 0, tilt: 0, open: .85, sink: 0},
  calm: {shock: 0, brow: 0, mood: 0, down: .5, turn: .1, tilt: 0, open: 0, sink: 0},
  confused: {shock: .75, brow: 1.2, mood: .5, down: 0, turn: -.8, tilt: -9, open: 0, sink: 0},
  sad: {shock: 0, brow: .5, mood: 1.5, down: .85, turn: .1, tilt: 8, open: 0, sink: 34},
  smug: {shock: 0, brow: .75, mood: -.7, down: .62, turn: .9, tilt: 7, open: 0, sink: 0},
};
const match = (s, f) => {
  const on = (list) => { const x = last(list, f) ?? list[0]; return {...x, n: f - x.at}; }, tv = on(s.tv), ph = on(s.phone), order = ['run', 'six', 'out'], late = order.indexOf(tv.show) > order.indexOf(ph.show), six = tv.show === 'six';
  // How someone feels now, eased in from how they felt before.
  const feel = (who, own) => {
    const list = (s.faces ?? []).filter((x) => x.who === who), i = list.findLastIndex((x) => f >= x.at);
    if (i < 0) return {...FEEL[own], name: own, n: f + 9};
    const n = f - list[i].at, t = clamp(n / 7), was = FEEL[list[i - 1]?.mood ?? (list[i].at <= 0 ? list[i].mood : own)], now = FEEL[list[i].mood];
    return {...Object.fromEntries(Object.keys(now).map((k) => [k, was[k] + (now[k] - was[k]) * back(t)])), name: list[i].mood, n};
  };
  const him = feel('neighbour', six ? 'joy' : tv.show === 'out' ? 'sad' : 'calm'), kid = feel('junior', ph.show === 'six' ? 'joy' : late ? 'confused' : 'calm');
  const jump = (n, h) => Math.abs(Math.sin(n / 11 * Math.PI)) * h * (n < 55 ? 1 : .3), up = him.name === 'joy' ? jump(him.n, 120) : 0, hop = kid.name === 'joy' ? jump(kid.n, 70) : 0, wave = Math.sin(f / 2.4) * 26, act = ({brow, mood, shock, turn, tilt, down}) => ({brow, mood, shock: Math.max(0, shock), turn, tilt, down: clamp(down)});
  const said = says(s, f, 'neighbour'), talks = said && him.name === 'joy' ? [Math.max(said[0], .85), said[1]] : said, flick = talks ? Math.sin(f / 4) * 24 : 0, H = {joy: [[-190, -150 + wave], [190, -150 - wave], 40], smug: [[-128, 190], [214, 10 + flick], -60], sad: [[-110, -110], [110, -110], -70], confused: [[-150, 220], [150, 220], 40], calm: [[-150, 220], [150, 220], 40]}[him.name];
  const now = last(s.voice, f) ?? s.voice[0], y = 1190 + kid.sink - hop, py = 1290 + kid.sink * 1.3 - hop * .7, jolt = six && tv.n < 26 ? (1 - tv.n / 26) * 13 : 0, open = (x) => x.name === 'joy' && x.n < 34 ? [x.open, .7] : false;
  const word = at(540, 432, `${words({run: 'Agli ball...', six: 'SIX!', out: 'OUT!'}[tv.show], {x: 0, y: 0, w: 860, h: 360, max: tv.show === 'run' ? 130 : 290, color: tv.show === 'out' ? '#ff5a4a' : '#fff', stroke: tv.show === 'run' ? 26 : 44})}${at(-320, -118, `<rect x="-88" y="-38" width="176" height="76" rx="16" fill="${C.yellow}" stroke="${O}" stroke-width="8"/>${words('TV PE', {x: 0, y: 0, w: 150, h: 66, max: 56, color: O, stroke: 0})}`, 1, -3)}`, .5 + .5 * back((tv.n + 7) / 9) + Math.sin(f / 7) * .012 + (six && tv.n < 40 ? Math.abs(Math.sin(tv.n / 5)) * .05 : 0), -4);
  const paper = !six || tv.n > 75 ? '' : Array.from({length: 26}, (_, i) => { const x = (i * 211) % 1080, q = tv.n + 14 + (i % 5) * 4; return `<rect x="-9" y="-15" width="18" height="30" fill="${['#ffd35c', '#fff', '#ff8a1f', '#5fb0ff'][i % 4]}" opacity="${clamp((75 - tv.n) / 15)}" transform="translate(${x + Math.sin(q / 6 + i) * 24} ${-120 + ((i * 97) % 500) + q * (9 + i % 4)}) rotate(${q * (6 + i % 7)})"/>`; }).join('');
  const puzzle = kid.name === 'confused' && kid.n > 5 ? [[-150, -330, -16], [150, -350, 14]].map(([dx, dy, r], i) => at(775 + dx * .8, y + dy * .8, words('?', {x: 0, y: 0, w: 120, h: 150, max: 120, color: C.yellow, stroke: 20}), pop(f, f - kid.n + 5 + i * 5), r + Math.sin(f / 6 + i) * 9)).join('') : '';
  return page(`<g transform="translate(${Math.sin(f * 2.3) * jolt - 540 * jolt / 380} ${Math.cos(f * 2.9) * jolt - 960 * jolt / 380}) scale(${1 + jolt / 380})">${stadium(f, six)}${six ? burst(540, 520, f, tv.at, 34) : ''}${paper}${word}
    <ellipse cx="285" cy="1853" rx="${190 - up * .6}" ry="28" fill="#06301c" opacity=".4"/>${person(f, {who: 'neighbour', x: 285, y: 1170 - up, s: 1.12, legs: true, left: H[0], right: H[1], bendL: H[2], bendR: him.name === 'smug' ? 50 : -H[2], talk: talks || open(him), ...act(him)}).replace(/<ellipse cx="0" cy="610"[^>]*>/, '')}
    ${person(f, {who: 'junior', x: 775, y, s: .8, left: [-170, 120], right: [150, 120], bendL: 30, bendR: -30, talk: says(s, f, 'junior') || open(kid), ...act(kid)})}${puzzle}
    ${matchPhone(700, py, cricket(f, ph.show, ph.n, 'phoneLive'), s.netAt !== undefined && f >= s.netAt ? pop(f, s.netAt) : 0)}${[[462, 40], [930, -6]].map(([x, d]) => `<ellipse cx="${x}" cy="${py + d}" rx="24" ry="34" fill="#c98148" stroke="${O}" stroke-width="7"/>`).join('')}</g>
    ${edges}${now.show ? `<rect x="50" y="616" width="980" height="172" rx="26" fill="#fff" stroke="${O}" stroke-width="10"/>${strip(now, f, now === s.voice[0])}` : ''}`);
};

// A customer pays, the shopkeeper's phone is off, and the money lands in a bank in the sky.
export const stallStory = (s, f) => {
  const paid = s.paidAt, off = s.phoneOffAt ?? NEVER, shock = s.shockAt ?? NEVER, up = s.bankAt ?? NEVER, land = up + 48;
  const first = s.voice.find((v) => v.who !== 'senior')?.at ?? 0;
  const cam = key(f, [[0, [540, 960, 1]], [off - 6, [540, 960, 1.05]], [off + 6, [690, 900, 1.32]], [shock + 14, [690, 900, 1.32]], [shock + 26, [520, 960, 1.05]], [up, [540, 960, 1]], [up + 42, [540, -590, 1]], [up + 130, [540, -590, 1.05]]]);
  const fear = key(f, [[shock, 0], [shock + 10, 1]]), dead = key(f, [[off - 10, 0], [off + 4, 1]]);
  const R = key(f, [[0, [180, 20]], [10, [215, -60]], [paid + 8, [215, -60]], [first, [190, -150]], [off - 10, [190, -150]], [off + 4, [150, 40]], [shock + 24, [150, 40]], [shock + 36, [215, -30]]]);
  const L = key(f, [[shock, [-150, 250]], [shock + 12, [-96, -120]], [shock + 28, [-96, -120]], [shock + 40, [-190, -10]]]);
  const V = key(f, [[off - 10, [-120, 220]], [off + 4, [-185, 10]], [shock + 22, [-185, 10]], [shock + 32, [-185, 30]]]), nod = dead * Math.sin(f * 1.1) * (says(s, f, 'vendor') ? 6 : 0);
  const hop = f > shock && f < shock + 12 ? Math.sin((f - shock) / 12 * Math.PI) * 34 : 0;
  const customer = person(f, {who: 'junior', x: 270, y: 1130 - hop, legs: true, left: L, right: R, bendL: key(f, [[shock, 40], [shock + 12, -70], [shock + 28, -70], [shock + 40, 40]]), bendR: 60, turn: key(f, [[0, .7], [shock + 10, .7], [shock + 20, .25], [shock + 40, .9]]), tilt: 2, talk: says(s, f, 'junior'), shock: fear, brow: fear + .2, hold: phone(f, R[0] + 8, R[1] - 42, 8, f >= paid ? 'paid' : 'scan')});
  const keeper = person(f, {who: 'vendor', x: 770, y: 960, left: V, right: key(f, [[off - 6, [110, 150]], [off + 6, [150, -10]], [shock + 14, [150, -10]], [shock + 28, [120, 160]]]), bendL: 50, bendR: -50, turn: key(f, [[0, -.5], [off, -.1], [off + 26, -.8]]), tilt: key(f, [[off - 10, 4], [off + 6, -4]]), talk: says(s, f, 'vendor'), brow: dead, mood: dead * .7, down: key(f, [[0, .9], [first - 4, .9], [first + 4, 0], [off - 10, 0], [off, .6], [off + 14, 0]])});
  let money = '';
  if (f >= paid + 2 && f < paid + 36) { const t = (f - paid - 2) / 34; money = coin(500 + 60 * t, 960 - 1100 * t ** 1.5, back(t * 3), f * .35); }
  if (f >= land - 40 && f < land) { const t = (f - land + 40) / 40; money = coin(540 + 250 * (1 - t) * Math.sin(t * 5), -200 - 1250 * Math.sin(t * Math.PI * .76) + t ** 3 * 130, 1.15, f * .35); }
  const plus = f < land ? '' : at(540, -1030, `<rect x="-190" y="-86" width="380" height="160" rx="30" fill="#22b573" stroke="${O}" stroke-width="10"/>${words(`+ ${s.amount}`, {x: 0, y: -6, w: 330, h: 140, max: 112, stroke: 0})}`, pop(f, land, 10));
  const now = last(s.voice, f) ?? s.voice[0];
  const world = (back) => `${back}${f > up ? skyBank(f, s.bank ?? 'BANK', land) : ''}${f < up + 40 ? stall.behind() + keeper + (dead > .5 ? at(770 + V[0] + nod, 960 + V[1] - 108, phone(f, 0, 0, -8 + nod, 'dead')) : '') + stall.front(f, s.sign ?? 'CHAI') + customer : ''}${money}${burst(540, -930, f, land)}${plus}`;
  return {cam, world, now, up};
};
const shopStall = (s, f) => {
  const {cam, world, now, up} = stallStory(s, f), above = now.at > up;
  const caption = !now.show || (f > up && !above) ? '' : title(s, f, now, {x: 540, y: above ? 1330 : 345, w: above ? 760 : 940, h: 260, max: 112});
  return page(`<g transform="translate(540 960) scale(${cam[2]}) translate(${-cam[0]} ${-cam[1]})">${world(where(s, f, places.street(f), 1560, {x: -300, w: 1700, top: -1700, h: 2300}))}</g>${edges}${caption}`);
};

const skit = (s, f) => ({plane, call: phoneCall, match})[s.set]?.(s, f) ?? shopStall(s, f);

const hook = (s, f) => {
  const hero = s.who ?? 'junior', hit = s.alerts.length > 1 ? s.alerts.at(-1).at : NEVER, fear = key(f, [[hit, 0], [hit + 8, 1]]);
  return page(`${where(s, f, places.street(f), 1560)}<rect width="1080" height="1920" fill="#120a2c" opacity=".35"/>${s.icon ? at(800, 1565, lit(props[s.icon](f)), 1.45) : ''}
  ${at(shake(f, hit), 0, `${person(f, {who: hero, x: 400, y: 1290 - (f > hit && f < hit + 12 ? Math.sin((f - hit) / 12 * Math.PI) * 30 : 0), s: 1.1, legs: true, right: key(f, [[0, [200, -40]], [hit, [200, -40]], [hit + 8, [180, 20]]]), left: key(f, [[hit, [-150, 240]], [hit + 8, [-100, -120]]]), bendL: key(f, [[hit, 40], [hit + 8, -70]]), bendR: 60, turn: .3, talk: says(s, f, hero), shock: fear, hold: s.icon ? '' : phone(f, key(f, [[0, 208], [hit, 208], [hit + 8, 188]]), key(f, [[0, -82], [hit, -82], [hit + 8, -22]]), 8, f >= hit && s.alerts.at(-1).tone !== 'good' ? 'bad' : 'paid')})}
  ${s.alerts.map((a, i) => f < a.at ? '' : board(90, 520 + i * 196, 900, 178, a.tone === 'good' ? '#14523a' : i ? '#5a1f2b' : '#241a4d', `${words(a.big, {x: 235, y: 89, w: 390, h: 150, max: 124, color: a.tone ? tone(a.tone) : i ? C.red : C.yellow, stroke: 14})}${words(a.from, {x: 665, y: 52, w: 420, h: 60, max: 46, color: '#cfc6ee', stroke: 0})}${words(a.small, {x: 665, y: 116, w: 420, h: 70, max: 56, stroke: 0})}`, pop(f, a.at))).join('')}`)}
  ${words(s.line1, {x: 540, y: 275, w: 940, h: 100, max: 86})}${words(s.line2, {x: 540, y: 405, w: 960, h: 170, max: 136, color: C.yellow, stroke: 24})}`);
};

export const bubble = (f, from, x, y, w, h, tail, text) => f < from ? '' : at(x + w / 2, y + h / 2, `<path d="M${-w / 2 + 34} ${-h / 2} H${w / 2 - 34} q34 0 34 34 V${h / 2 - 34} q0 34 -34 34 H${tail + 34} L${tail + 18} ${h / 2 + 62} L${tail - 34} ${h / 2} H${-w / 2 + 34} q-34 0 -34 -34 V${-h / 2 + 34} q0 -34 34 -34Z" fill="#fff" stroke="${O}" stroke-width="10" stroke-linejoin="round"/>${words(text, {x: 0, y: 0, w: w - 60, h: h - 36, max: 92, color: O, stroke: 0})}`, pop(f, from));

const talk = (s, f) => {
  const [asks, answers] = pair(s), st = s.stamp, fear = key(f, [[st.at, 0], [st.at + 8, 1]]);
  return page(at(shake(f, st.at), 0, `${where(s, f, places.room(f), 1500)}${edges}
  ${person(f, {who: asks, x: 780, y: 1160, s: 1.12, turn: -.6, left: key(f, [[0, [-190, 60]], [s.answerAt - 6, [-190, 60]], [s.answerAt + 6, [-130, 200]]]), right: [130, 220], talk: says(s, f, asks), brow: key(f, [[st.at, 0], [st.at + 8, .8]]), mood: fear * .6})}
  <path d="M470 1420 H1140 V1500 H470Z" fill="url(#wood)" stroke="${O}" stroke-width="10"/><path d="M510 1500 H1140 V1960 H510Z" fill="url(#desk)" stroke="${O}" stroke-width="10"/>
  ${person(f, {who: answers, x: 270, y: 1240, s: 1.12, legs: true, turn: .6, left: key(f, [[st.at, [-150, 240]], [st.at + 10, [-100, -120]]]), bendL: key(f, [[st.at, 40], [st.at + 10, -70]]), right: key(f, [[s.answerAt - 6, [140, 240]], [s.answerAt + 6, [200, -20]], [st.at, [200, -20]], [st.at + 8, [150, 200]]]), bendR: 50, talk: says(s, f, answers), shock: fear})}
  ${bubble(f, -20, 70, 235, 940, 270, 230, s.question)}${bubble(f, s.answerAt, 70, 590, 640, 190, -120, s.answer)}
  ${f < st.at ? '' : at(455, 1322, `<rect x="-385" y="-126" width="770" height="252" rx="24" fill="#d6322c" stroke="${O}" stroke-width="12"/>${words(st.big, {x: 0, y: -34, w: 700, h: 160, max: 136, stroke: 18})}${words(st.small, {x: 0, y: 78, w: 700, h: 76, max: 58, color: C.yellow, stroke: 12})}`, 1 + .5 * (1 - ramp(f, st.at, 7)), -4)}`));
};

export const stepRow = (it, i, live, x, y, w, h, s) => board(x, y, w, h, it.tone ? tone(it.tone) : live ? C.yellow : '#fff3da', `<circle cx="${h / 2 + 6}" cy="${h / 2}" r="${h * .33}" fill="${O}"/>${words(i + 1, {x: h / 2 + 6, y: h / 2, w: h * .5, h: h * .52, max: 70, stroke: 0})}${words(it.text, {x: (w + h) / 2, y: h / 2, w: w - h - 70, h: h - 18, max: 72, color: O, stroke: 0})}`, s);

// Places stand in a row and send each other money and letters. The senior explains in front.
const flow = (s, f) => {
  const n = s.nodes.length, xs = n === 3 ? [190, 540, 890] : [280, 800], note = last(s.notes, f), total = last(s.counter ?? [], f);
  const step = s.messages.reduce((a, m, i) => f >= m.at ? i : a, -1), m = s.messages[step], base = 830, t = m ? clamp((f - m.at) / 20) : 0;
  const nodes = s.nodes.map((name, i) => {
    const live = m && (m.from === i || m.to === i), jump = m && m.to === i && !m.lost ? Math.max(0, Math.sin(clamp((f - m.at - (m.from === m.to ? 0 : 17)) / 12) * Math.PI)) : 0;
    const draw = props[s.icons?.[i] ?? propFor(name)] ?? props.server;
    return `<ellipse cx="${xs[i]}" cy="${base + 4}" rx="150" ry="20" fill="#000" opacity=".35"/><g transform="translate(${xs[i]} ${base}) scale(${(1 + jump * .06) * pop(f, i * 3 - 12)} ${(1 - jump * .09) * pop(f, i * 3 - 12)})">${lit(draw(f))}</g>
      ${board(xs[i] - 142, base + 20, 284, 88, live ? C.yellow : '#fff3da', words(name, {x: 142, y: 44, w: 250, h: 80, max: 60, color: O, stroke: 0}))}`;
  }).join('');
  let packet = '';
  if (m && m.from !== m.to) {
    const a = xs[m.from], b = xs[m.to], e = t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2, reach = m.lost ? .55 : 1, x = a + (b - a) * e * reach, y = 560 - 80 * Math.sin(e * reach * Math.PI) + (m.lost ? ramp(f, m.at + 20, 14) * 230 : 0);
    const path = line(`M${a} 540 Q${(a + b) / 2} 396 ${b} 540`, '#fff', 7).replace('/>', ' stroke-dasharray="4 22" opacity=".55"/>');
    const gone = !m.lost && t >= 1, thing = m.coin ? coin(x, y, .85, f * .3 * (t < 1)) : letter(x, y, .95, Math.sin(f / 3) * 8);
    packet = path + (gone ? burst(b, 540, f, m.at + 20, 18) : thing) + (m.lost && t >= 1 ? at(x, y, line('M-44 -44 L44 44 M44 -44 L-44 44', O, 34) + line('M-44 -44 L44 44 M44 -44 L-44 44', '#ff5a4a', 18), pop(f, m.at + 20)) : '');
  }
  const point = key(f, [[0, [150, 180]], [10, [190, -70]]]), mouth = says(s, f, guide(s)), speaking = mouth ? 1 : 0;
  return page(`${where(s, f, places.plaza(f, base), base)}${s.place ? '<rect width="1080" height="1920" fill="#120a2c" opacity=".35"/>' : ''}${nodes}${packet}
  ${person(f, {who: guide(s), x: 200, y: 1300, s: 1.05, legs: true, turn: .5, right: [point[0] + Math.sin(f / 8) * 10 * speaking, point[1] + Math.sin(f / 6) * 14 * speaking], bendR: 50, left: [-130, 230], talk: mouth, brow: speaking ? .3 : 0})}
  ${note ? words(note.text, {x: 540, y: 290, w: 940, h: 170, max: 88, color: tone(note.tone), stroke: 20, pop: .7 + .3 * pop(f, note.at)}) : ''}
  ${m ? board(410, 985, 440, 215, '#fff', words(m.text, {x: 220, y: 108, w: 390, h: 190, max: 100, color: m.tone === 'bad' ? '#c9281e' : m.tone === 'good' ? '#13804f' : O, stroke: 0}), pop(f, m.at)) : ''}
  ${total ? board(410, 1225, 440, 195, total.tone ? tone(total.tone) : C.yellow, words(total.text, {x: 220, y: 98, w: 390, h: 170, max: 84, color: O, stroke: 0}), pop(f, total.at)) : ''}`);
};

const punch = (s, f) => page(`${where(s, f, places.plaza(f, 1130), 1130)}<rect width="1080" height="1130" fill="#120a2c" opacity=".3"/>
  ${line('M200 720 V1130 M880 720 V1130', O, 40)}${line('M200 720 V1130 M880 720 V1130', '#8a5230', 22)}
  ${board(80, 232, 920, 520, '#1f5c50', `<rect x="22" y="22" width="876" height="476" rx="16" fill="none" stroke="#2f8f6b" stroke-width="8"/>${words(s.lead, {x: 460, y: 82, w: 820, h: 76, max: 60, color: '#cfeee0', stroke: 0})}${f < 8 ? '' : words(s.term, {x: 460, y: 305, w: 820, h: 350, max: 190, color: C.yellow, stroke: 18, pop: .6 + .4 * pop(f, 8, 12)})}`)}
  ${person(f, {who: guide(s), x: 230, y: 1270, s: 1.12, legs: true, turn: .4, right: [190, -80 + Math.sin(f / 7) * 12], bendR: 50, left: [-130, 230], talk: says(s, f, guide(s)), brow: .2})}
  ${s.lines.map((l, i) => { const from = (s.linesAt ?? 34) + i * 30; return f < from ? '' : words(l, {x: i ? 630 : 700, y: 835 + i * Math.min(105, 230 / s.lines.length), w: i ? 440 : 600, h: Math.min(100, 215 / s.lines.length), max: 70, color: i === s.lines.length - 1 ? C.yellow : C.white, stroke: 16, pop: .7 + .3 * pop(f, from)}); }).join('')}
  ${f < s.ctaAt ? '' : board(440, 1190, 410, 230, C.yellow, words(s.cta, {x: 205, y: 115, w: 360, h: 200, max: 84, color: O, stroke: 0}), pop(f, s.ctaAt))}`);

// A numbered list that fills in one step at a time.
const steps = (s, f) => {
  const rh = Math.min(150, 560 / s.items.length), now = s.items.findLastIndex((i) => f >= i.at), who = guide(s);
  return page(`${where(s, f, places.plaza(f, 1130), 1130)}<rect width="1080" height="1920" fill="#120a2c" opacity=".3"/>${words(s.title, {x: 540, y: 290, w: 940, h: 130, max: 100, color: C.yellow, stroke: 22})}
  ${s.items.map((it, i) => f < it.at ? '' : stepRow(it, i, i === now, 70, 385 + i * rh, 940, rh - 16, pop(f, it.at))).join('')}
  ${person(f, {who, x: 230, y: 1300, s: 1.05, legs: true, turn: .4, right: [190, -80 + Math.sin(f / 7) * 12], bendR: 50, left: [-130, 230], talk: says(s, f, who), brow: .2})}
  ${captionNow(s, f) ? words(captionNow(s, f), {x: 620, y: 1180, w: 420, h: 330, max: 70, stroke: 18}) : ''}`);
};

const screen = screenScene((s, f) => ({back: where(s, f, room(f), 1500), rim: '#9fd0ff', step: {ink: C.white, fill: C.yellow, on: O}, caption: {...outlined, ink: C.white, max: 112}}));

export const background = '#1a1246';
export const text = `color:${C.white};font-family:Anton;font-weight:400`;
export const dim = () => C.white;
// Beside the people, who stand on the left, and outlined so it reads on any background.
export const handle = `top:1440px;left:410px;width:440px;text-align:center;font-size:42px;-webkit-text-stroke:12px ${O};paint-order:stroke fill;stroke-linejoin:round`;
export const types = {hook, talk, flow, punch, skit, steps, screen};
