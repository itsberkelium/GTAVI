import { useState } from "react";
import { formatValue, progressPercent, titleCase } from "../lib/format";
import type { Stat } from "../data/types";

export type CompareRow = { label: string; jason?: Stat; lucia?: Stat };

/** Rows matched by label. A row exists when either character has the stat. */
export function matchRows(jason: Stat[], lucia: Stat[]): CompareRow[] {
  const byLabel = new Map<string, CompareRow>();
  for (const s of jason) byLabel.set(s.label, { label: s.label, jason: s });
  for (const s of lucia) byLabel.set(s.label, { ...byLabel.get(s.label), label: s.label, lucia: s });
  return [...byLabel.values()];
}

/** Featured rows first (in the order given), then the other rows. `open` shows all. */
export function pickRows(rows: CompareRow[], featured: string[], open: boolean): CompareRow[] {
  const byLabel = new Map(rows.map((r) => [r.label, r]));
  const first = featured.map((l) => byLabel.get(l)).filter((r): r is CompareRow => r !== undefined);
  if (!open) return first;
  const taken = new Set(first.map((r) => r.label));
  return [...first, ...rows.filter((r) => !taken.has(r.label))];
}

function ShowAll({ open, hidden, onClick }: { open: boolean; hidden: number; onClick: () => void }) {
  if (hidden <= 0) return null;
  return (
    <button type="button" className="more" aria-expanded={open} onClick={onClick}>
      {open ? "Show fewer" : `Show all (${hidden} more)`}
    </button>
  );
}

type Lead = "jason" | "lucia" | "tie" | "none";

function leader(row: CompareRow): Lead {
  const a = row.jason?.value;
  const b = row.lucia?.value;
  if (typeof a !== "number" || typeof b !== "number" || !Number.isFinite(a) || !Number.isFinite(b)) return "none";
  return a === b ? "tie" : a > b ? "jason" : "lucia";
}

const cellClass = (lead: Lead, side: "jason" | "lucia") =>
  lead === "none" || lead === "tie" ? "" : lead === side ? "is-high" : "is-low";

const show = (s?: Stat) => (s ? formatValue(s) : "No data");

export function CompareTable({ title, rows, featured }: { title: string; rows: CompareRow[]; featured: string[] }) {
  const [open, setOpen] = useState(false);
  const shown = pickRows(rows, featured, open);
  const hidden = rows.length - pickRows(rows, featured, false).length;
  return (
    <section className="card compare">
      <h3 className="card__title">{title}</h3>
      <table className="table">
        <thead>
          <tr>
            <th scope="col">Stat</th>
            <th scope="col" className="c-jason num">Jason</th>
            <th scope="col" className="c-lucia num">Lucia</th>
          </tr>
        </thead>
        <tbody>
          {shown.map((r) => {
            const lead = leader(r);
            return (
              <tr key={r.label}>
                <th scope="row">{titleCase(r.label)}</th>
                <td className={`num ${cellClass(lead, "jason")}`}>{show(r.jason)}</td>
                <td className={`num ${cellClass(lead, "lucia")}`}>{show(r.lucia)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <ShowAll open={open} hidden={hidden} onClick={() => setOpen((o) => !o)} />
    </section>
  );
}

export function CompareList({ title, rows, featured }: { title: string; rows: CompareRow[]; featured: string[] }) {
  const [open, setOpen] = useState(false);
  const shown = pickRows(rows, featured, open);
  const hidden = rows.length - pickRows(rows, featured, false).length;
  return (
    <section className="card compare">
      <h3 className="card__title">{title}</h3>
      <ul className="clist">
        {shown.map((r) => {
          const lead = leader(r);
          const a = typeof r.jason?.value === "number" ? r.jason.value : 0;
          const b = typeof r.lucia?.value === "number" ? r.lucia.value : 0;
          const j = a + b > 0 ? progressPercent(a, a + b) : 0;
          return (
            <li key={r.label} className="clist__row">
              <p className="label">{titleCase(r.label)}</p>
              <div className="clist__line">
                <span className={`c-jason clist__v ${cellClass(lead, "jason")}`}>{show(r.jason)}</span>
                <span className="split__bar clist__bar" aria-hidden="true">
                  {lead === "none" ? null : (
                    <>
                      <span className="split__jason" style={{ width: `${j}%` }} />
                      <span className="split__lucia" style={{ width: `${Math.round((100 - j) * 10) / 10}%` }} />
                    </>
                  )}
                </span>
                <span className={`c-lucia clist__v clist__v--r ${cellClass(lead, "lucia")}`}>{show(r.lucia)}</span>
              </div>
            </li>
          );
        })}
      </ul>
      <ShowAll open={open} hidden={hidden} onClick={() => setOpen((o) => !o)} />
    </section>
  );
}
