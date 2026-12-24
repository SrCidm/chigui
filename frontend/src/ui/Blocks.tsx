import { useState } from "react";
import type { Block } from "../engine/types";
import type { Lang } from "../world/langs";
import { shots } from "../photo/photo";
import type { Strings } from "./strings";

export type Need = Extract<Block, { t: "need" }>;
export interface Acts { S: Strings; my: Lang; say(es: string, lang?: Lang): void; saying: string; save(es: string, en: string, lang?: Lang): void; saved(es: string): boolean; send(t: string): void; need(b: Need): void; loading: number | null; hide: boolean; live: boolean }

const Speaker = () => <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9.5v5h3.5L13 19V5L7.5 9.5z" fill="currentColor" /><path d="M16 9a4.5 4.5 0 010 6M18.5 6.5a8 8 0 010 11" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>;

function Say({ b, a }: { b: Extract<Block, { t: "say" }>; a: Acts }) {
  const [shown, show] = useState(false), saved = a.saved(b.es), hidden = a.hide && !shown;
  return (
    <div className="say">
      <p className="es" lang={b.lang ?? "es"} dir="auto">{b.es}</p>
      {b.en && (hidden ? <button className="link" onClick={() => show(true)}>{a.S.showMeaning}</button> : <p className="en" lang={a.my} dir="auto">{b.en}</p>)}
      <div className="row">
        <button className="chip" onClick={() => a.say(b.es, b.lang)} aria-label={`${a.S.listen}: ${b.es}`}><Speaker />{a.saying === b.es ? a.S.slower : a.S.listen}</button>
        {b.en && <button className="chip" disabled={saved} onClick={() => a.save(b.es, b.en!, b.lang)}>{saved ? a.S.saved : a.S.save}</button>}
      </div>
    </div>
  );
}
/** The translation drawn on top of the photo, following the tilt of each line. */
function Photo({ id, S }: { id: string; S: Strings }) {
  const [over, setOver] = useState(true), shot = shots.get(id); if (!shot) return null;
  return (
    <figure className="shot">
      <svg viewBox={`0 0 ${shot.width} ${shot.height}`} role="img" aria-label={S.yourPhoto}>
        <image href={shot.url} width={shot.width} height={shot.height} />
        {over && shot.lines?.map(({ box: b, text }, i) => { const size = Math.min(b.h * 0.74, (b.w * 0.96) / Math.max(1, text.length * 0.52)); return (
          <g key={i} transform={`translate(${b.cx} ${b.cy}) rotate(${(b.a * 180) / Math.PI})`}><rect x={-b.w / 2} y={-b.h / 2} width={b.w} height={b.h} rx={b.h * 0.14} /><text fontSize={size} textAnchor="middle" dominantBaseline="central">{text}</text></g>); })}
      </svg>
      {shot.lines && <div className="seg">{([[true, S.over], [false, S.original]] as const).map(([v, l]) => <button key={l} className="chip" aria-pressed={over === v} onClick={() => setOver(v)}>{l}</button>)}</div>}
    </figure>
  );
}
export default function Blocks({ blocks, a }: { blocks: Block[]; a: Acts }) {
  return <>{blocks.map((b, i) => {
    switch (b.t) {
      case "text": return <p key={i} className="txt" dir="auto">{b.v}</p>;
      case "say": return <Say key={i} b={b} a={a} />;
      case "fix": return <div key={i} className="fix"><p><del>{b.before}</del> <ins lang="es">{b.after}</ins></p>{b.why && <p>{b.why}</p>}</div>;
      case "table": return <table key={i}>{b.title && <caption>{b.title}</caption>}<tbody>{b.rows.map((r, j) => <tr key={j}><th scope="row">{r[0]}</th><td>{r[1]}</td></tr>)}</tbody></table>;
      case "photo": return <Photo key={i} id={b.id} S={a.S} />;
      case "lines": return <ul key={i} className="lines">{b.rows.map((r, j) => <li key={j}><div><b lang={a.my} dir="auto">{r[1]}</b><span lang={b.from} dir="auto">{r[0]}</span></div><button className="ico" onClick={() => a.say(r[0], b.from)} aria-label={`${a.S.listen}: ${r[0]}`}><Speaker /></button></li>)}</ul>;
      case "need": return a.live ? <div key={i} className="need"><button className="main" disabled={a.loading !== null} onClick={() => a.need(b)}>{a.loading !== null ? `${Math.round(a.loading * 100)}%` : a.S.needGo}</button>{a.loading !== null && <progress value={a.loading} max={1} aria-label={a.S.download} />}</div> : null;
      case "options": return a.live ? <div key={i} className="row opts">{b.items.map((o) => <button key={o.label} className="chip" onClick={() => a.send(o.send)}>{o.label}</button>)}</div> : null;
    }
  })}</>;
}
