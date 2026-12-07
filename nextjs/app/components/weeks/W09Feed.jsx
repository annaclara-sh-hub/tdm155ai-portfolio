"use client";

import { useEffect, useRef, useState } from "react";

// The run log as a live transcript feed. Entries fade in as they scroll into view, or step through them one at a
// time. The saboteur's ITMs (confessionals) are withheld until the "producer's monitor" is switched on.
const LABELS = { says: "says", itm: "ITM · confessional", "producer challenge": "producer challenge", host: "host", vote: "vote", banished: "banished", stopped: "stopped" };

export default function W09Feed({ entries, saboteur }) {
  const [monitor, setMonitor] = useState(false);
  const [stepping, setStepping] = useState(false);
  const [step, setStep] = useState(1);
  const list = useRef(null);
  const hidden = entries.filter((e) => e.secret).length;

  // Scroll reveal: mark each entry once it enters the viewport.
  useEffect(() => {
    const items = list.current?.querySelectorAll("[data-entry]") || [];
    const io = new IntersectionObserver((seen) => seen.forEach((s) => { if (s.isIntersecting) { s.target.classList.add("is-on"); io.unobserve(s.target); } }), { rootMargin: "0px 0px -10% 0px" });
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [stepping]);

  const go = (to) => {
    const next = Math.max(1, Math.min(entries.length, to));
    setStep(next);
    requestAnimationFrame(() => list.current?.querySelector(`[data-index="${next - 1}"]`)?.scrollIntoView({ block: "nearest", behavior: "smooth" }));
  };
  const onKey = (e) => {
    if (!stepping) return;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); go(step + 1); }
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); go(step - 1); }
  };

  return (
    <div className="w09-feed" data-monitor={monitor || undefined}>
      <div className="w09-feed-bar" role="toolbar" aria-label="Feed controls" onKeyDown={onKey}>
        <span className="w09-feed-live" aria-hidden="true">● LIVE FEED</span>
        <button type="button" aria-pressed={stepping} onClick={() => { setStepping((s) => !s); setStep(1); }}>{stepping ? "Show all lines" : "Step through"}</button>
        {stepping && (
          <>
            <button type="button" onClick={() => go(step - 1)} disabled={step <= 1} aria-label="Previous line">◂</button>
            <span className="w09-feed-pos" aria-live="polite">Line {step} of {entries.length}</span>
            <button type="button" onClick={() => go(step + 1)} disabled={step >= entries.length} aria-label="Next line">▸</button>
          </>
        )}
        {hidden > 0 && (
          <button type="button" className="w09-monitor-btn" aria-pressed={monitor} onClick={() => setMonitor((m) => !m)} title="Producer's monitor">
            <span aria-hidden="true">▣</span> {monitor ? "Monitor on" : "Producer’s monitor"}
          </button>
        )}
      </div>
      {hidden > 0 && (
        <p className="w09-feed-note" aria-live="polite">
          {monitor
            ? `Producer’s monitor on: showing ${hidden} confessional${hidden === 1 ? "" : "s"} the audience doesn’t see.`
            : `${hidden} confessional${hidden === 1 ? " is" : "s are"} hidden from this feed. Somewhere on this set is a producer’s monitor.`}
        </p>
      )}
      <ol className="w09-lines" ref={list}>
        {entries.map((e, i) => {
          if (stepping && i >= step) return null;
          const locked = e.secret && !monitor;
          return (
            <li key={e.key} data-entry="" data-index={i} data-type={e.type.replace(/\s+/g, "-")} data-secret={e.secret || undefined} className={stepping ? "is-on" : undefined}>
              {e.round && <p className="w09-round">{e.round}</p>}
              <div className="w09-line">
                <p className="w09-line-head">
                  {e.n != null && <span className="w09-line-n">{String(e.n).padStart(2, "0")}</span>}
                  <span className="w09-line-who">{e.speaker}</span>
                  <span className="w09-line-type">{LABELS[e.type] || e.type}</span>
                </p>
                {locked
                  ? <p className="w09-redacted"><span aria-hidden="true">████████ ██████ ███ ████████</span><span className="w09-redacted-note">Withheld: {saboteur ? `${saboteur}’s` : "this"} confessional plays only on the producer’s monitor.</span></p>
                  : <div className="w09-line-body">{e.body}</div>}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
