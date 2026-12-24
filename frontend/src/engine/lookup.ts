import { LEXICON_SRC } from "./data/lexicon";
import { PHRASES_SRC } from "./data/phrases";
import { distance, loose, norm } from "./text";
import type { Dialect } from "./types";

export interface Word { en: string[]; es: string; kind: string; note?: string; noun: boolean; fem: boolean; el: boolean; person: boolean }
export interface Phrase { en: string[]; es: string; la?: string; note?: string; tags: string[] }

export const WORDS: Word[] = LEXICON_SRC.trim().split("\n").map((l) => {
  const [en, es, k, note] = l.split("|"), kind = k.replace("!", "");
  return { en: en.split("/"), es, kind, note, noun: /^[mf]/.test(kind), fem: kind[0] === "f", el: kind === "fe", person: k.includes("!") };
});
export const PHRASES: Phrase[] = PHRASES_SRC.trim().split("\n").map((l) => {
  const [en, es, la, note, tags] = l.split("|");
  return { en: en.split(" = "), es, la: la || undefined, note: note || undefined, tags: tags.split(" ") };
});

const CONTRACT: [RegExp, string][] = [
  [/\bwhat's\b/g, "what is"], [/\bwhere's\b/g, "where is"], [/\bthat's\b/g, "that is"], [/\bit's\b/g, "it is"], [/\bi'm\b/g, "i am"], [/\b(you|we|they)'re\b/g, "$1 are"],
  [/\b(he|she)'s\b/g, "$1 is"], [/\bcan't\b/g, "can not"], [/\bwon't\b/g, "will not"], [/n't\b/g, " not"], [/'ll\b/g, " will"], [/'ve\b/g, " have"], [/'d\b/g, " would"], [/\bcannot\b/g, "can not"], [/\bgonna\b/g, "going to"], [/\bwanna\b/g, "want to"],
];
/** English key: contractions opened, politeness removed. */
export function enKey(s: string) {
  let k = norm(s).replace(/\b(dont|im|whats|cant|doesnt|didnt|isnt)\b/g, (m) => ({ dont: "don't", im: "i'm", whats: "what's", cant: "can't", doesnt: "doesn't", didnt: "didn't", isnt: "isn't" }[m]!));
  for (const [r, v] of CONTRACT) k = k.replace(r, v);
  return k.replace(/'/g, "").replace(/\s+/g, " ").trim();
}
const phraseEn = new Map<string, Phrase>(), phraseEs = new Map<string, Phrase>(), wordEn = new Map<string, Word>(), wordEs = new Map<string, Word[]>();
for (const p of PHRASES) {
  for (const e of p.en) if (!phraseEn.has(enKey(e))) phraseEn.set(enKey(e), p);
  for (const s of [p.es, p.la]) if (s && !phraseEs.has(loose(s))) phraseEs.set(loose(s), p);
}
for (const w of WORDS) {
  for (const e of w.en) if (!wordEn.has(enKey(e))) wordEn.set(enKey(e), w);
  const k = loose(w.es);
  wordEs.set(k, [...(wordEs.get(k) ?? []), w]);
}

export const plural = (es: string) => (/^[^aeiouáéíóú]*[aeiou]s$/.test(es) ? es + "es" // one syllable: mes, meses
  : /[sx]$/.test(es) && !/[áéíóú]s$/.test(es) ? es
  : /z$/.test(es) ? es.slice(0, -1) + "ces" : /[aeiouáéó]$/.test(es) ? es + "s"
  : /[áéíóú]n$/.test(es) ? es.slice(0, -2) + ({ á: "a", é: "e", í: "i", ó: "o", ú: "u" } as Record<string, string>)[es.at(-2)!] + "nes"
  : /[áéíóú]s$/.test(es) ? es.slice(0, -2) + ({ á: "a", é: "e", í: "i", ó: "o", ú: "u" } as Record<string, string>)[es.at(-2)!] + "ses" : es + "es");
export const agree = (adj: string, fem: boolean, pl: boolean) => {
  const a = fem && adj.endsWith("o") ? adj.slice(0, -1) + "a" : adj;
  return pl ? plural(a) : a;
};
const IRREG: Record<string, string> = { people: "people", children: "child", kids: "kid", men: "man", women: "woman", feet: "foot", teeth: "tooth", wives: "wife", knives: "knife", friends: "friend" };
export function enNoun(s: string): { w: Word; pl: boolean } | null {
  const hit = wordEn.get(s);
  if (hit?.noun) return { w: hit, pl: ["vacaciones", "padres", "pantalones"].includes(hit.es) };
  const one = IRREG[s] ?? (s.endsWith("ies") ? s.slice(0, -3) + "y" : /(ch|sh|ss|x)es$/.test(s) ? s.slice(0, -2) : /[^s]s$/.test(s) ? s.slice(0, -1) : "");
  const w = one ? wordEn.get(one) ?? wordEn.get(s.slice(0, -2)) : undefined;
  return w?.noun ? { w, pl: true } : null;
}
export const findWordEn = (s: string) => wordEn.get(enKey(s)) ?? wordEn.get(enKey(s).replace(/^(the|a|an|to) /, ""));
export const findWordEs = (s: string): Word[] => {
  const k = loose(s).replace(/^(el|la|los|las|un|una|unos|unas) (?=\w)/, "");
  const direct = wordEs.get(k);
  if (direct) {
    const exact = direct.filter((w) => norm(w.es) === norm(s) && w.es.toLowerCase() === s.toLowerCase().trim());
    return exact.length ? exact : direct;
  }
  for (const c of [k.replace(/s$/, ""), k.replace(/es$/, ""), k.replace(/ces$/, "z"), k.replace(/a$/, "o"), k.replace(/as$/, "o")])
    if (c !== k && c.length > 2 && wordEs.has(c)) return wordEs.get(c)!;
  return [];
};
export const withArticle = (w: Word) => {
  if (!w.noun) return w.es;
  const pl = ["vacaciones", "pantalones", "padres"].includes(w.es);
  return `${pl ? (w.fem ? "las" : "los") : w.fem && !w.el ? "la" : "el"} ${w.es}`;
};
const trimPolite = (k: string) => k.replace(/^(please|hey|um|so|and) /, "").replace(/ (please|now|then)$/, "");
export function findPhraseEn(s: string): { p: Phrase; exact: boolean } | null {
  const k = enKey(s), k2 = trimPolite(k);
  const hit = phraseEn.get(k) ?? phraseEn.get(k2);
  if (hit) return { p: hit, exact: true };
  if (k2.length < 7) return null;
  let best: Phrase | null = null, bd = Math.min(2, Math.floor(k2.length / 8)) + 1;
  for (const [e, p] of phraseEn) { const d = distance(k2, e, 2); if (d < bd) { bd = d; best = p; } }
  return best && { p: best, exact: false };
}
export function findPhraseEs(s: string): Phrase | null {
  const k = loose(s), hit = phraseEs.get(k);
  if (hit) return hit;
  if (k.length < 14) return null;
  for (const [e, p] of phraseEs) if (distance(k, e, 1) <= 1) return p;
  return null;
}
export const variant = (p: Phrase, d: Dialect) => (d === "latam" && p.la ? p.la : p.es);

/** Best phrases that share meaningful words with the question. Used for suggestions and to ground the on-device model. */
const STOP = new Set("a an the i you he she it we they is are am do does to of in on at for and or my your me how what say spanish can that this with".split(" "));
export function related(s: string, n = 3): Phrase[] {
  const q = new Set(enKey(s).split(" ").filter((w) => !STOP.has(w) && w.length > 2));
  if (!q.size) return [];
  return PHRASES.map((p) => ({ p, s: Math.max(...p.en.map((e) => enKey(e).split(" ").filter((w) => q.has(w)).length)) }))
    .filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, n).map((x) => x.p);
}
