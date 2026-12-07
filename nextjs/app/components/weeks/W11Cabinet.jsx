"use client";

import { useEffect, useRef, useState } from "react";
import PitchSnake from "../pitch-snake/PitchSnake.jsx";
import { getEngine } from "../shell/audio.js";

// The arcade cabinet around the real Pitch Snake. Nothing runs (no game, no audio context) until the coin button
// is pressed; the game's own START button then begins play. Pressing START fades out the CD's soundtrack, because
// the revival quiz is ear training and a background loop would mask the pitches. The player can restart it.
export default function W11Cabinet() {
  const [on, setOn] = useState(false);
  const screen = useRef(null);

  // After the coin goes in, hand keyboard focus to the game's START button.
  useEffect(() => {
    if (on) screen.current?.querySelector(".ps-btn-start")?.focus({ preventScroll: true });
  }, [on]);

  return (
    <div className="w11-cab" data-on={on || undefined}>
      <div className="w11-cab-marquee" aria-hidden="true"><span>PITCH</span><span>SNAKE</span></div>
      <div className="w11-cab-bezel">
        <div className="w11-cab-screen" ref={screen}>
          {on ? (
            <PitchSnake embedded onStart={() => getEngine().stop(0.6)} />
          ) : (
            <div className="w11-attract">
              <p className="w11-attract-title">PITCH SNAKE</p>
              <p className="w11-attract-sub">Eat notes · revive by ear</p>
              <button type="button" className="w11-coin" onClick={() => setOn(true)}>
                <span className="w11-coin-slot" aria-hidden="true" />
                Insert coin
              </button>
              <p className="w11-attract-small">Free play · the real game, running here</p>
            </div>
          )}
        </div>
      </div>
      <div className="w11-cab-panel">
        <span className="w11-stick" aria-hidden="true" />
        <span className="w11-btns" aria-hidden="true"><i /><i /><i /></span>
        {on && (
          <button type="button" className="w11-power" onClick={() => setOn(false)}>
            Power off
          </button>
        )}
      </div>
      <p className="w11-cab-note">
        {on
          ? "Arrow keys steer while the screen has focus · Esc pauses · START fades out the soundtrack so you can hear the pitches."
          : "Nothing plays until you press the coin button."}
      </p>
    </div>
  );
}
