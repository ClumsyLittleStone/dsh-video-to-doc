# Security policy

## Supported versions

| Version | Supported |
|---|---|
| 0.1.x | Yes |

## Data handling

- Audio, transcripts and cookies stay in the local data directory (`~\.dsh-video-to-doc` by default). The plugin does not upload them anywhere.
- The plugin contacts only:
  - the platform you asked it to download from (Bilibili, Toutiao, Douyin, Rednote);
  - the platform page/API used to read the video title;
  - PyPI (or your configured `pipIndex`) while installing Python dependencies;
  - the configured Hugging Face endpoint while downloading a model.
- No telemetry, analytics or crash reporting is sent.
- The npm package contains no models, cookies, logs or personal paths; this is enforced by `test/privacy.test.mjs`.
- Models are downloaded without a SHA256 check in this version; use a trusted endpoint. See `THIRD_PARTY_NOTICES.md`.

## Local execution

- The Host half runs fixed engine scripts with argv arguments; it never builds a shell command from request data.
- The HTTP API accepts only same-origin authenticated requests from the DSH page.
- File reads through `/api/file` are restricted to the `output` directory.
- The data directory comes from plugin configuration, not from request bodies.
- The first-run setup installs dependencies into a private venv; it does not modify the system Python or PATH.

## Cookies

Douyin and Rednote cookies are read only from files you export yourself. The public version does **not** read or decrypt the browser cookie database. Douyin cookies are filtered to `douyin.com`, `iesdouyin.com` and `amemv.com` before being loaded. Cookies are sent only to the corresponding platform and are stored as plaintext files; protect or delete the data directory when not in use.

## Rights-holder and takedown requests

If you are a rights holder and believe this project or one of its features infringes your rights, open an issue in the GitHub repository with `takedown` in the title. The maintainer will review and remove the relevant feature or content. See `TAKEDOWN.md` for the process.

## Reporting a vulnerability

Open a private GitHub Security Advisory in the repository, or contact the maintainer listed in `package.json`. Please do not publish a working exploit before a fix is available.
