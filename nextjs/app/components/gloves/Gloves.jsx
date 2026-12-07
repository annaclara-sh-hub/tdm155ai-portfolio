"use client";

// Mi.Mu-style gloves without the gloves. MediaPipe reads both hands; the right hand plays a synth, the left hand
// shapes your voice and the effects, and hand shapes are switches. What does what is in ./mapping.js (the file to
// change); the sound is ./gloves-audio.js. This file is the machinery.

import { useEffect, useRef, useState } from "react";
import { useCamera } from "./camera.js";
import { useDetector } from "./detector.js";
import { clear, HAND_CONNECTIONS, label, skeleton, view } from "./draw.js";
import { makeTriggers } from "./trigger.js";
import { createGlovesAudio } from "./gloves-audio.js";
import { CameraBar, Readout, Status, fmt } from "./ui.jsx";
import * as mapping from "./mapping.js";
import { HIGH, LOW, heightOf, noteAt, noteColumn, noteName } from "./notes.js";
import "./gloves.css";

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const COLORS = { left: "#7fb3ff", right: "#ff6b57" };
const ACTION_LABELS = {
  synthOn: "synth on", synthOff: "synth off", drone: "drone on/off", voiceOpen: "voice on", voiceMute: "mute voice",
  loop: "record / loop", clearLoop: "clear loop", allOff: "everything off",
};

// Openness: fingertips' distance from the wrist over the palm's length. Fist ≈ 1, spread hand ≈ 2.
function openness(p) {
  const palm = Math.max(dist(p[0], p[9]), 1e-6);
  const mean = [8, 12, 16, 20].reduce((sum, i) => sum + dist(p[i], p[0]), 0) / 4 / palm;
  return clamp01((mean - 1.05) / 0.8);
}

// Tilt in degrees: 0 = fingers up, positive = leaning right in the picture. `aspect` corrects for a wide frame.
function tilt(p, aspect) {
  return (Math.atan2((p[9].x - p[0].x) * aspect, p[0].y - p[9].y) * 180) / Math.PI;
}

// Which hand is which: on the mirrored picture your left hand is on the left.
function assignRoles(hands, mirror) {
  const roles = {};
  const order = hands.map((p, i) => ({ i, x: p[0].x })).sort((a, b) => a.x - b.x);
  const leftFirst = mirror;
  if (order.length >= 2) {
    roles[leftFirst ? "left" : "right"] = order[0].i;
    roles[leftFirst ? "right" : "left"] = order[order.length - 1].i;
  } else if (order.length === 1) {
    const onLeftSide = order[0].x < 0.5;
    roles[onLeftSide === leftFirst ? "left" : "right"] = order[0].i;
  }
  return roles;
}

function useSmooth() {
  const values = useRef({});
  return (name, target, amount = 0.35) => {
    const prev = values.current[name];
    const next = prev == null ? target : prev + (target - prev) * amount;
    values.current[name] = next;
    return next;
  };
}

// `embedded`: inside another page (no big title). `onSoundStart`: called when the sound engine starts.
export default function Gloves({ embedded = false, onSoundStart } = {}) {
  const camera = useCamera({ storageKey: "cv-camera-track" });
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const [mirror, setMirror] = useState(true);
  const [rows, setRows] = useState([]);
  const [audio, setAudio] = useState(null);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");
  const [micLevel, setMicLevel] = useState(0);
  const [log, setLog] = useState([]);
  const triggers = useRef(makeTriggers({ holdMs: 160, rearmMs: 350 }));
  const pinchTrigger = useRef(makeTriggers({ holdMs: 40, rearmMs: 180 }));
  const rightSeenAt = useRef(0);
  const lastRows = useRef(0);
  const smooth = useSmooth();

  useEffect(() => () => engineRef.current?.dispose(), []);

  async function startSound() {
    setStarting(true); setError("");
    try {
      if (!engineRef.current) {
        engineRef.current = await createGlovesAudio({ synth: mapping.synth, ranges: mapping.ranges, loopSeconds: mapping.loopSeconds });
        engineRef.current.onChange(setAudio);
        onSoundStart?.();
      }
    } catch (e) { setError(`Couldn't start sound: ${e.message}`); }
    setStarting(false);
  }

  async function addVoice() {
    setError("");
    try {
      if (!engineRef.current) await startSound();
      await engineRef.current?.enableMic();
    } catch (e) { setError(e.name === "NotAllowedError" ? "Microphone permission was refused. Click the mic icon in the address bar, allow it, and try again." : `Couldn't open the microphone: ${e.message}`); }
  }

  function act(action, why) {
    const engine = engineRef.current;
    if (!action) return;
    setLog((current) => [{ key: `${Date.now()}-${Math.random()}`, action, why }, ...current].slice(0, 6));
    if (!engine) return;
    if (action === "drone") engine.drone(mapping.scale.root);
    else engine[action]?.();
  }

  const { state, fps } = useDetector(camera.videoRef, "gesture", (result, video) => {
    const ctx = clear(canvasRef.current, video);
    if (!ctx) return;
    const { width: W, height: H } = ctx.canvas;
    const engine = engineRef.current;
    const hands = (result.landmarks || []).map((p) => view(p, mirror));
    const roles = assignRoles(hands, mirror);
    const now = performance.now();
    const readout = [];
    const pending = []; // shape switches run after the controls, so "synth on" already knows the note
    let rightNote = null;
    let rightHand = null;

    // The split down the middle and the role names.
    ctx.strokeStyle = "rgba(236,236,230,.35)"; ctx.lineWidth = 2; ctx.setLineDash([10, 10]);
    ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke(); ctx.setLineDash([]);
    label(ctx, "LEFT HAND · VOICE + FX", 20, 40, { size: 24, color: COLORS.left });
    label(ctx, "RIGHT HAND · SYNTH", W / 2 + 20, 40, { size: 24, color: COLORS.right });

    for (const role of ["left", "right"]) {
      const index = roles[role];
      const p = index == null ? null : hands[index];
      const top = index == null ? null : result.gestures?.[index]?.[0];
      const shape = top && top.score > 0.6 ? top.categoryName : "None";

      // Shapes → actions, once each time a shape is formed.
      for (const [name, action] of Object.entries(mapping.gestures[role] || {})) {
        if (triggers.current(`${role}:${name}`, shape === name).fired) pending.push([action, `${role} hand ${name.replace("_", " ").toLowerCase()}`]);
      }

      if (!p) {
        readout.push([`${role} hand`, "not seen"]);
        continue;
      }
      skeleton(ctx, p, HAND_CONNECTIONS, { color: COLORS[role] });
      const open = smooth(`${role}:open`, openness(p));
      const height = smooth(`${role}:height`, heightOf(p[9].y));

      if (role === "right") {
        rightSeenAt.current = now;
        const note = noteAt(height);
        rightNote = note;
        rightHand = { x: p[9].x, y: LOW - height * (LOW - HIGH) };
        engine?.setPitch(note);
        engine?.setBrightness(open);
        const pinched = dist(p[4], p[8]) / Math.max(dist(p[0], p[9]), 1e-6) < 0.25;
        if (mapping.pinchPlucks && pinchTrigger.current("pinch", pinched).fired) engine?.pluck();

        label(ctx, `${shape.replace("_", " ")} · ${noteName(note)} · bright ${fmt(open)}${pinched ? " · PLUCK" : ""}`, p[0].x * W - 80, p[0].y * H + 44, { size: 22, color: COLORS.right });
        readout.push(["right hand shape", shape, shape !== "None"], ["note (height)", noteName(note), !!audio?.leadOn], ["brightness (open hand)", fmt(open)], ["pinch", pinched ? "pluck" : "–", pinched]);
      } else {
        const angle = smooth("left:tilt", tilt(p, W / H), 0.3);
        const shifts = mapping.voiceShifts;
        const step = Math.round(clamp01((angle + 50) / 100) * (shifts.length - 1));
        const semis = shifts[step];
        engine?.setReverb(height);
        engine?.setEcho(open);
        engine?.setVoiceShift(semis);
        label(ctx, `${shape.replace("_", " ")} · reverb ${fmt(height)} · echo ${fmt(open)} · ${semis > 0 ? "+" : ""}${semis} st`, p[0].x * W - 120, p[0].y * H + 44, { size: 22, color: COLORS.left });
        readout.push(["left hand shape", shape, shape !== "None"], ["reverb (height)", fmt(height)], ["echo (open hand)", fmt(open)], ["voice shift (tilt)", `${semis > 0 ? "+" : ""}${semis} semitones · ${Math.round(angle)}°`, semis !== 0]);
      }
    }

    noteColumn(ctx, rightNote, rightHand, COLORS.right);
    pending.forEach(([action, why]) => act(action, why));

    // Take the right hand away and the lead stops, like stepping back from a theremin.
    if (engine?.state.leadOn && now - rightSeenAt.current > 400) engine.synthOff();

    if (now - lastRows.current > 100) {
      lastRows.current = now;
      setRows(readout);
      setMicLevel(engine?.micLevel() || 0);
    }
  });

  const started = !!audio;
  return (
    <div className={`gl cv-page${embedded ? " gl-embedded" : ""}`}>
      {!embedded && (
        <div className="cv-head">
          <p className="eyebrow">Musical gloves</p>
          <h1>Play your voice with your hands.</h1>
          <p className="cv-lede">After Imogen Heap's <a href="https://mimugloves.com" target="_blank" rel="noreferrer">Mi.Mu gloves</a>: instead of bend sensors in a glove, the camera reads your hands. Your <strong style={{ color: COLORS.right }}>right hand</strong> plays a synth (height = note, open hand = brighter, pinch = pluck). Your <strong style={{ color: COLORS.left }}>left hand</strong> shapes your voice (height = reverb, spread fingers = echo, tilt = pitch shift). Hand shapes are switches. Change them in <code>gloves/mapping.js</code>.</p>
        </div>
      )}
      <p className="gl-howto">The column on the right of the picture shows every note your right hand can play, at the height that plays it. Hold your hand level with a note; the dot on your hand is the point that counts.</p>
      <CameraBar camera={camera} mirror={mirror} setMirror={setMirror}>
        <button type="button" onClick={startSound} disabled={started || starting}>{started ? "Sound on" : starting ? "Starting…" : "Start sound"}</button>
        <button type="button" onClick={addVoice} disabled={audio?.mic}>{audio?.mic ? "Voice on" : "Add my voice (headphones!)"}</button>
        <button type="button" className="cv-quiet" onClick={() => act("allOff", "button")} disabled={!started}>All off</button>
      </CameraBar>
      <Status items={[camera.status, state, fps ? { tone: "muted", text: `${fps} fps` } : null, error ? { tone: "error", text: error } : null, !started ? { tone: "muted", text: "Tracking works now; press Start sound to hear it." } : null]} />
      <div className="cv-grid">
        <div className={`cv-stagebox ${mirror ? "is-mirrored" : ""}`}>
          <video ref={camera.attach} autoPlay playsInline muted />
          <canvas ref={canvasRef} />
        </div>
        <aside className="cv-side">
          <div>
            <p className="eyebrow">Sound</p>
            <Readout rows={[
              ["synth", audio?.leadOn ? "playing" : "off", audio?.leadOn],
              ["drone", audio?.droneOn ? "on" : "off", audio?.droneOn],
              ["voice", !audio?.mic ? "mic off" : audio.voiceOpen ? "open" : "muted", audio?.mic && audio.voiceOpen],
              ["loop", audio?.loop || "empty", audio?.loop === "recording" || audio?.loop === "playing"],
            ]} />
            {audio?.mic && <div className="cv-meter" title="Mic level"><span style={{ width: `${Math.round(Math.min(1, micLevel * 4) * 100)}%` }} /></div>}
          </div>
          <div>
            <p className="eyebrow">What the model sees</p>
            <Readout rows={rows} />
          </div>
          <div>
            <p className="eyebrow">Hand shapes</p>
            <Readout rows={["right", "left"].flatMap((role) => Object.entries(mapping.gestures[role] || {}).map(([name, action]) => [`${role} · ${name.replace("_", " ")}`, ACTION_LABELS[action] || action]))} />
          </div>
          <div className="cv-log">
            <p className="eyebrow">Switches fired</p>
            {log.length === 0 ? <p className="cv-muted">Nothing yet.</p> : (
              <ol>{log.map((entry) => <li key={entry.key}><strong>{ACTION_LABELS[entry.action] || entry.action}</strong> <span>{entry.why}</span></li>)}</ol>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
