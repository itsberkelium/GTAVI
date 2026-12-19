import type { Stat } from "../data/types";
import { formatDelta, titleCase } from "../lib/format";

export type Change = { stat: Stat; delta: number };

/** Changed stats, from diffSnapshots(prev, next), in game order. */
export function ChangeList({ changes }: { changes: Change[] }) {
  if (changes.length === 0) return <p className="muted">No numbers changed between the last two updates.</p>;
  return (
    <ul className="rows">
      {changes.map(({ stat, delta }) => (
        <li key={`${stat.scope}|${stat.tab}|${stat.section}|${stat.label}`} className="row">
          <span className="row__label">
            {titleCase(stat.label)}
            {stat.scope !== "General" ? <span className={`tag tag--${stat.scope.toLowerCase()}`}>{stat.scope}</span> : null}
          </span>
          <span className="row__value">{formatDelta(stat, delta)}</span>
        </li>
      ))}
    </ul>
  );
}
