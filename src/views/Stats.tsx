import { useMemo, useState } from "react";
import type { StatsSnapshot } from "../data/types";
import { noteOf, sectionsOf, splitSection, tabsOf, type Scope, type Section } from "../data/selectors";
import { ScopeSwitch } from "../components/ScopeSwitch";
import { TabMenu, type TabItem } from "../components/TabMenu";
import { StatSection } from "../components/StatSection";

const LOCKED_TAB = "100% Completion";

type Card = { section: Section; wide: boolean };

/** Puts sections in a 2-column grid without gaps: a wide card only starts a new row, and a lone last card spans both columns. */
export function layoutCards(sections: Section[], wideNames: string[]): Card[] {
  const queue = [...sections];
  const out: Card[] = [];
  let open = false; // one half row is filled
  while (queue.length > 0) {
    const isWide = (s: Section) => wideNames.includes(s.name);
    let i = 0;
    if (open && isWide(queue[0])) {
      const alt = queue.findIndex((s) => !isWide(s));
      if (alt === -1) {
        out[out.length - 1].wide = true;
        open = false;
      } else {
        i = alt;
      }
    }
    const [section] = queue.splice(i, 1);
    if (isWide(section)) {
      out.push({ section, wide: true });
    } else {
      out.push({ section, wide: false });
      open = !open;
    }
  }
  if (open && out.length > 0) out[out.length - 1].wide = true;
  return out;
}

export function Stats({ snapshot }: { snapshot: StatsSnapshot }) {
  const [scope, setScope] = useState<Scope>("General");
  const [tab, setTab] = useState<string | undefined>(undefined);

  const tabs = useMemo(() => tabsOf(snapshot, scope), [snapshot, scope]);
  const active = tab && tabs.some((t) => t.name === tab) ? tab : tabs[0]?.name;
  const items: TabItem[] = [
    ...tabs.map((t) => ({ name: t.name, count: t.count })),
    ...(scope === "General" ? [{ name: LOCKED_TAB, locked: true }] : []),
  ];

  const cards = useMemo(() => {
    if (!active) return [];
    const sections = sectionsOf(snapshot, scope, active);
    return layoutCards(sections, ["RETAIL"]);
  }, [snapshot, scope, active]);

  return (
    <div className="page">
      <header className="page__head">
        <h1 className="page__title">Stats</h1>
        <p className="page__sub">Every stat from the in-game stats screens</p>
      </header>
      <ScopeSwitch
        scope={scope}
        onChange={(s) => {
          setScope(s);
          setTab(undefined);
        }}
      />
      <div className="statslayout">
        <TabMenu tabs={items} active={active ?? ""} onChange={setTab} />
        <div className="sections">
          {cards.map(({ section, wide }) => {
            const { total, rows } = splitSection(scope, active ?? "", section);
            return (
              <StatSection
                key={`${scope}|${active}|${section.name}`}
                title={section.name}
                total={total}
                stats={rows}
                note={noteOf(scope, active ?? "", section.name)}
                wide={wide}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
