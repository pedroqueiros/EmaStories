# Project decisions

Answers to the open questions in `REQUIREMENTS.md` section 7. **Owner-decided** items were chosen by the project owner. **Default** items are my recommendation and apply unless the owner changes them. Change a line here first, then the code.

| # | Topic | Decision | Status |
|---|---|---|---|
| 1 | App name | **EmaStories** (own branding and mascot; do not reuse PicStory's name or Picty) | Owner-decided |
| 2 | Languages | **European Portuguese (pt-PT) is the default** for UI, stories, speech recognition and read-aloud, because the child understands only Portuguese. **English stays available** (the parents read it) through a switch in Settings. The UI language is also the story language. All copy goes through i18n. *Changed from English-only on 2026-12-07 by the owner.* | Owner-decided |
| 3 | Platform | **PWA** (React + TypeScript + Vite), mobile-first portrait | Owner-decided |
| 4 | Children per account | **One child per account** in v1. Keep `child_id` in the data model so several children can be added later without a migration. | Owner-decided |
| 5 | Back end | **Cloudflare**: one Worker serves the PWA (static assets) and `/api/*`; **D1** (SQL) with an EU location hint; small photos (resized to 800 px, max 400 KB) stored as BLOBs in D1, so no paid R2 plan is needed; move to R2 if volume grows. Replaces Supabase. | Owner-decided |
| 6 | AI | Anthropic Claude API, called **only from the Worker** (key in a Worker secret). Structured output (JSON schema / tool use). | Default |
| 7 | Speech to text | Web Speech API where available; typing is always a fallback. Server transcription is a later add-on. | Default |
| 8 | Text to speech | Web Speech Synthesis (works offline in the child view) | Default |
| 9 | Pictures | ARASAAC through a server-side cache, then personal photos (see `REQUIREMENTS.md` FR-6.4). The AI only returns keywords. | Default |
| 10 | Licence | ARASAAC is CC BY-NC-SA: **non-commercial pilot only** until a licence or alternative picture source is chosen. Attribution is always shown. | Default |
| 11 | Story types | **Social story only** in v1. Home categories are labels for filtering saved stories. | Default |
| 12 | Sharing | **None** in v1 (single caregiver per account) | Default |
| 13 | Auth | Email + password, implemented in the Worker: PBKDF2-SHA256 (100k iterations, per-user salt), random session tokens stored hashed in D1, `HttpOnly; Secure; SameSite=Lax` cookie. No social login in v1. Because Supabase Auth is gone, this is our code: keep it small and tested. | Default |
| 14 | Analytics | None in v1. No third-party trackers (child data). | Default |
| 15 | Child view offline | Saved stories and their pictures are cached for offline use (service worker) | Default |

## Privacy rules that must not be broken
1. Personal photos are never sent to the AI. The AI receives text and photo **labels** only.
2. Send the child's first name only, or a placeholder token substituted client-side.
3. Audio is never stored.
4. A story can only be shown to the child after the caregiver opens it (**Show Leo**). Nothing is auto-published.
