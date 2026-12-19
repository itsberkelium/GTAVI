import { useState } from "react";
import type { Stat } from "../data/types";
import { StatRow } from "./StatRow";
import { DataNote } from "./DataNote";
import { titleCase } from "../lib/format";

const FOLD_AFTER = 18;

type Props = { title: string; total?: Stat; stats: Stat[]; note?: string; wide?: boolean };

export function StatSection({ title, total, stats, note, wide = false }: Props) {
  const [open, setOpen] = useState(false);
  const hidden = open ? 0 : Math.max(0, stats.length - FOLD_AFTER);
  const shown = hidden > 0 ? stats.slice(0, FOLD_AFTER) : stats;
  return (
    <section className={`card section${wide ? " section--wide" : ""}`}>
      <h3 className="card__title">{titleCase(title)}</h3>
      <ul className={`rows${wide ? " rows--two" : ""}`}>
        {total ? <StatRow stat={total} total /> : null}
        {shown.map((s) => (
          <StatRow key={`${s.section}|${s.label}`} stat={s} />
        ))}
      </ul>
      {hidden > 0 ? (
        <button type="button" className="more" onClick={() => setOpen(true)}>
          Show {hidden} more
        </button>
      ) : null}
      {note ? <DataNote text={note} /> : null}
    </section>
  );
}
