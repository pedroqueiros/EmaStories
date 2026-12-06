import { t } from "../i18n";
import { Icon, type IconName } from "./Icon";

const items: { path: string; icon: IconName; label: "nav.home" | "nav.library" | "nav.gallery" | "nav.settings" }[] = [
  { path: "/", icon: "home", label: "nav.home" },
  { path: "/library", icon: "library", label: "nav.library" },
  { path: "/gallery", icon: "gallery", label: "nav.gallery" },
  { path: "/settings", icon: "settings", label: "nav.settings" },
];

/** Home, Library, central mic, Gallery, Settings (FR-2.4). */
export function BottomNav({ active }: { active: string }) {
  const link = (i: (typeof items)[number]) => (
    <a key={i.path} href={`#${i.path}`} className="nav-item" aria-current={active === i.path ? "page" : undefined}>
      <Icon name={i.icon} />
      <span>{t(i.label)}</span>
    </a>
  );
  return (
    <nav className="bottom-nav" aria-label="Main">
      {items.slice(0, 2).map(link)}
      <a href="#/new" className="nav-mic" aria-label={t("nav.create")}>
        <Icon name="mic" size={28} />
      </a>
      {items.slice(2).map(link)}
    </nav>
  );
}
