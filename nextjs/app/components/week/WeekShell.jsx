"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { cds, cdNumber } from "../../../archive/cds.mjs";
import { useArchive, useEngineState } from "../shell/ArchiveShell.jsx";
import { getEngine } from "../shell/audio.js";
import CoverArt, { SpineArt } from "../covers/CoverArt.jsx";

// The packaging around every week: the obi strip (disc badge, back to shelf, tracklist), the neighbouring CDs'
// spines at the screen edges, the soundtrack player, and Esc. It should feel like album packaging, not a navbar.
export default function WeekShell({ n, tracks = [], page = null, children }) {
  const cd = cds[n - 1];
  const prev = cds[n - 2] || null;
  const next = cds[n] || null;
  const { goToCd, backToShelf, arrived } = useArchive();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const engine = useEngineState();
  const playing = engine?.playing && engine.n === n;
  const nn = cdNumber(n);

  useEffect(() => {
    arrived(n);
    const e = getEngine();
    if (e.unlocked) e.play(cd);
    const root = document.documentElement;
    root.style.setProperty("--mute-ink", cd.palette.ink);
    root.style.setProperty("--mute-bg", `color-mix(in srgb, ${cd.palette.bg} 80%, transparent)`);
    document.body.style.background = cd.palette.bg;
    return () => { root.style.removeProperty("--mute-ink"); root.style.removeProperty("--mute-bg"); document.body.style.background = ""; };
  }, [n]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest?.("input, textarea, select, [contenteditable]")) return;
      if (e.key === "Escape") {
        if (open) return setOpen(false);
        if (document.querySelector("[data-modal-open]")) return;
        e.preventDefault();
        if (page) router.push(`/${cd.week}`);
        else backToShelf(cd);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, page, cd, backToShelf, router]);

  const vars = Object.fromEntries(Object.entries(cd.palette).map(([k, v]) => [`--${k}`, v]));

  return (
    <div className={`album w${nn}${page ? " album-liner" : ""}`} style={{ ...vars, "--cd": cd.color }} data-cd={n}>
      <nav className="obi" aria-label="Album" data-playing={playing || undefined}>
        <button type="button" onClick={() => backToShelf(cd)} title="Back to the shelf (Esc)">
          <span aria-hidden="true">←</span><span className="obi-shelf-label">Shelf</span>
        </button>
        <Link href={`/${cd.week}`} className="obi-num" aria-label={`CD ${n} of 12, ${cd.album}`}>
          <span className="obi-disc" aria-hidden="true" />
          <b>CD {nn}</b><span>/ 12</span>
        </Link>
        <button type="button" aria-expanded={open} aria-controls="tracklist" onClick={() => setOpen((o) => !o)}>
          <span aria-hidden="true">≡</span><span className="obi-tracks-label">Tracklist</span>
        </button>
      </nav>

      {open && (
        <div id="tracklist" className="tracklist" role="dialog" aria-label={`${cd.album}: tracklist`}>
          <h2>CD {nn} · {cd.album}</h2>
          <ol>
            <li><Link href={`/${cd.week}`} onClick={() => setOpen(false)}><span>00</span><span>The album<span className="tl-kind">Week {n} · {cd.date}</span></span></Link></li>
            {tracks.map((t, i) => (
              <li key={t.href}>
                <Link href={t.href} onClick={() => setOpen(false)} aria-current={page === t.slug ? "page" : undefined}>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  <span>{t.title}<span className="tl-kind">{t.status === "idea" ? "ideas · not made yet" : t.kind}</span></span>
                </Link>
              </li>
            ))}
          </ol>
          <h2 style={{ marginTop: 22 }}>The other CDs</h2>
          <div className="tracklist-other">
            {cds.map((c) => (
              <button key={c.n} type="button" aria-current={c.n === n || undefined} aria-label={`CD ${c.n}: ${c.album}`} onClick={() => { setOpen(false); if (c.n !== n) goToCd(c); }}>
                <CoverArt cd={c} size={256} alt="" />
              </button>
            ))}
          </div>
        </div>
      )}

      {prev && (
        <button type="button" className="edge-spine edge-prev" onClick={() => goToCd(prev)} aria-label={`Previous CD: ${prev.n}, ${prev.album}`}>
          <SpineArt cd={prev} /><span className="edge-label">← CD {cdNumber(prev.n)}</span>
        </button>
      )}
      {next && (
        <button type="button" className="edge-spine edge-next" onClick={() => goToCd(next)} aria-label={`Next CD: ${next.n}, ${next.album}`}>
          <SpineArt cd={next} /><span className="edge-label">CD {cdNumber(next.n)} →</span>
        </button>
      )}

      <main id="main" className="album-main">{children}</main>

      <footer className="album-footer">
        <span>CD {nn} · {cd.album} · Week {n} · {cd.date}</span>
        <span>
          {prev && <button type="button" onClick={() => goToCd(prev)}>← {prev.album}</button>}{" "}
          <button type="button" onClick={() => backToShelf(cd)}>Back to the shelf</button>{" "}
          {next && <button type="button" onClick={() => goToCd(next)}>{next.album} →</button>}
        </span>
      </footer>

      <Player cd={cd} playing={playing} unlocked={engine?.unlocked} />
    </div>
  );
}

function Player({ cd, playing, unlocked }) {
  const canvas = useRef(null);
  const bar = useRef(null);
  const [vol, setVol] = useState(0.8);
  useEffect(() => { setVol(getEngine().volume); }, []);

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const x = c.getContext("2d");
    const data = new Uint8Array(256);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf;
    const draw = (t) => {
      const w = (c.width = c.clientWidth * 2), h = (c.height = c.clientHeight * 2);
      x.clearRect(0, 0, w, h);
      x.strokeStyle = getComputedStyle(c).color;
      x.lineWidth = 2;
      x.beginPath();
      const e = getEngine();
      const live = playing && e.levels(data);
      for (let i = 0; i < 128; i++) {
        const v = live ? (data[i * 2] - 128) / 128 : (playing || reduced ? 0 : Math.sin(i / 8 + t / 600) * 0.06);
        const px = (i / 127) * w, py = h / 2 + v * h * 0.9;
        i ? x.lineTo(px, py) : x.moveTo(px, py);
      }
      x.stroke();
      if (bar.current) {
        const len = e.track?.length || 0;
        bar.current.style.width = playing && len ? `${((e.elapsed() % len) / len) * 100}%` : "0%";
      }
      if (!reduced || playing) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  return (
    <section className="player" aria-label="Soundtrack">
      {!unlocked && !playing && <span className="player-hint">▶ Press play for the soundtrack</span>}
      <button type="button" className="player-btn" onClick={() => getEngine().toggle(cd)} aria-label={playing ? "Pause the soundtrack" : "Play the soundtrack"}>
        {playing
          ? <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="3" y="2" width="3.5" height="12" /><rect x="9.5" y="2" width="3.5" height="12" /></svg>
          : <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4 2l10 6-10 6z" /></svg>}
      </button>
      <div className="player-meta">
        <p className="player-title">{cd.soundtrack.title}</p>
        <p className="player-composer">{cd.soundtrack.composer}{cd.soundtrack.status !== "real" ? " · swap in archive/cds.mjs" : ""}</p>
        <canvas ref={canvas} className="player-wave" aria-hidden="true" />
        <div className="player-progress" aria-hidden="true"><span ref={bar} /></div>
      </div>
      <input className="player-vol" type="range" min="0" max="1" step="0.01" value={vol} aria-label="Volume" onChange={(e) => { const v = Number(e.target.value); setVol(v); getEngine().setVolume(v); }} />
    </section>
  );
}
