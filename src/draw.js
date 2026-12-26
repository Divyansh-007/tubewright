// Draws one frame of the whole video, in the style the video or the scene asks for.
import * as chalk from './styles/chalk.js';
import * as code from './styles/code.js';
import * as big from './styles/big.js';
import * as cartoon from './styles/cartoon.js';
import * as notebook from './styles/notebook.js';
import * as wideBig from './wide/big.js';
import * as wideCartoon from './wide/cartoon.js';
import * as wideNotebook from './wide/notebook.js';
import {clip} from './clip.js';
import {esc} from './styles/kit.js';

export const styles = {short: {chalk, code, big, cartoon, notebook}, wide: {big: wideBig, cartoon: wideCartoon, notebook: wideNotebook}};

// The host fills the usual place of the handle in an upright video, so it moves to the top.
const corner = 'top:232px;left:80px;font-size:34px', outline = ';-webkit-text-stroke:10px #1c120d;paint-order:stroke fill';

export const drawFrame = (video, frame) => {
  let f = Math.max(0, frame), i = 0;
  while (i < video.scenes.length - 1 && f >= video.scenes[i].frames) f -= video.scenes[i++].frames;
  const wide = video.format === 'wide', s = {headline: video.headline, place: video.place, hostLook: video.hostLook, first: i === 0, ...video.scenes[i]}, style = styles[wide ? 'wide' : 'short'][s.style ?? video.style ?? 'cartoon'];
  const isClip = s.type === 'clip', inner = isClip ? clip(s, f, wide) : style.types[s.type](s, f);
  const spot = isClip ? `${wide ? 'top:26px;left:44px' : 'top:1450px;left:60px'};font-family:Anton;font-weight:400;font-size:38px${outline}` : !wide && (s.host || s.type === 'screen') ? corner + (style === cartoon ? outline : '') : style.handle ?? 'top:1450px;left:90px;font-size:36px';
  return `<div style="position:absolute;inset:0;overflow:hidden;background:${isClip ? 'none' : style.background};${style.text}">${inner}${video.handle ? `<div style="position:absolute;${spot};color:${isClip ? '#fff' : style.dim(f, s)}">${esc(video.handle)}</div>` : ''}</div>`;
};
