import "./w09.css";
import Md from "../week/Md.jsx";
import Taught from "../week/Taught.jsx";
import Reveal from "../week/Reveal.jsx";
import W09Feed from "./W09Feed.jsx";
import { body, bullets, intro, paragraphs, plainText, section, sections, tables } from "../../../lib/sections.mjs";

// The run log's entries: "### 12. Speaker · type" followed by the line. "### 30. Stopped" has no type.
function entriesFrom(doc) {
  const text = body(doc).replace(/^##\s+What it taught me[\s\S]*$/m, "");
  const parts = text.split(/^###\s+/m).slice(1);
  return parts.map((part) => {
    const nl = part.indexOf("\n");
    const head = (nl < 0 ? part : part.slice(0, nl)).trim();
    const m = head.match(/^(\d+)\.\s+(.+)$/);
    const n = m ? Number(m[1]) : null;
    const rest = m ? m[2] : head;
    const [speaker, type] = rest.includes(" · ") ? rest.split(" · ").map((s) => s.trim()) : [rest.trim(), "stopped"];
    return { n, speaker, type: type.toLowerCase(), text: (nl < 0 ? "" : part.slice(nl)).trim() };
  });
}

// A number quoted in the content, or null (then the board leaves it out).
const find = (text, re) => text.match(re)?.[1] ?? null;

// CD 09 · EVERYBODY'S WATCHING. A reality-TV set: on-air light, cast cards, the show's machinery, and the live feed.
export default function Week09({ cd, readme, docs, page }) {
  const villa = page["boogie-villa"];
  const log = page["run-log"];
  const wolf = page["werewolf-villa"];
  const wolfRoles = wolf ? (tables(section(wolf, "The roles"))[0]?.rows || []).map((r) => r.map(plainText)) : [];
  const castSection = section(villa, "The cast and the rules");
  const cast = (tables(castSection)[0]?.rows || []).map(([player, role]) => {
    const name = plainText(player).replace(/\s*\([^)]*\)\s*$/, "");
    const note = plainText(player).match(/\(([^)]*)\)\s*$/)?.[1];
    return { name, note, role: plainText(role) };
  });
  const rules = bullets(castSection);
  const castingNote = paragraphs(castSection).find((p) => /characters, not portraits/i.test(p)) || "";
  const saboteurs = cast.filter((c) => /saboteur|traitor/i.test(c.role)).map((c) => c.name);
  const entries = log ? entriesFrom(log) : [];
  const crew = [...new Set(entries.filter((e) => e.speaker.includes(",")).map((e) => e.speaker))].map((s) => {
    const [name, ...job] = s.split(",");
    return { name: name.trim(), job: job.join(",").trim() };
  });

  // Rounds, as the content places them: round 1 opens the run, the host's round table is round 2, after the banishment is round 3.
  const hostAt = entries.findIndex((e) => e.type === "host");
  const banishedAt = entries.findIndex((e) => e.type === "banished");
  const rounds = {};
  if (entries.length) rounds[0] = "Round 1";
  if (hostAt >= 0) rounds[hostAt] = "Round 2 · the round table";
  if (banishedAt >= 0 && banishedAt + 1 < entries.length) rounds[banishedAt + 1] = "Round 3";

  const feed = entries.map((e, i) => ({
    key: e.n ?? i,
    n: e.n,
    speaker: e.speaker,
    type: e.type,
    round: rounds[i] || null,
    secret: e.type === "itm" && saboteurs.includes(e.speaker),
    body: <Md doc={log} source={e.text} />,
  }));

  // Result board: only numbers the content states.
  const villaText = body(villa);
  const banish = entries[banishedAt];
  const result = {
    who: banish ? find(banish.text, /^(.+?) is voted out/) : null,
    votes: banish ? find(banish.text, /\((\d+ of \d+) votes?\)/) : null,
    role: banish ? find(banish.text, /true role:\s*([^.]+)/i) : null,
    round: find(readme.content, /voted me out in round (\w+)/i),
    cost: find(villaText, /cost about \**\$([\d.]+)/i),
    ceiling: find(villaText, /\$([\d.]+) cost ceiling/i),
    calls: find(villaText, /(\d+) model calls/i),
    stopped: find(villaText, /stopped by me in round (\d+)/i),
  };
  const costPct = result.cost && result.ceiling ? Math.min(100, (Number(result.cost) / Number(result.ceiling)) * 100) : null;
  const made = bullets(section(villa, "How it was made"));
  const folders = made.find((m) => /system\.md/.test(m)) || "";

  return (
    <div className="w09-page">
      <header className="w09-hero">
        <div className="w09-studio" aria-hidden="true">
          <span className="w09-onair"><span>ON AIR</span></span>
          <span className="w09-count"><b>03</b><b>02</b><b>01</b><b>LIVE</b></span>
        </div>
        <p className="w09-kicker">CD 09 · {readme.data.eyebrow} · <span className="w09-rec">● REC</span></p>
        <h1 className="w09-title"><span>Everybody&rsquo;s</span> <em>Watching</em></h1>
        <p className="w09-lede"><strong>{readme.data.headline}.</strong> {readme.description}</p>
        <div className="w09-lower" aria-hidden="true"><span>Tonight</span>{readme.data.headline}</div>
      </header>

      <section className="w09-did">
        <Reveal className="w09-did-card">
          <p className="w09-tag">Previously on</p>
          <Md doc={readme} source={section(readme, "What I did")} />
          <details className="w09-assign"><summary>The assignment</summary><Md doc={readme} source={section(readme, "The assignment")} /></details>
        </Reveal>
      </section>

      <section className="w09-premise" aria-labelledby="w09-premise-h">
        <div className="w09-premise-copy">
          <p className="w09-tag">The format</p>
          <h2 id="w09-premise-h">{villa.title.split(",")[0]}</h2>
          <Md doc={villa} source={intro(villa)} />
          <a className="liner-link" href={villa.href}>Read the liner notes →</a>
        </div>
      </section>

      <section className="w09-cast" aria-labelledby="w09-cast-h">
        <p className="w09-tag">Meet the cast</p>
        <h2 id="w09-cast-h">Four players. One saboteur.</h2>
        <ul className="w09-cards">
          {cast.map((c, i) => (
            <Reveal as="li" key={c.name} className="w09-card" delay={i * 90}>
              <span className="w09-card-n">{String(i + 1).padStart(2, "0")}</span>
              <span className="w09-card-name">{c.name}</span>
              {c.note && <span className="w09-card-note">{c.note}</span>}
              <details className="w09-envelope">
                <summary>Open the sealed role</summary>
                <span className="w09-role" data-bad={/saboteur|traitor/i.test(c.role) || undefined}>{c.role}</span>
              </details>
            </Reveal>
          ))}
        </ul>
        {crew.length > 0 && (
          <ul className="w09-crew" aria-label="Producers in the run">
            {crew.map((c) => <li key={c.name}><span>{c.job}</span>{c.name}</li>)}
          </ul>
        )}
        {castingNote && <div className="w09-casting"><p className="w09-tag">Casting note</p><Md doc={villa} source={castingNote} /></div>}
      </section>

      <section className="w09-system" aria-labelledby="w09-system-h">
        <p className="w09-tag">Control room</p>
        <h2 id="w09-system-h">How the show runs</h2>
        <div className="w09-diagram">
          <ol className="w09-flow">
            <li><b>Cast</b><span>{cast.length} players, each with a hidden role: faithful or saboteur</span></li>
            {rules.map((r, i) => <li key={i}><Md doc={villa} source={r} /></li>)}
          </ol>
          <aside className="w09-rack">
            <p className="w09-tag">The system is a folder of Markdown</p>
            <pre className="w09-tree" aria-label="Folder structure">{"boogie-villa/\n├─ system.md\n├─ cast/\n├─ roles/\n├─ producers/\n└─ observers/"}</pre>
            <Md doc={villa} source={folders} />
          </aside>
        </div>
        <details className="w09-more"><summary>How it was made</summary><ul>{made.filter((m) => m !== folders).map((m, i) => <li key={i}><Md doc={villa} source={m} /></li>)}</ul><Md doc={villa} source={paragraphs(section(villa, "How it was made")).join("\n\n")} /></details>
      </section>

      <section className="w09-feed-wrap" aria-labelledby="w09-feed-h">
        <p className="w09-tag">Live feed · {log?.data?.kind || "run log"}</p>
        <h2 id="w09-feed-h">{log?.title || "The run"}</h2>
        {log && <Md doc={log} source={sections(body(log), 3).intro} className="w09-feed-intro" />}
        <W09Feed entries={feed} saboteur={saboteurs[0] || null} />
        {log && <a className="liner-link" href={log.href}>Read the full log →</a>}
      </section>

      <section className="w09-result" aria-labelledby="w09-result-h">
        <p className="w09-tag">Results</p>
        <h2 id="w09-result-h">The verdict</h2>
        <dl className="w09-board">
          {result.who && <div className="w09-big"><dt>Banished</dt><dd>{result.who}</dd></div>}
          {result.round && <div><dt>Round</dt><dd>{result.round}</dd></div>}
          {result.votes && <div><dt>Votes</dt><dd>{result.votes}</dd></div>}
          {result.role && <div><dt>True role</dt><dd>{result.role}</dd></div>}
          {result.calls && <div><dt>Model calls</dt><dd>{result.calls}</dd></div>}
          {result.stopped && <div><dt>Stopped in</dt><dd>round {result.stopped}</dd></div>}
          {result.cost && (
            <div className="w09-cost">
              <dt>Cost{result.ceiling ? " against the ceiling" : ""}</dt>
              <dd>about ${result.cost}{result.ceiling && <> of ${result.ceiling}</>}</dd>
              {costPct != null && <span className="w09-meter" role="img" aria-label={`About ${Math.round(costPct)}% of the cost ceiling used`}><span style={{ width: `${costPct}%` }} /></span>}
            </div>
          )}
        </dl>
        <Reveal className="w09-recap"><p className="w09-tag">Episode recap</p><Md doc={villa} source={section(villa, "What happened in the run")} /></Reveal>
      </section>

      {wolf && (
        <section className="w09-wolf" aria-labelledby="w09-wolf-h">
          <p className="w09-tag">Season 2 · December</p>
          <h2 id="w09-wolf-h">{wolf.title}</h2>
          <Md doc={wolf} source={intro(wolf)} />
          {wolfRoles.length > 0 && (
            <ul className="w09-wolf-roles">
              {wolfRoles.map(([role, count, night]) => (
                <li key={role} data-bad={/saboteur/i.test(role) || undefined}><b>{role}</b><span>{count}</span><span>{night}</span></li>
              ))}
            </ul>
          )}
          <div className="w09-wolf-cols">
            <div><h3>Playing it live</h3><Md doc={wolf} source={section(wolf, "Playing it live")} /></div>
            <div><h3>The test game</h3><Md doc={wolf} source={section(wolf, "The test game")} /></div>
          </div>
          <a className="liner-link" href={wolf.href}>Read the liner notes →</a>
        </section>
      )}

      <Taught doc={readme} subs={docs} />
    </div>
  );
}
