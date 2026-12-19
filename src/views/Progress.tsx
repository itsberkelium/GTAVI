import { useEffect, useMemo, useState } from "react";
import type { HistoryEntry, StatsSnapshot } from "../data/types";
import { diffSnapshots, loadHistoryFile, loadHistoryIndex } from "../data/loadData";
import { num, pick, type StatIndex } from "../data/selectors";
import { HistoryChart } from "../components/HistoryChart";
import { ChangeList } from "../components/ChangeList";
import { SnapshotList } from "../components/SnapshotList";
import { EmptyState } from "../components/EmptyState";

type Loaded = { entries: HistoryEntry[]; snapshots: StatsSnapshot[] };

type Props = { snapshot: StatsSnapshot; index: StatIndex };

/** The only view that loads history/index.json and the history files. */
export function Progress({ snapshot, index }: Props) {
  const [data, setData] = useState<Loaded | "error" | null>(null);

  useEffect(() => {
    let live = true;
    (async () => {
      const entries = (await loadHistoryIndex()).sort((a, b) => Date.parse(a.capturedAt) - Date.parse(b.capturedAt));
      const snapshots = await Promise.all(entries.map((e) => loadHistoryFile(e.file)));
      if (live) setData({ entries, snapshots });
    })().catch(() => live && setData("error"));
    return () => {
      live = false;
    };
  }, []);

  const loaded = data !== null && data !== "error" ? data : null;

  const points = useMemo(
    () =>
      (loaded?.snapshots ?? [])
        .map((s) => {
          const stat = s.stats.find(
            (x) => x.scope === "General" && x.tab === "Jason & Lucia" && x.section === "PARTNER PROGRESS" && x.label === "STORY COMPLETION",
          );
          return { t: Date.parse(s.capturedAt), v: stat && typeof stat.value === "number" ? stat.value : NaN };
        })
        .filter((p) => Number.isFinite(p.t) && Number.isFinite(p.v)),
    [loaded],
  );

  // Fallback while history loads: the latest file already in memory gives the first point.
  const fallback = useMemo(() => {
    const stat = pick(index, "General", "Jason & Lucia", "PARTNER PROGRESS", "STORY COMPLETION");
    return [{ t: Date.parse(snapshot.capturedAt), v: num(stat) }].filter((p) => Number.isFinite(p.t));
  }, [index, snapshot]);

  const count = loaded?.entries.length ?? 0;
  const changes = useMemo(() => {
    if (!loaded || loaded.snapshots.length < 2) return [];
    const n = loaded.snapshots.length;
    return diffSnapshots(loaded.snapshots[n - 2], loaded.snapshots[n - 1]);
  }, [loaded]);

  return (
    <div className="page">
      <header className="page__head">
        <h1 className="page__title">Progress</h1>
        <p className="page__sub">How the stats change from one update to the next</p>
      </header>

      {data === "error" ? (
        <p className="status" role="alert">The progress data could not be loaded. Please try again later.</p>
      ) : null}

      <section className="card">
        <h2 className="card__title">Story completion over time</h2>
        <HistoryChart series={[{ name: "Story completion", points: loaded ? points : fallback }]} />
        {loaded && count < 2 ? (
          <div className="empty empty--chart">
            <p className="empty__title">Charts are coming</p>
            <p>The progress line will show after the next stats update.</p>
          </div>
        ) : null}
      </section>

      <section className="card card--dashed">
        <h2 className="card__title">Changes</h2>
        {loaded ? (
          count < 2 ? <EmptyState snapshotCount={count} /> : <ChangeList changes={changes} />
        ) : (
          <p className="muted">Loading…</p>
        )}
      </section>

      <section className="card">
        <h2 className="card__title">Stats updates</h2>
        {loaded ? <SnapshotList entries={loaded.entries} /> : <p className="muted">Loading…</p>}
      </section>

      <section className="card">
        <h2 className="card__title">How the stats get here</h2>
        <ol className="steps">
          <li><b>1</b><span>Stats are saved from the in-game stats screens after a play session.</span></li>
          <li><b>2</b><span>The values are copied as the game shows them.</span></li>
          <li><b>3</b><span>Each update adds a point to the chart and a list of changes.</span></li>
        </ol>
      </section>
    </div>
  );
}
