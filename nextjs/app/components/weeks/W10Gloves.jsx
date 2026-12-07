"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { getEngine } from "../shell/audio.js";

// The real musical gloves, running on the page. ../gloves/ is a copy of the gloves/ folder in the
// annaclara-sh-hub/musical-gloves repo; change it there and copy it back. Nothing loads (no camera, no models,
// no Tone.js) until the visitor presses the button, and starting the gloves' sound fades out the CD's soundtrack.
const Gloves = dynamic(() => import("../gloves/Gloves.jsx"), { ssr: false, loading: () => <p className="w10-gloves-loading">Loading the gloves…</p> });

export default function W10Gloves() {
  const [on, setOn] = useState(false);
  if (on) return <div className="w10-gloves-app"><Gloves embedded onSoundStart={() => getEngine().stop(0.6)} /></div>;
  return (
    <div className="w10-gloves-off">
      <p>The camera reads both hands; nothing is recorded or sent anywhere. It works best in Chrome, with your hands well lit and headphones on if you add your voice.</p>
      <button type="button" className="w10-gloves-btn" onClick={() => setOn(true)}>Turn on the camera</button>
    </div>
  );
}
