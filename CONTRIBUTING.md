# Contributing

## Layout

- `index.js` — Host half: data directory, setup job, HTTP routes, pipeline orchestration.
- `client.js` — browser half: sidebar entry, setup wizard, extraction, recent outputs.
- `engine/` — bundled Python engine. Keep it self-contained; no personal paths.
- `test/` — Node tests, including the privacy scan.

## Development

```powershell
node --check index.js
node --check client.js
npm test
npm pack --dry-run
```

The engine can be tested directly with a data directory:

```powershell
$env:VTD_DATA_DIR = "C:\tmp\vtd-data"
python engine\video2doc.py "C:\path\to\sample.wav" --format md --engine whisper
```

## Rules

- Keep the first release Windows 10/11 only.
- Never add personal paths, machine names, cookies, models or logs to the package.
- The privacy test must stay green; extend it when you add new file types.
- Do not introduce a shell command built from request data. Use argv arrays.
- Keep the engine usable from a clean data directory: models and dependencies are installed at runtime, not vendored.
