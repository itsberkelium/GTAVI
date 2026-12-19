import type { HistoryEntry, Stat, StatsSnapshot } from "./types";

const DATA = "/data";

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${DATA}/${path}`);
  if (!res.ok) throw new Error(`Cannot load ${path}: ${res.status}`);
  return (await res.json()) as T;
}

export const loadLatest = () => getJson<StatsSnapshot>("latest.json");
export const loadHistoryIndex = () => getJson<HistoryEntry[]>("history/index.json");
export const loadHistoryFile = (file: string) => getJson<StatsSnapshot>(`history/${file}`);

export const statKey = (s: Pick<Stat, "scope" | "tab" | "section" | "label">) =>
  [s.scope, s.tab, s.section, s.label].join("|");

/** Change of each number between two snapshots. Text values are skipped. */
export function diffSnapshots(prev: StatsSnapshot, next: StatsSnapshot) {
  const before = new Map(prev.stats.map((s) => [statKey(s), s]));
  const changes: { stat: Stat; delta: number }[] = [];
  for (const s of next.stats) {
    const old = before.get(statKey(s));
    if (!old || typeof s.value !== "number" || typeof old.value !== "number") continue;
    const delta = s.value - old.value;
    if (delta !== 0) changes.push({ stat: s, delta });
  }
  return changes;
}
