import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { StatsSnapshot } from "./types";
import { sectionsOf, splitSection } from "./selectors";
import { matchRows, pickRows } from "../components/Compare";

const snap = JSON.parse(readFileSync("public/data/history/2026-12-19T23-01-02.json", "utf8")) as StatsSnapshot;

describe("splitSection", () => {
  it("keeps game order in Partner Progress", () => {
    const section = sectionsOf(snap, "General", "Jason & Lucia").find((s) => s.name === "PARTNER PROGRESS")!;
    const { total, rows } = splitSection("General", "Jason & Lucia", section);
    expect(total).toBeUndefined();
    expect(rows.map((r) => r.label)).toEqual(section.stats.map((r) => r.label));
    expect(rows[0].label).toBe("STORY COMPLETION");
  });

  it("puts the TOTAL row first and sorts the other rows by value", () => {
    const section = sectionsOf(snap, "General", "Spending").find((s) => s.name === "SERVICES")!;
    const { total, rows } = splitSection("General", "Spending", section);
    expect(total?.label).toBe("TOTAL SPENT ON SERVICES");
    const values = rows.map((r) => Number(r.value));
    expect(values).toEqual([...values].sort((a, b) => b - a));
  });

  it("gives Losses no TOTAL row", () => {
    const section = sectionsOf(snap, "General", "Deaths & Losses").find((s) => s.name === "LOSSES")!;
    expect(splitSection("General", "Deaths & Losses", section).total).toBeUndefined();
  });
});

describe("pickRows", () => {
  const rows = matchRows(
    snap.stats.filter((s) => s.scope === "Jason" && s.tab === "Crime"),
    snap.stats.filter((s) => s.scope === "Lucia" && s.tab === "Crime"),
  );
  it("shows the featured rows first, then the rest after Show all", () => {
    const featured = ["VEHICLES STOLEN", "CRIMES REPORTED", "MISSING LABEL"];
    expect(pickRows(rows, featured, false).map((r) => r.label)).toEqual(["VEHICLES STOLEN", "CRIMES REPORTED"]);
    const all = pickRows(rows, featured, true);
    expect(all).toHaveLength(rows.length);
    expect(all[0].label).toBe("VEHICLES STOLEN");
  });
});
