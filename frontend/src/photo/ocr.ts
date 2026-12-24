/**
 * Reads text in a photo with PP-OCRv6 (two small neural nets) and nothing else: no OpenCV, no server.
 * Works on plain pixels, so the same code runs in the worker and in the tests.
 */
export interface Pixels { width: number; height: number; data: Uint8ClampedArray | Uint8Array }
/** Centre, size and tilt (radians) in photo pixels. */
export interface Box { cx: number; cy: number; w: number; h: number; a: number }
export interface Line { text: string; score: number; box: Box }
export type Run = (input: Float32Array, dims: number[]) => Promise<{ data: Float32Array; dims: readonly number[] }>;
export interface Nets { det: Run; rec: Run; chars: string[] }

function tensor(img: Pixels, w: number, h: number, at: (x: number, y: number) => [number, number], mean = [0.5, 0.5, 0.5], std = mean): Float32Array {
  const out = new Float32Array(3 * w * h), { width: W, height: H, data: d } = img, n = w * h;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    let [sx, sy] = at(x, y);
    sx = Math.min(W - 1.001, Math.max(0, sx)); sy = Math.min(H - 1.001, Math.max(0, sy));
    const x0 = sx | 0, y0 = sy | 0, fx = sx - x0, fy = sy - y0, x1 = Math.min(W - 1, x0 + 1), y1 = Math.min(H - 1, y0 + 1);
    const a = (y0 * W + x0) * 4, b = (y0 * W + x1) * 4, c = (y1 * W + x0) * 4, e = (y1 * W + x1) * 4;
    for (let k = 0; k < 3; k++) { // the nets were trained with blue first
      const s = 2 - k, v = (d[a + s] * (1 - fx) + d[b + s] * fx) * (1 - fy) + (d[c + s] * (1 - fx) + d[e + s] * fx) * fy;
      out[k * n + i] = (v / 255 - mean[k]) / std[k];
    }
  }
  return out;
}

type P = [number, number];
function hull(p: P[]): P[] {
  p.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (q: P[]) => { const r: P[] = []; for (const c of q) { while (r.length > 1) { const [a, b] = [r[r.length - 2], r[r.length - 1]]; if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) <= 0) r.pop(); else break; } r.push(c); } r.pop(); return r; };
  return p.length < 3 ? p : [...half(p), ...half([...p].reverse())];
}
export function minRect(points: P[]): Box {
  const h = hull(points); let best: Box = { cx: 0, cy: 0, w: 0, h: 0, a: 0 }, area = Infinity;
  for (let i = 0; i < h.length; i++) {
    const [p, q] = [h[i], h[(i + 1) % h.length]], a = Math.atan2(q[1] - p[1], q[0] - p[0]), c = Math.cos(a), s = Math.sin(a);
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const [x, y] of h) { const u = x * c + y * s, v = -x * s + y * c; x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v); }
    const w = x1 - x0 + 1, hh = y1 - y0 + 1;
    if (w * hh < area) { area = w * hh; const u = (x0 + x1) / 2, v = (y0 + y1) / 2; best = { cx: u * c - v * s, cy: u * s + v * c, w, h: hh, a }; }
  }
  // Reading direction: the tilt closest to horizontal
  let { w, h: hh, a } = best;
  while (a > Math.PI / 4) { a -= Math.PI / 2; [w, hh] = [hh, w]; }
  while (a <= -Math.PI / 4) { a += Math.PI / 2; [w, hh] = [hh, w]; }
  return { ...best, w, h: hh, a };
}

const SIDE = 1280, ON = 0.3, KEEP = 0.6, GROW = 1.6;
export async function detect(img: Pixels, run: Run): Promise<Box[]> {
  const lo = Math.min(img.width, img.height), hi = Math.max(img.width, img.height), k = Math.min(Math.max(1, 736 / lo), SIDE / hi);
  const w = Math.max(32, Math.round((img.width * k) / 32) * 32), h = Math.max(32, Math.round((img.height * k) / 32) * 32), kx = img.width / w, ky = img.height / h;
  const { data: map, dims } = await run(tensor(img, w, h, (x, y) => [(x + 0.5) * kx - 0.5, (y + 0.5) * ky - 0.5], [0.485, 0.456, 0.406], [0.229, 0.224, 0.225]), [1, 3, h, w]);
  const mw = dims[3], mh = dims[2], rx = img.width / mw, ry = img.height / mh, seen = new Uint8Array(mw * mh), boxes: Box[] = [], stack: number[] = [];
  for (let s = 0; s < map.length; s++) {
    if (seen[s] || map[s] <= ON) continue;
    let sum = 0, n = 0; const edge: P[] = []; stack.push(s); seen[s] = 1;
    while (stack.length) {
      const i = stack.pop()!, x = i % mw, y = (i / mw) | 0; sum += map[i]; n++;
      let border = false;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= mw || Y >= mh) { border = true; continue; }
        const j = Y * mw + X; if (map[j] <= ON) { border = true; continue; }
        if (!seen[j]) { seen[j] = 1; stack.push(j); }
      }
      if (border) edge.push([x, y]);
    }
    if (n < 12 || sum / n < KEEP) continue;
    const b = minRect(edge), grow = (b.w * b.h * GROW) / (2 * (b.w + b.h));
    if (Math.min(b.w, b.h) < 3) continue;
    boxes.push({ cx: (b.cx + 0.5) * rx, cy: (b.cy + 0.5) * ry, w: (b.w + 2 * grow) * rx, h: (b.h + 2 * grow) * ry, a: b.a });
    if (boxes.length >= 200) break;
  }
  return boxes;
}

export async function recognise(img: Pixels, box: Box, nets: Nets): Promise<{ text: string; score: number }> {
  let { w, h, a } = box; if (h > w * 1.8) { [w, h] = [h, w]; a -= Math.PI / 2; } // text written sideways
  const H = 48, W = Math.min(2400, Math.max(48, Math.ceil((H * w) / h))), c = Math.cos(a), s = Math.sin(a);
  const { data, dims } = await nets.rec(tensor(img, W, H, (x, y) => { const u = ((x + 0.5) / W - 0.5) * w, v = ((y + 0.5) / H - 0.5) * h; return [box.cx + u * c - v * s, box.cy + u * s + v * c]; }), [1, 3, H, W]);
  const T = dims[1], C = dims[2]; let text = "", total = 0, n = 0, prev = 0;
  for (let t = 0; t < T; t++) {
    let k = 0, best = -Infinity; for (let j = 0, o = t * C; j < C; j++) if (data[o + j] > best) { best = data[o + j]; k = j; }
    if (k && k !== prev) { text += k - 1 < nets.chars.length ? nets.chars[k - 1] : " "; total += best; n++; }
    prev = k;
  }
  return { text: text.trim(), score: n ? total / n : 0 };
}

/** Reading order: rows from top to bottom, then left to right, following the tilt of the photo. */
export function order(lines: Line[]): Line[] {
  if (!lines.length) return [];
  const tilt = [...lines].sort((a, b) => a.box.a - b.box.a)[lines.length >> 1].box.a, c = Math.cos(tilt), s = Math.sin(tilt);
  const at = (l: Line) => ({ l, u: l.box.cx * c + l.box.cy * s - l.box.w / 2, v: -l.box.cx * s + l.box.cy * c });
  const rows: ReturnType<typeof at>[][] = [];
  for (const p of lines.map(at).sort((a, b) => a.v - b.v)) { const r = rows.at(-1); if (r && Math.abs(r[0].v - p.v) < 0.5 * Math.min(r[0].l.box.h, p.l.box.h)) r.push(p); else rows.push([p]); }
  return rows.flatMap((r) => r.sort((a, b) => a.u - b.u).map((p) => p.l));
}
export async function read(img: Pixels, nets: Nets, on?: (done: number, all: number) => void): Promise<Line[]> {
  const boxes = await detect(img, nets.det), out: Line[] = [];
  for (const [i, box] of boxes.entries()) { const r = await recognise(img, box, nets); on?.(i + 1, boxes.length); if (r.score > 0.8 && /[\p{L}\p{N}]/u.test(r.text)) out.push({ ...r, box }); }
  return order(out);
}
