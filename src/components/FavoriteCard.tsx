import type { Stat } from "../data/types";
import { formatValue } from "../lib/format";

/** A favourite as a text card. A missing stat shows a dashed card with a "No data yet" chip. */
export function FavoriteCard({ label, stat }: { label: string; stat?: Stat }) {
  const hasValue = stat !== undefined && typeof stat.value === "string" && stat.value.trim() !== "";
  return (
    <div className={`fav${hasValue ? "" : " fav--missing"}`}>
      <p className="label">{label}</p>
      {hasValue && stat ? (
        <p className="fav__value">{formatValue(stat)}</p>
      ) : (
        <p className="chip">No data yet</p>
      )}
    </div>
  );
}
