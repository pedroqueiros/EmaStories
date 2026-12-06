import { useEffect, useRef, useState } from "react";
import { t } from "../i18n";
import { TopBar } from "../components/Screen";
import { Mascot } from "../components/Mascot";
import { Icon } from "../components/Icon";
import { api } from "../lib/api";
import { getTranscript } from "../lib/draft";
import { go } from "../lib/router";

/** Staged progress while the story is written (FR-3.5, NFR-1). A failure keeps the transcript and offers a retry (NFR-5). */
export function Generating() {
  const [stage, setStage] = useState(0);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const started = useRef(-1);

  useEffect(() => {
    const words = getTranscript();
    if (!words) { go("/new"); return; }
    if (started.current === attempt) return;
    started.current = attempt;
    setError("");
    setStage(0);
    const timers = [window.setTimeout(() => setStage(1), 3500), window.setTimeout(() => setStage(2), 8000)];
    api.generateStory(words).then(
      (story) => { setStage(3); go(`/review/${story.id}`); },
      (e: unknown) => setError(e instanceof Error ? e.message : "Something went wrong."),
    ).finally(() => timers.forEach(window.clearTimeout));
  }, [attempt]);

  const rows = ["gen.checklist.write", "gen.checklist.pictures", "gen.checklist.rules"] as const;
  const headline = stage === 0 ? t("gen.stage.write") : stage === 1 ? t("gen.pictures") : t("gen.stage.rules");

  return (
    <div className="screen">
      <TopBar back="/new" title={t("gen.title")} />
      <main className="scroll pad center-col">
        {error ? (
          <>
            <Mascot size={96} />
            <h2>{t("gen.error.title")}</h2>
            <p className="err" role="alert">{error}</p>
            <button className="btn primary" onClick={() => setAttempt((n) => n + 1)}>{t("gen.retry")}</button>
            <a href="#/new" className="btn ghost">{t("gen.edit")}</a>
          </>
        ) : (
          <>
            <div className="bob"><Mascot size={120} /></div>
            <p className="label" role="status">{headline}</p>
            <ul className="checklist">
              {rows.map((k, i) => (
                <li key={k} className={stage > i ? "done" : ""}>
                  <span className="tick" aria-hidden="true">{stage > i && <Icon name="check" size={16} />}</span>
                  {t(k)}
                </li>
              ))}
            </ul>
            <p className="muted small">{t("gen.privacy")}</p>
          </>
        )}
      </main>
    </div>
  );
}
