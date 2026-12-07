"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getEngine } from "../shell/audio.js";

// A stand-in for the right hand, played with the mouse. It is NOT the gloves: no camera, no MediaPipe, no Tone.js.
// Vertical position plays the role of hand height (note), horizontal the role of hand openness (filter).
// Sound starts only on a click, stops on leave / blur / mute, and goes through the archive's output, so the global
// mute and volume apply.
const C3 = 48;
const PENTA = [0, 3, 5, 7, 10];
const NOTES = [...[0, 1].flatMap((o) => PENTA.map((s) => C3 + o * 12 + s)), C3 + 24]; // two octaves of C minor pentatonic
const NAMES = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
const noteName = (m) => `${NAMES[m % 12]}${Math.floor(m / 12) - 1}`;

export default function W10Synth({ pitchLabel, filterLabel }) {
  const [on, setOn] = useState(false);
  const [muted, setMuted] = useState(false);
  const [pos, setPos] = useState({ x: 0.5, y: 0.3 });
  const voice = useRef(null);
  const pad = useRef(null);

  const note = NOTES[Math.min(NOTES.length - 1, Math.floor(pos.y * NOTES.length))];
  const cutoff = 250 * Math.pow(24, pos.x); // dark (curled) → bright (open)

  const stop = useCallback(() => {
    const v = voice.current;
    voice.current = null;
    setOn(false);
    if (!v) return;
    const t = v.ctx.currentTime;
    v.gain.gain.cancelScheduledValues(t);
    v.gain.gain.setTargetAtTime(0, t, 0.05);
    setTimeout(() => { try { v.osc.stop(); v.sub.stop(); } catch {} v.gain.disconnect(); }, 400);
  }, []);

  const start = useCallback(() => {
    const engine = getEngine();
    if (engine.muted) { setMuted(true); return; }
    engine.unlock();
    const ctx = engine.ctx;
    if (!ctx || !engine.out || voice.current) return;
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    const sub = ctx.createOscillator();
    sub.type = "triangle";
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.Q.value = 6;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    osc.connect(filter);
    sub.connect(filter);
    filter.connect(gain).connect(engine.out);
    osc.start();
    sub.start();
    gain.gain.setTargetAtTime(0.16, ctx.currentTime, 0.04);
    voice.current = { ctx, osc, sub, filter, gain };
    setOn(true);
  }, []);

  // Follow the "hand".
  useEffect(() => {
    const v = voice.current;
    if (!v) return;
    const t = v.ctx.currentTime;
    v.osc.frequency.setTargetAtTime(hz(note), t, 0.03);
    v.sub.frequency.setTargetAtTime(hz(note - 12), t, 0.03);
    v.filter.frequency.setTargetAtTime(cutoff, t, 0.05);
  }, [note, cutoff, on]);

  // Stop on window blur, hidden tab, mute, and unmount.
  useEffect(() => {
    const engine = getEngine();
    setMuted(engine.muted);
    const off = engine.subscribe((s) => { setMuted(s.muted); if (s.muted) stop(); });
    const hide = () => { if (document.hidden) stop(); };
    window.addEventListener("blur", stop);
    document.addEventListener("visibilitychange", hide);
    return () => { off(); window.removeEventListener("blur", stop); document.removeEventListener("visibilitychange", hide); stop(); };
  }, [stop]);

  const move = (e) => {
    const r = pad.current.getBoundingClientRect();
    setPos({ x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, 1 - (e.clientY - r.top) / r.height)) });
  };
  const key = (e) => {
    const d = 1 / NOTES.length;
    const k = { ArrowUp: [0, d], ArrowDown: [0, -d], ArrowRight: [0.08, 0], ArrowLeft: [-0.08, 0] }[e.key];
    if (k) { e.preventDefault(); setPos((p) => ({ x: Math.min(1, Math.max(0, p.x + k[0])), y: Math.min(0.999, Math.max(0, p.y + k[1])) })); }
    if (e.key === "Escape") stop();
  };

  return (
    <div className="w10-synth" data-on={on || undefined}>
      <p className="w10-sim"><b>Simulation:</b> mouse instead of gloves <span>· no camera, no hand tracking</span></p>
      <div
        ref={pad}
        className="w10-pad"
        onPointerMove={move}
        onPointerLeave={stop}
      >
        <span className="w10-pad-axis w10-pad-y" aria-hidden="true">↑ hand height · note</span>
        <span className="w10-pad-axis w10-pad-x" aria-hidden="true">hand openness · filter →</span>
        <span className="w10-cursor" aria-hidden="true" style={{ left: `${pos.x * 100}%`, bottom: `${pos.y * 100}%` }} />
        <button type="button" className="w10-pad-btn" onClick={() => (on ? stop() : start())} onKeyDown={key} aria-pressed={on}>
          {on ? "■ Stop (closed fist)" : "▶ Click to play (open palm)"}
        </button>
        <p className="w10-pad-read" aria-live="polite">{on ? `${noteName(note)} · filter ${Math.round(cutoff)} Hz` : muted ? "The archive is muted: unmute the player to hear this." : "Silent until you click."}</p>
      </div>
      <ul className="w10-synth-help">
        <li>Up and down stand in for hand height{pitchLabel ? `: ${pitchLabel}` : ""}.</li>
        <li>Left and right stand in for hand openness{filterLabel ? `: ${filterLabel}` : ""}.</li>
        <li>Keyboard: focus the button, then use the arrow keys; Escape stops. Moving off the pad or leaving the window stops the sound.</li>
      </ul>
    </div>
  );
}
