import type { Line, Pixels } from "../photo/ocr";
import { findSign, plainer } from "../world/signs";
import { route, type Lang } from "../world/langs";
import { bytes, files } from "./packs";

const DEMO = process.env.NEXT_PUBLIC_DEMO === "1", MOST = 4; // more models than this at once run out of memory
const spawn = () => new Worker(DEMO ? "local-worker.js" : "/local-worker.js", { type: "module" });

class Side {
  private w: Worker | null = null; private n = 0; private wait = new Map<number, { yes(x: never): void; no(e: Error): void; on?(p: number): void }>();
  start() {
    if (this.w) return; this.w = spawn();
    this.w.onmessage = (e) => { const { n, ok, error, progress } = e.data, p = this.wait.get(n); if (!p) return; if (progress !== undefined) return p.on?.(progress); this.wait.delete(n); error ? p.no(new Error(error)) : p.yes(ok as never); };
    this.w.onerror = (e) => { e.preventDefault(); this.stop(new Error(e.message || "worker")); };
  }
  call<T>(m: object, on?: (p: number) => void): Promise<T> { this.start(); const n = ++this.n; return new Promise((yes, no) => { this.wait.set(n, { yes, no, on }); this.w!.postMessage({ ...m, n }); }); }
  stop(why = new Error("stopped")) { this.w?.terminate(); this.w = null; this.wait.forEach((p) => p.no(why)); this.wait.clear(); }
}
const mt = new Side(), eye = new Side();
let loaded: string[] = [], queue: Promise<unknown> = Promise.resolve();

export const translationPacks = (from: Lang, to: Lang) => (from === to ? [] : ["engine", ...route(from, to)]);
export const readerPacks = ["reader-engine", "reader"];

async function ensure(path: string[]) {
  const need = path.filter((p) => !loaded.includes(p)); if (!need.length) return;
  if (loaded.length + need.length > MOST) { mt.stop(); loaded = []; return ensure(path); }
  const models = await Promise.all(need.map(async (id) => ({ id, model: await bytes(id, "model"), lex: await bytes(id, "lex"), vocabs: files(id).includes("vocab") ? [await bytes(id, "vocab")] : [await bytes(id, "srcvocab"), await bytes(id, "trgvocab")] })));
  await mt.call({ op: "load", wasm: loaded.length ? undefined : await bytes("engine", "wasm"), models }); loaded.push(...need);
}
/** SHOUTED signs translate better in a normal voice. */
export const calm = (s: string) => (s.length > 3 && s === s.toUpperCase() && s !== s.toLowerCase() ? s.charAt(0) + s.slice(1).toLowerCase() : s);
const words = /[\p{L}]{2,}/u;

export function translate(texts: string[], from: Lang, to: Lang): Promise<string[]> {
  const job = async () => {
    const out = texts.slice(), todo: number[] = [];
    texts.forEach((t, i) => { const s = findSign(t), fixed = s?.langs.includes(from) ? s.sign.says[to] : undefined; if (from === to || !words.test(t)) return; if (fixed) out[i] = fixed; else todo.push(i); });
    if (!todo.length) return out;
    const path = route(from, to);
    const run = async () => { await ensure(path); return mt.call<string[]>({ op: "translate", path, texts: todo.map((i) => plainer(calm(texts[i]), from)) }); };
    let r: string[]; try { r = await run(); } catch { mt.stop(); loaded = []; r = await run(); } // one fresh start
    todo.forEach((i, k) => { out[i] = r[k].trim() || texts[i]; }); return out;
  };
  const p = queue.then(job, job); queue = p.catch(() => {}); return p;
}
export async function readPhoto(img: Pixels, on: (p: number) => void): Promise<Line[]> {
  try {
    await eye.call({ op: "reader", wasm: await bytes("reader-engine", "wasm"), det: await bytes("reader", "det"), rec: await bytes("reader", "rec"), chars: await bytes("reader", "chars") });
    return await eye.call<Line[]>({ op: "read", img }, on);
  } finally { eye.stop(); } // gives the memory back
}
