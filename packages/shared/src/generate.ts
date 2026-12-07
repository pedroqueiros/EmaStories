import { z } from "zod";
import type { Level, Step } from "./index";

export const GenerateRequestSchema = z.object({ transcript: z.string().trim().min(3).max(1000), language: z.enum(["pt", "en"]).default("pt") });

const TokenOut = z.object({
  word: z.string().trim().min(1).max(40),
  concept: z.string().trim().toLowerCase().regex(/^[a-z0-9_]{1,40}$/),
  kind: z.enum(["person", "place", "verb", "time", "object"]),
});

/** What the AI must return (FR-4.1, 4.4, 4.5, 4.6). Keywords only, never image URLs. */
export const GeneratedStorySchema = z.object({
  title: z.string().trim().min(1).max(80),
  steps: z
    .array(
      z.object({
        text: z.string().trim().min(1).max(200),
        tokens: z.array(TokenOut).min(1).max(5),
        question: z
          .object({ text: z.string().trim().min(1).max(120), suggestions: z.array(z.string().trim().min(1).max(30)).max(4) })
          .optional(),
      }),
    )
    .min(3)
    .max(8),
});
export type GeneratedStory = z.infer<typeof GeneratedStorySchema>;

export const MAX_WORDS_PER_SENTENCE = 12;
const DIRECTIVE = /(?<![\p{L}])(must|should|have to|has to|need to|needs to|ought to|deve|deves|devem|tem de|tens de|tem que|tens que|precisa de|precisas de)(?![\p{L}])/iu;
const NEGATIVE = /(?<![\p{L}])(don't|doesn't|do not|does not|never|can't|cannot|won't|no one|não|nunca|nem|ninguém|jamais)(?![\p{L}])/iu;

/** Deterministic checks of the Social Story rules that code can verify (FR-4.3). Returns notes; empty means pass. */
export function checkRules(steps: Pick<Step, "text">[], _level?: Level): string[] {
  const notes: string[] = [];
  steps.forEach((s, i) => {
    const n = i + 1;
    const words = s.text.trim().split(/\s+/).length;
    if (words > MAX_WORDS_PER_SENTENCE) notes.push(`Step ${n} has ${words} words; the limit is ${MAX_WORDS_PER_SENTENCE}.`);
    if (DIRECTIVE.test(s.text)) notes.push(`Step ${n} tells the child what to do ("must", "should" or similar).`);
    if (NEGATIVE.test(s.text)) notes.push(`Step ${n} uses negative wording; say what will happen instead.`);
  });
  return notes;
}
