# Wasteland Survival Guide (Offline Desktop App)

Fallout/Pip-Boy-ish offline survival manual + tools. Built with **Electron + Vite + React + SQLite**.

## Run (dev)
```bash
cd app
npm run dev
```

## Build
```bash
cd app
npm run dist
```

## Where data lives
User data is stored locally in a SQLite DB at Electron `userData` path (per-OS). The app does not require internet.

## Content authoring
Markdown lives in `app/src/content/**` and is indexed by `app/src/content/index.json`.

## Next big steps
- Add MapLibre + offline PMTiles/MBTiles packs
- Full-text search index
- Implement the roadmap modules (inventory alerts, planting calendars, etc.)
