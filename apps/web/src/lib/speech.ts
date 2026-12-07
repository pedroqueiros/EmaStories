import { speechLang } from "../i18n";

type Lang = "pt" | "en";

function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return Promise.resolve([]);
  const have = window.speechSynthesis.getVoices();
  if (have.length) return Promise.resolve(have);
  // Voices load asynchronously on most browsers.
  return new Promise((resolve) => {
    const done = () => resolve(window.speechSynthesis.getVoices());
    window.speechSynthesis.addEventListener("voiceschanged", done, { once: true });
    window.setTimeout(done, 1500);
  });
}

/** Best installed voice for the language: exact region first (pt-PT), then any voice of that language. */
export async function findVoice(lang: Lang): Promise<SpeechSynthesisVoice | undefined> {
  const tag = speechLang(lang).toLowerCase();
  const norm = (v: SpeechSynthesisVoice) => v.lang.replace("_", "-").toLowerCase();
  const voices = await loadVoices();
  return voices.find((v) => norm(v) === tag) ?? voices.find((v) => norm(v).startsWith(tag.slice(0, 2)));
}

let ticket = 0;

/** Read-aloud via Web Speech Synthesis (FR-7.2). Picks a voice for the language, because browsers otherwise
 *  fall back to the device's default (often English) voice. Safe where the API is missing. */
export async function speak(text: string, lang: Lang): Promise<void> {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const mine = ++ticket;
  window.speechSynthesis.cancel();
  const voice = await findVoice(lang);
  if (mine !== ticket) return; // a newer request replaced this one while voices loaded
  const u = new SpeechSynthesisUtterance(text);
  u.lang = voice?.lang ?? speechLang(lang);
  if (voice) u.voice = voice;
  u.rate = 0.9;
  window.speechSynthesis.speak(u);
}

export function stopSpeaking(): void {
  ticket++;
  if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
}
