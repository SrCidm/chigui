"use client";
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { grounding, respond } from "../engine/respond";
import { SCENES } from "../engine/data/scenes";
import { download } from "../brains/packs";
import { forTutor, improve, instant, photographed, translated, type Out } from "../lib/answer";
import { open, shots } from "../photo/photo";
import type { Pixels } from "../photo/ocr";
import { parse } from "../world/ask";
import { detect, isLang, nameOf, VOICE, type Lang } from "../world/langs";
import { strings } from "./strings";
import { dueCards, newCard } from "../engine/review";
import type { Block, Source } from "../engine/types";
import * as device from "../brains/device";
import { askCloud, cloudConfigured, wake } from "../brains/cloud";
import { history, toBlocks, type Ask } from "../brains/shared";
import { fresh, load, MAX_MSGS, save, streak, today, uid, type Settings, type State } from "../lib/state";
import { canListen, hush, listen, speak } from "../lib/voice";
import Blocks, { type Acts, type Need } from "./Blocks";
import Capybara from "./Capybara";
import Review from "./Review";
const SettingsPage = lazy(() => import("./SettingsPage")); // kept offline by the service worker, like everything else

const DEMO = process.env.NEXT_PUBLIC_DEMO === "1";
type Tab = "talk" | "scenes" | "review" | "settings";
const TABS = ["talk", "scenes", "review", "settings"] as const;
const STARTS: Record<"es" | "en", [string, string][]> = {
  en: [["How do I say “I'm broke”?", "How do I say I'm broke?"], ["Fix this: yo soy cansado", "yo soy cansado"], ["Thank you in Arabic", "How do you say thank you in Arabic?"], ["What does inshallah mean?", "What does inshallah mean?"], ["Conjugate ir", "conjugate ir"], ["Order at a tapas bar", "scene bar"]],
  es: [["¿Qué significa inshallah?", "¿Qué significa inshallah?"], ["«Resaca» en inglés", "¿Cómo se dice resaca en inglés?"], ["«Una mesa para dos» en francés", "¿Cómo se dice una mesa para dos en francés?"], ["Défense de fumer", "Défense de fumer"], ["I'm on my way", "¿Qué significa I'm on my way?"]],
};
const pixelsOf = new Map<string, Pixels>(); // while the app is open, so a photo can be read again

export default function ChiguiApp() {
  const [st, setSt] = useState<State>(() => fresh("en")), [up, setUp] = useState(false), [tab, setTab] = useState<Tab>("talk"), [input, setInput] = useState("");
  const [thinking, setThinking] = useState<Source | null>(null), [saying, setSaying] = useState(""), [mic, setMic] = useState<null | (() => void)>(null), [toast, setToast] = useState("");
  const [photo, setPhoto] = useState<{ id: string; url: string } | null>(null), [stage, setStage] = useState(""), [loading, setLoading] = useState<number | null>(null), [lastMs, setLastMs] = useState<number | null>(null), [offline, setOffline] = useState(""), [update, setUpdate] = useState<ServiceWorker | null>(null), [voiceIn, setVoiceIn] = useState(false);
  const ref = useRef(st), abort = useRef<AbortController | null>(null), end = useRef<HTMLDivElement>(null), box = useRef<HTMLInputElement>(null);
  ref.current = st;
  const set = st.settings, S = strings(set.my);

  useEffect(() => { setSt(load()); setUp(true); setVoiceIn(!DEMO && canListen()); }, []);
  useEffect(() => { if (up && !save(st)) setToast(S.noSave); }, [st, up]);
  useEffect(() => { const r = document.documentElement; if (set.theme !== "auto") r.dataset.theme = set.theme; else if (up && !DEMO) delete r.dataset.theme; }, [set.theme, up]);
  useEffect(() => { document.documentElement.lang = set.my === "es" ? "es" : "en"; }, [set.my]);
  useEffect(() => { if (tab === "talk") end.current?.scrollIntoView({ block: "end" }); }, [st.msgs.length, tab]);
  const was = useRef(false);
  useEffect(() => { const busy = !!stage; if (was.current && !busy) [...document.querySelectorAll(".msg.me")].at(-1)?.scrollIntoView({ block: "start" }); was.current = busy; }, [stage]); // long answers start at the top
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(""), 5000); return () => clearTimeout(t); }, [toast]);
  useEffect(() => { if (up && set.cloud) wake(); }, [up, set.cloud]);
  useEffect(() => { if (up && !DEMO && set.device && device.ready() !== set.device) device.install(set.device, () => {}).catch(() => setToast(S.modelFail)); }, [up, set.device]);
  useEffect(() => { // offline copy
    if (DEMO || process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").then((r) => {
      const watch = (w: ServiceWorker | null) => w?.addEventListener("statechange", () => { if (w.state === "installed" && navigator.serviceWorker.controller) setUpdate(w); });
      if (r.waiting && navigator.serviceWorker.controller) setUpdate(r.waiting);
      r.addEventListener("updatefound", () => watch(r.installing));
      return navigator.serviceWorker.ready;
    }).then(() => setOffline("yes")).catch(() => {});
  }, []);

  const patch = useCallback((f: (s: State) => State) => setSt(f), []);
  const settings = (s: Partial<Settings>) => patch((x) => ({ ...x, settings: { ...x.settings, ...s } }));
  const practised = () => patch((x) => (x.days.at(-1) === today() ? x : { ...x, days: [...x.days, today()] }));
  const say = (es: string, lang: Lang = "es") => { const again = saying === es; setSaying(es); speak(es, set.dialect, again ? 0.65 : set.rate, lang); };
  const put = (id: string, o: Out) => patch((x) => ({ ...x, msgs: x.msgs.map((m) => (m.id === id ? { ...m, blocks: o.blocks, src: o.src } : m)) }));

  /** Runs a local job into message `id`. Newer questions cancel older ones. */
  const work = async (id: string, job: () => Promise<Out | null>, text: string): Promise<Out | null> => {
    const ctl = new AbortController(); abort.current?.abort(); abort.current = ctl;
    try { const o = await job(); if (ctl.signal.aborted) return null; if (o) put(id, o); return o; }
    catch { if (!ctl.signal.aborted) put(id, { blocks: [{ t: "text", v: strings(ref.current.settings.my).failT }, { t: "options", items: [{ label: text || strings(ref.current.settings.my).again, send: text }] }], src: "core" }); return null; }
    finally { if (abort.current === ctl) setStage(""); }
  };
  const readAgain = (id: string, photoId: string, lang?: Lang) => work(id, () => photographed(photoId, pixelsOf.get(photoId)!, ref.current.settings, setStage, lang), "");
  const need = async (msg: string, b: Need) => {
    setLoading(0);
    try { await download(b.packs, setLoading); } catch { setLoading(null); return setToast(S.needFail); }
    setLoading(null);
    if (b.photo) { if (pixelsOf.has(b.photo)) await readAgain(msg, b.photo, b.lang); } else { setStage(S.translating); await work(msg, () => translated(b.retry, ref.current.settings, b.lang), b.retry); }
  };

  const send = async (raw: string) => {
    const pick = raw.match(/^lang:(\w\w):([^:]*):([\s\S]*)$/), hint = pick && isLang(pick[1]) ? pick[1] : undefined, s = ref.current, cfg = s.settings, L = strings(cfg.my);
    if (pick && hint) { const last = s.msgs.at(-1)!; if (pick[2]) return void readAgain(last.id, pick[2], hint); setStage(L.translating); return void work(last.id, () => translated(pick[3], cfg, hint), pick[3]); }
    const text = raw.trim(), shot = photo; if (!text && !shot) return;
    abort.current?.abort(); hush(); setSaying(""); setThinking(null); setStage(""); setInput(""); setPhoto(null);
    const id = uid(), t0 = performance.now(), asked = parse(text), inScene = !!s.scene && !shot;
    const label = text.match(/^scene (\w+)$/) ? SCENES.find((x) => x.id === text.slice(6))?.title ?? text : text;
    const show = (blocks: Block[], src: Source, scene?: State["scene"]) => patch((x) => ({
      ...x, scene: scene === undefined ? x.scene : scene, days: x.days.at(-1) === today() ? x.days : [...x.days, today()],
      doneScenes: x.scene && scene === null && !/^(exit|salir|quit|stop|leave)$/i.test(text) ? [...new Set([...x.doneScenes, x.scene.id])] : x.doneScenes,
      msgs: [...x.msgs, { id: uid(), me: true, blocks: [{ t: "text", v: label || L.photo }] as Block[], hadPhoto: !!shot }, { id, me: false, blocks, src }].slice(-MAX_MSGS),
    }));

    if (shot) {
      show([{ t: "photo", id: shot.id }], "local"); setStage(L.reading);
      const o = await work(id, () => photographed(shot.id, pixelsOf.get(shot.id)!, cfg, setStage), "");
      if (cfg.cloud && cloudConfigured && ref.current.msgs.some((m) => m.id === id)) await bigger(id, text || "What is in this photo? Explain it and its text.", o?.blocks ?? [{ t: "photo", id: shot.id }], shots.get(shot.id)?.url);
      return;
    }
    // 1. Instant: dictionaries and the Spanish tutor
    const quick = forTutor(text, cfg, inScene) ? null : instant(asked, cfg), found = detect(asked.text);
    const foreign = !inScene && !quick && !forTutor(text, cfg, inScene) && (cfg.my !== "en" || (asked.lang && asked.lang !== "es" && asked.lang !== "en") || (found?.sure && found.lang !== "es" && found.lang !== "en"));
    if (quick) { show(quick.blocks, quick.src); setLastMs(performance.now() - t0); if (cfg.aloud) aloud(quick.blocks, cfg); return; }
    if (foreign) { show([{ t: "text", v: "…" }], "local"); setStage(L.translating); const o = await work(id, () => translated(text, cfg), text); setLastMs(performance.now() - t0); if (o && cfg.aloud) aloud(o.blocks, cfg); return; }
    const r = respond(text, { dialect: cfg.dialect, level: cfg.level, scene: s.scene });
    setLastMs(performance.now() - t0); show(r.blocks, "core", r.scene);
    if (cfg.aloud && r.confident) aloud(r.blocks, cfg);
    if (r.confident) return;
    // 2. The tutor wasn't sure: the translator on the device, then a bigger brain if there is one
    if (parse(text).mode !== "plain" || !/^(who|when|why|write|make|create|tell)\b/i.test(text)) setStage(L.translating);
    const better = await work(id, () => improve(text, r, cfg), text);
    if (better?.src !== "local") await bigger(id, text, []);
  };
  const aloud = (b: Block[], cfg: Settings) => { const x = b.find((y): y is Extract<Block, { t: "say" }> => y.t === "say"); if (x) speak(x.es, cfg.dialect, cfg.rate, x.lang); };

  /** Optional models. `keep` stays on screen above whatever they add. */
  const bigger = async (id: string, text: string, keep: Block[], image?: string) => {
    const s = ref.current, brains: [Source, (q: Ask) => AsyncGenerator<string>][] = [];
    if (!image && device.ready()) brains.push(["device", askDeviceSafe]);
    if (s.settings.cloud && cloudConfigured) brains.push(["cloud", askCloud]);
    if (!brains.length) return;
    const ctl = new AbortController(); abort.current = ctl;
    const q: Ask = { text, history: history(s.msgs.slice(0, -2), 8), dialect: s.settings.dialect, my: s.settings.my, level: s.settings.level, facts: grounding(text, s.settings), image, signal: ctl.signal };
    for (const [src, ask] of brains) {
      let got = "", drawn = 0; setThinking(src);
      const draw = () => { const b = toBlocks(got); if (b.length) put(id, { blocks: [...keep, ...b], src }); };
      try { for await (const piece of ask(q)) { if (ctl.signal.aborted) return; got += piece; if (performance.now() - drawn > 80) { draw(); drawn = performance.now(); } } } catch {}
      if (ctl.signal.aborted) return;
      if (toBlocks(got).length) { draw(); break; }
    }
    setThinking(null);
  };
  const addPhoto = async (f: File) => { try { const { shot, pixels } = await open(f), id = uid(); shots.set(id, shot); pixelsOf.set(id, pixels); for (const old of [...pixelsOf.keys()].slice(0, -4)) pixelsOf.delete(old); setPhoto({ id, url: shot.url }); } catch { setToast(S.badImage); } };
  const askDeviceSafe = (q: Ask) => device.askDevice(q);

  const micL = set.micLang === "my" ? set.my : set.other;
  const talk = async () => {
    if (mic) return mic();
    try {
      setMic(() => () => {});
      const stop = await listen(micL === "es" && set.dialect === "latam" ? "es-MX" : VOICE[micL], {
        text: (t, final) => { setInput(t); if (final) { setMic(null); send(t); } },
        end: (err) => { setMic(null); if (err && err !== "aborted" && err !== "no-speech") setToast(err === "not-allowed" ? S.micBlocked : S.micNet); },
      });
      setMic(() => stop);
    } catch { setMic(null); setToast(S.micFail); }
  };
  const saveCard = (es: string, en: string, lang?: Lang) => { patch((x) => (x.deck.some((c) => c.es === es) ? x : { ...x, deck: [...x.deck, newCard(es, en, Date.now(), lang)] })); setToast(S.savedToast); };
  const acts = (live: boolean, msg = ""): Acts => ({ S, my: set.my, need: (b) => need(msg, b), loading, say, saying, save: saveCard, saved: (es) => st.deck.some((c) => c.es === es), send, hide: set.level === "advanced", live });
  const due = dueCards(st.deck).length, run = streak(st.days), scene = SCENES.find((s) => s.id === st.scene?.id);
  const play = (id: string) => { setTab("talk"); send(`scene ${id}`); };

  return (
    <div className="app">
      <header>
        <strong className="logo">Chigui</strong>
        <nav aria-label="Sections">{TABS.map((t) => <button key={t} aria-current={tab === t ? "page" : undefined} onClick={() => { hush(); setTab(t); }}>{S[t]}{t === "review" && due > 0 && <span className="count" aria-label={`${due} due`}>{due}</span>}</button>)}</nav>
        <span className="run">{run > 1 ? `${S.streak(run)}` : ""}</span>
      </header>
      {tab === "talk" && <>
        <main className="chat">
          <div className="log" role="log" aria-live="polite">
            {up && !st.msgs.length && <div className="hello"><h1>{S.hello}</h1><p>{S.helloSub}</p>
              <div className="row opts">{STARTS[set.my === "es" ? "es" : "en"].map(([l, s]) => <button key={l} className="chip" onClick={() => send(s)}>{l}</button>)}</div></div>}
            {st.msgs.map((m, i) => m.me ? <div key={m.id} className="msg me"><Blocks blocks={m.blocks} a={acts(false)} /></div>
              : <div key={m.id} className="msg"><Blocks blocks={m.blocks} a={acts(i === st.msgs.length - 1, m.id)} />{m.src && m.src !== "core" && <small className="src">{m.src === "local" ? (m.blocks.some((b) => b.t === "say" || b.t === "lines") ? S.machine : "") : m.src === "device" ? S.aiDevice : S.aiCloud}</small>}</div>)}
            {(stage || thinking) && <p className="wait">{stage || (thinking === "device" ? S.thinking : S.cloudMore)}</p>}
            <div ref={end} className="end" />
          </div>
        </main>
        <div className="water">
          <Capybara busy={!!thinking || !!stage || !!mic || loading !== null} />
          <svg className="wave" viewBox="0 0 1200 24" preserveAspectRatio="none" aria-hidden="true"><path d="M0 24V12c50-12 100-12 150 0s100 12 150 0 100-12 150 0 100 12 150 0 100-12 150 0 100 12 150 0 100-12 150 0 100 12 150 0v12z" /></svg>
          <form onSubmit={(e) => { e.preventDefault(); send(input); }}>
            {scene && <p className="scene"><span>{scene.title}: {st.scene!.turn + 1} {S.of} {scene.turns.length}</span><button type="button" onClick={() => send("hint")}>{S.hint}</button><button type="button" onClick={() => send("exit")}>{S.leave}</button></p>}
            {photo && <p className="scene"><img src={photo.url} alt={S.yourPhoto} /><button type="button" onClick={() => setPhoto(null)}>{S.removePhoto}</button></p>}
            <div className="bar">
              {voiceIn && <button type="button" className={mic ? "ico on" : "ico"} onClick={talk} aria-label={mic ? S.micStop : S.micSpeak(nameOf(micL, set.my))}><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" /><path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg></button>}
              {voiceIn && <button type="button" className="ico lang" onClick={() => settings({ micLang: set.micLang === "my" ? "other" : "my" })} aria-label={S.micLang(nameOf(micL, set.my))}>{micL.toUpperCase()}</button>}
              {!scene && <label className="ico" title={S.photo}><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 7h3l2-2.5h6L17 7h3v12H4z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /><circle cx="12" cy="12.8" r="3.3" fill="currentColor" /></svg><input type="file" accept="image/*" aria-label={S.photo} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) addPhoto(f); }} /></label>}
              <input id="say" ref={box} value={input} onChange={(e) => setInput(e.target.value)} placeholder={mic ? S.listening : scene ? S.answerEs : photo ? S.photo : S.ask} aria-label={S.message} autoComplete="off" maxLength={600} enterKeyHint="send" />
              <button className="send" type="submit" disabled={!input.trim() && !photo}>{S.send}</button>
            </div>
          </form>
        </div>
      </>}
      {tab === "scenes" && <main className="scroll"><section className="page"><h1>{S.pick}</h1><p>{S.pickSub}</p>
        <ul className="scenes">{SCENES.map((s) => <li key={s.id}><button onClick={() => play(s.id)}><b>{s.title}</b><span>{s.who}</span><small>{S.levels[s.level]}{st.doneScenes.includes(s.id) ? `, ${S.done}` : ""}</small></button></li>)}</ul></section></main>}
      {tab === "review" && <main className="scroll"><Review S={S} my={set.my} deck={st.deck} setDeck={(f) => patch((x) => ({ ...x, deck: f(x.deck) }))} say={say} practised={practised} /></main>}
      {tab === "settings" && <main className="scroll"><Suspense><SettingsPage S={S} state={st} set={settings} replace={(s) => setSt(s)} offline={offline && S.offline} lastMs={lastMs} /></Suspense></main>}
      <div className="toasts" role="status">{update && <p>{S.update} <button onClick={() => { navigator.serviceWorker.addEventListener("controllerchange", () => location.reload(), { once: true }); update.postMessage("update"); }}>{S.updateGo}</button></p>}{toast && <p>{toast}</p>}</div>
    </div>
  );
}
