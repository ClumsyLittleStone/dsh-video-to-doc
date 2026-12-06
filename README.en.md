# dsh-video-to-doc

> **Use only content you own, have permission to use, or may lawfully use.** Follow each platform's terms and copyright law. This plugin does not provide DRM circumvention, watermark removal, bulk copying or automated crawling; it processes one item at a time. It is free and non-commercial; do not turn it into a paid download or data-collection service.

A DeepSeek Harness plugin that adds a **Video transcript extraction** entry to the left sidebar. Turn Douyin, Rednote, Bilibili and Toutiao links, or local recordings, into timestamped Markdown transcripts.

- Bundled engine: one first-run setup, then everything runs locally.
- **0 tokens for extraction**: download, ffmpeg, Whisper/SenseVoice and Markdown never call an LLM.
- Keeps spoken repeats and fillers; only sentence breaks and punctuation are added.
- Fixed scripts, argv arguments, same-origin API, and a data directory that is not part of the npm package.

## Requirements

- Windows 10/11 (first release);
- DSH `>= 0.2.1-rc.5 < 0.3.0`;
- Python 3.11+;
- about 2GB free disk and network access for the one-time setup;
- Edge installed for Douyin.

## Install

In DSH **Plugins → Add plugin**:

- from npm: enter `dsh-video-to-doc`;
- or pick this directory for a local install.

Restart DSH if prompted; the sidebar entry appears as **Video transcript extraction**.

## First run

1. Open the sidebar entry.
2. Click **Prepare engine** and choose a model:
   - **Whisper**: about 1.5GB, best quality;
   - **SenseVoice**: about 230MB, faster.
3. Wait for dependencies and the model (5–15 minutes).
4. When the status says **Engine ready**, start extracting.

The plugin creates a private venv at `~\.dsh-video-to-doc\venv`; it does not touch the system Python. ffmpeg comes from the `imageio-ffmpeg` wheel.

## Usage

1. Paste a video link or the whole share text (the link and title are extracted automatically); for a local recording, enter the full path.
2. No title field: the title is generated as `Platform-Title` (local: `Local-filename`) and shown at the top of the result; set the part number for multi-part Bilibili links.
3. Click **Start extraction** and watch the four stages.
4. Preview the transcript; **Review in chat** opens a new draft with a review prompt.

## Platforms

| Platform | Support | Requirement |
|---|---|---|
| Bilibili | Direct link | None |
| Toutiao | Direct link | None |
| Rednote | Cookie | `cookies\xhs.txt` |
| Douyin | Cookie + Edge | `cookies\douyin.json` |
| Local recording | Pick a file | None |
| WeChat Channels | Not supported | Record the screen and use a local file |

> Douyin and Rednote need a signed-in session and are experimental. Use them only for content you may access; the platform may change or restrict this. If a platform or rights holder raises a valid complaint, the corresponding adapter will be removed.

Cookie setup is one-time: install the J2TEAM Cookies extension in Edge, open the video page, export JSON, and place it in the data directory's `cookies\` folder. For Rednote, convert the JSON to Netscape format with `engine\json2netscape.py`. Cookies usually last a few weeks.

## Data and privacy

Default data directory: `~\.dsh-video-to-doc\`

```
venv\      private Python environment
models\    Whisper / SenseVoice models
work\      intermediate audio, wav, transcript JSON
output\    final .md files
cookies\   platform cookies
logs\      full failure logs
```

- Audio, transcripts and cookies stay on this machine and are never uploaded.
- The plugin contacts a platform only to download a video, and the Hugging Face endpoint only to download a model.
- No telemetry; no reads outside the data directory except the local video you choose.
- The data directory is not part of the npm package and can be deleted after uninstalling.

## Configuration

`cordis.patch.yml`:

```yaml
- insert:
    - id: video-to-doc
      name: 'dsh-video-to-doc'
      config:
        dataDir: ''       # default: ~\.dsh-video-to-doc
        pythonPath: ''    # auto-detect when empty
        hfEndpoint: 'https://hf-mirror.com'
        pipIndex: 'https://pypi.tuna.tsinghua.edu.cn/simple'
```

After setup, use **Prepare / switch model** in the advanced section to add the other model; no reinstall is needed.

## Troubleshooting

- **Setup needed**: click **Prepare engine**; verify Python 3.11+ is installed.
- **Download fails**: switch `hfEndpoint` to `https://huggingface.co`, or set a `pipIndex` mirror.
- **Douyin fails**: verify Edge starts, then export `cookies\douyin.json` again.
- **Rednote redirects to login**: export `cookies\xhs.txt` again.
- Full logs are in the data directory's `logs\` folder.

## Development

No build step:

```powershell
node --check index.js
node --check client.js
npm test
npm pack --dry-run
```

The engine lives in `engine\`; `requirements.txt` is installed into the data directory's venv on first run.

## Legal and privacy

- [Disclaimer](DISCLAIMER.md): use only content you have the rights to; comply with platform terms and copyright; no DRM circumvention; no affiliation or endorsement.
- [Privacy](PRIVACY.md): no telemetry; local data; cookies are plaintext credentials; downloaded media is removed after a successful transcript.
- [Terms](TERMS.md): free and non-commercial; no bulk copying, watermark removal or access-control bypass; user responsibility and limitation of liability.
- [Takedown](TAKEDOWN.md): how rights holders can request removal within 48 hours.
- [Third-party notices](THIRD_PARTY_NOTICES.md): dependency, FFmpeg, Whisper and SenseVoice licenses.

## License

Project code is MIT; dependencies and models carry their own licenses, see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
