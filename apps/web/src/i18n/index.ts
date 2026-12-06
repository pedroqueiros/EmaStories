import { en, type MessageKey } from "./en";

export type { MessageKey };

/** Look up copy and substitute {param} placeholders. Only English exists; add locales here. */
export function t(key: MessageKey, params: Record<string, string | number> = {}): string {
  return en[key].replace(/\{(\w+)\}/g, (_, k: string) => String(params[k] ?? `{${k}}`));
}
