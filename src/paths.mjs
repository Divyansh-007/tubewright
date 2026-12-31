// Where things live, and the error that is shown to people without a stack trace.
import path from 'node:path';
import {fileURLToPath} from 'node:url';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const home = path.join(root, '.tube');
export const modelDir = path.join(home, 'models', 'sherpa-onnx-supertonic-3-tts-int8-2026-05-11');
export const python = path.join(home, 'venv', 'bin', 'python');
// Chatterbox is the second, more natural voice. It is large, so it is only installed when asked for.
export const chatterbox = {model: path.join(home, 'models', 'chatterbox-multilingual'), python: path.join(home, 'chatterbox', 'bin', 'python')};
export class KitError extends Error {}
