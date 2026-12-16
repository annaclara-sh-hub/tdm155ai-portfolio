// One small diagram per feature of HumanTest. Plain inline SVG, drawn from the descriptions on the page; they show
// how each feature works, not real data. Colours come from CSS (see w12.css): .d-line, .d-dim, .d-acc, .d-grn, .d-red, .d-amb.

const T = ({ x, y, children, anchor = "start", cls = "d-text", size = 9 }) => (
  <text x={x} y={y} textAnchor={anchor} className={cls} fontSize={size}>{children}</text>
);

function Arrow({ x1, y1, x2, y2, cls = "d-line" }) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const hx = (d) => x2 - 7 * Math.cos(a + d);
  const hy = (d) => y2 - 7 * Math.sin(a + d);
  return (
    <g className={cls} fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1={x1} y1={y1} x2={x2} y2={y2} />
      <polyline points={`${hx(0.45)},${hy(0.45)} ${x2},${y2} ${hx(-0.45)},${hy(-0.45)}`} />
    </g>
  );
}

// dots on a grid that fall inside `test(x, y)`
function dots(x0, y0, cols, rows, step, test, cls) {
  const out = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = x0 + c * step, y = y0 + r * step;
    if (test(x, y)) out.push(<circle key={`${r}-${c}`} cx={x} cy={y} r="1.6" className={cls} />);
  }
  return out;
}

function Dossier() {
  return (
    <>
      <rect x="14" y="62" width="72" height="26" rx="4" className="d-line d-hole" />
      <T x="22" y="79">name: ______</T>
      <Arrow x1="88" y1="75" x2="122" y2="75" />
      <rect x="126" y="22" width="180" height="136" rx="6" className="d-line d-card" />
      <rect x="138" y="36" width="44" height="54" rx="3" className="d-dim-fill" />
      <circle cx="160" cy="55" r="9" className="d-line" fill="none" />
      <path d="M144 88 q16-22 32 0" className="d-line" fill="none" />
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x="194" y={38 + i * 12} width={92 - (i % 3) * 18} height="5" rx="2" className="d-dim-fill" />)}
      <rect x="138" y="104" width="156" height="5" rx="2" className="d-dim-fill" />
      <rect x="138" y="116" width="120" height="5" rx="2" className="d-dim-fill" />
      <g transform="rotate(-6 250 140)"><rect x="206" y="128" width="88" height="20" rx="3" className="d-acc d-line" fill="none" /><T x="250" y="142" anchor="middle" cls="d-acc-text" size={8}>FILE RETRIEVED</T></g>
    </>
  );
}

function Points() {
  const face = (x, y) => ((x - 62) / 38) ** 2 + ((y - 90) / 54) ** 2 < 1;
  const scene = (x, y) => (x > 232 && x < 292 && y > 100 && y < 140) || (y < 102 && y > 70 && Math.abs(x - 262) < (y - 68) * 1.0 && x > 226 && x < 298);
  return (
    <>
      {dots(24, 38, 20, 14, 4, face, "d-dot")}
      <circle cx="50" cy="82" r="2.4" className="d-acc-fill" /><circle cx="74" cy="82" r="2.4" className="d-acc-fill" />
      <T x="62" y="24" anchor="middle" size={8}>your face, as points</T>
      <Arrow x1="108" y1="86" x2="212" y2="86" />
      <T x="160" y="78" anchor="middle" cls="d-dim-text" size={8}>during a scenario</T>
      {dots(224, 62, 20, 16, 4, scene, "d-dot d-dot-acc")}
      <T x="262" y="24" anchor="middle" size={8}>the scene it narrates</T>
      <path d="M262 146 C262 172 160 172 62 146" className="d-line d-dash" fill="none" />
      <Arrow x1="72" y1="153" x2="62" y2="146" />
      <T x="160" y="162" anchor="middle" cls="d-dim-text" size={8}>then back to you</T>
    </>
  );
}

function Pushpin() {
  const out = [];
  for (let r = 0; r < 12; r++) for (let c = 0; c < 20; c++) {
    const x = 30 + c * 13.5, y = 24 + r * 12.5;
    const d = ((x - 160) / 62) ** 2 + ((y - 88) / 56) ** 2;
    const h = Math.max(0, 1 - d);
    out.push(<circle key={`${r}-${c}`} cx={x + h * 3} cy={y - h * 3} r={2 + h * 3.4} className={h > 0.05 ? "d-pin d-pin-up" : "d-pin"} />);
  }
  return <>{out}<T x="160" y="172" anchor="middle" cls="d-dim-text" size={8}>face pressed into a grid of pins</T></>;
}

function Escalate() {
  return (
    <>
      <line x1="30" y1="140" x2="304" y2="140" className="d-line" />
      <line x1="30" y1="140" x2="30" y2="20" className="d-line" />
      <T x="28" y="16" anchor="end" cls="d-dim-text" size={8}>hostility</T>
      <polyline points="30,132 80,126 130,116 168,100 168,128 214,92 250,70 276,52 304,40" className="d-acc d-line" fill="none" strokeWidth="2" />
      <line x1="168" y1="24" x2="168" y2="140" className="d-line d-dash" />
      <T x="168" y="156" anchor="middle" cls="d-dim-text" size={8}>the rules flip</T>
      <T x="98" y="156" anchor="middle" cls="d-dim-text" size={8}>empathy round</T>
      <T x="250" y="156" anchor="middle" cls="d-dim-text" size={8}>flatness drill</T>
      <circle cx="250" cy="70" r="6" className="d-red-fill" />
      <T x="250" y="58" anchor="middle" cls="d-red-text" size={8}>flashes red: “contempt”</T>
      <T x="40" y="38" cls="d-dim-text" size={8}>neutral → loaded</T>
    </>
  );
}

function Ticker() {
  const rows = [
    ["BLINK_RATE", "12.4 /min", "real"], ["HEAD_YAW", "−3.4 °", "real"], ["NON-STANDARD CADENCE", "−3", "made up"],
    ["AU04_BROW_LOWER", "0.078", "real"], ["TOO POLITE", "−5 human", "made up"], ["GAZE_DEV", "0.111", "real"],
  ];
  return (
    <>
      {rows.map(([k, v, kind], i) => (
        <g key={k}>
          <T x="22" y={34 + i * 20} cls="d-mono">{k}</T>
          <T x="188" y={34 + i * 20} cls="d-mono d-dim-text">{v}</T>
          <rect x="246" y={25 + i * 20} width="56" height="12" rx="6" className={kind === "real" ? "d-grn d-line" : "d-amb d-line"} fill="none" />
          <T x="274" y={34 + i * 20} anchor="middle" cls={kind === "real" ? "d-grn-text" : "d-amb-text"} size={7.5}>{kind}</T>
        </g>
      ))}
      <T x="160" y="170" anchor="middle" cls="d-dim-text" size={8}>real numbers make the made-up ones believable</T>
    </>
  );
}

function Box({ x, y, w, children, cls = "d-card" }) {
  return (<g><rect x={x} y={y} width={w} height="28" rx="5" className={`d-line ${cls}`} /><T x={x + w / 2} y={y + 17} anchor="middle" size={8.5}>{children}</T></g>);
}

function Script() {
  return (
    <>
      <Box x={10} y={20} w={84}>visitor agents</Box>
      <Box x={118} y={20} w={84}>the instrument</Box>
      <Box x={226} y={20} w={84}>transcripts</Box>
      <Arrow x1="94" y1="34" x2="116" y2="34" /><Arrow x1="202" y1="34" x2="224" y2="34" />
      <Arrow x1="268" y1="48" x2="268" y2="84" />
      <Box x={206} y={86} w={104} cls="d-card d-acc-card">reviewer agent</Box>
      <Arrow x1="206" y1="100" x2="164" y2="100" />
      <Box x={60} y={86} w={104}>repeated phrases</Box>
      <path d="M110 114 C110 150 160 150 160 52" className="d-line d-dash" fill="none" />
      <T x="130" y="146" cls="d-dim-text" size={8}>diversify the questions</T>
      <T x="160" y="172" anchor="middle" cls="d-dim-text" size={8}>different visitors in, a reviewer out</T>
    </>
  );
}

function Verdict() {
  return (
    <>
      <rect x="12" y="26" width="74" height="42" rx="5" className="d-line d-card" />
      <T x="49" y="44" anchor="middle" size={8.5}>face · voice</T><T x="49" y="57" anchor="middle" size={8.5}>sensors</T>
      <line x1="90" y1="47" x2="118" y2="47" className="d-line d-dash" />
      <g className="d-red d-line" strokeWidth="2"><line x1="98" y1="38" x2="110" y2="56" /><line x1="110" y1="38" x2="98" y2="56" /></g>
      <T x="104" y="76" anchor="middle" cls="d-red-text" size={8}>never read</T>
      <rect x="122" y="18" width="84" height="108" rx="6" className="d-line d-card" />
      <T x="164" y="42" anchor="middle" size={8.5}>sealed process</T>
      <rect x="157" y="72" width="14" height="11" rx="2" className="d-dim-fill" />
      <path d="M159 72 v-5 a5 5 0 0 1 10 0 v5" className="d-line" fill="none" />
      <T x="164" y="108" anchor="middle" cls="d-dim-text" size={8}>one word out</T>
      <Arrow x1="208" y1="72" x2="236" y2="72" />
      <T x="270" y="52" anchor="middle" cls="d-grn-text" size={9}>HUMAN</T>
      <circle cx="270" cy="30" r="9" className="d-grn-fill" />
      <T x="270" y="106" anchor="middle" cls="d-red-text" size={9}>NOT HUMAN</T>
      <circle cx="270" cy="128" r="9" className="d-red-fill" />
      <T x="160" y="172" anchor="middle" cls="d-dim-text" size={8}>green light or red light, drawn without looking</T>
    </>
  );
}

function Room() {
  return (
    <>
      <rect x="22" y="104" width="76" height="8" rx="3" className="d-line d-card" />
      <rect x="32" y="64" width="56" height="40" rx="3" className="d-line d-card" />
      <T x="60" y="88" anchor="middle" size={8}>/observer</T>
      <T x="60" y="128" anchor="middle" cls="d-dim-text" size={8}>my laptop</T>
      <rect x="214" y="42" width="84" height="54" rx="3" className="d-line d-card" />
      <T x="256" y="73" anchor="middle" size={8}>/subject</T>
      <line x1="256" y1="96" x2="256" y2="108" className="d-line" /><line x1="240" y1="108" x2="272" y2="108" className="d-line" />
      <T x="256" y="124" anchor="middle" cls="d-dim-text" size={8}>monitor in the room</T>
      <path d="M98 84 C150 84 170 70 212 70" className="d-line" fill="none" />
      <T x="156" y="62" anchor="middle" cls="d-dim-text" size={8}>face tracking · voice</T>
      <path d="M60 64 C60 28 120 20 160 20" className="d-line d-dash" fill="none" />
      <circle cx="176" cy="20" r="9" className="d-grn-fill" /><circle cx="204" cy="20" r="9" className="d-red-fill" />
      <T x="190" y="42" anchor="middle" cls="d-dim-text" size={8}>two lights, same laptop</T>
      <circle cx="256" cy="150" r="7" className="d-line" fill="none" /><path d="M244 172 q12-16 24 0" className="d-line" fill="none" />
      <T x="296" y="158" anchor="end" cls="d-dim-text" size={8}>the visitor</T>
    </>
  );
}

function Curtain() {
  return (
    <>
      <circle cx="40" cy="62" r="12" className="d-line" fill="none" /><rect x="35" y="76" width="10" height="16" rx="3" className="d-line" fill="none" />
      <T x="40" y="112" anchor="middle" cls="d-dim-text" size={8}>microphone</T>
      <Arrow x1="62" y1="72" x2="112" y2="72" />
      <T x="88" y="64" anchor="middle" size={8}>“yes”</T>
      <g className="d-red d-line" strokeWidth="2"><line x1="114" y1="62" x2="130" y2="82" /><line x1="130" y1="62" x2="114" y2="82" /></g>
      <T x="122" y="100" anchor="middle" cls="d-red-text" size={8}>single word missed</T>
      <path d="M142 72 C170 72 176 120 200 120" className="d-line d-dash" fill="none" />
      <rect x="204" y="100" width="100" height="40" rx="5" className="d-line d-card d-acc-card" />
      <T x="254" y="116" anchor="middle" size={8.5}>me, in the room,</T><T x="254" y="128" anchor="middle" size={8.5}>typing what I heard</T>
      <Arrow x1="254" y1="98" x2="254" y2="62" />
      <rect x="204" y="26" width="100" height="34" rx="5" className="d-line d-card" />
      <T x="254" y="47" anchor="middle" size={8.5}>the show goes on</T>
      <T x="160" y="172" anchor="middle" cls="d-dim-text" size={8}>the failure mode was a person</T>
    </>
  );
}

const ALL = [Dossier, Points, Pushpin, Escalate, Ticker, Script, Verdict, Room, Curtain];

export default function W12Diagram({ index, label }) {
  const D = ALL[index];
  if (!D) return null;
  return (
    <svg className="w12-diagram" viewBox="0 0 320 180" role="img" aria-label={label} focusable="false">
      <D />
    </svg>
  );
}
