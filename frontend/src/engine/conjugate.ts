import { loose } from "./text";

/** infinitive | english | english past (if irregular) | english participle (if different) | features
 * Features: stem change (ie, ue, i, uue) · yo:form · pret:stem · fut:stem · pp:form · ger:form · imp:form */
const SRC = `
ser|be|was|been|
estar|be|was|been|
tener|have|had||ie yo:tengo pret:tuv fut:tendr imp:ten
haber|have (helper)|had||
hacer|do/make|did/made|done/made|yo:hago pret:hic fut:har pp:hecho imp:haz
ir|go|went|gone|
venir|come|came|come|ie yo:vengo pret:vin fut:vendr imp:ven
decir|say/tell|said/told||i yo:digo pret:dij fut:dir pp:dicho imp:di
poder|can/be able to|could|been able to|ue pret:pud fut:podr ger:pudiendo
querer|want/love|||ie pret:quis fut:querr
saber|know (facts)|knew|known|yo:sé pret:sup fut:sabr
conocer|know (people)/meet|met|met|
poner|put|put||yo:pongo pret:pus fut:pondr pp:puesto imp:pon
salir|go out/leave|went out/left|gone out/left|yo:salgo fut:saldr imp:sal
traer|bring|brought||yo:traigo pret:traj
ver|see/watch|saw|seen|
dar|give|gave|given|
oír|hear|heard||
hablar|speak/talk|spoke|spoken|
comer|eat|ate|eaten|
beber|drink|drank|drunk|
vivir|live|||
trabajar|work|||
estudiar|study|studied||
aprender|learn|||
entender|understand|understood||ie
comprender|understand|understood||
leer|read|read||
escribir|write|wrote|written|pp:escrito
escuchar|listen to|listened to||
mirar|look at|looked at||
buscar|look for|looked for||
encontrar|find|found||ue
esperar|wait for/hope|waited for||
llegar|arrive|||
llevar|wear/carry|wore|worn|
tomar|take/drink|took|taken|
comprar|buy|bought||
vender|sell|sold||
pagar|pay|paid||
costar|cost|cost||ue
pedir|ask for/order|asked for/ordered||i
preguntar|ask|||
responder|answer|||
ayudar|help|||
necesitar|need|||
usar|use|||
cocinar|cook|||
dormir|sleep|slept||ue
despertar|wake up|woke up|woken up|ie
abrir|open|||pp:abierto
cerrar|close|||ie
empezar|start/begin|started/began||ie
terminar|finish|||
jugar|play|||uue
tocar|touch/play (an instrument)|||
cantar|sing|sang|sung|
bailar|dance|||
viajar|travel|||
caminar|walk|||
correr|run|ran|run|
nadar|swim|swam|swum|
conducir|drive|drove|driven|pret:conduj
volver|come back/return|came back|come back|ue pp:vuelto
quedar|stay/meet up|||
dejar|leave/let|left||
perder|lose/miss (a train)|lost||ie
ganar|win/earn|won||
pensar|think|thought||ie
creer|believe|||
recordar|remember|||ue
olvidar|forget|forgot|forgotten|
sentir|feel|felt||ie
morir|die|||ue pp:muerto
contar|tell/count|told||ue
probar|try/taste|tried||ue
cambiar|change|||
limpiar|clean|||
romper|break|broke|broken|pp:roto
construir|build|built||
elegir|choose|chose|chosen|i
servir|serve|||i
seguir|follow/keep going|||i
reservar|book/reserve|||
visitar|visit|||
invitar|invite/treat|||
descansar|rest|||
llamar|call|||
gustar|like (to please)|||
levantarse|get up|got up|got up|
acostarse|go to bed|went to bed|gone to bed|ue
ducharse|shower|||
llamarse|be called|was called|been called|
quedarse|stay|||
sentarse|sit down|sat down||ie
divertirse|have fun|had fun||ie
irse|leave|left||
`;

export interface Verb { inf: string; base: string; reflexive: boolean; en: string[]; past: string[]; part: string[]; f: Record<string, string> }
export const VERBS: Verb[] = SRC.trim().split("\n").map((l) => {
  const [inf, en, past, part, feat] = l.split("|");
  const f: Record<string, string> = {};
  feat.split(" ").filter(Boolean).forEach((x) => { const [k, v] = x.split(":"); v ? (f[k] = v) : (f.stem = k); });
  const reflexive = inf.endsWith("se");
  const ens = en.split("/"), split = (s: string) => (s ? s.split("/") : []);
  return { inf, base: reflexive ? inf.slice(0, -2) : inf, reflexive, en: ens, past: split(past), part: split(part), f };
});
const byInf = new Map(VERBS.map((v) => [loose(v.inf), v]));
export const findVerb = (inf: string) => byInf.get(loose(inf)) ?? byInf.get(loose(inf).replace(/se$/, "")) ?? byInf.get(loose(inf) + "se");

export type Tense = "present" | "preterite" | "imperfect" | "future" | "conditional" | "subjunctive" | "perfect";
export const TENSES: Record<Tense, string> = {
  present: "Present", preterite: "Preterite (finished past)", imperfect: "Imperfect (used to)", future: "Future",
  conditional: "Conditional (would)", subjunctive: "Present subjunctive", perfect: "Present perfect (have done)",
};
export const PERSONS = ["yo", "tú", "él, ella, usted", "nosotros", "vosotros", "ellos, ustedes"];
const REFL = ["me", "te", "se", "nos", "os", "se"];

const FIXED: Record<string, Partial<Record<Tense, string>>> = {
  ser: { present: "soy eres es somos sois son", preterite: "fui fuiste fue fuimos fuisteis fueron", imperfect: "era eras era éramos erais eran", subjunctive: "sea seas sea seamos seáis sean" },
  ir: { present: "voy vas va vamos vais van", preterite: "fui fuiste fue fuimos fuisteis fueron", imperfect: "iba ibas iba íbamos ibais iban", subjunctive: "vaya vayas vaya vayamos vayáis vayan" },
  estar: { present: "estoy estás está estamos estáis están", preterite: "estuve estuviste estuvo estuvimos estuvisteis estuvieron", subjunctive: "esté estés esté estemos estéis estén" },
  haber: { present: "he has ha hemos habéis han", preterite: "hube hubiste hubo hubimos hubisteis hubieron", future: "habré habrás habrá habremos habréis habrán", conditional: "habría habrías habría habríamos habríais habrían", subjunctive: "haya hayas haya hayamos hayáis hayan" },
  dar: { present: "doy das da damos dais dan", preterite: "di diste dio dimos disteis dieron", subjunctive: "dé des dé demos deis den" },
  ver: { present: "veo ves ve vemos veis ven", preterite: "vi viste vio vimos visteis vieron", imperfect: "veía veías veía veíamos veíais veían", subjunctive: "vea veas vea veamos veáis vean" },
  "oír": { present: "oigo oyes oye oímos oís oyen", subjunctive: "oiga oigas oiga oigamos oigáis oigan" },
  saber: { subjunctive: "sepa sepas sepa sepamos sepáis sepan" },
};
const PP: Record<string, string> = { ser: "sido", ir: "ido", ver: "visto", "oír": "oído", leer: "leído", creer: "creído", traer: "traído" };
const GER: Record<string, string> = { ir: "yendo", "oír": "oyendo", leer: "leyendo", creer: "creyendo", traer: "trayendo", construir: "construyendo", ver: "viendo" };
const IMP: Record<string, string> = { ser: "sé", ir: "ve" };

const lastVowel = (stem: string, from: string, to: string) => {
  const i = stem.lastIndexOf(from);
  return i < 0 ? stem : stem.slice(0, i) + to + stem.slice(i + 1);
};
function boot(v: Verb, stem: string) {
  switch (v.f.stem) {
    case "ie": return lastVowel(stem, "e", "ie");
    case "ue": return lastVowel(stem, "o", "ue");
    case "uue": return lastVowel(stem, "u", "ue");
    case "i": return lastVowel(stem, "e", "i");
    default: return stem;
  }
}
/** The -ir verbs with a stem change also close the vowel in a few forms (durmió, sintamos). */
const closed = (v: Verb, stem: string) =>
  !v.base.endsWith("ir") || !v.f.stem ? stem : v.f.stem === "ue" ? lastVowel(stem, "o", "u") : lastVowel(stem, "e", "i");

function yo(v: Verb): string {
  if (v.f.yo) return v.f.yo;
  const st = v.base.slice(0, -2);
  if (/[aeo]cer$/.test(v.base) && v.base !== "hacer") return st.slice(0, -1) + "zco";
  if (/ducir$/.test(v.base)) return st.slice(0, -1) + "zco";
  let b = boot(v, st);
  if (/guir$/.test(v.base)) b = b.slice(0, -1);
  else if (/g[ei]r$/.test(v.base)) b = b.slice(0, -1) + "j";
  else if (/[^g]uir$/.test(v.base)) b += "y";
  return b + "o";
}
const soft = (stem: string, inf: string) => // before e, in -ar verbs
  /car$/.test(inf) ? stem.slice(0, -1) + "qu" : /gar$/.test(inf) ? stem + "u" : /zar$/.test(inf) ? stem.slice(0, -1) + "c" : stem;

function simple(v: Verb, t: Exclude<Tense, "perfect">): string[] {
  const { base: inf } = v, fx = FIXED[inf]?.[t];
  if (fx) return fx.split(" ");
  const st = inf.slice(0, -2), ar = inf.endsWith("ar"), er = inf.endsWith("er");
  const add = (s: string, ends: string) => ends.split(" ").map((e) => s + e);
  if (t === "present") {
    const b = /[^g]uir$/.test(inf) ? st + "y" : boot(v, st);
    const e = ar ? ["as", "a", "amos", "áis", "an"] : er ? ["es", "e", "emos", "éis", "en"] : ["es", "e", "imos", "ís", "en"];
    return [yo(v), b + e[0], b + e[1], st + e[2], st + e[3], b + e[4]];
  }
  if (t === "imperfect") return add(st, ar ? "aba abas aba ábamos abais aban" : "ía ías ía íamos íais ían");
  if (t === "future" || t === "conditional") {
    const s = v.f.fut ?? inf.replace("í", "i");
    return add(s, t === "future" ? "é ás á emos éis án" : "ía ías ía íamos íais ían");
  }
  if (t === "preterite") {
    if (v.f.pret) {
      const s = v.f.pret, f = add(s, `e iste o imos isteis ${s.endsWith("j") ? "eron" : "ieron"}`);
      if (inf === "hacer") f[2] = "hizo";
      return f;
    }
    if (ar) { const f = add(st, "é aste ó amos asteis aron"); f[0] = soft(st, inf) + "é"; return f; }
    if (/[aeo]er$|oír$/.test(inf)) return add(st, "í íste yó ímos ísteis yeron");
    if (/[^g]uir$/.test(inf)) return add(st, "í iste yó imos isteis yeron");
    const c = closed(v, st);
    return [st + "í", st + "iste", c + "ió", st + "imos", st + "isteis", c + "ieron"];
  }
  // subjunctive
  if (ar) { const b = soft(boot(v, st), inf), n = soft(st, inf); return [b + "e", b + "es", b + "e", n + "emos", n + "éis", b + "en"]; }
  const b = yo(v).slice(0, -1);
  let n = b;
  if (!v.f.yo && v.f.stem) n = inf.endsWith("ir") ? (v.f.stem === "i" ? b : closed(v, st)) : st;
  return [b + "a", b + "as", b + "a", n + "amos", n + "áis", b + "an"];
}
export const participle = (v: Verb) => v.f.pp ?? PP[v.base] ?? v.base.slice(0, -2) + (v.base.endsWith("ar") ? "ado" : "ido");
export function gerund(v: Verb) {
  const st = v.base.slice(0, -2);
  return v.f.ger ?? GER[v.base] ?? (v.base.endsWith("ar") ? st + "ando" : closed(v, st) + "iendo");
}
export const imperative = (v: Verb) => v.f.imp ?? IMP[v.base] ?? simple(v, "present")[2];

export function conjugate(v: Verb, t: Tense): string[] {
  const forms = t === "perfect" ? FIXED.haber.present!.split(" ").map((h) => `${h} ${participle(v)}`) : simple(v, t);
  return v.reflexive ? forms.map((f, i) => `${REFL[i]} ${f}`) : forms;
}

export interface Hit { verb: Verb; tense: Tense; person: number; form: string }
let index: Map<string, Hit[]> | null = null;
/** Finds what a form is: "tengo" gives tener, present, yo. */
export function whichForm(form: string): Hit[] {
  if (!index) {
    index = new Map();
    for (const v of VERBS) if (!v.reflexive || !byInf.has(loose(v.base)))
      for (const t of ["present", "preterite", "imperfect", "future", "conditional", "subjunctive"] as const)
        simple(v, t).forEach((f, person) => {
          const k = loose(f), h = { verb: v, tense: t, person, form: f };
          index!.has(k) ? index!.get(k)!.push(h) : index!.set(k, [h]);
        });
  }
  const all = index.get(loose(form)) ?? [];
  const exact = all.filter((h) => h.form === form.toLowerCase());
  return exact.length ? exact : all;
}
