import { useEffect } from "react";
import { t } from "../i18n";
import { TopBar } from "../components/Screen";
import { Mascot } from "../components/Mascot";
import { Icon } from "../components/Icon";
import { go } from "../lib/router";

/** Staged progress (FR-3.5, NFR-1). Mock: moves on to review after a moment. */
export function Generating() {
  useEffect(() => {
    const id = window.setTimeout(() => go("/review"), 3500);
    return () => window.clearTimeout(id);
  }, []);
  const rows = [
    ["gen.checklist.write", true],
    ["gen.checklist.pictures", false],
    ["gen.checklist.rules", false],
  ] as const;
  return (
    <div className="screen">
      <TopBar title={t("gen.title")} />
      <main className="scroll pad center-col">
        <div className="bob"><Mascot size={120} /></div>
        <p className="label" role="status">{t("gen.pictures")}</p>
        <ul className="checklist">
          {rows.map(([k, done]) => (
            <li key={k} className={done ? "done" : ""}>
              <span className="tick" aria-hidden="true">{done && <Icon name="check" size={16} />}</span>
              {t(k)}
            </li>
          ))}
        </ul>
        <p className="muted small">{t("gen.privacy")}</p>
      </main>
    </div>
  );
}
