import { correct } from "../engine/correct";
import { TOPICS } from "../engine/data/grammar";
import { findPhraseEn, findPhraseEs, findWordEn, findWordEs, variant, withArticle } from "../engine/lookup";
import { cap, norm } from "../engine/text";
import type { Block, Reply, Source } from "../engine/types";
import { readerPacks, readPhoto, translate, translationPacks } from "../brains/local";
import { megabytes, missing, offered } from "../brains/packs";
import { sentences, shots } from "../photo/photo";
import type { Pixels } from "../photo/ocr";
import { parse, plan, regional, type Asked, type Plan } from "../world/ask";
import { explain } from "../world/explain";
import { detect, langByName, nameOf, READABLE, route, type Lang } from "../world/langs";
import { findSign } from "../world/signs";
import { worldWord } from "../world/words";
import type { Settings } from "./state";
import { strings } from "../ui/strings";

export interface Out { blocks: Block[]; src: Source }
const T = (v: string): Block => ({ t: "text", v });
const TUTOR = /^(scenes?|scene \w+|escenas?|hint|pista|exit|salir|grammar|gramatica|conjugate|conjuga|conjugar|check|corrige|corrigeme|teach me|another|what can you do|que puedes hacer)\b/;

/** Is this a job for the Spanish tutor, whatever language the person speaks? */
export const forTutor = (text: string, s: Settings, inScene: boolean) =>
  inScene || TUTOR.test(norm(text)) || (s.my !== "en" && norm(text).split(" ").length <= 5 && TOPICS.some((t) => t.match.test(norm(text)) && /\b(o|or|vs|y|and)\b/.test(norm(text))));

/** Small talk and dictionaries: no download, no wait. */
export function instant(a: Asked, s: Settings): Out | null {
  const ui = s.my === "es" ? "es" : "en", w = a.mode !== "say" || !a.lang ? worldWord(a.text) : undefined;
  if (w) return { src: "core", blocks: [{ t: "say", es: cap(a.text), lang: langByName(w.from.en) ?? "en", en: w.means[ui] }, T(strings(s.my).origin(w.from[ui]))] };
  const sign = findSign(a.text), p = plan(a, s.my, s.other);
  if (sign && !(s.my === "en" && sign.langs.includes("es") && a.mode === "plain")) {
    const from = p && sign.langs.includes(p.from) ? p.from : sign.langs[0], to = a.mode === "say" && a.lang ? a.lang : from === s.my ? s.other : s.my, out = sign.sign.says[to];
    if (out && from !== to) return pair({ from, to, text: a.text }, out, s, "core");
  }
  if (s.my === "en") return null; // English speakers get the same dictionaries through the tutor
  const pairs: [Lang, Lang] | null = p ? [p.from, p.to] : null;
  const en = !pairs || (pairs[0] === "en" && pairs[1] === "es") ? findPhraseEn(a.text) : null, enW = !pairs || (pairs[0] === "en" && pairs[1] === "es") ? findWordEn(a.text) : undefined;
  if (s.my === "es" && a.mode !== "say") {
    if (en?.exact) return pair({ from: "en", to: "es", text: a.text }, variant(en.p, s.dialect), s, "core");
    if (enW) return pair({ from: "en", to: "es", text: a.text }, withArticle(enW), s, "core");
  }
  if (pairs && pairs[0] === "es" && pairs[1] === "en") {
    const ph = findPhraseEs(a.text), wd = ph ? [] : findWordEs(a.text);
    if (ph) return pair({ from: "es", to: "en", text: a.text }, cap(ph.en[0]).replace(/\bi\b/g, "I"), s, "core");
    if (wd.length) return pair({ from: "es", to: "en", text: a.text }, [...new Set(wd.flatMap((x) => x.en))].slice(0, 3).join(", "), s, "core");
  }
  return null;
}
/** The foreign phrase goes big, with its voice. The meaning goes under it. */
function pair(p: Plan, out: string, s: Settings, src: Source): Out {
  const mineFirst = p.from === s.my, foreign = mineFirst ? out : p.text, lang = mineFirst ? p.to : p.from, blocks: Block[] = [{ t: "say", es: cap(foreign), en: cap(mineFirst ? p.text : out), ...(lang === "es" ? {} : { lang }) }];
  const r = lang === "es" && mineFirst ? regional(out) : []; if (r.length) blocks.push({ t: "table", title: strings(s.my).latam, rows: r });
  return { blocks, src };
}
const names = (ids: string[], s: Settings) => {
  const S = strings(s.my), langs = [...new Set(ids.flatMap((id) => (/^[a-z]{2}-[a-z]{2}$/.test(id) ? (id.split("-") as Lang[]) : [])).filter((l) => l !== "en"))].filter((l, _, all) => l !== s.my || all.length === 1).map((l) => nameOf(l, s.my));
  const all = [...(ids.includes("reader") ? [S.reader] : []), ...langs]; if (!all.length || (all.length === 1 && all[0] === nameOf(s.my, s.my))) all.splice(0, 1, nameOf(s.my === "en" ? s.other : "en", s.my));
  return all.length > 1 ? `${all.slice(0, -1).join(", ")} ${s.my === "es" && /^i/.test(all.at(-1)!) ? "e" : S.andW} ${all.at(-1)}` : all[0];
};
/** Null when everything is on the device. Otherwise, what to show instead of an answer. */
async function lacking(ids: string[], s: Settings, retry: { text: string; photo?: string; lang?: Lang }): Promise<Block[] | null> {
  // Both directions of a language come together, so the way back works offline too
  const S = strings(s.my), both = ids.flatMap((id) => { const r = id.split("-").reverse().join("-"); return /^[a-z]{2}-[a-z]{2}$/.test(id) && offered(r) ? [id, r] : [id]; }), out = (await missing([...new Set(ids)])).length ? await missing([...new Set(both)]) : []; if (!out.length) return null;
  const never = out.filter((id) => !offered(id)); if (never.length) return [T(S.notHere(names(never, s)))];
  const mb = megabytes(out);
  return [T(S.need(mb, names(out, s))), { t: "need", packs: out, mb, retry: retry.text, photo: retry.photo, lang: retry.lang }];
}
const which = (s: Settings, text: string, photo?: string): Block => ({ t: "options", items: READABLE.filter((l) => l !== s.my && (l === "en" || offered(`${l}-en`))).map((l) => ({ label: nameOf(l, s.my), send: `lang:${l}:${photo ?? ""}:${text}` })) });

/** Translation in any direction. */
export async function translated(text: string, s: Settings, hint?: Lang): Promise<Out> {
  const S = strings(s.my), a = parse(text); let p = plan(a, s.my, s.other, hint);
  if (hint && p) p = { ...p, from: hint, to: a.lang && a.lang !== hint ? a.lang : hint === s.my ? s.other : s.my };
  if (!p) return { blocks: [T(S.which), which(s, text)], src: "core" };
  if (p.from === p.to) p = { ...p, to: p.from === s.my ? s.other : s.my };
  const need = await lacking(translationPacks(p.from, p.to), s, { text, lang: hint }); if (need) return { blocks: need, src: "core" };
  const [out] = await translate([p.text], p.from, p.to), r = pair(p, out, s, "local");
  if (p.from === "es" && s.my !== "es") { const f = correct(p.text); if (f.fixes.length) r.blocks.unshift(...f.fixes.slice(0, 3).map((x): Block => ({ t: "fix", ...x, why: s.my === "en" ? x.why : "" }))); }
  return r;
}
/** Improves a tutor answer that wasn't sure, using the translator when it's on the device. */
export async function improve(text: string, r: Reply, s: Settings): Promise<Out | null> {
  const a = parse(text), p = plan(a, s.my, s.other, a.mode === "say" ? "en" : undefined);
  if (/^(who|when|why|write|make|create|tell)\b/i.test(text) && a.mode === "plain") return null; // a question for a mind, not a phrase to translate
  if (p?.from === "es" && a.mode === "plain") { // Spanish with no mistakes found: add what it means
    const keep = r.blocks.filter((b) => b.t !== "table"); if ((await missing(translationPacks("es", "en"))).length) return null;
    const [en] = await translate([p.text], "es", "en"); return { src: "local", blocks: [{ t: "say", es: cap(p.text), en: cap(en) }, ...keep] };
  }
  return translated(text, s);
}

/** Reads the photo, says what it is, and translates every line. All on the device. */
export async function photographed(id: string, pixels: Pixels, s: Settings, stage: (t: string) => void, hint?: Lang): Promise<Out> {
  const S = strings(s.my), first = await lacking(["engine", ...readerPacks, ...(s.my === "es" || s.my === "en" ? ["es-en", "en-es"] : route("es", s.my))], s, { text: "", photo: id, lang: hint });
  if (first) return { blocks: [{ t: "photo", id }, ...first], src: "core" };
  stage(S.reading);
  const lines = await readPhoto(pixels, (p) => stage(`${S.reading} ${Math.round(p * 100)}%`)), parts = sentences(lines), words = parts.filter((x) => /\p{L}{2,}/u.test(x.text));
  if (!words.length) return { blocks: [{ t: "photo", id }, T(S.noText)], src: "local" };
  const signs = words.flatMap((w) => findSign(w.text)?.langs ?? []), found = detect(words.map((w) => w.text.toLowerCase()).join(" \n ")), from = hint ?? (found?.sure ? found.lang : signs[0] ?? found?.lang);
  if (!from) return { blocks: [{ t: "photo", id }, T(S.unknownPhoto), T(words.map((w) => w.text).join("\n")), which(s, "", id)], src: "local" };
  const to = from === s.my ? s.other : s.my, need = await lacking([...translationPacks(from, to), ...translationPacks(from, "en")], s, { text: "", photo: id, lang: from });
  if (need) return { blocks: [{ t: "photo", id }, T(S.inPhoto(nameOf(from, s.my))), T(words.map((w) => w.text).join("\n")), ...need], src: "local" };
  stage(S.translating);
  const texts = parts.map((x) => x.text), out = await translate(texts, from, to), en = to === "en" ? out : from === "en" ? texts : await translate(texts, from, "en");
  const about = explain(texts.map((text, i) => ({ text, en: en[i] }))), say = s.my === "es" ? about.text.map((x) => x.es) : s.my !== "en" && !(await missing(translationPacks("en", s.my))).length ? await translate(about.text.map((x) => x.en), "en", s.my) : about.text.map((x) => x.en);
  const rows: [string, string][] = [];
  parts.forEach((x, i) => { const last = rows.at(-1); if (!/\p{L}{2,}/u.test(x.text)) { if (last) { last[0] += `  ${x.text}`; last[1] += `  ${x.text}`; } else rows.push([x.text, x.text]); } else rows.push([x.text, cap(out[i])]); });
  const shot = shots.get(id);
  if (shot) shot.lines = parts.flatMap((x, i) => { // a sentence over several lines is shared out by length
    if (!/\p{L}{2,}/u.test(x.text)) return []; if (x.parts.length === 1) return [{ box: x.parts[0].box, text: cap(out[i]) }];
    const w = cap(out[i]).split(" "), len = x.parts.reduce((n, l) => n + l.text.length, 0); let at = 0;
    return x.parts.map((l, k) => { const n = k === x.parts.length - 1 ? w.length : Math.round((w.length * l.text.length) / len), t = w.slice(at, at + n).join(" "); at += n; return { box: l.box, text: t }; });
  });
  return { src: "local", blocks: [{ t: "photo", id }, ...(say.length ? [T(say.join("\n"))] : []), T(from === s.my ? S.photoMine(nameOf(to, s.my)) : S.inPhoto(nameOf(from, s.my))), { t: "lines", from, rows }] };
}
