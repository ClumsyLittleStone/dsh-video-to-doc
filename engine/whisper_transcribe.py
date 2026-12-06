"""Transcribe a 16k mono wav with faster-whisper (CTranslate2, CPU int8).

Usage: python whisper_transcribe.py <wav> <model_dir> <out.json> [--lang zh] [--threads 8]
"""
import json
import sys
import time
import wave

import numpy as np
from faster_whisper import WhisperModel


def read_wav_16k(path):
    with wave.open(path, "rb") as w:
        assert w.getframerate() == 16000
        data = w.readframes(w.getnframes())
    return np.frombuffer(data, dtype=np.int16).astype(np.float32) / 32768.0


def main():
    wav, model_dir, out_json = sys.argv[1], sys.argv[2], sys.argv[3]
    lang = None
    if "--lang" in sys.argv:
        lang = sys.argv[sys.argv.index("--lang") + 1]
    threads = 8
    if "--threads" in sys.argv:
        threads = int(sys.argv[sys.argv.index("--threads") + 1])
    prompt = None
    if "--prompt" in sys.argv:
        prompt = sys.argv[sys.argv.index("--prompt") + 1]

    t0 = time.time()
    model = WhisperModel(model_dir, device="cpu", compute_type="int8", cpu_threads=threads)
    print(f"model loaded in {time.time()-t0:.1f}s", flush=True)

    t1 = time.time()
    samples = read_wav_16k(wav)
    segments, info = model.transcribe(
        samples,
        language=lang,
        beam_size=5,
        vad_filter=True,
        vad_parameters={"min_silence_duration_ms": 500},
        condition_on_previous_text=False,
        initial_prompt=prompt,
    )
    print(f"language={info.language} p={info.language_probability:.2f}", flush=True)

    out = []
    for seg in segments:
        text = seg.text.strip()
        if text:
            out.append({"start": round(seg.start, 2), "end": round(seg.end, 2), "text": text})
        if len(out) % 20 == 0:
            print(f"  {len(out)} segs @ {seg.end:.0f}s", flush=True)

    with open(out_json, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    dur = out[-1]["end"] if out else 0
    print(f"done: {len(out)} segs, {time.time()-t1:.0f}s (x{dur/max(time.time()-t1,1e-9):.1f} realtime)")


if __name__ == "__main__":
    main()
