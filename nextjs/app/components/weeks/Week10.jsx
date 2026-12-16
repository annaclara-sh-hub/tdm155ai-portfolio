import "./w10.css";
import Md from "../week/Md.jsx";
import Taught from "../week/Taught.jsx";
import Reveal from "../week/Reveal.jsx";
import { isReal, Slot } from "../week/Placeholder.jsx";
import W10Synth from "./W10Synth.jsx";
import W10Gloves from "./W10Gloves.jsx";
import { body, bullets, intro, paragraphs, plainText, section, sections, tables } from "../../../lib/sections.mjs";

// Where on the drawn hand each row of the gesture tables points. Matched on the row's own "Move" text;
// anything unmatched gets a numbered tag in the margin, never a guess.
const ANCHORS = [
  [/open palm/i, [100, 150]],
  [/fist/i, [100, 108]],
  [/pinch/i, [38, 96]],
  [/victory/i, [93, 22]],
  [/thumb down/i, [6, 126]],
  [/height/i, [182, 70]],
  [/openness/i, [140, 18]],
  [/tilt/i, [100, 228]],
];

// The "How it plays" section: "**Right hand: …**" + table, "**Left hand: …**" + table, then "**Either hand:** …".
function handsFrom(doc) {
  const text = section(doc, "How it plays");
  const blocks = text.split(/^\*\*(?=[^*]+hand)/im).slice(1);
  const hands = [];
  let either = "";
  for (const b of blocks) {
    const title = b.match(/^([^*]+)\*\*/)?.[1]?.trim() || "";
    const t = tables(b)[0];
    if (t) hands.push({ title, side: /left/i.test(title) ? "left" : "right", rows: t.rows });
    else either = `**${b.trim()}`;
  }
  return { hands, either };
}

function Hand({ hand }) {
  const mirror = hand.side === "left";
  const marks = hand.rows.map(([move], i) => {
    const hit = ANCHORS.find(([re]) => re.test(move));
    return { i, move: plainText(move), at: hit ? hit[1] : null };
  });
  const margin = marks.filter((m) => !m.at);
  return (
    <svg className="w10-hand-svg" viewBox="-10 -10 220 270" role="img" aria-label={`${hand.title}: a drawn ${hand.side} hand with ${hand.rows.length} numbered gestures, listed beside it`}>
      <g transform={mirror ? "translate(200 0) scale(-1 1)" : undefined}>
        <g className="w10-hand-shape">
          {/* palm and wrist */}
          <path d="M52 112 Q48 176 72 206 L76 236 L128 236 L132 206 Q160 172 160 120 Z" />
          {/* fingers: index, middle, ring, little */}
          <rect x="54" y="30" width="22" height="92" rx="11" />
          <rect x="82" y="12" width="22" height="108" rx="11" />
          <rect x="110" y="22" width="22" height="100" rx="11" />
          <rect x="136" y="50" width="20" height="78" rx="10" />
          {/* thumb */}
          <rect x="14" y="108" width="22" height="70" rx="11" transform="rotate(-38 25 143)" />
          <path className="w10-hand-joint" d="M58 76 h14 M86 64 h14 M114 70 h14 M140 88 h12" />
        </g>
        {/* height: a vertical arrow beside the hand */}
        {marks.some((m) => /height/i.test(m.move)) && <path className="w10-hand-guide" d="M182 210 V20 M176 30 l6 -10 6 10 M176 200 l6 10 6 -10" />}
        {marks.some((m) => /tilt/i.test(m.move)) && <path className="w10-hand-guide" d="M66 246 Q100 266 134 246 M128 240 l6 6 -8 3" />}
      </g>
      {marks.filter((m) => m.at).map((m) => {
        const x = mirror ? 200 - m.at[0] : m.at[0];
        return (
          <g key={m.i} className="w10-mark" transform={`translate(${x} ${m.at[1]})`}>
            <circle r="10" />
            <text dy="4" textAnchor="middle">{m.i + 1}</text>
          </g>
        );
      })}
      {margin.map((m, k) => (
        <g key={m.i} className="w10-mark" transform={`translate(${mirror ? 190 : 10} ${250 - k * 24})`}><circle r="10" /><text dy="4" textAnchor="middle">{m.i + 1}</text></g>
      ))}
    </svg>
  );
}

// CD 10 · TOUCH THE SOUND. A dark installation room: two hands in the spotlight, a simulated synth, and the unfinished parts left visible.
export default function Week10({ cd, readme, docs, page }) {
  const gloves = page["musical-gloves"];
  const { hands, either } = gloves ? handsFrom(gloves) : { hands: [], either: "" };
  const ordered = [...hands.filter((h) => h.side === "left"), ...hands.filter((h) => h.side !== "left")];
  const madeText = gloves ? section(gloves, "How it was made") : "";
  const improve = gloves ? section(gloves, "What to improve") : "";
  const right = hands.find((h) => h.side === "right");
  const rowFor = (re) => right?.rows.find(([move]) => re.test(move));
  const pitchRow = rowFor(/height/i);
  const filterRow = rowFor(/openness/i);

  return (
    <div className="w10-page">
      <header className="w10-hero">
        <div className="w10-beam" aria-hidden="true" />
        <p className="w10-kicker">CD 10 · {readme.data.eyebrow} · installation</p>
        <h1 className="w10-title">Touch<br /><span>the Sound</span></h1>
        <p className="w10-lede"><strong>{readme.data.headline}.</strong> {readme.description}</p>
      </header>

      <section className="w10-room">
        <Reveal className="w10-plaque">
          <p className="w10-tag">Wall text</p>
          <Md doc={readme} source={section(readme, "What I did")} />
          <details className="w10-assign"><summary>The assignment</summary><Md doc={readme} source={section(readme, "The assignment")} /></details>
        </Reveal>
        {gloves && (
          <Reveal className="w10-plaque w10-plaque-b" delay={120}>
            <p className="w10-tag">{gloves.data.kind || "app"} · {gloves.title}</p>
            <Md doc={gloves} source={intro(gloves)} />
            <a className="liner-link" href={gloves.href}>Read the liner notes →</a>
          </Reveal>
        )}
      </section>

      {hands.length > 0 && (
        <section className="w10-hands" aria-labelledby="w10-hands-h">
          <p className="w10-tag">How it plays</p>
          <h2 id="w10-hands-h">Two hands, two jobs</h2>
          <div className="w10-hand-grid">
            {ordered.map((h) => (
              <figure key={h.side} className="w10-hand" data-side={h.side}>
                <figcaption><h3>{h.title}</h3></figcaption>
                <Hand hand={h} />
                <ol className="w10-moves">
                  {h.rows.map(([move, does], i) => (
                    <li key={i}><span className="w10-move-n">{i + 1}</span><span className="w10-move"><Md doc={gloves} source={move} /></span><span className="w10-does"><Md doc={gloves} source={does} /></span></li>
                  ))}
                </ol>
              </figure>
            ))}
          </div>
          {either && <div className="w10-either"><Md doc={gloves} source={either} /></div>}
        </section>
      )}

      {isReal(cd.assets.imogen) && isReal(cd.assets.mine) && (
        <section className="w10-compare" aria-labelledby="w10-compare-h">
          <p className="w10-tag">The original and mine</p>
          <h2 id="w10-compare-h">Gloves, then no gloves</h2>
          <div className="w10-compare-grid">
            <figure><Slot slot={cd.assets.imogen} kind="image" className="w10-compare-img" /><figcaption>Imogen Heap and the Mi.Mu gloves (Dezeen)</figcaption></figure>
            <figure><Slot slot={cd.assets.mine} kind="image" className="w10-compare-img" /><figcaption>My version, improved December 7, with the note column</figcaption></figure>
          </div>
          {gloves && <Md doc={gloves} source={section(gloves, "The original and my version")} className="w10-compare-text" />}
        </section>
      )}

      <section className="w10-demo" aria-labelledby="w10-demo-h">
        <p className="w10-tag">Try it</p>
        <h2 id="w10-demo-h">Play the gloves</h2>
        <p className="w10-demo-lede">The real app, running here with your camera: the same code as the musical-gloves repo.</p>
        <W10Gloves />
        <details className="w10-assign w10-nocam">
          <summary>No camera? Play the right hand with the mouse</summary>
          <W10Synth pitchLabel={pitchRow ? plainText(pitchRow[1]) : null} filterLabel={filterRow ? plainText(filterRow[1]) : null} />
        </details>
      </section>

      {isReal(cd.assets.glovesVideo) && <section className="w10-video" aria-labelledby="w10-video-h">
        <p className="w10-tag">Documentation</p>
        <h2 id="w10-video-h">The real thing</h2>
        <Slot slot={cd.assets.glovesVideo} kind="video" className="w10-slot" />
      </section>}

      {gloves && (
        <section className="w10-made" aria-labelledby="w10-made-h">
          <p className="w10-tag">Machinery</p>
          <h2 id="w10-made-h">How it was made</h2>
          <ul className="w10-parts">
            {bullets(madeText).map((b, i) => <Reveal as="li" key={i} delay={i * 90}><Md doc={gloves} source={b} /></Reveal>)}
          </ul>
          {paragraphs(madeText).map((p, i) => <p className="w10-warn" key={i}><span aria-hidden="true">🎧</span> {plainText(p)}</p>)}
          {improve && <div className="w10-improve">
            <p className="w10-tag">What to improve</p>
            <Md doc={gloves} source={improve} />
          </div>}
          {sections(body(gloves)).list.some((s) => /^where it lives/i.test(s.title)) && (
            <details className="w10-assign"><summary>Where it lives</summary><Md doc={gloves} source={section(gloves, "Where it lives")} /></details>
          )}
        </section>
      )}

      <Taught doc={readme} subs={docs} />
    </div>
  );
}
