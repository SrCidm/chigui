import { NAMES } from "../world/langs";
import type { Ask } from "./shared";

/** Optional. Nothing in the app waits for this file: if it fails, the on-device answer is already on screen. */
const env = {
  api: process.env.NEXT_PUBLIC_API_URL, apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY, authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID, appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};
export const cloudConfigured = !!(env.api && env.apiKey && env.projectId);
const FIRST_WORD_MS = 8000;

async function firebase() {
  const [{ initializeApp, getApps }, a] = await Promise.all([import("firebase/app"), import("firebase/auth")]);
  const app = getApps()[0] ?? initializeApp({ apiKey: env.apiKey, authDomain: env.authDomain, projectId: env.projectId, appId: env.appId });
  const auth = a.getAuth(app); await auth.authStateReady();
  return { auth, a };
}
export async function signIn(): Promise<string> {
  const { auth, a } = await firebase();
  const u = auth.currentUser ?? (await a.signInWithPopup(auth, new a.GoogleAuthProvider())).user;
  return u.displayName ?? u.email ?? "you";
}
export async function signOut() { const { auth, a } = await firebase(); await a.signOut(auth); }
/** Wakes the server early, so a cold start happens while you're still typing. */
export const wake = () => { if (cloudConfigured && navigator.onLine) fetch(`${env.api}/health`, { mode: "no-cors" }).catch(() => {}); };

export async function* askCloud(q: Ask): AsyncGenerator<string> {
  if (!cloudConfigured || !navigator.onLine) throw new Error("offline");
  const { auth } = await firebase();
  if (!auth.currentUser) throw new Error("signed-out");
  const token = await auth.currentUser.getIdToken(), ctl = new AbortController(), stop = () => ctl.abort();
  q.signal.addEventListener("abort", stop);
  let timer = setTimeout(stop, FIRST_WORD_MS);
  try {
    const r = await fetch(`${env.api}/api/chat/stream`, {
      method: "POST", signal: ctl.signal, headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ text: q.text, history: q.history, level: q.level, dialect: q.dialect, language: NAMES[q.my].en, facts: q.facts, image: q.image }),
    });
    if (!r.ok || !r.body) throw new Error(`http-${r.status}`);
    const rd = r.body.pipeThrough(new TextDecoderStream()).getReader();
    for (;;) { const { done, value } = await rd.read(); if (done) break; clearTimeout(timer); timer = setTimeout(stop, FIRST_WORD_MS); if (value) yield value; }
  } finally { clearTimeout(timer); q.signal.removeEventListener("abort", stop); }
}
