import type { Lang } from "../world/langs";

export type Dialect = "spain" | "latam";
export type Level = "beginner" | "intermediate" | "advanced";
export type Source = "core" | "local" | "device" | "cloud";

/** A reply is a list of blocks, never raw markdown, so the UI, the speech and the deck all read the same data. */
export type Block =
  | { t: "text"; v: string }
  /** es: the foreign phrase (Spanish unless lang says otherwise). en: what it means, in the language of the learner. */
  | { t: "say"; es: string; en?: string; lang?: Lang }
  | { t: "table"; title?: string; rows: [string, string][] }
  | { t: "fix"; before: string; after: string; why: string }
  | { t: "photo"; id: string }
  | { t: "lines"; from: Lang; rows: [original: string, translated: string][] }
  | { t: "need"; packs: string[]; mb: number; retry: string; photo?: string; lang?: Lang }
  | { t: "options"; items: { label: string; send: string }[] };

export interface Reply {
  blocks: Block[];
  /** false: the core has no solid answer, so another brain may try. */
  confident: boolean;
  /** Only when it changes: a scene id to start, or null to leave it. */
  scene?: { id: string; turn: number; misses: number } | null;
}
export interface Ctx { dialect: Dialect; level: Level; scene?: { id: string; turn: number; misses: number } | null; seed?: number }
