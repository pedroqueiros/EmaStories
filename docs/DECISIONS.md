# Project decisions

Answers to the open questions in `REQUIREMENTS.md` section 7. **Owner-decided** items were chosen by the project owner. **Default** items are my recommendation and apply unless the owner changes them. Change a line here first, then the code.

| # | Topic | Decision | Status |
|---|---|---|---|
| 1 | App name | **EmaStories** (own branding and mascot; do not reuse PicStory's name or Picty) | Owner-decided |
| 2 | Languages | **English only** for UI, stories, speech recognition and read-aloud. All copy goes through i18n from day one so Portuguese can be added later. | Owner-decided |
| 3 | Platform | **PWA** (React + TypeScript + Vite), mobile-first portrait | Owner-decided |
| 4 | Children per account | **One child per account** in v1. Keep `child_id` in the data model so several children can be added later without a migration. | Owner-decided |
| 5 | Back end | **Supabase** (Auth, Postgres, Storage, Edge Functions) in an EU region | Default |
| 6 | AI | Anthropic Claude API, called **only from an Edge Function**. Structured output (JSON schema / tool use). | Default |
| 7 | Speech to text | Web Speech API where available; typing is always a fallback. Server transcription is a later add-on. | Default |
| 8 | Text to speech | Web Speech Synthesis (works offline in the child view) | Default |
| 9 | Pictures | ARASAAC through a server-side cache, then personal photos (see `REQUIREMENTS.md` FR-6.4). The AI only returns keywords. | Default |
| 10 | Licence | ARASAAC is CC BY-NC-SA: **non-commercial pilot only** until a licence or alternative picture source is chosen. Attribution is always shown. | Default |
| 11 | Story types | **Social story only** in v1. Home categories are labels for filtering saved stories. | Default |
| 12 | Sharing | **None** in v1 (single caregiver per account) | Default |
| 13 | Auth | Email + password (Supabase Auth). No social login in v1. | Default |
| 14 | Analytics | None in v1. No third-party trackers (child data). | Default |
| 15 | Child view offline | Saved stories and their pictures are cached for offline use (service worker) | Default |

## Privacy rules that must not be broken
1. Personal photos are never sent to the AI. The AI receives text and photo **labels** only.
2. Send the child's first name only, or a placeholder token substituted client-side.
3. Audio is never stored.
4. A story can only be shown to the child after the caregiver opens it (**Show Leo**). Nothing is auto-published.
