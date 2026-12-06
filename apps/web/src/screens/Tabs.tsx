import { useState } from "react";
import { t } from "../i18n";
import { TabScreen } from "../components/Screen";
import { Icon } from "../components/Icon";
import { Picture } from "../components/Picture";
import { PhotoSection } from "../components/PhotoSection";
import { api } from "../lib/api";
import { go } from "../lib/router";
import { useChild, useSession } from "../lib/session";
import { recent, remembered } from "../mock/data";

export function Library() {
  const child = useChild();
  const [filter, setFilter] = useState("All");
  const filters = ["All", "Favourites", "Routines", "School", "Health"];
  const shown = recent.filter((s) => filter === "All" || (filter === "Favourites" ? s.favourite : s.category === filter));
  return (
    <TabScreen active="/library">
      <div className="pad">
        <h1>{t("library.title")}</h1>
        <p className="muted">{t("library.sub", { name: child.name })}</p>
        <label className="field">
          <span className="sr-only">{t("library.search")}</span>
          <input type="search" placeholder={t("library.search")} />
        </label>
        <ul className="chips scroll-x" role="tablist" aria-label="Filter">
          {filters.map((f) => (
            <li key={f}><button role="tab" aria-selected={filter === f} className={filter === f ? "chip on" : "chip"} onClick={() => setFilter(f)}>{f}</button></li>
          ))}
        </ul>
        <ul className="list">
          {shown.map((s) => (
            <li key={s.id} className="card story-row">
              <div className="grow">
                <strong>{s.title}</strong>
                <div className="muted small">{s.when} · {t("library.steps", { n: s.steps })}</div>
              </div>
              <a href="#/child" className="btn small primary">{t("review.show", { name: child.name })}</a>
            </li>
          ))}
        </ul>
      </div>
    </TabScreen>
  );
}

export function Gallery() {
  const child = useChild();
  return (
    <TabScreen active="/gallery">
      <div className="pad">
        <h1>{t("gallery.title")}</h1>
        <p className="muted">{t("gallery.sub", { name: child.name })}</p>
        <PhotoSection categories={["people", "places", "activities"]} />
      </div>
    </TabScreen>
  );
}

export function Settings() {
  const child = useChild();
  const { setMe } = useSession();
  const cap = (v: string) => v.charAt(0).toUpperCase() + v.slice(1);
  const rows: [string, string][] = [
    [t("settings.name"), child.name],
    [t("settings.wording"), cap(child.pronoun)],
    [t("settings.level"), cap(child.level)],
  ];
  return (
    <TabScreen active="/settings">
      <div className="pad">
        <h1>{t("settings.title")}</h1>
        <section className="card">
          <h2>{t("settings.profile")}</h2>
          <dl className="kv">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </section>
        <section className="card">
          <h2>{t("settings.remembered")}</h2>
          <ul className="list">
            {remembered.map((r) => (
              <li key={r.word} className="row"><Picture concept={r.concept} label={r.concept} size={56} /><span>“{r.word}”</span></li>
            ))}
          </ul>
        </section>
        <section className="card">
          <h2>{t("settings.language")}</h2>
          <dl className="kv"><div><dt>{t("settings.appLanguage")}</dt><dd>English</dd></div><div><dt>{t("settings.voice")}</dt><dd>{t("settings.voiceDefault")}</dd></div></dl>
        </section>
        <section className="card">
          <h2>{t("settings.privacy")}</h2>
          <button className="btn outline"><Icon name="library" /> {t("settings.export")}</button>
          <button className="btn danger-ghost">{t("settings.deleteAccount")}</button>
        </section>
        <button className="btn ghost" onClick={async () => { await api.logout().catch(() => undefined); setMe(null); go("/signin"); }}>{t("settings.signOut")}</button>
      </div>
    </TabScreen>
  );
}
