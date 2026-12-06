# Video transcript extraction

Turn Douyin, Rednote, Bilibili and Toutiao links, or local recordings, into **timestamped Markdown transcripts**. Open it from the left sidebar entry **Video transcript extraction**.

The first release supports **Windows 10/11**. The plugin bundles a compact engine; the first run creates a private Python environment, installs dependencies and downloads one ASR model. After that, extraction runs locally.

## What it does

- Paste a video link or a local file and click **Start extraction**.
- Stages: fetch media → convert audio → transcribe → write Markdown.
- Preview the transcript, copy the text or path, and open the output folder.
- Keeps spoken repeats and fillers; only sentence breaks and punctuation are added.

Extraction itself costs **0 tokens**: download, ffmpeg, Whisper/SenseVoice and Markdown never call an LLM. Tokens are spent only if you send the review prompt to the agent.

## First-run setup

1. Open the sidebar entry.
2. Click **Prepare engine** and choose:
   - **Whisper**: about 1.5GB, quality first;
   - **SenseVoice**: about 230MB, faster.
3. Wait for dependencies and the model (5–15 minutes).
4. When the status says **Engine ready**, start extracting.

Python 3.11+ is required. The plugin creates `~\.dsh-video-to-doc\venv`; it does not modify the system Python. ffmpeg is provided by the `imageio-ffmpeg` wheel.

## Usage

1. Paste a link or the whole share text; the link and title are extracted automatically. For local recordings, enter the full path.
2. No title field: the title is generated as `Platform-Title` (local: `Local-filename`) and shown at the top of the result; set the part number for multi-part Bilibili links.
3. Click **Start extraction**.
4. Preview the result; **Review in chat** opens a new draft with the review prompt.

## Platforms

| Platform | Support | Requirement |
|---|---|---|
| Bilibili | Direct link | None |
| Toutiao | Direct link | None |
| Rednote | Cookie | `cookies\xhs.txt` |
| Douyin | Cookie + Edge | `cookies\douyin.json` |
| Local recording | Pick a file | None |
| WeChat Channels | Not supported | Record the screen and use a local file |

Cookies are one-time: install the J2TEAM Cookies extension in Edge, export JSON, and put it in the data directory's `cookies\` folder. Douyin uses the JSON directly; Rednote must be converted with `engine\json2netscape.py`.

## Data directory and privacy

Default: `~\.dsh-video-to-doc\`

```
venv\      private Python environment
models\    Whisper / SenseVoice models
work\      intermediate audio, wav, transcript JSON
output\    final .md files
cookies\   platform cookies
logs\      full failure logs
```

- Audio, transcripts and cookies stay local and are never uploaded.
- The plugin contacts a platform only to download a video, and the Hugging Face endpoint only to download a model.
- No telemetry; no reads outside the data directory except the local video you choose.
- The data directory is not part of the npm package.

## Configuration

- `dataDir`: default `~\.dsh-video-to-doc`.
- `pythonPath`: auto-detected when empty.
- `hfEndpoint`: default `https://hf-mirror.com`; use `https://huggingface.co` outside China.
- `pipIndex`: optional pip mirror.

## Limits

- Windows 10/11 only in the first release.
- Douyin uses Playwright + Edge.
- WeChat Channels has no public page; record the screen.
- Formula-heavy lectures have weak terminology accuracy; treat the transcript as an index.
- One task at a time.
- Task state lives in the Host process and is not restored after a DSH restart.

## Troubleshooting

Look for `✗ Failed at: …` in the log to identify the stage:

| Stage | Common cause |
|---|---|
| Fetch / download | dead link, expired cookie, platform risk control |
| Convert audio | corrupt file or not media |
| Transcribe | missing model or low memory |
| Write Markdown | output not writable or disk full |

Full logs are in the data directory's `logs\` folder. The status panel lists missing Python, dependencies, models or cookies.
