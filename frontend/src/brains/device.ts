import type { WebWorkerMLCEngine } from "@mlc-ai/web-llm";
import { NAMES } from "../world/langs";
import type { Ask } from "./shared";

/** Optional open model that runs on the learner's own graphics card. Downloaded once, then it needs no network. */
export const MODELS = [
  { id: "gemma3-1b-it-q4f16_1-MLC", name: "Light", detail: "Gemma 3 1B. Needs about 0.7 GB of graphics memory.", f16: true },
  { id: "Qwen3.5-2B-q4f16_1-MLC", name: "Smart", detail: "Qwen 3.5 2B. Needs about 2.2 GB. For computers.", f16: true },
] as const;
interface Gpu { requestAdapter(): Promise<{ features: Set<string> } | null> }
export async function supported(): Promise<boolean> {
  try { const a = await (navigator as Navigator & { gpu?: Gpu }).gpu?.requestAdapter(); return !!a?.features.has("shader-f16"); } catch { return false; }
}
let engine: WebWorkerMLCEngine | null = null, loaded = "", worker: Worker | null = null;
export const ready = () => (engine ? loaded : "");

export async function install(id: string, onProgress: (p: number, text: string) => void) {
  if (loaded === id && engine) return;
  await unload();
  const { CreateWebWorkerMLCEngine } = await import("@mlc-ai/web-llm");
  worker = new Worker(new URL("./device.worker.ts", import.meta.url), { type: "module" });
  const failed = new Promise<never>((_, no) => { worker!.onerror = (e) => no(new Error(e.message || "worker")); });
  try {
    engine = await Promise.race([CreateWebWorkerMLCEngine(worker, id, { initProgressCallback: (r) => onProgress(r.progress, r.text) }), failed]);
    loaded = id;
    await navigator.storage?.persist?.(); // asks the browser not to evict it
  } catch (e) { await unload(); throw e; }
}
export async function unload() { try { await engine?.unload(); } catch {} worker?.terminate(); engine = null; worker = null; loaded = ""; }
export async function remove(id: string) { await unload(); const { deleteModelAllInfoInCache } = await import("@mlc-ai/web-llm"); await deleteModelAllInfoInCache(id); }

const system = (q: Ask) => `You are Chigui, a laid-back capybara who teaches ${q.dialect === "latam" ? "Latin American" : "European"} Spanish and helps with any language. The learner speaks ${NAMES[q.my].en}. Answer in ${NAMES[q.my].en}, in at most 60 words. Dry humour, no lectures.
Write every Spanish example on its own line, like this:
» Tengo hambre = I'm hungry
If you are not sure, say so.${q.facts ? `\nChecked phrases you can rely on: ${q.facts}` : ""}`;

export async function* askDevice(q: Ask): AsyncGenerator<string> {
  if (!engine) throw new Error("not-loaded");
  const e = engine, stop = () => void e.interruptGenerate();
  q.signal.addEventListener("abort", stop);
  try {
    const s = await e.chat.completions.create({
      stream: true, temperature: 0.4, max_tokens: 220, extra_body: { enable_thinking: false },
      messages: [{ role: "system", content: system(q) }, ...q.history.slice(-4).map((t) => ({ role: t.role, content: t.text })), { role: "user", content: q.text }],
    });
    for await (const c of s) { const d = c.choices[0]?.delta.content; if (d) yield d; }
  } finally { q.signal.removeEventListener("abort", stop); }
}
