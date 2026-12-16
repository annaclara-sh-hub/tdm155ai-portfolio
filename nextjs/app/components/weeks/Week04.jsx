import "./w04.css";
import Md from "../week/Md.jsx";
import Taught from "../week/Taught.jsx";
import Reveal from "../week/Reveal.jsx";
import Gallery from "../week/Gallery.jsx";
import W04Board from "./W04Board.jsx";
import { body, bullets, images, intro, paragraphs, plainText, section, sections } from "../../../lib/sections.mjs";

// The board's "### 12. Song, Artist (year)" entries, read from inspiration-board.md as written.
function boardEntries(markdown) {
  return sections(markdown, 2).list
    .filter((g) => /^###\s/m.test(`\n${g.text}`))
    .map((g) => {
      const parts = g.text.split(/^(?=###\s)/m);
      const groupIntro = parts.shift().trim();
      const entries = parts.map((p) => {
        const heading = p.match(/^###\s+(.+)$/m)[1].trim();
        const m = heading.match(/^(\d+)\.\s+(.+?),\s+(.+?)(?:\s+\((\d{4})\))?$/);
        const rest = p.replace(/^###.+$/m, "").trim();
        const credit = paragraphs(rest).find((x) => !/^\*\*/.test(x)) || "";
        const notes = bullets(rest).map((b) => {
          const n = b.match(/^\*\*([^*]+?):?\*\*:?\s*(.*)$/);
          return n ? { label: n[1], text: n[2] } : { label: "", text: b };
        });
        const yt = rest.match(/https:\/\/www\.youtube\.com\/watch\?v=([\w-]{6,})/);
        return { n: m ? Number(m[1]) : 0, heading, song: m ? m[2] : heading, artist: m ? m[3] : "", year: m?.[4] || "", imgs: images(rest), credit, notes, videoId: yt?.[1] || null };
      });
      return { title: g.title, intro: groupIntro, entries };
    });
}

// A meme that names a real person: the content asks for it to be cropped or renamed before sharing beyond the class.
const SENSITIVE = /registration-holds/;

export default function Week04({ cd, readme, docs, page }) {
  const memes = page.memes;
  const board = page["inspiration-board"];
  const groups = boardEntries(body(board));
  const all = groups.flatMap((g) => g.entries.map((e) => ({ ...e, group: g.title })));

  const tiles = all.map((e) => ({
    n: e.n, song: e.song, artist: e.artist, year: e.year, group: e.group, imgs: e.imgs,
    url: e.videoId ? `https://www.youtube.com/watch?v=${e.videoId}` : null,
    detail: (
      <>
        <Md doc={board} source={e.credit} className="w04-credit" />
        <dl className="w04-notes">
          {e.notes.map((nt, i) => (
            <div key={i} data-label={nt.label.toLowerCase().startsWith("try it") ? "try" : undefined}>
              {nt.label && <dt><Md doc={board} source={nt.label} /></dt>}
              <dd><Md doc={board} source={nt.text} /></dd>
            </div>
          ))}
        </dl>
      </>
    ),
  }));

  // The crate: "My own picks", the board's last group, which the board's own "Just my picks" playlist collects.
  const picksGroup = groups.find((g) => /^my own picks/i.test(g.intro)) || groups[groups.length - 1];
  const picksLink = body(board).match(/\[Just my picks[^\]]*\]\((https:[^)]+)\)/)?.[1];
  const allLink = body(board).match(/\[Play all[^\]]*\]\((https:[^)]+)\)/)?.[1];

  const memeSets = sections(body(memes)).list.filter((s) => images(s.text).length).map((s) => {
    const imgs = images(s.text);
    const text = s.text.replace(/!\[[^\]]*\]\([^)\s]+\)/g, "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
    const note = text.filter((p) => /^\*\*Where they live/.test(p)).join("\n\n");
    return { title: s.title, imgs, text: text.filter((p) => !/^\*\*Where they live/.test(p)).join("\n\n"), note };
  });
  const memeCount = memeSets.reduce((n, s) => n + s.imgs.length, 0);
  const patterns = section(board, "Patterns across the board");
  const shortlist = section(board, "My shortlist");

  return (
    <div className="w04-page">
      <header className="w04-hero">
        <div className="w04-beams" aria-hidden="true"><i /><i /><i /><i /></div>
        <div className="w04-ball" aria-hidden="true"><span className="w04-ball-cord" /><span className="w04-ball-face" /></div>
        <div className="w04-sparkles" aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ "--i": i, left: `${(i * 37) % 100}%`, top: `${(i * 53) % 90 + 5}%` }} />)}</div>
        <div className="w04-hero-text">
          <p className="w04-kicker">CD 04 · {readme.data.eyebrow}</p>
          <h1 className="w04-title"><span>Boogie</span><span>Wonderland</span></h1>
          <p className="w04-sub">{readme.data.headline}</p>
          <p className="w04-lede">{readme.description}</p>
        </div>
        <div className="w04-floor" aria-hidden="true" />
      </header>

      <section className="w04-intro">
        <Reveal className="w04-card w04-assign">
          <h2>The assignment</h2>
          <Md doc={readme} source={section(readme, "The assignment")} />
        </Reveal>
        <Reveal className="w04-card w04-did" delay={120}>
          <h2>What I did</h2>
          <Md doc={readme} source={section(readme, "What I did")} />
        </Reveal>
      </section>

      <section className="w04-memes" aria-labelledby="w04-memes-title">
        <div className="w04-head">
          <p className="w04-kicker">Side A · {memeCount} memes</p>
          <h2 id="w04-memes-title">{memes.title}</h2>
          <Md doc={memes} source={intro(memes)} />
        </div>
        {memeSets.map((s) => {
          const open = s.imgs.filter((im) => !SENSITIVE.test(im.src));
          const blurred = s.imgs.filter((im) => SENSITIVE.test(im.src));
          return (
            <div className="w04-memeset" key={s.title}>
              <h3>{s.title}</h3>
              {s.text && <Md doc={memes} source={s.text} className="w04-memeset-text" />}
              <div className="w04-memewall">
                <Gallery images={open.map((im) => ({ src: im.src, alt: im.alt }))} className="w04-memegrid" itemClassName="w04-meme" label={s.title} />
                {blurred.map((im) => (
                  <figure className="w04-meme w04-meme-redacted" key={im.src}>
                    <div className="w04-redact-frame">
                      <img src={im.src} alt={`${plainText(im.alt)} (the staff member’s name in the lower panel is blurred)`} loading="lazy" />
                      <span className="w04-redact-box" aria-hidden="true" />
                    </div>
                    <figcaption><span className="w04-redact-tag">Name blurred</span> This one names a real staff member, so the name is hidden here. Not enlargeable.</figcaption>
                  </figure>
                ))}
              </div>
              {s.note && <Md doc={memes} source={s.note} className="w04-memeset-note" />}
            </div>
          );
        })}
        <p className="w04-liner"><a href={memes.href}>Read the liner notes: {memes.title} →</a></p>
      </section>

      <section className="w04-board" aria-labelledby="w04-board-title">
        <div className="w04-head">
          <p className="w04-kicker">Side B · {all.length} music videos</p>
          <h2 id="w04-board-title">{board.title}</h2>
          <Md doc={board} source={paragraphs(intro(board))[0]} />
          <p className="w04-hint">Hover or focus a tile to see its second still. Open one for how it was made and how I’d try it.</p>
        </div>
        <W04Board groups={groups.map((g) => ({ title: g.title, intro: <Md doc={board} source={g.intro} /> }))} tiles={tiles} />
        <p className="w04-liner">
          {allLink && <><a href={allLink} target="_blank" rel="noreferrer">Play all {all.length} on YouTube ↗</a> · </>}
          <a href={board.href}>Read the liner notes: the full board →</a>
        </p>
      </section>

      {picksGroup && (
        <section className="w04-crate-wrap" aria-labelledby="w04-crate-title">
          <div className="w04-head">
            <p className="w04-kicker">The record crate · {picksGroup.entries.length} picks</p>
            <h2 id="w04-crate-title">{picksGroup.title}</h2>
            <Md doc={board} source={picksGroup.intro} />
          </div>
          <ul className="w04-crate">
            {picksGroup.entries.map((e, i) => (
              <li key={e.n} style={{ "--i": i }}>
                <a href={e.videoId ? `https://www.youtube.com/watch?v=${e.videoId}` : board.href} target="_blank" rel="noreferrer" className="w04-sleeve">
                  {e.imgs[0] && <img src={e.imgs[0].src} alt="" loading="lazy" />}
                  <span className="w04-vinyl" aria-hidden="true" />
                  <span className="w04-sleeve-label">
                    <b>{e.song}</b>
                    <span>{e.artist}{e.year && ` · ${e.year}`}</span>
                    <span className="w04-yt">Watch on YouTube ↗</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
          {picksLink && <p className="w04-liner"><a href={picksLink} target="_blank" rel="noreferrer">Play just my picks as one playlist ↗</a> · links only, nothing plays here</p>}
        </section>
      )}

      <section className="w04-patterns">
        <Reveal className="w04-card w04-pattern-card">
          <h2>Patterns across the board</h2>
          <Md doc={board} source={patterns} />
        </Reveal>
        {shortlist && <Reveal className="w04-card w04-short" delay={120}>
          <h2>My shortlist</h2>
          <Md doc={board} source={shortlist} />
        </Reveal>}
      </section>

      <Taught doc={readme} subs={docs} className="w04-taught" />
    </div>
  );
}
