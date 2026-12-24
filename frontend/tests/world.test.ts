import { describe, expect, test } from "bun:test";
import { parse, plan, regional } from "../src/world/ask";
import { explain } from "../src/world/explain";
import { detect, LANGS, route } from "../src/world/langs";
import packs from "../src/world/packs.json";
import { findSign, plainer } from "../src/world/signs";
import { worldWord } from "../src/world/words";

describe("questions", () => {
  const c: [string, string, string, string | undefined][] = [
    ["Que significa Inshallah?", "mean", "Inshallah", undefined], ["¿Cómo se dice resaca en inglés?", "say", "resaca", "en"], ["como se dice buenos dias en frances", "say", "buenos dias", "fr"], ["how do you say thank you in Arabic?", "say", "thank you", "ar"],
    ["translate I love you to German", "say", "I love you", "de"], ["traduce «no pasa nada» al italiano", "say", "no pasa nada", "it"], ["what does Ausfahrt mean", "mean", "Ausfahrt", undefined], ["qué quiere decir hangover en inglés", "mean", "hangover", "en"],
    ["comment dit-on merci en espagnol ?", "say", "merci", "es"], ["what's the Spanish word for fork", "say", "fork", "es"], ["Où est la gare ?", "plain", "Où est la gare ?", undefined], ["cómo se dice me voy a la playa", "say", "me voy a la playa", undefined],
  ];
  for (const [q, mode, text, lang] of c) test(q, () => expect(parse(q)).toEqual({ mode, text, lang } as never));
});
describe("direction", () => {
  const c: [string, string, string, string][] = [["¿Cómo se dice resaca en inglés?", "es", "es", "en"], ["how do you say thank you in Arabic?", "en", "en", "ar"], ["Où est la gare ?", "es", "fr", "es"], ["¿Dónde está la estación?", "es", "es", "en"], ["Wo ist der Bahnhof?", "en", "de", "en"], ["comment dit-on bonjour en espagnol", "fr", "fr", "es"], ["Que significa défense de fumer", "es", "fr", "es"]];
  for (const [q, my, from, to] of c) test(q, () => { const p = plan(parse(q), my as never, my === "es" ? "en" : "es"); expect([p?.from, p?.to]).toEqual([from, to] as never); });
  test("asks when a lone word could be anything", () => expect(plan(parse("what does chat mean"), "en", "es")).toBe(null));
});
test("detects languages", () => {
  const c = { es: "Me voy a casa porque estoy cansado", en: "I am going home because I am tired", fr: "Je rentre chez moi parce que je suis fatigué", de: "Ich gehe nach Hause, weil ich müde bin", it: "Vado a casa perché sono stanco e non ho voglia di uscire con voi", pt: "Vou para casa porque não estou bem", ru: "Я иду домой", ar: "أنا ذاهب إلى البيت", zh: "我要回家", ja: "家に帰ります", ko: "집에 가요" };
  for (const [l, s] of Object.entries(c)) expect([l, detect(s)?.lang]).toEqual([l, l] as never);
  expect(detect("1234")).toBe(null);
});
test("every language has its downloads, pinned", () => {
  for (const a of LANGS) for (const b of LANGS) for (const p of route(a, b)) { const f = (packs as unknown as Record<string, { base: string; files: Record<string, [string, number, string][]> }>)[p]; expect(f.base).toMatch(/@\d+\.\d+\.\d+\/$/); for (const parts of Object.values(f.files)) for (const [, size, sha] of parts) { expect(size).toBeGreaterThan(0); expect(sha).toHaveLength(64); } }
});
test("world words", () => { for (const w of ["Inshallah", "insha'Allah", "إن شاء الله", "MASHALLAH", "deja vu"]) expect(worldWord(w)).toBeTruthy(); expect(worldWord("mesa")).toBeUndefined(); });
test("signs a translator gets wrong", () => { expect(findSign("DÉFENSE DE FUMER")!.sign.says.es).toBe("Prohibido fumar"); expect(findSign("Ausfahrt freihalten")!.sign.says.es).toBe("Vado permanente"); expect(findSign("hola")).toBeUndefined(); expect(plainer("Se avisa grúa las 24 horas", "es")).toBe("Los vehículos serán remolcados las 24 horas"); });
test("both sides of the ocean", () => { expect(regional("Mi coche está aquí y el móvil no")).toEqual([["coche", "carro (auto)"], ["móvil", "celular"]]); expect(regional("La mesa es roja")).toEqual([]); });
describe("explains photos", () => {
  const S = (...x: [string, string][]) => explain(x.map(([text, en]) => ({ text, en })));
  test("parking", () => { const r = S(["PROHIBIDO APARCAR", "No parking"], ["Vado permanente", "Permanent ford"], ["Se avisa grúa las 24 horas", "Crane is notified 24 hours"], ["Tel. 965 123 456", "Phone 965 123 456"]); expect(r.kind).toBe("park"); const es = r.text.map((t) => t.es).join(" "); for (const w of ["aparcamiento", "965 123 456", "garaje", "grúa"]) expect(es).toContain(w); });
  test("menu", () => { const r = S(["MENÚ DEL DÍA", "MENU OF THE DAY"], ["Croquetas de jamón", "Ham croquettes"], ["7,00 €", "7.00 €"], ["Tarta de queso", "Cheesecake"], ["4,50 €", "4.50 €"], ["Pan, agua o vino", "Bread, water or wine"]); expect(r.kind).toBe("menu"); expect(r.text[1].es).toBe("Los precios van de 4,50 a 7,00."); });
  test("medicine carries a warning", () => { const r = S(["Ibuprofeno 600 mg", "Ibuprofen 600 mg"], ["20 comprimidos", "20 tablets"]); expect(r.kind).toBe("medicine"); expect(r.text.at(-1)!.en).toContain("Don't rely"); });
  test("random text claims nothing", () => expect(S(["Hola", "Hello"]).text).toEqual([]));
});
