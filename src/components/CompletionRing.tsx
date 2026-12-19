export function CompletionRing({ value, chapter }: { value: number; chapter?: number }) {
  const safe = Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 0;
  const r = 54;
  const c = 2 * Math.PI * r;
  const text = `${Math.round(safe * 10) / 10}%`;
  return (
    <div className="ring" role="img" aria-label={chapter !== undefined ? `Story completion ${text}, chapter ${chapter}` : `Story completion ${text}`}>
      <svg viewBox="0 0 140 140" width="100%" height="100%" aria-hidden="true" focusable="false">
        <circle cx="70" cy="70" r={r} fill="none" stroke="var(--line)" strokeWidth="12" />
        <circle
          cx="70"
          cy="70"
          r={r}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={`${(c * safe) / 100} ${c}`}
          transform="rotate(-90 70 70)"
        />
      </svg>
      {chapter !== undefined ? (
        <span className="ring__center">
          <span className="ring__label">Chapter</span>
          <span className="ring__value">{chapter}</span>
        </span>
      ) : null}
    </div>
  );
}
