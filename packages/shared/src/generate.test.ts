import { describe, expect, it } from "vitest";
import { checkRules, GeneratedStorySchema } from "./generate";

describe("checkRules", () => {
  it("passes short, literal, positive sentences", () => {
    expect(checkRules([{ text: "Tomorrow morning Leo sees the dentist." }, { text: "Mum goes with Leo." }])).toEqual([]);
  });
  it("flags long sentences, directives and negatives", () => {
    const notes = checkRules([
      { text: "Leo goes to the dentist tomorrow morning with his mum and his grandma and his dog." },
      { text: "Leo must sit still." },
      { text: "Leo does not cry." },
    ]);
    expect(notes).toHaveLength(3);
  });
});

describe("GeneratedStorySchema", () => {
  const step = { text: "Leo is at home.", tokens: [{ word: "Leo", concept: "Child", kind: "person" }] };
  it("accepts a valid story and lowercases concepts", () => {
    const r = GeneratedStorySchema.parse({ title: "Home", steps: [step, step, step] });
    expect(r.steps[0]!.tokens[0]!.concept).toBe("child");
  });
  it("rejects image URLs smuggled in as concepts", () => {
    const bad = { text: "x", tokens: [{ word: "a", concept: "http://x/y.png", kind: "object" }] };
    expect(GeneratedStorySchema.safeParse({ title: "t", steps: [bad, bad, bad] }).success).toBe(false);
  });
});

describe("checkRules in Portuguese", () => {
  it("passes a calm sentence and flags directives and negatives", () => {
    expect(checkRules([{ text: "Amanhã de manhã o Leo vai ao dentista." }])).toEqual([]);
    expect(checkRules([{ text: "O Leo deve ficar quieto." }, { text: "O Leo não chora." }])).toHaveLength(2);
  });
});
