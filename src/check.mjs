// Catches mistakes before a render: missing parts, text too long for its box, items that appear too late.
import {FPS, totalFrames} from './timing.mjs';
import {placeNames} from './styles/places.js';
import {props} from './styles/cartoon-parts.js';
import {hostMoods, lookNames} from './styles/host.js';
import {unstarred} from './styles/kit.js';
import {deviceNames, kindNames} from './styles/screen.js';

const need = {hook: ['line1', 'line2', 'alerts'], talk: ['question', 'answer', 'answerAt', 'stamp'], flow: ['nodes', 'messages', 'notes'], punch: ['lead', 'term', 'lines', 'cta', 'ctaAt'], skit: ['voice'], compare: ['left', 'right', 'rows'], steps: ['title', 'items'], clip: ['file'], chapter: ['title'], end: ['line'], inside: ['icon', 'title', 'items'], timeline: ['title', 'slots'], netting: ['title', 'left', 'right', 'items', 'netAt', 'moveAt'], screen: ['title', 'items', 'voice']};
export const soundNames = ['cheer', 'coin', 'ding', 'pop', 'whoosh', 'wrong'];
const sets = {stall: ['paidAt', 'amount'], plane: ['code', 'codeAt', 'loginAt'], call: ['message', 'askAt'], match: ['tv', 'phone']};
export const sceneNames = Object.keys(need);
export const setNames = Object.keys(sets);
export const styleNames = ['chalk', 'code', 'big', 'cartoon', 'notebook'];
export const engineNames = ['supertonic', 'chatterbox'];
export const formatNames = ['short', 'wide'];
export const wideStyles = ['big', 'cartoon', 'notebook'];
// Scenes that only the wide cartoon style draws.
export const wideCartoonOnly = ['inside', 'timeline', 'netting'];
export const moodNames = ['shock', 'happy', 'puzzled'];
export {deviceNames, hostMoods, kindNames, lookNames, placeNames};
const screenStyles = ['notebook', 'big', 'cartoon'];
export const people = ['senior', 'junior', 'interviewer', 'vendor', 'mummy', 'neighbour'];
const matchShows = ['run', 'six', 'out'], feelings = ['joy', 'confused', 'sad', 'smug', 'calm'];
// Longest video for each format, in seconds. YouTube counts an upright video over 3 minutes as a normal video.
export const longest = {short: 180, wide: 1200};

// Problems in the script file itself, before any voice is made.
export const checkScript = (video) => {
  if (!Array.isArray(video.scenes) || !video.scenes.length) return ['the video has no scenes'];
  const errors = [], wide = video.format === 'wide', styleOf = (s) => s.style ?? video.style ?? 'cartoon', one = (v, list, what) => { if (v !== undefined && !list.includes(v)) errors.push(`${what} "${v}" does not exist, use ${list.join(', ')}`); };
  one(video.format, formatNames, '"format":');
  one(video.hostLook, lookNames, '"hostLook":');
  one(video.engine, engineNames, '"engine":');
  const acting = (o, w) => {
    if (o.emotion !== undefined && !(o.emotion >= .25 && o.emotion <= 2)) errors.push(`${w}: "emotion" is a number from 0.25 to 2`);
    if (o.take !== undefined && !(Number.isInteger(o.take) && o.take > 0)) errors.push(`${w}: "take" is a whole number from 1`);
    for (const k of ['emotion', 'take', 'sample']) if (o[k] !== undefined && video.engine !== 'chatterbox') errors.push(`${w}: "${k}" needs "engine": "chatterbox" at the top of the file`);
  };
  for (const [who, v] of Object.entries(video.voices ?? {})) acting(v, `voices, ${who}`);
  for (const s of [video, ...video.scenes]) { one(s.place, placeNames, '"place":'); one(s.who, people, '"who":'); if (wide && s.style && styleNames.includes(s.style) && !wideStyles.includes(s.style)) errors.push(`"style": "${s.style}" only works upright, use ${wideStyles.join(', ')} in a wide video`); }
  if (String(video.title ?? '').length > 100) errors.push(`the title is ${video.title.length} characters, YouTube allows 100`);
  if (/[<>]/.test(`${video.title ?? ''}${video.description ?? ''}`)) errors.push('YouTube does not allow < or > in a title or description');
  if (video.music && !video.music.file) errors.push('"music" needs a "file"');
  const t = video.thumbnail;
  if (t) {
    if (!t.text) errors.push('the thumbnail needs "text"');
    one(t.who, people, 'thumbnail "who":'); one(t.mood, moodNames, 'thumbnail "mood":'); one(t.place, placeNames, 'thumbnail "place":'); one(t.icon, Object.keys(props), 'thumbnail "icon":');
    if (`${t.text ?? ''} ${t.accent ?? ''}`.length > 40) errors.push('the thumbnail has too many words, keep "text" and "accent" under 40 characters together');
  }
  for (const s of [video, ...video.scenes]) if (s.style !== undefined && !styleNames.includes(s.style)) errors.push(`"style": "${s.style}" does not exist, use ${styleNames.join(', ')}`);
  video.scenes.forEach((s, i) => {
    const w = `scene ${i + 1} (${s.type})`;
    // A wide frame has room for longer text.
    const max = (t, size) => { const n = wide ? Math.round(size * 1.4) : size; if (String(t ?? '').length > n) errors.push(`${w}: "${t}" is ${t.length} characters, limit ${n}`); };
    if (!need[s.type]) return errors.push(`${w}: unknown type, use ${Object.keys(need).join(', ')}`);
    const missing = need[s.type].filter((k) => s[k] === undefined);
    if (missing.length) return errors.push(`${w}: missing ${missing.join(', ')}`);
    for (const x of s.sfx ?? []) if (!soundNames.includes(x.sound)) errors.push(`${w}: sound "${x.sound}" does not exist, use ${soundNames.join(', ')}`);
    for (const v of s.voice ?? []) {
      if (!people.includes(v.who)) errors.push(`${w}: "who" must be ${people.join(', ')}`);
      if (v.who === 'neighbour' && s.set !== 'match') errors.push(`${w}: the neighbour only appears in the match skit`);
      acting(v, w);
      if (!v.say && !v.audio) errors.push(`${w}: a voice line needs "say" or "audio"`);
    }
    if (s.type === 'skit') {
      if (styleOf(s) !== 'cartoon') errors.push(`${w}: a skit only exists in the cartoon style`);
      if (!s.voice.length) errors.push(`${w}: a skit needs voice lines`);
      if (wide && (s.set ?? 'stall') !== 'stall') errors.push(`${w}: only the stall story works in a wide video`);
      const wants = sets[s.set ?? 'stall'];
      if (!wants) errors.push(`${w}: set "${s.set}" does not exist, use ${setNames.join(', ')}`);
      else for (const k of wants) if (s[k] === undefined) errors.push(`${w}: missing ${k}`);
      if (s.set === 'match') for (const k of wants) for (const x of s[k]?.length ? s[k] : [{}]) if (!matchShows.includes(x.show) || x.at === undefined) errors.push(`${w}: "${k}" is a list of {at, show}, and show is ${matchShows.join(', ')}`);
      for (const x of s.faces ?? []) if (s.set !== 'match' || !['neighbour', 'junior'].includes(x.who) || !feelings.includes(x.mood) || x.at === undefined) errors.push(`${w}: "faces" is for the match skit, a list of {at, who, mood}. who is neighbour or junior, and mood is ${feelings.join(', ')}`);
      max(s.code, 10); max(s.message, 20); max(s.app, 16); max(s.sign, 16); max(s.bank, 16); max(s.amount, 8); s.voice.forEach((v) => max(v.show && unstarred(v.show), 44));
    }
    if (s.type === 'compare') {
      if (!wide && styleOf(s) !== 'notebook') errors.push(`${w}: in an upright video, compare only exists in the notebook style`);
      if (!s.rows.length || s.rows.length > 4) errors.push(`${w}: use 1 to 4 rows`);
      max(s.left, 14); max(s.right, 14); s.rows.forEach((r) => { max(r.label, 18); max(r.left, 24); max(r.right, 24); });
    }
    max(s.headline ?? video.headline, 48);
    if (s.type === 'hook') { one(s.icon, Object.keys(props), `${w}: icon`); max(s.line1, 24); max(s.line2, 19); if (s.alerts.length > 2) errors.push(`${w}: at most 2 alerts`); s.alerts.forEach((a) => { max(a.big, 10); max(a.small, 20); }); }
    if (s.type === 'steps') {
      if (!wide && !['cartoon', 'notebook'].includes(styleOf(s))) errors.push(`${w}: in an upright video, steps needs the cartoon or notebook style`);
      const most = wide ? 6 : 5;
      if (!s.items.length || s.items.length > most) errors.push(`${w}: use 1 to ${most} items`);
      max(s.title, 34); s.items.forEach((it) => { if (it.at === undefined) errors.push(`${w}: "${it.text}" needs "at"`); max(it.text, 32); });
    }
    if (s.type === 'chapter' || s.type === 'end') { if (!wide) errors.push(`${w}: only wide videos have this scene`); max(s.title, 30); max(s.line, 34); max(s.cta, 16); max(s.next, 26); }
    if (wideCartoonOnly.includes(s.type)) {
      if (!wide || styleOf(s) !== 'cartoon') errors.push(`${w}: only wide videos in the cartoon style have this scene`);
      max(s.title, 34); (s.notes ?? []).forEach((n) => max(n.text, 34));
    }
    if (s.type === 'inside') {
      one(s.icon, Object.keys(props), `${w}: icon`);
      if (!s.items.length || s.items.length > 5) errors.push(`${w}: use 1 to 5 items`);
      s.items.forEach((it) => { if (it.at === undefined) errors.push(`${w}: "${it.text}" needs "at"`); max(it.text, 26); });
    }
    if (s.type === 'timeline') {
      if (!s.slots.length || s.slots.some(([a, b], j) => !(a >= 0 && a < b && b <= 24) || (j && a < s.slots[j - 1][1]))) errors.push(`${w}: slots are [from, to] in hours from 0 to 24, in order`);
      for (const m of [...(s.pins ?? []), ...(s.lit ?? [])]) if (!(m.hour >= 0 && m.hour <= 24)) errors.push(`${w}: "hour" must be 0 to 24`);
      (s.pins ?? []).forEach((m) => max(m.text, 20));
    }
    if (s.type === 'netting') {
      max(s.left, 11); max(s.right, 11); max(s.hub, 10);
      if (!s.items.length || s.items.length > 3) errors.push(`${w}: use 1 to 3 items`);
      s.items.forEach((it) => { if (![0, 1].includes(it.from) || !(it.amount > 0)) errors.push(`${w}: each item needs "from" (0 or 1) and an "amount" above 0`); });
    }
    if (s.type === 'screen') {
      // The same screen is only drawn larger in a wide video, so it holds no more text.
      const fits = (t, n) => { if (String(t ?? '').length > n) errors.push(`${w}: "${t}" is ${t.length} characters, limit ${n}`); };
      if (!screenStyles.includes(styleOf(s))) errors.push(`${w}: screen only exists in the ${screenStyles.join(', ')} styles`);
      one(s.device, deviceNames, `${w}: device`);
      const most = s.device === 'phone' ? 6 : 4;
      if (!s.items.length || s.items.filter((x) => x.kind !== 'alert').length > most) errors.push(`${w}: use 1 to ${most} items on this device, not counting alerts`);
      fits(s.title, s.device === 'phone' ? 18 : 40);
      s.items.forEach((x) => { one(x.kind, kindNames, `${w}: kind`); if (x.at === undefined) errors.push(`${w}: "${x.text}" needs "at"`); fits(x.text, x.kind === 'big' ? 14 : 30); });
    }
    const notebookPage = styleOf(s) === 'notebook' && s.type !== 'clip';
    if (s.host) {
      if (!notebookPage && s.type !== 'screen') errors.push(`${w}: the host appears in screen scenes and in the notebook style`);
      for (const m of s.host) { one(m.mood, hostMoods, `${w}: mood`); if (m.at === undefined || !m.mood) errors.push(`${w}: each host mood needs "at" and "mood"`); }
    }
    if (s.step !== undefined) {
      const m = String(s.step).match(/^([1-9])\/([1-9])(?: (.{1,14}))?$/);
      if (!m || m[1] > m[2]) errors.push(`${w}: write "step" like "2/4" or "2/4 Server"`);
      if (!notebookPage && s.type !== 'screen') errors.push(`${w}: a step tag appears in screen scenes and in the notebook style`);
    }
    if (s.type === 'clip') { max(s.title, 40); if (s.fit && !['full', 'card'].includes(s.fit)) errors.push(`${w}: "fit" must be full or card`); (s.labels ?? []).forEach((l) => max(l.text, 32)); }
    if (s.type === 'talk') { max(s.question, 60); max(s.answer, 34); max(s.stamp.big, 11); max(s.stamp.small, 28); }
    if (s.type === 'flow') {
      if (s.nodes.length < 2 || s.nodes.length > (wide ? 4 : 3)) errors.push(`${w}: use 2 ${wide ? 'to 4' : 'or 3'} nodes`);
      const most = wide || styleOf(s) === 'notebook' ? 12 : 7;
      if (!s.messages.length || s.messages.length > most) errors.push(`${w}: use 1 to ${most} messages`);
      (s.icons ?? []).forEach((n) => { if (n) one(n, Object.keys(props), `${w}: icon`); }); s.nodes.forEach((n) => max(n, wide ? 10 : 8)); s.notes.forEach((n) => max(n.text, 42)); (s.counter ?? []).forEach((n) => max(n.text, 24));
      s.messages.forEach((m) => { max(m.text, 15); if (!s.nodes[m.from] || !s.nodes[m.to]) errors.push(`${w}: "${m.text}" points at a node that does not exist`); });
    }
    if (s.type === 'punch') { max(s.term, 32); s.lines.forEach((l) => max(l, 26)); max(s.cta, 28); }
  });
  return errors;
};

// Problems that only show once the voice sets the timing.
export const checkTiming = (video) => {
  const errors = [];
  video.scenes.forEach((s, i) => {
    const late = (at, what) => { if (at > s.frames - 25) errors.push(`scene ${i + 1} (${s.type}): "${what}" appears too close to the end`); };
    if (s.type === 'hook') s.alerts.forEach((a) => late(a.at, a.big));
    if (s.type === 'compare') s.rows.forEach((r) => late(r.at, r.label));
    if (s.type === 'screen') s.items.forEach((x) => late(Math.max(x.at, x.tap ?? 0), x.text));
    if (s.type === 'steps') s.items.forEach((r) => late(r.at, r.text));
    if (s.type === 'inside') s.items.forEach((r) => late(r.at, r.text));
    if (s.type === 'timeline') (s.pins ?? []).forEach((r) => late(r.at, r.text));
    if (s.type === 'netting') { s.items.forEach((r) => late(r.at, `₹${r.amount}`)); late(s.moveAt + 54, 'the money moving'); if (s.netAt >= s.moveAt) errors.push(`scene ${i + 1} (netting): "netAt" must come before "moveAt"`); }
    if (s.type === 'clip') (s.labels ?? []).forEach((r) => late(r.at, r.text));
    if (s.type === 'end' && (s.frames < 5 * FPS || s.frames > 20 * FPS)) errors.push(`scene ${i + 1} (end): YouTube's end screen lasts 5 to 20 seconds, this is ${(s.frames / FPS).toFixed(1)}s`);
    if (s.type === 'skit' && s.loginAt) late(s.loginAt, 'Login OK');
    if (s.type === 'skit' && s.askAt) late(s.askAt, '?');
    if (s.type === 'skit' && s.bankAt) late(s.bankAt + 48, `+ ${s.amount}`);
    (s.sfx ?? []).forEach((x) => { if (x.at < 0 || x.at >= s.frames) errors.push(`scene ${i + 1} (${s.type}): sound "${x.sound}" is outside the scene`); });
    if (s.type === 'talk') late(s.stamp.at, s.stamp.big);
    if (s.type === 'flow') [...s.notes, ...(s.counter ?? []), ...s.messages].forEach((n) => late(n.at, n.text));
    if (s.type === 'punch') late(s.ctaAt, s.cta);
  });
  const sec = totalFrames(video) / FPS;
  const most = longest[video.format ?? 'short'];
  if (sec > most) errors.push(`the video is ${sec.toFixed(1)}s, the limit is ${most}s${video.format === 'wide' ? '' : ' for a Short'}`);
  return errors;
};
