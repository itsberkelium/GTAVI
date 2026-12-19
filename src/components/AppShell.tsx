import type { ReactNode } from "react";
import { Link, ROUTES, usePath, type RoutePath } from "../lib/router";
import { LastUpdated } from "./LastUpdated";
import { BerkeMark, ClaudeMark, GitHubMark, OverviewIcon, PairIcon, ProgressIcon, StatsIcon, SunsetMark } from "./Icons";

const ICONS: Record<RoutePath, ReactNode> = {
  "/": <OverviewIcon />,
  "/jason-and-lucia": <PairIcon />,
  "/stats": <StatsIcon />,
  "/progress": <ProgressIcon />,
};

export function AppShell({ children, capturedAt }: { children: ReactNode; capturedAt?: string }) {
  const path = usePath();
  return (
    <div className="shell">
      <header className="header">
        <div className="header__inner">
          <Link to="/" className="brand">
            <SunsetMark />
            <span className="brand__text">
              <span className="brand__title">GTA VI Stats</span>
              <span className="brand__sub">Berke · PS5</span>
            </span>
          </Link>
          <nav className="topnav" aria-label="Main">
            {ROUTES.map((r) => (
              <Link key={r.path} to={r.path} className="topnav__link" ariaCurrent={r.path === path}>
                {r.label}
              </Link>
            ))}
          </nav>
          {capturedAt ? <LastUpdated capturedAt={capturedAt} /> : null}
        </div>
      </header>
      <main className="main" id="main">
        {children}
      </main>
      <footer className="footer">
        <p>
          Stats are copied from the in-game stats screens, exactly as the game shows them. Fan project, not affiliated
          with Rockstar Games.
        </p>
        <div className="footer__row">
          <p className="footer__made">
            <span>Made with</span>
            <ClaudeMark size={16} />
            <span>by</span>
            <a className="footer__logo" href="https://berke.dev" target="_blank" rel="noopener" aria-label="Berke, berke.dev">
              <BerkeMark size={22} />
            </a>
          </p>
          <a className="footer__logo" href="https://github.com/itsberkelium/GTAVI" target="_blank" rel="noopener" aria-label="Source code on GitHub">
            <GitHubMark size={22} />
          </a>
        </div>
      </footer>
      <nav className="tabbar" aria-label="Main">
        {ROUTES.map((r) => (
          <Link key={r.path} to={r.path} className="tabbar__link" ariaCurrent={r.path === path}>
            {ICONS[r.path]}
            <span>{r.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
