// Builds public/data/latest.json and public/data/history/index.json
// from the files in public/data/history/. Run before the site build.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "data");
const historyDir = join(root, "history");

const files = readdirSync(historyDir).filter((f) => f.endsWith(".json") && f !== "index.json");
if (files.length === 0) throw new Error("No files in public/data/history");

const entries = files.map((file) => {
  const snap = JSON.parse(readFileSync(join(historyDir, file), "utf8"));
  if (snap.schemaVersion !== 1) throw new Error(`${file}: schemaVersion must be 1`);
  if (Number.isNaN(Date.parse(snap.capturedAt))) throw new Error(`${file}: bad capturedAt`);
  if (!Array.isArray(snap.stats)) throw new Error(`${file}: stats must be an array`);
  const keys = new Set();
  for (const s of snap.stats) {
    const key = [s.scope, s.tab, s.section, s.label].join("|");
    if (keys.has(key)) throw new Error(`${file}: duplicate stat ${key}`);
    keys.add(key);
    if (typeof s.value !== "number" && typeof s.value !== "string") throw new Error(`${file}: bad value for ${key}`);
  }
  return { file, capturedAt: snap.capturedAt, statCount: snap.stats.length };
});

entries.sort((a, b) => Date.parse(a.capturedAt) - Date.parse(b.capturedAt));
const newest = entries[entries.length - 1];

writeFileSync(join(historyDir, "index.json"), JSON.stringify(entries, null, 2));
writeFileSync(join(root, "latest.json"), readFileSync(join(historyDir, newest.file)));
console.log(`OK: ${entries.length} file(s). Newest: ${newest.file} (${newest.statCount} stats)`);
