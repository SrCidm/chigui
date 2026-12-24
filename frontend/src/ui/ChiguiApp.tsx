"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { grounding, respond, spoken } from "../engine/respond";
import { SCENES } from "../engine/data/scenes";
import { dueCards, newCard } from "../engine/review";
import type { Block, Source } from "../engine/types";
import * as device from "../brains/device";
import { askCloud, cloudConfigured, wake } from "../brains/cloud";
import { history, toBlocks, type Ask } from "../brains/shared";
import { fresh, load, MAX_MSGS, save, streak, today, uid, type Settings, type State } from "../lib/state";
import { canListen, hush, listen, speak } from "../lib/voice";
import Blocks, { type Acts } from "./Blocks";
import Capybara from "./Capybara";
import Review from "./Review";
import SettingsPage from "./SettingsPage";

const DEMO = process.env.NEXT_PUBLIC_DEMO === "1";
type Tab = "talk" | "scenes" | "review" | "settings";
const TABS: [Tab, string][] = [["talk", "Talk"], ["scenes", "Scenes"], ["review", "Review"], ["settings", "Settings"]];
const STARTS: [string, string][] = [["How do I say “I'm broke”?", "How do I say I'm broke?"], ["Fix this: yo soy cansado", "yo soy cansado"], ["What does sobremesa mean?", "What does sobremesa mean?"], ["I want to buy a red shirt", "How do I say I want to buy a red shirt?"], ["Conjugate ir", "conjugate ir"], ["Order at a tapas bar", "scene bar"]];

async function shrink(f: File): Promise<string> {
  const b = await createImageBitmap(f), k = Math.min(1, 1024 / Math.max(b.width, b.height)), c = document.createElement("canvas");
  c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext("2d")!.drawImage(b, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.8);
}

export default function ChiguiApp() {
  const [st, setSt] = useState<State>(fresh), [up, setUp] = useState(false), [tab, setTab] = useState<Tab>("talk"), [input, setInput] = useState("");
  const [thinking, setThinking] = useState<Source | null>(null), [saying, setSaying] = useState(""), [mic, setMic] = useState<null | (() => void)>(null), [toast, setToast] = useState("");
  const [photo, setPhoto] = useState(""), [lastMs, setLastMs] = useState<number | null>(null), [offline, setOffline] = useState(""), [update, setUpdate] = useState<ServiceWorker | null>(null), [voiceIn, setVoiceIn] = useState(false);
  const ref = useRef(st), abort = useRef<AbortController | null>(null), end = useRef<HTMLDivElement>(null), box = useRef<HTMLInputElement>(null);
  ref.current = st;
  const set = st.settings;

  useEffect(() => { setSt(load()); setUp(true); setVoiceIn(!DEMO && canListen()); }, []);
  useEffect(() => { if (up && !save(st)) setToast("This browser won't let me save. Your chat will be gone when you close it."); }, [st, up]);
  useEffect(() => { const r = document.documentElement; if (set.theme !== "auto") r.dataset.theme = set.theme; else if (up && !DEMO) delete r.dataset.theme; }, [set.theme, up]);
  useEffect(() => { if (tab === "talk") end.current?.scrollIntoView({ block: "end" }); }, [st.msgs.length, tab]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(""), 5000); return () => clearTimeout(t); }, [toast]);
  useEffect(() => { if (up && set.cloud) wake(); }, [up, set.cloud]);
  useEffect(() => { if (up && !DEMO && set.device && device.ready() !== set.device) device.install(set.device, () => {}).catch(() => setToast("The AI on this device didn't start. The built-in tutor has you covered.")); }, [up, set.device]);
  useEffect(() => { // offline copy
    if (DEMO || process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").then((r) => {
      const watch = (w: ServiceWorker | null) => w?.addEventListener("statechange", () => { if (w.state === "installed" && navigator.serviceWorker.controller) setUpdate(w); });
      if (r.waiting && navigator.serviceWorker.controller) setUpdate(r.waiting);
      r.addEventListener("updatefound", () => watch(r.installing));
      return navigator.serviceWorker.ready;
    }).then(() => setOffline("Chigui is saved on this device and opens without internet.")).catch(() => {});
  }, []);

  const patch = useCallback((f: (s: State) => State) => setSt(f), []);
  const settings = (s: Partial<Settings>) => patch((x) => ({ ...x, settings: { ...x.settings, ...s } }));
  const practised = () => patch((x) => (x.days.at(-1) === today() ? x : { ...x, days: [...x.days, today()] }));
  const say = (es: string) => { const again = saying === es; setSaying(es); speak(es, set.dialect, again ? 0.65 : set.rate); };

  const send = async (raw: string) => {
    const text = raw.trim(), image = photo; if (!text && !image) return;
    abort.current?.abort(); hush(); setSaying(""); setThinking(null); setInput(""); setPhoto("");
    const s = ref.current, t0 = performance.now();
    const r = respond(text || "photo", { dialect: s.settings.dialect, level: s.settings.level, scene: s.scene });
    setLastMs(performance.now() - t0);
    const id = uid(), label = text.match(/^scene (\w+)$/) ? SCENES.find((x) => x.id === text.slice(6))?.title ?? text : text;
    const blocks: Block[] = image ? [{ t: "text", v: "Looking at your photo…" }] : r.blocks;
    patch((x) => ({
      ...x, scene: r.scene === undefined ? x.scene : r.scene, days: x.days.at(-1) === today() ? x.days : [...x.days, today()],
      doneScenes: x.scene && r.scene === null && !/^(exit|salir|quit|stop|leave)$/i.test(text) ? [...new Set([...x.doneScenes, x.scene.id])] : x.doneScenes,
      msgs: [...x.msgs, { id: uid(), me: true, blocks: [{ t: "text", v: label || "What's in this photo?" }] as Block[], hadPhoto: !!image }, { id, me: false, blocks, src: "core" as Source }].slice(-MAX_MSGS),
    }));
    if (s.settings.aloud && r.confident) { const v = spoken(r.blocks); if (v) speak(v, s.settings.dialect, s.settings.rate); }

    // The answer is already on screen. If the core wasn't sure, a bigger brain may improve it, in order: device, cloud.
    if (r.confident && !image) return;
    const brains: [Source, (q: Ask) => AsyncGenerator<string>][] = [];
    if (!image && device.ready()) brains.push(["device", askDeviceSafe]);
    if (s.settings.cloud && cloudConfigured) brains.push(["cloud", askCloud]);
    const ctl = new AbortController(); abort.current = ctl;
    const q: Ask = { text: text || "What's in this photo? Teach me the Spanish words.", history: history(s.msgs, 8), dialect: s.settings.dialect, level: s.settings.level, facts: grounding(text, s.settings), image: image || undefined, signal: ctl.signal };
    for (const [src, ask] of brains) {
      let got = "", drawn = 0; setThinking(src);
      const draw = () => { const b = toBlocks(got); if (b.length) patch((x) => ({ ...x, msgs: x.msgs.map((m) => (m.id === id ? { ...m, blocks: b, src } : m)) })); };
      try {
        for await (const piece of ask(q)) { if (ctl.signal.aborted) return; got += piece; if (performance.now() - drawn > 80) { draw(); drawn = performance.now(); } }
        if (ctl.signal.aborted) return;
        if (toBlocks(got).length) { draw(); setThinking(null); return; }
      } catch { if (ctl.signal.aborted) return; if (toBlocks(got).length) { draw(); setThinking(null); return; } }
    }
    setThinking(null);
    if (image) patch((x) => ({ ...x, msgs: x.msgs.map((m) => (m.id === id ? { ...m, blocks: [{ t: "text", v: "I couldn't reach the cloud, and photos need it. Tell me in words what's in it and I'll help." }] } : m)) }));
  };
  const askDeviceSafe = (q: Ask) => device.askDevice(q);

  const talk = async () => {
    if (mic) return mic();
    try {
      setMic(() => () => {});
      const stop = await listen(set.micLang === "en" ? "en-US" : set.dialect === "mexico" ? "es-MX" : "es-ES", {
        text: (t, final) => { setInput(t); if (final) { setMic(null); send(t); } },
        end: (err) => { setMic(null); if (err && err !== "aborted" && err !== "no-speech") setToast(err === "not-allowed" ? "The microphone is blocked. Allow it in your browser's site settings." : "Voice typing needs internet in this browser. You can still type."); },
      });
      setMic(() => stop);
    } catch { setMic(null); setToast("Voice typing didn't start. You can still type."); }
  };
  const saveCard = (es: string, en: string) => { patch((x) => (x.deck.some((c) => c.es === es) ? x : { ...x, deck: [...x.deck, newCard(es, en)] })); setToast("Saved to review"); };
  const acts = (live: boolean): Acts => ({ say, saying, save: saveCard, saved: (es) => st.deck.some((c) => c.es === es), send, hideEnglish: set.level === "advanced", live });
  const due = dueCards(st.deck).length, run = streak(st.days), scene = SCENES.find((s) => s.id === st.scene?.id);
  const play = (id: string) => { setTab("talk"); send(`scene ${id}`); };

  return (
    <div className="app">
      <header>
        <strong className="logo">Chigui</strong>
        <nav aria-label="Sections">{TABS.map(([t, l]) => <button key={t} aria-current={tab === t ? "page" : undefined} onClick={() => { hush(); setTab(t); }}>{l}{t === "review" && due > 0 && <span className="count" aria-label={`${due} due`}>{due}</span>}</button>)}</nav>
        <span className="run">{run > 1 ? `${run} days in a row` : ""}</span>
      </header>
      {tab === "talk" && <>
        <main className="chat">
          <div className="log" role="log" aria-live="polite">
            {up && !st.msgs.length && <div className="hello"><h1>Spanish the way people really say it</h1><p>Ask in English, or write Spanish and I'll fix it. No account, no waiting, no internet needed.</p>
              <div className="row opts">{STARTS.map(([l, s]) => <button key={l} className="chip" onClick={() => send(s)}>{l}</button>)}</div></div>}
            {st.msgs.map((m, i) => m.me ? <div key={m.id} className="msg me">{m.hadPhoto && <small>Photo</small>}<Blocks blocks={m.blocks} a={acts(false)} /></div>
              : <div key={m.id} className="msg"><Blocks blocks={m.blocks} a={acts(i === st.msgs.length - 1)} />{m.src && m.src !== "core" && <small className="src">{m.src === "device" ? "AI on this device" : "Cloud AI"}. It can be wrong.</small>}</div>)}
            {thinking && <p className="wait">{thinking === "device" ? "Thinking it over on your device" : "Asking the cloud for more"}</p>}
            <div ref={end} className="end" />
          </div>
        </main>
        <div className="water">
          <Capybara busy={!!thinking || !!mic} />
          <svg className="wave" viewBox="0 0 1200 24" preserveAspectRatio="none" aria-hidden="true"><path d="M0 24V12c50-12 100-12 150 0s100 12 150 0 100-12 150 0 100 12 150 0 100-12 150 0 100 12 150 0 100-12 150 0 100 12 150 0v12z" /></svg>
          <form onSubmit={(e) => { e.preventDefault(); send(input); }}>
            {scene && <p className="scene"><span>{scene.title}: {st.scene!.turn + 1} of {scene.turns.length}</span><button type="button" onClick={() => send("hint")}>Hint</button><button type="button" onClick={() => send("exit")}>Leave</button></p>}
            {photo && <p className="scene"><img src={photo} alt="Your photo" /><button type="button" onClick={() => setPhoto("")}>Remove photo</button></p>}
            <div className="bar">
              {voiceIn && <button type="button" className={mic ? "ico on" : "ico"} onClick={talk} aria-label={mic ? "Stop listening" : `Speak in ${set.micLang === "es" ? "Spanish" : "English"}`}><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" /><path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg></button>}
              {voiceIn && <button type="button" className="ico lang" onClick={() => settings({ micLang: set.micLang === "es" ? "en" : "es" })} aria-label={`Microphone language: ${set.micLang === "es" ? "Spanish" : "English"}. Change it`}>{set.micLang === "es" ? "ES" : "EN"}</button>}
              {set.cloud && cloudConfigured && <label className="ico" aria-label="Add a photo"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 7h3l2-2.5h6L17 7h3v12H4z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /><circle cx="12" cy="12.8" r="3.3" fill="currentColor" /></svg><input type="file" accept="image/*" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) try { setPhoto(await shrink(f)); } catch { setToast("I can't open that image. Try a JPEG or PNG."); } }} /></label>}
              <input id="say" ref={box} value={input} onChange={(e) => setInput(e.target.value)} placeholder={mic ? "Listening" : scene ? "Answer in Spanish" : "Ask me anything"} aria-label="Message" autoComplete="off" maxLength={600} enterKeyHint="send" />
              <button className="send" type="submit" disabled={!input.trim() && !photo}>Send</button>
            </div>
          </form>
        </div>
      </>}
      {tab === "scenes" && <main className="scroll"><section className="page"><h1>Pick a scene</h1><p>Five lines each. I play everyone else and fix your Spanish as we go.</p>
        <ul className="scenes">{SCENES.map((s) => <li key={s.id}><button onClick={() => play(s.id)}><b>{s.title}</b><span>{s.who}</span><small>{["", "First steps", "Getting around", "Holding your own"][s.level]}{st.doneScenes.includes(s.id) ? ", done" : ""}</small></button></li>)}</ul></section></main>}
      {tab === "review" && <main className="scroll"><Review deck={st.deck} setDeck={(f) => patch((x) => ({ ...x, deck: f(x.deck) }))} say={say} practised={practised} /></main>}
      {tab === "settings" && <main className="scroll"><SettingsPage state={st} set={settings} replace={(s) => setSt(s)} offline={offline} lastMs={lastMs} /></main>}
      <div className="toasts" role="status">{update && <p>New version ready <button onClick={() => { navigator.serviceWorker.addEventListener("controllerchange", () => location.reload(), { once: true }); update.postMessage("update"); }}>Update</button></p>}{toast && <p>{toast}</p>}</div>
    </div>
  );
}
