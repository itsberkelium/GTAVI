import type { Scope } from "../data/selectors";

const SCOPES: Scope[] = ["General", "Jason", "Lucia"];

export function ScopeSwitch({ scope, onChange }: { scope: Scope; onChange: (s: Scope) => void }) {
  return (
    <div className="scope" role="group" aria-label="Stats scope">
      {SCOPES.map((s) => (
        <button key={s} type="button" className="scope__btn" aria-pressed={s === scope} onClick={() => onChange(s)}>
          {s}
        </button>
      ))}
    </div>
  );
}
