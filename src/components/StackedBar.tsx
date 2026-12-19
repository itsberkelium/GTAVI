import { formatMoney } from "../lib/format";

export type Segment = { label: string; value: number; color: string };

export function StackedBar({ segments }: { segments: Segment[] }) {
  const total = segments.reduce((sum, s) => sum + (Number.isFinite(s.value) ? s.value : 0), 0);
  return (
    <div>
      <div className="stacked" role="img" aria-label="Spending split">
        {total > 0
          ? segments.map((s) => (
              <span key={s.label} style={{ width: `${(s.value / total) * 100}%`, background: s.color }} />
            ))
          : null}
      </div>
      <Legend segments={segments} total={total} />
    </div>
  );
}

export function Legend({ segments, total }: { segments: Segment[]; total: number }) {
  return (
    <ul className="legend">
      {segments.map((s) => (
        <li key={s.label} className="legend__item">
          <span className="legend__dot" style={{ background: s.color }} aria-hidden="true" />
          <span className="legend__name">{s.label}</span>
          <span className="legend__value">{formatMoney(s.value)}</span>
          <span className="legend__pct">{total > 0 ? `${Math.round((s.value / total) * 1000) / 10}%` : "\u2014"}</span>
        </li>
      ))}
    </ul>
  );
}
