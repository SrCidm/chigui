import { useState } from "react";
import { checkAnswer, dueCards, grade, newCard, STARTERS, type Card, type Grade } from "../engine/review";

const WORD = { right: "Spot on.", marks: "Right words. Watch the accents and the ñ.", close: "Nearly. One slip.", wrong: "Not that one." };

export default function Review({ deck, setDeck, say, practised }: { deck: Card[]; setDeck(f: (d: Card[]) => Card[]): void; say(es: string): void; practised(): void }) {
  const [typed, type] = useState(""), [result, setResult] = useState<keyof typeof WORD | "shown" | null>(null);
  const due = dueCards(deck), card = due[0];
  const answer = (g: Grade) => { setDeck((d) => d.map((c) => (c.es === card.es ? grade(c, g) : c))); type(""); setResult(null); practised(); };
  const reveal = (r: typeof result) => { setResult(r); say(card.es); };

  if (!deck.length) return <section className="page"><h1>Nothing to review yet</h1><p>Save phrases while you talk and they come back here right before you'd forget them.</p><button className="main" onClick={() => setDeck(() => STARTERS.map(([es, en]) => newCard(es, en)))}>Start with 10 essentials</button></section>;
  const next = Math.min(...deck.map((c) => c.due)), mins = Math.max(1, Math.round((next - Date.now()) / 60000));
  return (
    <section className="page">
      <h1>{card ? `${due.length} to review` : "All done for now"}</h1>
      {card ? (
        <form className="card" onSubmit={(e) => { e.preventDefault(); if (!result) reveal(typed.trim() ? checkAnswer(typed, card.es) : "shown"); }}>
          <p className="ask">{card.en}</p>
          {!result ? <>
            <label htmlFor="answer">Say it in Spanish</label>
            <input id="answer" value={typed} onChange={(e) => type(e.target.value)} autoComplete="off" autoCapitalize="off" spellCheck={false} lang="es" />
            <div className="row"><button className="main" type="submit">{typed.trim() ? "Check" : "Show answer"}</button></div>
          </> : <div aria-live="polite">
            {result !== "shown" && <p className={`verdict ${result}`}>{WORD[result]}</p>}
            {typed && result !== "right" && result !== "shown" && <p>You wrote: <span lang="es">{typed}</span></p>}
            <p className="es" lang="es">{card.es}</p>
            <div className="row">
              <button type="button" className="chip" onClick={() => answer("again")}>Again</button>
              <button type="button" className="main" autoFocus={result !== "wrong"} onClick={() => answer("good")}>Got it</button>
              <button type="button" className="chip" onClick={() => answer("easy")}>Too easy</button>
              <button type="button" className="chip" onClick={() => say(card.es)}>Listen</button>
            </div>
          </div>}
        </form>
      ) : <p>Next one in {mins < 60 ? `${mins} min` : mins < 2880 ? `${Math.round(mins / 60)} hours` : `${Math.round(mins / 1440)} days`}. Go talk to someone.</p>}
      <h2>Your phrases ({deck.length})</h2>
      <ul className="deck">{[...deck].sort((a, b) => a.es.localeCompare(b.es, "es")).map((c) => (
        <li key={c.es}><span><b lang="es">{c.es}</b><small>{c.en}</small></span><button className="link" onClick={() => setDeck((d) => d.filter((x) => x.es !== c.es))} aria-label={`Remove ${c.es}`}>Remove</button></li>
      ))}</ul>
    </section>
  );
}
