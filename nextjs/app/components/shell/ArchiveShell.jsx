"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { cds } from "../../../archive/cds.mjs";
import { getEngine } from "./audio.js";
import CoverArt from "../covers/CoverArt.jsx";

// The frame that stays mounted across every route: the transition curtain (a full-screen cover that hides the
// route change between the shelf and a week), the sound engine, and the global mute.

const ArchiveContext = createContext(null);
export const useArchive = () => useContext(ArchiveContext);

export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(q.matches);
    update();
    q.addEventListener("change", update);
    return () => q.removeEventListener("change", update);
  }, []);
  return reduced;
}

export function useEngineState() {
  const [state, setState] = useState(null);
  useEffect(() => getEngine().subscribe(setState), []);
  return state;
}

export default function ArchiveShell({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const [curtain, setCurtain] = useState(null); // { cd, phase: "in" | "out", kind }
  const timers = useRef([]);
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // Shelf → week. Called once the 3D case fills the screen (or straight away with reduced motion).
  const openCd = useCallback((cd) => {
    const engine = getEngine();
    engine.unlock();
    engine.play(cd);
    setCurtain({ cd, phase: "in", kind: "open" });
    router.push(`/${cd.week}`);
  }, [router]);

  // Week → week (previous / next / tracklist).
  const goToCd = useCallback((cd) => {
    const engine = getEngine();
    if (engine.unlocked || engine.state().playing) engine.play(cd);
    setCurtain({ cd, phase: "in", kind: "swap" });
    later(() => router.push(`/${cd.week}`), reduced ? 0 : 380);
  }, [router, reduced]);

  // Week → shelf.
  const backToShelf = useCallback((cd) => {
    getEngine().stop(1.4);
    if (!cd) return router.push("/");
    setCurtain({ cd, phase: "in", kind: "close" });
    later(() => router.push(`/?cd=${cd.n}`), reduced ? 0 : 420);
  }, [router, reduced]);

  // The destination says it's ready: lift the curtain.
  const arrived = useCallback((n) => {
    setCurtain((c) => (c && (!n || c.cd.n === n) ? { ...c, phase: "out" } : c));
    later(() => setCurtain((c) => (c?.phase === "out" ? null : c)), reduced ? 250 : 1300);
  }, [reduced]);

  // Never leave a curtain stuck (e.g. browser back during a transition).
  useEffect(() => {
    if (!curtain) return;
    const id = setTimeout(() => setCurtain((c) => (c === curtain && c.phase === "in" ? { ...c, phase: "out" } : c)), 4000);
    return () => clearTimeout(id);
  }, [curtain]);

  const value = useMemo(() => ({ openCd, goToCd, backToShelf, arrived, reduced, curtain }), [openCd, goToCd, backToShelf, arrived, reduced, curtain]);
  const print = pathname?.startsWith("/print");

  return (
    <ArchiveContext.Provider value={value}>
      {children}
      {!print && <MuteButton />}
      {curtain && (
        <div className={`curtain curtain-${curtain.phase} curtain-${curtain.kind}${reduced ? " curtain-reduced" : ""}`} style={{ "--cd": curtain.cd.color }} aria-hidden="true">
          <CoverArt cd={curtain.cd} className="curtain-cover" alt="" />
        </div>
      )}
    </ArchiveContext.Provider>
  );
}

function MuteButton() {
  const state = useEngineState();
  const muted = state?.muted;
  return (
    <button type="button" className="global-mute" aria-pressed={!!muted} onClick={() => getEngine().setMuted(!muted)} title={muted ? "Sound off for the whole archive" : "Mute the whole archive"}>
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />{muted ? <path d="M17 9l5 6M22 9l-5 6" /> : <><path d="M16.5 8.5a5 5 0 0 1 0 7" /><path d="M19.5 5.5a9 9 0 0 1 0 13" /></>}</svg>
      <span className="global-mute-label">{muted ? "Muted" : "Sound"}</span>
    </button>
  );
}

export { cds };
