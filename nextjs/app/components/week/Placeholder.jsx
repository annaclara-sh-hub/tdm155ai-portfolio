// Media slots from archive/cds.mjs: { src, status, alt }. Only real files are shown. A slot with nothing real
// in it renders nothing, so the page never shows an empty frame or a "to add" label.
export function isReal(slot) {
  return Boolean(slot?.src && slot.status === "real");
}

export default function Placeholder() {
  return null;
}

// Shows the real file when a slot has one, nothing otherwise.
export function Slot({ slot, kind = "image", className = "", style }) {
  if (!isReal(slot)) return null;
  if (kind === "video") return <video className={className} style={style} src={slot.src} controls playsInline preload="metadata" aria-label={slot.alt} />;
  if (kind === "audio") return <audio className={className} style={style} src={slot.src} controls preload="metadata" aria-label={slot.alt} />;
  return <img className={className} style={style} src={slot.src} alt={slot.alt || ""} loading="lazy" />;
}
