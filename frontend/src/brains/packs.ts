import data from "../world/packs.json";

/** Downloads: pinned versions, checked byte by byte, kept on the device. Two mirrors, used once. */
type Pack = { base: string; files: Record<string, [path: string, size: number, sha256: string][]> };
const PACKS = data as unknown as Record<string, Pack>;
const CACHE = "chigui-packs-v1", DEMO = process.env.NEXT_PUBLIC_DEMO === "1";
const MIRRORS = DEMO ? ["models/"] : ["https://cdn.jsdelivr.net/npm/", "https://unpkg.com/"];
const DEMO_HAS = (process.env.NEXT_PUBLIC_DEMO_PACKS ?? "").split(",");
/** In the preview page the files sit side by side under short names. */
const address = (mirror: string, id: string, p: Pack, path: string) => (DEMO ? `${mirror}${id}.${path.replaceAll("/", "_")}.bin` : mirror + p.base + path);
const key = (p: Pack, path: string) => `https://chigui.local/${p.base}${path}`;

export const offered = (id: string) => !DEMO || DEMO_HAS.includes(id);
export const parts = (id: string) => Object.values(PACKS[id].files).flat();
export const megabytes = (ids: string[]) => Math.round(ids.reduce((n, id) => n + parts(id).reduce((s, x) => s + x[1], 0), 0) / 1e6);
const memory = new Map<string, ArrayBuffer>(); // when the browser refuses to store files
const open = async () => { try { return await caches.open(CACHE); } catch { return null; } };

export async function has(id: string): Promise<boolean> {
  const c = await open();
  for (const [path] of parts(id)) if (!memory.has(key(PACKS[id], path)) && !(await c?.match(key(PACKS[id], path)))) return false;
  return true;
}
export const missing = async (ids: string[]) => { const out: string[] = []; for (const id of ids) if (!(await has(id))) out.push(id); return out; };
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");

async function grab(id: string, path: string, size: number, sha: string, on: (bytes: number) => void): Promise<ArrayBuffer> {
  let last: unknown;
  for (const m of [...MIRRORS, MIRRORS[0]]) {
    let got = 0;
    try {
      const r = await fetch(address(m, id, PACKS[id], path)); if (!r.ok || !r.body) throw new Error(`http-${r.status}`);
      const buf = new Uint8Array(size), rd = r.body.getReader();
      for (;;) { const { done, value } = await rd.read(); if (done) break; if (got + value.length > size) throw new Error("size"); buf.set(value, got); got += value.length; on(value.length); }
      if (got !== size || hex(await crypto.subtle.digest("SHA-256", buf)) !== sha) throw new Error("checksum");
      return buf.buffer;
    } catch (e) { on(-got); last = e; }
  }
  throw last;
}
/** Resumable: files already checked are never downloaded twice. */
export async function download(ids: string[], on: (fraction: number) => void): Promise<void> {
  const c = await open(), todo = ids.flatMap((id) => parts(id).map((p) => ({ id, p }))), all = todo.reduce((n, x) => n + x.p[1], 0); let done = 0;
  const add = (n: number) => { done += n; on(Math.min(1, done / all)); };
  const one = async ({ id, p: [path, size, sha] }: (typeof todo)[number]) => {
    const k = key(PACKS[id], path);
    if (memory.has(k) || (await c?.match(k))) return add(size);
    const b = await grab(id, path, size, sha, add);
    try { if (!c) throw 0; await c.put(k, new Response(b)); } catch { memory.set(k, b); }
  };
  const next = async () => { for (let x = todo.shift(); x; x = todo.shift()) await one(x); };
  await Promise.all([next(), next(), next()]);
  try { await navigator.storage?.persist?.(); } catch {}
}
export async function bytes(id: string, file: string): Promise<ArrayBuffer> {
  const c = await open(), p = PACKS[id], list = p.files[file], out = new Uint8Array(list.reduce((n, x) => n + x[1], 0)); let at = 0;
  for (const [path] of list) { const k = key(p, path), b = memory.get(k) ?? (await (await c?.match(k))?.arrayBuffer()); if (!b) throw new Error("missing"); out.set(new Uint8Array(b), at); at += b.byteLength; }
  return out.buffer;
}
export const files = (id: string) => Object.keys(PACKS[id].files);
export async function remove(id: string) { const c = await open(); for (const [path] of parts(id)) { memory.delete(key(PACKS[id], path)); await c?.delete(key(PACKS[id], path)); } }
