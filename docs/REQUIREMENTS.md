# Requirements: voice-first Social Story app (working title "EmaStories")

A spec for building an app similar to **PicStory** (demo video: `p7AOrIF1DNQ`), to be implemented with Claude.
Evidence base: [transcript](transcript.md) and the [screenshots](screenshots/) extracted from the demo recording.
References like **[S14]** point to `docs/screenshots/14-*.jpg`.

> **Decisions made.** See [DECISIONS.md](DECISIONS.md): name EmaStories, English only, PWA, one child per account. It overrides sections 4 and 7 where they differ. Mockups: [DESIGN.md](DESIGN.md).

> **Provenance note.** Everything in section 3 ("Observed behaviour") comes from the video. Section 4 onwards
> is *my proposal* for building it; items marked **(assumption)** were not shown in the video and need your decision.
> The video shows a polished demo, so back-end behaviour (how the AI works, what is stored, auth) is inferred, not observed.

---

## 1. Product summary

A mobile-first app for **caregivers** (parents, teachers, therapists) of autistic children/adults. The caregiver *says*
what is going to happen ("Tomorrow morning Leo is going to the dentist"). The app uses AI to produce a **Social Story**
(Carol Gray's method): a short sequence of literal, reassuring sentences from the child's point of view, each paired
with a picture (an ARASAAC pictogram, or the family's own real photo of the person/place). The caregiver reviews and
edits, then shows the story to the child, one step at a time, read aloud.

**Core promise:** *Talk instead of type; AI does the slow work; a caregiver approves every story before the child sees it.*

### Users
| Role | Description |
|---|---|
| **Caregiver** (primary user) | Signs in, creates/edits/approves stories. Parent, teacher or therapist. |
| **Child / person supported** | Never operates the editor. Only sees the approved "Show Leo" player view. |

### Differentiators to preserve (from [S26])
1. Just talk: faster than typing at a PC and printing.
2. The AI writes the story and picks the pictures.
3. Follows Carol Gray's Social Story criteria.
4. Asks only what is missing.
5. A caregiver approves every story.
6. Adapts to the child's level of understanding (Basic / Medium / Advanced) [S27].
7. Uses real family photos.

---

## 2. Screen inventory (as seen in the video)

| # | Screen | Screenshot |
|---|---|---|
| 1 | Sign in (email + password, show/hide password) | [S05] |
| 2 | Onboarding step 1: caregiver name and role (*mentioned in the video, not shown*) | — |
| 3 | Onboarding step 2: "Who are the stories for?" name + pronoun (He / She) | [S06] |
| 4 | Onboarding step 3: "Which sentences does Leo understand best?" Basic / Medium / Advanced | [S07] |
| 5 | Onboarding step 4: "Which photos would you like to add?" People / Places / Activities…; **Start** or **Skip** | [S08], [S09] |
| 6 | Home: mascot, "What shall we tell Leo about?", **Create story**, Categories, Recent; bottom nav Home · Library · mic button · Gallery · Settings | [S10] |
| 7 | New story: live transcript with waveform, **Create story** button (plus keyboard and other input icons) | [S11] |
| 8 | AI progress: "Understanding the request…" → "Choosing pictures…" | [S12], [S13] |
| 9 | Review social story (the main editor) | [S14], [S17], [S21] |
| 10 | Answer sheet for a missing-info question (suggestion chips + free text + mic) | [S15] |
| 11 | "Updating the story…" progress | [S16] |
| 12 | New step sheet (text box, mic, "Short, literal sentences, up to 12 words", Save sentence) | [S18] |
| 13 | Picture picker for a word (search, grid, "Always use this picture for 'chair'", Apply) | [S19], [S20] |
| 14 | Saved to Library toast | [S22] |
| 15 | **Child view** ("Show Leo") | [S23], [S24], [S25] |
| 16 | Library, Gallery, Settings, Categories (tabs exist; *content not shown*) | — |

---

## 3. Observed behaviour (functional requirements)

### FR-1 Account and onboarding
- **FR-1.1** Caregiver signs in with email and password. [S05]
- **FR-1.2** Onboarding is a 4-step wizard with a progress indicator ("Step 2 of 4") and back arrow, completed once, target ≤ 2 minutes. [S06–S09]
- **FR-1.3** Step 1 captures the caregiver's name and role (parent / teacher / therapist). *(Stated in narration; screen not shown.)*
- **FR-1.4** Step 2 captures the child's **name** (required) and **pronoun** He/She (required), used to pick wording in stories. [S06]
- **FR-1.5** Step 3 captures the **understanding level**: *Basic* (everyday words, very short sentences, a picture for each idea), *Medium* (simple sentences and a sequence of steps, pictures help to remember), *Advanced* (full sentences, likes to know why, pictures are a support). Changeable later in Settings. [S07]
- **FR-1.6** Step 4 lets the caregiver add real photos grouped by category: People, Places, Activities (and food, objects, animals per the helper text). Each tile has a label (Leo, Mother, Grandma, Home, School). Optional: **Skip**. [S08, S09]
- **FR-1.7** A short intro dialog ("Before the first photo…") with tips and an OK/dismiss button precedes the first photo upload. [S08]
- **FR-1.8** **Privacy:** the photos stay in the caregiver's account and are **never sent to the AI** (stated in narration and on screen). See NFR-2.

### FR-2 Home
- **FR-2.1** Greeting and primary CTA: "What shall we tell Leo about?" → **Create story**. [S10]
- **FR-2.2** Story **categories** as tappable cards (Emotions, School, Routines, Food… horizontally scrollable) with **See all**.
- **FR-2.3** **Recent** list: story title, type ("Social story · today"), star (favourite) toggle, play button (opens child view).
- **FR-2.4** Bottom navigation: Home, Library, central microphone button (quick create), Gallery (photo library), Settings.

### FR-3 Voice-first story creation
- **FR-3.1** "New story" screen starts listening immediately; shows a live transcript and waveform; the caregiver can edit the transcript text before submitting. [S11]
- **FR-3.2** Suggested prompt chips appear while idle ("Visit grandma", "Go to the dentist", "Go to the supermarket"). *(Seen in the Listening state.)*
- **FR-3.3** Typing is a fallback via the keyboard icon; the product never *requires* typing.
- **FR-3.4** **Create story** submits the transcript to the AI.
- **FR-3.5** While generating, show friendly staged progress: "Understanding the request…" → "Choosing pictures…" with the mascot (**Picty**) animation. [S12, S13]

### FR-4 AI story generation (Carol Gray criteria)
- **FR-4.1** The AI produces a story of a few **steps** (the demo: 4–5). Each step is one **short, literal, reassuring sentence**, written from the child's point of view, third person using the child's name and pronoun ("Tomorrow morning Leo sees the dentist.", "Leo is at the dentist.", "Afterwards, Leo goes home."). [S14, S21]
- **FR-4.2** Wording is adapted to the child's understanding level (FR-1.5).
- **FR-4.3** The AI **self-checks every rule** of Social Story criteria before returning (a validation pass; the review screen footer shows "Follows the social story rules."). [S17]
- **FR-4.4** The AI **chooses a picture for every important idea** (word-level pictogram, see FR-6).
- **FR-4.5** The AI **only asks what it does not know**: it returns zero or more clarifying questions ("Who will go with Leo?"), each attached to the step it affects. [S14]
- **FR-4.6** A short AI message at the top of the review screen summarises the result and what's still needed ("I made a story with 4 steps. Tap a picture to change it. I just need to know 2 things; answer inside the steps, or skip.").

### FR-5 Review and edit (caregiver approval)
- **FR-5.1** The review screen lists steps ("Step 1…N"). Each step shows its sentence as a **row of picture-above-word cells**. [S14, S17]
- **FR-5.2** Per step: **Edit step**, **move up**, **move down**. [S14]
- **FR-5.3** Inline question card under a step with **Answer** and **Skip**. Answer opens a bottom sheet with suggestion chips ("Grandma", "Mum"), a free-text box and a mic button, plus **Cancel / Answer**. [S15]
- **FR-5.4** After answers, the AI **rewrites** the story ("Updating the story…"), and a green banner confirms: "I updated the story with your answers." [S16]
- **FR-5.5** **Add step**: caregiver types or dictates a sentence ("Leo sits in the chair."); the sheet states "Short, literal sentences, up to 12 words". The AI turns it into a properly formed step with pictures. [S17, S18]
- **FR-5.6** **Edit the whole story**: a free-form AI instruction to rework the whole story (button with sparkle icon). [S14]
- **FR-5.7** **Change a picture:** tapping any picture opens the picker (search box + grid + **Apply**). [S19, S20]
- **FR-5.8** **Remember choices:** checkbox "Always use this picture for 'chair'" stores a per-child word→picture preference used in future stories. [S19, S20]
- **FR-5.9** **Save to Library** via the bookmark icon in the header; confirmation toast "Story saved in the Library". [S22]
- **FR-5.10** Primary action **Show Leo** opens the child view. A story must be reviewed/approved by the caregiver before the child sees it; nothing the AI generates is auto-shown to the child.
- **FR-5.11** Attribution line at the bottom of the review screen: "Pictograms: Sergio Palao / ARASAAC (CC BY-NC-SA)". [S17]

### FR-6 Pictures
- **FR-6.1** Default source: **ARASAAC pictograms** (CC BY-NC-SA; attribution required, non-commercial use only; see Risks).
- **FR-6.2** **Personal photos override pictograms** for named entities: the child, Mum, Grandma, Home, School, Dentist, etc. appear as the caregiver's own photos in sentences (visible as photo thumbnails for "Leo", "Mum" and "home" in [S21], [S23–S25]).
- **FR-6.3** Picker offers multiple candidate pictograms per word; search by keyword ("dentist chair"). [S20]
- **FR-6.4** The system resolves pictures in this order: caregiver's saved word→picture preference (FR-5.8) → personal photo with matching label → best ARASAAC match.

### FR-7 Child view ("What Leo sees")
- **FR-7.1** Full-screen, minimal UI: one **step at a time**, large pictures with the sentence below, white background. [S23–S25]
- **FR-7.2** Sentence is **read aloud** (text-to-speech); speaker mute toggle top right.
- **FR-7.3** Navigation: large Back and Next buttons, step counter ("2 of 5"), thin progress bar at the top, close (×) top left.
- **FR-7.4** The child's own photo appears as the subject in the pictures. The story ends gently ("Afterwards, Leo goes home.").
- **FR-7.5** Intended use: caregiver shows it on their phone (e.g. in the car) before the event.

### FR-8 Library, Gallery, Settings *(tabs exist; contents not shown, proposed below)*
- **FR-8.1 Library:** saved stories, favourites, filter by category, re-open, edit, duplicate, delete. Reusable for "similar next time".
- **FR-8.2 Gallery:** manage the personal photos (add, relabel, delete) by category.
- **FR-8.3 Settings:** edit child profile (name, pronoun, level), manage remembered word→picture choices, voice/language, sign out, delete account/data.

---

## 4. Proposed implementation (to build with Claude)

### 4.1 Architecture
- **Client:** installable **PWA** (React + TypeScript + Vite), mobile-first, portrait, 375–430 px design width; works on desktop too. *(assumption: the demo shows native-looking phone screens; a PWA gets that without app stores.)*
- **Back end:** small Node/TypeScript API (e.g. Hono/Express) plus Postgres, **or** Supabase (auth + Postgres + storage) to reduce build time. *(assumption.)*
- **AI:** Anthropic Claude API called **only from the server** (keep the key off the client). Use structured output (JSON schema / tool use) so the story is returned as typed steps. Default to the latest capable model; use a cheaper/faster model (e.g. Haiku-class) for the "rewrite after answers" and "add step" calls if latency matters.
- **Speech-to-text:** Web Speech API (`SpeechRecognition`) where available, with a server-side transcription fallback (e.g. Whisper-compatible service) for Safari/Firefox. Support **Portuguese (pt-PT)** and **English**. *(assumption: the NGO is Portuguese; confirm target languages.)*
- **Text-to-speech:** Web Speech Synthesis for the child view (offline-capable), language matched to the story.
- **Pictograms:** ARASAAC public API (`api.arasaac.org`) for keyword search and image URLs; cache results server-side.
- **Photo storage:** object storage with private, signed URLs; EXIF stripped; images resized client-side before upload.

### 4.2 Story data model (JSON returned by the AI and stored)
```json
{
  "title": "Going to the dentist",
  "type": "social_story",
  "language": "en",
  "level": "advanced",
  "steps": [
    {
      "id": "s1",
      "text": "Tomorrow morning Leo sees the dentist.",
      "tokens": [
        { "word": "Tomorrow morning", "concept": "tomorrow_morning", "kind": "time" },
        { "word": "Leo",   "concept": "child",   "kind": "person" },
        { "word": "sees",  "concept": "see",     "kind": "verb" },
        { "word": "the dentist", "concept": "dentist", "kind": "person" }
      ],
      "question": { "id": "q1", "text": "Who will go with Leo?", "suggestions": ["Grandma", "Mum"] }
    }
  ],
  "rule_check": { "passed": true, "notes": [] }
}
```
- `concept` is a stable keyword used to look up pictures/photos (FR-6.4).
- `question` is optional per step (FR-4.5).

### 4.3 AI behaviour spec (prompts to write and test)
1. **Generate:** input = transcript, child name/pronoun, level, language, list of *photo labels only* (not images), remembered word→concept preferences. Output = story JSON (4.2).
2. **Criteria + self-check:** system prompt encodes Carol Gray's Social Story criteria in plain rules: descriptive/perspective/affirmative sentences, literal language, positive tone, no idioms, no directive "must/should" toward the child, accurate and reassuring, sentences ≤ 12 words, first/third person matching level, no invented facts. A second pass (or same call with a checklist) fills `rule_check`.
   - **Do not invent facts.** If something material is unknown (who goes, where, how long), emit a `question` instead of guessing. [S14]
3. **Rewrite with answers:** input = current story + answers; output = updated story, preserving caregiver edits.
4. **Add step:** input = free sentence + story context; output = a step conforming to the rules.
5. **Edit whole story:** free-text instruction applied to the full story; same output schema.
6. **Concept → picture:** deterministic code, not AI, resolves pictures (FR-6.4); AI only supplies `concept` keywords.

### 4.4 Suggested build order
1. Static UI for all screens from the screenshots with mock data (child view first, since it is the most important and simplest).
2. Auth + onboarding + profile + photo gallery.
3. Voice capture + `generate` endpoint + review screen (read-only).
4. Editing: answer questions, add/move/edit steps, picture picker + "always use" memory.
5. Library, favourites, categories.
6. Polish: TTS, PWA install, offline child view, accessibility pass, bilingual UI.

---

## 5. Non-functional requirements

- **NFR-1 Speed:** first story generated within ~10–15 s of pressing Create story (the demo shows the progress as "sped up", so real latency is expected to be noticeable); rewrites ≤ 8 s. Show staged progress, never a blank screen.
- **NFR-2 Privacy and safety (critical, children and health-adjacent data):**
  - Personal photos are **never sent to the AI**; the AI receives only text and photo *labels*.
  - The child's name is personal data: send first name only, or a placeholder token substituted client-side (preferred) *(assumption)*.
  - GDPR compliant (EU users): consent, data export/delete, data minimisation, EU data residency *(assumption)*. Caregiver consent for any photo of a child.
  - Do not use voice recordings for anything but transcription; delete audio after transcription.
  - Do not train on or retain user content beyond the account's needs.
- **NFR-3 Human in the loop:** the child view can only open a story the caregiver has explicitly opened via **Show [name]** from review/library; no auto-publish.
- **NFR-4 Accessibility and calm design:** warm neutral background, large type, high contrast, no flashing or sudden sound, generous tap targets (≥ 48 px), reduced-motion support, screen-reader labels, works one-handed (the use case is a parent in a car).
- **NFR-5 Reliability:** voice capture failure falls back gracefully to typing; AI failure shows a friendly retry and never loses the transcript; the child view works offline once a story is saved.
- **NFR-6 Localisation:** all UI copy externalised (i18n); stories generated in the chosen language; pictogram keywords searched in that language (ARASAAC supports Portuguese and English).
- **NFR-7 Brand/tone:** friendly mascot (the blue flower "Picty": do **not** reuse PicStory's branding; design your own mascot/name). Plain, warm microcopy ("Tell me and I will help get Leo ready.").

---

## 6. Acceptance criteria (end-to-end, from the demo)

1. A new caregiver completes onboarding (name, "Leo", He, Advanced, three photos) in under 2 minutes.
2. Caregiver taps **Create story**, says "Tomorrow morning Leo is going to the dentist.", sees the transcript, taps Create story.
3. A 4-step story appears in the review screen with ≥ 1 clarifying question ("Who will go with Leo?"); every step is ≤ 12 words, positive, literal, and every key word has a picture; "Leo" and "Mum" show the caregiver's own photos.
4. Caregiver answers "Mum"; the story updates with a "Mum goes with Leo" step and the banner "I updated the story with your answers."
5. Caregiver adds "Leo sits in the chair.", swaps the chair for a dentist-chair pictogram with *Always use this picture* ticked, saves to Library.
6. Creating another dentist story later automatically uses the dentist-chair picture.
7. **Show Leo** displays one step at a time, reads it aloud, and supports Back/Next with a step counter.
8. Network inspection shows no photo bytes sent to the AI provider.

---

## 7. Open questions for you

1. **App name and branding:** keep "EmaStories"? (Do not copy the PicStory name or Picty mascot.)
2. **Languages:** Portuguese, English, or both? Which for voice recognition and for the UI?
3. **Platform:** PWA (my recommendation) or native (React Native/Expo)?
4. **Back end:** self-built API + Postgres, or Supabase/Firebase?
5. **Audience scope:** one child per account, or several children per caregiver (teachers/therapists)?
6. **Sharing:** can a caregiver share a story with another caregiver (e.g. mum → teacher)? Not shown in the video.
7. **Commercial intent:** ARASAAC pictograms are **CC BY-NC-SA** (non-commercial, share-alike); a commercial product needs another licence or an alternative picture source.
8. **Story types:** the video shows only "social story". The Home screen categories (Emotions, School, Routines, Food…) suggest other types; do you want those?

## 8. Gaps in the source material
- No audio on the screen recording; the transcript came from YouTube's captions and was tidied by hand.
- The Library, Gallery, Settings, Categories and caregiver-profile screens were **not** shown.
- Final ~25 s of the video (closing card) was not reviewed frame-by-frame; the transcript covers it.
- Back-end details (OutSystems ODC; how the AI and rule-check are wired) are not visible; section 4 is a fresh design, not a reconstruction.
