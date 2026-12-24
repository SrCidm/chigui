import type { Block, Dialect, Level } from "../engine/types";
import type { Lang } from "../world/langs";
import type { Msg } from "../lib/state";

export interface Turn { role: "user" | "assistant"; text: string }
export interface Ask { text: string; history: Turn[]; dialect: Dialect; my: Lang; level: Level; facts: string; image?: string; signal: AbortSignal }

/** Models write Spanish on lines that start with "»", so it can be spoken and saved like any other answer. */
export function toBlocks(text: string): Block[] {
  const out: Block[] = [];
  for (const raw of text.replace(/<think>[\s\S]*?(<\/think>|$)/g, "").split("\n")) {
    const l = raw.trim(); if (!l) continue;
    const m = l.match(/^[»>]\s*(.+?)(?:\s+=\s+(.+))?$/);
    if (m) out.push({ t: "say", es: m[1].replace(/\*\*/g, ""), en: m[2]?.replace(/\*\*/g, "") });
    else { const v = l.replace(/\*\*/g, "").replace(/^#+\s*/, ""), last = out.at(-1); last?.t === "text" ? (last.v += "\n" + v) : out.push({ t: "text", v }); }
  }
  return out;
}
export const plain = (b: Block[]) => b.map((x) => (x.t === "text" ? x.v : x.t === "say" ? `» ${x.es}${x.en ? ` = ${x.en}` : ""}` : x.t === "fix" ? `${x.before} should be ${x.after}` : "")).filter(Boolean).join("\n");
export const history = (m: Msg[], n: number): Turn[] => m.slice(-n).map((x) => ({ role: x.me ? "user" : "assistant", text: plain(x.blocks).slice(0, 600) }));
