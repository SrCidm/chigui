import { LANGS, NAMES, NATIVE, detect, langByName, type Lang } from "./langs";

export interface Asked { mode: "say" | "mean" | "plain"; text: string; lang?: Lang }
const NAME = LANGS.flatMap((l) => [NAMES[l].en, NAMES[l].es, ...NAMES[l].also.split("|"), NATIVE[l]]).sort((a, b) => b.length - a.length).join("|");
const plainName = NAME.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const TAIL = `(?:\\s+(?:en|al?|in|into|to|auf|em|au|del?|from)\\s+(?:el\\s+)?(${NAME}|${plainName}))?`;
const SAY = new RegExp(`^[¿¡\\s]*(?:(?:oye|hey|ok)[, ]+)?(?:c[oó]mo (?:se dice|se dir[ií]a|digo|dir[ií]as?|puedo decir|se escribe)|trad[uú]ce(?:me|lo)?|traducir|traduce|how (?:do|would|can|should) (?:you|i|we) (?:say|write|translate)|how to say|translate|comment (?:dit-on|on dit|dire)|traduis|wie sagt man|übersetze|come si dice|traduci|como se diz|traduz|what(?:'s| is) the (${NAME}) (?:word )?for)\\s*:?\\s+(.+?)${TAIL}[\\s?.!]*$`, "iu");
const MEAN = new RegExp(`^[¿¡\\s]*(?:(?:oye|hey|ok)[, ]+)?(?:qu[eé] (?:significa|quiere decir|es)|what (?:does|do|is|are)|what's|meaning of|que (?:veut dire|signifie)|was (?:bedeutet|heißt)|cosa (?:significa|vuol dire)|o que significa)\\s+(.+?)(?:\\s+(?:mean|means))?${TAIL}[\\s?.!]*$`, "iu");
const unquote = (s: string) => s.trim().replace(/^["'“”«‘]+|["'“”»’]+$/g, "").trim();

/** Understands "how do you say X in Y", "what does X mean" and the same in six languages. Anything else is plain text. */
export function parse(input: string): Asked {
  const q = input.trim(); let m: RegExpMatchArray | null;
  if ((m = q.match(SAY)) && unquote(m[2])) return { mode: "say", text: unquote(m[2]), lang: langByName(m[3] ?? m[1] ?? "") };
  if ((m = q.match(MEAN)) && unquote(m[1]) && (/signif|quiere|mean|veut|bedeut|heißt|vuol/i.test(q) || m[2])) return { mode: "mean", text: unquote(m[1]), lang: langByName(m[2] ?? "") };
  if ((m = q.match(/^[¿\s]*(?:qu[eé] es|what is|what's|what are)\s+(?:una?\s+|el\s+|la\s+|an?\s+|the\s+)?(.+?)[\s?.!]*$/iu))) return { mode: "mean", text: unquote(m[1]) };
  return { mode: "plain", text: unquote(q) };
}
export interface Plan { from: Lang; to: Lang; text: string }
/** Decides the direction. Null means the language can't be told from so little text: ask. */
export function plan(a: Asked, my: Lang, other: Lang, hint?: Lang): Plan | null {
  const d = detect(a.text), short = a.text.split(/\s+/).length < 3;
  if (a.mode === "say") {
    const from = hint ?? (d?.sure ? d.lang : a.lang && a.lang === my ? null : my); if (!from) return null;
    const to = a.lang ?? (from === my ? other : my); return from === to ? { from, to: from === my ? other : my, text: a.text } : { from, to, text: a.text };
  }
  if (a.mode === "mean") {
    const from = a.lang ?? (d && (d.sure || !short) ? d.lang : hint) ?? null; if (!from) return null;
    return { from, to: from === my ? other : my, text: a.text };
  }
  const from = d && (d.sure || !short) ? d.lang : (hint ?? d?.lang ?? null); if (!from) return null;
  return { from, to: from === my ? other : my, text: a.text };
}
const REGION: [RegExp, string][] = [
  [/\bcoches?\b/i, "carro (auto)"], [/\bm[oó]vil(es)?\b/i, "celular"], [/\bordenador(es)?\b/i, "computadora"], [/\bzumos?\b/i, "jugo"], [/\bpatatas?\b/i, "papa"], [/\bbilletes?\b/i, "boleto"],
  [/\bcamarer[oa]s?\b/i, "mesero"], [/\bpisos?\b/i, "apartamento"], [/\baparcar\b/i, "estacionar"], [/\bconducir\b/i, "manejar"], [/\bgafas\b/i, "lentes"], [/\bvosotros\b|\b\p{L}+[áéí]is\b/iu, "ustedes"], [/\bcoger\b/i, "tomar"], [/\bbocadillos?\b/i, "sándwich"], [/\bgambas?\b/i, "camarón"], [/\baseos?\b/i, "baño"],
];
/** One Spanish, both sides of the ocean: words that change name in Latin America. */
export const regional = (es: string): [string, string][] => REGION.flatMap(([r, la]): [string, string][] => { const m = es.match(r); return m ? [[m[0].toLowerCase(), la]] : []; }).slice(0, 3);
