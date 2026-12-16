import "./w08.css";
import Md from "../week/Md.jsx";
import Taught from "../week/Taught.jsx";
import Reveal from "../week/Reveal.jsx";
import { isReal, Slot } from "../week/Placeholder.jsx";
import { TAUGHT, body, intro, plainText, section, sections } from "../../../lib/sections.mjs";

// CD 08 · OFF THE RECORD. A late-night radio studio: the finished video on the studio monitor, the last week as a
// broadcast log, what broke as call-ins, the reflection as a show rundown, and three blank cassettes.
export default function Week08({ cd, readme, docs, page }) {
  const fin = page["finishing-the-video"];
  const refl = page["reflection"];
  const notes = page["reflection-video-notes"];

  const log = sections(body(fin)).list.filter((s) => !TAUGHT.test(s.title)).map((s) => {
    const m = s.title.match(/^([^:]+):\s*(.+)$/);
    return { when: m ? m[1] : "", title: m ? m[2] : s.title, text: s.text };
  });
  const filming = section(refl, "Filming");
  const filmingParts = sections(filming, 3);
  const calls = filmingParts.list.map((c) => ({ title: c.title.replace(/^Notes(?: for this section)?:\s*/i, ""), text: c.text }));
  const rundown = notes ? sections(body(notes)).list.filter((s) => !TAUGHT.test(s.title)).map((s) => {
    const [time, ...rest] = s.title.split(/\s+·\s+/);
    return { time, title: rest.join(" · ") || time, text: s.text };
  }) : [];

  const nov7 = log.find((l) => /context repository/i.test(l.title))?.text || "";
  const holds = (nov7.match(/It holds\s+(.+?)\.\s/) || [])[1] || "";
  const items = holds.split(/,\s*/).flatMap((x) => x.split(/\s+and\s+(?=the |every |set )/)).map((x) => x.trim()).filter(Boolean);
  const release = (nov7.match(/videos are in its\s+`?([\w-]+)`?\s+release/i) || [])[1];
  const repoName = (section(readme, "What I did").match(/\[([\w-]+)\]\(https:\/\/github\.com/) || [])[1];
  const sharedWith = (nov7.match(/shared it with\s+([\w-]+)/i) || [])[1];

  const canDo = section(refl, "What I can do now");
  const canDoEmpty = !plainText(canDo).replace(/^-\s*/gm, "").trim();
  const weekAfter = (section(readme, "The assignment").match(/\*\*The week after:\*\*[^\n]+/) || [])[0] || "";
  const thatsWhat = log.flatMap((l) => l.text.split(/\r?\n/)).find((l) => /reflection video/i.test(l)) || "";

  return (
    <div className="w08-page">
      <header className="w08-hero">
        <div className="w08-onair" aria-hidden="true">On air</div>
        <svg className="w08-mic" viewBox="0 0 120 220" aria-hidden="true">
          <rect x="30" y="10" width="60" height="100" rx="30" />
          {Array.from({ length: 7 }, (_, i) => <line key={i} x1="34" x2="86" y1={28 + i * 11} y2={28 + i * 11} />)}
          <path d="M18 80 v14 a42 42 0 0 0 84 0 v-14" /><line x1="60" y1="136" x2="60" y2="196" /><line x1="30" y1="200" x2="90" y2="200" />
        </svg>
        <div className="w08-hero-text">
          <p className="w08-kicker">CD 08 · {readme.data.eyebrow}</p>
          <h1 className="w08-title">Off the<br /><em>Record</em></h1>
          <p className="w08-lede"><strong>{readme.data.headline}.</strong> {readme.description}</p>
        </div>
        <div className="w08-vu" aria-hidden="true">{Array.from({ length: 16 }, (_, i) => <i key={i} style={{ "--i": i }} />)}</div>
      </header>

      <section className="w08-brief">
        <Reveal className="w08-card"><h2 className="w08-label">The assignment</h2><Md doc={readme} source={section(readme, "The assignment")} /></Reveal>
        <Reveal className="w08-card" delay={120}><h2 className="w08-label">What I did</h2><Md doc={readme} source={section(readme, "What I did")} /></Reveal>
      </section>

      {isReal(cd.assets.finishedVideo) && <section className="w08-section" aria-labelledby="w08-monitor">
        <p className="w08-kicker">Studio monitor</p>
        <h2 id="w08-monitor" className="w08-h2">The finished piece</h2>
        <div className="w08-monitor"><Slot slot={cd.assets.finishedVideo} kind="video" className="w08-ph" /></div>
      </section>}

      <section className="w08-section w08-logsec" aria-labelledby="w08-log">
        <div className="w08-logsheet">
          <p className="w08-logsheet-head"><span>Broadcast log</span><span>{fin.description ? fin.description.match(/from (.+?)\.?$/)?.[1] || "" : ""}</span></p>
          <h2 id="w08-log" className="w08-logtitle">{fin.title}</h2>
          <Md doc={fin} source={intro(fin)} className="w08-logintro" />
          <ol className="w08-log">
            {log.map((l, i) => (
              <Reveal as="li" key={i} delay={i * 80}>
                <span className="w08-when">{l.when}</span>
                <div><h3>{l.title}</h3><Md doc={fin} source={l.text} /></div>
              </Reveal>
            ))}
          </ol>
          <a className="w08-more" href={fin.href}>Read the liner notes →</a>
        </div>
      </section>

      <section className="w08-section" aria-labelledby="w08-calls">
        <p className="w08-kicker">Lines open · what broke</p>
        <h2 id="w08-calls" className="w08-h2">Call-ins</h2>
        <p className="w08-label">The reflection’s prompts for filming</p>
        <Md doc={refl} source={filmingParts.intro} className="w08-prose" />
        <p className="w08-label">The calls: draft notes on what broke</p>
        <ol className="w08-callboard">
          {calls.map((c, i) => (
            <li key={i}>
              <details className="w08-call">
                <summary><span className="w08-line">Line {i + 1}</span><span className="w08-call-t">{c.title}</span><span className="w08-call-open" aria-hidden="true">+</span></summary>
                <div className="w08-call-body"><Md doc={refl} source={c.text} /></div>
              </details>
            </li>
          ))}
        </ol>
        <a className="w08-more" href={refl.href}>Read the reflection →</a>
      </section>

      <section className="w08-section" aria-labelledby="w08-repo">
        <p className="w08-kicker">The archive behind the show</p>
        <h2 id="w08-repo" className="w08-h2">The context repository</h2>
        <div className="w08-repo">
          <div className="w08-tree" role="group" aria-label="What the context repository holds">
            <p className="w08-root">▣ {repoName || "context repository"} <span>(private)</span></p>
            <ul>
              {items.map((it) => <li key={it}>{it}</li>)}
              {release && <li className="w08-release">release: <code>{release}</code> · the videos</li>}
            </ul>
            {sharedWith && <p className="w08-shared">shared with {sharedWith}</p>}
          </div>
          <p className="w08-tree-note">The contents as the log lists them. The repository’s own folder names aren’t written down in this week’s notes, so they aren’t drawn here.</p>
        </div>
      </section>

      <section className="w08-section" aria-labelledby="w08-tapes">
        <p className="w08-kicker">The week after</p>
        <h2 id="w08-tapes" className="w08-h2">Three interviews</h2>
        <Md doc={readme} source={weekAfter} className="w08-prose" />
        {[1, 2, 3].some((n) => isReal(cd.assets[`episode${n}`])) && <div className="w08-tapes">
          {[1, 2, 3].filter((n) => isReal(cd.assets[`episode${n}`])).map((n) => (
            <div key={n} className="w08-tape">
              <div className="w08-cassette" aria-hidden="true">
                <div className="w08-cas-label"><span>Episode {n}</span></div>
                <div className="w08-reels"><i /><i /></div>
              </div>
              <Slot slot={cd.assets[`episode${n}`]} kind="audio" className="w08-ph w08-ph-tape" />
            </div>
          ))}
        </div>}
      </section>

      <section className="w08-section" aria-labelledby="w08-rundown">
        <p className="w08-kicker">Show rundown · the reflection video</p>
        <h2 id="w08-rundown" className="w08-h2">Reflection</h2>
        <div className="w08-refl">
          <div>
            <Slot slot={cd.assets.reflectionVideo} kind="video" className="w08-ph" />
            {thatsWhat && <Md doc={fin} source={thatsWhat.replace(/^[-*]\s+/, "")} className="w08-small" />}
          </div>
          {notes && (
            <div className="w08-rundown">
              <h3 className="w08-label">{notes.title}</h3>
              <Md doc={notes} source={intro(notes)} className="w08-small" />
              <ol>
                {rundown.map((r, i) => (
                  <li key={i}><span className="w08-rt">{r.time}</span><div><h4>{r.title}</h4><Md doc={notes} source={r.text} /></div></li>
                ))}
              </ol>
              <a className="w08-more" href={notes.href}>Read the notes →</a>
            </div>
          )}
        </div>

        <div className="w08-written">
          <h3 className="w08-label">{refl.title}</h3>
          <Md doc={refl} source={intro(refl)} />
          <div className="w08-written-grid">
            {section(refl, "Planning") && <div><h4>Planning</h4><Md doc={refl} source={section(refl, "Planning")} /></div>}
            {!canDoEmpty && <div><h4>What I can do now that I couldn’t in September</h4><Md doc={refl} source={canDo} /></div>}
            {section(refl, "What the tools did") && <div><h4>What the tools did and what I did</h4><Md doc={refl} source={section(refl, "What the tools did")} /></div>}
            {section(refl, "Credits") && <div className="w08-credits"><h4>Credits</h4><Md doc={refl} source={section(refl, "Credits")} /></div>}
          </div>
          <a className="w08-more" href={refl.href}>Read the liner notes →</a>
        </div>
      </section>

      <Taught doc={readme} subs={docs} className="w08-taught" />
    </div>
  );
}
