#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import {parseArgs} from 'node:util';
import {buildProject, load, speak, EMOTION} from './project.mjs';
import {engineNames, styleNames} from './check.mjs';
import {ffmpeg} from './media.mjs';
import {hyperframes} from './hyperframes.mjs';
import {KitError, root} from './paths.mjs';
import {description, subtitles} from './publish.mjs';
import {render} from './render.mjs';
import {FPS, totalFrames} from './timing.mjs';

const HELP = `Usage: npm run tube -- <command>

  setup                       install the voice and browser, once
  setup chatterbox            also install the larger, more natural voice
  check <video.json>          make the voice and look for mistakes
  stills <video.json> --at 2,9.5   save test pictures at these seconds
  preview <video.json>        open a live preview
  thumb <video.json>          make only the thumbnail
  render <video.json>         make the video, thumbnail, subtitles and description in out/
  say "text" [--voice 8]      hear one line, to test how a word sounds
      --engine chatterbox     say it with the more natural voice

Add --style with ${styleNames.join(', ')} to try a video in another look.
`;
const {values, positionals: [command, target]} = parseArgs({allowPositionals: true, options: {at: {type: 'string', default: '1'}, voice: {type: 'string', default: '8'}, engine: {type: 'string', default: 'supertonic'}, style: {type: 'string'}, help: {type: 'boolean'}}});
const out = path.join(root, 'out');
const open = () => {
  if (!target) throw new KitError(HELP);
  const video = load(path.resolve(target), values.style), name = path.basename(target, '.json') + (values.style ? `-${values.style}` : ''), sec = totalFrames(video) / FPS;
  console.log(`${name}: ${sec < 60 ? '' : `${Math.floor(sec / 60)}m `}${(sec % 60).toFixed(1)}s, ${video.format ?? 'short'}, OK`);
  return {video, name};
};
const thumbnail = async (video, name) => {
  const dir = path.join(out, `${name}-thumb`), file = path.join(out, `${name}-thumbnail.jpg`);
  await hyperframes(['snapshot', buildProject(video, `${name}-thumb`, {drawing: 'thumb'}), '--at', '0', '--no-end', '--output', dir], {quiet: true});
  ffmpeg(['-i', path.join(dir, fs.readdirSync(dir).find((f) => f.endsWith('.png'))), '-q:v', '2', file]);
  fs.rmSync(dir, {recursive: true});
  return file;
};

const commands = {
  setup: async () => {
    const s = await import('./setup.mjs');
    if (target && target !== 'chatterbox') throw new KitError(HELP);
    await (target ? s.setupChatterbox() : s.setup());
  },
  check: () => { open(); },
  stills: async () => {
    const {video, name} = open(), dir = path.join(out, `${name}-stills`);
    await hyperframes(['snapshot', buildProject(video, `${name}-stills`, {sound: false}), '--at', values.at, '--no-end', '--output', dir], {quiet: true});
    console.log(`Done: ${dir}`);
  },
  preview: () => { const {video, name} = open(); return hyperframes(['preview', buildProject(video, name)]); },
  thumb: async () => {
    const {video, name} = open();
    if (!video.thumbnail) throw new KitError('This video has no "thumbnail" yet.');
    fs.mkdirSync(out, {recursive: true});
    console.log(`Done: ${await thumbnail(video, name)}`);
  },
  render: async () => {
    const {video, name} = open(), file = path.join(out, `${name}.mp4`);
    fs.mkdirSync(out, {recursive: true});
    await render(video, name, file);
    if (video.thumbnail) await thumbnail(video, name);
    else ffmpeg(['-ss', String((video.cover ?? 60) / FPS), '-i', file, '-frames:v', '1', '-q:v', '2', path.join(out, `${name}-thumbnail.jpg`)]);
    const subs = subtitles(video), words = [video.title, description(video)].filter(Boolean).join('\n\n');
    if (subs) fs.writeFileSync(path.join(out, `${name}.srt`), subs);
    if (words) fs.writeFileSync(path.join(out, `${name}.txt`), `${words}\n`);
    console.log(`Done: ${file}`);
  },
  say: () => {
    if (!target) throw new KitError(HELP);
    const voice = Number(values.voice);
    if (!Number.isInteger(voice) || voice < 1 || voice > 10) throw new KitError('--voice must be a number from 1 to 10');
    if (!engineNames.includes(values.engine)) throw new KitError(`--engine must be ${engineNames.join(' or ')}`);
    const [{file}] = speak([{say: target, voice, lang: 'hi', ...(values.engine === 'chatterbox' ? {engine: 'chatterbox', speed: 1, emotion: EMOTION, take: 1} : {speed: 1.12})}]);
    fs.mkdirSync(out, {recursive: true});
    fs.copyFileSync(file, path.join(out, 'say.wav'));
    console.log(`Done: ${path.join(out, 'say.wav')}`);
  },
};
try {
  if (values.help || !commands[command]) { console.log(HELP); process.exitCode = command && !values.help ? 1 : 0; } else await commands[command]();
} catch (e) {
  if (!(e instanceof KitError)) throw e;
  console.error(e.message);
  process.exitCode = 1;
}
