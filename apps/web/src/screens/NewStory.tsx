import { useState } from "react";
import { t } from "../i18n";
import { TopBar } from "../components/Screen";
import { Icon } from "../components/Icon";
import { transcript } from "../mock/data";

const prompts = ["Visit Grandma", "Go to the dentist", "Go to the supermarket"];

/** Voice capture (FR-3). Mock: static waveform and prefilled transcript. */
export function NewStory() {
  const [text, setText] = useState(transcript);
  return (
    <div className="screen">
      <TopBar back="/" title={t("new.title")} />
      <main className="scroll pad">
        <div className="listening">
          <span className="coral-mic" aria-hidden="true"><Icon name="mic" size={32} /></span>
          <div className="wave" aria-hidden="true">
            {Array.from({ length: 21 }, (_, i) => (
              <span key={i} style={{ height: 8 + ((i * 37) % 28) }} />
            ))}
          </div>
          <p className="label" role="status">{t("new.listening")}</p>
        </div>
        <label className="field">
          <span className="sr-only">{t("new.transcript")}</span>
          <textarea className="transcript" rows={3} value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        <p className="muted small">{t("new.hint")}</p>
        <ul className="chips wrap">
          {prompts.map((p) => (
            <li key={p}><button className="chip" onClick={() => setText(p)}>{p}</button></li>
          ))}
        </ul>
      </main>
      <footer className="footer">
        <div className="row">
          <button className="round-btn outline" aria-label={t("new.keyboard")}><Icon name="keyboard" /></button>
          <a href="#/generating" className="btn primary grow">{t("new.create")}</a>
        </div>
      </footer>
    </div>
  );
}
