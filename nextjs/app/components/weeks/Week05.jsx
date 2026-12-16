import "./w05.css";
import Md from "../week/Md.jsx";
import Taught from "../week/Taught.jsx";
import Reveal from "../week/Reveal.jsx";
import { isReal, Slot } from "../week/Placeholder.jsx";
import { body, intro, plainText, section, sections, tables, taught } from "../../../lib/sections.mjs";

// The first sentence of a passage that contains `needle`, as written (for a pull quote; never paraphrased).
function sentenceWith(text, needle) {
  const sentences = plainText(text).split(/(?<=[.!?])\s+/);
  return sentences.find((s) => s.toLowerCase().includes(needle)) || "";
}

// CD 05 · BEHIND THE GREEN SCREEN. A production diary: a chroma-green monitor playing the dance take, the crew's
// call sheet, a desk with the footnote detector on it, and the context pack pinned up as ideas.
export default function Week05({ cd, readme, docs, page }) {
  const gs = page["green-screen"];
  const crew = page["sub-agents"];
  const fd = page["footnote-detector"];
  const pack = page["context-pack-ideas"];

  const crewRows = tables(section(crew, "The crew"))[0]?.rows || [];
  const dropped = section(crew, "The joke doctor");
  const droppedWhy = dropped.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean).pop() || "";
  const next = section(crew, "What happened next");
  // Which crew jobs became week-6 skills, as "What happened next" says (shown only if the text names the skill).
  const became = Object.fromEntries([["mv-beat-mapper", "beat-lyric-map"], ["mv-technique-tutor", "lipsync-sync"]].filter(([, skill]) => next.includes(skill)));

  const gsParts = sections(body(gs)).list.filter((s) => !/^What it taught me/i.test(s.title));
  const fdHow = section(fd, "How it works");
  const fdAcademic = section(fd, "Academic mode");
  const fdMade = section(fd, "How it was made");
  const fdVerdict = taught(fd).match(/^\*\*([^*]+)\*\*/)?.[1] || "";
  const fdIntro = intro(fd);

  const packParts = sections(body(pack)).list.filter((s) => !/^What it taught me/i.test(s.title));
  const reflection = taught(readme);
  const quote = sentenceWith(reflection, "build the tools") || plainText(reflection).split(/(?<=[.!?])\s+/)[0];

  return (
    <div className="w05-page">
      <header className="w05-hero">
        <div className="w05-hero-text">
          <p className="w05-kicker">CD 05 · {readme.data.eyebrow} · production diary</p>
          <h1 className="w05-title">Behind the <span>green screen</span></h1>
          <p className="w05-sub">{readme.data.headline}</p>
          <p className="w05-lede">{readme.description}</p>
        </div>
        {isReal(cd.assets.greenScreenDance) && <figure className="w05-monitor">
          <div className="w05-monitor-screen">
            <span className="w05-rec" aria-hidden="true">● REC</span>
            <span className="w05-tc" aria-hidden="true">00:00:00:00</span>
            <Slot slot={cd.assets.greenScreenDance} kind="image" className="w05-monitor-gif" />
          </div>
          <figcaption className="w05-monitor-cap"><span>CAM A · studio green</span><a href={gs.href}>Session notes →</a></figcaption>
        </figure>}
      </header>

      <section className="w05-diary" aria-labelledby="w05-diary-title">
        <Reveal className="w05-page-card">
          <p className="w05-date">{cd.date}</p>
          <h2 id="w05-diary-title">What I did</h2>
          <Md doc={readme} source={section(readme, "What I did")} />
        </Reveal>
        <Reveal className="w05-page-card w05-assign" delay={120}>
          <h2>The assignment</h2>
          <Md doc={readme} source={section(readme, "The assignment")} />
        </Reveal>
      </section>

      <section className="w05-studio" aria-labelledby="w05-studio-title">
        <div className="w05-head">
          <p className="w05-kicker">Scene 01 · the studio</p>
          <h2 id="w05-studio-title">{gs.title}</h2>
          <Md doc={gs} source={intro(gs)} />
        </div>
        <div className="w05-takes">
          {gsParts.map((s, i) => (
            <div className="w05-take" key={s.title}>
              <p className="w05-slate"><span>Take {i + 1}</span>{s.title}</p>
              <Md doc={gs} source={s.text} />
            </div>
          ))}
        </div>
        {["flying1", "flying2", "flying3"].some((k) => isReal(cd.assets[k])) && (
          <div className="w05-flying">
            <p className="w05-slate"><span>Stills</span>Flying attempts</p>
            <div className="w05-flying-row">
              {["flying1", "flying2", "flying3"].map((k) => <Slot key={k} slot={cd.assets[k]} kind="image" className="w05-flying-img" />)}
            </div>
          </div>
        )}
        <p className="w05-liner"><a href={gs.href}>Read the liner notes: {gs.title} →</a></p>
      </section>

      <section className="w05-callsheet" aria-labelledby="w05-crew-title">
        <div className="w05-sheet">
          <div className="w05-sheet-top">
            <p className="w05-kicker">Call sheet · {crewRows.length} sub-agents</p>
            <h2 id="w05-crew-title">{crew.title}</h2>
            <Md doc={crew} source={intro(crew)} />
          </div>
          <table className="w05-crew">
            <caption className="w05-vh">The crew: each sub-agent and its job</caption>
            <thead><tr><th scope="col">#</th><th scope="col">Sub-agent</th><th scope="col">Its job</th></tr></thead>
            <tbody>
              {crewRows.map(([name, job], i) => {
                const id = name.replace(/`/g, "");
                const cut = id === "mv-joke-doctor" && dropped;
                return (
                  <tr key={id} data-cut={cut ? "" : undefined}>
                    <td className="w05-crew-n">{String(i + 1).padStart(2, "0")}</td>
                    <th scope="row"><code>{id}</code>{cut && <span className="w05-cut-tag">Dropped</span>}{became[id] && <span className="w05-skill-tag">→ <code>{became[id]}</code> skill, week 6</span>}</th>
                    <td>
                      {cut ? <del><Md doc={crew} source={job} /></del> : <Md doc={crew} source={job} />}
                      {cut && droppedWhy && <div className="w05-why"><span>Why:</span> <Md doc={crew} source={droppedWhy} /></div>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {next && <div className="w05-wrap"><h3>What happened next</h3><Md doc={crew} source={next} /></div>}
          <p className="w05-liner"><a href={crew.href}>Read the liner notes: the crew, and the joke doctor →</a></p>
        </div>
      </section>

      <section className="w05-desk" aria-labelledby="w05-fd-title">
        <div className="w05-desk-surface">
          <div className="w05-head">
            <p className="w05-kicker">On the desk · class notebook app</p>
            <h2 id="w05-fd-title">{fd.title}</h2>
            <Md doc={fd} source={fdIntro} />
          </div>
          <div className="w05-desk-grid">
            <Reveal className="w05-paper w05-draft">
              <div className="w05-stamps" aria-hidden="true"><span className="w05-stamp-foot">Foot</span><span className="w05-stamp-scrap">Scrap</span></div>
              <h3>How it works</h3>
              <Md doc={fd} source={fdHow} />
            </Reveal>
            <Reveal className="w05-paper w05-academic" delay={100}>
              <h3>Academic mode</h3>
              <Md doc={fd} source={fdAcademic} />
            </Reveal>
            <Reveal className="w05-paper w05-made" delay={200}>
              {fdVerdict && <p className="w05-verdict">{fdVerdict}</p>}
              <h3>How it was made</h3>
              <Md doc={fd} source={fdMade} />
            </Reveal>
          </div>
          <p className="w05-liner"><a href={fd.href}>Read the liner notes: {fd.title} →</a></p>
        </div>
      </section>

      <section className="w05-pack" aria-labelledby="w05-pack-title">
        <div className="w05-head">
          <p className="w05-kicker"><span className="w05-idea-flag">Ideas · not built</span> pinned to the wall</p>
          <h2 id="w05-pack-title">{pack.title}</h2>
          <Md doc={pack} source={intro(pack)} />
        </div>
        <ul className="w05-cards">
          {packParts.map((s, i) => (
            <li key={s.title} className="w05-idea" style={{ "--i": i }}>
              <span className="w05-idea-tag">Idea</span>
              <h3>{s.title.replace(/^\d+\.\s*/, "")}</h3>
              <Md doc={pack} source={s.text} />
            </li>
          ))}
        </ul>
        <p className="w05-liner"><a href={pack.href}>Read the liner notes: {pack.title} →</a></p>
      </section>

      {quote && (
        <figure className="w05-quote">
          <blockquote><p>{quote}</p></blockquote>
          <figcaption>From this week’s reflection</figcaption>
        </figure>
      )}

      <Taught doc={readme} subs={docs} className="w05-taught" />
    </div>
  );
}
