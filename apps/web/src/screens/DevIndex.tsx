import { t } from "../i18n";

const links: [string, string][] = [
  ["Child view", "/child"], ["Sign in", "/signin"], ["Onboarding 1", "/setup/1"], ["Onboarding 2", "/setup/2"], ["Onboarding 3", "/setup/3"], ["Onboarding 4", "/setup/4"],
  ["Home", "/"], ["New story", "/new"], ["Generating", "/generating"], ["Review", "/review"], ["Library", "/library"], ["Gallery", "/gallery"], ["Settings", "/settings"],
];

export function DevIndex() {
  return (
    <main className="screen pad">
      <h1>{t("dev.title")}</h1>
      <p className="muted">{t("dev.sub")}</p>
      <ul className="list">{links.map(([l, p]) => <li key={p}><a className="btn outline" href={`#${p}`}>{l}</a></li>)}</ul>
    </main>
  );
}
