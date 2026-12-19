import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { loadLatest } from "../data/loadData";
import type { StatsSnapshot } from "../data/types";
import { buildIndex, type StatIndex } from "../data/selectors";

type State =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; snapshot: StatsSnapshot; index: StatIndex };

const Ctx = createContext<State>({ status: "loading" });

/** Loads /data/latest.json once. History files are loaded by the Progress view only. */
export function SnapshotProvider({ children }: { children: ReactNode }) {
  const [raw, setRaw] = useState<StatsSnapshot | "error" | null>(null);
  useEffect(() => {
    let live = true;
    loadLatest().then(
      (s) => live && setRaw(s),
      () => live && setRaw("error"),
    );
    return () => {
      live = false;
    };
  }, []);
  const value = useMemo<State>(() => {
    if (raw === null) return { status: "loading" };
    if (raw === "error") return { status: "error" };
    return { status: "ready", snapshot: raw, index: buildIndex(raw) };
  }, [raw]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useSnapshotState = () => useContext(Ctx);
