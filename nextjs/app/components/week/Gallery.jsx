"use client";

import { useCallback, useEffect, useState } from "react";

// A wall of images that open full-size. Arrow keys move, Esc closes (and doesn't leave the album).
export default function Gallery({ images, className = "", itemClassName = "", render, label = "Gallery" }) {
  const [open, setOpen] = useState(null);
  const close = useCallback(() => setOpen(null), []);
  useEffect(() => {
    if (open == null) return;
    const onKey = (e) => {
      if (e.key === "Escape") { e.stopPropagation(); close(); }
      if (e.key === "ArrowRight") setOpen((i) => (i + 1) % images.length);
      if (e.key === "ArrowLeft") setOpen((i) => (i - 1 + images.length) % images.length);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open, images.length, close]);
  const img = open != null ? images[open] : null;
  return (
    <>
      <ul className={className} aria-label={label}>
        {images.map((im, i) => (
          <li key={im.src + i} className={itemClassName} style={{ "--i": i }}>
            <button type="button" onClick={() => setOpen(i)} aria-label={`Enlarge: ${im.alt}`}>
              {render ? render(im, i) : <img src={im.src} alt={im.alt} loading="lazy" />}
            </button>
            {im.caption && <span className="g-caption">{im.caption}</span>}
          </li>
        ))}
      </ul>
      {img && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={img.alt} data-modal-open onClick={close}>
          <figure onClick={(e) => e.stopPropagation()}>
            <img src={img.src} alt={img.alt} />
            <figcaption>{img.caption || img.alt}<span>{open + 1} / {images.length} · ← → · Esc</span></figcaption>
          </figure>
          <button type="button" className="lightbox-close" onClick={close} aria-label="Close">×</button>
        </div>
      )}
    </>
  );
}
