import { useState } from "react";
import type { Level, Pronoun, ProfileUpdate } from "@emastories/shared";
import { t, type MessageKey } from "../i18n";
import { TopBar } from "../components/Screen";
import { PhotoSection } from "../components/PhotoSection";
import { api } from "../lib/api";
import { go } from "../lib/router";
import { useSession } from "../lib/session";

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

/** Onboarding steps 1 to 4 (FR-1.2 to FR-1.8). Each Continue saves that step, so a refresh loses nothing. */
export function Setup({ step }: { step: 1 | 2 | 3 | 4 }) {
  const { me, setMe } = useSession();
  const [caregiver, setCaregiver] = useState(me?.caregiverName ?? "");
  const [role, setRole] = useState<(typeof roles)[number]>(me?.role ?? "parent");
  const [name, setName] = useState(me?.child?.name ?? "");
  const [pronoun, setPronoun] = useState<Pronoun>(me?.child?.pronoun ?? "he");
  const [level, setLevel] = useState<Level>(me?.child?.level ?? "medium");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const childName = me?.child?.name ?? name;
  const valid = step === 1 ? caregiver.trim() !== "" : step === 2 ? name.trim() !== "" : true;

  const update = (): ProfileUpdate | null =>
    step === 1 ? { caregiverName: caregiver, role }
    : step === 2 ? { child: { name, pronoun } }
    : step === 3 ? { child: { level } }
    : null;

  const finish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    setBusy(true);
    setError("");
    try {
      const body = update();
      const next = step === 4 ? await api.updateProfile({ onboarded: true }) : body ? await api.updateProfile(body) : me;
      if (next) setMe(next);
      go(step === 4 ? "/" : `/setup/${step + 1}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="screen" onSubmit={finish} noValidate>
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
              <input type="text" autoComplete="name" value={caregiver} onChange={(e) => setCaregiver(e.target.value)} maxLength={80} />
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
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} />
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
            <h2>{t("setup.3.title", { name: childName })}</h2>
            <p className="muted">{t("setup.3.sub")}</p>
            <div role="radiogroup" aria-label={t("setup.3.title", { name: childName })} className="stack">
              {levels.map((l) => (
                <Option key={l} selected={level === l} title={t(`level.${l}`)} sub={t(`level.${l}.sub`)} onClick={() => setLevel(l)} />
              ))}
            </div>
          </>
        )}
        {step === 4 && (
          <>
            <h2>{t("setup.4.title")}</h2>
            <p className="muted">{t("setup.4.sub", { name: childName })}</p>
            <p className="note">{t("setup.4.privacy")}</p>
            <PhotoSection categories={["people", "places", "activities"]} />
          </>
        )}
        {error && <p className="err" role="alert">{error}</p>}
      </main>
      <footer className="footer">
        <button type="submit" className="btn primary" disabled={!valid || busy}>
          {busy ? t("setup.saving") : step === 4 ? t("setup.4.start") : t("common.continue")}
        </button>
        {step === 4 && (
          <button type="button" className="btn ghost" disabled={busy} onClick={finish}>
            {t("setup.4.skip")}
          </button>
        )}
      </footer>
    </form>
  );
}
