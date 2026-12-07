// Small readers that pull pieces out of a week's Markdown, so the art-directed layouts show the content's own
// words instead of retyping them. Nothing here invents text.

// Strip the leading "# Title" line.
export function body(doc) {
  return (doc?.content || "").replace(/^\s*#\s+[^\n]+(?:\r?\n|$)/, "");
}

// Split Markdown into [{ title, level, text }] at headings of the given level (2 = "##").
export function sections(markdown, level = 2) {
  const marker = "#".repeat(level);
  const re = new RegExp(`^${marker}\\s+(.+)$`, "gm");
  const out = [];
  let match;
  let last = null;
  let intro = null;
  const text = markdown || "";
  while ((match = re.exec(text))) {
    if (last) last.text = text.slice(last.start, match.index).trim();
    else intro = text.slice(0, match.index).trim();
    last = { title: match[1].trim(), level, start: match.index + match[0].length };
    out.push(last);
  }
  if (last) last.text = text.slice(last.start).trim();
  else intro = text.trim();
  return { intro, list: out.map(({ title, text: t }) => ({ title, text: t })) };
}

// The text under the first heading whose title matches (string = starts with, case-insensitive; or a RegExp).
export function section(doc, name, level = 2) {
  const { list } = sections(body(doc), level);
  const test = name instanceof RegExp ? (t) => name.test(t) : (t) => t.toLowerCase().startsWith(String(name).toLowerCase());
  return list.find((s) => test(s.title))?.text ?? "";
}

// Everything before the first "##" heading.
export function intro(doc) {
  return sections(body(doc)).intro;
}

export const TAUGHT = /^What it taught me/i;

// The "What it taught me about media or AI" section, and the body without it.
export function taught(doc) {
  return section(doc, TAUGHT);
}

export function withoutTaught(markdown) {
  return (markdown || "").replace(/^##\s+What it taught me[^\n]*\n[\s\S]*?(?=^##\s|(?![\s\S]))/m, "").trim();
}

// True when a section is still a "to fill in" stub.
export function isStub(text) {
  const t = (text || "").trim();
  return !t || /^\*?\s*(to fill in|to write|to add)\b/i.test(t.replace(/^\*+/, "")) && t.length < 400;
}

// GFM tables → [{ header: [...], rows: [[...], ...] }]
export function tables(markdown) {
  const lines = (markdown || "").split(/\r?\n/);
  const out = [];
  for (let i = 0; i < lines.length - 1; i++) {
    if (/^\s*\|.*\|\s*$/.test(lines[i]) && /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1])) {
      const cells = (line) => line.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const header = cells(lines[i]);
      const rows = [];
      let j = i + 2;
      while (j < lines.length && /^\s*\|.*\|\s*$/.test(lines[j])) rows.push(cells(lines[j++]));
      out.push({ header, rows });
      i = j;
    }
  }
  return out;
}

// ![alt](src) images → [{ alt, src }]
export function images(markdown) {
  return [...(markdown || "").matchAll(/!\[([^\]]*)\]\(([^)\s]+)\)/g)].map((m) => ({ alt: m[1], src: m[2] }));
}

// Top-level bullet list items → ["...", ...]
export function bullets(markdown) {
  return (markdown || "").split(/\r?\n/).filter((l) => /^[-*]\s+/.test(l)).map((l) => l.replace(/^[-*]\s+/, "").trim());
}

// Numbered list items → ["...", ...]
export function numbered(markdown) {
  return (markdown || "").split(/\r?\n/).filter((l) => /^\d+\.\s+/.test(l)).map((l) => l.replace(/^\d+\.\s+/, "").trim());
}

// Paragraphs (blank-line separated, not lists/tables/headings/images)
export function paragraphs(markdown) {
  return (markdown || "").split(/\n\s*\n/).map((p) => p.trim()).filter((p) => p && !/^(?:[-*]\s|\d+\.\s|\||#|!\[|```|>)/.test(p));
}

// Inline Markdown → plain text (for labels, alt text, canvas).
export function plainText(md) {
  return (md || "").replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[*_`]/g, "").trim();
}

// Split a transcription page into its blocks: each "## IMG_xxxx" heading with its scan and text.
export function scanBlocks(markdown) {
  const parts = markdown.split(/^(?=##\s+IMG_|###\s+IMG_)/m);
  const head = parts.shift();
  return {
    head,
    blocks: parts.map((part) => {
      const title = part.match(/^#{2,3}\s+(.+)$/m)?.[1]?.trim() || "";
      const rest = part.replace(/^#{2,3}\s+.+$/m, "");
      const img = rest.match(/!\[([^\]]*)\]\(([^)\s]+)\)/);
      return { title, img: img ? { alt: img[1], src: img[2] } : null, text: rest.replace(/!\[[^\]]*\]\([^)\s]+\)/, "").replace(/^\s*---\s*$/gm, "").trim() };
    }),
  };
}

