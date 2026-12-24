import { SCENES } from "../engine/data/scenes";
import type { Block, Dialect, Level, Reply, Source } from "../engine/types";
import { isLang, type Lang } from "../world/langs";
import type { Card } from "../engine/review";

export interface Msg { id: string; me: boolean; blocks: Block[]; src?: Source; hadPhoto?: boolean }
export interface Settings { theme: "auto" | "dark" | "light"; dialect: Dialect; my: Lang; other: Lang; level: Level; aloud: boolean; rate: number; cloud: boolean; device: string; micLang: "my" | "other" }
export interface State { v: 2; msgs: Msg[]; deck: Card[]; scene: Reply["scene"]; settings: Settings; days: string[]; doneScenes: string[] }

export const KEY = "chigui_v2", MAX_MSGS = 200;
export const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);
export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/** The language of the browser decides the first time. */
export const firstLang = (): Lang => { const l = (typeof navigator === "undefined" ? "" : navigator.language ?? "").slice(0, 2); return isLang(l) ? l : "en"; };
export const fresh = (my: Lang = firstLang()): State => ({ v: 2, msgs: [], deck: [], scene: null, days: [], doneScenes: [], settings: { theme: "auto", dialect: "spain", my, other: my === "es" ? "en" : "es", level: "beginner", aloud: false, rate: 1, cloud: false, device: "", micLang: "other" } });

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x);
const BLOCK = new Set(["text", "say", "table", "fix", "options", "photo", "lines"]); // "need" is not kept: it is asked again
const str = (x: unknown): x is string => typeof x === "string";
const pairs = (x: unknown) => (Array.isArray(x) ? x.filter((r) => Array.isArray(r) && str(r[0]) && str(r[1])) : []);
/** One damaged row must not take the whole message, or the app, with it. */
function mend(b: unknown): Block | null {
  if (!isObj(b) || !BLOCK.has(b.t as string)) return null;
  const ok = (good: boolean, x: object = b) => (good ? (x as Block) : null);
  switch (b.t) {
    case "text": return ok(str(b.v));
    case "say": return ok(str(b.es) && (b.en === undefined || str(b.en)));
    case "fix": return ok(str(b.before) && str(b.after) && str(b.why));
    case "photo": return ok(str(b.id));
    case "table": { const rows = pairs(b.rows); return ok(rows.length > 0, { ...b, rows }); }
    case "lines": { const rows = pairs(b.rows); return ok(rows.length > 0 && isLang(b.from), { ...b, rows }); }
    default: { const items = (Array.isArray(b.items) ? b.items : []).filter((i) => isObj(i) && str(i.label) && str(i.send)); return ok(items.length > 0, { ...b, items }); }
  }
}
/** Accepts anything (old saves, imported files) and returns a state the app can always draw. */
export function repair(x: unknown): State {
  const f = fresh();
  if (!isObj(x)) return f;
  const s = isObj(x.settings) ? x.settings : {}, one = <T,>(v: unknown, ok: readonly T[], d: T) => (ok.includes(v as T) ? (v as T) : d);
  return {
    v: 2,
    msgs: (Array.isArray(x.msgs) ? x.msgs : []).filter(isObj).map((m) => ({ id: String(m.id ?? uid()), me: !!m.me, blocks: (Array.isArray(m.blocks) ? m.blocks : []).map(mend).filter((b): b is Block => !!b), src: m.src as Source, hadPhoto: !!m.hadPhoto })).filter((m) => m.blocks.length).slice(-MAX_MSGS),
    deck: (Array.isArray(x.deck) ? x.deck : []).filter(isObj).filter((c) => typeof c.es === "string" && typeof c.en === "string").map((c) => ({ es: c.es as string, en: c.en as string, ...(isLang(c.lang) ? { lang: c.lang } : {}), due: +(c.due ?? 0) || 0, gap: +(c.gap ?? 0) || 0, ease: +(c.ease ?? 0) || 2.3, seen: +(c.seen ?? 0) || 0, lapses: +(c.lapses ?? 0) || 0 })),
    scene: isObj(x.scene) && SCENES.some((k) => k.id === (x.scene as { id?: unknown }).id && k.turns[(x.scene as { turn: number }).turn]) ? { id: x.scene.id as string, turn: x.scene.turn as number, misses: +(x.scene.misses ?? 0) || 0 } : null,
    days: (Array.isArray(x.days) ? x.days : []).filter((d) => typeof d === "string").slice(-400), doneScenes: (Array.isArray(x.doneScenes) ? x.doneScenes : []).filter((d) => typeof d === "string"),
    settings: { theme: one(s.theme, ["auto", "dark", "light"] as const, "auto"), dialect: ["mexico", "latam"].includes(s.dialect as string) ? "latam" : "spain", my: isLang(s.my) ? s.my : f.settings.my, other: isLang(s.other) && s.other !== s.my ? s.other : (isLang(s.my) ? s.my : f.settings.my) === "es" ? "en" : "es", level: one(s.level, ["beginner", "intermediate", "advanced"] as const, "beginner"), aloud: !!s.aloud, rate: Math.min(1.5, Math.max(0.6, +(s.rate ?? 1) || 1)), cloud: !!s.cloud, device: typeof s.device === "string" ? s.device : "", micLang: one(s.micLang, ["my", "other"] as const, "other") },
  };
}
/** Brings over chats and settings from Chigui 1. The old keys stay where they are. */
export function migrate(store: Pick<Storage, "length" | "key" | "getItem">): State {
  const f = fresh();
  try {
    const old = JSON.parse(store.getItem("chigui_settings") ?? "null");
    if (isObj(old)) f.settings = repair({ settings: { ...f.settings, theme: old.theme, dialect: old.dialect === "neutral" ? "spain" : old.dialect, aloud: old.autoPlayTTS && old.voiceEnabled !== false } }).settings;
  } catch {}
  for (let i = 0; i < store.length; i++) {
    const k = store.key(i);
    if (!k?.startsWith("chigui_chat_history")) continue;
    try {
      const h = JSON.parse(store.getItem(k) ?? "[]");
      if (Array.isArray(h)) f.msgs.push(...h.filter((m) => isObj(m) && typeof m.text === "string").map((m): Msg => ({ id: uid(), me: m.role === "user", blocks: [{ t: "text", v: m.text }], src: m.role === "user" ? undefined : "cloud", hadPhoto: !!m.image })));
    } catch {}
  }
  f.msgs = f.msgs.slice(-MAX_MSGS);
  return f;
}
export function load(): State {
  try { const raw = localStorage.getItem(KEY); return raw ? repair(JSON.parse(raw)) : migrate(localStorage); } catch { return fresh(); }
}
export function save(s: State): boolean {
  try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch { return false; }
}
export function streak(days: string[], now = new Date()): number {
  const set = new Set(days), d = new Date(now); let n = 0;
  if (!set.has(today(d))) d.setDate(d.getDate() - 1);
  while (set.has(today(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
