"use client";

import { useState } from "react";

// The Boogie filter's three looks, approximated with CSS filters on a drawn swatch (no footage, no people).
// `looks` = [{ key, label, note }] where `note` is the content's own bullet, rendered on the server.
export default function W06Filter({ looks }) {
  const [look, setLook] = useState("none");
  const current = looks.find((l) => l.key === look);
  return (
    <div className="w06-filter">
      <div className="w06-filter-stage">
        <span className="w06-filter-flag">CSS approximation, not the real filter</span>
        <div className={`w06-swatch w06-look-${look}`} role="img" aria-label={`A drawn, abstract dance-floor swatch${current ? `, with the “${current.label}” approximation applied` : ", unfiltered"}`}>
          <div className="w06-swatch-floor">{Array.from({ length: 24 }, (_, i) => <i key={i} style={{ "--i": i }} />)}</div>
          <span className="w06-swatch-ball" />
          <span className="w06-swatch-beam w06-b1" />
          <span className="w06-swatch-beam w06-b2" />
          <span className="w06-swatch-vignette" />
        </div>
        <div className="w06-filter-buttons" role="group" aria-label="Apply a look">
          <button type="button" aria-pressed={look === "none"} onClick={() => setLook("none")}>Unfiltered</button>
          {looks.map((l) => <button key={l.key} type="button" aria-pressed={look === l.key} onClick={() => setLook(l.key)}>{l.label}</button>)}
        </div>
      </div>
      <div className="w06-filter-note" aria-live="polite">
        {current ? current.note : <p className="w06-dim">Pick a look. Each button applies a rough CSS version of one rule the skill learned from the board.</p>}
      </div>
    </div>
  );
}
