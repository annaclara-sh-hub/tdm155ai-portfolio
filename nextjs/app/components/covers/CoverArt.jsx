"use client";

import { useEffect, useState } from "react";
import { paintCover, paintSpine } from "./paint.js";
import { whenIdle } from "../shell/stage.js";

// Painted covers are cached as data URLs so the shelf, the transition and the week pages share one drawing.
// Painting one is a solid chunk of main-thread work (draw, grain, JPEG encode), so unless a caller needs it now
// (`eager`: the flying case and the mini case it lands in), it waits for idle time and never runs mid-transition.
const covers = new Map();
const spines = new Map();

function entry(map, key, paint) {
  if (!map.has(key)) {
    let started = false, resolve;
    const promise = new Promise((r) => { resolve = r; });
    const run = () => { if (!started) { started = true; resolve(paint()); } return promise; };
    map.set(key, { promise, run, queued: false });
  }
  return map.get(key);
}

function get(e, eager) {
  if (eager) return e.run();
  if (!e.queued) { e.queued = true; whenIdle(e.run); }
  return e.promise;
}

export function coverURL(cd, size = 1024, eager = false) {
  return get(entry(covers, `${cd.n}:${size}`, () => paintCover(cd, document.createElement("canvas"), size).then((c) => c.toDataURL("image/jpeg", 0.9))), eager);
}

export function spineURL(cd, eager = false) {
  return get(entry(spines, cd.n, () => paintSpine(cd, document.createElement("canvas"), 900, 72).then((c) => c.toDataURL("image/png"))), eager);
}

export default function CoverArt({ cd, size = 1024, className = "", alt, style, eager = false }) {
  const [src, setSrc] = useState(null);
  useEffect(() => {
    let live = true;
    coverURL(cd, size, eager).then((url) => live && setSrc(url));
    return () => { live = false; };
  }, [cd, size, eager]);
  const label = alt ?? `Cover of CD ${cd.n}, ${cd.album}`;
  return src
    ? <img className={`cover-art ${className}`} src={src} alt={label} style={style} draggable={false} />
    : <span className={`cover-art cover-art-loading ${className}`} role="img" aria-label={label} style={{ background: cd.color, ...style }} />;
}

export function SpineArt({ cd, className = "", eager = false }) {
  const [src, setSrc] = useState(null);
  useEffect(() => {
    let live = true;
    spineURL(cd, eager).then((url) => live && setSrc(url));
    return () => { live = false; };
  }, [cd, eager]);
  return src ? <img className={`spine-art ${className}`} src={src} alt="" draggable={false} /> : <span className={`spine-art ${className}`} style={{ background: cd.color }} />;
}
