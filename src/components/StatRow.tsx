import type { Stat } from "../data/types";
import { formatValue, titleCase } from "../lib/format";

export function StatRow({ stat, total = false }: { stat: Stat; total?: boolean }) {
  const isZero = typeof stat.value === "number" && stat.value === 0;
  return (
    <li className={`row${total ? " row--total" : ""}`}>
      <span className="row__label">{titleCase(stat.label)}</span>
      <span className={`row__value${isZero ? " is-zero" : ""}`}>{formatValue(stat)}</span>
    </li>
  );
}
