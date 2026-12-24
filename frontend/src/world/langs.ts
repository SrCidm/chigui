export const LANGS = ["es", "en", "fr", "de", "it", "pt", "ru", "ar", "zh", "ja", "ko"] as const;
export type Lang = (typeof LANGS)[number];
export const NATIVE: Record<Lang, string> = { es: "Español", en: "English", fr: "Français", de: "Deutsch", it: "Italiano", pt: "Português", ru: "Русский", ar: "العربية", zh: "中文", ja: "日本語", ko: "한국어" };
/** Writing systems the photo reader knows. */
export const READABLE: Lang[] = ["es", "en", "fr", "de", "it", "pt", "zh"];
export const VOICE: Record<Lang, string> = { es: "es-ES", en: "en-US", fr: "fr-FR", de: "de-DE", it: "it-IT", pt: "pt-PT", ru: "ru-RU", ar: "ar-SA", zh: "zh-CN", ja: "ja-JP", ko: "ko-KR" };
export const NAMES: Record<Lang, { en: string; es: string; also: string }> = {
  es: { en: "Spanish", es: "español", also: "castellano|espagnol|spanisch|spagnolo|espanhol|castilian" }, en: { en: "English", es: "inglés", also: "anglais|englisch|inglese|inglês" },
  fr: { en: "French", es: "francés", also: "français|französisch|francese|francês" }, de: { en: "German", es: "alemán", also: "allemand|deutsch|tedesco|alemão" },
  it: { en: "Italian", es: "italiano", also: "italien|italienisch" }, pt: { en: "Portuguese", es: "portugués", also: "portugais|portugiesisch|portoghese|português|brazilian|brasileño" },
  ru: { en: "Russian", es: "ruso", also: "russe|russisch|russo" }, ar: { en: "Arabic", es: "árabe", also: "arabe|arabisch|arabo" }, zh: { en: "Chinese", es: "chino", also: "mandarin|mandarín|chinois|chinesisch|cinese|chinês" },
  ja: { en: "Japanese", es: "japonés", also: "japonais|japanisch|giapponese|japonês" }, ko: { en: "Korean", es: "coreano", also: "coréen|koreanisch" },
};
export const isLang = (x: unknown): x is Lang => LANGS.includes(x as Lang);
export const nameOf = (l: Lang, ui: string) => (ui === "es" ? NAMES[l].es : NAMES[l].en);
const strip = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const BY_NAME = new Map(LANGS.flatMap((l) => [NAMES[l].en, NAMES[l].es, ...NAMES[l].also.split("|"), NATIVE[l]].map((n): [string, Lang] => [strip(n), l])));
export const langByName = (s: string) => BY_NAME.get(strip(s.trim()));

const STOP: [Lang, string][] = [
  ["es", "el la los las un una de del que y en es son está estoy no se por para con su mi tu me te lo le al como más muy pero hay si qué cómo dónde cuándo quién hola gracias quiero tengo puede hoy sin todo esta este eso señor noche día hasta desde"],
  ["en", "the a an of to and in is are was it you i he she we they this that for on with not be have has do does my your what how where when who hello thanks please want need can will today no from at open closed all out"],
  ["fr", "le la les un une des de du et en est sont je tu il elle nous vous ne pas que qui pour avec dans sur au aux ce cette mon ma votre où quand bonjour merci voudrais sans plus très c'est défense l'heure s'il"],
  ["de", "der die das ein eine und ist sind ich du er sie wir nicht mit für auf im in den dem von zu wie was wo wann bitte danke guten tag kein keine nach bei auch noch verboten geöffnet geschlossen"],
  ["it", "il lo la gli le un una di del della e è sono io tu lui lei noi non che per con nel al come dove quando grazie buongiorno vorrei questo questa più molto senza vietato chiuso aperto sul dalle alle"],
  ["pt", "o a os as um uma de do da dos das e é são eu você ele ela nós não que para com no na em ao como onde quando obrigado obrigada bom dia quero este esta mais muito sem proibido fechado aberto até"],
];
const WORDS = STOP.map(([l, w]) => [l, new Set(w.split(" "))] as const);
const MARKS: [Lang, RegExp][] = [["es", /[ñ¿¡]/i], ["pt", /[ãõ]|ções|ção/i], ["de", /[ßäö]|sch|ung\b/i], ["fr", /[œèêëîïû]|\b[ldcjsn]['’]|eau|oux\b/i], ["it", /\b(gli|dell|nell|sull)['’]?|zione\b|[ìò]/i], ["es", /ción\b|[íóúá]n?\b/i], ["en", /\b\w+ing\b|th|sh\b|ght/i]];

/** Best guess with how far ahead it is. Null when there's nothing to go on: better to ask than to guess. */
export function detect(text: string): { lang: Lang; sure: boolean } | null {
  const n = (r: RegExp) => (text.match(r) ?? []).length, letters = n(/\p{L}/gu); if (!letters) return null;
  if (n(/[\u3040-\u30ff]/g)) return { lang: "ja", sure: true };
  for (const [l, r] of [["ko", /[\uac00-\ud7af]/g], ["zh", /[\u4e00-\u9fff]/g], ["ar", /[\u0600-\u06ff]/g], ["ru", /[\u0400-\u04ff]/g]] as const) if (n(r) / letters > 0.4) return { lang: l, sure: true };
  const w = text.toLowerCase().split(/[^\p{L}'’]+/u).filter(Boolean), score = new Map<Lang, number>();
  for (const [l, set] of WORDS) { let s = 0; for (const x of w) if (set.has(x)) s += x.length > 2 ? 1.5 : 1; score.set(l, s); }
  for (const [l, r] of MARKS) if (r.test(text)) score.set(l, score.get(l)! + 1.2);
  const [a, b] = [...score].sort((x, y) => y[1] - x[1]);
  return a[1] > 0 ? { lang: a[0], sure: a[1] - b[1] >= 1 } : null;
}
/** Which downloads a translation needs. Everything meets in English, as in Firefox. */
export const route = (from: Lang, to: Lang): string[] => (from === to ? [] : from === "en" || to === "en" ? [`${from}-${to}`] : [`${from}-en`, `en-${to}`]);
