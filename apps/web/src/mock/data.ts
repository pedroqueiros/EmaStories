import type { Story, Token } from "@emastories/shared";

export const child = { name: "Leo", pronoun: "he" as const, level: "advanced" as const };

const leo: Token = { word: "Leo", concept: "child", kind: "person" };
const dentist: Token = { word: "the dentist", concept: "dentist", kind: "person" };

/** Story as first generated: 4 steps, one open question (FR-4.5, FR-5.3). */
export const draftStory: Story = {
  id: "draft",
  title: "Going to the dentist",
  type: "social_story",
  language: "en",
  level: "advanced",
  rule_check: { passed: true, notes: [] },
  steps: [
    { id: "s1", text: "Tomorrow morning Leo sees the dentist.", tokens: [{ word: "Tomorrow morning", concept: "tomorrow_morning", kind: "time" }, leo, dentist] },
    { id: "s2", text: "Leo is at the dentist.", tokens: [leo, { word: "the dentist", concept: "dentist", kind: "place" }] },
    {
      id: "s3",
      text: "Someone goes with Leo.",
      tokens: [{ word: "Someone", concept: "person", kind: "person" }, { word: "goes", concept: "go", kind: "verb" }, leo],
      question: { id: "q1", text: "Who will go with Leo?", suggestions: ["Grandma", "Mum"] },
    },
    { id: "s4", text: "Afterwards, Leo goes home.", tokens: [{ word: "Afterwards", concept: "afterwards", kind: "time" }, leo, { word: "home", concept: "home", kind: "place" }] },
  ],
};

/** Story after "Mum" was answered and a step added (FR-5.4, FR-5.5). Also what the child view shows. */
export const finalStory: Story = {
  ...draftStory,
  id: "dentist",
  steps: [
    draftStory.steps[0]!,
    draftStory.steps[1]!,
    { id: "s3", text: "Mum goes with Leo.", tokens: [{ word: "Mum", concept: "mum", kind: "person" }, { word: "goes", concept: "go", kind: "verb" }, leo] },
    { id: "s5", text: "Leo sits in the chair.", tokens: [leo, { word: "the chair", concept: "chair", kind: "object" }] },
    draftStory.steps[3]!,
  ],
};

export const recent = [
  { id: "dentist", title: "Going to the dentist", when: "Saved today", steps: 5, favourite: true, category: "Health" },
  { id: "grandma", title: "Visiting Grandma", when: "3 days ago", steps: 4, favourite: false, category: "Routines" },
  { id: "shop", title: "Going to the supermarket", when: "Last week", steps: 5, favourite: false, category: "Routines" },
  { id: "school", title: "Back to school", when: "2 weeks ago", steps: 4, favourite: true, category: "School" },
];

export const categories = ["emotions", "school", "routines", "food", "health"] as const;
export const pictureCandidates = ["chair", "dentist_chair", "armchair", "stool", "sofa", "bench"];
export const gallery = { people: ["Leo", "Mum", "Grandma"], places: ["Home", "School", "Dentist"], activities: [] as string[] };
export const remembered = [{ word: "chair", concept: "dentist_chair" }];
export const transcript = "Tomorrow morning Leo is going to the dentist.";
