import { describe, expect, it } from "vitest";
import { buildIndex, chapterOf, screenStats, tabsOf } from "./selectors";
import type { StatsSnapshot } from "./types";

const base = { schemaVersion: 1 as const, capturedAt: "2026-12-19T20:01:02+03:00" };
const rows = [
  { scope: "General" as const, tab: "Earnings", section: "MONEY MADE", label: "TOTAL EARNED", value: 10, unit: "USD" },
];
const chapterRows = [
  { scope: "General" as const, tab: "Story", section: "CURRENT CHAPTER", label: "CHAPTER", value: 3 },
  { scope: "General" as const, tab: "Story", section: "CURRENT CHAPTER", label: "CHAPTER NAME", value: "HIDDEN CHARGES" },
];

describe("chapter", () => {
  it("reads number and name", () => {
    const snap: StatsSnapshot = { ...base, stats: [...rows, ...chapterRows] };
    expect(chapterOf(buildIndex(snap))).toEqual({ number: 3, name: "HIDDEN CHARGES" });
  });
  it("works without a name", () => {
    const snap: StatsSnapshot = { ...base, stats: [...rows, chapterRows[0]] };
    expect(chapterOf(buildIndex(snap))).toEqual({ number: 3, name: undefined });
  });
  it("returns undefined without chapter rows", () => {
    const snap: StatsSnapshot = { ...base, stats: rows };
    expect(chapterOf(buildIndex(snap))).toBeUndefined();
  });
  it("keeps the Story tab out of stat count and tab list", () => {
    const snap: StatsSnapshot = { ...base, stats: [...rows, ...chapterRows] };
    expect(screenStats(snap)).toHaveLength(1);
    expect(tabsOf(snap, "General").map((t) => t.name)).toEqual(["Earnings"]);
  });
});
