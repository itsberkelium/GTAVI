import type { HistoryEntry } from "../data/types";
import { formatDateTime, formatRelative } from "../lib/format";

/** Stats updates, newest first. */
export function SnapshotList({ entries }: { entries: HistoryEntry[] }) {
  const sorted = [...entries].sort((a, b) => Date.parse(b.capturedAt) - Date.parse(a.capturedAt));
  return (
    <ul className="rows">
      {sorted.map((e, i) => (
        <li key={e.file} className="row row--snap">
          <span className="row__label">
            <span>
              <time dateTime={e.capturedAt}>{formatDateTime(e.capturedAt)}</time>
              <span className="snap__meta">
                {e.statCount} stats · {formatRelative(e.capturedAt)}
              </span>
            </span>
          </span>
          {i === 0 ? <span className="badge">Latest</span> : null}
        </li>
      ))}
    </ul>
  );
}
