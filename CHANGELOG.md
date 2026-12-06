# Changelog

## 0.1.1

Compliance and title behavior update.

- Title is generated automatically from the share text, link or local filename; the title input field is removed. Format: `Platform-Title`, local: `Local-filename`.
- Removed automatic browser-cookie decryption; only explicitly exported cookie files are read.
- Added a supported-platform allowlist (Bilibili, Douyin, Rednote, Toutiao, local files).
- Douyin cookies are filtered to Douyin domains before being loaded into the browser context.
- Added `DISCLAIMER.md`, `PRIVACY.md`, `TERMS.md`, `TAKEDOWN.md` and `THIRD_PARTY_NOTICES.md`; documented SenseVoice's FunASR model license and FFmpeg's LGPL/GPL terms.
- Added a first-run lawful-use acknowledgement; login-state platforms are marked experimental and are limited to content the user may access.
- Downloaded audio/video is deleted after a successful transcript; only the Markdown output remains.
- Privacy test now uses generic patterns instead of local machine names; package version bumped to 0.1.1.

## 0.1.0

First public release.

- Sidebar workbench for Douyin, Rednote, Bilibili, Toutiao and local recordings.
- Bundled engine with first-run setup: private Python venv, dependencies, and a choice of Whisper or SenseVoice.
- Timestamped Markdown transcripts; no summary or rewrite.
- Same-origin API, fixed argv execution, data directory outside the package.
- Chinese and English UI.
- Privacy test that fails the build if a personal path leaks into the package.
