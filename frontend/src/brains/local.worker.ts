import createBergamot from "@anylang/bergamot-wasm";
import * as ort from "onnxruntime-web/wasm";
import { read, type Nets, type Pixels, type Run } from "../photo/ocr";

/* Runs beside the page so nothing freezes. It receives files as bytes and never touches the network. */
type Model = { id: string; model: ArrayBuffer; lex: ArrayBuffer; vocabs: ArrayBuffer[] };
type In = { n: number } & ({ op: "load"; wasm?: ArrayBuffer; models: Model[] } | { op: "translate"; path: string[]; texts: string[] } | { op: "reader"; wasm: ArrayBuffer; det: ArrayBuffer; rec: ArrayBuffer; chars: ArrayBuffer } | { op: "read"; img: Pixels });
const CONFIG = ["beam-size: 1", "normalize: 1.0", "word-penalty: 0", "cpu-threads: 0", "gemm-precision: int8shiftAlphaAll", "skip-cost: true", "alignment: soft", "quiet: true", "quiet-translation: true", "max-length-break: 128", "mini-batch-words: 1024", "workspace: 128", "max-length-factor: 2.0", ""].join("\n");

type B = Awaited<ReturnType<typeof createBergamot>>;
let b: B, service: InstanceType<B["BlockingService"]>, nets: Nets;
const models = new Map<string, InstanceType<B["TranslationModel"]>>();
const mem = (x: ArrayBuffer, align: number) => { const m = new b.AlignedMemory(x.byteLength, align); m.getByteArrayView().set(new Int8Array(x)); return m; };

async function net(x: ArrayBuffer): Promise<Run> {
  const s = await ort.InferenceSession.create(new Uint8Array(x), { executionProviders: ["wasm"] });
  return async (input, dims) => { const o = await s.run({ [s.inputNames[0]]: new ort.Tensor("float32", input, dims) }), t = o[s.outputNames[0]]; return { data: t.data as Float32Array, dims: t.dims }; };
}
async function handle(m: In): Promise<unknown> {
  switch (m.op) {
    case "load":
      if (!b) { b = await createBergamot({ wasmBinary: m.wasm! }); service = new b.BlockingService({ cacheSize: 0 }); }
      for (const x of m.models) { const v = new b.AlignedMemoryList(); x.vocabs.forEach((y) => v.push_back(mem(y, 64))); models.set(x.id, new b.TranslationModel(CONFIG, mem(x.model, 256), mem(x.lex, 64), v, null)); }
      return true;
    case "translate": {
      const input = new b.VectorString(), opts = new b.VectorResponseOptions(), [p, q] = m.path.map((id) => models.get(id)!);
      m.texts.forEach((t) => { input.push_back(t); opts.push_back({ alignment: false, html: false, qualityScores: false }); });
      const r = q ? service.translateViaPivoting(p, q, input, opts) : service.translate(p, input, opts), out = m.texts.map((_, i) => r.get(i).getTranslatedText());
      r.delete(); input.delete(); opts.delete(); return out;
    }
    case "reader":
      ort.env.wasm.numThreads = 1; ort.env.wasm.wasmBinary = m.wasm;
      nets = { det: await net(m.det), rec: await net(m.rec), chars: JSON.parse(new TextDecoder().decode(m.chars)).characters }; return true;
    case "read": return read(m.img, nets, (done, all) => postMessage({ n: m.n, progress: done / all }));
  }
}
self.onmessage = async (e: MessageEvent<In>) => { try { postMessage({ n: e.data.n, ok: await handle(e.data) }); } catch (x) { postMessage({ n: e.data.n, error: String((x as Error)?.message ?? x) }); } };
