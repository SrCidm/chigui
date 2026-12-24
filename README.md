# Chigui

Spanish the way people really say it. A tutor for English speakers that answers instantly and works without internet.

**App:** https://chigui-app.web.app

## What it does
- **Talk:** ask how to say something, what a word means, or write Spanish and get it corrected with the reason.
- **Scenes:** six role plays, from ordering tapas to making plans with a friend who is always late.
- **Review:** saved phrases come back right before you'd forget them.
- Spain and Mexico variants, spoken aloud with the voices on your device.

## How it stays up
There is no server in the path of an answer. The tutor is a TypeScript engine that ships inside the page, and a service worker keeps the whole app on the device.

| Brain | Network | Role |
| --- | --- | --- |
| Built in | None | Always answers first |
| AI on the device (WebLLM) | Only to download the model once | Optional, open questions |
| Cloud (FastAPI and Gemini) | Yes | Optional, open questions and photos |

## Run it
```bash
cd frontend
bun install
bun run dev        # http://localhost:3000
bun run test
bun run build && bun run preview
```
No keys needed. To enable cloud answers, copy `frontend/.env.example` to `.env.local` and run the backend:
```bash
cd backend
python -m venv venv && source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
```

## Limits, on purpose
The built-in tutor knows a fixed set of words, verbs, phrases and rules. When something is outside it, it says so.

Made in Spain by [Sergio Cid](https://srcidm.netlify.app).
