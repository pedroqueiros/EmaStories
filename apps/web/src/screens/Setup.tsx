import { useState } from "react";
import type { Level, Pronoun } from "@emastories/shared";
import { t, type MessageKey } from "../i18n";
import { TopBar } from "../components/Screen";
import { Picture } from "../components/Picture";
import { child, gallery } from "../mock/data";

const roles = ["parent", "teacher", "therapist"] as const;
const levels: Level[] = ["basic", "medium", "advanced"];
const pronouns: Pronoun[] = ["he", "she", "they"];

function Option({ selected, title, sub, onClick }: { selected: boolean; title: string; sub?: string; onClick: () => void }) {
  return (
    <button type="button" role="radio" aria-checked={selected} className={selected ? "option on" : "option"} onClick={onClick}>
      <strong>{title}</strong>
      {sub && <span className="muted">{sub}</span>}
    </button>
  );
}

/** Onboarding steps 1 to 4 (FR-1.2 to FR-1.8). */
export function Setup({ step }: { step: 1 | 2 | 3 | 4 }) {
  const [role, setRole] = useState<(typeof roles)[number]>("parent");
  const [pronoun, setPronoun] = useState<Pronoun>("he");
  const [level, setLevel] = useState<Level>("advanced");
  const next = step === 4 ? "/" : `/setup/${step + 1}`;

  return (
    <div className="screen">
      <TopBar back={step === 1 ? "/signin" : `/setup/${step - 1}`} title={t("setup.step", { n: step })} />
      <div className="dots" aria-hidden="true">
        {[1, 2, 3, 4].map((n) => (
          <span key={n} className={n <= step ? "dot on" : "dot"} />
        ))}
      </div>
      <main className="scroll pad">
        {step === 1 && (
          <>
            <h2>{t("setup.1.title")}</h2>
            <p className="muted">{t("setup.1.sub")}</p>
            <label className="field">
              <span>{t("setup.1.name")}</span>
              <input type="text" autoComplete="name" />
            </label>
            <div role="radiogroup" aria-label={t("setup.1.role")} className="stack">
              {roles.map((r) => (
                <Option key={r} selected={role === r} title={t(`setup.role.${r}` as MessageKey)} sub={t(`setup.role.${r}.sub` as MessageKey)} onClick={() => setRole(r)} />
              ))}
            </div>
          </>
        )}
        {step === 2 && (
          <>
            <h2>{t("setup.2.title")}</h2>
            <p className="muted">{t("setup.2.sub")}</p>
            <label className="field">
              <span>{t("setup.2.name")}</span>
              <input type="text" defaultValue={child.name} />
            </label>
            <p id="pronoun-label" className="label">{t("setup.2.pronoun")}</p>
            <div role="radiogroup" aria-labelledby="pronoun-label" className="row">
              {pronouns.map((p) => (
                <Option key={p} selected={pronoun === p} title={t(`pronoun.${p}`)} onClick={() => setPronoun(p)} />
              ))}
            </div>
            <p className="muted small">{t("setup.2.hint")}</p>
          </>
        )}
        {step === 3 && (
          <>
            <h2>{t("setup.3.title", { name: child.name })}</h2>
            <p className="muted">{t("setup.3.sub")}</p>
            <div role="radiogroup" aria-label={t("setup.3.title", { name: child.name })} className="stack">
              {levels.map((l) => (
                <Option key={l} selected={level === l} title={t(`level.${l}`)} sub={t(`level.${l}.sub`)} onClick={() => setLevel(l)} />
              ))}
            </div>
          </>
        )}
        {step === 4 && (
          <>
            <h2>{t("setup.4.title")}</h2>
            <p className="muted">{t("setup.4.sub", { name: child.name })}</p>
            <p className="note">{t("setup.4.privacy")}</p>
            <h3 className="label">{t("gallery.people")}</h3>
            <div className="photo-row">
              {gallery.people.map((p) => (
                <figure key={p} className="photo">
                  <Picture concept={p === "Leo" ? "child" : p.toLowerCase()} label={p} size={88} decorative={false} />
                  <figcaption>{p}</figcaption>
                </figure>
              ))}
              <button className="photo add" aria-label={`${t("common.add")} ${t("gallery.people")}`}>+</button>
            </div>
          </>
        )}
      </main>
      <footer className="footer">
        <a href={`#${next}`} className="btn primary">
          {step === 4 ? t("setup.4.start") : t("common.continue")}
        </a>
        {step === 4 && (
          <a href="#/" className="btn ghost">
            {t("setup.4.skip")}
          </a>
        )}
      </footer>
    </div>
  );
}
