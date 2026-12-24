export const deaccent = (s: string) =>
  s.normalize("NFD").replace(/([nN])\u0303/g, "$1\u0001").replace(/[\u0300-\u036f]/g, "").replace(/([nN])\u0001/g, "$1\u0303").normalize("NFC");

/** Lower case, no accents (n and ñ stay apart), no punctuation, single spaces. */
export const norm = (s: string) =>
  deaccent(s.toLowerCase()).replace(/[’‘]/g, "'").replace(/[^\p{L}\p{N}' ]+/gu, " ").replace(/\s+/g, " ").trim();

/** Like norm, but ñ becomes n too: for forgiving matches on keyboards without ñ. */
export const loose = (s: string) => norm(s).replace(/ñ/g, "n").replace(/'/g, "");

export const words = (s: string) => norm(s).split(" ").filter(Boolean);

export function distance(a: string, b: string, max = 3): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++)
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}
export const cap = (s: string) => s.replace(/^([¿¡]?)(\p{L})/u, (_, p, c) => p + c.toUpperCase());
