// Runs HyperFrames from node_modules, with its usage reporting switched off.
import {spawn} from 'node:child_process';
import path from 'node:path';
import {KitError, root} from './paths.mjs';

export const hyperframes = (args, {quiet = false} = {}) => new Promise((done, fail) => {
  const bin = path.join(root, 'node_modules', 'hyperframes', 'bin', 'hyperframes.mjs');
  // The kit decides how many renders run at once, so HyperFrames' own queue is off.
  const env = {...process.env, HYPERFRAMES_NO_TELEMETRY: '1', HYPERFRAMES_SKIP_SKILLS: '1', HYPERFRAMES_RENDER_LOCK: 'off'};
  const p = spawn(process.execPath, [bin, ...args], {env, stdio: quiet ? ['ignore', 'pipe', 'pipe'] : 'inherit'});
  let log = '';
  for (const s of [p.stdout, p.stderr]) s?.on('data', (d) => { log = (log + d).slice(-6000); });
  p.on('error', fail);
  p.on('close', (code) => code === 0 ? done() : fail(new KitError(`HyperFrames stopped.${quiet ? `\n${log.slice(-3000)}` : ''}`)));
});
