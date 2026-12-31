import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import test from 'node:test';
import {applyTiming, totalFrames} from '../src/timing.mjs';
import {checkScript, checkTiming, deviceNames, hostMoods, kindNames, lookNames, placeNames, sceneNames, setNames, soundNames, styleNames, wideStyles} from '../src/check.mjs';
import {drawFrame, styles} from '../src/draw.js';
import {drawThumb} from '../src/thumb.js';
import {clipBox} from '../src/clip.js';
import {chapters, checkChapters, description, subtitles} from '../src/publish.mjs';
import {captionNow, captionWords, spokenWords} from '../src/styles/kit.js';
import {props} from '../src/styles/cartoon-parts.js';

const source = JSON.parse(fs.readFileSync(new URL('../examples/stale-cache.json', import.meta.url), 'utf8'));
const spoken = source.scenes.flatMap((s) => s.voice).map(() => ({file: 'x.wav', sec: 2}));

test('voice lines set the timing', () => {
  const video = applyTiming({scenes: [{type: 'x', a: {at: 'v1+10'}, voice: [{}, {pause: 5}]}]}, [{sec: 1}, {sec: 2}]);
  const [s] = video.scenes;
  assert.deepEqual(s.voice.map((v) => [v.at, v.len]), [[2, 30], [39, 60]]);
  assert.equal(s.a.at, 49);
  assert.equal(s.frames, 103);
});
test('a time that points at a missing voice line is refused', () => {
  assert.throws(() => applyTiming({scenes: [{at: 'v3', voice: [{}]}]}, [{sec: 1}]), /not a voice line/);
});
for (const style of styleNames) test(`the example passes and every frame draws in the ${style} style`, () => {
  assert.deepEqual(checkScript(source), []);
  const video = applyTiming({...source, style}, spoken);
  assert.deepEqual(checkTiming(video).filter((e) => !e.includes('limit is')), []);
  for (let f = 0; f < totalFrames(video); f++) assert.doesNotMatch(drawFrame(video, f), /NaN|undefined|Infinity/, `frame ${f}`);
});
test('the same frame is always drawn the same', () => {
  const video = applyTiming(source, spoken);
  const a = drawFrame(video, 200);
  drawFrame(video, 10);
  assert.equal(drawFrame(video, 200), a);
});
test('script text cannot add markup', () => {
  const bad = structuredClone(source);
  bad.scenes[0].line1 = '<img src=x>';
  for (const style of styleNames) assert.doesNotMatch(drawFrame(applyTiming({...bad, style}, spoken), 5), /<img/i);
});
test('a scene can have its own style', () => {
  assert.deepEqual(Object.keys(styles.short), styleNames);
  const mixed = structuredClone(source);
  mixed.style = 'code';
  mixed.scenes[0].style = 'big';
  const video = applyTiming(mixed, spoken);
  assert.match(drawFrame(video, 0), /Anton/);
  assert.match(drawFrame(video, video.scenes[0].frames), /Fira Code/);
  mixed.scenes[1].style = 'neon';
  assert.match(checkScript(mixed).join(), /neon/);
});
test('the skit draws in the cartoon style and is refused elsewhere', () => {
  const skit = JSON.parse(fs.readFileSync(new URL('../examples/lost-phone.json', import.meta.url), 'utf8'));
  assert.deepEqual(checkScript(skit), []);
  const video = applyTiming(skit, skit.scenes.flatMap((s) => s.voice).map(() => ({file: 'x.wav', sec: 1.4})));
  assert.deepEqual(checkTiming(video), []);
  for (let f = 0; f < totalFrames(video); f++) assert.doesNotMatch(drawFrame(video, f), /NaN|undefined|Infinity/, `frame ${f}`);
  assert.match(checkScript({...skit, style: 'big'}).join(), /cartoon style/);
});
test('the plane skit and the comparison draw, and mistakes in them are named', () => {
  const pair = JSON.parse(fs.readFileSync(new URL('../examples/put-or-patch.json', import.meta.url), 'utf8'));
  pair.scenes.unshift({type: 'skit', set: 'plane', style: 'cartoon', code: '123 456', codeAt: 10, loginAt: 'v1', voice: [{who: 'senior', say: 'a', show: 'a'}, {who: 'junior', say: 'b', show: 'b'}]});
  assert.deepEqual(checkScript(pair), []);
  const video = applyTiming(pair, pair.scenes.flatMap((s) => s.voice).map(() => ({file: 'x.wav', sec: 1.4})));
  assert.deepEqual(checkTiming(video), []);
  for (let f = 0; f < totalFrames(video); f++) assert.doesNotMatch(drawFrame(video, f), /NaN|undefined|Infinity/, `frame ${f}`);
  delete pair.scenes[0].code;
  pair.scenes[1].style = 'big';
  assert.match(checkScript(pair).join(), /missing code.*notebook style/);
  delete pair.scenes[1].rows;
  assert.match(checkScript(pair).join(), /missing rows/);
});
test('the call skit draws, and a missing part is named', () => {
  const skit = {style: 'cartoon', scenes: [{type: 'skit', set: 'call', message: 'Switched off hai', askAt: 'v1', voice: [{who: 'senior', say: 'a', show: 'a'}, {who: 'junior', say: 'b', show: 'b'}]}]};
  assert.deepEqual(checkScript(skit), []);
  const video = applyTiming(skit, skit.scenes[0].voice.map(() => ({file: 'x.wav', sec: 1.4})));
  assert.deepEqual(checkTiming(video), []);
  for (let f = 0; f < totalFrames(video); f++) assert.doesNotMatch(drawFrame(video, f), /NaN|undefined|Infinity/, `frame ${f}`);
  delete skit.scenes[0].message;
  assert.match(checkScript(skit).join(), /missing message/);
});
test('the match skit draws, and mistakes in it are named', () => {
  const skit = {style: 'cartoon', scenes: [{type: 'skit', set: 'match', tv: [{at: 0, show: 'run'}, {at: 'v0', show: 'six'}, {at: 'v1', show: 'out'}], phone: [{at: 0, show: 'run'}, {at: 'v1', show: 'six'}], netAt: 'v1', faces: ['joy', 'confused', 'sad', 'smug', 'calm'].flatMap((mood, i) => [{at: i * 12, who: 'neighbour', mood}, {at: i * 12 + 5, who: 'junior', mood}]), voice: [{who: 'neighbour', say: 'a', show: 'a'}, {who: 'junior', say: 'b', show: 'b'}]}]};
  assert.deepEqual(checkScript(skit), []);
  assert.match(checkScript({...skit, format: 'wide'}).join(), /upright|wide/);
  const video = applyTiming(skit, skit.scenes[0].voice.map(() => ({file: 'x.wav', sec: 1.4})));
  for (let f = 0; f < totalFrames(video); f++) assert.doesNotMatch(drawFrame(video, f), /NaN|undefined|Infinity/, `frame ${f}`);
  skit.scenes[0].tv[0].show = 'four';
  skit.scenes[0].faces[0].mood = 'angry';
  delete skit.scenes[0].phone;
  assert.match(checkScript(skit).join(), /missing phone.*show is run, six, out.*mood is joy/);
  assert.match(checkScript({scenes: [{type: 'skit', set: 'call', style: 'cartoon', message: 'a', askAt: 0, voice: [{who: 'neighbour', say: 'a'}]}]}).join(), /only appears in the match/);
});
test('lips follow the recorded voice, upright and wide', () => {
  const at = (format, style, open, host) => {
    const v = {format, style, scenes: [{type: 'punch', lead: 'a', term: 'b', lines: ['c'], cta: 'd', ctaAt: 9, ...(host && {host: [{at: 0, mood: 'explain'}]}), voice: [{who: 'senior', say: 'a', show: 'a'}]}]};
    return drawFrame(applyTiming(v, [{file: 'x.wav', sec: 2, mouth: Array(60).fill([open, .5])}]), 20);
  };
  for (const format of ['short', 'wide']) for (const [style, host] of [['cartoon'], ['notebook'], ['notebook', true]]) assert.notEqual(at(format, style, 0, host), at(format, style, .9, host), `${format} ${style}`);
});
test('the README covers every style, scene, set, place, prop, sound and example, and its sample video works', () => {
  const read = (p) => fs.readFileSync(new URL(p, import.meta.url), 'utf8'), readme = read('../README.md');
  const examples = fs.readdirSync(new URL('../examples', import.meta.url));
  for (const name of [...styleNames, ...soundNames, ...sceneNames, ...setNames, ...placeNames, ...deviceNames, ...kindNames, ...hostMoods, ...lookNames, ...Object.keys(props), ...examples.filter((e) => e.endsWith('.json')).map((e) => `examples/${e}`)]) assert.ok(readme.includes(`\`${name}\``), `README.md does not mention ${name}`);
  assert.ok(readme.includes(`Version ${JSON.parse(read('../package.json')).version.replace(/\.0$/, '')}.`), 'README.md has an old version');
  const samples = [...readme.matchAll(/```json\n([\s\S]*?)```/g)].map((m) => JSON.parse(m[1]));
  assert.equal(samples.length, 1);
  assert.deepEqual(checkScript(samples[0]), []);
});
test('an unknown sound is refused', () => {
  const bad = structuredClone(source);
  bad.scenes[0].sfx = [{at: 0, sound: 'boom'}];
  assert.match(checkScript(bad).join(), /boom/);
});
test('acting settings need the voice that can act', () => {
  const video = structuredClone(source);
  Object.assign(video.scenes[0].voice[0], {emotion: 1.2, take: 2});
  assert.match(checkScript(video).join('\n'), /"emotion" needs.*\n.*"take" needs/);
  video.engine = 'chatterbox';
  video.voices = {junior: {sample: 'me.wav', emotion: .5}};
  assert.deepEqual(checkScript(video), []);
  Object.assign(video.scenes[0].voice[0], {emotion: 3, take: 0});
  assert.match(checkScript(video).join('\n'), /from 0.25 to 2\n.*whole number/);
  assert.match(checkScript({...video, engine: 'x'}).join(), /use supertonic, chatterbox/);
});
test('made-up sounds after a line are cut, and the line is kept', {skip: !fs.existsSync(new URL('../.tube/venv/bin/python', import.meta.url)) && 'run setup first'}, () => {
  const code = `import sys; sys.path.insert(0, 'src')
import numpy as np, chatterbox_voice as c
sr = 24000; tone = lambda s: .2 * np.sin(np.arange(int(s * sr)) * .1).astype('f4'); quiet = lambda s: np.zeros(int(s * sr), 'f4')
a = np.concatenate([tone(1), quiet(.3), tone(1), quiet(.3), tone(1)])
print(round(len(c.cut_tail(a, sr, 1.8 * c.FRAME)) / sr, 1), round(len(c.cut_tail(a[:int(2.3 * sr)], sr, 2.2 * c.FRAME)) / sr, 1))`;
  const r = spawnSync('.tube/venv/bin/python', ['-c', code], {cwd: new URL('..', import.meta.url), encoding: 'utf8'});
  assert.equal(r.stdout.trim(), '2.4 2.3', r.stderr);
});
test('mistakes are explained', () => {
  const bad = structuredClone(source);
  bad.scenes[0].line2 = 'x'.repeat(30);
  bad.scenes[2].messages[0].to = 9;
  const errors = checkScript(bad).join('\n');
  assert.match(errors, /limit 19/);
  assert.match(errors, /node that does not exist/);
});
test('long pauses inside a line are shortened, and speech is kept', {skip: !fs.existsSync(new URL('../.tube/venv/bin/python', import.meta.url)) && 'run setup first'}, () => {
  const code = `import sys; sys.path.insert(0, 'src')
import numpy as np, voice
sr = 24000; tone = lambda s: .2 * np.sin(np.arange(int(s * sr)) * .1).astype('f4'); quiet = lambda s: np.zeros(int(s * sr), 'f4')
a = np.concatenate([quiet(.3), tone(.5), quiet(.6), tone(.5), quiet(.1), tone(.2), quiet(.3)])
for inside in (True, False):
    b = voice.tighten(a, sr, inside); print(round(len(b) / sr, 1), round(float((np.abs(b) > 0).sum()) / sr, 1))`;
  const r = spawnSync('.tube/venv/bin/python', ['-c', code], {cwd: new URL('..', import.meta.url), encoding: 'utf8'});
  assert.equal(r.stdout.trim(), '1.6 1.2\n2.0 1.2', r.stderr);
});
test('the word list respells whole words only, per voice', {skip: !fs.existsSync(new URL('../.tube/venv/bin/python', import.meta.url)) && 'run setup first'}, () => {
  const code = `import sys; sys.path.insert(0, "src"); from voice import respell
L = {"app": "A", "retry": {"default": "D", "8": "E"}}
print(respell("App happy Retry", L, 8), respell("retry", L, 5))`;
  const r = spawnSync('.tube/venv/bin/python', ['-c', code], {encoding: 'utf8'});
  assert.equal(r.stdout.trim(), 'A happy E D', r.stderr);
});

const read = (name) => JSON.parse(fs.readFileSync(new URL(`../examples/${name}.json`, import.meta.url), 'utf8'));
const time = (v, sec = 2) => applyTiming(v, v.scenes.flatMap((s) => s.voice ?? []).map(() => ({file: 'x.wav', sec})));
const drawsAll = (v, step = 1) => { for (let f = 0; f < totalFrames(v); f += step) assert.doesNotMatch(drawFrame(v, f), /NaN|undefined|Infinity/, `frame ${f}`); };

for (const style of wideStyles) test(`the wide example draws every frame in the ${style} style`, () => {
  const wide = read('upi-andar');
  assert.deepEqual(checkScript(wide), []);
  for (const s of wide.scenes) if (s.type !== 'skit') s.style = style;
  wide.scenes.push({type: 'hook', style, line1: 'a', line2: 'b', alerts: [{at: -20, from: 'x', big: '1', small: 'y'}, {at: 'v0', from: 'x', big: '2', small: 'y'}], voice: [{who: 'mummy', say: 'a'}]});
  assert.deepEqual(checkScript(wide), []);
  drawsAll(time(wide));
});
for (const style of ['cartoon', 'notebook']) test(`the longer Short draws in the ${style} style`, () => {
  const v = {...read('lift'), style};
  assert.deepEqual(checkScript(v), []);
  assert.deepEqual(checkTiming(time(v)), []);
  drawsAll(time(v));
});
test('the three explaining scenes draw, and mistakes in them are named', () => {
  const voice = [{who: 'senior', say: 'a'}, {who: 'junior', say: 'b'}, {who: 'senior', say: 'c'}];
  const v = {format: 'wide', scenes: [
    {type: 'inside', icon: 'qr', title: 'a', items: [{at: 'v0', text: 'x'}, {at: 'v1', text: 'y', tone: 'bad'}, {at: 'v2', text: 'z', tone: 'good'}], voice},
    {type: 'timeline', title: 'a', slots: [[0, 5], [5, 24]], lit: [{at: 'v0', hour: 6}], pins: [{at: 'v0', hour: 24, text: 'x'}, {at: 'v1', hour: 0, text: 'y', below: true}], voice},
    {type: 'netting', title: 'a', left: 'A', right: 'B', items: [{at: 'v0', from: 0, amount: 7}, {at: 'v1', from: 1, amount: 10}], netAt: 'v1+20', moveAt: 'v2', voice, hold: 60}]};
  assert.deepEqual(checkScript(v), []);
  const timed = time(v);
  assert.deepEqual(checkTiming(timed), []);
  drawsAll(timed);
  assert.match(drawFrame(timed, totalFrames(timed) - 1), /BAS ₹3 CHALE/);
  assert.match(checkScript({...v, style: 'notebook'}).join(), /cartoon style/);
  const bad = structuredClone(v);
  bad.scenes[1].slots = [[5, 3]];
  bad.scenes[2].items[0].from = 4;
  assert.match(checkScript(bad).join(), /slots are.*needs "from"/);
});
test('every place and prop draws, upright and wide', () => {
  for (const place of placeNames) for (const name of ['lift', 'upi-andar']) drawsAll(time({...read(name), place, scenes: read(name).scenes.map((s) => ({...s, place}))}), 40);
  for (const icon of Object.keys(props)) for (const format of ['short', 'wide']) assert.doesNotMatch(drawThumb({format, thumbnail: {text: 'a', accent: 'b', icon}}), /NaN|undefined|Infinity/, icon);
});
test('a Short may last 3 minutes and a wide video longer', () => {
  const scene = {type: 'punch', lead: 'a', term: 'b', lines: ['c'], cta: 'd', ctaAt: 0, seconds: 179};
  assert.deepEqual(checkTiming(applyTiming({scenes: [scene]}, [])), []);
  assert.match(checkTiming(applyTiming({scenes: [{...scene, seconds: 181}]}, [])).join(), /limit is 180s for a Short/);
  assert.deepEqual(checkTiming(applyTiming({format: 'wide', scenes: [{...scene, seconds: 600}]}, [])), []);
});
test('chapters follow YouTube rules and go in the description', () => {
  const v = {format: 'wide', opening: 'Start', description: 'About', scenes: [{type: 'punch', seconds: 12}, {type: 'chapter', title: 'One', seconds: 2}, {type: 'punch', seconds: 58}, {type: 'end', chapter: 'Next', seconds: 12}].map((s) => ({voice: [], ...s}))};
  const timed = applyTiming(v, []);
  assert.deepEqual(chapters(timed), [{sec: 0, name: 'Start'}, {sec: 12, name: 'One'}, {sec: 72, name: 'Next'}]);
  assert.deepEqual(checkChapters(timed), []);
  assert.equal(description(timed), 'About\n\n00:00 Start\n00:12 One\n01:12 Next');
  timed.scenes[0].frames = 90;
  assert.match(checkChapters(timed).join(), /"Start" lasts 3.0s/);
});
test('subtitles use the video clock', () => {
  const v = applyTiming({scenes: [{voice: [{show: 'ek'}]}, {voice: [{show: 'do'}, {}]}]}, [{sec: 1}, {sec: 1}, {sec: 1}]);
  assert.equal(subtitles(v), '1\n00:00:00,067 --> 00:00:01,067\nek\n\n2\n00:00:01,267 --> 00:00:02,267\ndo\n');
});
test('a clip keeps its shape inside the frame', () => {
  for (const wide of [true, false]) for (const ratio of [.46, 1, 1.78, 2.4]) {
    const b = clipBox({ratio, fit: 'card'}, wide);
    assert.ok(Math.abs(b.w / b.h - ratio) < .02 && b.x >= 0 && b.x + b.w <= (wide ? 1920 : 1080), `${ratio}`);
  }
});
test('mistakes that only a YouTube video can have are named', () => {
  const wide = read('upi-andar');
  assert.match(checkScript({...wide, style: 'chalk'}).join(), /only works upright/);
  assert.match(checkScript({...read('lift'), style: 'big'}).join(), /steps needs the cartoon or notebook/);
  assert.match(checkScript({...wide, title: 'a <b>'}).join(), /does not allow/);
  assert.match(checkScript({...wide, place: 'moon'}).join(), /moon/);
  assert.match(checkScript({...wide, format: 'short'}).join(), /only wide videos/);
  assert.match(checkScript({...wide, format: 'square'}).join(), /square/);
  assert.match(checkScript({...wide, thumbnail: {accent: 'x'}}).join(), /needs "text"/);
});
for (const [format, style] of [['short', 'notebook'], ['short', 'big'], ['short', 'cartoon'], ['wide', 'notebook'], ['wide', 'big'], ['wide', 'cartoon']]) test(`screens, the host and step tags draw in a ${format} video in the ${style} style`, () => {
  const screens = read('incognito').scenes.filter((s) => s.type === 'screen').map((s) => ({...s, style}));
  assert.equal(screens.length, 3);
  for (const hostLook of lookNames) {
    const items = kindNames.map((kind, i) => ({at: i, kind, text: 'Hello', tap: 20})), all = {device: 'phone', title: 'All', type: 'screen', items: items.slice(-6), host: hostMoods.map((mood, i) => ({at: i * 12, mood})), voice: screens[0].voice};
    const v = {format, style, hostLook, handle: '@x', scenes: [...screens, all, {...all, items: items.slice(0, 4)}]};
    assert.deepEqual(checkScript(v), []);
    drawsAll(time(v));
  }
});
test('the host stands in for the people in notebook scenes, and mistakes are named', () => {
  for (const name of ['lift', 'upi-andar']) {
    const v = read(name);
    v.scenes = v.scenes.filter((s) => !['skit', 'inside', 'timeline', 'netting'].includes(s.type)).map((s) => ({...s, style: 'notebook', step: '1/3 Shuru', host: [{at: 0, mood: 'point'}, {at: 9, mood: 'no'}]}));
    assert.deepEqual(checkScript(v), []);
    drawsAll(time(v), 3);
  }
  const v = read('incognito'), [a, b, c] = v.scenes;
  a.style = 'chalk'; b.device = 'watch'; b.host[0].mood = 'angry'; c.step = '5/4'; c.items[0].kind = 'video';
  assert.match(checkScript({...v, hostLook: 'robot'}).join(), /robot.*screen only exists.*watch.*angry.*video.*like "2\/4"/);
  assert.match(checkScript({scenes: [{type: 'clip', file: 'a.mp4', style: 'notebook', step: '1/2', host: [{at: 0, mood: 'wink'}]}]}).join(), /host appears.*step tag appears/);
});
test('stars mark the key words, and are never shown or written to the subtitles', () => {
  assert.deepEqual(captionWords('Phone ne *khud bataya*, aur *band*!').map((w) => [w.t, w.key]), [['Phone', false], ['ne', false], ['khud', true], ['bataya,', true], ['aur', false], ['band!', true]]);
  const v = {show: 'ek do teen char paanch chhe saat aath nau das', at: 10, len: 90}, seen = new Set();
  for (let f = 0; f < 110; f++) { const {words, active} = spokenWords(v, f); assert.ok(words[active]); words.forEach((w) => seen.add(w.t)); }
  assert.equal(seen.size, 10);
  assert.equal(captionNow({voice: [{show: 'Phone *band* hai', at: 0, len: 9}]}, 3), 'Phone band hai');
  assert.match(subtitles(applyTiming({scenes: [{voice: [{show: 'Phone *band* hai'}]}]}, [{sec: 1}])), /\nPhone band hai\n/);
});
