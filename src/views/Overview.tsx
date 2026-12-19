import type { StatsSnapshot } from "../data/types";
import { chapterOf, num, pick, screenStats, type StatIndex } from "../data/selectors";
import { formatClock, formatDuration, formatMoney, formatValue, titleCase } from "../lib/format";
import { Link } from "../lib/router";
import { CompletionRing } from "../components/CompletionRing";
import { KpiTile } from "../components/KpiTile";
import { SplitBar } from "../components/SplitBar";
import { ProgressStat } from "../components/ProgressStat";
import { StackedBar, type Segment } from "../components/StackedBar";
import { RankBars } from "../components/RankBars";

type Props = { snapshot: StatsSnapshot; index: StatIndex };

const JL = "Jason & Lucia";

export function Overview({ snapshot, index }: Props) {
  const g = (tab: string, section: string, label: string) => pick(index, "General", tab, section, label);
  const jason = (label: string) => pick(index, "Jason", "Time & Money", "TIME & MONEY", label);
  const lucia = (label: string) => pick(index, "Lucia", "Time & Money", "TIME & MONEY", label);

  const chapter = chapterOf(index);
  const completion = g(JL, "PARTNER PROGRESS", "STORY COMPLETION");
  const timePlayed = g(JL, "PARTNER PROGRESS", "TIME PLAYED");
  const earned = g("Earnings", "MONEY MADE", "TOTAL EARNED");
  const spent = g("Spending", "FINANCES", "TOTAL SPENT");
  const deaths = g("Deaths & Losses", "BUSTED & WASTED", "TOTAL DEATHS");
  const arrests = g("Deaths & Losses", "BUSTED & WASTED", "TOTAL ARRESTS");

  const together = g(JL, "PARTNER PROGRESS", "TIME PLAYED TOGETHER");
  const robberies = g(JL, "PARTNER PROGRESS", "ROBBERIES TOGETHER");
  const hands = g(JL, "PARTNER PROGRESS", "TIME HOLDING HANDS");

  const progressStats = ["STANDOUT VEHICLES FOUND", "UNIQUE WEAPON VARIANTS FOUND", "GYM MEMBERSHIPS PURCHASED"]
    .map((l) => g(JL, "PARTNER PROGRESS", l))
    .filter((s) => s !== undefined);
  const counts = ["SHOPS DISCOVERED", "MOD SHOPS FOUND", "GARAGES OWNED"]
    .map((l) => g(JL, "PARTNER PROGRESS", l))
    .filter((s) => s !== undefined);

  const counters = [
    g(JL, "DRUGS, FOOD & AMMO", "SHOTS FIRED"),
    g("Vehicle Theft & Combat", "COMBAT", "ENEMIES KILLED"),
    g("Vehicle Theft & Combat", "VEHICLE THEFT", "CARS STOLEN"),
    g("Wanted & Heat", "WANTED", "TIMES WANTED"),
    g("Vehicle Theft & Combat", "COMBAT", "STEALTH TAKEDOWNS"),
    g("Wanted & Heat", "WANTED", "ESCAPED FROM COPS"),
    g(JL, "DISTANCE TRAVELED", "BY LAND VEHICLE"),
    g(JL, "WELLBEING", "GYM EXERCISES COMPLETED"),
  ];
  const counterLabels = [
    "Shots fired",
    "Enemies killed",
    "Cars stolen",
    "Times wanted",
    "Stealth takedowns",
    "Escaped from cops",
    "By land vehicle",
    "Gym exercises",
  ];

  const spend = (section: string, label: string) => num(g("Spending", section, label));
  const segments: Segment[] = [
    { label: "Vehicles", value: spend("VEHICLES", "TOTAL SPENT ON VEHICLES"), color: "#B794FF" },
    { label: "Weapons & equipment", value: spend("WEAPONS", "TOTAL SPENT ON WEAPONS & EQUIPMENT"), color: "#7CB8FF" },
    { label: "Cosmetics", value: spend("COSMETICS", "TOTAL SPENT ON COSMETICS"), color: "#FFE07A" },
    { label: "Services", value: spend("SERVICES", "TOTAL SPENT ON SERVICES"), color: "#4FD1C5" },
    { label: "Retail", value: spend("RETAIL", "TOTAL SPENT ON RETAIL"), color: "#8F82B0" },
  ];

  const topEarnings = snapshot.stats
    .filter((s) => s.scope === "General" && s.tab === "Earnings" && s.section === "MONEY MADE")
    .filter((s) => s.unit === "USD" && s.label !== "TOTAL EARNED" && typeof s.value === "number")
    .sort((a, b) => Number(b.value) - Number(a.value))
    .slice(0, 5)
    .map((s) => ({ label: titleCase(s.label), value: Number(s.value) }));

  const timeText = timePlayed ? formatValue(timePlayed) : "\u2014";
  const timeSub = timePlayed && typeof timePlayed.value === "number" ? formatClock(timePlayed.value) : undefined;
  const deathsText = `${deaths ? formatValue(deaths) : "\u2014"} / ${arrests ? formatValue(arrests) : "\u2014"}`;

  return (
    <div className="page">
      <header className="page__head">
        <h1 className="page__title">Overview</h1>
        <p className="page__sub">{screenStats(snapshot).length} stats from the in-game stats screens</p>
      </header>

      <div className="grid grid--hero">
        <section className="card card--hero completion">
          <h2 className="card__title">Story completion</h2>
          <CompletionRing value={completion && typeof completion.value === "number" ? completion.value : 0} chapter={chapter?.number} />
          <div className="completion__text">
            <p className="completion__pct">{completion ? formatValue(completion) : "\u2014"}</p>
            {chapter ? (
              <p className="completion__chapter">
                Current chapter:{" "}
                <span className="nowrap">Chapter {chapter.number}</span>
                {chapter.name ? <span className="nowrap">{` \u00B7 ${titleCase(chapter.name)}`}</span> : null}
              </p>
            ) : null}
            <p className="muted">100% Completion tab is still locked in game.</p>
          </div>
        </section>
        <div className="kpis">
          <KpiTile label="Time played" text={timeText} sub={timeSub} />
          <KpiTile label="Deaths / arrests" text={deathsText} />
          <KpiTile stat={earned} label="Money earned" tone="earned" />
          <KpiTile stat={spent} label="Money spent" tone="spent" />
        </div>
      </div>

      <div className="grid grid--two">
        <section className="card">
          <h2 className="card__title">Jason vs Lucia</h2>
          <p className="split__names" aria-hidden="true">
            <span className="c-jason">Jason</span>
            <span className="c-lucia">Lucia</span>
          </p>
          <div className="stack">
            <SplitBar label="Time played" jason={num(jason("TIME PLAYED"))} lucia={num(lucia("TIME PLAYED"))} format={formatDuration} />
            <SplitBar label="Money earned" jason={num(jason("MONEY EARNED"))} lucia={num(lucia("MONEY EARNED"))} format={formatMoney} />
            <SplitBar label="Money spent" jason={num(jason("MONEY SPENT"))} lucia={num(lucia("MONEY SPENT"))} format={formatMoney} />
          </div>
          <dl className="facts">
            <div><dt className="label">Together</dt><dd>{together ? formatValue(together) : "\u2014"}</dd></div>
            <div><dt className="label">Robberies</dt><dd>{robberies ? formatValue(robberies) : "\u2014"}</dd></div>
            <div><dt className="label">Holding hands</dt><dd>{hands ? formatValue(hands) : "\u2014"}</dd></div>
          </dl>
          <Link to="/jason-and-lucia" className="link">Compare all character stats →</Link>
        </section>

        <section className="card">
          <h2 className="card__title">Collection</h2>
          <div className="stack">
            {progressStats.map((s) => (
              <ProgressStat key={s.label} stat={s} />
            ))}
          </div>
          <dl className="facts">
            {counts.map((s) => (
              <div key={s.label}>
                <dt className="label">{titleCase(s.label).replace(/ (Discovered|Found|Owned)$/, "")}</dt>
                <dd>{formatValue(s)}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <section className="card">
        <h2 className="card__title">Key counters</h2>
        <div className="counters">
          {counters.map((s, i) => (
            <KpiTile key={counterLabels[i]} stat={s} label={counterLabels[i]} desktopOnly={i === 4 || i === 5} />
          ))}
        </div>
      </section>

      <div className="grid grid--two">
        <section className="card">
          <h2 className="card__title">Where the money went</h2>
          <StackedBar segments={segments} />
        </section>
        <section className="card">
          <h2 className="card__title">Top earnings</h2>
          <RankBars items={topEarnings} total={num(earned)} />
          <Link to="/stats" className="link">See all earnings in Stats →</Link>
        </section>
      </div>

      <section className="card card--dashed">
        <h2 className="card__title">Changes</h2>
        <p className="muted">Changes since the previous stats update show on the Progress page.</p>
        <Link to="/progress" className="link">Open Progress →</Link>
      </section>
    </div>
  );
}
