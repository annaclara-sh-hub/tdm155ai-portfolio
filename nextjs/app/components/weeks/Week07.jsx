import "./w07.css";
import Md from "../week/Md.jsx";
import Taught from "../week/Taught.jsx";
import Reveal from "../week/Reveal.jsx";
import Gallery from "../week/Gallery.jsx";
import { Slot } from "../week/Placeholder.jsx";
import { body, bullets, images, intro, numbered, paragraphs, plainText, section, sections, tables } from "../../../lib/sections.mjs";

const secs = (t) => { const m = String(t).match(/(\d+):(\d+(?:\.\d+)?)/); return m ? Number(m[1]) * 60 + Number(m[2]) : 0; };
const tc = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

// CD 07 · CUT TO THE BEAT. An editing suite after dark: the song map laid out as clips on an NLE timeline,
// the app's screenshots as a film bin, the failed laptop test kept as an NG take.
export default function Week07({ cd, readme, docs, page }) {
  const vs = page["video-studio"];
  const plan = page["planning-and-tests"];
  const ideas = page["editing-ideas"];
  const mapText = section(vs, "The song map");
  const table = tables(mapText)[0] || { header: [], rows: [] };
  const bpm = (mapText.match(/about\s+([\d.]+)\s*BPM/i) || [])[1];
  const beatsPerBar = Number((mapText.match(/(\d+)\s+beats a bar/i) || [])[1] || 4);
  const totalBars = Number((mapText.match(/(\d+)\s+bars,/i) || [])[1] || 0);
  const total = secs((mapText.match(/(\d+:\d+(?:\.\d+)?)\s+long/i) || [])[1] || "0:00");
  const clips = table.rows.map((r, i) => {
    const start = secs(r[1]);
    const end = table.rows[i + 1] ? secs(table.rows[i + 1][1]) : total;
    return { letter: r[0], startText: r[1], bar: Number(r[2]), bars: Number(r[3]), start, end };
  });
  const letters = [...new Set(clips.map((c) => c.letter))];
  const barPct = bpm && total ? ((beatsPerBar * 60) / Number(bpm) / total) * 100 : 0;
  const ticks = total ? Array.from({ length: Math.floor(total / 30) + 1 }, (_, i) => i * 30) : [];
  const mapProse = mapText.split(/\n\s*\|/)[0].trim();

  const shots = images(section(vs, "Screenshots"));
  const slotKeys = ["vsSections", "vsTimeline", "vsLook", "vsOverview", "vsFill", "vsFillResult"];
  const gallery = slotKeys.map((k, i) => {
    const slot = cd.assets[k];
    const fromContent = shots.find((s) => s.src === slot?.src) || shots[i];
    return { src: slot?.src || fromContent?.src, alt: fromContent?.alt || slot?.alt, caption: `${String(i + 1).padStart(2, "0")} · ${fromContent?.alt || slot?.alt}` };
  }).filter((g) => g.src);
  const shotsProse = paragraphs(section(vs, "Screenshots"));
  const tabs = numbered(section(vs, "The four tabs")).map((t) => { const m = t.match(/^\*\*(.+?):?\*\*:?\s*(.*)$/); return m ? { name: m[1].replace(/:$/, ""), text: m[2] } : { name: "", text: t }; });

  const facetime = section(plan, "Choreography and costumes");
  const laptop = section(plan, "The laptop test");
  const split = (t) => { const ps = t.split(/\n\s*\n/); return { said: ps.filter((p) => !/^\*To (fill in|add)/i.test(p)).join("\n\n"), stub: ps.filter((p) => /^\*To (fill in|add)/i.test(p)).join("\n\n") }; };
  const ft = split(facetime);
  const lt = split(laptop);

  const ideaGroups = sections(body(ideas)).list.filter((s) => /^For |^Chores/.test(s.title));
  const logTable = tables(section(ideas, "Decision log template"))[0];

  return (
    <div className="w07-page">
      <header className="w07-hero">
        <div className="w07-tc" aria-hidden="true"><span>REC</span> 00:00:00:00</div>
        <p className="w07-kicker">CD 07 · {readme.data.eyebrow}</p>
        <h1 className="w07-title"><span>Cut</span> <span>to the</span> <span>Beat</span></h1>
        <p className="w07-lede"><strong>{readme.data.headline}.</strong> {readme.description}</p>
        <div className="w07-slate" aria-hidden="true"><i /><i /><i /><i /><i /><i /></div>
      </header>

      <section className="w07-brief">
        <Reveal className="w07-panel"><h2 className="w07-label">The assignment</h2><Md doc={readme} source={section(readme, "The assignment")} /></Reveal>
        <Reveal className="w07-panel" delay={120}><h2 className="w07-label">What I did</h2><Md doc={readme} source={section(readme, "What I did")} /></Reveal>
      </section>

      <section className="w07-section" aria-labelledby="w07-tl">
        <p className="w07-kicker">Sequence 01 · the song map</p>
        <h2 id="w07-tl" className="w07-h2">The song as a timeline</h2>
        <Md doc={vs} source={mapProse} className="w07-prose" />
        <div className="w07-nle">
          <div className="w07-nle-bar">
            <span>Boogie Wonderland · sections</span>
            <span>{bpm ? `${bpm} BPM` : ""} · {beatsPerBar}/4 · {totalBars} bars · {tc(total)}</span>
          </div>
          <div className="w07-scroll" tabIndex={0} aria-label="Timeline (scrolls sideways on small screens)">
            <div className="w07-track-wrap" role="img" aria-label={`Timeline of ${clips.length} sections across ${tc(total)}: ${clips.map((c) => `${c.letter} at ${c.startText}, ${c.bars} bars`).join("; ")}`} style={{ "--dur": `${total}s` }}>
              <div className="w07-ruler">{ticks.map((t) => <span key={t} style={{ left: `${(t / total) * 100}%` }}>{tc(t)}</span>)}</div>
              <div className="w07-lane w07-lane-v"><span className="w07-lane-name">V1</span>
                {clips.map((c, i) => (
                  <span key={i} className="w07-clip" title={`${c.letter} · ${c.startText} · bar ${c.bar} · ${c.bars} bars`}
                    style={{ left: `${(c.start / total) * 100}%`, width: `${((c.end - c.start) / total) * 100}%`, "--h": letters.indexOf(c.letter) * (360 / letters.length) }}>
                    <b>{c.letter}</b><small>{c.bar}–{c.bar + c.bars - 1}</small>
                  </span>
                ))}
              </div>
              <div className="w07-lane w07-lane-bars"><span className="w07-lane-name">BARS</span>
                <span className="w07-grid" style={{ left: `${(clips[0]?.start / total) * 100 || 0}%`, "--bar": `${clips[0] ? (barPct * total) / (total - clips[0].start) : barPct}%` }} />
              </div>
              <span className="w07-playhead" />
            </div>
          </div>
          <p className="w07-nle-foot">Clip widths and the bar grid are drawn from the table: start times, bar numbers, and about {bpm} BPM. Sections that share a letter share a colour. The playhead is decoration and runs at the song’s length; nothing plays.</p>
        </div>
        <details className="w07-edl">
          <summary>The song map, as a table</summary>
          <Md doc={vs} source={mapText.slice(mapProse.length).trim()} />
        </details>
      </section>

      <section className="w07-section" aria-labelledby="w07-vs">
        <p className="w07-kicker">Started this week · the editor</p>
        <h2 id="w07-vs" className="w07-h2">Video Studio</h2>
        <Md doc={vs} source={intro(vs)} className="w07-prose" />
        <ol className="w07-tabs">
          {tabs.map((t, i) => (
            <Reveal as="li" key={i} delay={i * 90}><span className="w07-tab-n">{i + 1}</span><h3>{t.name}</h3><Md doc={vs} source={t.text} /></Reveal>
          ))}
        </ol>
        <div className="w07-board"><h3 className="w07-label">The sync board</h3><Md doc={vs} source={section(vs, "The sync board")} /></div>
        <div className="w07-bin">
          <h3 className="w07-label">Bin · screenshots</h3>
          <Md doc={vs} source={shotsProse.find((p) => !/^\*To add/i.test(p)) || ""} className="w07-prose" />
          <Gallery images={gallery} className="w07-film" itemClassName="w07-frame" label="Video Studio screenshots" />
          <Md doc={vs} source={shotsProse.find((p) => /^\*To add/i.test(p)) || ""} />
        </div>
        <a className="w07-more" href={vs.href}>Read the liner notes →</a>
      </section>

      <section className="w07-section w07-plan" aria-labelledby="w07-plan">
        <p className="w07-kicker">Dailies · planning and tests</p>
        <h2 id="w07-plan" className="w07-h2">{plan.title}</h2>
        <div className="w07-dailies">
          <Reveal className="w07-daily">
            <h3>Choreography and costumes, over FaceTime</h3>
            <Slot slot={cd.assets.faceTime} kind="image" className="w07-ph" />
            <Md doc={plan} source={ft.said} />
            <Md doc={plan} source={ft.stub} />
          </Reveal>
          <Reveal className="w07-daily w07-ng" delay={120}>
            <span className="w07-ng-tag" aria-hidden="true">NG</span>
            <h3>The laptop test</h3>
            <Slot slot={cd.assets.laptopTest} kind="video" className="w07-ph" />
            <Md doc={plan} source={lt.said} />
            <Md doc={plan} source={lt.stub} />
          </Reveal>
        </div>
        <a className="w07-more" href={plan.href}>Read the liner notes →</a>
      </section>

      <section className="w07-section" aria-labelledby="w07-ideas">
        <p className="w07-kicker">Markers · {ideas.data.status === "idea" ? "ideas, not made yet" : ideas.data.kind}</p>
        <h2 id="w07-ideas" className="w07-h2">{ideas.title}</h2>
        <Md doc={ideas} source={ideas.description} className="w07-prose" />
        <div className="w07-markers">
          {ideaGroups.map((g) => (
            <div key={g.title} className="w07-marker-col">
              <h3>{g.title}</h3>
              <ul>{bullets(g.text).map((b, i) => <li key={i}><Md doc={ideas} source={b} /></li>)}</ul>
            </div>
          ))}
        </div>
        {logTable && (
          <div className="w07-log">
            <h3 className="w07-label">Decision log · empty template</h3>
            <p className="w07-log-note">The template from the ideas page. No decisions have been logged in it.</p>
            <table>
              <thead><tr>{logTable.header.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
              <tbody>
                {(logTable.rows.length ? logTable.rows : [[]]).map((r, i) => (
                  <tr key={i}>{logTable.header.map((h, j) => <td key={h}>{plainText(r[j] || "") || <span className="w07-blank" aria-label="empty">&nbsp;</span>}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <a className="w07-more" href={ideas.href}>Read the liner notes →</a>
      </section>

      <Taught doc={readme} subs={docs} className="w07-taught" />
    </div>
  );
}
