"use client";

import { useEffect, useRef, useState } from "react";

// "ARE YOU HUMAN?" A FICTIONAL DEMO, text only. It is not HumanTest and not its script: the questions are
// invented for this page. Like the skeleton app's sealed verdict process, the verdict here never reads the answers.
// The only "measurements" are the length of each answer and how long it took to type, taken from the text box
// and kept in this tab; nothing is stored or sent.
const QUESTIONS = [
  "Please state the time of day, as you feel it.",
  "Describe the room you are sitting in.",
  "When did you last laugh?",
  "You find a wallet on the pavement. What do you do?",
  "Are you human?",
];

function useTyped(text, reduced) {
  const [n, setN] = useState(reduced ? text.length : 0);
  useEffect(() => {
    if (reduced) { setN(text.length); return; }
    setN(0);
    let i = 0;
    const id = setInterval(() => { i += 1; setN(i); if (i >= text.length) clearInterval(id); }, 38);
    return () => clearInterval(id);
  }, [text, reduced]);
  return text.slice(0, n);
}

export default function W12Test() {
  const [step, setStep] = useState(-1); // -1 = not started, QUESTIONS.length = verdict
  const [answer, setAnswer] = useState("");
  const [log, setLog] = useState([]);
  const [verdict, setVerdict] = useState(null);
  const [reduced, setReduced] = useState(false);
  const asked = useRef(0);
  const input = useRef(null);

  useEffect(() => { setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);

  const q = step >= 0 && step < QUESTIONS.length ? QUESTIONS[step] : "";
  const typed = useTyped(q, reduced);

  useEffect(() => {
    if (q) { asked.current = performance.now(); input.current?.focus({ preventScroll: true }); }
  }, [q]);

  const begin = () => { setLog([]); setVerdict(null); setAnswer(""); setStep(0); };

  const submit = (e) => {
    e.preventDefault();
    const text = answer.trim();
    if (!text) return;
    const secs = (performance.now() - asked.current) / 1000;
    setLog((l) => [...l, { q, a: text, chars: text.length, secs }]);
    setAnswer("");
    if (step + 1 >= QUESTIONS.length) {
      setVerdict(Math.random() < 0.5 ? "HUMAN" : "NOT HUMAN");
    }
    setStep((s) => s + 1);
  };

  return (
    <div className="w12-test">
      <p className="w12-test-flag">FICTIONAL DEMO</p>
      <div className="w12-test-paper" data-v={verdict || undefined}>
        <p className="w12-test-head">ARE YOU HUMAN?</p>

        {step === -1 && (
          <div className="w12-test-start">
            <p>A few questions, typed one at a time. Answer in your own words.</p>
            <button type="button" className="w12-key" onClick={begin}>Begin the test</button>
          </div>
        )}

        {log.length > 0 && (
          <ol className="w12-test-log" aria-label="Your answers so far">
            {log.map((r, i) => (
              <li key={i}>
                <p className="w12-test-q">Q{i + 1}. {r.q}</p>
                <p className="w12-test-a">— {r.a}</p>
                <p className="w12-test-m">measured: {r.chars} characters · {r.secs.toFixed(1)} s</p>
              </li>
            ))}
          </ol>
        )}

        {q && (
          <form className="w12-test-form" onSubmit={submit}>
            <p className="w12-test-q w12-test-current">
              <span className="sr-only">Question {step + 1} of {QUESTIONS.length}: {q}</span>
              <span aria-hidden="true">Q{step + 1}. {typed}<span className="w12-caret">▌</span></span>
            </p>
            <label className="sr-only" htmlFor="w12-answer">Your answer</label>
            <div className="w12-test-row">
              <input id="w12-answer" ref={input} className="w12-test-input" value={answer} onChange={(e) => setAnswer(e.target.value)} autoComplete="off" maxLength={240} />
              <button type="submit" className="w12-key" disabled={!answer.trim()}>Answer</button>
            </div>
          </form>
        )}

        {verdict && (
          <div className="w12-test-verdict" aria-live="polite">
            <p className="w12-verdict-word" data-v={verdict}>{verdict}</p>
            <p className="w12-test-note">This verdict was drawn at random. It never read your answers.</p>
            <button type="button" className="w12-key" onClick={begin}>Take it again</button>
          </div>
        )}
      </div>
      <p className="w12-test-fine">
        <strong>Fictional demo.</strong> Not the HumanTest installation and not its script: these questions were invented for this page, and the
        verdict is random. Your answers stay in this browser tab and are gone when you leave.
      </p>
    </div>
  );
}
