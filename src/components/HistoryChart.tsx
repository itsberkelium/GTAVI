import { useEffect, useRef, useState } from "react";
import { formatDateTime } from "../lib/format";

export type SeriesPoint = { t: number; v: number };
export type Series = { name: string; points: SeriesPoint[] };

const PAD = { l: 44, r: 16, t: 14, b: 28 };

/** Line chart over time. With 1 point it shows the point on a dashed guide line. */
export function HistoryChart({ series, unit = "%" }: { series: Series[]; unit?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(600);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const read = () => setW(Math.max(260, Math.round(el.clientWidth)));
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const H = W < 480 ? 200 : 240;
  const pts = series.flatMap((s) => s.points).filter((p) => Number.isFinite(p.t) && Number.isFinite(p.v));
  if (pts.length === 0) return null;
  const tMin = Math.min(...pts.map((p) => p.t));
  const tMax = Math.max(...pts.map((p) => p.t));
  const vMax = Math.max(100, ...pts.map((p) => p.v));
  const x = (t: number) => (tMax === tMin ? PAD.l + (W - PAD.l - PAD.r) / 2 : PAD.l + ((t - tMin) / (tMax - tMin)) * (W - PAD.l - PAD.r));
  const y = (v: number) => PAD.t + (1 - v / vMax) * (H - PAD.t - PAD.b);
  const ticks = [0, 25, 50, 75, 100];
  const single = pts.length === 1;
  return (
    <div ref={box} className="chart-box">
    <svg className="chart" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Story completion over time">
      {ticks.map((tk) => (
        <g key={tk}>
          <line x1={PAD.l} x2={W - PAD.r} y1={y(tk)} y2={y(tk)} stroke="var(--line)" strokeWidth="1" />
          <text x={PAD.l - 8} y={y(tk) + 4} textAnchor="end" className="chart__tick">
            {tk}
            {unit}
          </text>
        </g>
      ))}
      {series.map((s) => {
        const sp = s.points.filter((p) => Number.isFinite(p.t) && Number.isFinite(p.v));
        if (sp.length === 0) return null;
        const first = sp[0];
        return (
          <g key={s.name}>
            {sp.length === 1 ? (
              <line x1={PAD.l} x2={W - PAD.r} y1={y(first.v)} y2={y(first.v)} stroke="var(--accent)" strokeWidth="2" strokeDasharray="6 6" opacity="0.6" />
            ) : (
              <polyline fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinejoin="round" points={sp.map((p) => `${x(p.t)},${y(p.v)}`).join(" ")} />
            )}
            {sp.map((p) => (
              <circle key={p.t} cx={x(p.t)} cy={y(p.v)} r="5" fill="var(--accent)" stroke="var(--surface)" strokeWidth="2">
                <title>{`${formatDateTime(new Date(p.t).toISOString())}: ${p.v}${unit}`}</title>
              </circle>
            ))}
          </g>
        );
      })}
      <text x={x(tMin)} y={H - 8} textAnchor={single ? "middle" : "start"} className="chart__tick">
        {formatDateTime(new Date(tMin).toISOString())}
      </text>
      {!single ? (
        <text x={x(tMax)} y={H - 8} textAnchor="end" className="chart__tick">
          {formatDateTime(new Date(tMax).toISOString())}
        </text>
      ) : null}
    </svg>
    </div>
  );
}
