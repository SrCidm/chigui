import { useState } from "react";
import { checkAnswer, dueCards, grade, newCard, STARTERS, type Card, type Grade } from "../engine/review";
import { nameOf, type Lang } from "../world/langs";
import type { Strings } from "./strings";

export default function Review({ S, my, deck, setDeck, say, practised }: { S: Strings; my: Lang; deck: Card[]; setDeck(f: (d: Card[]) => Card[]): void; say(es: string, lang?: Lang): void; practised(): void }) {
  const [typed, type] = useState(""), [result, setResult] = useState<ReturnType<typeof checkAnswer> | "shown" | null>(null);
  const due = dueCards(deck), card = due[0];
  const answer = (g: Grade) => { setDeck((d) => d.map((c) => (c.es === card.es ? grade(c, g) : c))); type(""); setResult(null); practised(); };
  const reveal = (r: typeof result) => { setResult(r); say(card.es, card.lang); };
  if (!deck.length) return <section className="page"><h1>{S.nothing}</h1><p>{S.nothingSub}</p><button className="main" onClick={() => setDeck(() => STARTERS.map(([es, en]) => newCard(es, en)))}>{S.essentials}</button></section>;
  const mins = Math.max(1, Math.round((Math.min(...deck.map((c) => c.due)) - Date.now()) / 60000));
  return (
    <section className="page">
      <h1>{card ? S.toReview(due.length) : S.allDone}</h1>
      {card ? (
        <form className="card" onSubmit={(e) => { e.preventDefault(); if (!result) reveal(typed.trim() ? checkAnswer(typed, card.es) : "shown"); }}>
          <p className="ask" dir="auto">{card.en}</p>
          {!result ? <>
            <label htmlFor="answer">{S.sayIn(nameOf(card.lang ?? "es", my))}</label>
            <input id="answer" value={typed} onChange={(e) => type(e.target.value)} autoComplete="off" autoCapitalize="off" spellCheck={false} lang={card.lang ?? "es"} dir="auto" />
            <div className="row"><button className="main" type="submit">{typed.trim() ? S.check : S.show}</button></div>
          </> : <div aria-live="polite">
            {result !== "shown" && <p className={`verdict ${result}`}>{S[result]}</p>}
            {typed && result !== "right" && result !== "shown" && <p>{S.wrote} <span dir="auto">{typed}</span></p>}
            <p className="es" lang={card.lang ?? "es"} dir="auto">{card.es}</p>
            <div className="row">
              <button type="button" className="chip" onClick={() => answer("again")}>{S.again}</button>
              <button type="button" className="main" autoFocus={result !== "wrong"} onClick={() => answer("good")}>{S.got}</button>
              <button type="button" className="chip" onClick={() => answer("easy")}>{S.easy}</button>
              <button type="button" className="chip" onClick={() => say(card.es, card.lang)}>{S.listen}</button>
            </div>
          </div>}
        </form>
      ) : <p>{S.next(mins < 60 ? `${mins} ${S.min}` : mins < 2880 ? `${Math.round(mins / 60)} ${S.hours}` : `${Math.round(mins / 1440)} ${S.days}`)}</p>}
      <h2>{S.phrases} ({deck.length})</h2>
      <ul className="deck">{[...deck].sort((a, b) => a.es.localeCompare(b.es, "es")).map((c) => (
        <li key={c.es}><span><b lang={c.lang ?? "es"} dir="auto">{c.es}</b><small dir="auto">{c.en}</small></span><button className="link" onClick={() => setDeck((d) => d.filter((x) => x.es !== c.es))} aria-label={`${S.remove}: ${c.es}`}>{S.remove}</button></li>
      ))}</ul>
    </section>
  );
}
