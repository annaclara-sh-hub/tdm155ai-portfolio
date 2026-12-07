import Markdown from "../Markdown.jsx";
import { isStub } from "../../../lib/sections.mjs";

// A piece of a week's Markdown, rendered in place. `doc` resolves its relative links.
// Stubs ("To fill in…") are shown as visibly unfinished.
export default function Md({ doc, source, className = "", stubLabel }) {
  if (!source || !source.trim()) return null;
  if (isStub(source)) return <div className={`md ${className}`}><span className="stub">{source.replace(/^\*+|\*+$/g, "").replace(/^(to fill in|to write|to add):?\s*/i, "") || stubLabel || "not written yet"}</span></div>;
  return <div className={`md ${className}`}><Markdown doc={doc} source={source} /></div>;
}
