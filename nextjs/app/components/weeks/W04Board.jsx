"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// The 36-video inspiration board as a dance floor of tiles. Hover/focus shows the second still; a click opens
// the video's card. Esc closes the card (and only the card: data-modal-open tells the album shell to ignore it).
export default function W04Board({ groups, tiles }) {
  const [open, setOpen] = useState(null);
  const lastFocus = useRef(null);
  const closeRef = useRef(null);

  const close = useCallback(() => {
    setOpen(null);
    const el = lastFocus.current;
    if (el) el.focus();
  }, []);

  useEffect(() => {
    if (open == null) return;
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") { e.stopPropagation(); close(); }
      if (e.key === "ArrowRight") setOpen((i) => (i + 1) % tiles.length);
      if (e.key === "ArrowLeft") setOpen((i) => (i - 1 + tiles.length) % tiles.length);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open, tiles.length, close]);

  const t = open != null ? tiles[open] : null;

  return (
    <>
      {groups.map((g) => {
        const mine = tiles.map((tile, i) => ({ tile, i })).filter(({ tile }) => tile.group === g.title);
        return (
          <div className="w04-group" key={g.title}>
            <div className="w04-group-head">
              <h3>{g.title}</h3>
              <div className="w04-group-intro">{g.intro}</div>
            </div>
            <ul className="w04-tiles">
              {mine.map(({ tile, i }) => (
                <li key={tile.n} style={{ "--i": i }}>
                  <button type="button" className="w04-tile" onClick={(e) => { lastFocus.current = e.currentTarget; setOpen(i); }} aria-haspopup="dialog" aria-label={`${tile.n}. ${tile.song}, ${tile.artist}${tile.year ? ` (${tile.year})` : ""}: open details`}>
                    <span className="w04-tile-img">
                      {tile.imgs[0] && <img src={tile.imgs[0].src} alt={tile.imgs[0].alt} loading="lazy" />}
                      {tile.imgs[1] && <img className="w04-tile-alt" src={tile.imgs[1].src} alt="" loading="lazy" />}
                    </span>
                    <span className="w04-tile-n">{String(tile.n).padStart(2, "0")}</span>
                    <span className="w04-tile-cap"><b>{tile.song}</b><span>{tile.artist}{tile.year && ` · ${tile.year}`}</span></span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        );
      })}

      {t && (
        <div className="w04-modal" role="dialog" aria-modal="true" aria-labelledby="w04-modal-title" data-modal-open onClick={close}>
          <article className="w04-card-detail" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="w04-close" ref={closeRef} onClick={close} aria-label="Close">×</button>
            <p className="w04-modal-kicker">{String(t.n).padStart(2, "0")} · {t.group}</p>
            <h3 id="w04-modal-title">{t.song}</h3>
            <p className="w04-modal-artist">{t.artist}{t.year && ` · ${t.year}`}</p>
            <div className="w04-modal-stills">
              {t.imgs.map((im) => (
                <figure key={im.src}>
                  <img src={im.src} alt={im.alt} />
                  <figcaption>{im.alt}</figcaption>
                </figure>
              ))}
            </div>
            {t.detail}
            <p className="w04-modal-foot">
              {t.url && <a href={t.url} target="_blank" rel="noreferrer">Watch on YouTube ↗</a>}
              <span>{open + 1} / {tiles.length} · ← → · Esc</span>
            </p>
          </article>
        </div>
      )}
    </>
  );
}
