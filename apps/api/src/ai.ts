import { checkRules, GeneratedStorySchema, type GeneratedStory, type Language, type Level, type Pronoun } from "@emastories/shared";

/** The child's name never leaves our servers: it is swapped for this token before the AI call (NFR-2). */
export const NAME_TOKEN = "CHILD";

export interface GenerateInput {
  childName: string;
  pronoun: Pronoun;
  level: Level;
  transcript: string;
  /** Language of the story (the child's language). */
  language: Language;
  /** Labels of the caregiver's personal photos (e.g. "Mum", "Home"). Never the photos themselves. */
  photoLabels: string[];
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export const maskName = (text: string, name: string) => text.replace(new RegExp(`\\b${esc(name)}\\b`, "gi"), NAME_TOKEN);
export const unmaskName = (text: string, name: string) => text.replace(new RegExp(`\\b${NAME_TOKEN}\\b`, "g"), name);

const LEVEL_HINT: Record<Level, string> = {
  basic: "Everyday words, very short sentences (about 6 words), one idea per sentence, a picture for each idea.",
  medium: "Simple sentences in a clear sequence of steps. Up to about 9 words.",
  advanced: "Full but short sentences. The child likes to know why, so a calm reason is fine. Up to 12 words.",
};
const PRONOUN_HINT: Record<Pronoun, string> = { he: "he/him (ele)", she: "she/her (ela)", they: "they/them (neutral wording, avoid gendered words where possible)" };
const LANGUAGE_HINT: Record<Language, string> = {
  en: "Write the story in simple English.",
  pt: `Write the whole story, the title and the questions in European Portuguese (português de Portugal), never Brazilian. Use words and spellings of Portugal ("o pequeno-almoço", "a casa de banho", "o autocarro"). Use the plain present tense and the third person. Example of the right register: "Amanhã de manhã o ${NAME_TOKEN} vai ao dentista." / "O dentista olha para os dentes." / "A mãe vai com o ${NAME_TOKEN}." Use the article the child's name normally takes in Portuguese only if natural; ${NAME_TOKEN} is replaced by the real name later, so write "o ${NAME_TOKEN}" only when the pronoun is "he", "a ${NAME_TOKEN}" when "she", and no article for neutral wording.`,
};

export const SYSTEM_PROMPT = `You write Social Stories in the style of Carol Gray for the caregiver of an autistic child. The story is shown to the child one sentence at a time, each with pictures.

Write 4 to 6 steps. Rules for every sentence:
- At most 12 words. One idea. Literal wording. No idioms, metaphors or sarcasm.
- Positive and reassuring. Say what WILL happen. No negatives such as "not", "never", "don't".
- Never tell the child what they must or should do. Describe what happens and what people do.
- Third person, using ${NAME_TOKEN} as the child's name exactly as written (it is replaced later), with the pronoun given by the caregiver.
- The word limit counts words in the language you write.
- Accurate. Use only facts the caregiver gave you. Do not invent who goes, where, when or how long.

ASK, DO NOT GUESS: if a material fact is missing (for example who goes with the child), still write a sentence that avoids the fact (for example "Someone goes with ${NAME_TOKEN}.") and attach a "question" to that step with 2 to 3 short suggestions. Ask at most 2 questions in total, and none if the caregiver already said it.

Pictures: for each step give 1 to 4 "tokens", the important ideas in order, each a word or short phrase copied from the sentence. "concept" is ALWAYS a single lowercase English keyword in snake_case that a picture library can search (for example "dentist", "tomorrow_morning", "car"), even when the story is in another language. Never give URLs. If a person or place matches one of the caregiver's photo labels, use that label as the concept in lowercase ASCII, accents removed and spaces as underscores (for example the label "Mãe" becomes "mae", "Casa da avó" becomes "casa_da_avo"). The child themselves has the concept "child".

End with a calm closing step when the event has a natural end (for example "Afterwards, ${NAME_TOKEN} goes home."). Call submit_story with the result.`;

const TOOL = {
  name: "submit_story",
  description: "Submit the finished Social Story.",
  input_schema: {
    type: "object",
    required: ["title", "steps"],
    properties: {
      title: { type: "string", description: "Short title, for example 'Going to the dentist'." },
      steps: {
        type: "array",
        minItems: 3,
        maxItems: 8,
        items: {
          type: "object",
          required: ["text", "tokens"],
          properties: {
            text: { type: "string" },
            tokens: {
              type: "array",
              minItems: 1,
              maxItems: 5,
              items: {
                type: "object",
                required: ["word", "concept", "kind"],
                properties: {
                  word: { type: "string" },
                  concept: { type: "string", description: "lowercase snake_case keyword" },
                  kind: { type: "string", enum: ["person", "place", "verb", "time", "object"] },
                },
              },
            },
            question: {
              type: "object",
              required: ["text", "suggestions"],
              properties: { text: { type: "string" }, suggestions: { type: "array", items: { type: "string" } } },
            },
          },
        },
      },
    },
  },
} as const;

/**
 * Build the request body. Takes only text and photo labels: its input type has no way to carry image data,
 * and ai.test.ts checks the serialised body (NFR-2, CLAUDE.md rule 1).
 */
export function buildRequest(input: GenerateInput, model: string, problems: string[] = []) {
  const labels = input.photoLabels.map((l) => maskName(l, input.childName));
  const user = [
    `Child: ${NAME_TOKEN} (${PRONOUN_HINT[input.pronoun]}).`,
    `Understanding level: ${input.level}. ${LEVEL_HINT[input.level]}`,
    `Story language: ${LANGUAGE_HINT[input.language]}`,
    `Photo labels the caregiver has: ${labels.length ? labels.join(", ") : "none"}.`,
    `What the caregiver said: "${maskName(input.transcript, input.childName)}"`,
    problems.length ? `Your previous attempt broke these rules, please fix them:\n- ${problems.join("\n- ")}` : "",
    "Respond only by calling the submit_story tool.",
  ].filter(Boolean).join("\n");
  return {
    model,
    max_tokens: 1500,
    system: SYSTEM_PROMPT,
    tools: [TOOL],
    messages: [{ role: "user", content: user }],
  };
}

export class AiError extends Error {
  constructor(public kind: "not_configured" | "upstream" | "invalid", message: string) {
    super(message);
  }
}

export interface AiEnv {
  ANTHROPIC_API_KEY?: string;
  ANTHROPIC_MODEL?: string;
  ANTHROPIC_BASE_URL?: string;
}

async function callOnce(env: AiEnv, input: GenerateInput, problems: string[]): Promise<GeneratedStory> {
  if (!env.ANTHROPIC_API_KEY) throw new AiError("not_configured", "ANTHROPIC_API_KEY is not set");
  let res: Response;
  try {
    res = await fetch(`${env.ANTHROPIC_BASE_URL ?? "https://api.anthropic.com"}/v1/messages`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" },
      body: JSON.stringify(buildRequest(input, env.ANTHROPIC_MODEL ?? "claude-sonnet-5-5", problems)),
      signal: AbortSignal.timeout(45_000),
    });
  } catch {
    throw new AiError("upstream", "The AI service could not be reached.");
  }
  if (!res.ok) {
    // Anthropic's error text (for example "credit balance is too low") never contains our key, so it is safe to surface.
    const body = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
    const why = body?.error?.message?.slice(0, 200);
    throw new AiError("upstream", `AI service answered ${res.status}${why ? `: ${why}` : ""}`);
  }
  const data = (await res.json()) as { content?: { type: string; name?: string; input?: unknown }[] };
  const call = data.content?.find((c) => c.type === "tool_use" && c.name === "submit_story");
  const parsed = GeneratedStorySchema.safeParse(call?.input);
  if (!parsed.success) throw new AiError("invalid", "The AI returned a story in the wrong shape.");
  return parsed.data;
}

/** Generate a story, retrying once if the deterministic rule check finds problems (FR-4.3). */
export async function generateStory(env: AiEnv, input: GenerateInput) {
  // Some models cannot be forced to call a tool, so a reply in the wrong shape gets one more try.
  let story: GeneratedStory;
  try {
    story = await callOnce(env, input, []);
  } catch (e) {
    if (!(e instanceof AiError && e.kind === "invalid")) throw e;
    story = await callOnce(env, input, ["You must reply by calling submit_story with every required field."]);
  }
  let notes = checkRules(story.steps, input.level);
  if (notes.length) {
    try {
      const again = await callOnce(env, input, notes);
      const againNotes = checkRules(again.steps, input.level);
      if (againNotes.length <= notes.length) { story = again; notes = againNotes; }
    } catch {
      /* keep the first attempt and report its notes */
    }
  }
  const un = (s: string) => unmaskName(s, input.childName);
  return {
    notes,
    story: {
      title: un(story.title),
      steps: story.steps.map((s, i) => ({
        id: `s${i + 1}`,
        text: un(s.text),
        tokens: s.tokens.map((t) => ({ ...t, word: un(t.word) })),
        ...(s.question ? { question: { id: `q${i + 1}`, text: un(s.question.text), suggestions: s.question.suggestions.map(un) } } : {}),
      })),
    },
  };
}
