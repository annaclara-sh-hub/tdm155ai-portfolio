import "./w03.css";
import Md from "../week/Md.jsx";
import Taught from "../week/Taught.jsx";
import Reveal from "../week/Reveal.jsx";
import { Slot } from "../week/Placeholder.jsx";
import { bullets, isStub, paragraphs, section } from "../../../lib/sections.mjs";

// CD 03 · NO AI, JUST LIGHT. A cinematographer's desk under an amber lamp. The week hasn't been documented yet,
// so the contact sheet is all empty frames, each one a labelled slot in archive/cds.mjs waiting for its film.
const frames = [
  { key: "stillA", kind: "image", label: "Shot A" },
  { key: "stillB", kind: "image", label: "Shot B" },
  { key: "reference", kind: "image", label: "Reference frame" },
  { key: "setup", kind: "image", label: "The setup" },
  { key: "tutorialA", kind: "video", label: "Tutorial / scene 1" },
  { key: "tutorialB", kind: "video", label: "Tutorial / scene 2" },
];

export default function Week03({ cd, readme, docs }) {
  const assignment = section(readme, "The assignment");
  const [lead, ...rest] = paragraphs(assignment);
  const turnIn = rest.join("\n\n");
  const challenges = bullets(assignment).map((b) => {
    const m = b.match(/^\*\*([^*:]+):?\*\*:?\s*(.*)$/);
    return m ? { name: m[1].replace(/:$/, ""), text: m[2] } : { name: "", text: b };
  });
  const did = section(readme, "What I did");
  const unfinished = isStub(did);

  return (
    <div className="w03-page">
      <div className="w03-grain" aria-hidden="true" />
      <header className="w03-hero">
        <div className="w03-leak" aria-hidden="true" />
        <div className="w03-lamp" aria-hidden="true" />
        <div className="w03-hero-text">
          <p className="w03-kicker">CD 03 · {readme.data.eyebrow}</p>
          <h1 className="w03-title">No AI,<br /><em>just light</em></h1>
          <p className="w03-sub">{readme.data.headline}</p>
          <p className="w03-lede">{readme.description}</p>
          {unfinished && <p className="w03-status"><span>Undeveloped roll</span> This week isn’t written up yet. Every frame below is an empty slot.</p>}
        </div>
      </header>

      <section className="w03-desk" aria-labelledby="w03-brief-title">
        <Reveal className="w03-brief">
          <p className="w03-clip" aria-hidden="true" />
          <h2 id="w03-brief-title">The assignment</h2>
          {lead && <Md doc={readme} source={lead} />}
          <ul className="w03-challenges">
            {challenges.map((c, i) => (
              <li key={c.name || i}>
                <span className="w03-ch-n">{String(i + 1).padStart(2, "0")}</span>
                {c.name && <h3>{c.name}</h3>}
                <Md doc={readme} source={c.text} />
              </li>
            ))}
          </ul>
          {turnIn && <div className="w03-turnin"><Md doc={readme} source={turnIn} /></div>}
        </Reveal>

        <Reveal className="w03-notes" delay={140}>
          <h2>What I did</h2>
          <Md doc={readme} source={did} stubLabel="which challenge, the two shots, and what changed between them" />
        </Reveal>
      </section>

      <section className="w03-sheet-wrap" aria-labelledby="w03-sheet-title">
        <div className="w03-sheet-head">
          <p className="w03-kicker">Contact sheet · roll 03</p>
          <h2 id="w03-sheet-title">Six empty frames</h2>
          <p>The turn-in was a video. These are the slots for it and for the stills around it. Nothing here is developed yet: each frame is a placeholder to swap for the real file.</p>
        </div>
        <div className="w03-sheet">
          <div className="w03-sprockets" aria-hidden="true" />
          <ol className="w03-frames">
            {frames.map((f, i) => (
              <li key={f.key} className="w03-frame">
                <p className="w03-edge"><span>▸ {String(i + 1).padStart(2, "0")}A</span><span>{f.label}</span></p>
                <Slot slot={cd.assets[f.key]} kind={f.kind} className="w03-slot" />
                <p className="w03-slotname">slot · <code>{f.key}</code></p>
              </li>
            ))}
          </ol>
          <div className="w03-sprockets" aria-hidden="true" />
        </div>
        {docs.length > 0 && (
          <ul className="w03-liner">
            {docs.map((d) => <li key={d.slug}><a href={d.href}>{d.title} · Read the liner notes →</a></li>)}
          </ul>
        )}
      </section>

      <Taught doc={readme} subs={docs} className="w03-taught" />
    </div>
  );
}
