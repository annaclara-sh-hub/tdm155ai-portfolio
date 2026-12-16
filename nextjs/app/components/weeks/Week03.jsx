import "./w03.css";
import Md from "../week/Md.jsx";
import Taught from "../week/Taught.jsx";
import Reveal from "../week/Reveal.jsx";
import { isReal, Slot } from "../week/Placeholder.jsx";
import { bullets, paragraphs, section } from "../../../lib/sections.mjs";

// CD 03 · NO AI, JUST LIGHT. A cinematographer's desk under an amber lamp, with the week's photos printed as two contact-sheet strips.
const atHome = [
  { key: "reference", label: "Reference" },
  { key: "unedited", label: "Unedited" },
  { key: "process", label: "The setup" },
  { key: "final", label: "Final" },
];
const inClass = [1, 2, 3, 4, 5, 6].map((n) => ({ key: `class${n}`, label: `Portrait ${n}` }));

function Strip({ cd, frames, roll, className = "" }) {
  return (
    <div className="w03-sheet">
      <div className="w03-sprockets" aria-hidden="true" />
      <ol className={`w03-frames ${className}`}>
        {frames.filter((f) => isReal(cd.assets[f.key])).map((f, i) => (
          <li key={f.key} className="w03-frame">
            <p className="w03-edge"><span>▸ {roll}{String(i + 1).padStart(2, "0")}</span><span>{f.label}</span></p>
            <Slot slot={cd.assets[f.key]} kind="image" className="w03-slot" />
          </li>
        ))}
      </ol>
      <div className="w03-sprockets" aria-hidden="true" />
    </div>
  );
}

export default function Week03({ cd, readme, docs }) {
  const assignment = section(readme, "The assignment");
  const [lead, ...rest] = paragraphs(assignment);
  const turnIn = rest.join("\n\n");
  const challenges = bullets(assignment).map((b) => {
    const m = b.match(/^\*\*([^*:]+):?\*\*:?\s*(.*)$/);
    return m ? { name: m[1].replace(/:$/, ""), text: m[2] } : { name: "", text: b };
  });
  const did = section(readme, "What I did");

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

        {did && <Reveal className="w03-notes" delay={140}>
          <h2>What I did</h2>
          <Md doc={readme} source={did} />
        </Reveal>}
      </section>

      <section className="w03-sheet-wrap" aria-labelledby="w03-sheet-title">
        <div className="w03-sheet-head">
          <p className="w03-kicker">Contact sheet · roll 03</p>
          <h2 id="w03-sheet-title">At home: the light challenge</h2>
          <p>From the reference frame to the finished shot.</p>
        </div>
        <Strip cd={cd} frames={atHome} roll="A" className="w03-frames-4" />
        <div className="w03-sheet-head w03-sheet-head-2">
          <h2>In class: colored light</h2>
          <p>The studio lighting activity.</p>
        </div>
        <Strip cd={cd} frames={inClass} roll="B" />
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
