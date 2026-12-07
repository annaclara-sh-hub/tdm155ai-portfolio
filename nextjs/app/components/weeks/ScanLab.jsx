"use client";

import { useState } from "react";

// Mark the transcription conventions so the machine's doubts are visible: [word?], [illegible], [handwritten: …].
function marked(text) {
  const clean = text.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/(^|[^*])\*([^*\n]+)\*/g, "$1$2").replace(/^#+\s*/gm, "").replace(/~~([^~]+)~~/g, "⟨$1⟩");
  const parts = clean.split(/(\[[^\]]+\]|⟨[^⟩]+⟩)/g);
  return parts.map((p, i) => {
    if (/^⟨/.test(p)) return <del key={i}>{p.slice(1, -1)}</del>;
    if (!/^\[/.test(p)) return p;
    const cls = /illegible|\?\]/.test(p) ? "doubt" : /handwritten/i.test(p) ? "hand" : "note";
    return <mark key={i} className={`m-${cls}`}>{p}</mark>;
  });
}

export default function ScanLab({ folders }) {
  const [f, setF] = useState(0);
  const [i, setI] = useState(0);
  const folder = folders[f];
  const block = folder.blocks[i] || folder.blocks[0];
  const go = (d) => setI((x) => (x + d + folder.blocks.length) % folder.blocks.length);
  return (
    <div className="scanlab">
      <div className="scanlab-tabs" role="tablist" aria-label="Archive folders">
        {folders.map((x, k) => (
          <button key={x.slug} role="tab" aria-selected={k === f} onClick={() => { setF(k); setI(0); }}>
            <span>{String(k + 1).padStart(2, "0")}</span>{x.title.replace(/^"|"$/g, "")}
          </button>
        ))}
      </div>
      <div className="scanlab-bench" role="tabpanel" aria-label={folder.title}>
        <figure className="scanlab-scan">
          <div className="scanlab-frame">
            <img key={block.src} src={block.src} alt={`Archival photograph ${block.title}`} />
            <span className="scanlab-beam" aria-hidden="true" />
          </div>
          <figcaption>{block.title} · photograph {i + 1} of {folder.blocks.length} shown here</figcaption>
        </figure>
        <div className="scanlab-read">
          <p className="scanlab-label">Machine reading</p>
          {block.text
            ? <div className="scanlab-text" key={block.src}>{marked(block.text)}</div>
            : <p className="scanlab-empty"><span className="flag flag-idea">Scans only</span> Not transcribed yet. This folder is photographs only for now.</p>}
          <div className="scanlab-nav">
            <button type="button" onClick={() => go(-1)} aria-label="Previous scan">←</button>
            <button type="button" onClick={() => go(1)} aria-label="Next scan">→</button>
            <a href={folder.href}>All of “{folder.title.replace(/^"|"$/g, "").split(":")[0]}” →</a>
          </div>
        </div>
      </div>
      <div className="scanlab-strip" aria-label="Scans in this folder">
        {folder.blocks.map((b, k) => (
          <button key={b.src} type="button" aria-current={k === i || undefined} onClick={() => setI(k)} aria-label={`Show ${b.title}`}>
            <img src={b.src} alt="" loading="lazy" />
          </button>
        ))}
      </div>
    </div>
  );
}
