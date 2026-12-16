import "./w12.css";
import Link from "next/link";
import Md from "../week/Md.jsx";
import Taught from "../week/Taught.jsx";
import Reveal from "../week/Reveal.jsx";
import CoverArt from "../covers/CoverArt.jsx";
import W12Test from "./W12Test.jsx";
import W12Return from "./W12Return.jsx";
import W12Inspiration from "./W12Inspiration.jsx";
import W12Diagram from "./W12Diagrams.jsx";
import { cds, cdNumber } from "../../../archive/cds.mjs";
import { bullets, intro, paragraphs, section } from "../../../lib/sections.mjs";

// "**Growth:** eating notes…" → { name, text }
function labelled(item) {
  const m = item.match(/^\*\*([^*]+?)\*\*:?\s*(.*)$/s);
  return m ? { name: m[1].replace(/[:.]\s*$/, ""), text: m[2] } : { name: "", text: item };
}

const PHOTOS = [
  { src: "/media/week-12/installation-red.jpg", alt: "The interrogation room lit red, seen through the window from the control side. Two camera monitors glow in the foreground and the subject is visible in the red light behind them.", cap: "The room turns red. Seen from the control side, through the window, as the verdict lands." },
  { src: "/media/week-12/installation-observer.jpg", alt: "A laptop in the dark showing the green forensic observer view, beside a camera monitor and a switcher, with the green screen room visible through a window.", cap: "The observer view on my laptop, with the camera feeds and the green screen room behind the glass." },
];

// CD 12 · THE HUMAN TEST. Dark neumorphism: everything is pressed out of, or into, one dark surface.
export default function Week12({ cd, readme, docs, page }) {
  const ht = page["humantest"];
  const features = bullets(section(ht, "Features")).map(labelled);
  const stakes = bullets(section(ht, "Stakes for this project")).map(labelled);
  const questions = bullets(section(ht, "Open questions")).map(labelled);
  const insp = bullets(section(ht, "Inspiration")).map(labelled);
  const fromTerm = section(ht, "Where it comes from");
  const threads = Object.fromEntries(bullets(fromTerm).map((b) => {
    const m = b.match(/^\*\*Week\s+(\d+):\*\*\s*(.*)$/i);
    return m ? [Number(m[1]), m[2]] : null;
  }).filter(Boolean));
  const repo = paragraphs(fromTerm).find((p) => /^\*\*Repository/i.test(p));
  const inspiration = [
    { id: "film", icon: "film", kind: "Film", title: insp[0]?.name, body: <Md doc={ht} source={insp[0]?.text} className="w12-prose" /> },
    { id: "book", icon: "book", kind: "Book", title: insp[1]?.name, body: <Md doc={ht} source={insp[1]?.text} className="w12-prose" /> },
  ].filter((i) => i.title);

  return (
    <div className="w12-page">
      <header className="w12-hero">
        <p className="w12-kicker">CD 12 · {readme.data.eyebrow}</p>
        <h1 className="w12-title">The Human Test</h1>
        <p className="w12-headline">{readme.data.headline}</p>
        <Md doc={ht} source={intro(ht)} className="w12-prose w12-lede" />
        <p className="w12-status-line"><span className="w12-led" aria-hidden="true" />{ht.data.status}</p>
      </header>

      <section className="w12-block w12-demo" aria-labelledby="w12-demo-h">
        <h2 id="w12-demo-h" className="w12-h2">Try it first</h2>
        <p className="w12-sub">A small fictional version of the interrogation, on this page.</p>
        <W12Test />
      </section>

      <section className="w12-block" aria-labelledby="w12-feat-h">
        <h2 id="w12-feat-h" className="w12-h2">Features</h2>
        <p className="w12-sub">What the installation does, each with a sketch of how it works.</p>
        <ol className="w12-features">
          {features.map((f, i) => (
            <Reveal as="li" key={f.name || i} className="w12-feature">
              <figure className="w12-well"><W12Diagram index={i} label={`Diagram: ${f.name}`} /></figure>
              <div className="w12-feature-text">
                <p className="w12-num">{String(i + 1).padStart(2, "0")}</p>
                <h3>{f.name}</h3>
                <Md doc={ht} source={f.text} className="w12-prose" />
              </div>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="w12-block" aria-labelledby="w12-insp-h">
        <h2 id="w12-insp-h" className="w12-h2">Inspiration</h2>
        <Md doc={ht} source={section(ht, "The premise")} className="w12-prose w12-wide" />
        <W12Inspiration items={inspiration} />
      </section>

      <section className="w12-block w12-stakes" aria-labelledby="w12-stakes-h">
        <h2 id="w12-stakes-h" className="w12-h2">Stakes for this project</h2>
        <ul className="w12-stake-list">
          {stakes.map((s, i) => (
            <Reveal as="li" key={s.name || i} delay={i * 70} className="w12-stake">
              <h3>{s.name}</h3>
              <Md doc={ht} source={s.text} className="w12-prose" />
            </Reveal>
          ))}
        </ul>
        <p className="w12-closing">The machine made its choice.<br />Now ask yourself whose voice it was using.</p>
        <h3 className="w12-h3">Still open</h3>
        <ul className="w12-open">
          {questions.map((q, i) => (
            <li key={q.name || i} className="w12-well w12-open-item"><strong>{q.name}</strong><Md doc={ht} source={q.text} className="w12-prose" /></li>
          ))}
        </ul>
      </section>

      <section className="w12-block" aria-labelledby="w12-charge-h">
        <div className="w12-raised w12-sheet">
          <h2 id="w12-charge-h" className="w12-h2">The assignment</h2>
          <Md doc={readme} source={section(readme, "The assignment")} className="w12-prose" />
          <h3 className="w12-h3">What I did</h3>
          <Md doc={readme} source={section(readme, "What I did")} className="w12-prose" />
        </div>
      </section>

      <section className="w12-block" aria-labelledby="w12-map-h">
        <h2 id="w12-map-h" className="w12-h2">The whole archive</h2>
        <p className="w12-sub">Twelve CDs, September to December. A lit edge marks the weeks HumanTest comes from.</p>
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
        {repo && <Md doc={ht} source={repo} className="w12-repo w12-prose" />}
      </section>

      <section className="w12-block" aria-labelledby="w12-photo-h">
        <h2 id="w12-photo-h" className="w12-h2">In the room</h2>
        <p className="w12-sub">The live installation, December 9.</p>
        <div className="w12-photos">
          {PHOTOS.map((p) => (
            <figure key={p.src} className="w12-photo">
              <img src={p.src} alt={p.alt} loading="lazy" />
              <figcaption>{p.cap}</figcaption>
            </figure>
          ))}
        </div>
        <div className="w12-exit"><W12Return cd={cd} /></div>
      </section>

      <Taught doc={readme} subs={docs} className="w12-taught" />
    </div>
  );
}
