import { formatMoney, progressPercent } from "../lib/format";

export type RankItem = { label: string; value: number };

/** Top rows as bars, each against `total`. */
export function RankBars({ items, total }: { items: RankItem[]; total: number }) {
  return (
    <ol className="rank">
      {items.map((item) => {
        const pct = progressPercent(item.value, total);
        return (
          <li key={item.label} className="rank__row">
            <div className="rank__head">
              <span className="rank__label">{item.label}</span>
              <span className="rank__value">{formatMoney(item.value)}</span>
            </div>
            <div className="bar">
              <span className="bar__fill" style={{ width: `${pct}%` }} />
            </div>
          </li>
        );
      })}
    </ol>
  );
}
