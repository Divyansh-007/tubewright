"""Speaks the lines of a video, offline, with Supertonic 3 or, through chatterbox_voice.py, Chatterbox. The CLI sends a job as JSON on stdin and reads JSON from stdout."""
import hashlib, json, os, re, subprocess, sys
import numpy as np
import soundfile as sf

STEPS = 12
# Chatterbox copies the sound of a short sample. These lines, spoken by a Supertonic voice, are the sample when a video brings none.
SAMPLE = ["अरे सुनो, ये बात बहुत मज़ेदार है!", "तुम्हें पता है, अंदर क्या होता है?", "चलो, मैं आसान भाषा में समझाता हूँ।"]

def load_lexicon(path):
    with open(path, encoding="utf-8") as f:
        return {k.lower(): v for k, v in json.load(f).items() if not k.startswith("_")}

def respell(text, lexicon, voice):
    """Swaps words the voice gets wrong for a spelling it reads correctly."""
    if not lexicon: return text
    words = "|".join(re.escape(w) for w in sorted(lexicon, key=len, reverse=True))
    def swap(m):
        v = lexicon[m.group(0).lower()]
        return v if isinstance(v, str) else v.get(str(voice), v["default"])
    return re.sub(rf"(?<![A-Za-z])(?:{words})(?![A-Za-z])", swap, text, flags=re.I)

def clean(a, sr):
    """Trims silence, gives every line the same loudness and rounds off peaks."""
    loud = np.where(np.abs(a) > 0.01)[0]
    if not len(loud): raise SystemExit("The voice came back silent.")
    a = a[max(0, loud[0] - int(.06 * sr)): loud[-1] + int(.08 * sr)]
    a = a * (0.16 / np.sqrt(np.mean(a ** 2)))
    return np.where(np.abs(a) > .7, np.sign(a) * (.7 + .25 * np.tanh((np.abs(a) - .7) / .25)), a)

def tighten(a, sr, inside=True):
    """Leaves a short breath around a line and, in the computer voice, shortens long pauses inside it."""
    step = int(.01 * sr)
    loudness = np.sqrt((a[:len(a) // step * step].reshape(-1, step) ** 2).mean(axis=1))
    edge = np.where(loudness > .008)[0]
    a = a[max(0, edge[0] - 4) * step: (edge[-1] + 5) * step]
    if not inside: return a
    loudness = np.sqrt((a[:len(a) // step * step].reshape(-1, step) ** 2).mean(axis=1))
    loud = np.where(loudness > .025)[0]
    parts, start, half, fade = [], 0, 9 * step, np.linspace(0, 1, step, dtype=np.float32)
    for end, begin in zip(loud, loud[1:]):
        if begin - end <= 21: continue
        left, right = a[start: (end + 1) * step + half].copy(), (begin * step) - half
        left[-step:] *= fade[::-1]
        parts.append(left)
        a = a.copy()
        a[right: right + step] *= fade
        start = right
    return np.concatenate([*parts, a[start:]])

def tempo(a, sr, speed):
    """Speeds a line up without changing its pitch. The model itself drops syllables from short lines when asked to speak fast."""
    if speed == 1: return a
    raw = ["-f", "f32le", "-ar", str(sr), "-ac", "1"]
    r = subprocess.run(["ffmpeg", "-loglevel", "error", *raw, "-i", "-", "-af", f"atempo={speed}", *raw, "-"], input=a.astype("<f4").tobytes(), capture_output=True)
    if r.returncode: raise SystemExit(f"FFmpeg could not change the speed: {r.stderr.decode()}")
    return np.frombuffer(r.stdout, dtype="<f4")

def mouth(a, sr, fps=30):
    """How open and how wide the mouth is in each frame: loud is open, and bright sounds like "ee" are wider than dark ones like "oo"."""
    size, freq, out = 1024, np.fft.rfftfreq(1024, 1 / sr), []
    pad = np.concatenate([np.zeros(size // 2, "f4"), a, np.zeros(size, "f4")])
    for i in range(int(np.ceil(len(a) / sr * fps))):
        w = pad[int(i / fps * sr): int(i / fps * sr) + size]
        s = np.abs(np.fft.rfft(w * np.hanning(size))) ** 2
        low, mid, hiss = s[(freq > 250) & (freq < 900)].sum(), s[(freq > 1500) & (freq < 3200)].sum(), s[freq > 4000].sum()
        loud = float(np.sqrt(np.mean(w ** 2)))
        out.append([min(1, loud / .24) * (.35 if hiss > low + mid else 1), float(np.clip(.5 + .22 * np.log10((mid + 1e-6) / (low + 1e-6) * 6), 0, 1))])
    m = np.array(out)
    k = np.array([.22, .56, .22])
    m = np.stack([np.convolve(np.pad(m[:, j], 1, mode="edge"), k, "valid") for j in (0, 1)], 1)
    return [[round(float(x), 2), round(float(y), 2)] for x, y in m]

class Supertonic:
    def __init__(self, folder):
        import sherpa_onnx as so
        p = lambda n: os.path.join(folder, n)
        config = so.OfflineTtsModelConfig()
        config.supertonic = so.OfflineTtsSupertonicModelConfig(
            duration_predictor=p("duration_predictor.int8.onnx"), text_encoder=p("text_encoder.int8.onnx"),
            vector_estimator=p("vector_estimator.int8.onnx"), vocoder=p("vocoder.int8.onnx"),
            tts_json=p("tts.json"), unicode_indexer=p("unicode_indexer.bin"), voice_style=p("voice.bin"))
        config.num_threads = min(4, os.cpu_count() or 1)
        self.so, self.tts = so, so.OfflineTts(so.OfflineTtsConfig(model=config))

    def speak(self, text, voice, lang):
        g = self.so.GenerationConfig()
        g.sid, g.speed, g.num_steps, g.extra = voice - 1, 1.0, STEPS, {"lang": lang}
        r = self.tts.generate(text, g)
        return np.array(r.samples, dtype=np.float32), r.sample_rate

def fingerprint(path):
    with open(path, "rb") as f: return hashlib.sha256(f.read()).hexdigest()

def main():
    job = json.load(sys.stdin)
    os.makedirs(job["cache"], exist_ok=True)
    lexicon = {**load_lexicon(job["lexicon"]), **{k.lower(): v for k, v in job.get("say_as", {}).items()}}
    engine, out, todo = None, [], {}
    at = lambda key: os.path.join(job["cache"], hashlib.sha256(key).hexdigest()[:16] + ".wav")
    for l in job["lines"]:
        if l.get("engine") != "chatterbox": continue
        if not l.get("sample"):
            l["sample"] = os.path.join(job["cache"], f"sample-{l['voice']}.wav")
            if not os.path.exists(l["sample"]):
                engine = engine or Supertonic(job["model"])
                said = [engine.speak(t, l["voice"], "hi") for t in SAMPLE]
                sf.write(l["sample"], np.concatenate([tighten(clean(a, sr), sr) for a, sr in said]), said[0][1])
        l["text"] = respell(l["say"], lexicon, l["voice"])
        raw = at(json.dumps(["chatterbox", fingerprint(l["sample"]), l["emotion"], l["take"], l["lang"], l["text"]]).encode())
        l["raw"] = raw[:-4] + "-raw.wav"
        if not os.path.exists(l["raw"]): todo[l["raw"]] = {k: l[k] for k in ("text", "lang", "sample", "emotion", "take")} | {"file": l["raw"]}
    if todo:
        lines = sorted(todo.values(), key=lambda t: t["sample"])
        r = subprocess.run([job["chatterbox"]["python"], os.path.join(os.path.dirname(os.path.abspath(__file__)), "chatterbox_voice.py")], input=json.dumps({"model": job["chatterbox"]["model"], "lines": lines}).encode(), stdout=subprocess.DEVNULL, env={**os.environ, "HF_HUB_OFFLINE": "1", "TQDM_DISABLE": "1"})
        if r.returncode: raise SystemExit("Chatterbox stopped before it was done.")
    for l in job["lines"]:
        if l.get("audio"):
            a, sr = sf.read(l["audio"], dtype="float32")
            a = a if a.ndim == 1 else a.mean(axis=1)
            with open(l["audio"], "rb") as f: key = f.read()
        elif l.get("raw"):
            a, sr = sf.read(l["raw"], dtype="float32")
            key = f"{os.path.basename(l['raw'])} {l['speed']}".encode()
        else:
            text = respell(l["say"], lexicon, l["voice"])
            key = json.dumps(["supertonic-3", "tempo", STEPS, l["voice"], l["speed"], l["lang"], text]).encode()
        path = at(key)
        if not os.path.exists(path):
            if l.get("raw"): a = tempo(a, sr, l["speed"])
            elif not l.get("audio"):
                engine = engine or Supertonic(job["model"])
                a, sr = engine.speak(text, l["voice"], l["lang"])
                a = tempo(a, sr, l["speed"])
            sf.write(path + ".tmp", clean(a, sr), sr, format="WAV")
            os.replace(path + ".tmp", path)
        tight = path[:-4] + "-tight.wav"
        if not os.path.exists(tight):
            a, sr = sf.read(path, dtype="float32")
            sf.write(tight + ".tmp", tighten(a, sr, not l.get("audio")), sr, format="WAV")
            os.replace(tight + ".tmp", tight)
        path = tight
        i = sf.info(path)
        out.append({"file": path, "sec": i.frames / i.samplerate, "mouth": mouth(sf.read(path, dtype="float32")[0], i.samplerate)})
    print(json.dumps(out))

if __name__ == "__main__":
    main()
