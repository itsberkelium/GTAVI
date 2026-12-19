import type { Stat } from "../data/types";

type Valued = Pick<Stat, "value" | "unit" | "max">;

const EMPTY = "\u2014";
const num0 = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const num1 = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });
const num2 = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
const usd0 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const usd2 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 });

const pad2 = (n: number) => String(n).padStart(2, "0");

/** 262063 -> "72h 47m", 894 -> "14m 54s", 45 -> "45s". */
export function formatDuration(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds)) return EMPTY;
  const s = Math.max(0, Math.round(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}h ${pad2(m)}m`;
  if (m > 0) return `${m}m ${pad2(sec)}s`;
  return `${sec}s`;
}

/** 262063 -> "72:47:43". */
export function formatClock(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds)) return EMPTY;
  const s = Math.max(0, Math.round(totalSeconds));
  return `${Math.floor(s / 3600)}:${pad2(Math.floor((s % 3600) / 60))}:${pad2(s % 60)}`;
}

export function formatMoney(value: number): string {
  if (!Number.isFinite(value)) return EMPTY;
  return Number.isInteger(value) ? usd0.format(value) : usd2.format(value);
}

/** Share of `value` in `max`, in percent, one decimal. 30 / 267 -> 11.2. Never NaN. */
export function progressPercent(value: number, max: number): number {
  if (!Number.isFinite(value) || !Number.isFinite(max) || max <= 0) return 0;
  const pct = (value / max) * 100;
  return Math.round(Math.min(100, Math.max(0, pct)) * 10) / 10;
}

/** Text for one stat, as the game shows it. Never returns "NaN". */
export function formatValue(stat: Valued): string {
  const { value, unit, max } = stat;
  if (typeof value === "string") return value.trim() === "" ? EMPTY : value;
  if (typeof value !== "number" || !Number.isFinite(value)) return EMPTY;
  if (typeof max === "number" && Number.isFinite(max)) return `${num0.format(value)} / ${num0.format(max)}`;
  switch (unit) {
    case "s":
      return formatDuration(value);
    case "USD":
      return formatMoney(value);
    case "km":
      return `${num2.format(value)} km`;
    case "m":
      return `${num2.format(value)} m`;
    case "%":
      return `${num1.format(value)}%`;
    case undefined:
      return num2.format(value);
    default:
      return `${num2.format(value)} ${unit}`;
  }
}

/** Change between two snapshots, with a sign. 11520 s -> "+3h 12m". */
export function formatDelta(stat: Pick<Stat, "unit">, delta: number): string {
  if (!Number.isFinite(delta) || delta === 0) return EMPTY;
  const sign = delta > 0 ? "+" : "\u2212";
  return `${sign}${formatValue({ value: Math.abs(delta), unit: stat.unit })}`;
}

const SMALL_WORDS = new Set(["and", "as", "of", "in", "to", "on", "at", "by", "for", "with", "a", "an", "the", "or"]);
const WORD_FIXES: Record<string, string> = {
  atvs: "ATVs",
  cctv: "CCTV",
  k9: "K9",
  noose: "NOOSE",
  buckme: "BuckMe",
  rydeme: "RydeMe",
  "&": "&",
};

/** "TIME PLAYED AS JASON" -> "Time Played as Jason". */
export function titleCase(label: string): string {
  return label
    .toLowerCase()
    .split(" ")
    .map((word, i) => {
      if (WORD_FIXES[word]) return WORD_FIXES[word];
      if (i > 0 && SMALL_WORDS.has(word)) return word;
      return word.replace(/(^|[-'(])([a-z])/g, (_m, p: string, c: string) => p + c.toUpperCase());
    })
    .join(" ");
}

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});
const relFormat = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

/** "19 Dec 2026, 20:01" in the browser time zone. */
export function formatDateTime(iso: string): string {
  const t = Date.parse(iso);
  return Number.isNaN(t) ? EMPTY : dateFormat.format(new Date(t));
}

/** "3 hours ago" in English, from `now`. */
export function formatRelative(iso: string, now: number = Date.now()): string {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return "";
  const diffSec = Math.round((t - now) / 1000);
  const abs = Math.abs(diffSec);
  if (abs < 60) return "just now";
  const steps: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 31536000],
    ["month", 2592000],
    ["week", 604800],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];
  for (const [unit, size] of steps) {
    if (abs >= size) return relFormat.format(Math.round(diffSec / size), unit);
  }
  return "just now";
}
