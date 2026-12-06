"""Transcribe one 16k mono wav with sherpa-onnx SenseVoice, splitting on silence.

Output: JSON list of {start, end, text}
Usage: python transcribe.py <wav> <model_dir> <out.json> [--threads N]
"""
import json
import os
import sys
import time
import wave

import numpy as np
import sherpa_onnx


def read_wav(path):
    with wave.open(path, "rb") as w:
        assert w.getframerate() == 16000, f"expected 16k, got {w.getframerate()}"
        assert w.getnchannels() == 1, "expected mono"
        data = w.readframes(w.getnframes())
    return np.frombuffer(data, dtype=np.int16).astype(np.float32) / 32768.0


def segments(samples, sr=16000, frame=0.02, silence_db=-38.0, min_silence=0.35, max_len=25.0):
    """Split on silence using short-term RMS; returns list of (start_sec, end_sec)."""
    hop = int(sr * frame)
    n = len(samples) // hop
    if n == 0:
        return []
    frames = samples[: n * hop].reshape(n, hop)
    rms = np.sqrt(np.mean(frames ** 2, axis=1) + 1e-12)
    db = 20 * np.log10(rms + 1e-12)
    voiced = db > silence_db

    min_sil_frames = int(min_silence / frame)
    max_frames = int(max_len / frame)

    out = []
    start = None
    silent_run = 0
    for i, v in enumerate(voiced):
        if v:
            if start is None:
                start = i
            silent_run = 0
            if i - start >= max_frames:
                out.append((start, i))
                start = i
        else:
            if start is not None:
                silent_run += 1
                if silent_run >= min_sil_frames:
                    out.append((start, i - silent_run))
                    start = None
                    silent_run = 0
    if start is not None:
        out.append((start, len(voiced)))
    return [(a * frame, b * frame) for a, b in out]


def main():
    wav, model_dir, out_json = sys.argv[1], sys.argv[2], sys.argv[3]
    threads = 8
    if "--threads" in sys.argv:
        threads = int(sys.argv[sys.argv.index("--threads") + 1])
    lang = "zh"
    if "--lang" in sys.argv:
        lang = sys.argv[sys.argv.index("--lang") + 1]

    model = os.path.join(model_dir, "model.int8.onnx")
    if not os.path.exists(model):
        model = os.path.join(model_dir, "model.onnx")
    tokens = os.path.join(model_dir, "tokens.txt")

    t0 = time.time()
    rec = sherpa_onnx.OfflineRecognizer.from_sense_voice(
        model=model, tokens=tokens, num_threads=threads, use_itn=True, language=lang,
    )
    print(f"model loaded in {time.time()-t0:.1f}s", flush=True)

    samples = read_wav(wav)
    segs = segments(samples)
    audio_len = len(samples) / 16000
    print(f"audio {audio_len:.1f}s -> {len(segs)} segments", flush=True)

    results = []
    t1 = time.time()
    for i, (a, b) in enumerate(segs):
        chunk = samples[int(a * 16000): int(b * 16000)]
        s = rec.create_stream()
        s.accept_waveform(16000, chunk)
        rec.decode_stream(s)
        text = s.result.text.strip()
        if text:
            results.append({"start": round(a, 2), "end": round(b, 2), "text": text})
        if (i + 1) % 10 == 0:
            print(f"  {i+1}/{len(segs)}  {time.time()-t1:.0f}s", flush=True)

    with open(out_json, "w", encoding="utf-8") as f:
        json.dump(results, f, ensure_ascii=False, indent=1)

    total_t = time.time() - t1
    print(f"done: {len(results)} segs, {total_t:.0f}s (x{audio_len/max(total_t,1e-9):.1f} realtime)")


if __name__ == "__main__":
    main()
