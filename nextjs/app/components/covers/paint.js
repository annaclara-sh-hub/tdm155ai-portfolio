"use client";

// Album artwork for the twelve CDs, drawn on a 2D canvas. The same painter feeds the 3D jewel cases (as textures)
// and the full-screen cover in the opening transition, so both always match. Seeded randomness keeps every cover
// identical between draws. Where a week has real images, the cover is built from them; it is still artwork, not
// documentation, and archive/cds.mjs can replace any cover with a file.

import { cdNumber } from "../../../archive/cds.mjs";

const cache = new Map();

export function loadImage(src) {
  if (!cache.has(src)) {
    cache.set(src, new Promise((resolve) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    }));
  }
  return cache.get(src);
}

function rng(seed) {
  let a = seed * 2654435761 >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function fam(name) {
  if (typeof document === "undefined") return "serif";
  const value = getComputedStyle(document.documentElement).getPropertyValue(`--f-${name}`).trim();
  return value || "serif";
}

export async function fontsReady() {
  if (typeof document === "undefined" || !document.fonts) return;
  const names = ["serif", "instrument", "mono", "hand", "disco", "pixel", "anton", "grotesk", "typewriter"];
  await Promise.all(names.map((n) => document.fonts.load(`700 40px ${fam(n)}`).catch(() => null)));
  await document.fonts.ready;
}

// images each cover is built from
const sources = {
  1: ["/media/week-1/ioelb/IMG_0219.jpg", "/media/week-1/dsr/IMG_9864.jpg", "/media/week-1/ioelb/IMG_0226.jpg"],
  2: ["/media/week-2/collective-effervescence/01-fal_ai_flux_schnell.jpg", "/media/week-2/collective-effervescence/02-fal_ai_nano_banana_2.jpg", "/media/week-2/collective-effervescence/03-openai_gpt_image_2.jpg", "/media/week-2/collective-effervescence/04-fal_ai_nano_banana_pro.jpg", "/media/week-2/collective-effervescence/05-fal_ai_flux_dev.jpg", "/media/week-2/collective-effervescence/06-openai_gpt_image_2.5_sunburst_text_to_image.jpg", "/media/week-2/collective-effervescence/07-fal_ai_flux_2_pro.jpg", "/media/week-2/collective-effervescence/08-openai_gpt_image_2.5_flare_text_to_image.jpg", "/media/week-2/collective-effervescence/09-fal_ai_nano_banana.jpg", "/media/week-2/collective-effervescence/10-fal_ai_flux_pro_v1.1.jpg", "/media/week-2/collective-effervescence/11-bytedance_seedream_v5_pro_text_to_image.jpg", "/media/week-2/collective-effervescence/12-fal_ai_flux_pro_v1.1_ultra.jpg", "/media/week-2/collective-effervescence/13-google_nano_banana_2_lite.jpg", "/media/week-2/collective-effervescence/14-fal_ai_flux_2_klein_9b.jpg", "/media/week-2/collective-effervescence/15-fal_ai_z_image_turbo.jpg", "/media/week-2/collective-effervescence/16-fal_ai_flux_lora.jpg", "/media/week-2/collective-effervescence/17-fal_ai_bytedance_seedream_v4.5_text_to_image.jpg", "/media/week-2/collective-effervescence/18-fal_ai_bytedance_seedream_v4_text_to_image.jpg", "/media/week-2/collective-effervescence/19-fal_ai_flux_2.jpg", "/media/week-2/collective-effervescence/20-xai_grok_imagine_image.jpg"],
  4: ["lets-groove-1", "treasure-2", "say-so-2", "leave-the-door-open-1", "dont-start-now-1", "dancing-on-the-ceiling-1"].map((s) => `/media/week-4/${s}.jpg`),
};

export function coverSources(n) {
  return sources[n] || [];
}

function grain(c, size, amount = 0.08, r = Math.random) {
  const img = c.getImageData(0, 0, size, size);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const v = (r() - 0.5) * 255 * amount;
    d[i] += v; d[i + 1] += v; d[i + 2] += v;
  }
  c.putImageData(img, 0, 0);
}

function cover(c, img, x, y, w, h) {
  if (!img) return;
  const s = Math.max(w / img.width, h / img.height);
  const sw = w / s, sh = h / s;
  c.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h);
}

function text(c, str, x, y, { font, size, color, align = "left", base = "alphabetic", track = 0, weight = 700, style = "normal" }) {
  c.font = `${style} ${weight} ${size}px ${fam(font)}`;
  c.fillStyle = color;
  c.textAlign = align;
  c.textBaseline = base;
  if ("letterSpacing" in c) c.letterSpacing = `${track}px`;
  c.fillText(str, x, y);
  if ("letterSpacing" in c) c.letterSpacing = "0px";
}

// MediaPipe-style hand: 21 landmarks
function handPoints(cx, cy, scale, rot, spread, r) {
  const pts = [[0, 0]];
  const fingers = [[-0.55, 0.62], [-0.22, 1], [0, 1.08], [0.2, 1], [0.4, 0.82]];
  fingers.forEach(([dx, len], f) => {
    const base = f === 0 ? [-0.3, -0.25] : [dx * 0.9, -0.9];
    const ang = -Math.PI / 2 + dx * spread + (r() - 0.5) * 0.1;
    let [x, y] = base;
    for (let j = 0; j < 4; j++) {
      pts.push([x, y]);
      x += Math.cos(ang) * len * 0.33;
      y += Math.sin(ang) * len * 0.33;
    }
  });
  return pts.map(([x, y]) => {
    const rx = x * Math.cos(rot) - y * Math.sin(rot);
    const ry = x * Math.sin(rot) + y * Math.cos(rot);
    return [cx + rx * scale, cy + ry * scale];
  });
}
const HAND_LINKS = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12], [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17]];

const painters = {
  async 1(c, S, r, imgs) {
    const g = c.createLinearGradient(0, 0, S, S);
    g.addColorStop(0, "#FFD866"); g.addColorStop(0.55, "#F6A23A"); g.addColorStop(1, "#FF8FB1");
    c.fillStyle = g; c.fillRect(0, 0, S, S);
    // layered variations of one archival scan, each "read" differently
    const tints = ["#2F5BFF", "#FF8FB1", "#1B2A6B"];
    imgs.forEach((img, i) => {
      if (!img) return;
      c.save();
      c.translate(S * (0.3 + i * 0.2), S * (0.42 + i * 0.05));
      c.rotate((i - 1) * 0.12);
      const w = S * 0.46, h = w * 1.3;
      c.fillStyle = "#FFFDF6"; c.fillRect(-w / 2 - 10, -h / 2 - 10, w + 20, h + 20);
      c.filter = "grayscale(1) contrast(1.3)";
      cover(c, img, -w / 2, -h / 2, w, h);
      c.filter = "none";
      c.globalCompositeOperation = "multiply";
      c.fillStyle = tints[i]; c.globalAlpha = 0.55; c.fillRect(-w / 2, -h / 2, w, h);
      c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
      // OCR boxes: the machine reading the page
      c.strokeStyle = i === 1 ? "#1B2A6B" : "#FFFDF6"; c.lineWidth = 3;
      for (let k = 0; k < 6; k++) {
        const bx = -w / 2 + 20 + r() * (w - 140), by = -h / 2 + 30 + k * (h / 7), bw = 60 + r() * 120;
        c.strokeRect(bx, by, bw, 26);
        if (r() < 0.4) text(c, "[word?]", bx + 2, by - 6, { font: "mono", size: 15, color: c.strokeStyle, weight: 500 });
      }
      c.restore();
    });
    // halftone dots
    c.fillStyle = "rgba(47,91,255,0.85)";
    for (let y = 0; y < S * 0.28; y += 18) for (let x = 0; x < S; x += 18) {
      const rad = Math.max(0, 7 * (1 - y / (S * 0.28)) * (0.6 + 0.4 * Math.sin(x / 50)));
      c.beginPath(); c.arc(x + (y / 18 % 2) * 9, S - y, rad, 0, 7); c.fill();
    }
    // scan line
    c.fillStyle = "rgba(255,255,255,0.75)"; c.fillRect(0, S * 0.63, S, 4);
    c.fillStyle = "rgba(47,91,255,0.25)"; c.fillRect(0, S * 0.63 - 40, S, 40);
    text(c, "The Image", S * 0.06, S * 0.16, { font: "serif", size: S * 0.12, color: "#1B2A6B", style: "italic", weight: 800 });
    text(c, "Machine", S * 0.06, S * 0.27, { font: "serif", size: S * 0.12, color: "#1B2A6B", style: "italic", weight: 800 });
    text(c, "CD 01 · SEP 9 · ARCHIVES, TRANSCRIBED", S * 0.94, S * 0.955, { font: "mono", size: S * 0.022, color: "#1B2A6B", align: "right", weight: 600, track: 2 });
  },

  async 2(c, S, r, imgs) {
    c.fillStyle = "#FFF1E0"; c.fillRect(0, 0, S, S);
    const cols = 5, rows = 4, pad = S * 0.035, cw = (S - pad * 2) / cols, ch = (S * 0.72 - pad) / rows;
    imgs.slice(0, 20).forEach((img, i) => {
      const x = pad + (i % cols) * cw, y = pad + Math.floor(i / cols) * ch;
      if (img) cover(c, img, x + 3, y + 3, cw - 6, ch - 6);
      else { c.fillStyle = i % 2 ? "#1FB5AC" : "#E66C48"; c.fillRect(x + 3, y + 3, cw - 6, ch - 6); }
    });
    // terminal window
    const tx = S * 0.12, ty = S * 0.42, tw = S * 0.8, th = S * 0.36;
    c.fillStyle = "rgba(20,33,61,0.35)"; c.fillRect(tx + 14, ty + 14, tw, th);
    c.fillStyle = "#14213D"; c.fillRect(tx, ty, tw, th);
    c.fillStyle = "#2948D6"; c.fillRect(tx, ty, tw, S * 0.045);
    ["#E66C48", "#FFD25A", "#1FB5AC"].forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.arc(tx + 24 + i * 26, ty + S * 0.0225, 8, 0, 7); c.fill(); });
    const lines = ["$ prompt \"collective effervescence\"", "  → 20 models · 1 image each", "  ✓ 20 / 20 returned", "$ open thayer-3-faces.html", "  33 names · 4 modes · █"];
    lines.forEach((l, i) => text(c, l, tx + 26, ty + S * 0.1 + i * S * 0.048, { font: "mono", size: S * 0.03, color: i % 3 === 0 ? "#FFD25A" : "#BFF5EF", weight: 500 }));
    text(c, "PROMPT", S * 0.05, S * 0.9, { font: "grotesk", size: S * 0.1, color: "#E66C48", weight: 800, track: -2 });
    text(c, "ME AGAIN", S * 0.05, S * 0.98, { font: "grotesk", size: S * 0.1, color: "#2948D6", weight: 800, track: -2 });
    text(c, "CD 02 · SEP 16", S * 0.95, S * 0.975, { font: "pixel", size: S * 0.02, color: "#14213D", align: "right" });
  },

  async 3(c, S, r) {
    c.fillStyle = "#24170F"; c.fillRect(0, 0, S, S);
    // light leak
    const leak = c.createRadialGradient(S * 0.95, S * 0.1, 10, S * 0.9, S * 0.15, S * 0.8);
    leak.addColorStop(0, "rgba(255,170,80,0.95)"); leak.addColorStop(0.35, "rgba(214,90,50,0.45)"); leak.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = leak; c.fillRect(0, 0, S, S);
    // film strip with three light studies
    const sy = S * 0.3, sh = S * 0.34;
    c.fillStyle = "#0E0907"; c.fillRect(0, sy, S, sh);
    for (let x = 10; x < S; x += 44) { c.fillStyle = "#F1E4CC"; c.fillRect(x, sy + 12, 22, 16); c.fillRect(x, sy + sh - 28, 22, 16); }
    const fw = (S - 80) / 3;
    for (let i = 0; i < 3; i++) {
      const fx = 20 + i * (fw + 20), fy = sy + 44, fh = sh - 88;
      const lg = c.createRadialGradient(fx + fw * (0.3 + i * 0.2), fy + fh * 0.4, 4, fx + fw / 2, fy + fh / 2, fw * 0.8);
      lg.addColorStop(0, ["#FFE2A8", "#FFB866", "#F7D9B5"][i]); lg.addColorStop(0.4, ["#C4673A", "#8A3B22", "#B5463A"][i]); lg.addColorStop(1, "#140C08");
      c.fillStyle = lg; c.fillRect(fx, fy, fw, fh);
      text(c, ["KEY", "PRACTICAL", "BOUNCE"][i], fx + 10, fy + fh - 12, { font: "mono", size: S * 0.018, color: "#F1E4CC", weight: 500, track: 3 });
    }
    text(c, `${["f/2.8", "1/50", "ISO 800"].join(" · ")} — no AI`, S * 0.07, S * 0.75, { font: "hand", size: S * 0.045, color: "#E8A64A", weight: 600 });
    c.save(); c.translate(S * 0.62, S * 0.73); c.rotate(-0.06);
    c.fillStyle = "rgba(241,228,204,0.85)"; c.fillRect(0, 0, S * 0.3, S * 0.06);
    text(c, "shot A ↔ shot B", 14, S * 0.043, { font: "hand", size: S * 0.034, color: "#2A1D16", weight: 700 });
    c.restore();
    text(c, "No AI,", S * 0.07, S * 0.16, { font: "instrument", size: S * 0.11, color: "#F3E6CF", weight: 400, style: "italic" });
    text(c, "Just Light", S * 0.07, S * 0.26, { font: "instrument", size: S * 0.11, color: "#F3E6CF", weight: 400 });
    text(c, "CD 03 · SEPT 23 · TOOLS OF THE AV TRADE", S * 0.07, S * 0.93, { font: "typewriter", size: S * 0.024, color: "#E8A64A", weight: 400, track: 2 });
    grain(c, S, 0.12, r);
  },

  async 4(c, S, r, imgs) {
    const bg = c.createRadialGradient(S / 2, S * 0.35, 20, S / 2, S / 2, S * 0.8);
    bg.addColorStop(0, "#5A1E7A"); bg.addColorStop(1, "#14061C");
    c.fillStyle = bg; c.fillRect(0, 0, S, S);
    // stage beams
    c.globalCompositeOperation = "lighter";
    [["#FF4FA3", -0.5], ["#FF9A1F", -0.15], ["#C77DFF", 0.2], ["#FF4FA3", 0.55]].forEach(([col, a]) => {
      c.save(); c.translate(S / 2, -20); c.rotate(a);
      const bgr = c.createLinearGradient(0, 0, 0, S * 1.2);
      bgr.addColorStop(0, col); bgr.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = bgr; c.globalAlpha = 0.35;
      c.beginPath(); c.moveTo(-10, 0); c.lineTo(-S * 0.18, S * 1.2); c.lineTo(S * 0.18, S * 1.2); c.lineTo(10, 0); c.fill();
      c.restore();
    });
    c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
    // collage of board stills in circles
    imgs.forEach((img, i) => {
      if (!img) return;
      const a = (i / imgs.length) * Math.PI * 2 + 0.3, rad = S * 0.32;
      const x = S / 2 + Math.cos(a) * rad, y = S * 0.42 + Math.sin(a) * rad * 0.75, R = S * 0.085;
      c.save(); c.beginPath(); c.arc(x, y, R, 0, 7); c.clip(); cover(c, img, x - R, y - R, R * 2, R * 2); c.restore();
      c.strokeStyle = "#FFE9F3"; c.lineWidth = 4; c.beginPath(); c.arc(x, y, R, 0, 7); c.stroke();
    });
    // disco ball
    const bx = S / 2, by = S * 0.42, br = S * 0.17;
    c.save(); c.beginPath(); c.arc(bx, by, br, 0, 7); c.clip();
    const fs = br / 7;
    for (let y = by - br; y < by + br; y += fs) for (let x = bx - br; x < bx + br; x += fs) {
      const l = 40 + r() * 60;
      c.fillStyle = `hsl(${280 + r() * 60}, ${10 + r() * 30}%, ${l}%)`;
      c.fillRect(x + 1, y + 1, fs - 2, fs - 2);
    }
    const shade = c.createRadialGradient(bx - br * 0.4, by - br * 0.4, 5, bx, by, br);
    shade.addColorStop(0, "rgba(255,255,255,0.5)"); shade.addColorStop(1, "rgba(20,6,28,0.65)");
    c.fillStyle = shade; c.fillRect(bx - br, by - br, br * 2, br * 2);
    c.restore();
    c.strokeStyle = "#ddd"; c.lineWidth = 3; c.beginPath(); c.moveTo(bx, 0); c.lineTo(bx, by - br); c.stroke();
    // glitter
    for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(255,${200 + r() * 55},${220 + r() * 35},${r()})`; const s = r() * 4; c.fillRect(r() * S, r() * S, s, s); }
    text(c, "BOOGIE", S / 2, S * 0.83, { font: "disco", size: S * 0.15, color: "#FF4FA3", align: "center", weight: 400 });
    text(c, "WONDERLAND", S / 2, S * 0.93, { font: "disco", size: S * 0.085, color: "#FFE9F3", align: "center", weight: 400 });
    text(c, "CD 04 · SEP 30", S * 0.04, S * 0.05, { font: "mono", size: S * 0.022, color: "#FFE9F3", base: "top", weight: 600, track: 3 });
  },

  async 5(c, S, r) {
    c.fillStyle = "#22B04B"; c.fillRect(0, 0, S, S);
    // soft unevenness of a real green screen
    for (let i = 0; i < 8; i++) {
      const g = c.createRadialGradient(r() * S, r() * S, 0, r() * S, r() * S, S * 0.5);
      g.addColorStop(0, "rgba(255,255,255,0.12)"); g.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = g; c.fillRect(0, 0, S, S);
    }
    // floor tape
    c.strokeStyle = "#F5E663"; c.lineWidth = 12;
    [[0.7, 0.8], [0.3, 0.86]].forEach(([x, y]) => { c.beginPath(); c.moveTo(S * x - 30, S * y - 30); c.lineTo(S * x + 30, S * y + 30); c.moveTo(S * x + 30, S * y - 30); c.lineTo(S * x - 30, S * y + 30); c.stroke(); });
    // viewfinder
    c.strokeStyle = "#FAF7EE"; c.lineWidth = 6;
    const m = S * 0.08, L = S * 0.08;
    [[m, m, 1, 1], [S - m, m, -1, 1], [m, S - m, 1, -1], [S - m, S - m, -1, -1]].forEach(([x, y, dx, dy]) => { c.beginPath(); c.moveTo(x, y + L * dy); c.lineTo(x, y); c.lineTo(x + L * dx, y); c.stroke(); });
    c.fillStyle = "#E8283C"; c.beginPath(); c.arc(S * 0.15, S * 0.15, 13, 0, 7); c.fill();
    text(c, "REC", S * 0.18, S * 0.162, { font: "mono", size: S * 0.03, color: "#FAF7EE", weight: 700 });
    text(c, "00:00:24:07", S * 0.85, S * 0.162, { font: "mono", size: S * 0.03, color: "#FAF7EE", align: "right", weight: 500 });
    // taped production note
    c.save(); c.translate(S * 0.18, S * 0.3); c.rotate(-0.05);
    c.fillStyle = "#C9B6E4"; c.fillRect(0, 0, S * 0.64, S * 0.4);
    c.fillStyle = "rgba(250,247,238,0.7)"; c.fillRect(S * 0.26, -16, S * 0.12, 34);
    text(c, "Behind the", S * 0.04, S * 0.13, { font: "typewriter", size: S * 0.07, color: "#1E2B26", weight: 400 });
    text(c, "Green Screen", S * 0.04, S * 0.22, { font: "typewriter", size: S * 0.07, color: "#1E2B26", weight: 400 });
    text(c, "what keys out? what doesn't?", S * 0.04, S * 0.32, { font: "hand", size: S * 0.042, color: "#3B2E63", weight: 600 });
    c.restore();
    text(c, "CD 05 · OCT 7 · RESEARCH", S * 0.5, S * 0.93, { font: "mono", size: S * 0.024, color: "#FAF7EE", align: "center", weight: 600, track: 4 });
  },

  async 6(c, S, r) {
    c.fillStyle = "#1D2350"; c.fillRect(0, 0, S, S);
    c.strokeStyle = "rgba(179,160,215,0.22)"; c.lineWidth = 1;
    for (let i = 0; i <= S; i += S / 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, S); c.moveTo(0, i); c.lineTo(S, i); c.stroke(); }
    c.strokeStyle = "rgba(179,160,215,0.45)";
    for (let i = 0; i <= S; i += S / 8) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, S); c.moveTo(0, i); c.lineTo(S, i); c.stroke(); }
    const boxes = [["01", "youtube-to-mp3"], ["02", "beat-lyric-map"], ["03", "lipsync-sync"]];
    boxes.forEach(([num, name], i) => {
      const x = S * 0.08 + i * S * 0.3, y = S * 0.42, w = S * 0.24, h = S * 0.22;
      c.strokeStyle = "#EEF0FF"; c.lineWidth = 3; c.strokeRect(x, y, w, h);
      c.beginPath(); c.strokeStyle = "#E9FF4A"; c.lineWidth = 3;
      for (let k = 0; k <= w - 20; k += 3) { const a = Math.sin(k / (6 + i * 3)) * Math.sin(k / 31) * h * 0.25; k ? c.lineTo(x + 10 + k, y + h * 0.55 + a) : c.moveTo(x + 10, y + h * 0.55); }
      c.stroke();
      text(c, num, x + 10, y + 34, { font: "mono", size: S * 0.03, color: "#FF9ECF", weight: 700 });
      text(c, name, x + 10, y + h - 12, { font: "mono", size: S * 0.019, color: "#EEF0FF", weight: 500 });
      if (i < 2) { c.strokeStyle = "#E9FF4A"; c.beginPath(); c.moveTo(x + w + 6, y + h / 2); c.lineTo(x + S * 0.3 - 6, y + h / 2); c.lineTo(x + S * 0.3 - 20, y + h / 2 - 10); c.moveTo(x + S * 0.3 - 6, y + h / 2); c.lineTo(x + S * 0.3 - 20, y + h / 2 + 10); c.stroke(); }
    });
    text(c, "THE SKILL", S * 0.08, S * 0.2, { font: "grotesk", size: S * 0.11, color: "#EEF0FF", weight: 800, track: -1 });
    text(c, "FACTORY", S * 0.08, S * 0.31, { font: "grotesk", size: S * 0.11, color: "#E9FF4A", weight: 800, track: -1 });
    text(c, "INSTRUCTION No. 6 · SKILL.md × 3 + 1 FILTER", S * 0.08, S * 0.76, { font: "mono", size: S * 0.022, color: "#B3A0D7", weight: 600, track: 2 });
    c.save(); c.translate(S * 0.84, S * 0.88); c.rotate(-0.25);
    c.strokeStyle = "#FF9ECF"; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, S * 0.08, 0, 7); c.stroke();
    text(c, "OCT 14", 0, 10, { font: "mono", size: S * 0.03, color: "#FF9ECF", align: "center", weight: 700 });
    c.restore();
  },

  async 7(c, S, r) {
    c.fillStyle = "#120C0B"; c.fillRect(0, 0, S, S);
    const tracks = 6, top = S * 0.44, th = S * 0.055;
    const colors = ["#FF5A2A", "#D7263D", "#C7C9CF", "#F6EADB", "#FF5A2A", "#8A1C1C"];
    for (let t = 0; t < tracks; t++) {
      let x = S * 0.04;
      while (x < S * 0.96) {
        const w = S * (0.04 + r() * 0.16);
        c.fillStyle = colors[(t + Math.floor(x)) % colors.length]; c.globalAlpha = 0.85 - t * 0.08;
        c.fillRect(x, top + t * (th + 8), Math.min(w, S * 0.96 - x) - 4, th);
        x += w;
      }
    }
    c.globalAlpha = 1;
    for (let b = 0; b < 17; b++) { c.fillStyle = "rgba(246,234,219,0.4)"; c.fillRect(S * 0.04 + b * S * 0.0575, top - 20, 2, b % 4 === 0 ? 14 : 7); }
    c.fillStyle = "#FFF"; c.fillRect(S * 0.62, top - 34, 3, tracks * (th + 8) + 40);
    c.beginPath(); c.moveTo(S * 0.62 - 12, top - 34); c.lineTo(S * 0.62 + 15, top - 34); c.lineTo(S * 0.6215, top - 16); c.fill();
    c.save(); c.beginPath(); c.rect(0, 0, S, S * 0.2); c.clip();
    text(c, "CUT TO", S * 0.05, S * 0.27, { font: "anton", size: S * 0.2, color: "#F6EADB", weight: 400 });
    c.restore();
    c.save(); c.beginPath(); c.rect(0, S * 0.2, S, S); c.clip();
    text(c, "CUT TO", S * 0.08, S * 0.27, { font: "anton", size: S * 0.2, color: "#F6EADB", weight: 400 });
    c.restore();
    text(c, "THE BEAT", S * 0.05, S * 0.92, { font: "anton", size: S * 0.17, color: "#FF5A2A", weight: 400 });
    text(c, "✂", S * 0.86, S * 0.215, { font: "mono", size: S * 0.07, color: "#D7263D" });
    text(c, "CD 07 · OCT 21 · 131.8 BPM", S * 0.95, S * 0.4, { font: "mono", size: S * 0.022, color: "#C7C9CF", align: "right", weight: 600, track: 3 });
  },

  async 8(c, S, r) {
    const bg = c.createLinearGradient(0, 0, 0, S);
    bg.addColorStop(0, "#1A2550"); bg.addColorStop(1, "#0A0F24");
    c.fillStyle = bg; c.fillRect(0, 0, S, S);
    // cassette
    const x = S * 0.12, y = S * 0.28, w = S * 0.76, h = S * 0.48;
    c.fillStyle = "#F4E9DA"; c.beginPath(); c.roundRect(x, y, w, h, 18); c.fill();
    c.fillStyle = "#8C2F3F"; c.fillRect(x + w * 0.06, y + h * 0.08, w * 0.88, h * 0.42);
    text(c, "Off the Record", x + w * 0.1, y + h * 0.3, { font: "hand", size: S * 0.075, color: "#F4E9DA", weight: 700 });
    text(c, "side A · oct 28", x + w * 0.1, y + h * 0.43, { font: "mono", size: S * 0.022, color: "#E8A0B4", weight: 500, track: 2 });
    c.fillStyle = "#2B2B33"; c.beginPath(); c.roundRect(x + w * 0.22, y + h * 0.56, w * 0.56, h * 0.26, 30); c.fill();
    [0.34, 0.66].forEach((f) => {
      c.fillStyle = "#F4E9DA"; c.beginPath(); c.arc(x + w * f, y + h * 0.69, h * 0.08, 0, 7); c.fill();
      c.fillStyle = "#2B2B33";
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; c.fillRect(x + w * f + Math.cos(a) * h * 0.05 - 3, y + h * 0.69 + Math.sin(a) * h * 0.05 - 3, 6, 6); }
    });
    // waveform
    c.strokeStyle = "#E8A0B4"; c.lineWidth = 3; c.beginPath();
    for (let i = 0; i < S; i += 4) { const a = Math.sin(i / 9) * Math.sin(i / 70) * 30 * (0.5 + r() * 0.5); i ? c.lineTo(i, S * 0.87 + a) : c.moveTo(i, S * 0.87); }
    c.stroke();
    text(c, "OFF THE RECORD", S / 2, S * 0.15, { font: "serif", size: S * 0.075, color: "#F4E9DA", align: "center", weight: 600, track: 6 });
    text(c, "CD 08 · FINISHING THE MUSIC VIDEO", S / 2, S * 0.21, { font: "mono", size: S * 0.021, color: "#8E9DBD", align: "center", weight: 500, track: 4 });
    grain(c, S, 0.05, r);
  },

  async 9(c, S, r) {
    c.fillStyle = "#0B0607"; c.fillRect(0, 0, S, S);
    c.globalCompositeOperation = "lighter";
    [[0.2, "#CB4648"], [0.5, "#F5C542"], [0.8, "#FF2E63"]].forEach(([fx, col]) => {
      const g = c.createLinearGradient(0, 0, 0, S);
      g.addColorStop(0, col); g.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = g; c.globalAlpha = 0.4;
      c.beginPath(); c.moveTo(S * fx - 12, 0); c.lineTo(S * fx - S * 0.2, S); c.lineTo(S * fx + S * 0.2, S); c.lineTo(S * fx + 12, 0); c.fill();
    });
    c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
    // flash burst
    const fl = c.createRadialGradient(S * 0.78, S * 0.22, 0, S * 0.78, S * 0.22, S * 0.25);
    fl.addColorStop(0, "rgba(255,255,255,0.95)"); fl.addColorStop(0.15, "rgba(255,246,238,0.5)"); fl.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = fl; c.fillRect(0, 0, S, S);
    // ON AIR sign
    c.fillStyle = "#3A0A0F"; c.beginPath(); c.roundRect(S * 0.06, S * 0.06, S * 0.3, S * 0.1, 14); c.fill();
    c.shadowColor = "#FF2E63"; c.shadowBlur = 30;
    text(c, "ON AIR", S * 0.21, S * 0.135, { font: "anton", size: S * 0.06, color: "#FF5C7A", align: "center", weight: 400, track: 4 });
    c.shadowBlur = 0;
    // four camera frames: the cast, no portraits
    ["I", "S", "J", "A"].forEach((l, i) => {
      const x = S * 0.08 + i * S * 0.215, y = S * 0.56, w = S * 0.19, h = S * 0.15;
      c.strokeStyle = l === "A" ? "#F5C542" : "#FFF6EE"; c.lineWidth = 3; c.strokeRect(x, y, w, h);
      text(c, l, x + w / 2, y + h * 0.7, { font: "serif", size: S * 0.07, color: c.strokeStyle, align: "center", style: "italic", weight: 700 });
      text(c, `CAM ${i + 1}`, x + 6, y + 18, { font: "mono", size: S * 0.016, color: "#FF2E63", weight: 600 });
    });
    text(c, "EVERYBODY'S", S / 2, S * 0.36, { font: "anton", size: S * 0.12, color: "#FFF6EE", align: "center", weight: 400 });
    text(c, "WATCHING", S / 2, S * 0.49, { font: "anton", size: S * 0.14, color: "#F5C542", align: "center", weight: 400 });
    text(c, "The Boogie Villa", S / 2, S * 0.83, { font: "serif", size: S * 0.06, color: "#FF2E63", align: "center", style: "italic", weight: 800 });
    text(c, "CD 09 · NOV 4 · A THEATER OF AGENTS", S / 2, S * 0.92, { font: "mono", size: S * 0.021, color: "#FFF6EE", align: "center", weight: 500, track: 4 });
  },

  async 10(c, S, r) {
    c.fillStyle = "#05070A"; c.fillRect(0, 0, S, S);
    // light trails
    for (let t = 0; t < 14; t++) {
      c.strokeStyle = t % 2 ? "rgba(92,242,214,0.35)" : "rgba(167,123,255,0.35)"; c.lineWidth = 2;
      c.beginPath();
      for (let x = 0; x <= S; x += 8) { const y = S * 0.5 + Math.sin(x / (40 + t * 6) + t) * (60 + t * 12) * Math.sin(x / S * Math.PI); x ? c.lineTo(x, y) : c.moveTo(x, y); }
      c.stroke();
    }
    const hand = (cx, cy, rot, spread, col) => {
      const p = handPoints(cx, cy, S * 0.2, rot, spread, r);
      c.strokeStyle = col; c.lineWidth = 3; c.shadowColor = col; c.shadowBlur = 18;
      HAND_LINKS.forEach(([a, b]) => { c.beginPath(); c.moveTo(...p[a]); c.lineTo(...p[b]); c.stroke(); });
      c.fillStyle = "#E6FFF9"; p.forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); });
      c.shadowBlur = 0;
    };
    hand(S * 0.3, S * 0.62, -0.25, 1.4, "#A77BFF");
    hand(S * 0.7, S * 0.6, 0.3, 0.9, "#5CF2D6");
    text(c, "L · VOICE", S * 0.3, S * 0.78, { font: "mono", size: S * 0.02, color: "#A77BFF", align: "center", weight: 600, track: 4 });
    text(c, "R · SYNTH", S * 0.7, S * 0.78, { font: "mono", size: S * 0.02, color: "#5CF2D6", align: "center", weight: 600, track: 4 });
    text(c, "TOUCH THE SOUND", S / 2, S * 0.16, { font: "grotesk", size: S * 0.075, color: "#E6FFF9", align: "center", weight: 300, track: 14 });
    text(c, "CD 10 · NOV 11 · MUSICAL GLOVES, UNFINISHED", S / 2, S * 0.92, { font: "mono", size: S * 0.02, color: "#8AC8BC", align: "center", weight: 500, track: 3 });
  },

  async 11(c, S, r) {
    c.fillStyle = "#1D2DB8"; c.fillRect(0, 0, S, S);
    const px = S / 32;
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) if ((x + y) % 2 === 0) { c.fillStyle = "rgba(255,255,255,0.03)"; c.fillRect(x * px, y * px, px, px); }
    // snake of pixels heading for notes
    const path = [[4, 22], [5, 22], [6, 22], [7, 22], [8, 22], [8, 21], [8, 20], [9, 20], [10, 20], [11, 20], [12, 20], [13, 20], [13, 21], [14, 21], [15, 21], [16, 21]];
    path.forEach(([x, y], i) => { c.fillStyle = i === path.length - 1 ? "#FFF7D6" : "#FFD400"; c.fillRect(x * px + 2, y * px + 2, px - 4, px - 4); });
    [[20, 21, "#E8283C"], [24, 18, "#FF9A1F"], [27, 23, "#E8283C"]].forEach(([x, y, col]) => {
      c.fillStyle = col; c.beginPath(); c.arc(x * px + px / 2, y * px + px / 2, px * 0.42, 0, 7); c.fill();
      c.fillStyle = "#FFF7D6"; c.fillRect(x * px + px * 0.75, y * px - px * 0.6, 4, px);
    });
    // coin
    c.fillStyle = "#FFD400"; c.beginPath(); c.arc(S * 0.82, S * 0.12, px * 2, 0, 7); c.fill();
    c.fillStyle = "#C79A00"; c.fillRect(S * 0.82 - 4, S * 0.12 - px, 8, px * 2);
    c.fillStyle = "#E8283C";
    text(c, "INSERT", S * 0.07 + 6, S * 0.36 + 6, { font: "pixel", size: S * 0.1, color: "#E8283C", weight: 400 });
    text(c, "INSERT", S * 0.07, S * 0.36, { font: "pixel", size: S * 0.1, color: "#FFD400", weight: 400 });
    text(c, "COIN", S * 0.07 + 6, S * 0.5 + 6, { font: "pixel", size: S * 0.1, color: "#E8283C", weight: 400 });
    text(c, "COIN", S * 0.07, S * 0.5, { font: "pixel", size: S * 0.1, color: "#FFD400", weight: 400 });
    text(c, "1P  PITCH SNAKE", S * 0.07, S * 0.86, { font: "pixel", size: S * 0.026, color: "#FFF7D6", weight: 400 });
    text(c, "2P  NFC ALARM (CONCEPT)", S * 0.07, S * 0.92, { font: "pixel", size: S * 0.026, color: "#FFF7D6", weight: 400 });
    text(c, "CD 11", S * 0.93, S * 0.97, { font: "pixel", size: S * 0.02, color: "#FFD400", align: "right", weight: 400 });
  },

  async 12(c, S, r) {
    c.fillStyle = "#F4EEE4"; c.fillRect(0, 0, S, S);
    // face mesh
    const cx = S / 2, cy = S * 0.46, rx = S * 0.22, ry = S * 0.3;
    const pts = [];
    for (let j = 0; j < 14; j++) {
      const v = -1 + (2 * j) / 13;
      const w = Math.sqrt(1 - v * v * 0.92);
      const n = 6 + Math.round(10 * w);
      for (let i = 0; i < n; i++) { const u = -1 + (2 * i) / Math.max(1, n - 1); pts.push([cx + u * rx * w * (0.9 + 0.1 * Math.cos(v * 2)), cy + v * ry, j, i, n]); }
    }
    c.strokeStyle = "rgba(20,15,16,0.35)"; c.lineWidth = 1.2;
    pts.forEach((p, k) => {
      pts.slice(k + 1, k + 24).forEach((q) => { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < S * 0.06) { c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); } });
    });
    c.fillStyle = "#140F10"; pts.forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 2.2, 0, 7); c.fill(); });
    // iris
    [[cx - rx * 0.42, cy - ry * 0.12], [cx + rx * 0.42, cy - ry * 0.12]].forEach(([x, y], i) => {
      c.strokeStyle = i ? "#6E1424" : "#00E0FF"; c.lineWidth = 3; c.beginPath(); c.arc(x, y, S * 0.03, 0, 7); c.stroke();
      c.beginPath(); c.moveTo(x - S * 0.06, y); c.lineTo(x + S * 0.06, y); c.moveTo(x, y - S * 0.06); c.lineTo(x, y + S * 0.06); c.stroke();
    });
    // scan line
    c.fillStyle = "rgba(0,224,255,0.8)"; c.fillRect(S * 0.1, cy + ry * 0.35, S * 0.8, 3);
    text(c, "BLINK RATE 0.31/s · TOO POLITE −5 · WITHIN RANGE", S * 0.1, cy + ry * 0.35 - 10, { font: "mono", size: S * 0.016, color: "#00A9C2", weight: 600, track: 1 });
    // burgundy band
    c.fillStyle = "#6E1424"; c.fillRect(0, S * 0.8, S, S * 0.09);
    text(c, "ARE YOU HUMAN?", S / 2, S * 0.862, { font: "grotesk", size: S * 0.05, color: "#F4EEE4", align: "center", weight: 500, track: 18 });
    text(c, "The Human Test", S / 2, S * 0.1, { font: "serif", size: S * 0.08, color: "#140F10", align: "center", weight: 500, style: "italic" });
    text(c, "CD 12 · DEC 2 – DEC 14 · FINAL PROJECT", S / 2, S * 0.955, { font: "mono", size: S * 0.02, color: "#6E1424", align: "center", weight: 600, track: 4 });
    grain(c, S, 0.04, r);
  },
};

// Paint the front cover of `cd` into `canvas` (square).
export async function paintCover(cd, canvas, size = 1024) {
  canvas.width = size;
  canvas.height = size;
  const c = canvas.getContext("2d", { willReadFrequently: true });
  if (cd.cover?.src) {
    const img = await loadImage(cd.cover.src);
    if (img) { cover(c, img, 0, 0, size, size); return canvas; }
  }
  await fontsReady();
  const imgs = await Promise.all(coverSources(cd.n).map(loadImage));
  const r = rng(cd.n * 97 + 13);
  await painters[cd.n](c, size, r, imgs);
  return canvas;
}

// The spine: tall and thin. Drawn landscape (text reads along it), so it maps onto the spine face rotated.
const spineStyle = {
  1: { font: "serif", style: "italic", bg: "#D99D35", fg: "#1B2A6B", band: "#2F5BFF" },
  2: { font: "grotesk", bg: "#E66C48", fg: "#FFF1E0", band: "#1FB5AC" },
  3: { font: "instrument", style: "italic", weight: 400, bg: "#B66F48", fg: "#F3E6CF", band: "#2A1D16" },
  4: { font: "disco", weight: 400, bg: "#E6A6B7", fg: "#4A1460", band: "#FF4FA3" },
  5: { font: "typewriter", weight: 400, bg: "#6A9C82", fg: "#FAF7EE", band: "#22B04B" },
  6: { font: "grotesk", bg: "#B3A0D7", fg: "#1D2350", band: "#E9FF4A" },
  7: { font: "anton", weight: 400, bg: "#D77A54", fg: "#120C0B", band: "#120C0B" },
  8: { font: "serif", weight: 500, bg: "#8E9DBD", fg: "#0F1630", band: "#8C2F3F" },
  9: { font: "anton", weight: 400, bg: "#CB4648", fg: "#FFF6EE", band: "#F5C542" },
  10: { font: "grotesk", weight: 300, bg: "#8AC8BC", fg: "#05070A", band: "#A77BFF" },
  11: { font: "pixel", weight: 400, bg: "#E3C45C", fg: "#1D2DB8", band: "#E8283C" },
  12: { font: "serif", style: "italic", weight: 500, bg: "#D6B6A5", fg: "#140F10", band: "#6E1424" },
};

export async function paintSpine(cd, canvas, length = 1250, thick = 100) {
  canvas.width = length;
  canvas.height = thick;
  const c = canvas.getContext("2d", { willReadFrequently: true });
  await fontsReady();
  const s = spineStyle[cd.n];
  const r = rng(cd.n * 31);
  c.fillStyle = s.bg; c.fillRect(0, 0, length, thick);
  // paper fibre and a little wear
  for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${r() < 0.5 ? "255,255,255" : "0,0,0"},${r() * 0.05})`; c.fillRect(r() * length, r() * thick, r() * 30, 1); }
  c.fillStyle = s.band; c.fillRect(0, 0, thick * 1.05, thick);
  text(c, cdNumber(cd.n), thick * 0.52, thick * 0.66, { font: "mono", size: thick * 0.42, color: s.bg, align: "center", weight: 700 });
  const title = cd.n === 4 || cd.n === 7 || cd.n === 9 || cd.n === 11 ? cd.album.toUpperCase() : cd.album;
  text(c, title, thick * 1.35, thick * 0.66, { font: s.font, size: thick * (cd.n === 11 ? 0.3 : cd.n === 4 ? 0.42 : 0.48), color: s.fg, weight: s.weight || 700, style: s.style || "normal", track: cd.n === 10 ? 6 : 0 });
  text(c, `${cd.date.toUpperCase()} · WEEK ${cd.n}`, length - thick * 0.3, thick * 0.6, { font: "mono", size: thick * 0.2, color: s.fg, align: "right", weight: 600, track: 2 });
  c.fillStyle = s.fg; c.globalAlpha = 0.5; c.fillRect(length - thick * 2.6, thick * 0.2, 2, thick * 0.6); c.globalAlpha = 1;
  return canvas;
}
