import { useState } from "react";
import { t } from "../i18n";
import { TabScreen } from "../components/Screen";
import { Icon } from "../components/Icon";
import { Picture } from "../components/Picture";
import { child, gallery, recent, remembered } from "../mock/data";

export function Library() {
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
  const groups = [["gallery.people", gallery.people], ["gallery.places", gallery.places], ["gallery.activities", gallery.activities]] as const;
  const concept = (l: string) => (l === "Leo" ? "child" : l.toLowerCase());
  return (
    <TabScreen active="/gallery">
      <div className="pad">
        <h1>{t("gallery.title")}</h1>
        <p className="muted">{t("gallery.sub", { name: child.name })}</p>
        {groups.map(([k, items]) => (
          <section key={k}>
            <div className="section-head"><h2>{t(k)}</h2><button className="link-btn">{t("common.add")}</button></div>
            {items.length === 0 ? <p className="muted small">{t("gallery.empty")}</p> : (
              <div className="photo-row">
                {items.map((l) => (
                  <figure key={l} className="photo"><Picture concept={concept(l)} label={l} size={88} decorative={false} /><figcaption>{l}</figcaption></figure>
                ))}
              </div>
            )}
          </section>
        ))}
      </div>
    </TabScreen>
  );
}

export function Settings() {
  const rows: [string, string][] = [
    [t("settings.name"), child.name],
    [t("settings.wording"), "He"],
    [t("settings.level"), "Advanced"],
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
        <a href="#/signin" className="btn ghost">{t("settings.signOut")}</a>
      </div>
    </TabScreen>
  );
}
