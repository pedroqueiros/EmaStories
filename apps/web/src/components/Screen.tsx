import type { ReactNode } from "react";
import { t } from "../i18n";
import { Icon } from "./Icon";
import { BottomNav } from "./BottomNav";

export function TopBar({ title, back, right }: { title?: string; back?: string; right?: ReactNode }) {
  return (
    <header className="topbar">
      {back ? (
        <a href={`#${back}`} className="round-btn plain" aria-label={t("common.back")}>
          <Icon name="back" />
        </a>
      ) : (
        <span className="round-btn" />
      )}
      <h1 className="topbar-title">{title}</h1>
      <div className="topbar-right">{right ?? <span className="round-btn" />}</div>
    </header>
  );
}

/** Scrollable page with the bottom nav, for the four tab screens. */
export function TabScreen({ active, children }: { active: string; children: ReactNode }) {
  return (
    <div className="screen">
      <main className="scroll">{children}</main>
      <BottomNav active={active} />
    </div>
  );
}
