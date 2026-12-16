import "./w01.css";
import Md from "../week/Md.jsx";
import Taught from "../week/Taught.jsx";
import Reveal from "../week/Reveal.jsx";
import { isReal, Slot } from "../week/Placeholder.jsx";
import ScanLab from "./ScanLab.jsx";
import { body, images, scanBlocks, section, tables } from "../../../lib/sections.mjs";

// CD 01 · THE IMAGE MACHINE. A bright, slightly surreal image laboratory, but the experiment in it is mine:
// a machine reading archival photographs. The class's "an artist" exercise sits at the edge, as context.
export default function Week01({ cd, readme, docs, page }) {
  const folderRows = tables(section(readme, "What I did"))[0]?.rows || [];
  const order = ["ioelb-transcription", "dsr-reports-transcription", "loyalty-correspondence"];
  const folders = order.map((slug, i) => {
    const d = page[slug];
    const row = folderRows[i] || [];
    const parsed = scanBlocks(body(d));
    const blocks = parsed.blocks.length
      ? parsed.blocks.filter((b) => b.img).slice(0, 18).map((b) => ({ title: b.title, src: b.img.src, text: b.text.slice(0, 2600) }))
      : images(body(d)).map((im) => ({ title: im.alt, src: im.src, text: "" }));
    return { slug, href: d.href, title: d.title, description: d.description, scans: row[1] || "", status: row[2] || d.data.kind, blocks };
  });
  const did = section(readme, "What I did");
  const didIntro = did.split(/\n\s*\|/)[0];

  return (
    <div className="w01-page">
      <header className="w01-hero">
        <div className="w01-drift" aria-hidden="true">
          {folders.flatMap((f) => f.blocks.slice(0, 3)).slice(0, 7).map((b, i) => <img key={b.src} src={b.src} alt="" style={{ "--i": i, top: `${[8, 30, 12, 48, 22, 58, 4][i]}%`, left: `${[46, 60, 76, 52, 88, 72, 64][i]}%` }} />)}
        </div>
        <div className="w01-hero-text">
          <p className="w01-kicker">CD 01 · {readme.data.eyebrow}</p>
          <h1 className="w01-title"><span>The Image</span> <span>Machine</span></h1>
          <p className="w01-sub">{readme.data.headline}</p>
          <p className="w01-lede">{readme.description}</p>
        </div>
        <div className="w01-scanline" aria-hidden="true" />
      </header>

      <section className="w01-brief">
        <Reveal className="w01-card w01-assign">
          <h2>The assignment</h2>
          <Md doc={readme} source={section(readme, "The assignment")} />
        </Reveal>
        <Reveal className="w01-card w01-did" delay={120}>
          <h2>What I did</h2>
          <Md doc={readme} source={didIntro} />
        </Reveal>
      </section>

      <section className="w01-lab" aria-labelledby="w01-lab-title">
        <div className="w01-lab-head">
          <p className="w01-kicker">Experiment 01 · scan → transcription</p>
          <h2 id="w01-lab-title">The reading room</h2>
          <p>Each photograph from the archive beside what the AI read in it. Uncertain readings are highlighted the way the transcriptions mark them.</p>
        </div>
        <ScanLab folders={folders} />
      </section>

      <section className="w01-folders">
        {folders.map((f, i) => (
          <Reveal key={f.slug} className="w01-folder" delay={i * 90}>
            <span className="w01-folder-tab">{String(i + 1).padStart(2, "0")}</span>
            <h3>{f.title}</h3>
            <p>{f.description}</p>
            <dl><div><dt>Scans</dt><dd>{f.scans}</dd></div><div><dt>Status</dt><dd>{f.status}</dd></div></dl>
            <a className="liner-link" href={f.href}>Read every page →</a>
          </Reveal>
        ))}
      </section>

      <section className="w01-method">
        <Reveal>
          <h2>How the transcriptions were made</h2>
          <Md doc={readme} source={section(readme, "How the transcriptions were made")} />
        </Reveal>
      </section>

      {isReal(cd.assets.classExperiment) && <aside className="w01-context" aria-labelledby="w01-context-title">
        <div>
          <p className="w01-kicker">Context · not my work</p>
          <h2 id="w01-context-title">Meanwhile, in class: “an artist”</h2>
          <p>The class activity compared how image models picture “an artist” or “a performer”. It’s here as the room this week happened in. My experiment was the archive above.</p>
        </div>
        <Slot slot={cd.assets.classExperiment} kind="image" className="w01-context-ph" />
      </aside>}

      <Taught doc={readme} subs={docs} />
    </div>
  );
}
