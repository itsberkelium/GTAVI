import type { Stat } from "../data/types";
import { formatValue, progressPercent, titleCase } from "../lib/format";

export function ProgressStat({ stat }: { stat: Stat }) {
  const max = stat.max ?? 0;
  const pct = typeof stat.value === "number" ? progressPercent(stat.value, max) : 0;
  return (
    <div className="pstat">
      <div className="pstat__head">
        <p className="label">{titleCase(stat.label)}</p>
        <p className="pstat__value">{formatValue(stat)}</p>
      </div>
      <div
        className="bar"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-label={titleCase(stat.label)}
      >
        <span className="bar__fill" style={{ width: `${pct}%` }} />
      </div>
      <p className="pstat__pct">{pct}%</p>
    </div>
  );
}
