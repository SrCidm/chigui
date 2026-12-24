import { conjugate, findVerb, gerund, imperative, participle, PERSONS, TENSES, VERBS, whichForm, type Tense, type Verb } from "./conjugate";
import { compose } from "./compose";
import { correct, looksSpanish } from "./correct";
import { TOPICS } from "./data/grammar";
import { SCENES } from "./data/scenes";
import { findPhraseEn, findPhraseEs, findWordEn, findWordEs, PHRASES, related, variant, withArticle, type Phrase, type Word } from "./lookup";
import { spanishNumber } from "./numbers";
import { cap, loose, norm } from "./text";
import type { Block, Ctx, Reply } from "./types";

const T = (v: string): Block => ({ t: "text", v });
const opt = (...items: [string, string?][]): Block => ({ t: "options", items: items.map(([label, send]) => ({ label, send: send ?? label })) });
const yes = (...blocks: Block[]): Reply => ({ blocks, confident: true });
let tick = 0;
const pick = <X,>(a: X[], c: Ctx) => a[(c.seed ?? tick++) % a.length];

function phraseBlocks(p: Phrase, c: Ctx): Block[] {
  const main = variant(p, c.dialect), other = main === p.es ? p.la : p.es;
  const out: Block[] = [{ t: "say", es: main, en: pretty(p.en[0], p.es) }];
  if (other) out.push(T(`In ${main === p.es ? "Latin America" : "Spain"}: ${other}`));
  if (p.note) out.push(T(p.note));
  return out;
}
const wordBlocks = (w: Word): Block[] => [{ t: "say", es: withArticle(w), en: w.en.join(", ") }, ...(w.note ? [T(w.note)] : [])];

function verbCard(v: Verb): Block[] {
  const p = conjugate(v, "present");
  return [
    { t: "say", es: v.inf, en: "to " + v.en.join(", to ") },
    { t: "table", title: TENSES.present, rows: PERSONS.map((x, i) => [x, p[i]]) },
    { t: "table", title: "Handy forms", rows: [["-ing", gerund(v)], ["done", participle(v)], ["command to a friend", v.reflexive ? "use the full table" : `¡${cap(imperative(v))}!`]].filter((r) => r[1] !== "use the full table") as [string, string][] },
    opt(["Preterite", `conjugate ${v.inf} preterite`], ["Imperfect", `conjugate ${v.inf} imperfect`], ["Future", `conjugate ${v.inf} future`], ["Subjunctive", `conjugate ${v.inf} subjunctive`]),
  ];
}
const TENSE_WORDS: [RegExp, Tense][] = [[/perfect\b(?!o)|have done/, "perfect"], [/imperfect|used to/, "imperfect"], [/preterit|past|yesterday/, "preterite"], [/future|will/, "future"], [/conditional|would/, "conditional"], [/subjunct|subjunt/, "subjunctive"], [/present/, "present"]];
const tenseIn = (n: string): Tense | null => (/imperfect/.test(n) ? "imperfect" : TENSE_WORDS.find(([r]) => r.test(n))?.[1] ?? null);

function verbFrom(s: string): Verb | undefined {
  for (const w of norm(s).split(" ")) { const v = findVerb(w); if (v) return v; }
  const en = norm(s).match(/\bto (\w+(?: \w+)?)/)?.[1] ?? norm(s);
  return VERBS.find((v) => v.en.some((e) => e.replace(/ \(.*/, "") === en)) ?? VERBS.find((v) => v.en.some((e) => en.split(" ").includes(e.replace(/ \(.*/, ""))));
}

function gloss(s: string): [string, string][] {
  return s.replace(/[¿?¡!.,;:"]/g, "").split(/\s+/).filter(Boolean).slice(0, 14).map((w): [string, string] => {
    const small: Record<string, string> = { el: "the", la: "the", los: "the", las: "the", un: "a", una: "a", de: "of, from", del: "of the", a: "to", al: "to the", en: "in, on", y: "and", que: "that", me: "me, myself", te: "you", se: "(self)", nos: "us", mi: "my", tu: "your", su: "his, her, your", es: "is", por: "by, for", para: "for, to", si: "if", lo: "it, him", le: "to him, to her", hay: "there is", como: "like, as", este: "this", esta: "this", ese: "that", esa: "that", esto: "this", eso: "that", yo: "I", "tú": "you", "él": "he", ella: "she", mis: "my", tus: "your", sus: "his, her, their", muy: "very" };
    const k = w.toLowerCase();
    if (small[k]) return [w, small[k]];
    const pp = VERBS.find((v) => participle(v) === k); if (pp) return [w, `${pp.part[0] ?? pp.past[0] ?? pp.en[0].replace(/ \(.*/, "") + (pp.en[0].endsWith("e") ? "d" : "ed")} (participle)`];
    const gr = VERBS.find((v) => gerund(v) === k); if (gr) return [w, `${gr.en[0].replace(/ \(.*/, "")}, -ing form`];
    const h = whichForm(k)[0];
    if (h) return [w, `${h.verb.en[0].replace(/ \(.*/, "")} (${PERSONS[h.person].split(",")[0]}, ${h.tense})`];
    const v = findVerb(k); if (v) return [w, "to " + v.en[0]];
    const x = findWordEs(k)[0]; if (x) return [w, x.en[0]];
    return [w, "?"];
  });
}
/** Splits "¡Hola! ¿Qué tal?" into known phrases, if every part is known. */
function parts(s: string): Phrase[] | null {
  const bits = s.split(/[.!?,;]+/).map((x) => x.replace(/[¿¡]/g, "").trim()).filter(Boolean);
  if (bits.length < 2) return null;
  const f = bits.map(findPhraseEs);
  return f.every(Boolean) ? (f as Phrase[]) : null;
}

function meaning(q: string, c: Ctx): Reply | null {
  const p = findPhraseEs(q);
  if (p) return yes({ t: "say", es: q.trim(), en: pretty(p.en[0], p.es) }, ...(p.note ? [T(p.note)] : []));
  const ws = findWordEs(q);
  const v = findVerb(q), h = /\s/.test(q.trim()) ? [] : whichForm(q.trim());
  if (ws.length) return yes({ t: "say", es: ws[0].noun ? withArticle(ws[0]) : ws[0].es, en: [...new Set(ws.flatMap((w) => w.en))].join(", ") }, ...ws.filter((w) => w.note).slice(0, 2).map((w) => T(w.note!)));
  if (v) return yes(...verbCard(v));
  if (h.length) return yes(...formBlocks(h));
  const ps = parts(q); if (ps) return yes({ t: "say", es: q.trim(), en: ps.map((x) => cap(x.en[0])).join(". ") });
  const g = gloss(q), known = g.filter((r) => r[1] !== "?").length;
  if (g.length > 1 && known / g.length >= 0.7) return { confident: false, blocks: [T("I don't have that exact sentence, so here it is word by word:"), { t: "table", rows: g }] };
  return null;
}
function formBlocks(h: ReturnType<typeof whichForm>): Block[] {
  const x = h[0], seen = [...new Set(h.map((y) => `${PERSONS[y.person]}, ${TENSES[y.tense].toLowerCase()}, from ${y.verb.inf}`))].slice(0, 3);
  return [{ t: "say", es: x.form, en: `${x.verb.en[0].replace(/ \(.*/, "")}` }, ...seen.map((s) => T(cap(s) + ".")), opt([`Conjugate ${x.verb.inf}`, `conjugate ${x.verb.inf}`])];
}

function toSpanish(q: string, c: Ctx): Reply | null {
  const clean = q.replace(/^["'“”«]+|["'“”»?!.]+$/g, "").trim();
  const f = findPhraseEn(clean); if (f?.exact) return yes(...phraseBlocks(f.p, c));
  const w = findWordEn(clean); if (w) return yes(...wordBlocks(w));
  const ev = clean.match(/^to (.+)$/i); if (ev) { const v = VERBS.find((x) => x.en.some((e) => e.replace(/ \(.*/, "") === norm(ev[1]))); if (v) return yes(...verbCard(v)); }
  const made = compose(q.trim().replace(/^["'“”«]+|["'“”»]+$/g, ""));
  if (made) return yes({ t: "say", es: made.es, en: pretty(clean, made.es) }, ...(made.note ? [T(made.note)] : []));
  const v = VERBS.find((x) => x.en.some((e) => e.replace(/ \(.*/, "") === norm(clean))); if (v) return yes(...verbCard(v));
  if (f) return yes(T(`Closest thing I have, for “${f.p.en[0]}”:`), ...phraseBlocks(f.p, c));
  return null;
}

function checkSpanish(q: string, c: Ctx): Reply {
  const { fixed, fixes } = correct(q);
  if (fixes.length) return yes(T(pick(["Close. One tweak and you're there:", "I got you, but a local would say it differently:", "Good try, tío. Look:"], c).replace("One tweak", fixes.length > 1 ? "A few tweaks" : "One tweak")), ...fixes.slice(0, 4).map((f): Block => ({ t: "fix", ...f })), { t: "say", es: cap(fixed) }, ...chat(fixed));
  const p = findPhraseEs(q), g = gloss(q);
  if (p) return yes(T(pick(["¡Eso es! That's exactly how it's said.", "Perfecto. You sound like you live here.", "¡Olé! Nothing to fix."], c)), { t: "say", es: q, en: pretty(p.en[0], p.es) });
  return { confident: false, blocks: chat(q).length ? [T("No mistakes that I can spot."), ...chat(q)] : [T("No mistakes that I can spot. I check gender, verb endings, ser and estar, gustar and the usual traps, so something subtle could slip past me."), ...(g.filter((r) => r[1] !== "?").length > g.length / 2 ? [{ t: "table", title: "Word by word", rows: g } as Block] : [])] };
}

function scene(q: string, c: Ctx): Reply {
  const st = c.scene!, sc = SCENES.find((s) => s.id === st.id)!, turn = sc.turns[st.turn], n = norm(q);
  if (/^(exit|quit|stop|leave|salir|end scene)$/.test(n)) return { ...yes(T("Scene over. We can pick it up another day."), opt(["Start again", `scene ${sc.id}`], ["Other scenes", "scenes"])), scene: null };
  const sample = (c.dialect === "latam" && turn.sampleLa) || turn.sample;
  if (/^(help|hint|ayuda|pista)$/.test(n)) return { ...yes(T(turn.goal), { t: "say", es: sample }), scene: st };
  const { fixed, fixes } = correct(q), hit = turn.accept.some((r) => r.test(n) || r.test(loose(q)));
  const notes: Block[] = fixes.slice(0, 2).map((f) => ({ t: "fix", ...f }));
  if (!hit && st.misses < 1) return { ...yes(...notes, T(looksSpanish(q) ? `Good Spanish, but ${sc.who.split(",")[0]} is still waiting. ${turn.goal}` : `In Spanish. ${turn.goal}`), T(`Stuck? Try: ${sample}`)), scene: { ...st, misses: st.misses + 1 } };
  const next = sc.turns[st.turn + 1], lead: Block[] = hit ? notes : [T("Let's keep moving. You could have said:"), { t: "say", es: sample }];
  if (!next) return { ...yes(...lead, T(sc.end), opt(["Play it again", `scene ${sc.id}`], ["Another scene", "scenes"])), scene: null };
  return { ...yes(...lead, { t: "say", es: next.es, en: next.en }, T(next.goal)), scene: { id: sc.id, turn: st.turn + 1, misses: 0 } };
}
export function startScene(id: string): Reply | null {
  const s = SCENES.find((x) => x.id === id); if (!s) return null;
  return { ...yes(T(`${s.title}. ${s.intro} You're talking to ${s.who}.`), { t: "say", es: s.turns[0].es, en: s.turns[0].en }, T(s.turns[0].goal), opt(["Hint", "hint"], ["Leave the scene", "exit"])), scene: { id, turn: 0, misses: 0 } };
}

/** The whole tutor. Synchronous, no network, no model: same input, same answer, every time. */
const JOKES: [string, string, string][] = [
  ["¿Qué hace una abeja en el gimnasio? ¡Zumba!", "What does a bee do at the gym? Zumba!", "Zumbar is to buzz."],
  ["¿Qué le dice un pez a otro? Nada.", "What does one fish say to another? Nothing.", "Nada means nothing, and also he or she swims."],
  ["¿Cuál es el colmo de un electricista? Que no le sigan la corriente.", "What's the worst thing for an electrician? Nobody humouring him.", "Seguir la corriente is to humour someone. Corriente is also electric current."],
];
/** Keeps the conversation alive when the learner writes plain Spanish about themselves. */
const CHAT: [RegExp, (m: RegExpMatchArray) => [string, string]][] = [
  [/\bme llamo (\p{L}+)/iu, (m) => [`¡Encantado, ${cap(m[1])}! ¿De dónde eres?`, "Nice to meet you! Where are you from?"]],
  [/\bsoy de (\p{L}+)/iu, (m) => [`¿De ${cap(m[1])}? ¡Qué guay! ¿Y a qué te dedicas?`, "Cool! And what do you do?"]],
  [/\btengo hambre\b/iu, () => ["¿Qué te apetece comer?", "What do you feel like eating?"]],
  [/\bestoy cansad[oa]\b/iu, () => ["¿Has dormido poco o has trabajado mucho?", "Did you sleep too little or work too much?"]],
  [/\bme (gusta|gustan|encanta|encantan)\b/iu, () => ["¿Desde cuándo?", "Since when?"]],
  [/\b(vivo|trabajo) en\b/iu, () => ["¿Y te gusta?", "And do you like it?"]],
  [/\bestoy (muy )?bien\b/iu, () => ["Me alegro. ¿Qué has hecho hoy?", "Glad to hear it. What have you done today?"]],
  [/\bvoy a\b/iu, () => ["¿Con quién?", "With whom?"]],
  [/\bquiero (un|una) (cerveza|caña|café|vino|agua|bocadillo|té)/iu, () => ["Marchando. ¿Algo más?", "Coming up. Anything else?"]],
  [/\b(ayer|anoche)\b/iu, () => ["¿Y qué tal fue?", "And how was it?"]],
];
const chat = (s: string): Block[] => { for (const [r, f] of CHAT) { const m = s.match(r); if (m) { const [es, en] = f(m); return [{ t: "say", es, en }]; } } return []; };
const pretty = (s: string, es = "") => cap(s).replace(/\b(spanish|english|mexico|spain|monday|friday)\b/g, cap).replace(/\bi\b/g, "I") + (/^¿/.test(es) && !/\?$/.test(s) ? "?" : "");
/** Written politely or not, the question is the same. */
const strip = (s: string) => s.replace(/^(?:(?:please|hey|ok|so|chigui)[, ]+)*(?:(?:can|could|would) you (?:please )?(?=teach|tell|give|show|conjugate|translate|correct|check|explain|help me (?:say|translate)))?/i, "").replace(/^explain (?:to me )?/i, "").trim() || s;

export function respond(input: string, c: Ctx): Reply {
  const q = strip(input.trim().slice(0, 600)), n = norm(q), lq = loose(q);
  let m: RegExpMatchArray | null, r: Reply | null;
  if (!n) return yes(T("Say something. English or Spanish, I take both."));
  if (c.scene) return scene(q, c);

  if ((m = n.match(/^scene (\w+)$/)) && (r = startScene(m[1]))) return r;
  if (/^(scenes?|role ?plays?|practi[cs]e|let's practi[cs]e|conversation|another scene)$/.test(n)) return yes(T("Pick a place. I'll play everyone else."), opt(...SCENES.map((s): [string, string] => [s.title, `scene ${s.id}`])));

  const whole = findPhraseEn(q); if (whole?.exact && n.split(" ").length > 3) return yes(...phraseBlocks(whole.p, c));

  // Verbs
  if (/\b(conjugat|conjugar|conjuga)/.test(n) || (tenseIn(n) && /\b(tense|form) of\b|\bin the (past|future|present|preterite|imperfect)\b/.test(n))) {
    const v = verbFrom(q.replace(/conjugat\w*|conjuga\w*|preterite|imperfect|subjunctive|future|present|past|conditional|perfect|tense|form|of|in|the|for me|please|spanish/gi, " ").replace(/\s+/g, " ").trim());
    if (v) { const t = tenseIn(n) ?? "present"; if (!tenseIn(n)) return yes(...verbCard(v)); const f = conjugate(v, t); return yes({ t: "table", title: `${v.inf}: ${TENSES[t].toLowerCase()}`, rows: PERSONS.map((x, i) => [x, f[i]]) }, opt(["Present", `conjugate ${v.inf} present`], ["Preterite", `conjugate ${v.inf} preterite`], ["Imperfect", `conjugate ${v.inf} imperfect`], ["Subjunctive", `conjugate ${v.inf} subjunctive`])); }
    return { confident: false, blocks: [T(`That verb isn't in my pocket yet. I carry ${VERBS.length} of the most used ones.`), opt(["Conjugate tener", "conjugate tener"], ["Conjugate ir", "conjugate ir"])] };
  }
  // Explicit "how do I say"
  if ((m = q.match(/^(?:so |ok |hey |chigui,? )?(?:how (?:do|would|can|to|should) ?(?:i|you|we|they)? ?(?:say|translate|ask for|write|order(?= (?:an?|some|the|two) ))|what(?:'s| is) the (?:spanish|word|spanish word) for|(?:say|translate)|spanish for|como se dice|cómo se dice)\s*:?\s+(.+)$/i))) {
    const x = m[1].replace(/\s*(,?\s*(?:in|to|into|en) (?:casual |mexican |spain'?s? )?(?:spanish|español|espanol)(?: from spain)?)\s*(\?*)$/i, "$2").trim();
    if (looksSpanish(x) && !findPhraseEn(x)) { const y = meaning(x.replace(/[?"“”]/g, ""), c); if (y) return y; }
    const num = spanishNumber(x); if (num) return yes({ t: "say", es: num, en: x.replace(/\?+$/, "") });
    r = toSpanish(x, c); if (r) return r;
    const list = TOPICS.find((y) => y.list && y.match.test(norm(x))); if (list) return yes(...list.blocks);
    return fallback(x, c, true);
  }
  // Meaning
  if ((m = q.match(/^(?:what (?:does|do|is|are)|what's|whats|que significa|qué significa|meaning of|define)\s+(?:the (?:meaning|word) (?:of )?)?["'“«]?(.+?)["'”»]?(?:\s+mean(?:s|ing)?)?(?:\s+in (?:english|spain|mexico|spanish))?\s*\?*$/i)) && (/mean|signific|define/i.test(q) || findWordEs(m[1]).length || findPhraseEs(m[1]))) {
    r = meaning(m[1], c); if (r) return r;
    if (/mean|signific|define/i.test(q)) return fallback(m[1], c, true);
  }
  // Grammar
  if (!looksSpanish(q) || /\bvs\b|\bversus\b|difference|\bo\b/.test(n) || n.split(" ").length <= 4) { const tp = TOPICS.find((x) => x.match.test(n) || x.match.test(lq)); if (tp) return yes(...tp.blocks); }
  if (/^(grammar|gramatica|grammar help)$/.test(n)) return yes(T("What's bugging you?"), opt(...TOPICS.slice(0, 10).map((x): [string, string] => [x.title, x.title])));
  // Check my Spanish
  if ((m = q.match(/^(?:is (?:it|this) (?:right|correct|ok(?:ay)?)|check(?: this| my spanish)?|correct(?: this| me)?|fix(?: this)?|corrige|está bien)\s*[:?,-]?\s*["“]?(.+?)["”]?$/i))) return checkSpanish(m[1], c);
  if ((m = q.match(/^is ["“']?(.+?)["”']? (?:right|correct|ok(?:ay)?)\s*\??$/i)) && looksSpanish(m[1])) return checkSpanish(m[1], c);

  // Small talk
  if (/^(who are you|what are you|what can you do|help|ayuda|what do i do)$/.test(n)) return yes(T("I'm Chigui, a capybara who thinks textbooks are for levelling tables. Ask me how to say things, what something means, or write me in Spanish and I'll fix it."), opt(["How do I say “I'm broke”?"], ["Check: soy cansado"], ["Ser or estar?"], ["Practise at a bar", "scene bar"], ["Teach me slang"]));
  if (/\b(joke|chiste)\b/.test(n)) { const j = JOKES[(c.seed ?? tick++) % JOKES.length]; return yes({ t: "say", es: j[0], en: j[1] }, T(j[2]), opt(["Another joke"])); }
  if (/^(teach me|tell me|give me|show me|another|otra|random|surprise me|more)\b/.test(n) || /^(slang|surprise)$/.test(n)) {
    const tag = /slang|street|swear|jerga/.test(n) ? "slang" : /food|order|restaurant/.test(n) ? "food" : /travel/.test(n) ? "travel" : /feel|emotion/.test(n) ? "feel" : /basic/.test(n) ? "basic" : "slang";
    if (/slang|street|swear|jerga|food|travel|feel|basic|something|phrase|word|random|surprise|another|otra|more/.test(n)) { const set = PHRASES.filter((p) => p.tags.includes(tag)), p = set[(c.seed ?? Math.floor(Math.random() * set.length)) % set.length]; return yes(...phraseBlocks(p, c), opt([`Another ${tag} one`, `another ${tag} one`])); }
  }
  if (/^(thanks|thank you|thx|cheers|gracias|muchas gracias)( chigui)?$/.test(n)) return yes({ t: "say", es: pick(["De nada", "A mandar", "No hay de qué"], c), en: "You're welcome" }, T("Three ways to say it. That one is today's."));
  if (/^(hola|hi|hello|hey|buenas|holi|ey|yo)( chigui| tio)?$/.test(n)) return yes(T(pick(["¡Buenas! What are we fixing today?", "¡Hombre, por fin! I was about to nap."], c)), opt(["Teach me slang"], ["Practise at a bar", "scene bar"], ["Ser or estar?"]));

  // Bare Spanish or English
  const es = looksSpanish(q);
  if (es) {
    if (!/\s/.test(q)) { r = meaning(q.replace(/[¿?¡!.]/g, ""), c); if (r) return r; }
    const chat = findPhraseEs(q);
    if (chat && /^(que tal|como estas|que onda|que pasa|que haces)$/.test(loose(q))) return yes({ t: "say", es: "Aquí, flotando. ¿Y tú?", en: "Just floating here. And you?" }, T("Answer me: estoy bien, estoy cansado, tengo hambre…"));
    return checkSpanish(q, c);
  }
  r = toSpanish(q, c); if (r) return r;
  if (!/\s/.test(q)) { r = meaning(q, c); if (r) return r; }
  if (n.split(" ").length <= 4) { r = meaning(q, c); if (r?.confident) return r; }
  return fallback(q, c, false);
}
function fallback(q: string, c: Ctx, wanted: boolean): Reply {
  const rel = related(q);
  return { confident: false, blocks: [
    T(wanted ? "I don't have that one, and I'd rather say so than invent it." : "That's beyond what I know by heart, and I won't make things up."),
    ...(rel.length ? [T("Nearby things I do know:"), opt(...rel.map((p): [string, string] => [cap(p.en[0]), `how do you say ${p.en[0]}`]))] : [opt(["What can you do?"], ["Practise a scene", "scenes"], ["Grammar"])]),
  ] };
}
/** Short facts to ground a language model, so it repeats checked Spanish instead of inventing it. */
export const grounding = (q: string, c: Ctx) => related(q, 4).map((p) => `${p.en[0]} = ${variant(p, c.dialect)}`).join("; ");
export const spoken = (b: Block[]) => b.filter((x): x is Extract<Block, { t: "say" }> => x.t === "say").map((x) => x.es).join(". ");
