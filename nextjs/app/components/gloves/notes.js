// The right hand's notes: which note each hand height plays, and the note column drawn on the right edge of the
// camera picture. No React here, so it can be checked on its own.

import * as mapping from "./mapping.js";

const NAMES = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];
export const noteName = (m) => (m == null ? "–" : `${NAMES[m % 12]}${Math.floor(m / 12) - 1}`);
const clamp01 = (v) => Math.max(0, Math.min(1, v));

// The notes the right hand can reach, low to high.
export const NOTES = [];
for (let o = 0; o < mapping.scale.octaves; o += 1) for (const s of mapping.scale.steps) NOTES.push(mapping.scale.root + 12 * o + s);
NOTES.push(mapping.scale.root + 12 * mapping.scale.octaves);

// Hand height is read from the base of the middle finger (landmark 9). Between these two heights in the picture
// (fractions from the top) the notes are spread evenly; below LOW you get the lowest note, above HIGH the highest.
export const LOW = 0.85;
export const HIGH = 0.15;
export const heightOf = (y) => clamp01((LOW - y) / (LOW - HIGH));
export const noteAt = (height) => NOTES[Math.min(NOTES.length - 1, Math.floor(height * NOTES.length))];
// The band of the picture (top and bottom y, 0–1) where each note plays. The end notes run to the frame's edges.
export const BANDS = NOTES.map((m, i) => ({
  m,
  top: i === NOTES.length - 1 ? 0 : LOW - ((i + 1) / NOTES.length) * (LOW - HIGH),
  bottom: i === 0 ? 1 : LOW - (i / NOTES.length) * (LOW - HIGH),
  mid: LOW - ((i + 0.5) / NOTES.length) * (LOW - HIGH),
}));

// The note column on the right edge of the picture: every note the right hand can play, drawn at the exact height
// that plays it, so you can see where to put your hand. The note you're on lights up, and a line runs from your hand
// to it.
export function noteColumn(ctx, note, hand, color = "#ff6b57") {
  const { width: W, height: H } = ctx.canvas;
  const colW = Math.round(W * 0.13);
  const x0 = W - colW;
  ctx.save();
  ctx.fillStyle = "rgba(8,8,10,.62)";
  ctx.fillRect(x0, 0, colW, H);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  BANDS.forEach(({ m, top, bottom, mid }, i) => {
    const hot = m === note;
    const root = m % 12 === mapping.scale.root % 12;
    if (hot) { ctx.fillStyle = "rgba(255,107,87,.9)"; ctx.fillRect(x0, top * H, colW, (bottom - top) * H); }
    else if (i % 2) { ctx.fillStyle = "rgba(255,255,255,.06)"; ctx.fillRect(x0, top * H, colW, (bottom - top) * H); }
    if (i > 0) { ctx.fillStyle = "rgba(255,255,255,.22)"; ctx.fillRect(x0, bottom * H - 1, colW, 2); }
    ctx.font = `${hot || root ? 800 : 600} ${Math.round(H * (root ? 0.052 : 0.044))}px Inter, system-ui, sans-serif`;
    ctx.fillStyle = hot ? "#1f0703" : root ? "#ffffff" : "rgba(236,236,230,.78)";
    ctx.fillText(noteName(m), x0 + colW / 2, mid * H);
  });
  ctx.font = `700 ${Math.round(H * 0.026)}px Inter, system-ui, sans-serif`;
  ctx.fillStyle = "rgba(236,236,230,.6)";
  ctx.fillText("HIGH ↑", x0 + colW / 2, H * 0.035);
  ctx.fillText("LOW ↓", x0 + colW / 2, H * 0.965);
  if (hand) {
    const y = (LOW - heightOf(hand.y) * (LOW - HIGH)) * H;
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 8]);
    ctx.beginPath(); ctx.moveTo(hand.x * W, hand.y * H); ctx.lineTo(x0, y); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(hand.x * W, hand.y * H, 9, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x0, y - 12); ctx.lineTo(x0 + 16, y); ctx.lineTo(x0, y + 12); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

