"use client";

import { useEffect, useState } from "react";
import { paintCover, paintSpine } from "./paint.js";

// Painted covers are cached as data URLs so the shelf, the transition and the week pages share one drawing.
const covers = new Map();
const spines = new Map();

export function coverURL(cd, size = 1024) {
  const key = `${cd.n}:${size}`;
  if (!covers.has(key)) covers.set(key, paintCover(cd, document.createElement("canvas"), size).then((c) => c.toDataURL("image/jpeg", 0.9)));
  return covers.get(key);
}

export function spineURL(cd) {
  if (!spines.has(cd.n)) spines.set(cd.n, paintSpine(cd, document.createElement("canvas"), 900, 72).then((c) => c.toDataURL("image/png")));
  return spines.get(cd.n);
}

export default function CoverArt({ cd, size = 1024, className = "", alt, style }) {
  const [src, setSrc] = useState(null);
  useEffect(() => {
    let live = true;
    coverURL(cd, size).then((url) => live && setSrc(url));
    return () => { live = false; };
  }, [cd, size]);
  const label = alt ?? `Cover of CD ${cd.n}, ${cd.album}`;
  return src
    ? <img className={`cover-art ${className}`} src={src} alt={label} style={style} draggable={false} />
    : <span className={`cover-art cover-art-loading ${className}`} role="img" aria-label={label} style={{ background: cd.color, ...style }} />;
}

export function SpineArt({ cd, className = "" }) {
  const [src, setSrc] = useState(null);
  useEffect(() => {
    let live = true;
    spineURL(cd).then((url) => live && setSrc(url));
    return () => { live = false; };
  }, [cd]);
  return src ? <img className={`spine-art ${className}`} src={src} alt="" draggable={false} /> : <span className={`spine-art ${className}`} style={{ background: cd.color }} />;
}
