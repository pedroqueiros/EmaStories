import { speechLang } from "../i18n";

/** Speech to text with the Web Speech API (FR-3.1). Audio stays in the browser; we only ever see the text (NFR-2). */
interface Rec {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}
type RecCtor = new () => Rec;

const ctor = (): RecCtor | undefined => {
  const w = window as unknown as { SpeechRecognition?: RecCtor; webkitSpeechRecognition?: RecCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};

export const sttSupported = (): boolean => ctor() !== undefined;

export function startListening(h: { onText: (text: string) => void; onEnd: () => void; onError: (code: string) => void }): () => void {
  const C = ctor();
  if (!C) {
    h.onError("unsupported");
    return () => undefined;
  }
  const r = new C();
  r.continuous = true;
  r.interimResults = true;
  r.lang = speechLang();
  r.onresult = (e) => h.onText(Array.from(e.results, (res) => res[0]?.transcript ?? "").join(" ").replace(/\s+/g, " ").trim());
  r.onerror = (e) => h.onError(e.error);
  r.onend = h.onEnd;
  try {
    r.start();
  } catch {
    h.onError("start-failed");
  }
  return () => r.stop();
}
