// Prepares your own clips and pictures: reads their size, and cuts out just the part a scene shows.
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {KitError, home} from './paths.mjs';
import {FPS} from './timing.mjs';

const run = (cmd, args) => { const r = spawnSync(cmd, args, {encoding: 'utf8', maxBuffer: 1 << 26}); if (r.status !== 0) throw new KitError(`${cmd} failed: ${r.stderr || r.error}`); return r.stdout; };
export const ffmpeg = (args) => run('ffmpeg', ['-y', '-loglevel', 'error', ...args]);
const isPicture = (file) => /\.(png|jpe?g|webp)$/i.test(file);

// Adds what a clip scene needs to know about its file.
export const probe = (s, folder, wide) => {
  const file = path.resolve(folder, s.file);
  if (!fs.existsSync(file)) throw new KitError(`There is no clip at ${file}`);
  const info = JSON.parse(run('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', file])), v = info.streams.find((x) => x.codec_type === 'video');
  if (!v) throw new KitError(`${file} has no picture in it`);
  const turned = Math.abs(v.side_data_list?.find((x) => x.rotation !== undefined)?.rotation ?? 0) % 180 === 90, ratio = turned ? v.height / v.width : v.width / v.height;
  const picture = isPicture(file), length = picture ? Infinity : Number(info.format.duration), start = s.start ?? 0;
  if (start >= length) throw new KitError(`${file} is ${length.toFixed(1)}s long, so it can't start at ${start}s`);
  return {...s, source: file, picture, ratio, start, fit: s.fit ?? ((wide ? ratio > 1.5 : ratio < .8) ? 'full' : 'card'), sound: !picture && info.streams.some((x) => x.codec_type === 'audio'), left: length - start};
};

// Cuts, resizes and evens out the frame rate. If the clip ends before the scene does, its last frame stays.
export const cut = (s) => {
  const sec = s.frames / FPS, key = createHash('sha256').update(JSON.stringify([s.source, fs.statSync(s.source).mtimeMs, s.start, sec])).digest('hex').slice(0, 16), out = path.join(home, 'clips', `${key}.${s.picture ? 'jpg' : 'mp4'}`);
  if (fs.existsSync(out)) return out;
  fs.mkdirSync(path.dirname(out), {recursive: true});
  const tmp = out.replace(/(\.\w+)$/, '.part$1'), size = "scale='min(1920,iw)':-2";
  if (s.picture) ffmpeg(['-i', s.source, '-vf', "scale='min(2400,iw)':-2", '-frames:v', '1', '-q:v', '2', tmp]);
  else ffmpeg(['-ss', String(s.start), '-i', s.source, '-an', '-vf', `${size},fps=${FPS},tpad=stop_mode=clone:stop_duration=${sec},setsar=1`, '-t', String(sec), '-c:v', 'libx264', '-crf', '16', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-g', String(FPS), tmp]);
  fs.renameSync(tmp, out);
  return out;
};
