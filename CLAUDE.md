# EmaStories

Voice-first Social Story app for caregivers of autistic children. The caregiver *says* what will happen; AI writes a short, literal Social Story (Carol Gray criteria) with a picture per idea; the caregiver reviews it; the child sees it one step at a time, read aloud.

## Read first
1. `docs/REQUIREMENTS.md`: what to build (FR-/NFR- numbers are referenced in code comments and commits).
2. `docs/DECISIONS.md`: chosen stack and scope. **If it conflicts with REQUIREMENTS section 4 or 7, DECISIONS wins.**
3. `docs/DESIGN.md` and `docs/mockups/`: look, tokens, screen map.
4. `docs/screenshots/` and `docs/transcript.md`: the original demo (PicStory) this is modelled on. Do not copy its name or mascot.
`picstory-small.mp4` is the demo recording (reference only).

## Stack
React + TypeScript + Vite PWA · Cloudflare (Worker + static assets, D1 incl. small photos, EU) · Anthropic Claude API from the Worker only · Web Speech API (STT and TTS) · ARASAAC pictograms via server-side cache. European Portuguese (pt-PT) by default with English available; UI language = story language; all copy goes through i18n (`apps/web/src/i18n`, keep `pt.ts` complete) and server messages through `apps/api/src/messages.ts`.

## Planned layout (create as you go, do not scaffold everything at once)
```
apps/web/            React PWA (src/{screens,components,features,lib,i18n}, public/)
packages/shared/     Story types + zod schemas shared by web and functions
apps/api/            Cloudflare Worker: src/ (routes: auth, profile, photos, later generate-story, rewrite-story, add-step, edit-story, pictogram-search), migrations/ (D1), wrangler.toml
docs/                requirements, decisions, design, mockups, screenshots
```
pnpm workspaces. Strict TypeScript. Tests: Vitest for logic, Playwright for the end-to-end flow.

## Rules that must not be broken
- **Photos never go to the AI.** Only text and photo labels. Add a test that fails if image data reaches the AI call.
- The AI returns **keywords (`concept`)**, never image URLs. Picture resolution is deterministic code: saved preference → personal photo by label → ARASAAC match (FR-6.4).
- The AI **asks instead of guessing** when a material fact is missing (FR-4.5). Sentences are at most 12 words, literal, positive, no idioms, no "must/should" aimed at the child.
- Nothing reaches the child view until the caregiver opens it (NFR-3).
- Never store audio. Never add third-party trackers.
- Anthropic API key lives only in Worker secrets, never in the client.
- ARASAAC attribution ("Pictograms: Sergio Palao / ARASAAC, CC BY-NC-SA") shown on the review screen; non-commercial pilot only.

## UI rules
Follow `docs/DESIGN.md`. Tap targets at least 48 px, contrast at least 4.5:1, calm motion with `prefers-reduced-motion` respected, one-handed use. Real `<button>`/`<a>`; label icon-only buttons.

## Run locally
`pnpm install`, then `pnpm migrate:local`, `pnpm dev:api` (Worker on :8787) and `pnpm dev` (Vite proxies `/api`). First deploy: `wrangler d1 create emastories --location=weur`, put the real D1 id in `wrangler.toml`, run each file in `apps/api/migrations/` once, `pnpm build`, `wrangler deploy`.

## Build order
Follow REQUIREMENTS section 4.4. Start with step 1 (static screens with mock data, child view first), so the UI can be reviewed before the back end exists.

## Working agreements
- Small commits, reference requirement IDs (e.g. "FR-5.8: remember picture choice").
- Do not open pull requests unless asked.
- Ask before adding a dependency that handles personal data.
