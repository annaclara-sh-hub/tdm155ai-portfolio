// A media slot with nothing real in it yet. Hatched and labelled so it can never pass for documentation.
// `slot` is an entry from archive/cds.mjs: { src, status, alt }.
const icons = { video: "▶", image: "◻", audio: "♪", photo: "◎" };

export default function Placeholder({ slot, kind = "image", className = "", style, children }) {
  return (
    <figure className={`placeholder ${className}`} style={style} data-kind={kind}>
      <span className="placeholder-tag">Placeholder</span>
      <span className="placeholder-kind">{kind}</span>
      <span className="placeholder-icon" aria-hidden="true">{icons[kind] || "◻"}</span>
      {children}
      <figcaption>
        <p className="placeholder-alt">{slot?.alt || "Not made yet."}</p>
        <p className="placeholder-how">Swap in: archive/cds.mjs</p>
      </figcaption>
    </figure>
  );
}

// Shows the real file when a slot has one, a placeholder otherwise.
export function Slot({ slot, kind = "image", className = "", style }) {
  if (slot?.src && slot.status === "real") {
    if (kind === "video") return <video className={className} style={style} src={slot.src} controls playsInline preload="metadata" aria-label={slot.alt} />;
    if (kind === "audio") return <audio className={className} style={style} src={slot.src} controls preload="metadata" aria-label={slot.alt} />;
    return <img className={className} style={style} src={slot.src} alt={slot.alt || ""} loading="lazy" />;
  }
  return <Placeholder slot={slot} kind={kind} className={className} style={style} />;
}
