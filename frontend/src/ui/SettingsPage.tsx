import { useEffect, useState } from "react";
import * as device from "../brains/device";
import { cloudConfigured, signIn, signOut } from "../brains/cloud";
import { readerPacks } from "../brains/local";
import { download, has, megabytes, missing, offered, remove } from "../brains/packs";
import { fresh, repair, today, type Settings, type State } from "../lib/state";
import { speak } from "../lib/voice";
import { LANGS, nameOf, NATIVE, type Lang } from "../world/langs";
import type { Strings } from "./strings";

const DEMO = process.env.NEXT_PUBLIC_DEMO === "1";
function Pick<V extends string | number>({ label, note, value, items, on }: { label: string; note?: string; value: V; items: [V, string][]; on(v: V): void }) {
  return <fieldset><legend>{label}</legend>{note && <p className="note">{note}</p>}<div className="seg">{items.map(([v, l]) => <label key={v}><input type="radio" name={label} checked={value === v} onChange={() => on(v)} /><span>{l}</span></label>)}</div></fieldset>;
}
const Choose = ({ id, label, value, skip, on }: { id: string; label: string; value: Lang; skip?: Lang; on(l: Lang): void }) => <p className="choose"><label htmlFor={id}>{label}</label><select id={id} value={value} onChange={(e) => on(e.target.value as Lang)}>{LANGS.filter((l) => l !== skip).map((l) => <option key={l} value={l}>{NATIVE[l]}</option>)}</select></p>;

/** One row per language, both directions together, because nobody thinks in "es-en" and "en-es". */
function Packs({ S, my }: { S: Strings; my: Lang }) {
  const rows = [{ id: "photos", name: S.photos, ids: readerPacks }, ...LANGS.filter((l) => l !== "en").map((l) => ({ id: l as string, name: nameOf(l, my).replace(/^./, (c) => c.toUpperCase()), ids: [`${l}-en`, `en-${l}`] }))];
  const [ok, setOk] = useState<Record<string, boolean>>({}), [busy, setBusy] = useState<{ id: string; p: number } | null>(null), [err, setErr] = useState("");
  const look = async () => { const o: Record<string, boolean> = {}; for (const r of rows) o[r.id] = (await Promise.all(r.ids.map(has))).every(Boolean); setOk(o); };
  useEffect(() => { look(); }, []); // eslint-disable-line
  const get = async (r: (typeof rows)[number]) => { setErr(""); setBusy({ id: r.id, p: 0 }); try { await download(await missing(r.id === "photos" ? r.ids : ["engine", ...r.ids]), (p) => setBusy({ id: r.id, p })); } catch { setErr(S.needFail); } setBusy(null); look(); };
  return <>
    <h2>{S.packs}</h2><p>{S.packsSub}</p>
    <ul className="packs">{rows.map((r) => <li key={r.id}><span><b>{r.name}</b><small>{ok[r.id] ? S.ready : `${megabytes(r.ids)} MB`}</small></span>
      {!r.ids.every(offered) ? <small>{S.unavailable}</small> : ok[r.id] ? <button className="link" onClick={async () => { for (const id of r.ids) await remove(id); look(); }} aria-label={`${S.remove}: ${r.name}`}>{S.remove}</button> : <button className="chip" disabled={!!busy} onClick={() => get(r)} aria-label={`${S.download}: ${r.name}`}>{busy?.id === r.id ? `${Math.round(busy.p * 100)}%` : S.download}</button>}</li>)}</ul>
    <p role="status">{err}</p>
  </>;
}
export default function SettingsPage({ S, state, set, replace, offline, lastMs }: { S: Strings; state: State; set(s: Partial<Settings>): void; replace(s: State): void; offline: string; lastMs: number | null }) {
  const s = state.settings, [gpu, setGpu] = useState<boolean | null>(null), [load, setLoad] = useState<{ id: string; p: number } | null>(null), [note, setNote] = useState(""), [sure, setSure] = useState(false), [, redraw] = useState(0);
  useEffect(() => { device.supported().then(setGpu); }, []);
  const install = async (id: string) => { setNote(""); setLoad({ id, p: 0 }); try { await device.install(id, (p) => setLoad({ id, p })); set({ device: id }); } catch { setNote(S.modelFail); } setLoad(null); };
  const toggleCloud = async (on: boolean) => { setNote(""); if (!on) { set({ cloud: false }); return void signOut().catch(() => {}); } try { await signIn(); set({ cloud: true }); } catch { setNote(S.signFail); } };
  return (
    <section className="page settings">
      <h1>{S.settings}</h1>
      <Choose id="my" label={S.my} value={s.my} on={(my) => set({ my, other: s.other === my ? (my === "es" ? "en" : "es") : s.other })} />
      <Choose id="other" label={S.other} value={s.other} skip={s.my} on={(other) => set({ other })} />
      <Pick label={S.spanish} note={S.spanishSub} value={s.dialect} items={[["spain", S.spain], ["latam", S.la]]} on={(dialect) => set({ dialect })} />
      <Pick label={S.meanings} value={s.level} items={[["beginner", S.always], ["advanced", S.tap]]} on={(level) => set({ level })} />
      <Pick label={S.speed} value={s.rate} items={[[0.75, S.slow], [1, S.normal], [1.2, S.fast]]} on={(rate) => { set({ rate }); speak("Así hablo yo", s.dialect, rate); }} />
      <Pick label={S.aloud} value={s.aloud ? "on" : "off"} items={[["off", S.off], ["on", S.on]]} on={(v) => set({ aloud: v === "on" })} />
      <Pick label={S.theme} value={s.theme} items={[["auto", S.auto], ["light", S.day], ["dark", S.night]]} on={(theme) => set({ theme })} />
      <Packs S={S} my={s.my} key={s.my} />
      <h2>{S.answers}</h2>
      <div className="brain"><div><b>{S.builtin}</b><p>{S.builtinSub}{lastMs !== null && ` ${S.took(lastMs < 1 ? S.under1 : String(Math.round(lastMs)))}`}</p></div><span className="tag">{S.on}</span></div>
      {!DEMO && <>
        {device.MODELS.map((m) => <div className="brain" key={m.id}><div><b>{S.model(m.name)}</b><p>{m.detail} {S.modelSub}</p>{load?.id === m.id && <progress value={load.p} max={1} aria-label={S.download} />}</div>
          {gpu === false ? <span className="tag">{S.noGpu}</span> : device.ready() === m.id || s.device === m.id ? <button className="chip" disabled={!!load} onClick={async () => { await device.remove(m.id).catch(() => {}); set({ device: "" }); redraw((x) => x + 1); }}>{S.remove}</button> : <button className="chip" disabled={!!load || gpu === null} onClick={() => install(m.id)}>{load?.id === m.id ? `${Math.round(load.p * 100)}%` : S.download}</button>}
        </div>)}
        <div className="brain"><div><b>{S.cloud}</b><p>{cloudConfigured ? S.cloudSub : S.cloudNone}</p></div>{cloudConfigured && <button className="chip" onClick={() => toggleCloud(!s.cloud)}>{s.cloud ? S.turnOff : S.turnOn}</button>}</div>
      </>}
      {DEMO && <p>{S.demo}</p>}
      <p role="status">{note}</p>
      <h2>{S.data}</h2>
      <p>{S.dataSub} {offline}</p>
      <div className="row">
        {!DEMO && <button className="chip" onClick={() => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(state)], { type: "application/json" })); a.download = `chigui-${today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }}>{S.backup}</button>}
        {!DEMO && <label className="chip file">{S.restore}<input type="file" accept="application/json" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; try { const x = JSON.parse(await f.text()); if (x?.v !== 2) throw 0; replace(repair(x)); setNote(S.restored); } catch { setNote(S.badBackup); } }} /></label>}
        <button className="chip" onClick={() => (sure ? (replace({ ...fresh(), settings: s }), setSure(false)) : setSure(true))} onBlur={() => setSure(false)}>{sure ? S.sure : S.erase}</button>
      </div>
    </section>
  );
}
