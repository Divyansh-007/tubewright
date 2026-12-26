// The words that go with a video: subtitles, chapters and the description, in the forms YouTube reads.
import {unstarred} from './styles/kit.js';
import {FPS} from './timing.mjs';

const pad = (n, w = 2) => String(n).padStart(w, '0');
const stamp = (sec) => { const ms = Math.round(sec * 1000), s = Math.floor(ms / 1000); return `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)},${pad(ms % 1000, 3)}`; };
const clock = (sec) => { const s = Math.floor(sec), h = Math.floor(s / 3600); return `${h ? `${h}:` : ''}${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`; };

// Every spoken line that has a caption.
export const subtitles = (video) => {
  let from = 0;
  const lines = video.scenes.flatMap((s) => { const start = from; from += s.frames; return s.voice.filter((v) => v.show).map((v) => ({from: (start + v.at) / FPS, to: (start + v.at + v.len) / FPS, text: unstarred(v.show)})); });
  return lines.map((l, i) => `${i + 1}\n${stamp(l.from)} --> ${stamp(l.to)}\n${l.text}\n`).join('\n');
};

// A chapter starts at every chapter card and at every scene with "chapter". The first always starts at zero.
export const chapters = (video) => {
  let from = 0;
  const list = [];
  for (const s of video.scenes) {
    const name = s.chapter ?? (s.type === 'chapter' ? s.title : undefined);
    if (name) list.push({sec: from / FPS, name});
    from += s.frames;
  }
  if (list.length && list[0].sec > 0) list.unshift({sec: 0, name: video.opening ?? 'Shuruaat'});
  return list;
};
export const checkChapters = (video) => {
  const list = chapters(video), end = video.scenes.reduce((a, s) => a + s.frames, 0) / FPS, errors = [];
  if (!list.length) return errors;
  if (list.length < 3) errors.push(`YouTube needs at least 3 chapters, this has ${list.length}`);
  list.forEach((c, i) => { const len = (list[i + 1]?.sec ?? end) - c.sec; if (len < 10) errors.push(`chapter "${c.name}" lasts ${len.toFixed(1)}s, YouTube needs 10s or more`); });
  return errors;
};

export const description = (video) => {
  const list = chapters(video);
  return [video.description, list.length && list.map((c) => `${clock(c.sec)} ${c.name}`).join('\n'), video.sources?.length && `Sources:\n${video.sources.join('\n')}`, video.hashtags].filter(Boolean).join('\n\n');
};
