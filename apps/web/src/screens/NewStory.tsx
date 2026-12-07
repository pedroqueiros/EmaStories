import { useEffect, useRef, useState } from "react";
import { t } from "../i18n";
import { TopBar } from "../components/Screen";
import { Icon } from "../components/Icon";
import { go } from "../lib/router";
import { getTranscript, setTranscript } from "../lib/draft";
import { sttSupported, startListening } from "../lib/stt";

const promptKeys = ["prompt.grandma", "prompt.dentist", "prompt.supermarket"] as const;

/** Voice capture (FR-3.1 to FR-3.4). Starts listening straight away; typing always works (FR-3.3, NFR-5). */
export function NewStory() {
  const [text, setText] = useState(getTranscript());
  const [listening, setListening] = useState(false);
  const [note, setNote] = useState(sttSupported() ? "" : t("new.noVoice"));
  const stop = useRef<(() => void) | null>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const base = useRef("");

  const listen = () => {
    base.current = text.trim();
    setNote("");
    setListening(true);
    stop.current = startListening({
      onText: (spoken) => setText([base.current, spoken].filter(Boolean).join(" ")),
      onEnd: () => setListening(false),
      onError: (code) => {
        setListening(false);
        if (code === "not-allowed" || code === "service-not-allowed") setNote(t("new.denied"));
        else if (code === "unsupported") setNote(t("new.noVoice"));
      },
    });
  };
  const halt = () => { stop.current?.(); setListening(false); };

  useEffect(() => {
    if (sttSupported()) listen();
    return () => stop.current?.();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const ready = text.trim().length >= 3;
  const create = () => {
    halt();
    setTranscript(text.trim());
    go("/generating");
  };

  return (
    <div className="screen">
      <TopBar back="/" title={t("new.title")} />
      <main className="scroll pad">
        <div className="listening">
          <button className="coral-mic" onClick={listening ? halt : listen} disabled={!sttSupported()} aria-label={listening ? t("new.stop") : t("new.mic")} aria-pressed={listening}>
            <Icon name="mic" size={32} />
          </button>
          <div className={listening ? "wave live" : "wave"} aria-hidden="true">
            {Array.from({ length: 21 }, (_, i) => (
              <span key={i} style={{ height: 8 + ((i * 37) % 28) }} />
            ))}
          </div>
          <p className="label" role="status">{listening ? t("new.listening") : note}</p>
        </div>
        <label className="field">
          <span className="sr-only">{t("new.transcript")}</span>
          <textarea ref={area} className="transcript" rows={4} value={text} placeholder={t("new.placeholder")} onChange={(e) => setText(e.target.value)} />
        </label>
        <p className="muted small">{t("new.hint")}</p>
        <ul className="chips wrap">
          {promptKeys.map((k) => (
            <li key={k}><button className="chip" onClick={() => { halt(); setText(t(k)); }}>{t(k)}</button></li>
          ))}
        </ul>
      </main>
      <footer className="footer">
        <div className="row">
          <button className="round-btn outline" aria-label={t("new.keyboard")} onClick={() => { halt(); area.current?.focus(); }}><Icon name="keyboard" /></button>
          <button className="btn primary grow" disabled={!ready} onClick={create}>{t("new.create")}</button>
        </div>
      </footer>
    </div>
  );
}
