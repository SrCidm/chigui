import type { Lang } from "../world/langs";
import { distance, loose, norm } from "./text";

export interface Card { es: string; en: string; lang?: Lang; due: number; gap: number; ease: number; seen: number; lapses: number }
const DAY = 86_400_000;
export type Grade = "again" | "good" | "easy";

export const newCard = (es: string, en: string, now = Date.now(), lang?: Lang): Card => ({ es, en, ...(lang && lang !== "es" ? { lang } : {}), due: now, gap: 0, ease: 2.3, seen: 0, lapses: 0 });
/** SM-2 family, trimmed to three buttons. */
export function grade(c: Card, g: Grade, now = Date.now()): Card {
  if (g === "again") return { ...c, seen: c.seen + 1, lapses: c.lapses + 1, gap: 0, ease: Math.max(1.4, c.ease - 0.2), due: now + 60_000 };
  const ease = g === "easy" ? c.ease + 0.1 : c.ease;
  const gap = c.gap === 0 ? (g === "easy" ? 3 : 1) : c.gap === 1 ? (g === "easy" ? 6 : 3) : Math.round(c.gap * ease * (g === "easy" ? 1.3 : 1));
  return { ...c, seen: c.seen + 1, ease, gap: Math.min(gap, 365), due: now + Math.min(gap, 365) * DAY };
}
export const dueCards = (cs: Card[], now = Date.now()) => cs.filter((c) => c.due <= now).sort((a, b) => a.due - b.due);

/** right: same words · marks: only accents or ñ missing · close: a typo · wrong */
export function checkAnswer(given: string, want: string): "right" | "marks" | "close" | "wrong" {
  const strip = (s: string) => s.toLowerCase().normalize("NFC").replace(/[^\p{L}\p{N} ]+/gu, " ").replace(/\s+/g, " ").trim();
  if (!strip(given)) return "wrong";
  if (strip(given) === strip(want)) return "right";
  if (loose(given) === loose(want)) return "marks";
  const w = norm(want);
  if (w.length < 2) return "wrong";
  return distance(loose(given), loose(want), 2) <= (w.length > 12 ? 2 : w.length > 5 ? 1 : 0) ? "close" : "wrong";
}
export const STARTERS: [string, string][] = [
  ["¿Qué tal?", "What's up?"], ["¿Me pones una caña?", "Can I get a beer? (Spain)"], ["La cuenta, por favor", "The bill, please"], ["Tengo hambre", "I'm hungry"],
  ["¿Dónde está el baño?", "Where is the bathroom?"], ["No entiendo", "I don't understand"], ["Me da igual", "I don't care"], ["Estoy de acuerdo", "I agree"], ["Tengo muchas ganas", "I can't wait"], ["Vale", "Okay (Spain)"],
];
