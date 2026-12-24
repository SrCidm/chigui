import type { Dialect } from "../engine/types";
import { VOICE, type Lang } from "../world/langs";

/** Uses a voice installed on the device when there is one, so it also speaks offline. */
export function pickVoice(d: Dialect, lang: Lang = "es"): SpeechSynthesisVoice | undefined {
  const want = lang !== "es" ? [VOICE[lang], lang] : d === "latam" ? ["es-MX", "es-US", "es"] : ["es-ES", "es"], all = speechSynthesis.getVoices().map((v) => ({ v, l: v.lang.replace("_", "-") }));
  for (const w of want) { const c = all.filter((x) => x.l.startsWith(w)); if (c.length) return (c.find((x) => x.v.localService) ?? c[0]).v; }
  return undefined;
}
export const canSpeak = () => typeof window !== "undefined" && "speechSynthesis" in window;
export function speak(text: string, d: Dialect, rate: number, lang: Lang = "es", onEnd?: () => void) {
  if (!canSpeak()) return onEnd?.();
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/…/g, "")), v = pickVoice(d, lang);
  if (v) u.voice = v;
  u.lang = v?.lang ?? (lang === "es" && d === "latam" ? "es-MX" : VOICE[lang]); u.rate = rate; u.onend = u.onerror = () => onEnd?.();
  speechSynthesis.speak(u);
}
export const hush = () => { if (canSpeak()) speechSynthesis.cancel(); };

interface Rec { lang: string; interimResults: boolean; processLocally?: boolean; start(): void; stop(): void; abort(): void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null; onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null }
type RecCtor = { new (): Rec; available?(o: { langs: string[]; processLocally: boolean }): Promise<string> };
const ctor = (): RecCtor | undefined => { const w = window as unknown as Record<string, RecCtor>; return w.SpeechRecognition ?? w.webkitSpeechRecognition; };
export const canListen = () => typeof window !== "undefined" && !!ctor();
/** Browsers may send audio to their maker's servers. Where on-device recognition exists, this asks for it. */
export async function listen(lang: string, on: { text(t: string, final: boolean): void; end(error?: string): void }) {
  const C = ctor()!, r = new C(); let err: string | undefined;
  r.lang = lang; r.interimResults = true;
  try { if ((await C.available?.({ langs: [lang], processLocally: true })) === "available") r.processLocally = true; } catch {}
  r.onresult = (e) => { const l = e.results[e.results.length - 1]; on.text(l[0].transcript, l.isFinal); };
  r.onerror = (e) => { err = e.error; }; r.onend = () => on.end(err);
  r.start();
  return () => r.stop();
}
