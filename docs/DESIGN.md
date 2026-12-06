# Design handoff

Mockups live in `docs/mockups/` as 18 `.dc.html` files (artboard format from the Claude design canvas; each uses `support.js` from the canvas runtime, so open them through the canvas, not directly in a browser). Treat them as **reference for layout, copy and flow**, not as code to copy. The live canvas link is in the owner's Claude account.

## Look
- Calm, warm, high contrast, no flashing or sudden motion. Reduced-motion support is required.
- Font: **Nunito** (400, 600, 700, 800).
- Mascot: coral speech-bubble character with a smile (used on Sign in, Home, New story, Generating, Review). Final artwork is still to be drawn; the mockup SVG is a placeholder.

## Tokens
| Token | Value | Use |
|---|---|---|
| `--cream` | `#F7F2E9` | App background |
| `--surface` | `#FFFFFF` | Cards, sheets, nav |
| `--ink` | `#1E2A38` | Text |
| `--muted` | `#566170` | Secondary text |
| `--line` | `#DDD5C6` | Borders |
| `--teal` | `#0F5F63` | Primary buttons, selected state |
| `--teal-light` | `#DCEFEC` | Selected backgrounds |
| `--coral` | `#F08A66` | Mascot, mic button |
| `--amber` / `--amber-border` | `#FFF0D1` / `#E0B054` | Question cards |
| `--danger` | `#A33A22` | Delete actions |

Rules: tap targets at least 48 px; body text at least 15 px, small labels at least 12 px; text contrast at least 4.5:1; real buttons and links, labelled icon-only buttons.

## Screen map (mockup file → requirement)
| File | Screen | Requirement |
|---|---|---|
| `Main` | Sign in | FR-1.1 |
| `Setup1`–`Setup4` | Onboarding 1–4 | FR-1.2–1.8 |
| `Home` | Home | FR-2 |
| `NewStory` | Voice capture | FR-3 |
| `Generating` | AI progress | FR-3.5 |
| `Review` | Review with question | FR-5.1–5.3 |
| `Answer` | Answer sheet | FR-5.3 |
| `Updated` | Review after answer | FR-5.4–5.5 |
| `EditStep`, `AddStep` | Step sheets | FR-5.2, 5.5 |
| `Picker` | Picture picker | FR-5.7–5.8 |
| `Child` | Child view | FR-7 |
| `Library`, `Gallery`, `Settings` | Tabs | FR-8 |

## Known gaps
- Placeholder pictograms are hand-drawn; real ones come from ARASAAC.
- Not designed yet: empty states, error states (voice failed, AI failed, offline), "no picture found" cell, a browse screen for remembered pictures, loading skeletons.
- Mockups have not been checked at other viewport widths.
