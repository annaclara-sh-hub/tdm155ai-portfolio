import Md from "./Md.jsx";
import { isStub, taught } from "../../../lib/sections.mjs";

// "What it taught me about media or AI". Every week page and every liner-notes page ends with it, filled or not.
// `subs` = sub-pages whose own answers are filled in, shown underneath.
export default function Taught({ doc, title = "What it taught me about media or AI", subs = [], className = "" }) {
  const text = taught(doc);
  const empty = isStub(text);
  const filledSubs = subs.map((d) => ({ d, t: taught(d) })).filter(({ t }) => !isStub(t));
  return (
    <section className={`taught ${empty ? "taught-empty" : ""} ${className}`} aria-labelledby={`taught-${doc.slug}`}>
      <span className="taught-label">Liner note</span>
      <h2 className="taught-q" id={`taught-${doc.slug}`}>{title}</h2>
      <div className="taught-a">{empty ? <span className="stub">{(text || "").replace(/^\*+|\*+$/g, "").replace(/^to fill in\.?/i, "") || "Not written yet."}</span> : <Md doc={doc} source={text} />}</div>
      {filledSubs.map(({ d, t }) => (
        <div className="taught-sub" key={d.slug}>
          <h3>From “{d.title}”</h3>
          <Md doc={d} source={t} />
        </div>
      ))}
    </section>
  );
}
