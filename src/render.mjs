// Renders a video scene by scene. A scene that hasn't changed since the last render is reused, so fixing one line is quick.
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {buildProject, runPython, soundList} from './project.mjs';
import {ffmpeg} from './media.mjs';
import {hyperframes} from './hyperframes.mjs';
import {home, root} from './paths.mjs';
import {FPS, totalFrames} from './timing.mjs';

const hash = (...parts) => { const h = createHash('sha256'); parts.forEach((p) => h.update(p)); return h.digest('hex').slice(0, 20); };
// Every file that decides how a frame looks. If one changes, all scenes are drawn again.
const drawing = () => {
  const files = ['stage.js', 'draw.js', 'clip.js', 'project.mjs'].map((f) => path.join(root, 'src', f));
  for (const d of ['styles', 'wide']) for (const f of fs.readdirSync(path.join(root, 'src', d)).sort()) files.push(path.join(root, 'src', d, f));
  return hash(...files.map((f) => fs.readFileSync(f)), fs.readFileSync(path.join(root, 'package-lock.json')));
};

export const render = async (video, name, out) => {
  const store = path.join(home, 'scenes'), look = drawing(), {format, style, handle, headline, place, lang, hostLook} = video;
  fs.mkdirSync(store, {recursive: true});
  const jobs = video.scenes.map((s, i) => {
    const {sfx, chapter, volume, ...seen} = s, first = i === 0, stat = s.source ? String(fs.statSync(s.source).mtimeMs) : '';
    const plain = JSON.stringify({...seen, first, voice: s.voice.map(({who, show, tone, at, len, mouth}) => ({who, show, tone, at, len, mouth}))});
    return {i, video: {format, style, handle, headline, place, lang, hostLook, scenes: [{...s, first}]}, file: path.join(store, `${hash(look, stat, JSON.stringify([format, style, handle, headline, place, hostLook]), plain)}.mp4`)};
  });
  const todo = [...new Map(jobs.filter((j) => !fs.existsSync(j.file)).map((j) => [j.file, j])).values()], cores = os.availableParallelism(), lanes = Math.max(1, Math.min(3, Math.floor(cores / 2))), workers = String(Math.max(1, Math.min(4, Math.floor(cores / lanes))));
  console.log(`${todo.length} of ${jobs.length} scenes to draw`);
  let finished = 0;
  const count = todo.length;
  await Promise.all(Array.from({length: lanes}, async (_, lane) => {
    for (let j; (j = todo.shift());) {
      const tmp = j.file.replace('.mp4', '.part.mp4');
      await hyperframes(['render', buildProject(j.video, `${name}-lane${lane}`, {sound: false}), '--output', tmp, '--fps', String(FPS), '--workers', workers], {quiet: true});
      fs.renameSync(tmp, j.file);
      console.log(`  scene ${j.i + 1} done (${++finished}/${count})`);
    }
  }));
  const work = path.join(home, 'work', `${name}-final`), sec = totalFrames(video) / FPS, sound = path.join(work, 'sound.wav'), list = path.join(work, 'scenes.txt');
  fs.mkdirSync(work, {recursive: true});
  runPython('mix.py', {sec, items: soundList(video), music: video.music, out: sound});
  fs.writeFileSync(list, jobs.map((j) => `file '${j.file.replaceAll("'", "'\\''")}'`).join('\n'));
  ffmpeg(['-f', 'concat', '-safe', '0', '-i', list, '-i', sound, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out]);
};
