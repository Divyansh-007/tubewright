// Runs in the page. HyperFrames asks for a moment in time, and this draws that frame.
import {drawFrame} from './draw.js';
import {drawThumb} from './thumb.js';
const video = JSON.parse(document.getElementById('video').textContent);
const stage = document.getElementById('stage');
// Your own pictures sit under the drawing. Each shows during its scene and slowly grows.
const pictures = [...document.querySelectorAll('.picture')];
const draw = (sec) => {
  const frame = Math.round(sec * 30);
  stage.innerHTML = video.drawing === 'thumb' ? drawThumb(video) : drawFrame(video, frame);
  for (const p of pictures) {
    const f = frame - Number(p.dataset.from), n = Number(p.dataset.frames);
    p.style.visibility = f >= 0 && f < n ? 'visible' : 'hidden';
    p.firstElementChild.style.transform = `scale(${1 + .06 * Math.max(0, Math.min(1, f / n))})`;
  }
};
window.addEventListener('hf-seek', (e) => draw(Number(e.detail?.time) || 0));
draw(window.__hfThreeTime ?? 0);
Promise.all(['700 40px Kalam', '700 40px "Fira Code"', '400 40px Anton', '700 40px "Baloo 2"'].map((font) => document.fonts.load(font, 'A₹'))).then(() => draw(window.__hfThreeTime ?? 0));
