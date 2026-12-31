"""Speaks lines with Chatterbox Multilingual, offline. voice.py sends a job as JSON on stdin. Runs in its own Python folder, because it needs other versions."""
import json, logging, os, sys, warnings
import numpy as np

REPO, REVISION = "ResembleAI/chatterbox", "5bb1f6ee58e50c3b8d408bc82a6d3740c2db6e18"
FILES = ["ve.pt", "t3_mtl23ls_v2.safetensors", "s3gen.pt", "grapheme_mtl_merged_expanded_v1.json"]
FRAME = 25    # Speech frames in a second.
AFTER = 20    # Frames the model may add once it has read the whole text.
TRIES = 4     # Takes to try when the model loses its place in the text.

def longest(text):
    """More frames than anyone needs to say this text. Past it, the model is making things up."""
    return int(FRAME * (len(text) / 9 + 1))

def cut_tail(a, sr, read_at):
    """The model sometimes goes on with made-up sounds. Ends the line at the first quiet moment after the text has been read."""
    step = sr // 100
    loudness = np.sqrt((a[:len(a) // step * step].reshape(-1, step) ** 2).mean(axis=1))
    loud = loudness > loudness.max() * 10 ** (-28 / 20)
    start = max(0, int((read_at - 2) * 100 / FRAME))
    for i in range(start, len(loud) - 12):
        if not loud[i:i + 12].any(): return a[: (i + 6) * step]
    return a

def main():
    job = json.load(sys.stdin)
    if job.get("download"):
        from huggingface_hub import snapshot_download
        snapshot_download(REPO, revision=REVISION, allow_patterns=FILES, local_dir=job["model"])
        import spacy_pkuseg
        spacy_pkuseg.pkuseg(model_name="spacy_ontonotes")    # A word list that Chatterbox would otherwise fetch when it first speaks.
        return
    warnings.filterwarnings("ignore")
    logging.disable(logging.ERROR)
    import soundfile as sf, torch
    from chatterbox.models.t3.inference.alignment_stream_analyzer import AlignmentStreamAnalyzer as Analyzer
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS
    device = "cuda" if torch.cuda.is_available() else "cpu"
    seen, step = {}, Analyzer.step
    def watch(self, logits, next_token=None):
        logits = step(self, logits, next_token)
        seen["read_at"] = self.completed_at
        done = self.completed_at is not None and self.curr_frame_pos > self.completed_at + AFTER
        if done or self.curr_frame_pos > seen["limit"]:
            logits = torch.full_like(logits, -2. ** 15)
            logits[..., self.eos_idx] = 2. ** 15
        return logits
    Analyzer.step = watch
    model, sample = ChatterboxMultilingualTTS.from_local(job["model"], device), None
    for l in job["lines"]:
        if l["sample"] != sample:
            model.prepare_conditionals(l["sample"], exaggeration=l["emotion"])
            sample = l["sample"]
        for n in range(TRIES):
            torch.manual_seed(l["take"] + 1000 * n)
            seen.update(limit=longest(l["text"]), read_at=None)
            a = model.generate(l["text"], l["lang"], exaggeration=l["emotion"], cfg_weight=.4).squeeze().numpy()
            if seen["read_at"] is not None: break
        else: raise SystemExit(f"Chatterbox could not say this line clearly: {l['text']}\nRespell it, or add \"take\": 2 to the line.")
        a = cut_tail(a, model.sr, seen["read_at"])
        sf.write(l["file"] + ".tmp", a, model.sr, format="WAV")
        os.replace(l["file"] + ".tmp", l["file"])
        print(f"Spoke: {l['text']}", file=sys.stderr, flush=True)

if __name__ == "__main__":
    main()
