import { useState } from "react";
import { t } from "../i18n";
import { Mascot } from "../components/Mascot";
import { api } from "../lib/api";
import { go } from "../lib/router";
import { useSession } from "../lib/session";

/** Email + password sign in, or create an account (FR-1.1). */
export function SignIn() {
  const { setMe } = useSession();
  const [mode, setMode] = useState<"signin" | "create">("signin");
  const [show, setShow] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const me = await (mode === "create" ? api.signup : api.login)({ email, password });
      setMe(me);
      go(me.onboarded ? "/" : "/setup/1");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="screen scroll pad center-col">
      <Mascot size={110} />
      <h1 className="brand">{t("app.name")}</h1>
      <p className="muted tagline">{t("signin.tagline")}</p>
      <form className="form" onSubmit={submit} noValidate>
        <label className="field">
          <span>{t("signin.email")}</span>
          <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label className="field">
          <span>{t("signin.password")}</span>
          <div className="input-row">
            <input type={show ? "text" : "password"} autoComplete={mode === "create" ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} required aria-describedby={mode === "create" ? "pw-hint" : undefined} />
            <button type="button" className="link-btn" aria-pressed={show} onClick={() => setShow((s) => !s)}>
              {show ? t("signin.hide") : t("signin.show")}
            </button>
          </div>
          {mode === "create" && <span id="pw-hint" className="muted small">{t("signin.passwordHint")}</span>}
        </label>
        {error && <p className="err" role="alert">{error}</p>}
        <button type="submit" className="btn primary" disabled={busy}>
          {busy ? t("signin.working") : mode === "create" ? t("signin.create") : t("signin.submit")}
        </button>
        <button type="button" className="link-btn" onClick={() => { setMode(mode === "create" ? "signin" : "create"); setError(""); }}>
          {mode === "create" ? t("signin.toSignin") : t("signin.toCreate")}
        </button>
      </form>
      <p className="muted small">{t("signin.privacy")}</p>
    </main>
  );
}
