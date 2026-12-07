import { useEffect, useState } from "react";
import type { Step, Story, Token } from "@emastories/shared";
import { t } from "../i18n";
import { TopBar } from "../components/Screen";
import { Icon } from "../components/Icon";
import { Mascot } from "../components/Mascot";
import { Sheet } from "../components/Sheet";
import { StepCells } from "../components/StepCells";
import { Picture } from "../components/Picture";
import { api } from "../lib/api";
import { useChild } from "../lib/session";
import { draftStory, pictureCandidates } from "../mock/data";

type Sheeted =
  | { kind: "answer"; stepId: string }
  | { kind: "edit"; stepId: string }
  | { kind: "add" }
  | { kind: "picker"; token: Token }
  | null;

/** Loads the generated story (FR-5.1). Without an id it shows the mock story, for design review. */
export function Review({ storyId }: { storyId?: string }) {
  const [story, setStory] = useState<Story | null>(storyId ? null : draftStory);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!storyId) return;
    api.story(storyId).then(setStory, () => setFailed(true));
  }, [storyId]);
  if (failed) return <div className="screen"><TopBar back="/" /><p className="pad err" role="alert">{t("review.notFound")}</p></div>;
  if (!story) return <div className="screen"><TopBar back="/" /><p className="pad" role="status">{t("review.loading")}</p></div>;
  return <ReviewEditor key={story.id} initial={story} />;
}

/** Review screen with its sheets (FR-5). Edits are local until step 4 persists them. */
function ReviewEditor({ initial }: { initial: Story }) {
  const child = useChild();
  const [story, setStory] = useState<Story>(initial);
  const [sheet, setSheet] = useState<Sheeted>(null);
  const [updated, setUpdated] = useState(false);
  const [saved, setSaved] = useState(false);

  const open = story.steps.filter((s) => s.question).length;
  const close = () => setSheet(null);
  const patch = (id: string, f: (s: Step) => Step) => setStory((st) => ({ ...st, steps: st.steps.map((s) => (s.id === id ? f(s) : s)) }));
  const move = (i: number, d: -1 | 1) =>
    setStory((st) => {
      const steps = [...st.steps];
      const j = i + d;
      if (j < 0 || j >= steps.length) return st;
      [steps[i], steps[j]] = [steps[j]!, steps[i]!];
      return { ...st, steps };
    });
  const answer = (id: string, who: string) => {
    patch(id, (s) => {
      const { question: _q, ...rest } = s;
      return { ...rest, text: t("review.answerSentence", { who, name: child.name }), tokens: [{ word: who, concept: /^(mum|mãe|mae)$/i.test(who) ? "mum" : /^(grandma|avó|avo)$/i.test(who) ? "grandma" : "person", kind: "person" }, { word: "goes", concept: "go", kind: "verb" }, { word: child.name, concept: "child", kind: "person" }] };
    });
    setUpdated(true);
    close();
  };

  const target = sheet && "stepId" in sheet ? story.steps.find((s) => s.id === sheet.stepId) : undefined;
  const targetIndex = target ? story.steps.indexOf(target) : -1;

  return (
    <div className="screen">
      <TopBar
        back="/"
        title={story.title}
        right={
          <button className="round-btn plain" aria-label={t("review.save")} onClick={() => setSaved(true)}>
            <Icon name="bookmark" fill={saved ? "currentColor" : "none"} />
          </button>
        }
      />
      <main className="scroll pad">
        {updated ? (
          <p className="banner ok" role="status">{t("review.updated")}</p>
        ) : (
          <div className="assistant">
            <Mascot size={44} />
            <p>{open === 1 ? t("review.assistant", { steps: story.steps.length }) : open > 1 ? t("review.assistant.many", { steps: story.steps.length, questions: open }) : t("review.assistant.done", { steps: story.steps.length })}</p>
          </div>
        )}
        <ol className="steps">
          {story.steps.map((s, i) => (
            <li key={s.id} className="card step">
              <div className="step-head">
                <h2>{t("review.step", { n: i + 1 })}</h2>
                <div className="row tight">
                  <button className="round-btn plain" aria-label={t("review.up", { n: i + 1 })} disabled={i === 0} onClick={() => move(i, -1)}><Icon name="up" /></button>
                  <button className="round-btn plain" aria-label={t("review.down", { n: i + 1 })} disabled={i === story.steps.length - 1} onClick={() => move(i, 1)}><Icon name="down" /></button>
                  <button className="round-btn plain" aria-label={t("review.edit", { n: i + 1 })} onClick={() => setSheet({ kind: "edit", stepId: s.id })}><Icon name="edit" /></button>
                </div>
              </div>
              <StepCells tokens={s.tokens} onPick={(tk) => setSheet({ kind: "picker", token: tk })} label={(tk) => t("review.tapPicture", { word: tk.word })} />
              <p className="sentence">{s.text}</p>
              {s.question && (
                <div className="question">
                  <strong>{s.question.text}</strong>
                  <div className="row">
                    <button className="btn small primary" onClick={() => setSheet({ kind: "answer", stepId: s.id })}>{t("review.answer")}</button>
                    <button className="btn small ghost" onClick={() => patch(s.id, ({ question: _q, ...r }) => r)}>{t("review.skip")}</button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ol>
        <button className="btn outline" onClick={() => setSheet({ kind: "add" })}><Icon name="plus" /> {t("review.addStep")}</button>
        <button className="btn ghost"><Icon name="sparkle" /> {t("review.editAll")}</button>
        {story.rule_check.notes.length > 0 && (
          <div className="note" role="note">
            <strong>{t("review.rulesNotes")}</strong>
            <ul>{story.rule_check.notes.map((n) => <li key={n}>{n}</li>)}</ul>
          </div>
        )}
        <p className="muted small center">
          {story.rule_check.passed && <><Icon name="check" size={14} /> {t("review.rules")}<br /></>}
          {t("review.attribution")}
        </p>
      </main>
      <footer className="footer">
        <a href={initial.id === "draft" ? "#/child" : `#/child/${initial.id}`} className="btn primary"><Icon name="eye" /> {t("review.show", { name: child.name })}</a>
      </footer>
      {saved && (
        <div className="toast" role="status" onAnimationEnd={() => setSaved(false)}>{t("review.saved")}</div>
      )}

      {sheet?.kind === "answer" && target?.question && (
        <AnswerSheet question={target.question.text} suggestions={target.question.suggestions} onCancel={close} onAnswer={(w) => answer(target.id, w)} />
      )}
      {sheet?.kind === "edit" && target && (
        <EditSheet n={targetIndex + 1} step={target} onCancel={close} onPick={(tk) => setSheet({ kind: "picker", token: tk })}
          onDelete={() => { setStory((st) => ({ ...st, steps: st.steps.filter((s) => s.id !== target.id) })); close(); }}
          onSave={(text) => { patch(target.id, (s) => ({ ...s, text })); close(); }} />
      )}
      {sheet?.kind === "add" && (
        <AddSheet onCancel={close} onSave={(text) => {
          setStory((st) => ({ ...st, steps: [...st.steps, { id: `n${st.steps.length}`, text, tokens: [{ word: child.name, concept: "child", kind: "person" }] }] }));
          close();
        }} />
      )}
      {sheet?.kind === "picker" && <PickerSheet word={sheet.token.word.replace(/^the /, "")} onClose={close} />}
    </div>
  );
}

function AnswerSheet({ question, suggestions, onCancel, onAnswer }: { question: string; suggestions: string[]; onCancel: () => void; onAnswer: (w: string) => void }) {
  const [v, setV] = useState("");
  return (
    <Sheet title={question} onClose={onCancel}>
      <h2>{question}</h2>
      <p className="muted">{t("answer.hint")}</p>
      <ul className="chips wrap">
        {suggestions.map((s) => <li key={s}><button className={v === s ? "chip on" : "chip"} onClick={() => setV(s)}>{s}</button></li>)}
      </ul>
      <label className="field">
        <span>{t("answer.yours")}</span>
        <div className="input-row">
          <input value={v} onChange={(e) => setV(e.target.value)} />
          <button type="button" className="round-btn coral" aria-label={t("answer.mic")}><Icon name="mic" /></button>
        </div>
      </label>
      <div className="row">
        <button className="btn ghost grow" onClick={onCancel}>{t("common.cancel")}</button>
        <button className="btn primary grow" disabled={!v.trim()} onClick={() => onAnswer(v.trim())}>{t("review.answer")}</button>
      </div>
    </Sheet>
  );
}

function EditSheet({ n, step, onCancel, onSave, onDelete, onPick }: { n: number; step: Step; onCancel: () => void; onSave: (t: string) => void; onDelete: () => void; onPick: (tk: Token) => void }) {
  const [v, setV] = useState(step.text);
  return (
    <Sheet title={t("edit.title", { n })} onClose={onCancel}>
      <h2>{t("edit.title", { n })}</h2>
      <label className="field">
        <span>{t("edit.sentence")}</span>
        <textarea rows={2} value={v} onChange={(e) => setV(e.target.value)} />
      </label>
      <p className="label">{t("edit.pictures")}</p>
      <StepCells tokens={step.tokens} onPick={onPick} label={(tk) => t("review.tapPicture", { word: tk.word })} />
      <button className="btn danger-ghost" onClick={onDelete}>{t("edit.delete")}</button>
      <div className="row">
        <button className="btn ghost grow" onClick={onCancel}>{t("common.cancel")}</button>
        <button className="btn primary grow" onClick={() => onSave(v.trim() || step.text)}>{t("common.save")}</button>
      </div>
    </Sheet>
  );
}

function AddSheet({ onCancel, onSave }: { onCancel: () => void; onSave: (text: string) => void }) {
  const child = useChild();
  const [v, setV] = useState(t("add.default", { name: child.name }));
  const words = v.trim() ? v.trim().split(/\s+/).length : 0;
  return (
    <Sheet title={t("add.title")} onClose={onCancel}>
      <h2>{t("add.title")}</h2>
      <p className="muted">{t("add.sub")}</p>
      <label className="field">
        <span>{t("add.label")}</span>
        <div className="input-row">
          <input value={v} onChange={(e) => setV(e.target.value)} />
          <button type="button" className="round-btn coral" aria-label={t("answer.mic")}><Icon name="mic" /></button>
        </div>
      </label>
      <p className={words > 12 ? "small err" : "muted small"}>{t("add.limit")} · {words} / 12</p>
      <div className="row">
        <button className="btn ghost grow" onClick={onCancel}>{t("common.cancel")}</button>
        <button className="btn primary grow" disabled={words === 0 || words > 12} onClick={() => onSave(v.trim())}>{t("add.save")}</button>
      </div>
    </Sheet>
  );
}

function PickerSheet({ word, onClose }: { word: string; onClose: () => void }) {
  const child = useChild();
  const [sel, setSel] = useState("dentist_chair");
  const [always, setAlways] = useState(true);
  return (
    <Sheet title={t("picker.title", { word })} onClose={onClose}>
      <h2>{t("picker.title", { word })}</h2>
      <p className="muted">{t("picker.sub", { name: child.name })}</p>
      <div className="input-row">
        <input type="search" aria-label={t("picker.search")} placeholder={t("picker.search")} defaultValue={word} />
        <button className="btn small outline">{t("picker.searchButton")}</button>
      </div>
      <div className="grid" role="radiogroup" aria-label={t("picker.title", { word })}>
        {pictureCandidates.map((c) => (
          <button key={c} role="radio" aria-checked={sel === c} aria-label={c.replace("_", " ")} className={sel === c ? "pick on" : "pick"} onClick={() => setSel(c)}>
            <Picture concept={c} label={c} size={84} />
          </button>
        ))}
      </div>
      <label className="check">
        <input type="checkbox" checked={always} onChange={(e) => setAlways(e.target.checked)} />
        {t("picker.always", { word })}
      </label>
      <div className="row">
        <button className="btn ghost grow" onClick={onClose}>{t("common.cancel")}</button>
        <button className="btn primary grow" onClick={onClose}>{t("common.apply")}</button>
      </div>
    </Sheet>
  );
}
