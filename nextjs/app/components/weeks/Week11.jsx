import "./w11.css";
import Md from "../week/Md.jsx";
import Taught from "../week/Taught.jsx";
import Reveal from "../week/Reveal.jsx";
import { Slot } from "../week/Placeholder.jsx";
import W11Cabinet from "./W11Cabinet.jsx";
import { bullets, intro, paragraphs, plainText, section } from "../../../lib/sections.mjs";

// "**Growth:** eating notes makes the snake longer" → { name, text }
function labelled(item) {
  const m = item.match(/^\*\*([^*]+?):?\*\*:?\s*(.*)$/);
  return m ? { name: m[1], text: m[2] } : { name: "", text: item };
}

// The NFC alarm as a sequence: who sends what to whom. Each label is the content's own wording, cut down.
const LANES = ["You + phone", "NFC card", "Our server", "Alarm"];
const STEPS = [
  { from: 3, to: 0, label: "Rings. No snooze button." },
  { from: 0, to: 1, label: "Get out of bed and walk to the card" },
  { from: 0, to: 1, label: "Tap" },
  { from: 1, to: 0, label: "Opens its fixed link /alarm/stop?card=…" },
  { from: 0, to: 2, label: "“The card was tapped, just now”" },
  { from: 2, to: 3, label: "The server, not the card, decides: stop" },
  { from: 3, to: 3, label: "Stops" },
];

// CD 11 · INSERT COIN. An arcade after hours: a lit marquee, a working cabinet running the real Pitch Snake,
// and, in the corner, a machine that hasn't been built yet (the NFC alarm), shown as its wiring diagram.
export default function Week11({ cd, readme, docs, page }) {
  const snake = page["pitch-snake"];
  const alarm = page["nfc-alarm"];
  const did = paragraphs(section(readme, "What I did"));
  const otherIdea = did.find((p) => /^\*\*The other idea/i.test(p));
  const why = section(snake, "Why this mechanic");
  const mechanics = bullets(why).map(labelled);
  const cardHow = section(alarm, "How the card works");
  // "*To fill in as I build it:* where…": keep the unfinished flag visible, but render the open questions as Markdown.
  const toBuild = section(alarm, "To build");
  const toBuildMatch = toBuild.match(/^\*(to fill in[^*]*)\*\s*/i);
  const toBuildLabel = toBuildMatch?.[1]?.replace(/:\s*$/, "");
  const toBuildRest = toBuildMatch ? toBuild.slice(toBuildMatch[0].length) : "";

  return (
    <div className="w11-page">
      <header className="w11-hero">
        <div className="w11-scan" aria-hidden="true" />
        <p className="w11-kicker">CD 11 · {readme.data.eyebrow}</p>
        <h1 className="w11-title"><span>Insert</span> <span>coin</span></h1>
        <p className="w11-headline">{readme.data.headline}</p>
        <p className="w11-lede">{readme.description}</p>
        <p className="w11-blink" aria-hidden="true">PRESS START ▼</p>
      </header>

      <section className="w11-rules" aria-labelledby="w11-rules-h">
        <Reveal className="w11-card">
          <h2 id="w11-rules-h" className="w11-card-h">How to play this week</h2>
          <Md doc={readme} source={section(readme, "The assignment")} />
        </Reveal>
      </section>

      <section className="w11-floor" aria-labelledby="w11-snake-h">
        <div className="w11-floor-head">
          <p className="w11-kicker">Practice · player 1</p>
          <h2 id="w11-snake-h" className="w11-h2">{snake.title}</h2>
          <Md doc={snake} source={intro(snake)} className="w11-intro" />
        </div>
        <div className="w11-floor-grid">
          <W11Cabinet />
          <div className="w11-side">
            <div className="w11-howto">
              <h3 className="w11-h3">How to play</h3>
              <Md doc={snake} source={section(snake, "How to play")} />
            </div>
            <div className="w11-why">
              <h3 className="w11-h3">Why this mechanic</h3>
              {paragraphs(why).map((p) => <Md key={p} doc={snake} source={p} />)}
            </div>
          </div>
        </div>

        {mechanics.length > 0 && (
          <ul className="w11-powerups" aria-label="The game mechanics">
            {mechanics.map((m, i) => (
              <Reveal as="li" key={m.name || i} delay={i * 90}>
                <span className="w11-pu-n">{String(i + 1).padStart(2, "0")}</span>
                <strong>{m.name}</strong>
                <Md doc={snake} source={m.text} />
              </Reveal>
            ))}
          </ul>
        )}

        <div className="w11-floor-foot">
          <div className="w11-walk">
            <h3 className="w11-h3">The walkthrough video</h3>
            <Slot slot={cd.assets.walkthrough} kind="video" className="w11-slot" />
          </div>
          <div className="w11-links">
            <Md doc={snake} source={section(snake, "Play it").replace("Open Pitch Snake →", "Open Pitch Snake full screen →")} className="w11-play" />
            <a className="w11-liner" href={snake.href}>Read the liner notes →</a>
          </div>
        </div>
      </section>

      <section className="w11-concept" aria-labelledby="w11-alarm-h">
        <div className="w11-concept-head">
          <p className="w11-concept-tag">CONCEPT · not built</p>
          <p className="w11-kicker">Project · out of order</p>
          <h2 id="w11-alarm-h" className="w11-h2">{alarm.title}</h2>
          <Md doc={alarm} source={intro(alarm)} className="w11-intro" />
        </div>

        <figure className="w11-seq" aria-labelledby="w11-seq-cap">
          <span className="w11-seq-stamp" aria-hidden="true">CONCEPT · not built</span>
          <figcaption id="w11-seq-cap" className="w11-seq-cap">How a morning would go: a sequence diagram of a design that hasn’t been built. Every step is from the notes below.</figcaption>
          <div className="w11-seq-grid" style={{ "--lanes": LANES.length }}>
            {LANES.map((l, i) => <span key={l} className="w11-lane-h" style={{ gridColumn: i + 1 }}>{l}</span>)}
            <ol className="w11-seq-steps">
              {STEPS.map((s, i) => {
                const lo = Math.min(s.from, s.to), hi = Math.max(s.from, s.to);
                const dir = s.from === s.to ? "self" : s.to > s.from ? "right" : "left";
                return (
                  <li key={i} className="w11-step" data-dir={dir} aria-label={`Step ${i + 1}: ${LANES[s.from]}${dir === "self" ? "" : ` to ${LANES[s.to]}`}: ${plainText(s.label)}`}>
                    <span className="w11-arrow" style={{ gridColumn: `${lo + 1} / ${hi + 2}`, "--span": hi - lo + 1 }} aria-hidden="true"><b>{i + 1}</b></span>
                    <span className="w11-step-label" style={{ gridColumn: `${lo + 1} / ${hi + 2}` }}>{s.label}</span>
                  </li>
                );
              })}
            </ol>
          </div>
        </figure>

        <div className="w11-concept-grid">
          <div className="w11-note">
            <h3 className="w11-h3">Why it needs the card</h3>
            <Md doc={alarm} source={section(alarm, "Why it needs the card")} />
          </div>
          <div className="w11-note">
            <h3 className="w11-h3">How the card works</h3>
            <Md doc={alarm} source={cardHow} />
          </div>
          <div className="w11-note w11-note-todo">
            <h3 className="w11-h3">To build</h3>
            {toBuildLabel ? <><p className="stub w11-stub">{toBuildLabel}</p><Md doc={alarm} source={toBuildRest} /></> : <Md doc={alarm} source={toBuild} />}
          </div>
          <div className="w11-note w11-note-media">
            <Slot slot={cd.assets.alarmMock} kind="image" className="w11-slot" />
          </div>
        </div>
        <a className="w11-liner" href={alarm.href}>Read the liner notes →</a>
      </section>

      {otherIdea && (
        <section className="w11-continue" aria-labelledby="w11-cont-h">
          <h2 id="w11-cont-h" className="w11-cont-h">Continue?</h2>
          <Md doc={readme} source={otherIdea} />
          <p className="w11-cont-n" aria-hidden="true">GAME NOT SELECTED</p>
        </section>
      )}

      <Taught doc={readme} subs={docs} className="w11-taught" />
    </div>
  );
}
