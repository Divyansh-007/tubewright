"""Mixes the sound of a whole video: voice, effects, clip sound and music. Reads a job as JSON on stdin and writes one WAV file."""
import json, subprocess, sys
import numpy as np
import soundfile as sf

RATE = 48000
LOUD, PEAK = 10 ** (-17 / 20), 0.89  # The loudness aimed for while someone speaks, and the highest peak allowed.

def read(path, start=0, sec=None):
    cut = (["-ss", str(start)] if start else []) + (["-t", str(sec)] if sec else [])
    r = subprocess.run(["ffmpeg", "-loglevel", "error", *cut, "-i", path, "-vn", "-f", "f32le", "-ar", str(RATE), "-ac", "2", "-"], capture_output=True)
    if r.returncode: raise SystemExit(f"FFmpeg could not read {path}: {r.stderr.decode()}")
    return np.frombuffer(r.stdout, dtype="<f4").reshape(-1, 2)

def ends(a, sec=.02):
    """Fades both ends of a sound a little, so that a cut never clicks."""
    n = min(int(sec * RATE), len(a) // 2)
    if not n: return a
    a, up = a.copy(), np.linspace(0, 1, n, dtype=np.float32)[:, None]
    a[:n] *= up
    a[-n:] *= up[::-1]
    return a

def main():
    job = json.load(sys.stdin)
    total = round(job["sec"] * RATE)
    out, voice, heard = np.zeros((total, 2), np.float32), np.zeros(total, np.float32), {}
    for x in job["items"]:
        key = (x["file"], x.get("start", 0), x.get("sec"))
        if key not in heard: heard[key] = read(*key)
        a, at = heard[key] * x.get("volume", 1), round(x["at"] * RATE)
        if x["kind"] != "voice": a = ends(a)
        a = a[: max(0, total - at)]
        out[at: at + len(a)] += a
        if x["kind"] == "voice": voice[at: at + len(a)] = 1
    if job.get("music"):
        m = read(job["music"]["file"])
        m = np.tile(m, (total // len(m) + 1, 1))[:total]
        # Music drops to 40% under the voice, and takes a third of a second to do it.
        n = RATE // 3
        sums = np.cumsum(np.concatenate([np.zeros(n), voice, np.zeros(n)]))
        duck = 1 - .6 * np.clip((sums[n:] - sums[:-n])[n // 2: n // 2 + total] / n, 0, 1)
        fade = np.minimum(1, np.minimum(np.arange(total) / RATE, np.arange(total)[::-1] / (2 * RATE)))
        out += (m * (job["music"].get("volume", .12) * duck * fade)[:, None]).astype(np.float32)
    part = out[voice > 0] if voice.any() else out
    level = np.sqrt(np.mean(part ** 2)) if len(part) else 0
    if level > 1e-4: out *= min(4, LOUD / level)
    # Rounds off anything above the peak limit instead of cutting it flat.
    knee = PEAK * .8
    big = np.abs(out) > knee
    out[big] = np.sign(out[big]) * (knee + (PEAK - knee) * np.tanh((np.abs(out[big]) - knee) / (PEAK - knee)))
    sf.write(job["out"], out, RATE, subtype="PCM_16")

if __name__ == "__main__":
    main()
