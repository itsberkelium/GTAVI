import type { Stat } from "../data/types";
import { formatValue, titleCase } from "../lib/format";

export type Tone = "default" | "earned" | "spent";

type Props = { stat?: Stat; label?: string; text?: string; tone?: Tone; sub?: string; desktopOnly?: boolean };

/** One big number. Pass `stat`, or `label` and `text` for a joined value. */
export function KpiTile({ stat, label, text, tone = "default", sub, desktopOnly = false }: Props) {
  const shownLabel = label ?? (stat ? titleCase(stat.label) : "");
  const shownValue = text ?? (stat ? formatValue(stat) : "\u2014");
  return (
    <div className={`kpi${desktopOnly ? " counter--desktop" : ""}`}>
      <p className="label">{shownLabel}</p>
      <p className={`kpi__value kpi__value--${tone}`}>{shownValue}</p>
      {sub ? <p className="kpi__sub">{sub}</p> : null}
    </div>
  );
}
