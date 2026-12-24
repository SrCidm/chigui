import type { Box, Line, Pixels } from "./ocr";

export interface Shot { url: string; width: number; height: number; lines?: { box: Box; text: string }[] }
/** Photos live only while the app is open. They are never saved or sent unless you turn the cloud on. */
export const shots = new Map<string, Shot>();

export async function open(file: Blob): Promise<{ shot: Shot; pixels: Pixels }> {
  const b = await createImageBitmap(file, { imageOrientation: "from-image" }), k = Math.min(1, 1600 / Math.max(b.width, b.height)), c = document.createElement("canvas");
  c.width = Math.round(b.width * k); c.height = Math.round(b.height * k);
  const g = c.getContext("2d", { willReadFrequently: true })!; g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = "high"; g.drawImage(b, 0, 0, c.width, c.height); b.close();
  const { data } = g.getImageData(0, 0, c.width, c.height);
  return { shot: { url: c.toDataURL("image/jpeg", 0.85), width: c.width, height: c.height }, pixels: { width: c.width, height: c.height, data } };
}
/** Joins a sentence that wraps over several lines, so it is translated as one. */
export function sentences(lines: Line[]): { text: string; parts: Line[] }[] {
  const out: { text: string; parts: Line[] }[] = [];
  for (const l of lines) {
    const p = out.at(-1), last = p?.parts.at(-1);
    if (p && last) {
      const a = last.box, b = l.box, c = Math.cos(a.a), s = Math.sin(a.a), dx = b.cx - a.cx, dy = b.cy - a.cy, down = -dx * s + dy * c, side = dx * c + dy * s;
      const size = Math.min(a.h, b.h) / Math.max(a.h, b.h) > 0.7, near = down > 0.4 * a.h && down < 2.1 * a.h, under = Math.abs(side) < (a.w + b.w) / 2;
      if (size && near && under && /^[\p{Ll}(]/u.test(l.text) && !/[.!?:€$]$/.test(last.text) && /\p{L}/u.test(last.text)) { p.text = /\p{L}-$/u.test(p.text) ? p.text.slice(0, -1) + l.text : `${p.text} ${l.text}`; p.parts.push(l); continue; }
    }
    out.push({ text: l.text, parts: [l] });
  }
  return out;
}
