import { useSyncExternalStore, type MouseEvent, type ReactNode } from "react";

export const ROUTES = [
  { path: "/", label: "Overview" },
  { path: "/jason-and-lucia", label: "Jason & Lucia" },
  { path: "/stats", label: "Stats" },
  { path: "/progress", label: "Progress" },
] as const;

export type RoutePath = (typeof ROUTES)[number]["path"];

const EVENT = "app:navigate";

function subscribe(cb: () => void) {
  window.addEventListener("popstate", cb);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("popstate", cb);
    window.removeEventListener(EVENT, cb);
  };
}

/** Current route. Unknown paths show Overview. */
export function usePath(): RoutePath {
  const raw = useSyncExternalStore(subscribe, () => window.location.pathname, () => "/");
  const clean = raw.length > 1 ? raw.replace(/\/+$/, "") : raw;
  return ROUTES.find((r) => r.path === clean)?.path ?? "/";
}

export function navigate(path: string) {
  if (window.location.pathname !== path) window.history.pushState({}, "", path);
  window.dispatchEvent(new Event(EVENT));
  window.scrollTo({ top: 0 });
}

export function Link({ to, className, children, ariaCurrent }: { to: string; className?: string; children: ReactNode; ariaCurrent?: boolean }) {
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(to);
  };
  return (
    <a href={to} onClick={onClick} className={className} aria-current={ariaCurrent ? "page" : undefined}>
      {children}
    </a>
  );
}
