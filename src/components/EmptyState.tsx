/** Shown while fewer than 2 stats files exist. */
export function EmptyState({ snapshotCount, title = "Changes will show here after the next stats update." }: { snapshotCount: number; title?: string }) {
  if (snapshotCount >= 2) return null;
  return (
    <div className="empty">
      <p>{title}</p>
    </div>
  );
}
