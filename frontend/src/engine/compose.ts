import { conjugate, gerund, participle, VERBS, type Verb } from "./conjugate";
import { agree, enKey, enNoun, findWordEn, plural, type Word } from "./lookup";
import { cap } from "./text";

/**
 * Builds simple sentences from rules: "I want to buy a red shirt", "she lives in Madrid" is out of scope on purpose.
 * It returns null unless it understood EVERY word. A tutor that guesses is worse than one that says it doesn't know.
 */
interface NP { es: string; pl: boolean; fem: boolean; person: boolean; definite: boolean; bare: boolean }
const NUM: Record<string, string> = { two: "dos", three: "tres", four: "cuatro", five: "cinco", six: "seis", seven: "siete", eight: "ocho", nine: "nueve", ten: "diez" };
const PRE_FIRST = new Set(["bueno", "malo"]);

export function nounPhrase(src: string): NP | null {
  let t = src.split(" ").filter(Boolean);
  if (!t.length) return null;
  const DET = new Set(["the", "a", "an", "some", "my", "your", "his", "her", "their", "our", "this", "that", "these", "those", "another", "many", ...Object.keys(NUM)]);
  let det = "";
  if (DET.has(t[0])) det = t.shift()!;
  let hit: { w: Word; pl: boolean } | null = null, cut = 0;
  for (let i = 0; i < t.length && !hit; i++) { const h = enNoun(t.slice(i).join(" ")); if (h) { hit = h; cut = i; } }
  if (!hit) return null;
  const adjs: Word[] = [];
  for (const a of t.slice(0, cut)) { const w = findWordEn(a); if (!w || !/^[se]$/.test(w.kind)) return null; adjs.push(w); }
  const { w } = hit;
  const pl = hit.pl || det in NUM;
  if ((det === "a" || det === "an" || det === "this" || det === "that") && pl) return null;
  if ((det === "these" || det === "those" || det === "many") && !pl) return null;
  const f = w.fem, g = (m: string, fe: string) => (f ? fe : m), el = w.el && !pl && adjs.every((a) => !PRE_FIRST.has(a.es));
  const D: Record<string, string> = {
    "": "", the: pl ? g("los", "las") : el ? "el" : g("el", "la"), a: el ? "un" : g("un", "una"), an: el ? "un" : g("un", "una"), some: pl ? g("unos", "unas") : "",
    my: pl ? "mis" : "mi", your: pl ? "tus" : "tu", his: pl ? "sus" : "su", her: pl ? "sus" : "su", their: pl ? "sus" : "su", our: agree("nuestro", f, pl),
    this: el ? "este" : g("este", "esta"), that: el ? "ese" : g("ese", "esa"), these: g("estos", "estas"), those: g("esos", "esas"), another: g("otro", "otra"), many: g("muchos", "muchas"), ...NUM,
  };
  const noun = pl && !hit.w.es.endsWith("s") ? plural(w.es.split(" ")[0]) + w.es.slice(w.es.split(" ")[0].length) : pl ? plural(w.es) : w.es;
  const before = adjs.filter((a) => PRE_FIRST.has(a.es)).map((a) => (!pl && !f ? a.es.slice(0, -1) : agree(a.es, f, pl)));
  const after = adjs.filter((a) => !PRE_FIRST.has(a.es)).map((a) => agree(a.es, f, pl));
  return { es: [D[det], ...before, noun, after.join(" y ")].filter(Boolean).join(" "), pl, fem: f, person: w.person, definite: !["", "a", "an", "some", "another", "many"].includes(det) && !(det in NUM), bare: !det };
}

const aTo = (s: string) => `a ${s}`.replace(/^a el /, "al ");
const SKIP = new Set(["despertar", "ser", "estar", "haber", "poder", "saber", "conocer", "gustar", "querer", "tener", "ir", "irse", "sentir", "quedar", "llamarse", "morir", "costar", "mirar", "pensar", "contar", "volver", "dejar", "jugar", "tocar", "salir", "creer", "venir", "decir", "poner", "divertirse", "tomar", "dar", "quedarse"]);
type Shape = "inf" | "past" | "part" | "ger" | "s";
const doubled = /^(run|swim|sit|win|put|cut|get|shop)$/;
function shapes(v: Verb, i: number): Record<Shape, string> {
  const e = v.en[i], [h, ...r] = e.split(" "), tail = r.length ? " " + r.join(" ") : "";
  const ed = /e$/.test(h) ? h + "d" : /[^aeiou]y$/.test(h) ? h.slice(0, -1) + "ied" : h + "ed";
  const ing = (h === "die" ? "dying" : /[^e]e$/.test(h) ? h.slice(0, -1) + "ing" : doubled.test(h) ? h + h.at(-1) + "ing" : h + "ing") + tail;
  const past = v.past[i] ?? (v.past[0] && v.en.length === 1 ? v.past[0] : ed + tail);
  return { inf: e, past, part: v.part[i] ?? past, ger: ing, s: (/(ch|sh|ss|o|x)$/.test(h) ? h + "es" : /[^aeiou]y$/.test(h) ? h.slice(0, -1) + "ies" : h + "s") + tail };
}
const TABLE: Record<Shape, [string, Verb][]> = { inf: [], past: [], part: [], ger: [], s: [] };
for (const v of VERBS) if (!SKIP.has(v.inf)) v.en.forEach((e, i) => {
  if (e.includes("(")) return;
  const s = shapes(v, i);
  (Object.keys(TABLE) as Shape[]).forEach((k) => { if (!TABLE[k].some(([x]) => x === s[k])) TABLE[k].push([s[k], v]); });
});
(Object.values(TABLE)).forEach((l) => l.sort((a, b) => b[0].length - a[0].length));

const REFL = ["me", "te", "se", "nos", "os", "se"];
const TIME = /^(.*?) ?(today|tomorrow|yesterday|tonight|now|here|always|every day)$/;
const TIMES: Record<string, string> = { today: "hoy", tomorrow: "mañana", yesterday: "ayer", tonight: "esta noche", now: "ahora", here: "aquí", always: "siempre", "every day": "todos los días" };

/** Verb + optional object, in the given shape. */
function action(s: string, shape: Shape): { v: Verb; obj: string } | null {
  for (const [e, v] of TABLE[shape]) {
    if (s !== e && !s.startsWith(e + " ")) continue;
    const rest = s.slice(e.length).trim();
    if (!rest) return { v, obj: "" };
    if (v.reflexive) return null;
    const np = nounPhrase(rest);
    if (!np) {
      if (v.inf === "hablar" && /^(spanish|english)$/.test(rest)) return { v, obj: rest === "spanish" ? "español" : "inglés" };
      if ((v.inf === "aprender" || v.inf === "estudiar") && /^(spanish|english)$/.test(rest)) return { v, obj: rest === "spanish" ? "español" : "inglés" };
      return null;
    }
    if (np.person && v.inf === "preguntar") return { v, obj: aTo(np.es) };
    return { v, obj: np.person && np.definite ? aTo(np.es) : np.es };
  }
  return null;
}
const infPhrase = (a: { v: Verb; obj: string }, p: number) => [a.v.reflexive ? a.v.base + REFL[p] : a.v.inf, a.obj].filter(Boolean).join(" ");

function goPhrase(s: string): string | null { // "go to the beach", "go home"
  if (s === "go home") return "ir a casa";
  if (s === "go out") return "salir";
  if (s === "go" ) return "ir";
  const m = s.match(/^go to (.+)$/); if (!m || m[1] === "bed") return null;
  if (m[1] === "work") return "ir a trabajar";
  const np = nounPhrase(m[1]);
  return np && !np.bare ? "ir " + aTo(np.es) : null;
}

export function compose(src: string): { es: string; note?: string } | null {
  let s = enKey(src).replace(/^(please) | (please)$/g, "");
  const question = /\?\s*$/.test(src);
  let time = "";
  const tm = s.match(TIME); if (tm && tm[1]) { s = tm[1]; time = " " + TIMES[tm[2]]; }
  const out = (es: string, q = false, note?: string) => ({ es: q ? cap(`¿${es}${time}?`).replace("¿" + es[0], "¿" + es[0].toUpperCase()) : cap(es + time) + ".", note });
  let m: RegExpMatchArray | null;

  const name = src.match(/^\s*my name(?: is|'s|’s) (\p{L}[\p{L}'’-]*(?: \p{L}[\p{L}'’-]*){0,2})\s*[.!]*\s*$/iu);
  if (name) return { es: `Me llamo ${name[1].replace(/(^| )\p{L}/gu, (c) => c.toUpperCase())}.`, note: "Word for word: I call myself. Mi nombre es works too, but sounds more formal." };
  if ((m = s.match(/^where (is|are) (.+)$/))) { const np = nounPhrase(m[2]); return np && np.definite ? out(`dónde ${np.pl ? "están" : "está"} ${np.es}`, true) : null; }
  if ((m = s.match(/^(?:is|are) there (.+)$/))) { const np = nounPhrase(m[1].replace(/^any /, "")); return np ? out(`hay ${np.es}`, true) : null; }
  if ((m = s.match(/^there (?:is|are) (.+)$/))) { const np = nounPhrase(m[1]); return np && !np.definite ? out(`hay ${np.es}`) : null; }

  const S: Record<string, number> = { i: 0, you: 1, he: 2, she: 2, we: 3, they: 5 };
  if ((m = s.match(/^(?:(do|does|did|can|could|will|would) (not )?)?(i|you|he|she|we|they) (.+)$/))) {
    const q = !!m[1] || question, aux = m[1] ?? "", p = S[m[3]];
    let r = m[4], neg = false;
    const pron = m[3] === "he" ? "él " : m[3] === "she" ? "ella " : "";
    r = r.replace(/^(do|does|did|am|are|is|was|were|can|could|will|would|have|has|should|must) not /, (_, a) => { neg = true; return a === "do" || a === "does" ? "" : a + " "; });
    const wrap = (verb: string, note?: string) => out((q ? "" : pron) + (neg ? "no " : "") + verb, q, note);
    const V = (inf: string, t: Parameters<typeof conjugate>[1] = "present") => conjugate(VERBS.find((v) => v.inf === inf)!, t)[p];
    const doInf = (x: string) => { const g = goPhrase(x); if (g) return g; if (x === "have fun") return "divertir" + REFL[p]; const n = x.match(/^have (.+)$/); if (n) { const np = nounPhrase(n[1]); return np && "tener " + np.es; } const a = action(x, "inf"); return a && infPhrase(a, p); };
    let x: RegExpMatchArray | null, i: string | null;

    if (aux === "can" || aux === "could") { i = doInf(r); return i ? wrap(`${V("poder", aux === "can" ? "present" : "conditional")} ${i}`) : null; }
    if ((x = r.match(/^(can|could) (.+)$/))) { i = doInf(x[2]); return i ? wrap(`${V("poder", x[1] === "can" ? "present" : "conditional")} ${i}`) : null; }
    if ((x = r.match(/^(?:am|are|is) going to (.+)$/))) { i = doInf(x[1]) ?? null; if (i) return wrap(`${V("ir")} a ${i}`); const np = nounPhrase(x[1]); return np && !np.bare ? wrap(`${V("ir")} ${aTo(np.es)}`) : null; }
    if (aux === "would" ? (x = [r, r.replace(/^like /, "")] as RegExpMatchArray, /^like /.test(r)) : (x = r.match(/^would like (.+)$/))) {
      const y = x![1], to = y.match(/^to (.+)$/), me = ["me", "te", "le", "nos", "os", "les"][p];
      if (to) { i = doInf(to[1]); return i ? wrap(`${me} gustaría ${i}`) : null; }
      const np = nounPhrase(y); return np && p === 0 ? wrap(`quisiera ${np.es}`) : null;
    }
    if (aux === "would" || aux === "will" || (x = r.match(/^(will|would) (.+)$/))) {
      const t = (aux || x![1]) === "will" ? "future" : "conditional", y = aux === "would" || aux === "will" ? r : x![2];
      const a = action(y, "inf"); return a ? wrap(`${conjugate(a.v, t)[p]} ${a.obj}`.trim()) : null;
    }
    if ((x = r.match(/^(wants?|needs?|have to|has to|should|must|prefer) (.+)$/))) {
      const neg2 = neg, k = x[1].replace(/s$/, ""), y = x[2].replace(/^to /, "");
      const lead = /^ha/.test(k) ? `${V("tener")} que` : k === "should" ? ["debería", "deberías", "debería", "deberíamos", "deberíais", "deberían"][p] : k === "must" ? `${V("tener")} que` : k === "want" ? V("querer") : k === "need" ? V("necesitar") : "";
      if (!lead || (neg2 && k === "must")) return null;
      i = doInf(y); if (i && (/^to /.test(x[2]) || /to$|should|must/.test(x[1]))) return wrap(`${lead} ${i}`);
      const np = /want|need/.test(k) ? nounPhrase(x[2]) : null;
      return np ? wrap(`${lead} ${np.person && np.definite ? aTo(np.es) : np.es}`) : null;
    }
    if ((x = r.match(/^go(?:es)? to (.+)$/)) && x[1] !== "bed") { const np = nounPhrase(x[1]); return x[1] === "work" ? wrap(`${V("ir")} a trabajar`) : np && !np.bare ? wrap(`${V("ir")} ${aTo(np.es)}`) : null; }
    if ((x = r.match(/^miss(?:es)? (.+)$/))) { const np = nounPhrase(x[1]); return np && np.definite ? wrap(`${["echo", "echas", "echa", "echamos", "echáis", "echan"][p]} de menos ${np.person ? aTo(np.es) : np.es}`) : null; }
    if ((x = r.match(/^loves? (.+)$/))) { const np = nounPhrase(x[1]); if (np?.person && np.definite) return wrap(`${V("querer")} ${aTo(np.es)}`); }
    if ((x = r.match(/^(?:am|are|is) from (.+)$/))) { const place = src.replace(/[?.!]+$/, "").match(/from ([\p{L} ]+)$/iu)?.[1].trim() ?? x[1]; return wrap(`${V("ser")} de ${place.replace(/(^| )\p{L}/gu, (c) => c.toUpperCase())}`, "Some places change their name in Spanish: Londres, Nueva York, Irlanda, Estados Unidos."); }
    if ((x = r.match(/^(?:am|are|is) ((?:my|your|his|her|our) .+)$/))) { const np = nounPhrase(x[1]); return np && !np.pl ? wrap(`${V("ser")} ${np.es}`) : null; }
    if ((x = r.match(/^(?:was|were) (.+)$/))) { const w = findWordEn(x[1]); const f = m[3] === "she", pl = p === 3 || p === 5; return w && /^[se]$/.test(w.kind) && !["caliente", "frío", "emocionado", "aburrido"].includes(w.es) ? wrap(`${V(w.kind === "s" ? "ser" : "estar", "imperfect")} ${agree(w.es, f, pl)}`, !["he", "she"].includes(m[3]) && w.es.endsWith("o") ? `Talking about a woman: ${agree(w.es, true, pl)}.` : undefined) : null; }
    if ((x = r.match(/^(likes?|loves?) (.+)$/))) {
      const me = ["me", "te", "le", "nos", "os", "les"][p], vb = /^love/.test(x[1]) ? "encanta" : "gusta";
      const lead = (p === 2 ? (m[3] === "he" ? "a él " : "a ella ") : p === 5 ? "a ellos " : "") + (neg ? "no " : "");
      const y = x[2].match(/^to (.+)$/);
      if (y) { i = doInf(y[1]); return i ? out(`${lead}${me} ${vb} ${i}`, q) : null; }
      const g = action(x[2], "ger"); if (g) return out(`${lead}${me} ${vb} ${infPhrase(g, p)}`, q);
      const np = nounPhrase(x[2].replace(/^(?!the |a |my |your |this |that |these |those |his |her |our )/, "the ")); // generic nouns take an article
      if (!np || np.person) return null;
      return out(`${lead}${me} ${vb}${np.pl ? "n" : ""} ${np.es}`, q);
    }
    if ((x = r.match(/^(am|are|is) (.+)$/))) {
      const w = findWordEn(x[2].replace(/^very /, ""));
      if (w && /^[se]$/.test(w.kind) && !["caliente", "frío", "aburrido", "emocionado"].includes(w.es)) {
        const pl = p === 3 || p === 5, muy = /^very /.test(x[2]) ? "muy " : "", f = m[3] === "she";
        const adj = agree(w.es, f, pl), note = !["he", "she"].includes(m[3]) && w.es.endsWith("o") ? `Talking about a woman: ${agree(w.es, true, pl)}.` : undefined;
        return wrap(`${V(w.kind === "s" ? "ser" : "estar")} ${muy}${adj}`, note);
      }
      const a = action(x[2], "ger"); if (a) return wrap(`${a.v.reflexive ? REFL[p] + " " : ""}${V("estar")} ${gerund(a.v)} ${a.obj}`.trim());
      return null;
    }
    if ((x = r.match(/^(?:have|has) (.+)$/))) {
      const a = action(x[1], "part"); if (a && !nounPhrase(x[1])) return wrap(`${conjugate(a.v, "perfect")[p]} ${a.obj}`.trim());
      const np = nounPhrase(x[1].replace(neg ? /^(any|an?) / : /^any /, "")); return np ? wrap(`${V("tener")} ${np.es}`) : null;
    }
    if ((x = r.match(/^(had) (.+)$/))) { const np = nounPhrase(x[2]); return np ? wrap(`${V("tener", "imperfect")} ${np.es}`) : null; }
    if (aux === "did" || (x = r.match(/^did (.+)$/))) {
      const y = aux === "did" ? r : x![1]; const a = action(y, "inf"); return a ? wrap(`${conjugate(a.v, "preterite")[p]} ${a.obj}`.trim()) : null;
    }
    const pres = action(r, m[1] || p !== 2 ? "inf" : neg ? "inf" : "s");
    if (pres) return wrap(`${conjugate(pres.v, "present")[p]} ${pres.obj}`.trim());
    if (!m[1]) {
      if ((x = r.match(/^went to (.+)$/))) { const np = nounPhrase(x[1]); return np && !np.bare ? wrap(`${V("ir", "preterite")} ${aTo(np.es)}`) : null; }
      const past = action(r, "past"); if (past) return wrap(`${conjugate(past.v, "preterite")[p]} ${past.obj}`.trim());
    }
    return null;
  }
  if ((m = s.match(/^(is |are )?((?:the|my|your|this|that|these|those|his|her|our) .+)$/))) {
    const q = !!m[1], y = q ? m[2].match(/^(.+) (very \w+|\w+)$/) : m[2].match(/^(.+?) (?:is|are) (.+)$/);
    if (y) {
      const np = nounPhrase(y[1]), w = findWordEn(y[2].replace(/^very /, ""));
      if (!np || !w || !/^[se]$/.test(w.kind)) return null;
      const verb = w.kind === "s" ? (np.pl ? "son" : "es") : np.pl ? "están" : "está", adj = (/^very /.test(y[2]) ? "muy " : "") + agree(w.es, np.fem, np.pl);
      return q ? out(`${verb} ${adj} ${np.es}`, true) : out(`${np.es} ${verb} ${adj}`);
    }
  }
  const np = !time && nounPhrase(s);
  if (np && s.includes(" ")) return { es: np.es };
  return null;
}
