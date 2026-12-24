# Chigui

Pocket translator for 11 languages, photo reader and Spanish tutor. The interface exists in Spanish and English (`src/ui/strings.ts`). Talk to Sergio in Spanish.

## The rule that decides everything
**Chigui answers without a network.** Languages and the photo reader download once, on request, and then work offline. No feature may depend on an API, a sign-in or a server. Cloud and on-device AI only improve an answer that is already on screen.

## Map
- `frontend/src/engine/`: the tutor. Pure TypeScript, synchronous, no React, no fetch, no browser APIs.
  - `respond.ts` decides what the learner wants. `confident: false` means "another brain may try".
  - `compose.ts` builds sentences and returns null unless it understood every word.
  - `correct.ts` fixes learner mistakes. `conjugate.ts` has verbs. `review.ts` has spaced repetition.
  - `numbers.ts` writes any number up to 999,999.
  - `data/` holds the content: `lexicon.ts`, `phrases.ts`, `grammar.ts`, `scenes.ts`.
- `frontend/src/world/`: any language. `ask.ts` understands the question and picks the direction, `langs.ts` detects the language, `signs.ts` and `words.ts` hold what translators get wrong, `explain.ts` says what a photo shows.
- `frontend/src/photo/ocr.ts`: reads text in photos with PP-OCRv6 tiny. Plain pixels in, lines and boxes out.
- `frontend/src/brains/packs.ts`: downloads from jsDelivr with unpkg as backup. Versions and SHA-256 are pinned in `world/packs.json`. Never loosen that check.
- `frontend/src/brains/local.ts` and `local.worker.ts`: translation (Mozilla models on Bergamot) and photo reading, off the main thread. Built apart by `scripts/build-worker.mjs`.
- `frontend/src/lib/answer.ts`: decides between dictionaries, tutor and translator.
- `frontend/src/brains/` also has the optional ones. `device.ts` (WebLLM, WebGPU) and `cloud.ts` (our API).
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
- One Spanish, two sides: Spain and Latin America in the same answer. Country words go in the note, with the country.
- Photos stay on the device and are never saved. Only the cloud switch may send one.
- No new runtime dependency without asking. The first load must stay under 180 KB of JavaScript.
- Do not push, deploy or change Firebase or Render settings without Sergio's OK in this session.
- Secrets live in `.env`, `.env.local` or Render. Never print them.

## Done means
Tests, typecheck and build pass, and the app was opened, the server stopped, the page reloaded, and it still answered.
