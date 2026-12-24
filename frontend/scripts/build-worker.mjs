// Builds the translation and photo worker on its own: Next's minifier can't process ONNX Runtime.
import { build } from "esbuild";
await build({ entryPoints: ["src/brains/local.worker.ts"], outfile: process.argv[2] ?? "public/local-worker.js", bundle: true, format: "esm", minify: true, target: "es2022", platform: "browser", external: ["module", "worker_threads", "node:*", "fs", "path", "url"], logLevel: "warning" });
