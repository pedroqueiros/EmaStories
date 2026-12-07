import { useSyncExternalStore } from "react";
import { en, type MessageKey } from "./en";
import { pt } from "./pt";

export type { MessageKey };
export type Locale = "pt" | "en";

const dicts: Record<Locale, Record<MessageKey, string>> = { en, pt };
const stored = typeof localStorage !== "undefined" ? localStorage.getItem("lang") : null;
let current: Locale = stored === "en" ? "en" : "pt"; // Portuguese is the default (DECISIONS 2)
const listeners = new Set<() => void>();

const applyDocLang = () => { if (typeof document !== "undefined") document.documentElement.lang = current === "pt" ? "pt-PT" : "en"; };
applyDocLang();

export const getLocale = (): Locale => current;
export function setLocale(l: Locale): void {
  current = l;
  localStorage.setItem("lang", l);
  applyDocLang();
  listeners.forEach((f) => f());
}
/** Re-renders the component when the language changes. */
export function useLocale(): Locale {
  return useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f); }, getLocale);
}
/** BCP 47 tag for speech recognition and synthesis. */
export const speechLang = (l: Locale = current) => (l === "pt" ? "pt-PT" : "en-GB");

/** Look up copy and substitute {param} placeholders. */
export function t(key: MessageKey, params: Record<string, string | number> = {}): string {
  return dicts[current][key].replace(/\{(\w+)\}/g, (_, k: string) => String(params[k] ?? `{${k}}`));
}
