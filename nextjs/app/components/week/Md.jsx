import Markdown from "../Markdown.jsx";
import { isStub } from "../../../lib/sections.mjs";

// A piece of a week's Markdown, rendered in place. `doc` resolves its relative links.
// Empty or unwritten ("To fill in…") text renders nothing.
export default function Md({ doc, source, className = "" }) {
  if (!source || !source.trim() || isStub(source)) return null;
  return <div className={`md ${className}`}><Markdown doc={doc} source={source} /></div>;
}
