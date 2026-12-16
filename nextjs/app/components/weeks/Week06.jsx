import "./w06.css";
import Md from "../week/Md.jsx";
import Taught from "../week/Taught.jsx";
import Reveal from "../week/Reveal.jsx";
import { Slot } from "../week/Placeholder.jsx";
import W06Mode from "./W06Mode.jsx";
import W06Filter from "./W06Filter.jsx";
import { TAUGHT, body, bullets, intro, paragraphs, section, sections, tables } from "../../../lib/sections.mjs";

// The overview's mermaid flowchart, read as a chain: [{ from, label, to }] with node names.
function chainFrom(markdown) {
  const src = (markdown.match(/```mermaid\n([\s\S]*?)```/) || [])[1] || "";
  const names = {};
  const edges = [];
  for (const m of src.matchAll(/(\w+)(?:\[([^\]]+)\])?\s*-->\s*(?:\|([^|]+)\|\s*)?(\w+)\[([^\]]+)\]/g)) {
    if (m[2]) names[m[1]] = m[2];
    names[m[4]] = m[5];
    edges.push({ from: m[1], label: m[3] || "", to: m[4] });
  }
  return { names, edges };
}

// What a skill page tells Claude: its trigger, where it lives, its steps (the ## headings) and its first command.
function machineView(doc) {
  const b = body(doc);
  return {
    trigger: (b.match(/>\s*\*\*When Claude uses it:\*\*\s*([^\n]+)/) || [])[1] || "",
    lives: (b.match(/>\s*Lives at\s+([^\n]+)/) || [])[1] || "",
    steps: sections(b).list.map((s) => s.title).filter((t) => !TAUGHT.test(t)),
    command: ((b.match(/```bash\n([\s\S]*?)```/) || [])[1] || "").trim(),
  };
}

// CD 06 · THE SKILL FACTORY. A blueprint: each skill drawn as a machine part, with a switch between the
// part as a person reads it and the part as Claude reads it.
export default function Week06({ cd, readme, docs, page }) {
  const first = page["first-skills"];
  const overview = page["skills-overview"];
  const filter = page["boogie-filter"];
  const chainSlugs = ["youtube-to-mp3", "beat-lyric-map", "lipsync-sync"];
  const { names, edges } = chainFrom(body(overview));
  const rows = tables(body(overview))[0]?.rows || [];
  const plain = Object.fromEntries(rows.map((r) => [(r[0].match(/\(([\w-]+)\.md\)/) || [])[1], r[1]]));
  const skills = chainSlugs.map((slug) => ({ doc: page[slug], human: plain[slug], lead: paragraphs(intro(page[slug]))[0] || "", ...machineView(page[slug]) }));
  const firstTwo = [
    { code: "md-to-docx", text: section(first, "Markdown to Word") },
    { code: "yt-to-mp3", text: section(first, "YouTube to MP3") },
  ];
  const looks = bullets(section(filter, "The look it learned")).map((line, i) => {
    const m = line.match(/^\*\*(.+?)\.?\*\*\s*(.*)$/);
    return { key: ["warm", "disco", "vintage"][i] || `l${i}`, label: m ? m[1] : `Look ${i + 1}`, note: <Md doc={filter} source={line} /> };
  });
  const filterAfter = section(filter, "The look it learned").split(/\r?\n/).filter((l) => !/^[-*]\s/.test(l)).join("\n").trim();

  return (
    <div className="w06-page">
      <header className="w06-hero">
        <svg className="w06-gear" viewBox="0 0 200 200" aria-hidden="true">
          <circle cx="100" cy="100" r="62" /><circle cx="100" cy="100" r="22" />
          {Array.from({ length: 12 }, (_, i) => <rect key={i} x="92" y="18" width="16" height="24" transform={`rotate(${i * 30} 100 100)`} />)}
          <line x1="0" y1="100" x2="200" y2="100" /><line x1="100" y1="0" x2="100" y2="200" />
        </svg>
        <div className="w06-hero-text">
          <p className="w06-kicker">CD 06 · {readme.data.eyebrow}</p>
          <h1 className="w06-title">The Skill<br />Factory</h1>
          <p className="w06-lede"><strong>{readme.data.headline}.</strong> {readme.description}</p>
        </div>
        <dl className="w06-titleblock" aria-label="Drawing title block">
          <div><dt>Project</dt><dd>Boogie Wonderland lip-sync video</dd></div>
          <div><dt>Drawing</dt><dd>{cd.album}</dd></div>
          <div><dt>Date</dt><dd>{cd.date}</dd></div>
          <div><dt>Sheets</dt><dd>{docs.length} liner notes</dd></div>
        </dl>
      </header>

      <section className="w06-brief">
        <Reveal className="w06-sheet"><h2 className="w06-label">01 · The assignment</h2><Md doc={readme} source={section(readme, "The assignment")} /></Reveal>
        <Reveal className="w06-sheet" delay={120}><h2 className="w06-label">02 · What I did</h2><Md doc={readme} source={section(readme, "What I did")} /></Reveal>
      </section>

      <section className="w06-section" aria-labelledby="w06-first">
        <p className="w06-kicker">Detail A · made in class</p>
        <h2 id="w06-first" className="w06-h2">The first two skills</h2>
        <Md doc={first} source={intro(first)} className="w06-intro" />
        <div className="w06-parts">
          {firstTwo.map((p, i) => (
            <Reveal key={p.code} className="w06-part" delay={i * 120}>
              <span className="w06-part-code">{p.code}</span>
              <Md doc={first} source={p.text} />
            </Reveal>
          ))}
        </div>
        <div className="w06-where"><Md doc={first} source={paragraphs(body(first)).find((x) => x.startsWith("**Where they live"))} /></div>
        <a className="w06-more" href={first.href}>Read the liner notes →</a>
      </section>

      <section className="w06-section" aria-labelledby="w06-chain">
        <p className="w06-kicker">Detail B · the music video chain</p>
        <h2 id="w06-chain" className="w06-h2">From a link to synced takes</h2>
        <div className="w06-problem"><Md doc={overview} source={paragraphs(body(overview))[0]} /></div>
        <ol className="w06-chainline" aria-label="The chain, step by step">
          {edges.map((e, i) => (
            <li key={i} style={{ "--i": i }}>
              {i === 0 && <span className="w06-node">{names[e.from]}</span>}
              <span className={`w06-pipe${e.label ? "" : " w06-pipe-hand"}`}><span>{e.label || "by hand"}</span></span>
              <span className="w06-node">{names[e.to]}</span>
            </li>
          ))}
        </ol>

        <W06Mode className="w06-modules">
          <div className="w06-module-row">
            {skills.map((s, i) => (
              <Reveal as="article" key={s.doc.slug} className="w06-module" delay={i * 120}>
                <p className="w06-module-kind">{s.doc.data.kind}</p>
                <h3><code>{s.doc.title}</code></h3>
                <div className="w06-human">
                  <Md doc={s.doc} source={s.human} className="w06-big" />
                  <Md doc={s.doc} source={s.lead} />
                </div>
                <div className="w06-machine">
                  <p className="w06-mlabel">description:</p>
                  <p className="w06-trigger">{s.trigger}</p>
                  <p className="w06-mlabel">steps:</p>
                  <ol className="w06-steps">{s.steps.map((t) => <li key={t}>{t.replace(/^\d+\.\s*/, "")}</li>)}</ol>
                  {s.command && <><p className="w06-mlabel">run:</p><pre className="w06-cmd"><code>{s.command}</code></pre></>}
                  {s.lives && <Md doc={s.doc} source={s.lives} className="w06-lives" />}
                </div>
                <a className="w06-more" href={s.doc.href}>Read the full SKILL.md →</a>
              </Reveal>
            ))}
          </div>
        </W06Mode>

        <div className="w06-revisions">
          {section(overview, "What I added") && <div><h3 className="w06-label">Revision · what I added after the first run</h3><Md doc={overview} source={section(overview, "What I added")} /></div>}
          {section(overview, "Division of labor") && <div><h3 className="w06-label">Division of labor</h3><Md doc={overview} source={section(overview, "Division of labor")} /></div>}
        </div>
        <a className="w06-more" href={overview.href}>Read the overview →</a>
      </section>

      <section className="w06-section w06-boogie" aria-labelledby="w06-filter">
        <p className="w06-kicker">Detail C · a style, as a skill</p>
        <h2 id="w06-filter" className="w06-h2">The Boogie filter</h2>
        <Md doc={filter} source={intro(filter)} className="w06-intro" />
        <W06Filter looks={looks} />
        <div className="w06-boogie-foot">
          <Md doc={filter} source={filterAfter} />
          <Slot slot={cd.assets.filterBeforeAfter} kind="image" className="w06-ph" />
        </div>
        <a className="w06-more" href={filter.href}>Read the liner notes →</a>
      </section>

      <section className="w06-section" aria-labelledby="w06-bom">
        <h2 id="w06-bom" className="w06-label">Parts list · liner notes</h2>
        <table className="w06-bom">
          <thead><tr><th scope="col">Item</th><th scope="col">Part</th><th scope="col">Type</th></tr></thead>
          <tbody>
            {docs.map((d, i) => (
              <tr key={d.slug}><td>{String(i + 1).padStart(2, "0")}</td><td><a href={d.href}>{d.title}</a></td><td>{d.data.kind || ""}</td></tr>
            ))}
          </tbody>
        </table>
      </section>

      <Taught doc={readme} subs={docs} className="w06-taught" />
    </div>
  );
}
