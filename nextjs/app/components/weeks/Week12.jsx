import "./w12.css";
import Link from "next/link";
import Md from "../week/Md.jsx";
import Taught from "../week/Taught.jsx";
import Reveal from "../week/Reveal.jsx";
import { Slot } from "../week/Placeholder.jsx";
import CoverArt from "../covers/CoverArt.jsx";
import W12Test from "./W12Test.jsx";
import W12Return from "./W12Return.jsx";
import { cds, cdNumber } from "../../../archive/cds.mjs";
import { bullets, intro, paragraphs, section } from "../../../lib/sections.mjs";

// "**Growth:** eating notes…" → { name, text }
function labelled(item) {
  const m = item.match(/^\*\*([^*]+?)\*\*:?\s*(.*)$/);
  return m ? { name: m[1].replace(/[:.]\s*$/, ""), text: m[2] } : { name: "", text: item };
}

// "Where it is" is a run of dated entries, each opening with a bold title: split it into log entries.
function entries(markdown) {
  return (markdown || "").split(/\n\s*\n(?=\*\*)/).map((chunk) => {
    const title = chunk.match(/^\*\*([^*]+)\*\*/)?.[1] || "";
    return { title, date: title.match(/\(([^)]+)\)/)?.[1] || "", text: chunk.trim() };
  }).filter((e) => e.text);
}

// CD 12 · THE HUMAN TEST. An interrogation room: one hanging light, a one-way mirror, a typewriter, a case file.
// Ends with the whole archive laid out on the table, the threads that lead into HumanTest marked.
export default function Week12({ cd, readme, docs, page }) {
  const ht = page["humantest"];
  const log = entries(section(ht, "Where it is"));
  const venue = log.find((e) => /venue/i.test(e.title));
  const rest = log.filter((e) => e !== venue);
  const ideas = bullets(section(ht, "Strongest ideas")).map(labelled);
  const questions = bullets(section(ht, "Open questions")).map(labelled);
  const fromTerm = section(ht, "Where it comes from");
  const threads = Object.fromEntries(bullets(fromTerm).map((b) => {
    const m = b.match(/^\*\*Week\s+(\d+):\*\*\s*(.*)$/i);
    return m ? [Number(m[1]), m[2]] : null;
  }).filter(Boolean));
  const repo = paragraphs(fromTerm).find((p) => /^\*\*Repository/i.test(p));

  return (
    <div className="w12-page">
      <header className="w12-room">
        <div className="w12-lamp" aria-hidden="true"><span className="w12-cord" /><span className="w12-shade" /><span className="w12-cone" /></div>
        <div className="w12-hero-text">
          <p className="w12-kicker">CD 12 · {readme.data.eyebrow}</p>
          <h1 className="w12-title">The Human Test</h1>
          <p className="w12-headline">{readme.data.headline}</p>
          <p className="w12-lede">{readme.description}</p>
        </div>
        <div className="w12-table" aria-hidden="true" />
      </header>

      <section className="w12-file" aria-labelledby="w12-file-h">
        <div className="w12-folder">
          <p className="w12-tab">Case file · {ht.title}</p>
          <dl className="w12-meta">
            <div><dt>Subject</dt><dd>{ht.title}</dd></div>
            <div><dt>Kind</dt><dd>{ht.data.kind}</dd></div>
            <div><dt>Status</dt><dd className="w12-status">{ht.data.status}</dd></div>
          </dl>
          <h2 id="w12-file-h" className="w12-h2">The piece</h2>
          <Md doc={ht} source={intro(ht)} className="w12-typed" />
          <h3 className="w12-h3">The premise</h3>
          <Md doc={ht} source={section(ht, "The premise")} className="w12-typed" />
          <a className="w12-liner" href={ht.href}>Read the liner notes →</a>
        </div>
      </section>

      <section className="w12-mirror-room" aria-labelledby="w12-mirror-h">
        <h2 id="w12-mirror-h" className="w12-h2 w12-h2-light">Through the one-way mirror</h2>
        {venue && <Md doc={ht} source={venue.text} className="w12-mirror-copy" />}
        <div className="w12-mirror">
          <figure className="w12-pane">
            <figcaption>The room · the visitor faces the TV</figcaption>
            <Slot slot={cd.assets.installationDoc} kind="image" className="w12-slot" />
          </figure>
          <figure className="w12-pane w12-pane-glass">
            <figcaption>Next door · the split screen</figcaption>
            <Slot slot={cd.assets.observerView} kind="image" className="w12-slot" />
          </figure>
        </div>
      </section>

      <section className="w12-log" aria-labelledby="w12-log-h">
        <h2 id="w12-log-h" className="w12-h2">Where it is</h2>
        <ol className="w12-entries">
          {rest.map((e, i) => (
            <Reveal as="li" key={e.title || i} className="w12-entry">
              {e.date && <span className="w12-stamp">{e.date}</span>}
              <Md doc={ht} source={e.text} className="w12-typed" />
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="w12-interview" aria-labelledby="w12-int-h">
        <div className="w12-int-light" aria-hidden="true" />
        <h2 id="w12-int-h" className="w12-h2 w12-h2-light">The interrogation table</h2>
        <W12Test />
      </section>

      <section className="w12-board" aria-labelledby="w12-board-h">
        <h2 id="w12-board-h" className="w12-h2">Strongest ideas so far</h2>
        <ul className="w12-cards">
          {ideas.map((it, i) => (
            <Reveal as="li" key={it.name || i} delay={i * 90} className="w12-card">
              <h3>{it.name}</h3>
              <Md doc={ht} source={it.text} />
            </Reveal>
          ))}
        </ul>
        <h2 className="w12-h2 w12-h2-small">Open questions</h2>
        <ul className="w12-cards w12-cards-q">
          {questions.map((it, i) => (
            <li key={it.name || i} className="w12-card w12-card-q">
              <h3>{it.name}</h3>
              <Md doc={ht} source={it.text} />
            </li>
          ))}
        </ul>
      </section>

      <section className="w12-charge" aria-labelledby="w12-charge-h">
        <div className="w12-sheet">
          <h2 id="w12-charge-h" className="w12-h2">The assignment</h2>
          <Md doc={readme} source={section(readme, "The assignment")} className="w12-typed" />
          <h3 className="w12-h3">What I did</h3>
          <Md doc={readme} source={section(readme, "What I did")} className="w12-typed" />
        </div>
      </section>

      <section className="w12-map" aria-labelledby="w12-map-h">
        <h2 id="w12-map-h" className="w12-h2">The whole archive, on the table</h2>
        <p className="w12-map-sub">Twelve CDs, September to December. The red thread marks the weeks HumanTest comes from, in the project’s own words.</p>
        <ol className="w12-cds">
          {cds.map((c) => {
            const thread = threads[c.n];
            return (
              <li key={c.n} className="w12-cd" data-thread={thread ? "" : undefined} data-current={c.n === cd.n ? "" : undefined}>
                <Link href={`/${c.week}`} className="w12-cd-link" aria-label={`CD ${c.n}: ${c.album}, week ${c.n}`}>
                  <CoverArt cd={c} size={256} alt="" className="w12-cd-cover" />
                  <span className="w12-cd-n">CD {cdNumber(c.n)} · {c.date}</span>
                  <span className="w12-cd-album">{c.album}</span>
                </Link>
                {thread && <div className="w12-thread"><Md doc={ht} source={thread} /></div>}
                {c.n === cd.n && <p className="w12-thread w12-here">You are here.</p>}
              </li>
            );
          })}
        </ol>
        {repo && <Md doc={ht} source={repo} className="w12-repo" />}
        <div className="w12-exit"><W12Return cd={cd} /></div>
      </section>

      <Taught doc={readme} subs={docs} className="w12-taught" />
    </div>
  );
}
