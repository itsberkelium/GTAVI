import type { ReactNode } from "react";

function Svg({ children, size = 24 }: { children: ReactNode; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {children}
    </svg>
  );
}

export const OverviewIcon = () => (
  <Svg>
    <rect x="4" y="4" width="7" height="7" rx="1.5" />
    <rect x="13" y="4" width="7" height="7" rx="1.5" />
    <rect x="4" y="13" width="7" height="7" rx="1.5" />
    <rect x="13" y="13" width="7" height="7" rx="1.5" />
  </Svg>
);
export const PairIcon = () => (
  <Svg>
    <circle cx="9" cy="9" r="3.2" />
    <circle cx="16" cy="10" r="2.6" />
    <path d="M3.5 19c.5-3 2.7-4.8 5.5-4.8s5 1.8 5.5 4.8" />
    <path d="M15 14.4c2.6-.3 4.9 1.1 5.5 4.1" />
  </Svg>
);
export const StatsIcon = () => (
  <Svg>
    <path d="M5 20V10" />
    <path d="M12 20V4" />
    <path d="M19 20v-7" />
  </Svg>
);
export const ProgressIcon = () => (
  <Svg>
    <path d="M3.5 17.5l5-5 3.5 3.5 7.5-8" />
    <path d="M15 8h4.5v4.5" />
  </Svg>
);
export const InfoIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true" focusable="false">
    <circle cx="8" cy="8" r="6.5" />
    <path d="M8 7.2v4" />
    <circle cx="8" cy="4.9" r=".4" fill="currentColor" />
  </svg>
);
export const LockIcon = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    <rect x="3" y="7" width="10" height="7" rx="1.5" />
    <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
  </svg>
);

/** Original sunset mark: a circle cut into 4 colour bands. */
export function SunsetMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id="sunset-clip">
          <circle cx="16" cy="16" r="15" />
        </clipPath>
      </defs>
      <g clipPath="url(#sunset-clip)">
        <rect width="32" height="9" fill="#B794FF" />
        <rect y="9" width="32" height="7" fill="#FF4F9A" />
        <rect y="16" width="32" height="6" fill="#FFA45C" />
        <rect y="22" width="32" height="10" fill="#FFE07A" />
        <rect y="9" width="32" height="1.4" fill="#0E0A1A" />
        <rect y="16" width="32" height="1.4" fill="#0E0A1A" />
        <rect y="22" width="32" height="1.4" fill="#0E0A1A" />
      </g>
    </svg>
  );
}
