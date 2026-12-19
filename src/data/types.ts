export type Stat = {
  scope: "General" | "Jason" | "Lucia";
  tab: string;
  section: string;
  label: string;
  value: number | string;
  unit?: string;
  max?: number;
  confidence?: "low";
};

export type StatsSnapshot = {
  schemaVersion: 1;
  capturedAt: string;
  stats: Stat[];
};

export type HistoryEntry = {
  file: string;
  capturedAt: string;
  statCount: number;
};
