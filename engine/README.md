# video2doc engine

The Python half of the plugin. It is copied into the npm package but never imports the Harness; the Host calls it with fixed argv arrays.

## Scripts

| File | Purpose |
|---|---|
| `video2doc.py` | Orchestrates download → wav → ASR → Markdown |
| `bili_audio.py` | Bilibili wbi-signed audio API |
| `xhs_fetch.py` | Rednote note page → video URL (cookie file) |
| `douyin_browser.py` | Douyin video via Playwright + system Edge |
| `whisper_transcribe.py` | faster-whisper transcription |
| `transcribe.py` | SenseVoice (sherpa-onnx) transcription |
| `make_md.py` | Merge segments into whole sentences and write Markdown |
| `errlog.py` | Short failure report and full log |
| `fetch_model.py` | Download Whisper / SenseVoice models |
| `json2netscape.py` | Convert an exported cookie JSON to Netscape format |

## Data directory

All work happens under `VTD_DATA_DIR` (default `~/.dsh-video-to-doc`):

```
work/    intermediate audio, wav, segment JSON
output/  final Markdown
models/  whisper-turbo/ or sv/
logs/    full stage logs
```

## Dependencies

`requirements.txt` is the base runtime. `requirements-sensevoice.txt` adds `sherpa-onnx` and is used only when the user chooses SenseVoice. Versions are pinned so pip's resolver stays fast on Windows.

## Manual run

```powershell
$env:VTD_DATA_DIR = "C:\tmp\vtd-data"
python video2doc.py "C:\path\to\sample.wav" --format md --engine sensevoice --title "sample"
```

Models must already exist under `VTD_DATA_DIR\models`. The plugin's first-run setup creates the venv and downloads the chosen model.
