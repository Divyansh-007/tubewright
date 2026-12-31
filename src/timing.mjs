// Works out all timings from the spoken lines. 30 frames = 1 second.
import {KitError} from './paths.mjs';

export const FPS = 30;
const GAP = 2, START = 2, END = 2; // Frames between lines, and at the start and end of a scene. Longer gaps feel like dead air.

// spoken: one {file, sec} per voice line, in order.
export const applyTiming = (source, spoken) => {
  const video = structuredClone(source);
  let n = 0;
  video.scenes.forEach((s, i) => {
    let t = START;
    s.voice = (s.voice ?? []).map((l) => {
      const {file, sec, mouth} = spoken[n++];
      const at = t + (l.pause ?? 0), len = Math.ceil(sec * FPS);
      t = at + len + GAP;
      return {...l, at, len, sec, file, mouth};
    });
    // "v2" means: when voice line 2 starts (counting from 0). "v2+10" is 10 frames later.
    const fix = (o) => {
      for (const [k, v] of Object.entries(o)) {
        if (k === 'voice') continue;
        if (v && typeof v === 'object') fix(v);
        else if (typeof v === 'string' && /(^at|^tap|At)$/.test(k)) {
          const m = v.match(/^v(\d+)([+-]\d+)?$/);
          if (!m || !s.voice[m[1]]) throw new KitError(`Scene ${i + 1}: "${k}": "${v}" is not a voice line in this scene. Use v0, v1+12 or a number.`);
          o[k] = s.voice[m[1]].at + Number(m[2] ?? 0);
        }
      }
    };
    fix(s);
    s.seconds ??= {chapter: 2.5, end: 12}[s.type];
    if (!s.voice.length && !s.frames && !s.seconds) throw new KitError(`Scene ${i + 1} needs "voice" lines or a length in "seconds".`);
    // The scene lasts as long as the voice, or "seconds" if that is longer.
    s.frames ??= Math.max(s.voice.length ? t + (s.hold ?? END) : 0, Math.round((s.seconds ?? 0) * FPS));
  });
  return video;
};
export const totalFrames = (video) => video.scenes.reduce((a, s) => a + s.frames, 0);
