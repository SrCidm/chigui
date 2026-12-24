import { useState } from "react";
import type { Block } from "../engine/types";

export interface Acts { say(es: string): void; saying: string; save(es: string, en: string): void; saved(es: string): boolean; send(t: string): void; hideEnglish: boolean; live: boolean }

const Speaker = () => <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9.5v5h3.5L13 19V5L7.5 9.5z" fill="currentColor" /><path d="M16 9a4.5 4.5 0 010 6M18.5 6.5a8 8 0 010 11" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>;

function Say({ b, a }: { b: Extract<Block, { t: "say" }>; a: Acts }) {
  const [shown, show] = useState(false), saved = a.saved(b.es), hidden = a.hideEnglish && !shown;
  return (
    <div className="say">
      <p className="es" lang="es">{b.es}</p>
      {b.en && (hidden ? <button className="link" onClick={() => show(true)}>Show English</button> : <p className="en">{b.en}</p>)}
      <div className="row">
        <button className="chip" onClick={() => a.say(b.es)} aria-label={`Listen to ${b.es}`}><Speaker />{a.saying === b.es ? "Slower" : "Listen"}</button>
        {b.en && <button className="chip" disabled={saved} onClick={() => a.save(b.es, b.en!)}>{saved ? "Saved" : "Save to review"}</button>}
      </div>
    </div>
  );
}
export default function Blocks({ blocks, a }: { blocks: Block[]; a: Acts }) {
  return <>{blocks.map((b, i) => {
    switch (b.t) {
      case "text": return <p key={i} className="txt">{b.v}</p>;
      case "say": return <Say key={i} b={b} a={a} />;
      case "fix": return <div key={i} className="fix"><p><del>{b.before}</del> <ins lang="es">{b.after}</ins></p><p>{b.why}</p></div>;
      case "table": return <table key={i}>{b.title && <caption>{b.title}</caption>}<tbody>{b.rows.map((r, j) => <tr key={j}><th scope="row">{r[0]}</th><td>{r[1]}</td></tr>)}</tbody></table>;
      case "options": return a.live ? <div key={i} className="row opts">{b.items.map((o) => <button key={o.label} className="chip" onClick={() => a.send(o.send)}>{o.label}</button>)}</div> : null;
    }
  })}</>;
}
