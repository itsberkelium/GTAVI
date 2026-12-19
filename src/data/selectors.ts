import type { Stat, StatsSnapshot } from "./types";
import { statKey } from "./loadData";

export type StatIndex = Map<string, Stat>;
export type Scope = Stat["scope"];

export function buildIndex(snapshot: StatsSnapshot): StatIndex {
  return new Map(snapshot.stats.map((s) => [statKey(s), s]));
}

/** Finds one stat. Returns undefined when the stat does not exist (for example Lucia AIRCRAFT). */
export function pick(
  index: StatIndex,
  scope: Scope,
  tab: string,
  section: string,
  label: string,
): Stat | undefined {
  return index.get(statKey({ scope, tab, section, label }));
}

/** Numeric value of a stat, or 0 when the stat is missing or is text. */
export function num(stat: Stat | undefined): number {
  return stat && typeof stat.value === "number" && Number.isFinite(stat.value) ? stat.value : 0;
}

export function statsOf(snapshot: StatsSnapshot, scope: Scope, tab: string, section?: string): Stat[] {
  return snapshot.stats.filter(
    (s) => s.scope === scope && s.tab === tab && (section === undefined || s.section === section),
  );
}

/** Tabs that are not from the in-game stats screens. The Stats page does not list them. */
export const STORY_TAB = "Story";

/** Stats that come from the in-game stats screens (all stats except the chapter rows). */
export function screenStats(snapshot: StatsSnapshot): Stat[] {
  return snapshot.stats.filter((s) => s.tab !== STORY_TAB);
}

/** Current chapter number and optional name, or undefined when the file has no chapter rows. */
export function chapterOf(index: StatIndex): { number: number; name?: string } | undefined {
  const n = pick(index, "General", STORY_TAB, "CURRENT CHAPTER", "CHAPTER");
  if (!n || typeof n.value !== "number") return undefined;
  const name = pick(index, "General", STORY_TAB, "CURRENT CHAPTER", "CHAPTER NAME");
  return { number: n.value, name: name && typeof name.value === "string" && name.value ? name.value : undefined };
}

/** Tabs of one scope in game order, with their stat count. */
export function tabsOf(snapshot: StatsSnapshot, scope: Scope): { name: string; count: number }[] {
  const map = new Map<string, number>();
  for (const s of snapshot.stats) {
    if (s.scope === scope && s.tab !== STORY_TAB) map.set(s.tab, (map.get(s.tab) ?? 0) + 1);
  }
  return [...map].map(([name, count]) => ({ name, count }));
}

export type Section = { name: string; stats: Stat[] };

/** Sections of one tab in game order. */
export function sectionsOf(snapshot: StatsSnapshot, scope: Scope, tab: string): Section[] {
  const map = new Map<string, Stat[]>();
  for (const s of statsOf(snapshot, scope, tab)) {
    const list = map.get(s.section) ?? [];
    list.push(s);
    map.set(s.section, list);
  }
  return [...map].map(([name, stats]) => ({ name, stats }));
}

/** The TOTAL row of a section. Only sections listed here have one. Only the General scope. */
const TOTAL_LABELS: Record<string, string> = {
  "Earnings|MONEY MADE": "TOTAL EARNED",
  "Spending|FINANCES": "TOTAL SPENT",
  "Spending|WEAPONS": "TOTAL SPENT ON WEAPONS & EQUIPMENT",
  "Spending|VEHICLES": "TOTAL SPENT ON VEHICLES",
  "Spending|COSMETICS": "TOTAL SPENT ON COSMETICS",
  "Spending|SERVICES": "TOTAL SPENT ON SERVICES",
  "Spending|RETAIL": "TOTAL SPENT ON RETAIL",
  "Deaths & Losses|BUSTED & WASTED": "TOTAL DEATHS",
};

/** Notes for sections where the in-game total does not match the visible rows. Shown as is. */
const DATA_NOTES: Record<string, string> = {
  "Earnings|MONEY MADE": "The in-game total is higher than the sum of these rows.",
  "Spending|SERVICES": "The in-game total is higher than the sum of these rows.",
  "Deaths & Losses|LOSSES": "Pocket cash lost plus BuckMe funds lost differs from lost on death by $500.",
};

/** Sections that mix seconds, counts and percent. They keep the game order. */
const GAME_ORDER = new Set(["Jason & Lucia|PARTNER PROGRESS"]);

export function totalLabelOf(scope: Scope, tab: string, section: string): string | undefined {
  return scope === "General" ? TOTAL_LABELS[`${tab}|${section}`] : undefined;
}

export function noteOf(scope: Scope, tab: string, section: string): string | undefined {
  return scope === "General" ? DATA_NOTES[`${tab}|${section}`] : undefined;
}

/** Splits a section into its TOTAL row and the other rows, sorted by value (high first). Text rows keep game order, after numbers. */
export function splitSection(scope: Scope, tab: string, section: Section): { total?: Stat; rows: Stat[] } {
  const totalLabel = totalLabelOf(scope, tab, section.name);
  const total = totalLabel ? section.stats.find((s) => s.label === totalLabel) : undefined;
  const rest = section.stats.filter((s) => s !== total);
  if (GAME_ORDER.has(`${tab}|${section.name}`)) return { total, rows: rest };
  const numeric = rest.filter((s) => typeof s.value === "number").sort((a, b) => Number(b.value) - Number(a.value));
  const text = rest.filter((s) => typeof s.value !== "number");
  return { total, rows: [...numeric, ...text] };
}
