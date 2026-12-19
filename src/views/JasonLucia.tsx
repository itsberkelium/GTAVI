import { useState } from "react";
import type { Stat, StatsSnapshot } from "../data/types";
import { num, pick, statsOf, type StatIndex } from "../data/selectors";
import { formatDuration, formatMoney, formatValue, progressPercent, titleCase } from "../lib/format";
import { CompareList, CompareTable, matchRows } from "../components/Compare";
import { FavoriteCard } from "../components/FavoriteCard";
import { KpiTile } from "../components/KpiTile";

type Who = "Jason" | "Lucia";
type Props = { snapshot: StatsSnapshot; index: StatIndex };

/** Rows shown first. The others show after "Show all". */
const CRIME_FEATURED = [
  "CRIMES REPORTED",
  "VEHICLES STOLEN",
  "ROBBERIES COMMITTED",
  "CLEAN ROBBERIES",
  "LAW ENFORCEMENT KILLED",
  "CIVILIANS KILLED",
  "STEALTH TAKEDOWNS",
  "TIME IN COMBAT",
  "TOTAL ACCURACY",
];
const WANTED_FEATURED = [
  "TIMES WANTED",
  "TOTAL WANTED STARS",
  "LONGEST WANTED DURATION",
  "5-STAR WANTED LEVELS EVADED",
  "STATS BUFFED",
  "GYM EXERCISES COMPLETED",
  "STATS OVERPOWERED",
  "ZOMBIX TAKEN",
  "MOST COMMON HEALTH STATE",
];

const FAVORITES: { label: string; key: string }[] = [
  { label: "Weapon", key: "WEAPON" },
  { label: "Vehicle", key: "OVERALL VEHICLE" },
  { label: "Watercraft", key: "WATERCRAFT" },
  { label: "Aircraft", key: "AIRCRAFT" },
  { label: "Food", key: "FOOD" },
  { label: "Drink", key: "DRINK" },
  { label: "Alcoholic drink", key: "ALCOHOLIC DRINK" },
  { label: "Exercise", key: "EXERCISE" },
];

export function JasonLucia({ snapshot, index }: Props) {
  const [who, setWho] = useState<Who>("Jason");
  const own = (w: Who, tab: string, section: string, label: string): Stat | undefined => pick(index, w, tab, section, label);

  const crime = matchRows(statsOf(snapshot, "Jason", "Crime"), statsOf(snapshot, "Lucia", "Crime"));
  const wanted = matchRows(
    [...statsOf(snapshot, "Jason", "Wanted"), ...statsOf(snapshot, "Jason", "Wellbeing")],
    [...statsOf(snapshot, "Lucia", "Wanted"), ...statsOf(snapshot, "Lucia", "Wellbeing")],
  );

  const timeOf = (w: Who) => num(own(w, "Time & Money", "TIME & MONEY", "TIME PLAYED"));
  const timeSum = timeOf("Jason") + timeOf("Lucia");

  const shared = (label: string) => pick(index, "General", "Favorites", "FAVORITES", label);
  const locations = statsOf(snapshot, "General", "Favorites", "MOST VISITED LOCATIONS");

  return (
    <div className="page">
      <header className="page__head">
        <h1 className="page__title">Jason &amp; Lucia</h1>
        <p className="page__sub">Time, money, crime and favorites for each character</p>
      </header>

      <div className="grid grid--two">
        {(["Jason", "Lucia"] as const).map((w) => {
          const accuracy = own(w, "Crime", "CRIME", "TOTAL ACCURACY");
          const health = own(w, "Wellbeing", "WELLBEING", "MOST COMMON HEALTH STATE");
          const earned = own(w, "Time & Money", "TIME & MONEY", "MONEY EARNED");
          const spent = own(w, "Time & Money", "TIME & MONEY", "MONEY SPENT");
          const share = timeSum > 0 ? progressPercent(timeOf(w), timeSum) : 0;
          const c = w.toLowerCase();
          return (
            <section key={w} className={`card card--hero hero hero--${c}`}>
              <div className="hero__top">
                <span className={`badge-initial badge-initial--${c}`} aria-hidden="true">{w[0]}</span>
                <div>
                  <h2 className={`card__title c-${c}`}>{w}</h2>
                  <p className="muted">{share}% of play time{health ? ` · ${formatValue(health)}` : ""}</p>
                </div>
              </div>
              <div className="hero__kpis">
                <KpiTile label="Time played" text={formatDuration(timeOf(w))} />
                <KpiTile label="Accuracy" text={accuracy ? formatValue(accuracy) : "\u2014"} />
                <KpiTile label="Earned" text={earned ? formatMoney(num(earned)) : "\u2014"} tone="earned" />
                <KpiTile label="Spent" text={spent ? formatMoney(num(spent)) : "\u2014"} tone="spent" />
              </div>
            </section>
          );
        })}
      </div>

      <div className="only-desktop grid grid--two grid--top">
        <CompareTable title="Crime" rows={crime} featured={CRIME_FEATURED} />
        <CompareTable title="Wanted & wellbeing" rows={wanted} featured={WANTED_FEATURED} />
      </div>
      <div className="only-mobile stack-lg">
        <CompareList title="Crime" rows={crime} featured={CRIME_FEATURED} />
        <CompareList title="Wanted & wellbeing" rows={wanted} featured={WANTED_FEATURED} />
      </div>

      <section aria-labelledby="fav-title" className="stack-lg">
        <div className="section-head">
          <h2 id="fav-title" className="section-title">Favorites</h2>
          <div className="scope only-mobile" role="group" aria-label="Character">
            {(["Jason", "Lucia"] as const).map((w) => (
              <button key={w} type="button" className="scope__btn" aria-pressed={who === w} onClick={() => setWho(w)}>
                {w}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid--two">
          {(["Jason", "Lucia"] as const).map((w) => (
            <div key={w} className={`favgroup${who === w ? " is-shown" : ""}`}>
              <h3 className={`favgroup__title c-${w.toLowerCase()}`}>{w}</h3>
              <div className="favgrid">
                {FAVORITES.map((f) => (
                  <FavoriteCard key={f.key} label={f.label} stat={own(w, "Favorites", "FAVORITES", f.key)} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid grid--two">
        <section className="card">
          <h2 className="card__title">Shared favorites</h2>
          <div className="favgrid favgrid--two">
            <FavoriteCard label="Radio station" stat={shared("RADIO STATION")} />
            <FavoriteCard label="Exercise" stat={shared("EXERCISE")} />
          </div>
        </section>
        <section className="card">
          <h2 className="card__title">Most visited locations</h2>
          <ul className="rows">
            {locations.map((s) => (
              <li key={s.label} className="row">
                <span className="row__label">{titleCase(s.label)}</span>
                <span className="row__value row__value--text">{formatValue(s)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
