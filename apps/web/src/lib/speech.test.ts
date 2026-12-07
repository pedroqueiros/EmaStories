import { afterEach, describe, expect, it } from "vitest";
import { findVoice } from "./speech";

const voice = (name: string, lang: string) => ({ name, lang }) as SpeechSynthesisVoice;
const withVoices = (voices: SpeechSynthesisVoice[]) => {
  (globalThis as { window?: unknown }).window = {
    speechSynthesis: { getVoices: () => voices, addEventListener: () => undefined },
    setTimeout,
  };
};
afterEach(() => { delete (globalThis as { window?: unknown }).window; });

describe("findVoice", () => {
  it("prefers a Portugal voice over a Brazilian one", async () => {
    withVoices([voice("Luciana", "pt-BR"), voice("Joana", "pt-PT"), voice("Daniel", "en-GB")]);
    expect((await findVoice("pt"))?.name).toBe("Joana");
  });
  it("accepts underscore tags and falls back to any Portuguese voice", async () => {
    withVoices([voice("Daniel", "en_GB"), voice("Luciana", "pt_BR")]);
    expect((await findVoice("pt"))?.name).toBe("Luciana");
  });
  it("returns undefined when no Portuguese voice exists, so the app can warn", async () => {
    withVoices([voice("Daniel", "en-GB")]);
    expect(await findVoice("pt")).toBeUndefined();
  });
});
