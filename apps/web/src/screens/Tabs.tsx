import { useEffect, useState } from "react";
import { t } from "../i18n";
import { TabScreen } from "../components/Screen";
import { Icon } from "../components/Icon";
import { Picture } from "../components/Picture";
import { PhotoSection } from "../components/PhotoSection";
import { api } from "../lib/api";
import { go } from "../lib/router";
import { useChild, useSession } from "../lib/session";
import { recent, remembered } from "../mock/data";
import { setLocale, useLocale } from "../i18n";
import { findVoice, speak } from "../lib/speech";

export function Library() {
  const child = useChild();
  const [filter, setFilter] = useState("all");
  const filters = [["all", t("library.all")], ["favourites", t("library.favourites")], ["routines", t("cat.routines")], ["school", t("cat.school")], ["health", t("cat.health")]] as const;
  const shown = recent.filter((s) => filter === "all" || (filter === "favourites" ? s.favourite : s.category === filter));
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
          {filters.map(([k, label]) => (
            <li key={k}><button role="tab" aria-selected={filter === k} className={filter === k ? "chip on" : "chip"} onClick={() => setFilter(k)}>{label}</button></li>
          ))}
        </ul>
        <ul className="list">
          {shown.map((s) => (
            <li key={s.id} className="card story-row">
              <div className="grow">
                <strong>{t(s.title)}</strong>
                <div className="muted small">{t(s.when)} · {t("library.steps", { n: s.steps })}</div>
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
  const locale = useLocale();
  // undefined while looking, null when the device has no voice for the language.
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null | undefined>(undefined);
  useEffect(() => {
    setVoice(undefined);
    void findVoice(locale).then((v) => setVoice(v ?? null));
  }, [locale]);
  const rows: [string, string][] = [
    [t("settings.name"), child.name],
    [t("settings.wording"), t(`pronoun.${child.pronoun}`)],
    [t("settings.level"), t(`level.${child.level}`)],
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
          <p id="lang-label" className="label">{t("settings.appLanguage")}</p>
          <div role="radiogroup" aria-labelledby="lang-label" className="row">
            {(["pt", "en"] as const).map((l) => (
              <button key={l} role="radio" aria-checked={locale === l} className={locale === l ? "option on" : "option"} onClick={() => setLocale(l)} lang={l}>
                <strong>{t(`settings.langName.${l}`)}</strong>
              </button>
            ))}
          </div>
          <p className="muted small">{t("settings.langHint")}</p>
          <p className="label">{t("settings.voice")}</p>
          <p className={voice === null ? "small err" : "muted small"} role="status">
            {voice === undefined ? "…" : voice ? t("settings.voiceFound", { name: `${voice.name} (${voice.lang})` }) : t("settings.voiceNone")}
          </p>
          <button className="btn outline" onClick={() => void speak(t("settings.voiceSample"), locale)}><Icon name="speaker" /> {t("settings.voiceTest")}</button>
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
