// Turns a script into HyperFrames projects, ready to preview or render.
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {applyTiming, totalFrames, FPS} from './timing.mjs';
import {checkScript, checkTiming} from './check.mjs';
import {checkChapters} from './publish.mjs';
import {clipBox} from './clip.js';
import {cut, probe} from './media.mjs';
import {KitError, chatterbox, home, modelDir, python, root} from './paths.mjs';

// Voice numbers 1 to 10. A video can change them with "voices": {"senior": {"voice": 8, "speed": 1.12}}.
export const VOICES = {senior: {voice: 8, speed: 1.12}, junior: {voice: 5, speed: 1.05}, interviewer: {voice: 2, speed: 1.12}, vendor: {voice: 8, speed: 1.08}, mummy: {voice: 4, speed: 1.05}, neighbour: {voice: 7, speed: 1}};

// How strongly Chatterbox acts a line that has no emotion of its own.
export const EMOTION = .7;

// loud shows progress and errors as they happen, for slow work.
export const runPython = (file, job, loud) => {
  if (!fs.existsSync(python) || !fs.existsSync(modelDir)) throw new KitError('The voice is not installed yet. Run "npm run tube -- setup" once.');
  const r = spawnSync(python, [path.join(root, 'src', file)], {input: JSON.stringify(job), encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['pipe', 'pipe', loud ? 'inherit' : 'pipe']});
  if (r.status !== 0) throw new KitError(`The sound failed:\n${r.stderr || r.error || 'The reason is above.'}`);
  return r.stdout;
};
export const speak = (lines, sayAs = {}) => {
  if (!lines.length) return [];
  const slow = lines.some((l) => l.engine === 'chatterbox');
  if (slow && !fs.existsSync(path.join(chatterbox.model, 'done'))) throw new KitError('The Chatterbox voice is not installed yet. Run "npm run tube -- setup chatterbox" once.');
  return JSON.parse(runPython('voice.py', {model: modelDir, chatterbox, cache: path.join(home, 'voice'), lexicon: path.join(root, 'src', 'lexicon.json'), say_as: sayAs, lines}, slow).trim().split('\n').pop());
};

// style, if given, replaces every style named in the script.
export const load = (file, style) => {
  if (!fs.existsSync(file)) throw new KitError(`There is no file at ${file}`);
  let source;
  try { source = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { throw new KitError(`${file} is not valid JSON: ${e.message}`); }
  const stop = (errors) => { if (errors.length) throw new KitError(`Fix these first:\n  ${errors.join('\n  ')}`); };
  if (style) { source.style = style; source.scenes?.forEach((s) => { delete s.style; }); }
  stop(checkScript(source));
  const folder = path.dirname(file), wide = source.format === 'wide';
  let number = 0;
  source.scenes = source.scenes.map((s) => s.type === 'clip' ? probe(s, folder, wide) : s.type === 'chapter' ? {number: ++number, ...s} : s);
  if (source.music) {
    source.music = {...source.music, file: path.resolve(folder, source.music.file)};
    if (!fs.existsSync(source.music.file)) throw new KitError(`There is no music at ${source.music.file}`);
  }
  const lines = source.scenes.flatMap((s) => s.voice ?? []).map((l) => {
    const v = {...VOICES[l.who], ...source.voices?.[l.who]};
    if (l.audio) return {audio: path.resolve(folder, l.audio)};
    const lang = source.lang ?? 'hi';
    // Chatterbox already talks at a natural pace, so the built-in speeds are only for Supertonic.
    if (source.engine === 'chatterbox') {
      const speed = (source.voices?.[l.who]?.speed ?? 1) * (l.speed ?? 1), sample = v.sample && path.resolve(folder, v.sample);
      if (sample && !fs.existsSync(sample)) throw new KitError(`There is no voice sample at ${sample}`);
      return {engine: 'chatterbox', say: l.say, voice: v.voice, sample, emotion: l.emotion ?? v.emotion ?? EMOTION, take: l.take ?? 1, speed: Math.round(speed * 1000) / 1000, lang};
    }
    return {say: l.say, voice: v.voice, speed: Math.round(v.speed * (l.speed ?? 1) * 1000) / 1000, lang};
  });
  const video = applyTiming(source, speak(lines, source.sayAs));
  stop([...checkTiming(video), ...checkChapters(video)]);
  return video;
};

// Font package and weight, from @fontsource.
const FONTS = [['kalam', 700], ['fira-code', 700], ['anton', 400], ['baloo-2', 700]];

// Length of each file in src/sounds, in seconds.
const SOUNDS = {cheer: 2.8, coin: 1.05, ding: 1.82, pop: .27, whoosh: .39, wrong: .37};

// Every sound in the video and when it starts, in seconds.
export const soundList = (video) => {
  let from = 0;
  const list = [], end = totalFrames(video) / FPS;
  for (const s of video.scenes) {
    for (const v of s.voice) list.push({kind: 'voice', file: v.file, at: (from + v.at) / FPS, sec: v.sec});
    for (const x of s.sfx ?? []) { const at = (from + x.at) / FPS; list.push({kind: 'effect', file: path.join(root, 'src', 'sounds', `${x.sound}.mp3`), at, sec: Math.min(SOUNDS[x.sound], end - at), volume: x.volume ?? .35}); }
    if (s.type === 'clip' && s.sound) { const volume = s.volume ?? (s.voice.length ? .2 : 1); if (volume > 0) list.push({kind: 'clip', file: s.source, at: from / FPS, start: s.start, sec: Math.min(s.left, s.frames / FPS), volume}); }
    from += s.frames;
  }
  return list;
};

const page = (video, sec, {under, audio, scale}) => {
  const [w, h] = video.format === 'wide' ? [1920, 1080] : [1080, 1920];
  return `<!doctype html>
<html lang="${video.lang ?? 'hi'}" data-resolution="${video.format === 'wide' ? 'landscape' : 'portrait'}"><head><meta charset="UTF-8"><meta name="viewport" content="width=${w * scale}, height=${h * scale}"><title>Video</title>
${FONTS.map(([name, weight]) => `<link rel="stylesheet" href="${name}/${weight}.css">`).join('\n')}
<style>*{margin:0;padding:0;box-sizing:border-box}html,body{width:${w * scale}px;height:${h * scale}px;overflow:hidden;background:#000}
#root{position:relative;width:${w * scale}px;height:${h * scale}px;overflow:hidden}#stage{position:absolute;left:0;top:0;width:${w}px;height:${h}px;transform:scale(${scale});transform-origin:0 0;z-index:2}.under{position:absolute;overflow:hidden;z-index:1;object-fit:cover}.under img{width:100%;height:100%;object-fit:cover}</style>
<script type="importmap">{"imports":{"roughjs":"./rough.esm.js"}}</script></head>
<body><div id="root" data-composition-id="main" data-no-timeline data-start="0" data-duration="${sec}" data-width="${w * scale}" data-height="${h * scale}">
${under.join('\n')}
<div id="stage"></div>
${audio.join('\n')}
</div>
<script type="application/json" id="video">${JSON.stringify(video).replace(/</g, '\\u003c')}</script>
<script type="module" src="stage.js"></script>
</body></html>
`;
};

// sound: false leaves the sound out, because a render mixes it separately. drawing: 'thumb' makes the thumbnail at twice the size.
export const buildProject = (video, name, {sound = true, drawing} = {}) => {
  const dir = path.join(home, 'work', name), wide = video.format === 'wide';
  fs.rmSync(dir, {recursive: true, force: true});
  fs.mkdirSync(path.join(dir, 'media'), {recursive: true});
  for (const f of ['stage.js', 'draw.js', 'clip.js', 'thumb.js', 'styles', 'wide']) fs.cpSync(path.join(root, 'src', f), path.join(dir, f), {recursive: true});
  const mods = path.join(root, 'node_modules');
  fs.copyFileSync(path.join(mods, 'roughjs', 'bundled', 'rough.esm.js'), path.join(dir, 'rough.esm.js'));
  for (const [font, weight] of FONTS) {
    const from = path.join(mods, '@fontsource', font), to = path.join(dir, font);
    fs.mkdirSync(path.join(to, 'files'), {recursive: true});
    fs.copyFileSync(path.join(from, `${weight}.css`), path.join(to, `${weight}.css`));
    for (const f of fs.readdirSync(path.join(from, 'files')).filter((f) => f.endsWith(`-${weight}-normal.woff2`) || f.endsWith(`-${weight}-normal.woff`))) fs.copyFileSync(path.join(from, 'files', f), path.join(to, 'files', f));
  }
  const add = (file) => { const to = `media/${path.basename(file)}`; if (!fs.existsSync(path.join(dir, to))) fs.copyFileSync(file, path.join(dir, to)); return to; };
  const under = [], audio = [];
  let from = 0;
  if (!drawing) for (const [i, s] of video.scenes.entries()) {
    if (s.type === 'clip') {
      const b = clipBox(s, wide), box = `left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px`, src = add(cut(s));
      under.push(s.picture ? `<div class="under picture" data-from="${from}" data-frames="${s.frames}" style="${box}"><img src="${src}" alt=""></div>`
        : `<video id="clip-${i}" class="under" src="${src}" muted playsinline data-start="${from / FPS}" data-duration="${s.frames / FPS}" style="${box}"></video>`);
    }
    from += s.frames;
  }
  if (sound) soundList(video).forEach((x, i) => audio.push(`<audio id="sound-${i}" src="${add(x.file)}" data-start="${x.at.toFixed(3)}" data-duration="${x.sec.toFixed(3)}" data-media-start="${x.start ?? 0}" data-volume="${x.volume ?? 1}" data-track-index="${i + 1}"></audio>`));
  const clean = structuredClone(video);
  delete clean.music;
  clean.scenes.forEach((s) => { delete s.source; s.voice.forEach((v) => { delete v.file; }); });
  if (drawing) clean.drawing = drawing;
  fs.writeFileSync(path.join(dir, 'index.html'), page(clean, drawing ? 1 : totalFrames(video) / FPS, {under, audio, scale: drawing ? 2 : 1}));
  return dir;
};
