"use client";

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { cds } from "../../../archive/cds.mjs";
import { getEngine } from "./audio.js";
import Case3D from "../covers/Case3D.jsx";
import { MINI_POSE, openCaseRect, setFlying, settled } from "./stage.js";

// The frame that stays mounted across every route: the page transitions (the flying cover between the shelf and a
// week's top bar, and the fade between weeks), the sound engine, and the global mute.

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
  // The flying cover: { cd, kind: "open" | "close" }. On "open" it starts where the 3D case ends (a centred square)
  // and lands on the mini CD in the week's top bar; on "close" it does the reverse.
  const [flight, setFlight] = useState(null);
  const flightRef = useRef(null);
  flightRef.current = flight;
  const flyer = useRef(null);   // moves and scales (2D)
  const flyerBox = useRef(null); // turns (3D)
  const landing = useRef(null);  // the flight whose final animation is running
  const timers = useRef([]);
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const leaving = (on) => {
    if (on) document.documentElement.dataset.leaving = "";
    else delete document.documentElement.dataset.leaving;
  };
  // a new page has arrived: let it fade in
  useEffect(() => { leaving(false); }, [pathname]);

  // the transform that puts the flyer (laid out where the opened case is) over another case's outline
  const over = (r) => {
    const c = openCaseRect();
    return `translate(${r.x - c.x}px, ${r.y - c.y}px) scale(${r.w / c.w})`;
  };
  const miniRect = () => {
    const el = document.querySelector("[data-now-cd]");
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left, y: r.top, w: r.width, h: r.height };
  };

  // Shelf → week. Called once the 3D case faces the camera (or straight away with reduced motion).
  const openCd = useCallback((cd) => {
    const engine = getEngine();
    engine.unlock();
    engine.play(cd);
    if (!reduced) setFlight({ cd, kind: "open" });
    router.push(`/${cd.week}`);
  }, [router, reduced]);

  // Week → week (previous / next / tracklist): a quick fade, the top bar stays put.
  const goToCd = useCallback((cd) => {
    const engine = getEngine();
    if (engine.unlocked || engine.state().playing) engine.play(cd);
    if (reduced) return router.push(`/${cd.week}`);
    leaving(true);
    later(() => router.push(`/${cd.week}`), 200);
  }, [router, reduced]);

  // Week → shelf: the mini CD grows back to the middle of the screen, where the 3D case picks it up.
  const backToShelf = useCallback((cd) => {
    getEngine().stop(1.4);
    if (!cd || reduced || !miniRect()) return router.push(cd ? `/?cd=${cd.n}` : "/");
    setFlight({ cd, kind: "close", from: miniRect() });
    leaving(true);
    later(() => router.push(`/?cd=${cd.n}`), 520);
  }, [router, reduced]);

  // "close": animate from the mini CD to the middle as soon as the flyer is on screen
  useLayoutEffect(() => {
    if (flight?.kind !== "close" || !flyer.current) return;
    const timing = { duration: 520, easing: "cubic-bezier(.3,.7,.2,1)", fill: "forwards" };
    flyer.current.animate([{ transform: over(flight.from) }, { transform: "none" }], timing);
    flyerBox.current?.animate([{ transform: MINI_POSE }, { transform: "rotateY(0deg) rotateX(0deg)" }], timing);
  }, [flight]); // eslint-disable-line react-hooks/exhaustive-deps

  // The destination is ready. A week (n given) catches an "open" flyer in its mini CD; the shelf (no n) takes over
  // from a "close" flyer once its case is in place.
  const arrived = useCallback((n) => {
    const f = flightRef.current;
    const el = flyer.current;
    if (!f || !el) return;
    if (n && f.kind === "open" && f.cd.n === n) {
      // The week has only just mounted: its first layout, paint and image decodes are still landing. Hold the case
      // still (where a slow frame can't be seen) until the page has settled, then fly.
      settled().then(() => {
        // (in development React runs the week's effects twice, so this can be asked for twice: fly once)
        if (flightRef.current !== f || !flyer.current || landing.current === f) return;
        const el = flyer.current;
        const to = miniRect();
        if (!to) return setFlight(null);
        landing.current = f;
        const timing = { duration: 700, easing: "cubic-bezier(.5,0,.15,1)", fill: "forwards" };
        // the turn leads the shrink a little, so the case reads as a 3D object the whole way
        flyerBox.current?.animate([{ transform: "rotateY(0deg) rotateX(0deg)" }, { transform: MINI_POSE }], { ...timing, easing: "cubic-bezier(.4,0,.2,1)" });
        el.animate([{ transform: "none" }, { transform: over(to) }], timing)
          .finished.then(() => setFlight((x) => (x === f ? null : x)), () => {});
      });
    } else if (!n && f.kind === "close" && landing.current !== f) {
      landing.current = f;
      el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: 150, fill: "forwards" })
        .finished.then(() => setFlight((x) => (x === f ? null : x)), () => {});
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // While a case is in the air, background work (cover painting) waits; see stage.js.
  useEffect(() => {
    if (!flight) return;
    setFlying(true);
    return () => setFlying(false);
  }, [flight]);

  // Never leave a flyer stuck (e.g. browser back mid-transition).
  useEffect(() => {
    if (!flight) return;
    // (a slow server can keep the destination waiting a while; once the last leg has started, let it finish)
    const id = setTimeout(() => { if (landing.current !== flight) setFlight((x) => (x === flight ? null : x)); }, 4000);
    return () => clearTimeout(id);
  }, [flight]);

  const value = useMemo(() => ({ openCd, goToCd, backToShelf, arrived, reduced, flight }), [openCd, goToCd, backToShelf, arrived, reduced, flight]);
  const print = pathname?.startsWith("/print");
  const start = flight && typeof window !== "undefined" ? openCaseRect() : null;

  return (
    <ArchiveContext.Provider value={value}>
      {children}
      {!print && <MuteButton />}
      {flight && (
        <div ref={flyer} className="flyer" style={{ left: start.x, top: start.y, transform: flight.kind === "close" ? over(flight.from) : undefined }} aria-hidden="true">
          <Case3D cd={flight.cd} size={start.s} boxRef={flyerBox} style={flight.kind === "close" ? { "--pose": MINI_POSE } : undefined} />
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
