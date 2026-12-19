import { LockIcon } from "./Icons";

export type TabItem = { name: string; count?: number; locked?: boolean };

/** Side list on desktop, horizontal chips on mobile (same markup, CSS decides). */
export function TabMenu({ tabs, active, onChange }: { tabs: TabItem[]; active: string; onChange: (name: string) => void }) {
  return (
    <div className="tabmenu" role="group" aria-label="Stat tabs">
      {tabs.map((t) => (
        <button
          key={t.name}
          type="button"
          className={`tabmenu__item${t.locked ? " is-locked" : ""}`}
          aria-pressed={t.name === active}
          disabled={t.locked}
          onClick={() => onChange(t.name)}
        >
          <span className="tabmenu__name">{t.name}</span>
          {t.locked ? (
            <span className="tabmenu__count tabmenu__count--locked">
              <LockIcon /> Locked
            </span>
          ) : (
            <span className="tabmenu__count">{t.count}</span>
          )}
        </button>
      ))}
    </div>
  );
}
