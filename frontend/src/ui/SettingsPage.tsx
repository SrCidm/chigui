import { useEffect, useState, type ReactNode } from "react";
import * as device from "../brains/device";
import { cloudConfigured, signIn, signOut } from "../brains/cloud";
import { fresh, repair, today, type Settings, type State } from "../lib/state";
import { speak } from "../lib/voice";

const DEMO = process.env.NEXT_PUBLIC_DEMO === "1";
function Pick<T extends string | number>({ label, value, items, on }: { label: string; value: T; items: [T, string][]; on(v: T): void }) {
  return <fieldset><legend>{label}</legend><div className="seg">{items.map(([v, l]) => <label key={v}><input type="radio" name={label} checked={value === v} onChange={() => on(v)} /><span>{l}</span></label>)}</div></fieldset>;
}
export default function SettingsPage({ state, set, replace, offline, lastMs }: { state: State; set(s: Partial<Settings>): void; replace(s: State): void; offline: string; lastMs: number | null }) {
  const s = state.settings, [gpu, setGpu] = useState<boolean | null>(null), [load, setLoad] = useState<{ id: string; p: number } | null>(null), [note, setNote] = useState(""), [sure, setSure] = useState(false), [, redraw] = useState(0);
  useEffect(() => { device.supported().then(setGpu); }, []);
  const install = async (id: string) => {
    setNote(""); setLoad({ id, p: 0 });
    try { await device.install(id, (p) => setLoad({ id, p })); set({ device: id }); } catch { setNote("The model didn't load. Check your connection and free space, then try again. Everything else keeps working."); }
    setLoad(null);
  };
  const toggleCloud = async (on: boolean) => {
    setNote("");
    if (!on) { set({ cloud: false }); return void signOut().catch(() => {}); }
    try { await signIn(); set({ cloud: true }); } catch { setNote("Sign-in didn't finish, so cloud answers stay off."); }
  };
  const Row = ({ children }: { children: ReactNode }) => <div className="brain">{children}</div>;
  return (
    <section className="page settings">
      <h1>Settings</h1>
      <Pick label="Spanish from" value={s.dialect} items={[["spain", "Spain"], ["mexico", "Mexico"]]} on={(dialect) => set({ dialect })} />
      <Pick label="English translations" value={s.level} items={[["beginner", "Always show"], ["advanced", "Hide until I tap"]]} on={(level) => set({ level })} />
      <Pick label="Voice speed" value={s.rate} items={[[0.75, "Slow"], [1, "Normal"], [1.2, "Fast"]]} on={(rate) => { set({ rate }); speak("Así hablo yo", s.dialect, rate); }} />
      <Pick label="Read answers aloud" value={s.aloud ? "on" : "off"} items={[["off", "Off"], ["on", "On"]]} on={(v) => set({ aloud: v === "on" })} />
      <Pick label="Theme" value={s.theme} items={[["auto", "Auto"], ["light", "Day"], ["dark", "Night"]]} on={(theme) => set({ theme })} />

      <h2>Where answers come from</h2>
      <Row><div><b>Built in</b><p>Always on, needs no internet.{lastMs !== null && ` Last answer took ${lastMs < 1 ? "under 1" : Math.round(lastMs)} ms.`}</p></div><span className="tag">On</span></Row>
      {!DEMO && <>
        {device.MODELS.map((m) => <Row key={m.id}><div><b>{m.name} AI on this device</b><p>{m.detail} Downloads once, then works offline. It can make mistakes.</p>{load?.id === m.id && <progress value={load.p} max={1} aria-label="Download progress" />}</div>
          {gpu === false ? <span className="tag">Not supported here</span> : device.ready() === m.id || s.device === m.id ? <button className="chip" disabled={!!load} onClick={async () => { await device.remove(m.id).catch(() => {}); set({ device: "" }); redraw((x) => x + 1); }}>Remove</button> : <button className="chip" disabled={!!load || gpu === null} onClick={() => install(m.id)}>{load?.id === m.id ? `${Math.round(load.p * 100)}%` : "Download"}</button>}
        </Row>)}
        <Row><div><b>Cloud AI</b><p>{cloudConfigured ? "For open questions and photos. Needs internet and a Google sign-in, and sends your question to Google Gemini." : "Not set up in this build."}</p></div>{cloudConfigured && <button className="chip" onClick={() => toggleCloud(!s.cloud)}>{s.cloud ? "Turn off" : "Turn on"}</button>}</Row>
      </>}
      {DEMO && <p>The installed app also has optional AI models. This preview runs on the built-in tutor alone.</p>}
      <p role="status">{note}</p>

      <h2>Your data</h2>
      <p>Everything stays in this browser. {offline}</p>
      <div className="row">
        {!DEMO && <button className="chip" onClick={() => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(state)], { type: "application/json" })); a.download = `chigui-${today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }}>Save a backup</button>}
        {!DEMO && <label className="chip file">Restore a backup<input type="file" accept="application/json" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; try { const x = JSON.parse(await f.text()); if (x?.v !== 2) throw 0; replace(repair(x)); setNote("Backup restored."); } catch { setNote("That file isn't a Chigui backup."); } }} /></label>}
        <button className="chip" onClick={() => (sure ? (replace({ ...fresh(), settings: s }), setSure(false)) : setSure(true))} onBlur={() => setSure(false)}>{sure ? "Tap again to erase it all" : "Erase chats and phrases"}</button>
      </div>
    </section>
  );
}
