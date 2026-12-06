import { useState } from "react";
import { t } from "../i18n";
import { Mascot } from "../components/Mascot";

export function SignIn() {
  const [show, setShow] = useState(false);
  return (
    <main className="screen pad center-col">
      <Mascot size={110} />
      <h1 className="brand">{t("app.name")}</h1>
      <p className="muted tagline">{t("signin.tagline")}</p>
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault();
          window.location.hash = "/setup/1";
        }}
      >
        <label className="field">
          <span>{t("signin.email")}</span>
          <input type="email" autoComplete="email" defaultValue="" />
        </label>
        <label className="field">
          <span>{t("signin.password")}</span>
          <div className="input-row">
            <input type={show ? "text" : "password"} autoComplete="current-password" />
            <button type="button" className="link-btn" aria-pressed={show} onClick={() => setShow((s) => !s)}>
              {show ? t("signin.hide") : t("signin.show")}
            </button>
          </div>
        </label>
        <button type="submit" className="btn primary">
          {t("signin.submit")}
        </button>
      </form>
      <p className="muted small">{t("signin.privacy")}</p>
    </main>
  );
}
