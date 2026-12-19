import { formatDateTime, formatRelative } from "../lib/format";

export function LastUpdated({ capturedAt }: { capturedAt: string }) {
  const absolute = formatDateTime(capturedAt);
  const relative = formatRelative(capturedAt);
  return (
    <p className="last-updated" title="Last updated">
      <span className="live-dot" aria-hidden="true" />
      <span className="sr-only">Last updated: </span>
      <time dateTime={capturedAt}>
        {absolute}
        {relative ? <span className="last-updated__rel"> · {relative}</span> : null}
      </time>
    </p>
  );
}
