// Writes dist/sw.js with the exact list of files of this build. Runs after `next build`.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

const OUT = "dist", MAX = 1_500_000; // the on-device AI library is bigger: it is cached the first time it's used
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const files = walk(OUT).filter((p) => !/(sw\.js|\.map|\.txt|404\.html)$/.test(p) && !/[\\/](cache|server|types)[\\/]/.test(p) && statSync(p).size <= MAX);
const hash = createHash("sha256");
files.forEach((f) => hash.update(f).update(readFileSync(f)));
const version = hash.digest("hex").slice(0, 12);
const urls = files.map((f) => "/" + relative(OUT, f).split(sep).join("/")).map((u) => (u === "/index.html" ? "/" : u));
const bytes = files.reduce((n, f) => n + statSync(f).size, 0);
writeFileSync(join(OUT, "sw.js"), readFileSync("scripts/sw.template.js", "utf8").replace("__VERSION__", version).replace("__FILES__", JSON.stringify(urls)));
console.log(`sw.js ${version}: ${urls.length} files, ${(bytes / 1024).toFixed(0)} KB available offline`);
