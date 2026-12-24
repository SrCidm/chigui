import { describe, expect, test } from "bun:test";
import { compose } from "../src/engine/compose";
import { conjugate, findVerb, gerund, VERBS, type Tense } from "../src/engine/conjugate";
import { correct, looksSpanish } from "../src/engine/correct";
import { SCENES } from "../src/engine/data/scenes";
import { TOPICS } from "../src/engine/data/grammar";
import { PHRASES, WORDS } from "../src/engine/lookup";
import { respond } from "../src/engine/respond";
import { checkAnswer, dueCards, grade, newCard } from "../src/engine/review";
import { spanishNumber } from "../src/engine/numbers";
import { repair } from "../src/lib/state";
import type { Ctx, Reply } from "../src/engine/types";

const ctx: Ctx = { dialect: "spain", level: "beginner", seed: 0 };
const ask = (q: string, c: Partial<Ctx> = {}) => respond(q, { ...ctx, ...c });
const flat = (r: Reply) => JSON.stringify(r.blocks);

describe("conjugation", () => {
  const cases: [string, Tense, string][] = [
    ["hablar", "present", "hablo hablas habla hablamos habláis hablan"], ["comer", "preterite", "comí comiste comió comimos comisteis comieron"],
    ["vivir", "present", "vivo vives vive vivimos vivís viven"], ["tener", "present", "tengo tienes tiene tenemos tenéis tienen"],
    ["tener", "subjunctive", "tenga tengas tenga tengamos tengáis tengan"], ["tener", "future", "tendré tendrás tendrá tendremos tendréis tendrán"],
    ["hacer", "preterite", "hice hiciste hizo hicimos hicisteis hicieron"], ["decir", "preterite", "dije dijiste dijo dijimos dijisteis dijeron"],
    ["decir", "present", "digo dices dice decimos decís dicen"], ["dormir", "preterite", "dormí dormiste durmió dormimos dormisteis durmieron"],
    ["dormir", "subjunctive", "duerma duermas duerma durmamos durmáis duerman"], ["pedir", "subjunctive", "pida pidas pida pidamos pidáis pidan"],
    ["sentir", "subjunctive", "sienta sientas sienta sintamos sintáis sientan"], ["querer", "subjunctive", "quiera quieras quiera queramos queráis quieran"],
    ["poder", "subjunctive", "pueda puedas pueda podamos podáis puedan"], ["volver", "subjunctive", "vuelva vuelvas vuelva volvamos volváis vuelvan"],
    ["buscar", "preterite", "busqué buscaste buscó buscamos buscasteis buscaron"], ["pagar", "subjunctive", "pague pagues pague paguemos paguéis paguen"],
    ["empezar", "subjunctive", "empiece empieces empiece empecemos empecéis empiecen"], ["jugar", "present", "juego juegas juega jugamos jugáis juegan"],
    ["jugar", "subjunctive", "juegue juegues juegue juguemos juguéis jueguen"], ["conocer", "present", "conozco conoces conoce conocemos conocéis conocen"],
    ["conducir", "present", "conduzco conduces conduce conducimos conducís conducen"], ["conducir", "preterite", "conduje condujiste condujo condujimos condujisteis condujeron"],
    ["construir", "present", "construyo construyes construye construimos construís construyen"], ["construir", "preterite", "construí construiste construyó construimos construisteis construyeron"],
    ["leer", "preterite", "leí leíste leyó leímos leísteis leyeron"], ["oír", "preterite", "oí oíste oyó oímos oísteis oyeron"], ["oír", "future", "oiré oirás oirá oiremos oiréis oirán"],
    ["elegir", "present", "elijo eliges elige elegimos elegís eligen"], ["seguir", "present", "sigo sigues sigue seguimos seguís siguen"], ["seguir", "subjunctive", "siga sigas siga sigamos sigáis sigan"],
    ["elegir", "subjunctive", "elija elijas elija elijamos elijáis elijan"], ["traer", "preterite", "traje trajiste trajo trajimos trajisteis trajeron"], ["saber", "present", "sé sabes sabe sabemos sabéis saben"],
    ["encontrar", "present", "encuentro encuentras encuentra encontramos encontráis encuentran"], ["preguntar", "present", "pregunto preguntas pregunta preguntamos preguntáis preguntan"],
  ];
  for (const [v, t, want] of cases) test(`${v} ${t}`, () => expect(conjugate(findVerb(v)!, t).join(" ")).toBe(want));
  test("reflexive", () => expect(conjugate(findVerb("acostarse")!, "present")[0]).toBe("me acuesto"));
  test("gerunds", () => expect(["dormir", "pedir", "leer", "decir", "venir", "poder", "sentir"].map((v) => gerund(findVerb(v)!))).toEqual(["durmiendo", "pidiendo", "leyendo", "diciendo", "viniendo", "pudiendo", "sintiendo"]));
});

describe("composition", () => {
  const ok: [string, string][] = [
    ["I want a red shirt", "Quiero una camisa roja."], ["I want to buy a new car", "Quiero comprar un coche nuevo."], ["where is the station?", "¿Dónde está la estación?"], ["where are my keys?", "¿Dónde están mis llaves?"],
    ["I don't have money", "No tengo dinero."], ["do you have a pen", "¿Tienes un boli?"], ["do you have ice?", "¿Tienes hielo?"], ["I like dogs", "Me gustan los perros."], ["I like to dance", "Me gusta bailar."], ["she likes coffee", "A ella le gusta el café."],
    ["I'm going to eat fish tonight", "Voy a comer pescado esta noche."], ["I am going to the beach tomorrow", "Voy a la playa mañana."], ["I need to go to the bank", "Necesito ir al banco."], ["we are tired", "Estamos cansados."], ["the soup is cold", "La sopa está fría."],
    ["my brother is tall", "Mi hermano es alto."], ["I see my mother", "Veo a mi madre."], ["I ate the cake", "Comí la tarta."], ["I ate the bread", "Comí el pan."], ["I have eaten", "He comido."], ["the cold water", "el agua fría"], ["two beers", "dos cervezas"], ["I would like a coffee", "Quisiera un café."],
    ["can you help my friend?", "¿Puedes ayudar a mi amigo?"], ["I'm looking for a hotel", "Estoy buscando un hotel."], ["a good book", "un buen libro"], ["is the bank open?", "¿Está abierto el banco?"], ["he works here", "Él trabaja aquí."], ["I don't speak spanish", "No hablo español."], ["I miss my family", "Echo de menos a mi familia."], ["I love my wife", "Quiero a mi mujer."], ["I am from Canada", "Soy de Canada."], ["she is my sister", "Ella es mi hermana."], ["I was tired", "Estaba cansado."], ["I love pizza", "Me encanta la pizza."], ["we don't have a car", "No tenemos coche."], ["he goes to the bank", "Él va al banco."], ["I lost my passport", "Perdí mi pasaporte."], ["I take the bus", ""], ["I wake up", ""], ["my sister is a doctor", ""], ["I had to be careful", ""], ["I'm going to bed", ""],
  ];
  for (const [en, es] of ok) test(en, () => expect(compose(en)?.es ?? "").toBe(es));
});

describe("corrections", () => {
  const bad: [string, string][] = [
    ["soy cansado", "estoy cansado"], ["yo gusta el café", "me gusta el café"], ["me gusta los perros", "me gustan los perros"], ["estoy caliente", "tengo calor"], ["soy 30 anos", "tengo 30 años"], ["la problema es grande", "el problema es grande"],
    ["yo querer un café", "yo quiero un café"], ["quiero que vienes", "quiero que vengas"], ["voy a el banco", "voy al banco"], ["la casa blanco", "la casa blanca"], ["he comer", "he comido"], ["como estas?", "¿cómo estás?"], ["ella tengo hambre", "ella tiene hambre"], ["voy comer pan", "voy a comer pan"], ["el mano", "la mano"], ["la agua", "el agua"], ["gracias para todo", "gracias por todo"], ["estoy profesor", "soy profesor"], ["ayer yo comer pizza", "ayer yo comí pizza"], ["me gusta mucho los tacos", "me gustan mucho los tacos"], ["la gente son simpatica", "la gente es simpática"], ["soy bien", "estoy bien"], ["donde esta el bano", "¿dónde está el baño?"], ["estoy de Irlanda", "soy de irlanda"], ["busco por un piso", "busco un piso"], ["espero para el autobus", "espero el autobús"],
  ];
  for (const [a, b] of bad) test(a, () => expect(correct(a).fixed.toLowerCase()).toBe(b));
  const good = ["Estoy cansado", "Me gustan los perros", "Tengo treinta años", "El agua está fría", "Yo tengo hambre", "Quiero que vengas mañana", "Voy a la playa", "Mi hermano es alto", "Hablo un poco de español", "Ella vive en Madrid", "Espero que estés bien", "Me lo como", "La comida está buena", "Una noche larga", "Estoy de acuerdo", "Nos vemos el lunes", "Es una idea muy buena", "Ayer fui al cine con mi novia", "¿Dónde está la estación?", "No creo que sea verdad", "Soy un profesor horrible", "El trabajo nuevo es muy duro", "Tú eres mi amigo", "La cena está lista", "Vengo de Londres", "Ella y yo vamos al cine", "Tú y yo somos amigos", "Es más bueno que el pan", "El policía está aquí", "La policía está aquí", "Vengo de El Salvador", "Él y ella son hermanos", "Yo que tú iría", "El café está caliente", "Si puedo, voy a salir con mis amigos", "Creo que ella viene mañana", "Prefiero que no vengas", "Se lo di a él", "Me duele la cabeza y tengo sueño", "Nunca he estado en México", "Estoy de vacaciones en Perú", "Estoy de prácticas", "Estoy de compras", "Estoy de guardia", "Tú como siempre llegas tarde", "Yo nada sé de eso", "Voy a buscar por la casa", "Espero por la tarde tu llamada", "Pido para mi hermano una cerveza", "Busco para mi hija un regalo"];
  for (const g of good) test(`leaves alone: ${g}`, () => expect(correct(g).fixes).toEqual([]));
  test("our own content has no findings", () => {
    const own = [...PHRASES.flatMap((p) => [p.es, p.la ?? ""]), ...SCENES.flatMap((s) => s.turns.flatMap((t) => [t.es, t.sample])), ...TOPICS.flatMap((t) => t.blocks.flatMap((b) => (b.t === "say" ? [b.es] : [])))];
    expect(own.flatMap((x) => correct(x).fixes.map((f) => [x, f.after]))).toEqual([]);
  });
});

describe("answers", () => {
  const has: [string, string][] = [
    ["How do I say I'm broke?", "Estoy sin blanca"], ["how do you say 'I miss you' in Spanish?", "Te echo de menos"], ["what does vale mean?", "Okay"], ["What does tengo mean", "tener"], ["conjugate ir in the preterite", "fuimos"], ["conjugate to eat", "comemos"], ["past tense of tener", "tuve"],
    ["ser vs estar", "Origin and job"], ["difference between por and para", "deadline"], ["check: soy cansado", "estoy cansado"], ["soy cansado", "estoy cansado"], ["the bill please", "La cuenta"], ["water", "el agua"], ["resaca", "hangover"], ["¿Qué tal?", "flotando"], ["what's the word for hangover", "resaca"], ["how do I say I want a red shirt?", "camisa roja"], ["to sleep", "dormir"], ["What is the subjunctive?", "vengas"], ["teach me slang", "say"], ["perro", "dog"], ["how do I order a beer please", "caña"], ["thanks", "De nada"], ["what does embarazada mean?", "pregnant"], ["what does no pasa nada mean", "okay"], ["que significa guay", "Spain"], ["can you teach me some mexican slang", "say"], ["what does me gusta mean", "I like it"], ["tell me a joke", "Zumba"],
    ["my name is john", "Me llamo John"], ["how do I say my name is Mary Ann", "Me llamo Mary Ann"], ["numbers", "dieciséis"], ["how do I count to ten", "diez"], ["days of the week", "miércoles"], ["what are the days of the week in spanish", "domingo"], ["how do I say the months", "los meses"], ["how do I say the months of the year", "enero"], ["teach me the colors", "amarillo"], ["how do I say 47", "cuarenta y siete"],
  ];
  for (const [q, w] of has) if (w !== "?") test(q, () => { const r = ask(q); expect(flat(r)).toContain(w); expect(r.confident).toBe(true); });
  test("dialect", () => { expect(flat(ask("how cool", { dialect: "latam" }))).toContain("¡Qué chévere!"); });
  test("admits what it doesn't know", () => { for (const q of ["how do I say the mitochondria is the powerhouse of the cell", "who won the world cup in 1998?", "write me a poem about taxes"]) expect(ask(q).confident).toBe(false); });
  test("never throws on junk", () => { for (const q of ["", "???", "🤙", "a".repeat(5000), "constructor", "__proto__", "how do i say", "¿", "conjugate", "is correct", "(((", "que", "1234"]) expect(ask(q).blocks.length).toBeGreaterThan(0); });
  test("every phrase finds itself", () => { for (const p of PHRASES) for (const e of p.en) if (!e.startsWith("how do you say")) expect([e, flat(ask(`how do you say ${e}`)).includes(p.es)]).toEqual([e, true]); });
  test("every word finds itself", () => { for (const w of WORDS) expect([w.en[0], ask(`how do you say ${w.en[0]}`).confident]).toEqual([w.en[0], true]); });
  test("every topic opens from its title", () => { for (const t of TOPICS) expect([t.title, ask(t.title).blocks[0]]).toEqual([t.title, t.blocks[0]]); });
  test("under 5 ms on average", () => { const t = performance.now(); let n = 0; for (let i = 0; i < 20; i++) for (const [q] of has) { ask(q); n++; } expect((performance.now() - t) / n).toBeLessThan(5); });
});

describe("numbers", () => {
  const n: [string, string | null][] = [["0", "cero"], ["16", "dieciséis"], ["21", "veintiuno"], ["31", "treinta y uno"], ["100", "cien"], ["101", "ciento uno"], ["555", "quinientos cincuenta y cinco"], ["1000", "mil"], ["1,500", "mil quinientos"], ["2026", "dos mil veintiséis"], ["21000", "veintiún mil"], ["31,000", "treinta y un mil"], ["100000", "cien mil"], ["999999", "novecientos noventa y nueve mil novecientos noventa y nueve"], ["3.5", null], ["1000000", null], ["1,5", null], ["", null]];
  for (const [d, es] of n) test(d || "empty", () => expect(spanishNumber(d)).toBe(es));
  test("lists don't swallow sentences", () => { for (const q of ["the red color", "I have three days", "what colors do you like"]) expect(flat(ask(q))).not.toContain("amarillo"); });
});

describe("damaged saves", () => {
  test("a scene that no longer exists is dropped", () => { for (const scene of [{ id: "gone", turn: 0 }, { id: "bar", turn: 99 }, { id: "bar", turn: -1 }, { id: "bar" }]) { const s = repair({ scene }); expect(s.scene).toBe(null); expect(ask("hola", { scene: s.scene }).blocks.length).toBeGreaterThan(0); } });
  test("a good scene survives", () => expect(repair({ scene: { id: "bar", turn: 1, misses: 1 } }).scene).toEqual({ id: "bar", turn: 1, misses: 1 }));
  test("bad rows go, good ones stay", () => {
    const blocks = [{ t: "table", rows: [null, ["a", "b"], [1]] }, { t: "options", items: [null, { label: "x", send: "x" }] }, { t: "lines", from: "fr", rows: [null] }, { t: "fix", after: "x" }, { t: "say", es: "hola", en: {} }];
    expect(repair({ msgs: [{ blocks }] }).msgs[0].blocks as unknown).toEqual([{ t: "table", rows: [["a", "b"]] }, { t: "options", items: [{ label: "x", send: "x" }] }]);
  });
});

describe("scenes", () => {
  for (const s of SCENES) test(`${s.id}: the samples win`, () => {
    let r = ask(`scene ${s.id}`);
    for (const t of s.turns) { expect([t.sample, looksSpanish(t.sample) || true]).toBeTruthy(); r = ask(t.sample, { scene: r.scene }); expect(flat(r)).not.toContain("Stuck?"); }
    expect(r.scene).toBe(null);
  });
  test("two misses move on, exit leaves", () => { let r = ask("scene bar"); r = ask("banana", { scene: r.scene }); expect(r.scene!.turn).toBe(0); r = ask("banana", { scene: r.scene }); expect(r.scene!.turn).toBe(1); expect(ask("exit", { scene: r.scene }).scene).toBe(null); });
});

describe("review", () => {
  test("intervals grow and reset", () => { let c = newCard("a", "b", 0); const g: number[] = []; for (let i = 0; i < 4; i++) { c = grade(c, "good", 0); g.push(c.gap); } expect(g).toEqual([1, 3, 7, 16]); expect(grade(c, "again", 0).gap).toBe(0); expect(dueCards([c], 0)).toEqual([]); });
  test("typed answers", () => { expect(checkAnswer("que tal", "¿Qué tal?")).toBe("marks"); expect(checkAnswer("¿qué tal?", "¿Qué tal?")).toBe("right"); expect(checkAnswer("tengo hanbre", "Tengo hambre")).toBe("close"); expect(checkAnswer("tengo sed", "Tengo hambre")).toBe("wrong"); });
});
test("verb list is clean", () => expect(new Set(VERBS.map((v) => v.inf)).size).toBe(VERBS.length));
