import { t, type MessageKey } from "../i18n";
import { TabScreen } from "../components/Screen";
import { Icon } from "../components/Icon";
import { Mascot } from "../components/Mascot";
import { useChild } from "../lib/session";
import { categories, recent } from "../mock/data";

export function Home() {
  const child = useChild();
  return (
    <TabScreen active="/">
      <div className="pad">
        <div className="hero">
          <Mascot size={88} />
          <h1>{t("home.title", { name: child.name })}</h1>
          <p className="muted">{t("home.sub", { name: child.name })}</p>
          <a href="#/new" className="btn primary">
            <Icon name="mic" /> {t("home.create")}
          </a>
        </div>
        <div className="section-head">
          <h2>{t("home.categories")}</h2>
          <a href="#/library" className="link-btn">{t("home.seeAll")}</a>
        </div>
        <ul className="chips scroll-x">
          {categories.map((c) => (
            <li key={c}>
              <a href="#/library" className="chip-card">{t(`cat.${c}` as MessageKey)}</a>
            </li>
          ))}
        </ul>
        <div className="section-head"><h2>{t("home.recent")}</h2></div>
        <ul className="list">
          {recent.slice(0, 3).map((s) => (
            <li key={s.id} className="card story-row">
              <div className="grow">
                <strong>{t(s.title)}</strong>
                <div className="muted small">{t("home.type", { when: t(s.when).toLowerCase() })}</div>
              </div>
              <span className={s.favourite ? "round-btn star on" : "round-btn star"} role="img" aria-label={s.favourite ? t("home.favourite", { title: t(s.title) }) : ""}>
                <Icon name="star" fill={s.favourite ? "currentColor" : "none"} />
              </span>
              <a href="#/child" className="round-btn teal" aria-label={t("home.play", { name: child.name, title: t(s.title) })}>
                <Icon name="play" fill="currentColor" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </TabScreen>
  );
}
