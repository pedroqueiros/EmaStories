export type Language = "pt" | "en";
export type Level = "basic" | "medium" | "advanced";
export type Pronoun = "he" | "she" | "they";
export type TokenKind = "person" | "place" | "verb" | "time" | "object";

/** One word or phrase in a step, with the concept keyword used to resolve a picture (FR-6.4). */
export interface Token {
  word: string;
  concept: string;
  kind: TokenKind;
}

export interface Question {
  id: string;
  text: string;
  suggestions: string[];
}

export interface Step {
  id: string;
  text: string;
  tokens: Token[];
  question?: Question;
}

export interface Story {
  id: string;
  title: string;
  type: "social_story";
  language: Language;
  level: Level;
  steps: Step[];
  rule_check: { passed: boolean; notes: string[] };
}
export * from "./api";
export * from "./generate";
