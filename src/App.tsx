import { AppShell } from "./components/AppShell";
import { SnapshotProvider, useSnapshotState } from "./lib/useSnapshot";
import { usePath } from "./lib/router";
import { Overview } from "./views/Overview";
import { JasonLucia } from "./views/JasonLucia";
import { Stats } from "./views/Stats";
import { Progress } from "./views/Progress";

function Routes() {
  const path = usePath();
  const state = useSnapshotState();
  const capturedAt = state.status === "ready" ? state.snapshot.capturedAt : undefined;
  return (
    <AppShell capturedAt={capturedAt}>
      {state.status === "loading" ? (
        <p className="status" role="status">Loading stats…</p>
      ) : state.status === "error" ? (
        <p className="status" role="alert">The stats could not be loaded. Please try again later.</p>
      ) : path === "/jason-and-lucia" ? (
        <JasonLucia snapshot={state.snapshot} index={state.index} />
      ) : path === "/stats" ? (
        <Stats snapshot={state.snapshot} />
      ) : path === "/progress" ? (
        <Progress snapshot={state.snapshot} index={state.index} />
      ) : (
        <Overview snapshot={state.snapshot} index={state.index} />
      )}
    </AppShell>
  );
}

export function App() {
  return (
    <SnapshotProvider>
      <Routes />
    </SnapshotProvider>
  );
}
