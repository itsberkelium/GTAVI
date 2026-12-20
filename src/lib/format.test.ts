import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { StatsSnapshot } from "../data/types";
import { formatClock, formatDelta, formatDuration, formatMoney, formatValue, progressPercent, titleCase } from "./format";

const snapshot = JSON.parse(readFileSync("public/data/history/2026-12-19T23-01-02.json", "utf8")) as StatsSnapshot;
const find = (scope: string, label: string, tab?: string) =>
  snapshot.stats.find((s) => s.scope === scope && s.label === label && (tab === undefined || s.tab === tab));

describe("formatValue with real values", () => {
  it("formats seconds as hours and minutes", () => {
    expect(formatValue({ value: 262063, unit: "s" })).toBe("72h 47m");
    expect(formatValue({ value: 193312, unit: "s" })).toBe("53h 41m");
    expect(formatValue({ value: 68554, unit: "s" })).toBe("19h 02m");
    expect(formatValue({ value: 894, unit: "s" })).toBe("14m 54s");
    expect(formatValue({ value: 1790, unit: "s" })).toBe("29m 50s");
    expect(formatValue({ value: 0, unit: "s" })).toBe("0s");
  });

  it("formats the full clock", () => {
    expect(formatClock(262063)).toBe("72:47:43");
  });

  it("formats money", () => {
    expect(formatValue({ value: 1344865, unit: "USD" })).toBe("$1,344,865");
    expect(formatValue({ value: 0, unit: "USD" })).toBe("$0");
    expect(formatMoney(569238)).toBe("$569,238");
  });

  it("formats distance, percent and metres", () => {
    expect(formatValue({ value: 1402.94, unit: "km" })).toBe("1,402.94 km");
    expect(formatValue({ value: 50.98, unit: "km" })).toBe("50.98 km");
    expect(formatValue({ value: 65.3, unit: "%" })).toBe("65.3%");
    expect(formatValue({ value: 39, unit: "%" })).toBe("39%");
    expect(formatValue({ value: 14, unit: "m" })).toBe("14 m");
  });

  it("formats plain numbers and text", () => {
    expect(formatValue({ value: 10464 })).toBe("10,464");
    expect(formatValue({ value: "GIRARDI ES9" })).toBe("GIRARDI ES9");
  });

  it("formats max values and the progress share", () => {
    expect(formatValue({ value: 30, max: 267 })).toBe("30 / 267");
    expect(progressPercent(30, 267)).toBe(11.2);
    expect(progressPercent(3, 8)).toBe(37.5);
  });

  it("never shows NaN", () => {
    expect(formatValue({ value: NaN })).toBe("\u2014");
    expect(formatValue({ value: Infinity, unit: "USD" })).toBe("\u2014");
    expect(formatValue({ value: NaN, unit: "s" })).toBe("\u2014");
    expect(formatValue({ value: 5, max: NaN })).not.toContain("NaN");
    expect(formatValue({ value: "" })).toBe("\u2014");
    expect(progressPercent(5, 0)).toBe(0);
    expect(progressPercent(NaN, 10)).toBe(0);
    expect(formatDuration(NaN)).toBe("\u2014");
  });

  it("formats every stat in the real file without NaN or undefined", () => {
    for (const s of snapshot.stats) {
      const text = formatValue(s);
      expect(text).not.toMatch(/NaN|undefined|null/);
      expect(text.length).toBeGreaterThan(0);
    }
  });

  it("matches the known real stats", () => {
    expect(formatValue(find("General", "TIME PLAYED", "Jason & Lucia")!)).toBe("72h 47m");
    expect(formatValue(find("General", "TOTAL EARNED")!)).toBe("$1,344,865");
    expect(formatValue(find("General", "STANDOUT VEHICLES FOUND")!)).toBe("30 / 267");
  });

  it("does not crash for the missing stat (Lucia AIRCRAFT)", () => {
    const aircraft = snapshot.stats.find((s) => s.scope === "Lucia" && s.label === "AIRCRAFT");
    expect(aircraft).toBeUndefined();
    expect(() => (aircraft ? formatValue(aircraft) : "No data yet")).not.toThrow();
  });
});

describe("formatDelta", () => {
  it("shows a signed change", () => {
    expect(formatDelta({ unit: "s" }, 11520)).toBe("+3h 12m");
    expect(formatDelta({ unit: "USD" }, 1500)).toBe("+$1,500");
    expect(formatDelta({ unit: undefined }, -4)).toBe("\u22124");
    expect(formatDelta({ unit: "s" }, NaN)).toBe("\u2014");
  });
});

describe("titleCase", () => {
  it("converts game labels", () => {
    expect(titleCase("TIME PLAYED AS JASON")).toBe("Time Played as Jason");
    expect(titleCase("1-STAR WANTED LEVELS EVADED")).toBe("1-Star Wanted Levels Evaded");
    expect(titleCase("ATVS STOLEN")).toBe("ATVs Stolen");
    expect(titleCase("BUCKME FAMILY SAVINGS ACCOUNT INTEREST")).toBe("BuckMe Family Savings Account Interest");
    expect(titleCase("TOTAL SPENT ON WEAPONS & EQUIPMENT")).toBe("Total Spent on Weapons & Equipment");
  });
});
