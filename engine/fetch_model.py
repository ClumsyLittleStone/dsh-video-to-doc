"""Download the ASR models used by video2doc into a local data directory.

Usage:
  python fetch_model.py --kind whisper    --dest ~/.dsh-video-to-doc/models/whisper-turbo
  python fetch_model.py --kind sensevoice --dest ~/.dsh-video-to-doc/models/sv

The default endpoint is the China-friendly Hugging Face mirror; pass
--endpoint https://huggingface.co for the origin.
"""
import argparse
import os
import sys
import time
import urllib.request

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36"

WHISPER_REPO = "deepdml/faster-whisper-large-v3-turbo-ct2"
WHISPER_FILES = [
    "config.json",
    "model.bin",
    "tokenizer.json",
    "vocabulary.json",
    "preprocessor_config.json",
]

SV_REPO = "csukuangfj/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-2024-07-17"
SV_FILES = ["model.int8.onnx", "tokens.txt", "LICENSE", "README.md"]


def download(url, dst):
    if os.path.exists(dst) and os.path.getsize(dst) > 0:
        print(f"skip {os.path.basename(dst)}")
        return
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    part = dst + ".part"
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    started = time.time()
    with urllib.request.urlopen(req, timeout=120) as response, open(part, "wb") as handle:
        total = int(response.headers.get("Content-Length") or 0)
        written = 0
        while True:
            chunk = response.read(1 << 20)
            if not chunk:
                break
            handle.write(chunk)
            written += len(chunk)
            if written // (50 << 20) != (written - len(chunk)) // (50 << 20):
                total_text = f"{total / 1e6:.0f} MB" if total else "?"
                print(f"  {os.path.basename(dst)}: {written / 1e6:.0f}/{total_text}", flush=True)
    os.replace(part, dst)
    print(f"ok {os.path.basename(dst)}: {os.path.getsize(dst) / 1e6:.1f} MB in {time.time() - started:.0f}s")


def fetch_whisper(dest, base):
    for name in WHISPER_FILES:
        download(base + name, os.path.join(dest, name))
    if not os.path.exists(os.path.join(dest, "model.bin")):
        raise SystemExit("Whisper model.bin missing after download")
    print(f"whisper model ready: {dest}")


def fetch_sensevoice(dest, base):
    for name in SV_FILES:
        download(base + name, os.path.join(dest, name))
    if not os.path.exists(os.path.join(dest, "tokens.txt")):
        raise SystemExit("SenseVoice tokens.txt missing after download")
    if not os.path.exists(os.path.join(dest, "model.int8.onnx")):
        raise SystemExit("SenseVoice model.int8.onnx missing after download")
    print(f"sensevoice model ready: {dest}")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--kind", choices=["whisper", "sensevoice"], required=True)
    parser.add_argument("--dest", required=True)
    parser.add_argument("--endpoint", default="https://hf-mirror.com")
    args = parser.parse_args()

    dest = os.path.abspath(os.path.expanduser(args.dest))
    if args.kind == "whisper":
        base = f"{args.endpoint.rstrip('/')}/{WHISPER_REPO}/resolve/main/"
        fetch_whisper(dest, base)
    else:
        base = f"{args.endpoint.rstrip('/')}/{SV_REPO}/resolve/main/"
        fetch_sensevoice(dest, base)


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        print(f"download failed: {type(error).__name__}: {error}", file=sys.stderr)
        sys.exit(1)
