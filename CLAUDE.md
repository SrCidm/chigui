# Chigui

Spanish tutor for English speakers. The interface is in English, the content teaches Spanish. Talk to Sergio in Spanish.

## The rule that decides everything
**Chigui answers without a network.** No feature of Talk, Scenes or Review may depend on an API, a sign-in or a server. Cloud and on-device AI only improve an answer that is already on screen.

## Map
- `frontend/src/engine/`: the tutor. Pure TypeScript, synchronous, no React, no fetch, no browser APIs.
  - `respond.ts` decides what the learner wants. `confident: false` means "another brain may try".
  - `compose.ts` builds sentences and returns null unless it understood every word.
  - `correct.ts` fixes learner mistakes. `conjugate.ts` has verbs. `review.ts` has spaced repetition.
  - `data/` holds the content: `lexicon.ts`, `phrases.ts`, `grammar.ts`, `scenes.ts`.
- `frontend/src/brains/`: optional. `device.ts` (WebLLM, WebGPU) and `cloud.ts` (our API).
- `frontend/src/lib/state.ts`: one saved state under the key `chigui_v2`. `repair()` must accept any old save.
- `frontend/scripts/`: writes the service worker after the build.
- `backend/`: optional FastAPI that streams Gemini. One endpoint, sign-in required.

## Commands (from `frontend/`, bun only)
`bun install` · `bun run dev` · `bun run test` · `bun run typecheck` · `bun run build` · `bun run preview`
Backend, from `backend/`: `python -m pytest -q`

## Rules
- Never invent Spanish. Unsure about a word, region or etymology: leave it out and ask.
- Every new phrase, rule or verb comes with a test. Every correction rule also needs a correct sentence it must leave alone.
- An honest "I don't have that one" beats a guess.
- Flag vulgar language in the note.
- Changing the shape of the saved state: extend `repair()` and test it with an old save.
- No new runtime dependency without asking. The first load must stay under 150 KB of JavaScript.
- Do not push, deploy or change Firebase or Render settings without Sergio's OK in this session.
- Secrets live in `.env`, `.env.local` or Render. Never print them.

## Done means
Tests, typecheck and build pass, and the app was opened, the server stopped, the page reloaded, and it still answered.
