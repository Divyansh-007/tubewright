// One-time setup: a private Python folder, the voice model and the browser that draws the frames. Everything goes in .tube/.
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {Readable} from 'node:stream';
import {pipeline} from 'node:stream/promises';
import {KitError, home, modelDir, python, root} from './paths.mjs';
import {hyperframes} from './hyperframes.mjs';

const MODEL = `https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/${path.basename(modelDir)}.tar.bz2`;
const SHA256 = '82fa96f91c4ef8abaae3a14a3f4153facf88bed821d1f7331cec2700f432c427';
const run = (cmd, args) => { const r = spawnSync(cmd, args, {stdio: 'inherit'}); if (r.status !== 0) throw new KitError(`This step failed: ${cmd} ${args.join(' ')}`); };
const has = (cmd, args) => spawnSync(cmd, args, {stdio: 'ignore'}).status === 0;

export const setup = async () => {
  if (!has('ffmpeg', ['-version'])) throw new KitError('FFmpeg is missing. On a Mac: brew install ffmpeg');
  if (!fs.existsSync(python)) {
    const good = 'import sys; sys.exit(0 if (3,10) <= sys.version_info < (3,15) else 1)';
    const py = ['python3.13', 'python3.12', 'python3.11', 'python3.10', 'python3'].find((p) => has(p, ['-c', good]));
    if (!py) throw new KitError('Python 3.10 or newer is missing. On a Mac: brew install python@3.13');
    console.log('Making a private Python folder...');
    run(py, ['-m', 'venv', path.join(home, 'venv')]);
  }
  run(python, ['-m', 'pip', 'install', '--quiet', '--disable-pip-version-check', '-r', path.join(root, 'requirements.txt')]);
  if (!fs.existsSync(modelDir)) {
    console.log('Downloading the Supertonic 3 voice (about 130 MB).');
    console.log('Its licence, OpenRAIL-M, allows commercial use but bans some uses, such as impersonating people. See THIRD_PARTY.md.');
    fs.mkdirSync(path.dirname(modelDir), {recursive: true});
    const file = `${modelDir}.tar.bz2`;
    const res = await fetch(MODEL);
    if (!res.ok) throw new KitError(`The voice download failed (${res.status}). Try again later.`);
    await pipeline(Readable.fromWeb(res.body), fs.createWriteStream(file));
    const sum = createHash('sha256').update(fs.readFileSync(file)).digest('hex');
    if (sum !== SHA256) { fs.rmSync(file); throw new KitError('The voice download is damaged or has changed. Nothing was installed.'); }
    const tmp = path.join(path.dirname(modelDir), 'unpack');
    fs.rmSync(tmp, {recursive: true, force: true});
    fs.mkdirSync(tmp);
    run('tar', ['-xjf', file, '-C', tmp]);
    fs.renameSync(path.join(tmp, path.basename(modelDir)), modelDir);
    fs.rmSync(tmp, {recursive: true});
    fs.rmSync(file);
  }
  await hyperframes(['browser', 'ensure']);
  console.log('Setup is done. Try: npm run tube -- render examples/stale-cache.json');
};
