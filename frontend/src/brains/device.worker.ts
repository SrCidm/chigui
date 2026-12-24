import { WebWorkerMLCEngineHandler } from "@mlc-ai/web-llm";
const h = new WebWorkerMLCEngineHandler();
self.onmessage = (m: MessageEvent) => h.onmessage(m);
