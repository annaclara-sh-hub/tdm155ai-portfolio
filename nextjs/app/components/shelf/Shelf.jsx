"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { cds, cdNumber, archive } from "../../../archive/cds.mjs";
import { useArchive } from "../shell/ArchiveShell.jsx";
import { getEngine } from "../shell/audio.js";
import { SpineArt, coverURL, spineURL } from "../covers/CoverArt.jsx";

const ShelfScene = dynamic(() => import("./ShelfScene.jsx"), { ssr: false });

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

// albums: [{ n, headline, description, eyebrow }] from the content, by CD number
export default function Shelf({ albums }) {
  const { openCd, arrived, reduced } = useArchive();
  const [selected, setSelected] = useState(0);
  const [hovered, setHovered] = useState(null);
  const [opening, setOpening] = useState(null);
  const [returning, setReturning] = useState(null);
  const [gl, setGl] = useState(null);
  const touch = useRef(null);
  const swiped = useRef(false);
  const pickRef = useRef(null);
  const router = useRouter();

  // get every week page, and the cover and spine the flying case shows, ready while the visitor browses, so opening
  // a CD doesn't wait or paint mid-animation (the paints are queued one per idle moment; see shell/stage.js)
  useEffect(() => {
    const id = (window.requestIdleCallback || setTimeout)(() => {
      cds.forEach((c) => { router.prefetch(`/${c.week}`); coverURL(c, 512); spineURL(c); });
    });
    return () => (window.cancelIdleCallback || clearTimeout)(id);
  }, [router]);

  // ?cd=N: we've just come back from that CD. Read once and kept: the URL is cleaned straight after, and in
  // development React runs this effect twice, which used to make the second run think nobody was coming back and
  // drop the flying case before the shelf had caught it.
  const backFrom = useRef(null);
  useEffect(() => {
    setGl(hasWebGL());
    if (backFrom.current == null) backFrom.current = Number(new URLSearchParams(window.location.search).get("cd")) || 0;
    const n = backFrom.current;
    if (n >= 1 && n <= cds.length) {
      setSelected(n - 1);
      setReturning(n - 1);
      window.history.replaceState(null, "", "/");
    } else {
      arrived();
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const open = useCallback((i) => {
    if (opening != null) return;
    getEngine().unlock(); // inside the gesture, so the soundtrack is allowed to start
    setSelected(i);
    setOpening(i);
    if (!gl) openCd(cds[i]);
  }, [opening, gl, openCd]);

  // hovering a case pulls it out exactly like the arrow keys do
  const hover = useCallback((i) => {
    if (opening != null) return;
    setHovered(i);
    if (i != null) setSelected(i);
  }, [opening]);

  const move = useCallback((d) => setSelected((s) => Math.min(cds.length - 1, Math.max(0, s + d))), []);

  useEffect(() => {
    const onKey = (e) => {
      if (opening != null || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target.closest?.("input, textarea")) return;
      if (e.key === "ArrowRight") { e.preventDefault(); move(1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); move(-1); }
      else if (e.key === "Home") { e.preventDefault(); setSelected(0); }
      else if (e.key === "End") { e.preventDefault(); setSelected(cds.length - 1); }
      else if (e.key === "Enter" && !e.target.closest?.("button, a")) { e.preventDefault(); open(selected); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [move, open, selected, opening]);

  const pick = (e) => (e.target.closest?.(".shelf-stage") ? pickRef.current?.(e.clientX, e.clientY) ?? null : null);
  const onPointerMove = (e) => {
    if (e.pointerType !== "mouse" || opening != null) return;
    // browsers also send a move, with no movement, when the page changes under a resting mouse: coming back to the
    // shelf must not select whatever CD happens to be under the cursor
    if (!e.movementX && !e.movementY) return;
    hover(pick(e));
  };
  const onPointerDown = (e) => { swiped.current = false; if (e.pointerType !== "mouse") touch.current = { x: e.clientX, y: e.clientY, t: Date.now() }; };
  const onPointerUp = (e) => {
    const t = touch.current;
    touch.current = null;
    if (!t) return;
    const dx = e.clientX - t.x, dy = e.clientY - t.y;
    if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.3) { swiped.current = true; move(dx < 0 ? 1 : -1); }
  };
  const onClick = (e) => {
    if (swiped.current || opening != null) return;
    const i = pick(e);
    if (i != null) open(i);
  };

  const cd = cds[hovered ?? selected];
  const info = albums.find((a) => a.n === cd.n);

  return (
    <main id="main" className="shelf" onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerMove={onPointerMove} onPointerLeave={() => hover(null)} onClick={onClick} data-opening={opening != null || undefined} data-pointing={hovered != null || undefined}>
      <div className="shelf-stage">
        {gl && (
          <ShelfScene
            selected={selected}
            hovered={hovered}
            opening={opening}
            returning={returning}
            reduced={reduced}
            pickRef={pickRef}
            onOpened={(i) => openCd(cds[i])}
            onReturned={() => arrived()}
          />
        )}
        {gl === false && (
          <div className="shelf-fallback">
            {cds.map((c, i) => (
              <button key={c.n} type="button" className="fallback-spine" data-selected={i === selected || undefined} onClick={() => open(i)} tabIndex={-1} aria-hidden="true">
                <SpineArt cd={c} />
              </button>
            ))}
          </div>
        )}
      </div>

      <header className="shelf-head">
        <p className="shelf-kicker">{archive.course} · {archive.term}</p>
        <h1 className="shelf-title">The Twelve-CD <em>Archive</em></h1>
        <p className="shelf-by">{archive.author}</p>
      </header>

      <section className="shelf-card" aria-live="polite">
        <p className="shelf-card-era">{cd.era}</p>
        <p className="shelf-card-num">CD {cdNumber(cd.n)} <span>/ 12</span></p>
        <h2 className="shelf-card-album" style={{ color: cd.color }}>{cd.album}</h2>
        <p className="shelf-card-meta">{info?.eyebrow}{info?.headline ? ` · ${info.headline}` : ""}</p>
        {info?.description && <p className="shelf-card-desc">{info.description}</p>}
      </section>

      <p className="shelf-hints" aria-hidden="true">
        <span><kbd>←</kbd> <kbd>→</kbd> EXPLORE</span>
        <span><kbd>ENTER</kbd> TO OPEN</span>
        <span className="shelf-hint-touch">SWIPE · TAP TO OPEN</span>
      </p>

      <nav className="shelf-index" aria-label="The twelve CDs">
        <ol>
          {cds.map((c, i) => {
            const a = albums.find((x) => x.n === c.n);
            return (
              <li key={c.n}>
                <button type="button" onFocus={() => setSelected(i)} onMouseEnter={() => hover(i)} onMouseLeave={() => hover(null)} onClick={() => open(i)} aria-current={i === selected || undefined} style={{ "--c": c.color }}>
                  <span className="idx-n">{cdNumber(c.n)}</span>
                  <span className="idx-t">{c.album}</span>
                  <span className="sr-only">: week {c.n}, {a?.headline}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>
    </main>
  );
}
