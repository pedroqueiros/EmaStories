import { useEffect, useState } from "react";
import type { Story } from "@emastories/shared";
import { api } from "../lib/api";
import { t } from "../i18n";
import { Icon } from "../components/Icon";
import { Picture } from "../components/Picture";
import { go } from "../lib/router";
import { speak, stopSpeaking } from "../lib/speech";
import { useChild } from "../lib/session";
import { finalStory } from "../mock/data";

/** "What Leo sees": one step at a time, read aloud (FR-7). Only reached from Show Leo (NFR-3). */
export function ChildView({ storyId }: { storyId?: string }) {
  const [story, setStory] = useState<Story | null>(storyId ? null : finalStory);
  useEffect(() => {
    if (storyId) api.story(storyId).then(setStory, () => go("/"));
  }, [storyId]);
  if (!story) return <main className="child" aria-busy="true" />;
  return <ChildPlayer story={story} />;
}

function ChildPlayer({ story }: { story: Story }) {
  const child = useChild();
  const steps = story.steps;
  const [i, setI] = useState(0);
  const [muted, setMuted] = useState(false);
  const last = i === steps.length - 1;
  const step = steps[i]!;

  useEffect(() => {
    if (!muted) speak(step.text, story.language);
    else stopSpeaking();
  }, [i, muted, step.text, story.language]);
  useEffect(() => stopSpeaking, []);

  const prev = () => setI((n) => Math.max(0, n - 1));
  const next = () => (last ? go(story.id === "dentist" ? "/review" : `/review/${story.id}`) : setI((n) => n + 1));

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
      if (e.key === "Escape") go(story.id === "dentist" ? "/review" : `/review/${story.id}`);
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  });

  return (
    <main className="child" aria-label={t("child.title", { name: child.name })}>
      <div className="child-progress" role="progressbar" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={i + 1} aria-valuetext={t("child.progress", { n: i + 1, total: steps.length })}>
        {steps.map((s, k) => (
          <span key={s.id} className={k <= i ? "seg on" : "seg"} />
        ))}
      </div>
      <div className="child-top">
        <a href={story.id === "dentist" ? "#/review" : `#/review/${story.id}`} className="round-btn plain" aria-label={t("common.close")}>
          <Icon name="close" size={26} />
        </a>
        <button className="round-btn plain" aria-pressed={muted} aria-label={muted ? t("child.mute") : t("child.sound")} onClick={() => setMuted((m) => !m)}>
          <Icon name={muted ? "muted" : "speaker"} size={26} />
        </button>
      </div>
      <div className="child-stage" aria-live="polite">
        <div key={step.id} className="child-step">
          <div className="child-pics">
            {step.tokens.map((tk, k) => (
              <Picture key={k} concept={tk.concept} label={tk.word} size={104} />
            ))}
          </div>
          <p className="child-text">{step.text}</p>
        </div>
      </div>
      <div className="child-controls">
        <button className="child-btn" aria-label={t("common.back")} onClick={prev} disabled={i === 0}>
          <Icon name="back" size={28} />
        </button>
        <span className="child-count">{t("child.progress", { n: i + 1, total: steps.length })}</span>
        <button className="child-btn primary" aria-label={last ? t("child.finish") : t("common.next")} onClick={next}>
          <Icon name={last ? "check" : "next"} size={28} />
        </button>
      </div>
    </main>
  );
}
