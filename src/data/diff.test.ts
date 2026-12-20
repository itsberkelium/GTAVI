import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { diffSnapshots } from "./loadData";
import type { StatsSnapshot } from "./types";

const base = JSON.parse(readFileSync("public/data/history/2026-12-19T23-01-02.json", "utf8")) as StatsSnapshot;
const clone = (): StatsSnapshot => JSON.parse(JSON.stringify(base)) as StatsSnapshot;

describe("diffSnapshots", () => {
  it("returns no changes for the same file", () => {
    expect(diffSnapshots(base, clone())).toEqual([]);
  });

  it("returns the change of a number", () => {
    const next = clone();
    const time = next.stats.find((s) => s.scope === "General" && s.label === "TIME PLAYED")!;
    expect(time.value).toBe(262063);
    time.value = 262063 + 11520;
    const changes = diffSnapshots(base, next);
    expect(changes).toHaveLength(1);
    expect(changes[0].delta).toBe(11520);
    expect(changes[0].stat.label).toBe("TIME PLAYED");
  });

  it("keeps stats with the same label in different scopes apart", () => {
    const next = clone();
    const jason = next.stats.find((s) => s.scope === "Jason" && s.label === "TIME PLAYED")!;
    jason.value = Number(jason.value) + 60;
    const changes = diffSnapshots(base, next);
    expect(changes.map((c) => c.stat.scope)).toEqual(["Jason"]);
    expect(changes[0].delta).toBe(60);
  });

  it("skips text values and stats that are new", () => {
    const next = clone();
    const fav = next.stats.find((s) => s.label === "WEAPON" && s.scope === "Jason")!;
    fav.value = "KLOSE K17";
    next.stats.push({ scope: "Lucia", tab: "Favorites", section: "FAVORITES", label: "AIRCRAFT", value: "MAMMOTH DODO" });
    next.stats.push({ scope: "General", tab: "Earnings", section: "MONEY MADE", label: "NEW STAT", value: 5, unit: "USD" });
    expect(diffSnapshots(base, next)).toEqual([]);
  });

  it("reports a decrease as a negative change", () => {
    const next = clone();
    const earned = next.stats.find((s) => s.label === "TOTAL EARNED")!;
    earned.value = 1344865 - 100;
    expect(diffSnapshots(base, next)[0].delta).toBe(-100);
  });
});
