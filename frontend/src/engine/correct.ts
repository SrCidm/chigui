import { conjugate, findVerb, participle, whichForm } from "./conjugate";
import { agree, WORDS } from "./lookup";
import { deaccent, loose } from "./text";

export interface Fix { before: string; after: string; why: string }

/** Words that only exist with the mark. Pairs like si/sí or como/cómo are left out: they need context. */
const MARKS: Record<string, string> = Object.fromEntries(
  `mañana español españoles ingles:inglés tambien:también adios:adiós cafe:café facil:fácil dificil:difícil telefono:teléfono autobus:autobús avion:avión despues:después asi:así aqui:aquí alli:allí jamas:jamás ademas:además quizas:quizás rapido:rápido musica:música medico:médico sabado:sábado miercoles:miércoles dias:días dia:día niño niña niños señor señora pequeño pequeña sueño baño cumpleaños arbol:árbol pais:país habitacion:habitación estacion:estación cancion:canción jamon:jamón limon:limón azucar:azúcar numero:número jovenes:jóvenes frances:francés aleman:alemán estas_: tia:tía tio:tío futbol:fútbol movil:móvil pelicula:película dificiles:difíciles perdon:perdón aun_: compañero montaña simpatico:simpático simpatica:simpática bolis_: ojala:ojalá chevere:chévere`
    .split(" ").filter((x) => !x.includes("_")).map((x) => { const [a, b] = x.includes(":") ? x.split(":") : [x.replace(/ñ/g, "n"), x]; return [a, b]; }),
);
const PRON: Record<string, number> = { yo: 0, "tú": 1, tu: 1, "él": 2, ella: 2, usted: 2, nosotros: 3, nosotras: 3, vosotros: 4, vosotras: 4, ellos: 5, ellas: 5, ustedes: 5 };
const L = "[\\p{L}]", b = (s: string) => new RegExp(`(?<!${L})(?:${s})(?!${L})`, "giu");

type Rule = [RegExp, string | ((...m: string[]) => string), string];
const RULES: Rule[] = [
  [b("(?:estoy|soy) caliente"), "tengo calor", "Estoy caliente means you're horny. For temperature, you have heat: tengo calor."],
  [b("(?:estoy|soy) (?:muy )?embarazad[oa]s?"), "me da vergüenza", "Embarazada means pregnant. If you really are pregnant, estoy embarazada is right and congratulations."],
  [b("(?:estoy|soy) (?:muy )?excitad([oa])"), (_, g) => `estoy emocionad${g}`, "Excitado is sexual. Excited about something is emocionado, or tengo muchas ganas."],
  [b("(?:estoy|soy) (?:muy )?(hambre|sed|sueño|sueno|frío|frio|miedo|prisa|calor)"), (_, x) => `tengo ${{ sueno: "sueño", frio: "frío" }[x.toLowerCase()] ?? x}`, "Hunger, thirst, cold, fear and hurry are things you have in Spanish: tener."],
  [b("(?:soy|estoy) (\\d+|[\\p{L}]+(?: y [\\p{L}]+)?) (?:años|anos)"), (_, n) => `tengo ${n} años`, "You have years, you aren't them. And mind the ñ in años."],
  [b("tengo (\\d+|[\\p{L}]+) anos"), (_, n) => `tengo ${n} años`, "Años, with ñ. Without it you just listed your anuses."],
  [b("yo (?:gusta|gusto|me gusto)"), "me gusta", "Gustar works backwards: the thing pleases me, so me gusta."],
  [b("(me|te|le|nos|os|les) (gusta|encanta|molesta|interesa) (los|las|mis|tus|sus|estos|estas|esos|esas)"), (_, p, v, d) => `${p} ${v}n ${d}`, "Several things please you, so the verb goes plural."],
  [b("(me|te|le|nos|os|les) (gustan|encantan) (el|la|mi|tu|este|esta|ese|esa)"), (_, p, v, d) => `${p} ${v.slice(0, -1)} ${d}`, "One thing pleases you, so the verb stays singular."],
  [b("(me|te|le|nos|os|les) (gusta|encanta) (mucho|muchísimo) (los|las|mis|tus|sus|estos|estas|esos|esas)"), (_, p, v, x, d) => `${p} ${v}n ${x} ${d}`, "Several things please you, so the verb goes plural."],
  [b("la gente (son|están|estan|tienen|quieren|hacen|dicen|van)"), (_, v) => `la gente ${{ son: "es", "están": "está", estan: "está", tienen: "tiene", quieren: "quiere", hacen: "hace", dicen: "dice", van: "va" }[v.toLowerCase()]}`, "La gente is singular in Spanish."],
  [b("soy (?:muy )?bien"), "estoy bien", "How you are takes estar."],
  [b("mucho gusta"), "gusta mucho", "Mucho goes after the verb."],
  [b("muy mucho"), "mucho", "Mucho already means very much. For extra drama: muchísimo."],
  [b("(?:más|mas) buen[oa](?! que el pan)"), "mejor", "Better is mejor. Más bueno is about looks or kindness."],
  [b("más mal[oa]|mas mal[oa]"), "peor", "Worse is peor."],
  [b("gracias para"), "gracias por", "Gracias always takes por."],
  [b("de el(?= (?!que|Salvador)[\\p{L}])"), "del", "De and el always merge: del. Not with él, meaning him."],
  [b("a el(?= [\\p{L}])"), "al", "A and el always merge: al."],
  [b("en (lunes|martes|miércoles|jueves|viernes|sábado|domingo)"), (_, d) => `el ${d}`, "Days take el, not en."],
  [b("(busco|buscar|buscas|busca|buscamos|buscan|buscando) (?:para|por) (un|una)"), (_, v, d) => `${v} ${d}`, "Buscar already includes the for."],
  [b("(espero|esperar|esperas|espera|esperamos|esperan|esperando) (?:para|por) (el|la|un|una) (autobús|tren|metro|taxi|avión|respuesta)"), (_, v, d, n) => `${v} ${d} ${n}`, "Esperar already includes the for."],
  [b("(voy|vas|va|vamos|vais|van) (comer|beber|dormir|trabajar|estudiar|salir|comprar|hacer|ver|bailar|jugar|viajar|cocinar|leer|escribir|hablar|ir)"), (_, v, i) => `${v} a ${i}`, "Going to do something is ir a plus infinitive."],
  [b("soy (en|aquí|aqui)"), (_, x) => `estoy ${x === "aqui" ? "aquí" : x}`, "Where you are takes estar."],
  // Capital letter only: "estoy de prácticas", "de guardia" or "de exámenes" are right
  [/(?<!\p{L})([Ee])stoy de (\p{Lu}\p{L}+)(?!\p{L})/gu, (_, e, x) => `${e === "E" ? "S" : "s"}oy de ${x}`, "Origin takes ser."],
  [b("estoy (?:un |una )?(profesora?|estudiante|médic[oa]|abogad[oa]|ingenier[oa]|camarer[oa]|programadora?|diseñadora?)"), (_, x) => `soy ${x}`, "Your job takes ser, and no un or una."],
  [b("soy (?:un|una) (profesora?|estudiante|médic[oa]|abogad[oa]|ingenier[oa]|camarer[oa]|programadora?|diseñadora?)(?= *[.,!]|$)"), (_, x) => `soy ${x}`, "Jobs go without un or una, unless you add a description: soy un profesor horrible."],
  [b("soy (cansad[oa]|enferm[oa]|perdid[oa]|ocupad[oa]|preocupad[oa]|enfadad[oa]|content[oa]|borrach[oa]|triste|nervios[oa])"), (_, x) => `estoy ${x}`, "How you feel right now takes estar."],
  [b("puedo tener (un|una|el|la)"), (_, d) => `¿me pones ${d}`, "Understood, but it's English word for word. At a bar: ¿me pones…? in Spain, ¿me da…? in Latin America."],
];
/** Verb forms that are far more often another word: "tú como siempre", "yo nada sé", "él para mí". */
const NOT_ONLY_VERBS = new Set("como para sobre entre nada bajo fuera cuenta casa cerca".split(" "));
const QW: Record<string, string> = { como: "cómo", que: "qué", donde: "dónde", cuando: "cuándo", cuanto: "cuánto", cuantos: "cuántos", cuantas: "cuántas", quien: "quién", cual: "cuál" };
const nouns = new Map(WORDS.filter((w) => w.noun && !w.es.includes(" ")).map((w) => [w.es, w]));
const adjs = new Set(WORDS.filter((w) => /^[se]$/.test(w.kind) && w.es.endsWith("o")).map((w) => w.es));

const NOUN_ADJ = new RegExp(`(?<!\\p{L})(${[...nouns.keys()].sort((x, y) => y.length - x.length).join("|")}) (muy )?(\\p{L}+)(?!\\p{L})`, "giu");

/** Applies every rule it knows. No finding means "nothing I can detect", never "perfect". */
export function correct(input: string): { fixed: string; fixes: Fix[] } {
  let s = input.trim().replace(/[’‘]/g, "'").replace(/\s+/g, " ");
  const fixes: Fix[] = [];
  const add = (before: string, after: string, why: string) => { if (before.toLowerCase() !== after.toLowerCase() && !fixes.some((f) => f.before === before && f.after === after)) fixes.push({ before, after, why }); };
  const swap = (re: RegExp, f: (...m: string[]) => string | null, why: string | ((...m: string[]) => string)) => {
    s = s.replace(re, (...a) => { const m = a.filter((x) => typeof x === "string" || x === undefined) as string[]; const r = f(...m); if (r === null || r === m[0]) return m[0]; const out = /^\p{Lu}/u.test(m[0]) ? r[0].toUpperCase() + r.slice(1) : r; add(m[0], out, typeof why === "string" ? why : why(...m)); return out; });
  };

  // 1. Missing marks
  swap(/[\p{L}]+/gu, (w) => MARKS[w.toLowerCase()] ?? null, "Spelling: the mark is part of the letter.");
  // 2. Fixed patterns
  for (const [re, to, why] of RULES) swap(re, typeof to === "string" ? () => to : (...m) => to(...m), why);
  // 3. Question words: only at the start of a clear question
  if (/\?/.test(s)) swap(/^([¿]?\s*)(como|que|donde|cuando|cuanto|cuantos|cuantas|quien|cual)(?!\p{L})/iu, (_, p, w) => p + QW[w.toLowerCase()], "Question words carry an accent.");
  if (/\?/.test(s)) swap(/(?<=(?:cómo|dónde|quién|qué tal) )(estas|esta|estan)(?!\p{L})/iu, (w) => ({ estas: "estás", esta: "está", estan: "están" }[w.toLowerCase()]!), "Estás and está, from estar, need the accent. Without it they mean these and this.");
  swap(/^(¿?)(donde esta|donde estan|como estas|como esta|cuanto cuesta|cuanto es|cuanto vale|quien es|que hora es|como te llamas|de donde eres)(?!\p{L})/iu, (_, p, w) => p + ({ "donde esta": "dónde está", "donde estan": "dónde están", "como estas": "cómo estás", "como esta": "cómo está", "cuanto cuesta": "cuánto cuesta", "cuanto es": "cuánto es", "cuanto vale": "cuánto vale", "quien es": "quién es", "que hora es": "qué hora es", "como te llamas": "cómo te llamas", "de donde eres": "de dónde eres" } as Record<string, string>)[w.toLowerCase()], "Question words carry an accent.");
  // 4. Subject and verb
  // (skips "ella y yo vamos", where the subject is plural)
  swap(/(?<!\p{L})(?<!(?:^|\s)(?:y|e|o|ni|yo que) )(yo|tú|él|ella|nosotros|nosotras|vosotros|ellos|ellas|usted|ustedes) (no )?(\p{L}+)(?!\p{L})/giu, (all, p, no, w) => {
    if (NOT_ONLY_VERBS.has(w.toLowerCase())) return null;
    const person = PRON[p.toLowerCase()], inf = findVerb(w);
    if (inf && !inf.reflexive && loose(inf.inf) === loose(w)) return `${p} ${no ?? ""}${conjugate(inf, /(?<!\p{L})(ayer|anoche|la semana pasada)(?!\p{L})/iu.test(input) ? "preterite" : "present")[person]}`;
    const hits = whichForm(w).filter((h) => h.form === w.toLowerCase());
    if (!hits.length || hits.some((h) => h.person === person)) return null;
    const h = hits.find((x) => x.tense === "present") ?? hits[0];
    return `${p} ${no ?? ""}${conjugate(h.verb, h.tense)[person]}`;
  }, (_, p) => `The verb has to match ${p.toLowerCase()}. Once it does, you can usually drop ${p.toLowerCase()}.`);
  // 5. he/has/ha + infinitive
  swap(/(?<!\p{L})(he|has|ha|hemos|habéis|han) (\p{L}+[aei]r)(?!\p{L})/giu, (_, h, i) => { const v = findVerb(i); return v ? `${h} ${participle(v)}` : null; }, "After haber comes the participle: he comido.");
  // 6. Wish + que + indicative
  swap(/(?<!\p{L})(quiero|quiere|espero|necesito|prefiero) que (tú |él |ella |ellos )?(no )?(\p{L}+)(?!\p{L})/giu, (all, v, p, no, w) => {
    const hits = whichForm(w).filter((h) => h.form === w.toLowerCase());
    if (!hits.length || hits.some((h) => h.tense === "subjunctive") || !hits.some((h) => h.tense === "present")) return null;
    const h = hits.find((x) => x.tense === "present")!;
    return `${v} que ${p ?? ""}${no ?? ""}${conjugate(h.verb, "subjunctive")[h.person]}`;
  }, "A wish about someone else calls for the subjunctive after que.");
  // 7. Article and noun
  const ART: Record<string, [string, string]> = { el: ["el", "la"], la: ["el", "la"], un: ["un", "una"], una: ["un", "una"] };
  swap(/(?<!\p{L})(el|la|un|una) (\p{L}+)(?!\p{L})/giu, (_, a, n) => {
    const w = nouns.get(n.toLowerCase());
    if (!w || n.toLowerCase() === "policía" || whichForm(n).some((h) => h.form === n.toLowerCase()) && !["comida", "cena", "ducha"].includes(n.toLowerCase()) || WORDS.filter((x) => x.noun && x.es === w.es).some((x) => x.fem !== w.fem)) return null;
    return `${ART[a.toLowerCase()][w.fem && !w.el ? 1 : 0]} ${n}`;
  }, (_, _a, n) => { const w = nouns.get(n.toLowerCase())!; return w.el ? "Agua is feminine but takes el, so the two a sounds don't crash." : `${n} is ${w.fem ? "feminine" : "masculine"}${/ma$/.test(n) && !w.fem ? ", like most Greek -ma words" : ""}. Learn it as ${w.fem ? "la" : "el"} ${n}.`; });
  // 8. Noun and adjective
  swap(NOUN_ADJ, (_, n, m, a) => {
    const w = nouns.get(n.toLowerCase()), base = a.toLowerCase().replace(/a$/, "o");
    if (!w || !adjs.has(base) || whichForm(n).length) return null;
    return `${n} ${m ?? ""}${agree(base, w.fem, false)}`;
  }, "Adjectives copy the gender of the noun.");
  if (/^(dónde|cómo estás|cómo te|cuánto|quién es|qué hora|de dónde|qué tal)(?!\p{L})/iu.test(s) || (/\?$/.test(s) && !/[¿]/.test(s) && !/[.,;]/.test(s))) s = "¿" + s.replace(/[?.]+$/, "") + "?";
  return { fixed: s, fixes };
}

const ES_HINT = new Set("el la los las un una unos unas de del al y o que en es son soy eres estoy estas esta estan tengo tienes tiene me te se nos mi tu su con sin para por pero muy mucho mas si como donde cuando cuanto quien hola gracias quiero quieres quiere yo ella ellos nosotros usted hay ser estar voy vas va ayer hoy manana bien mal algo nada porque tambien este esto eso gusta gustan vale tio puedo puedes".split(" "));
const EN_HINT = new Set("the a an i you he she it we they is are am was were do does did to of in on at and or my your his her how what where when why who say mean means can could would will have has want need like please not dont for with this that there me be go going know hi hello hey thanks explain teach tell about between difference use give show help".split(" "));
export function looksSpanish(s: string): boolean {
  if (/[ñ¿¡áéíóú]/i.test(s) && !/\b(the|what|how|mean|say)\b/i.test(s)) return true;
  const w = loose(s).split(" ").filter(Boolean);
  let es = 0, en = 0;
  for (const x of w) { if (ES_HINT.has(x) || whichForm(x).length && !EN_HINT.has(x)) es++; if (EN_HINT.has(x)) en++; }
  return es > en && es / w.length >= 0.3;
}
export const sameIgnoringMarks = (a: string, c: string) => deaccent(loose(a)) === deaccent(loose(c));
