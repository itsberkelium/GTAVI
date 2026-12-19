import { progressPercent } from "../lib/format";

type Props = { label?: string; jason: number; lucia: number; format: (n: number) => string };

/** Jason vs Lucia share. Orange is Jason. Pink is Lucia. */
export function SplitBar({ label, jason, lucia, format }: Props) {
  const total = jason + lucia;
  const j = total > 0 ? progressPercent(jason, total) : 0;
  const l = total > 0 ? Math.round((100 - j) * 10) / 10 : 0;
  return (
    <div className="split">
      <div className="split__head">
        {label ? <p className="label">{label}</p> : null}
        <p className="split__values">
          <span className="c-jason">{format(jason)}</span>
          <span className="c-lucia">{format(lucia)}</span>
        </p>
      </div>
      <div className="split__bar" role="img" aria-label={`Jason ${j}%, Lucia ${l}%`}>
        <span className="split__jason" style={{ width: `${j}%` }} />
        <span className="split__lucia" style={{ width: `${l}%` }} />
      </div>
    </div>
  );
}
