import "./w02.css";
import Md from "../week/Md.jsx";
import Taught from "../week/Taught.jsx";
import Reveal from "../week/Reveal.jsx";
import Gallery from "../week/Gallery.jsx";
import FacesDemo from "./FacesDemo.jsx";
import { body, bullets, images, intro, numbered, section } from "../../../lib/sections.mjs";

// The assignment's menu of options, read from its own sentence: "…eight options from class: a, b, …, or h."
function optionsFrom(text) {
  const m = text.match(/options from class:\s*([^.]+)\./i);
  if (!m) return [];
  return m[1].split(/,\s*(?:or\s+)?|\s+or\s+/).map((s) => s.trim()).filter(Boolean);
}

// CD 02 · PROMPT ME AGAIN. A bright digital playground: terminal windows, a product demo, a wall of twenty images.
export default function Week02({ cd, readme, page }) {
  const game = page["name-face-game"];
  const ce = page["collective-effervescence"];
  const wall = images(body(ce)).map((im) => {
    const m = im.alt.match(/^(\d+)\.\s+(\S+)\s+\(([^)]+)\)/);
    return { src: im.src, alt: `“collective effervescence” by ${m ? m[2] : im.alt}`, caption: m ? `${m[1].padStart(2, "0")} · ${m[2]}` : im.alt, family: m?.[3] };
  });
  const assignment = section(readme, "The assignment");
  const options = optionsFrom(assignment);
  const picks = { "batch images across models": "→ collective effervescence, 20 models" };
  const plays = bullets(section(game, "How it plays"));
  const made = numbered(section(game, "How it was made"));

  return (
    <div className="w02-page">
      <header className="w02-hero">
        <div className="w02-term w02-term-main" role="img" aria-label="A terminal window">
          <div className="w02-term-bar"><i /><i /><i /><span>~/tdm155ai-week-2 — zsh</span></div>
          <pre className="w02-type"><span className="w02-p">$</span> open thayer-3-faces.html{"\n"}<span className="w02-o">  33 names · 4 modes · 1 file, no server</span>{"\n"}<span className="w02-p">$</span> prompt &quot;collective effervescence&quot; --models 20{"\n"}<span className="w02-o">  ✓ 20 / 20 returned</span>{"\n"}<span className="w02-p">$</span> <span className="w02-caret">█</span></pre>
        </div>
        <div className="w02-hero-text">
          <p className="w02-kicker">CD 02 · {readme.data.eyebrow}</p>
          <h1 className="w02-title">Prompt<br /><em>me again</em></h1>
          <p className="w02-lede"><strong>{readme.data.headline}.</strong> {readme.description}</p>
        </div>
        <span className="w02-sticker" aria-hidden="true">NEW<br />INSTRUMENTS!</span>
      </header>

      <section className="w02-did">
        <Reveal className="w02-window">
          <div className="w02-term-bar"><i /><i /><i /><span>what-i-did.md</span></div>
          <div className="w02-window-body"><Md doc={readme} source={section(readme, "What I did")} /></div>
        </Reveal>
      </section>

      <section className="w02-product" aria-labelledby="w02-faces">
        <div className="w02-product-copy">
          <p className="w02-kicker">Product demo · 01</p>
          <h2 id="w02-faces">Thayer 3 Faces</h2>
          <Md doc={game} source={intro(game)} />
          <ul className="w02-modes">{plays.map((p) => <li key={p}><Md doc={game} source={p} /></li>)}</ul>
        </div>
        <div className="w02-product-demo">
          <FacesDemo />
          <p className="w02-mock-note"><span className="flag">Mockup</span> Drawn silhouettes stand in for the roster photos, which stay on my computer and out of git. The real game uses each floormate’s photo and first name.</p>
        </div>
      </section>

      <section className="w02-pipeline">
        <h3>How it was made</h3>
        <ol>{made.map((m, i) => <Reveal as="li" key={i} delay={i * 100}><span>{String(i + 1).padStart(2, "0")}</span><Md doc={game} source={m} /></Reveal>)}</ol>
        <div className="w02-asides">
          <Reveal className="w02-aside"><h4>From the archive to the floor</h4><Md doc={game} source={section(game, "From the archive")} /></Reveal>
          <Reveal className="w02-aside w02-privacy" delay={120}><h4>Privacy</h4><Md doc={game} source={section(game, "Privacy")} /></Reveal>
        </div>
      </section>

      <section className="w02-wall" aria-labelledby="w02-ce">
        <div className="w02-wall-head">
          <p className="w02-kicker">Experiment · 02</p>
          <h2 id="w02-ce">One prompt, <em>twenty machines</em></h2>
          <Md doc={ce} source={body(ce).split(/\n!\[/)[0]} />
        </div>
        <Gallery images={wall} className="w02-grid" itemClassName="w02-tile" label="Twenty images of collective effervescence" />
        {section(ce, "What I noticed") && <Reveal className="w02-noticed"><h3>What I noticed</h3><Md doc={ce} source={section(ce, "What I noticed")} /></Reveal>}
      </section>

      <section className="w02-menu" aria-labelledby="w02-menu-title">
        <h2 id="w02-menu-title">The menu</h2>
        <p className="w02-menu-sub">The assignment offered {options.length || "eight"} ways in. This is the list from class, with what I made marked; the rest are the options I didn’t take.</p>
        <ol className="w02-options">
          {options.map((o, i) => (
            <li key={o} data-picked={picks[o] ? "" : undefined}>
              <span className="w02-opt-n">{String(i + 1).padStart(2, "0")}</span>
              <span className="w02-opt-t">{o}</span>
              {picks[o] && <span className="w02-opt-pick">{picks[o]}</span>}
            </li>
          ))}
          <li data-picked="" data-own="">
            <span className="w02-opt-n">+</span>
            <span className="w02-opt-t">my own build</span>
            <span className="w02-opt-pick">→ Thayer 3 Faces</span>
          </li>
        </ol>
        <details className="w02-full"><summary>The assignment, as given</summary><Md doc={readme} source={assignment} /></details>
      </section>

      <Taught doc={readme} subs={[game, ce]} />
    </div>
  );
}
