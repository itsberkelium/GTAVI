# GTA VI Stats

A small static website that shows my GTA VI (PS5) in-game stats. It has four views: Overview, Jason & Lucia, Stats and Progress. The layout is mobile first.

Live site: https://gta.berke.dev

Fan project. Not affiliated with Rockstar Games.

## Stack

- Vite, React and TypeScript
- Static files only. No backend and no database.
- Hosted on Cloudflare (Workers static assets)

## Run it locally

Use Node 22 (see `.node-version`).

```bash
npm ci
npm run dev      # development server
npm test         # unit tests
npm run build    # data build, type check and production build into dist/
npm run preview  # serve dist/ locally
```

## How the data works

The game has no public API. I copy the stats from the in-game stats screens. Each update is one JSON file with all stats. The site compares files to show changes.

```
public/data/
  history/
    2026-12-19T20-01-02.json   one file per update, never changed
    index.json                 list of files, made by the build script
  latest.json                  copy of the newest file, made by the build script
```

- Do not edit `latest.json` or `history/index.json` by hand. `npm run build` makes them (`prebuild` runs `scripts/build-data.mjs`).
- The script checks each file and stops the build if a file is not valid.
- The home page loads only `latest.json`. The Progress page loads `history/index.json` and the history files.

### File format (schema version 1)

```json
{
  "schemaVersion": 1,
  "capturedAt": "2026-12-19T20:01:02+03:00",
  "stats": [
    { "scope": "General", "tab": "Earnings", "section": "MONEY MADE", "label": "TOTAL EARNED", "value": 1344865, "unit": "USD" },
    { "scope": "General", "tab": "Jason & Lucia", "section": "PARTNER PROGRESS", "label": "STANDOUT VEHICLES FOUND", "value": 30, "max": 267 }
  ]
}
```

- `scope`: `General`, `Jason` or `Lucia` (the top tabs in the game).
- `tab`, `section`, `label`: the names on the game screen. Labels are uppercase.
- `value`: a number, or text for favorites and health state.
- `unit`: `USD`, `km`, `m`, `%` or `s`. Time is in seconds.
- `max`: for values shown as `X / Y`. `value` is X and `max` is Y.
- The key of one stat is `scope|tab|section|label`. It must be unique in a file.
- Current chapter: two rows in tab `Story`, section `CURRENT CHAPTER`, labels `CHAPTER` (number) and `CHAPTER NAME` (text, optional). The game stats screens do not show the chapter, so it is added by hand.

### Add an update

1. Make a new file in `public/data/history/`. Use `capturedAt` for the name, with `-` in the time part.
2. Include all stats, not only the changed ones.
3. Run `npm run build` to check the file.
4. Commit and push. Cloudflare builds and deploys the site.

## Deploy (Cloudflare)

`wrangler.jsonc` sets `dist/` as the asset folder. Unknown paths return `index.html`, so the path-based routes work.

| Setting | Value |
|---|---|
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |

The Worker name in `wrangler.jsonc` must match the project name in Cloudflare.

## Project layout

```
src/
  components/   UI parts (cards, bars, tables, rings)
  views/        Overview, JasonLucia, Stats, Progress
  data/         types, loaders, selectors, diff
  lib/          formatting and router
  styles/       CSS and fonts
scripts/        build-data.mjs
public/data/    stats files
```

## Not in version 1

Trophies and PSN login (planned for version 2), accounts, comments.
