"use client";

import { useState } from "react";

// The "for humans / for the machine" switch. The two views are rendered on the server; this only flips which one shows.
export default function W06Mode({ className = "", children }) {
  const [machine, setMachine] = useState(false);
  return (
    <div className={`w06-mode ${className}`} data-mode={machine ? "machine" : "human"}>
      <div className="w06-switch" role="group" aria-label="Show each skill">
        <button type="button" aria-pressed={!machine} onClick={() => setMachine(false)}>For humans</button>
        <span className="w06-switch-track" aria-hidden="true" onClick={() => setMachine((m) => !m)}><i /></span>
        <button type="button" aria-pressed={machine} onClick={() => setMachine(true)}>For the machine</button>
      </div>
      <p className="w06-switch-note" aria-live="polite">
        {machine ? "What Claude reads: the trigger, the steps, the command." : "What the skill is for, in plain words."}
      </p>
      {children}
    </div>
  );
}
