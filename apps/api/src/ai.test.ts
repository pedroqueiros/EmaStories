import { describe, expect, it } from "vitest";
import { buildRequest, generateStory, maskName, unmaskName, type GenerateInput } from "./ai";

const input: GenerateInput = {
  childName: "Leo",
  pronoun: "he",
  level: "advanced",
  transcript: "Tomorrow morning Leo is going to the dentist.",
  language: "en",
  photoLabels: ["Leo", "Mum", "Home"],
};

describe("privacy", () => {
  it("never sends the child's name to the AI", () => {
    const body = JSON.stringify(buildRequest(input, "m"));
    expect(body).not.toMatch(/\bLeo\b/i);
    expect(body).toContain("CHILD");
  });

  it("never lets image data reach the AI call", () => {
    // Simulate a caller that wrongly passes whole photo records. Only labels may survive.
    const photos = [{ label: "Mum", url: "/api/photos/abc", data: new Uint8Array([0xff, 0xd8, 0xff, 1, 2, 3]) }];
    const dirty = { ...input, photoLabels: photos.map((p) => p.label), photos } as GenerateInput;
    const body = JSON.stringify(buildRequest(dirty, "m"));
    expect(body).not.toContain("/api/photos");
    expect(body).not.toContain("255,216"); // JSON form of JPEG magic bytes
    expect(body).not.toMatch(/data:image|base64|"image"/);
    expect(body).toContain("Mum");
  });
});

describe("name masking", () => {
  it("round-trips whole words only", () => {
    expect(maskName("Leo and Leon see Leo's dog", "Leo")).toBe("CHILD and Leon see CHILD's dog");
    expect(unmaskName("CHILD sees the dentist.", "Leo")).toBe("Leo sees the dentist.");
  });
});

describe("generateStory", () => {
  const good = {
    title: "Going to the dentist",
    steps: [
      { text: "Tomorrow morning CHILD sees the dentist.", tokens: [{ word: "CHILD", concept: "child", kind: "person" }] },
      { text: "CHILD is at the dentist.", tokens: [{ word: "the dentist", concept: "dentist", kind: "place" }] },
      { text: "Someone goes with CHILD.", tokens: [{ word: "Someone", concept: "person", kind: "person" }], question: { text: "Who will go with CHILD?", suggestions: ["Mum"] } },
    ],
  };
  const fake = (payloads: unknown[]) => {
    const calls: string[] = [];
    const orig = globalThis.fetch;
    let n = 0;
    globalThis.fetch = (async (_u: unknown, init?: RequestInit) => {
      calls.push(String(init?.body));
      return new Response(JSON.stringify({ content: [{ type: "tool_use", name: "submit_story", input: payloads[Math.min(n++, payloads.length - 1)] }] }));
    }) as typeof fetch;
    return { calls, restore: () => { globalThis.fetch = orig; } };
  };

  it("unmasks the name and keeps the question", async () => {
    const f = fake([good]);
    const r = await generateStory({ ANTHROPIC_API_KEY: "k" }, input);
    f.restore();
    expect(r.story.steps[0]!.text).toBe("Tomorrow morning Leo sees the dentist.");
    expect(r.story.steps[2]!.question?.text).toBe("Who will go with Leo?");
    expect(r.notes).toEqual([]);
  });

  it("retries once when a sentence is too long, then reports what is left", async () => {
    const long = { ...good, steps: [{ ...good.steps[0]!, text: "CHILD goes to see the dentist tomorrow morning together with his mum and his dog today." }, good.steps[1]!, good.steps[2]!] };
    const f = fake([long, long]);
    const r = await generateStory({ ANTHROPIC_API_KEY: "k" }, input);
    f.restore();
    expect(f.calls).toHaveLength(2);
    expect(f.calls[1]).toContain("previous attempt");
    expect(r.notes.length).toBeGreaterThan(0);
  });

  it("fails clearly without a key", async () => {
    await expect(generateStory({}, input)).rejects.toMatchObject({ kind: "not_configured" });
  });
});

describe("upstream errors", () => {
  it("surface Anthropic's own message", async () => {
    const orig = globalThis.fetch;
    globalThis.fetch = (async () => new Response(JSON.stringify({ error: { message: "Your credit balance is too low" } }), { status: 400 })) as typeof fetch;
    await expect(generateStory({ ANTHROPIC_API_KEY: "k" }, input)).rejects.toMatchObject({ kind: "upstream", message: expect.stringContaining("credit balance is too low") });
    globalThis.fetch = orig;
  });
});

describe("tool use", () => {
  it("does not force tool_choice, which some models reject", () => {
    expect(buildRequest(input, "m")).not.toHaveProperty("tool_choice");
  });
  it("retries once when the reply has no tool call", async () => {
    const orig = globalThis.fetch;
    let n = 0;
    const story = { title: "T", steps: [1, 2, 3].map((i) => ({ text: `CHILD is at home ${i}.`, tokens: [{ word: "home", concept: "home", kind: "place" }] })) };
    globalThis.fetch = (async () => new Response(JSON.stringify({ content: n++ === 0 ? [{ type: "text", text: "Sure!" }] : [{ type: "tool_use", name: "submit_story", input: story }] }))) as typeof fetch;
    const r = await generateStory({ ANTHROPIC_API_KEY: "k" }, input);
    globalThis.fetch = orig;
    expect(n).toBe(2);
    expect(r.story.steps).toHaveLength(3);
  });
});

describe("language", () => {
  it("asks for European Portuguese and keeps concepts in English", () => {
    const body = JSON.stringify(buildRequest({ ...input, language: "pt" }, "m"));
    expect(body).toContain("European Portuguese");
    expect(body).toContain("ALWAYS a single lowercase English keyword");
    expect(body).not.toMatch(/\bLeo\b/);
  });
});
