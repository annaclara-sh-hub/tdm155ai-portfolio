import Link from "next/link";
import Markdown from "../Markdown.jsx";
import Taught from "./Taught.jsx";
import { body, withoutTaught } from "../../../lib/sections.mjs";
import { cdNumber } from "../../../archive/cds.mjs";

// Split a transcription page into its blocks: each "## IMG_xxxx" heading with its scan and text.
function scanBlocks(markdown) {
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

// A sub-page, in its week's palette and type: the "liner notes" inside the album.
export default function LinerNotes({ cd, group, doc }) {
  const content = withoutTaught(body(doc));
  const i = group.docs.indexOf(doc);
  const prev = group.docs[i - 1];
  const next = group.docs[i + 1];
  const transcript = doc.data.kind === "transcription";
  const split = transcript ? scanBlocks(content) : null;
  return (
    <article className="liner">
      <header className="liner-head">
        <p className="liner-kicker"><Link href={`/${cd.week}`}>CD {cdNumber(cd.n)} · {cd.album}</Link> · liner notes {String(i + 1).padStart(2, "0")}{doc.data.status === "idea" ? " · ideas, not made yet" : doc.data.kind ? ` · ${doc.data.kind}` : ""}</p>
        <h1 className="liner-title">{doc.title}</h1>
        {doc.description && <p className="liner-desc">{doc.description}</p>}
      </header>
      {transcript ? (
        <div className="liner-body liner-scans">
          <div className="md"><Markdown doc={doc} source={split.head} /></div>
          {split.blocks.map((b) => (
            <section className="scan-row" key={b.title} id={b.title.toLowerCase().replace(/[^\w]+/g, "-")}>
              <h2>{b.title}</h2>
              <div className="scan-img">{b.img ? <img src={b.img.src} alt={`Scan ${b.img.alt}`} loading="lazy" /> : <span className="stub">No photograph for this one in the set.</span>}</div>
              <div className="scan-text md"><Markdown doc={doc} source={b.text} /></div>
            </section>
          ))}
        </div>
      ) : (
        <div className="liner-body md"><Markdown doc={doc} source={content} /></div>
      )}
      <Taught doc={doc} />
      <nav className="liner-pager" aria-label="More liner notes">
        {prev ? <Link href={prev.href}><span>← Previous</span>{prev.title}</Link> : <Link href={`/${cd.week}`}><span>← The album</span>{cd.album}</Link>}
        {next ? <Link href={next.href}><span>Next →</span>{next.title}</Link> : <Link href={`/${cd.week}`}><span>Back to the album →</span>{cd.album}</Link>}
      </nav>
    </article>
  );
}
