"use client";

import { useState } from "react";

// An interface mockup of Thayer 3 Faces. No roster photos and no real names: drawn silhouettes and numbered
// stand-ins, so the four modes can be shown without anyone's face.
const people = Array.from({ length: 8 }, (_, i) => ({ id: i, name: `Name ${i + 1}`, hue: (i * 47 + 12) % 360, hair: i % 3 }));

function Silhouette({ p, size = 120 }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={`Silhouette standing in for a roster photo (${p.name})`}>
      <rect width="100" height="100" fill={`hsl(${p.hue} 70% 82%)`} />
      <circle cx="50" cy="42" r="19" fill={`hsl(${p.hue} 35% 30%)`} />
      {p.hair === 0 && <path d="M30 40 Q50 12 70 40 Q66 26 50 24 Q34 26 30 40" fill={`hsl(${p.hue} 30% 18%)`} />}
      {p.hair === 1 && <path d="M29 46 Q28 18 50 20 Q72 18 71 46 L71 60 Q66 40 50 34 Q34 40 29 60 Z" fill={`hsl(${p.hue} 30% 18%)`} />}
      <path d="M16 100 Q18 66 50 64 Q82 66 84 100 Z" fill={`hsl(${p.hue} 35% 30%)`} />
    </svg>
  );
}

const modes = ["Pick the name", "Pick the face", "Type the name", "Study"];

export default function FacesDemo() {
  const [mode, setMode] = useState(0);
  const [turn, setTurn] = useState(0);
  const [answer, setAnswer] = useState(null);
  const [typed, setTyped] = useState("");
  const [hidden, setHidden] = useState({});
  const target = people[turn % people.length];
  const options = [0, 1, 2, 3].map((k) => people[(turn + k * 3) % people.length]).sort((a, b) => ((a.id * 7 + turn) % 5) - ((b.id * 7 + turn) % 5));
  const next = () => { setTurn((t) => t + 1); setAnswer(null); setTyped(""); };

  return (
    <div className="faces">
      <div className="w02-term-bar"><i /><i /><i /><span>Thayer 3 Faces · mockup</span></div>
      <div className="faces-tabs" role="tablist">
        {modes.map((m, i) => <button key={m} role="tab" aria-selected={mode === i} onClick={() => { setMode(i); setAnswer(null); }}>{m}</button>)}
      </div>
      <div className="faces-body">
        {mode === 0 && (
          <div className="faces-q">
            <Silhouette p={target} size={150} />
            <div className="faces-opts">
              {options.map((o, k) => (
                <button key={o.id} type="button" onClick={() => setAnswer(o.id)} data-state={answer == null ? undefined : o.id === target.id ? "right" : answer === o.id ? "wrong" : undefined}>
                  <kbd>{k + 1}</kbd> {o.name}
                </button>
              ))}
            </div>
          </div>
        )}
        {mode === 1 && (
          <div className="faces-q faces-q-col">
            <p className="faces-prompt">Who is <b>{target.name}</b>?</p>
            <div className="faces-grid">
              {options.map((o) => (
                <button key={o.id} type="button" onClick={() => setAnswer(o.id)} data-state={answer == null ? undefined : o.id === target.id ? "right" : answer === o.id ? "wrong" : undefined} aria-label={o.name}>
                  <Silhouette p={o} size={92} />
                </button>
              ))}
            </div>
          </div>
        )}
        {mode === 2 && (
          <form className="faces-q" onSubmit={(e) => { e.preventDefault(); setAnswer(typed.trim().toLowerCase() === target.name.toLowerCase() ? target.id : -1); }}>
            <Silhouette p={target} size={150} />
            <div className="faces-type">
              <label htmlFor="faces-in">Type the name</label>
              <input id="faces-in" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={`try “${target.name.toLowerCase()}”`} autoComplete="off" />
              <p className="faces-small">Capitals and accents don’t count.</p>
            </div>
          </form>
        )}
        {mode === 3 && (
          <div className="faces-study">
            {people.map((p) => (
              <button key={p.id} type="button" onClick={() => setHidden((h) => ({ ...h, [p.id]: !h[p.id] }))}>
                <Silhouette p={p} size={70} />
                <span>{hidden[p.id] ? "?" : p.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="faces-foot">
        <span>{answer == null ? (mode === 3 ? "Tap a card to hide its name" : "Everyone comes up once per round") : answer === target.id ? "✓ Right" : "✗ Comes back three turns later"}</span>
        {mode !== 3 && <button type="button" onClick={next}>Next ↵</button>}
      </div>
    </div>
  );
}
