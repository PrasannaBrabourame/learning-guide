/* Walkthroughs: a system drawn as an isometric scene that changes step by step.
   Each walk is data (data/walks/<key>.js registers window.WALKS[<key>]): a list of steps, and for
   each step the scene (the things on the floor, the links between them, the packets flowing
   along the links), the numbers in the tiles, and the story beside the stage. This file draws
   the scene with the figure kit (assets/anatomy-kit.js), animates the packets, frames the view on
   what each step is about, and runs the step controls. Nothing here fetches anything: every walk
   ships with the page.

   AUTHORING (the full guide, with examples, is in ONBOARDING.md, "Visual lessons")
   walk:  title, summary, plain, reallife, startby, terms [[word, meaning]], metrics [{k, label}],
          legend [{kind, label}], goals [{text, step}], view {azimuth, elevation, pad, headroom, zoom},
          steps [...]
   step:  short, chapter (concept | how | problem | technique | solution | tradeoff | insight | recap),
          title, body [html], callout {kind: idea | warn | tip | next, text}, changes ["+ added", "- gone", "~ changed"],
          table {head [..], rows [[..]]}, pair [{title, text}, {title, text}], recap [html],
          metrics {k: value | {v, tone}}, focus [entity ids, and "link:<id>" for a link] (zoom to these, dim the rest; a link's label stays lit when the link or both its ends are listed), frame "all" (fit everything the step shows),
          scene {ents, links, flows} or scene(previousScene) => scene
   ents:  every thing has x, y (floor grid units), label, tags [text | {text, tone, dx, dy}], tint, s (size), state
          (hot | lit | dim | dead). Types:
          block (glyph) · model (glyph) · db (glyph) · device (screen) · phone · person · crowd (n) · queue (n, dir)
          zone (w, d, label, labelAt) · panel (title, lines, dx, dy: a note card on the floor)
          stack (n, max: a pile of n blocks, max shows the room left) · bar (v, max, h, ghost: height is the amount)
          cells (n, cols, fill: count | [tint | null | {t, g, state}], glyphs, dir "y", tray: a tray of slots)
          layers (items [{text, tint}] top first: a stepped pyramid with a label per layer)
          doc (lines, pile) · chip (glyph, pins) · rack (n units, lit: count | [ok | bad | busy | off])
          timeline (segs [{w, tint, text}], unit: a strip of time slices)
   links: from, to (entity id, or [x, y], or [id for x, id for y]), via, label, labelAt, labelTone, heads (end | both | start | none),
          style (solid | dashed | off | red | green)
   flows: route [link ids], kind (req | res | bad | slow | write | msg | heavy | ping), label (a word the packet
          carries), back, backLabel, bounce, rate, speed, max, fail (0..1 where it is stopped), reverse (run
          against the arrows; the links may be listed in travel order or in arrow order) */
(function () {
"use strict";
const A = window.ANATOMY;
if (!A) return;
const U = 10, W = 760, H = 500;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const rm = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const CH = { concept: "Concept", how: "How it works", problem: "Problem", technique: "Technique", solution: "Solution", tradeoff: "Trade-off", insight: "Insight", recap: "Recap" };
const CALL = { idea: "Key idea", warn: "Watch out", tip: "Good to know", next: "Coming up" };
const R = { block: 19, db: 17, device: 20, phone: 13, person: 7, queue: 14, crowd: 24, model: 19, zone: 0, panel: 0, stack: 9, bar: 10, doc: 13, chip: 17, rack: 13 };

/* ---------- sizes of the things that are not one fixed shape ---------- */
function cellsGeom(e) {
  const s = e.s || 1, n = Math.max(1, Math.round(e.n || 8)), cols = Math.max(1, Math.min(n, Math.round(e.cols || Math.min(n, 8)))), rows = Math.ceil(n / cols);
  const c = (e.cell || 8.5) * s, gp = 1.6 * s, pad = 2.2 * s, w = cols * c + (cols - 1) * gp + pad * 2, d = rows * c + (rows - 1) * gp + pad * 2;
  return { n, cols, rows, c, gp, pad, w: e.dir === "y" ? d : w, d: e.dir === "y" ? w : d };
}
function timelineLen(e) { return (e.segs || []).reduce((a, g) => a + (g.w || 1), 0) * (e.unit || 1.5) * U * (e.s || 1) || U; }
function radiusOf(e) {
  const s = e.s || 1;
  if (e.type === "cells") { const g = cellsGeom(e); return Math.max(g.w, g.d) * 0.45; }
  if (e.type === "layers") return (e.size || 56) * s * 0.5;
  if (e.type === "timeline") return 9 * s;
  return (R[e.type] || 12) * s;
}
function heightOf(e) {
  const s = e.s || 1;
  if (e.type === "stack") return Math.max(e.n || 0, e.max || 0) * 5.1 * s;
  if (e.type === "bar") return ((e.h || 56) + 1.4) * s;
  if (e.type === "rack") return ((e.n || 4) * 7 + 4) * s;
  if (e.type === "layers") return (e.items || []).length * (e.h || 7) * s;
  return 24 * s;
}
/* the floor a thing stands on, for its contact shadow and for fitting the camera */
function footOf(e) {
  const cx = e.x * U, cy = e.y * U, s = e.s || 1;
  if (e.type === "cells") { const g = cellsGeom(e); return { x: cx - g.w / 2, y: cy - g.d / 2, w: g.w, d: g.d, r: 2 }; }
  if (e.type === "timeline") { const l = timelineLen(e) + 4 * s, d = 20 * s; return { x: cx - l / 2, y: cy - d / 2, w: l, d, r: 2 }; }
  if (e.type === "layers") { const w = (e.size || 56) * s; return { x: cx - w / 2, y: cy - w / 2, w, d: w, r: 2 }; }
  if (e.type === "doc") { const p = Math.max(1, Math.min(4, e.pile || 1)), w = 17 * s + (p - 1) * 2.4 * s, d = 22 * s + (p - 1) * 1.5 * s; return { x: cx - w / 2, y: cy - d / 2, w, d, r: 1.5 }; }
  if (e.type === "rack") return { x: cx - 10 * s, y: cy - 8 * s, w: 20 * s, d: 16 * s, r: 1.5 };
  if (e.type === "device") return { x: cx - 16 * s, y: cy - 11.5 * s, w: 32 * s, d: 23 * s, r: 2 };
  if (e.type === "queue") { const n = Math.max(1, Math.round(e.n == null ? 5 : e.n)), [dx] = e.dir || [1, 0], l = n * 6.4 * s + 4 * s; return Math.abs(dx) ? { x: cx - l / 2, y: cy - 8 * s, w: l, d: 16 * s, r: 2 } : { x: cx - 8 * s, y: cy - l / 2, w: 16 * s, d: l, r: 2 }; }
  return null;
}

/* ---------- screen-space bits ---------- */
function pill(x, y, text, { tone = "", name = false, anchor = "middle" } = {}) {
  const w = text.length * 6.4 + 16, h = 19;
  const left = anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w : x;
  return `<g class="wk-pill"${tone ? ` data-tone="${tone}"` : ""}${name ? " data-name" : ""}${anchor !== "middle" ? ` data-anchor="${anchor}"` : ""}><rect x="${left.toFixed(1)}" y="${(y - h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h}" rx="9.5"/><text x="${(left + w / 2).toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle">${esc(text)}</text></g>`;
}
function arrowHead(p, q, style) {
  const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, s = 6.5;
  const bx = q[0] - ux * s, by = q[1] - uy * s;
  return `<path class="wk-head" data-style="${style}" d="M${q[0].toFixed(1)} ${q[1].toFixed(1)}L${(bx - uy * s * 0.5).toFixed(1)} ${(by + ux * s * 0.5).toFixed(1)}L${(bx + uy * s * 0.5).toFixed(1)} ${(by - ux * s * 0.5).toFixed(1)}Z"/>`;
}

/* ---------- the things on the floor ---------- */
function hex(cx, cy, r) { const o = []; for (let i = 0; i < 6; i++) { const a = (30 + 60 * i) * Math.PI / 180; o.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return o; }
function glyphOn(cx, cy, z, P, text, size) {
  const c = A.iso([cx, cy, z], P);
  return `<text class="wk-glyph" x="${c[0].toFixed(1)}" y="${c[1].toFixed(1)}" font-size="${size}" text-anchor="middle" dominant-baseline="central">${esc(text)}</text>`;
}
/* words printed flat on a top face, reading along the floor like a label on the part */
function faceText(cx, cy, z, P, text, size, along) {
  return `<text class="wk-face" transform="${A.topMatrix([cx, cy], z, P, along || "y")}" font-size="${size.toFixed(2)}" text-anchor="middle" dominant-baseline="central">${esc(text)}</text>`;
}
function cellFill(e, i) {
  const f = e.fill, def = e.tint || "blue";
  const v = f == null ? def : typeof f === "number" ? (i < f ? def : null) : Array.isArray(f) ? f[i] : def;
  if (!v) return null;
  const g = e.glyphs ? e.glyphs[i] : "";
  if (typeof v === "string") return { t: v, g };
  return { t: v.t || def, g: v.g != null ? v.g : g, state: v.state };
}
function drawEntity(e, P) {
  const S = (p, o) => A.solidSvg(p, o), L = (d, o) => A.lineSvg(d, o);
  const cx = e.x * U, cy = e.y * U, s = e.s || 1;
  const [vx, vy] = A.towardViewer(P); const f = vy > 0 ? 1 : -1;
  let svg = "", top = 0, extra = [];
  if (e.type === "block" || e.type === "model") {
    const r = 16 * s, h = (e.h || 19) * s;
    svg = S(A.extrude(hex(cx, cy, r), 0, h, P), { tone: "hi" }) + L(A.onTop(hex(cx, cy, r * 0.8), h, P, true), { tone: "faint" });
    if (e.glyph) svg += glyphOn(cx, cy, h, P, e.glyph, 9 * s);
    top = h;
  } else if (e.type === "db") {
    const r = 14 * s, h = (e.h || 20) * s;
    svg = S(A.cylinder(cx, cy, r, 0, h, P, 40, 0.6), { tone: "hi" });
    const ring = []; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; ring.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    for (const k of [0.34, 0.67]) svg += L(A.ringSeam(ring, h * k, P), { tone: "lo" });
    if (e.glyph) svg += glyphOn(cx, cy, h, P, e.glyph, 8.5 * s);
    top = h;
  } else if (e.type === "device") {
    const w = 32 * s, d = 23 * s, lh = 19 * s;
    svg = S(A.slabOf({ x: cx - w / 2, y: cy - d / 2, w, d, r: 1.5 }, 0, 1.8 * s, P, 4, 0.5), { tone: "hi" });
    svg += L(A.planOutline({ x: cx - w / 2 + 3, y: cy - d / 2 + 4.5, w: w - 6, d: d - 7, r: 0.8 }, 1.8 * s, P, 2), { tone: "faint" });
    const ly = f > 0 ? cy - d / 2 : cy + d / 2 - 1.4 * s;
    svg += S(A.slabOf({ x: cx - w / 2 + 1, y: ly, w: w - 2, d: 1.4 * s, r: 0.4 }, 1.8 * s, lh, P, 2, 0.3), { tone: "mid" });
    const sy = f > 0 ? ly + 1.4 * s : ly - 0.5 * s;
    svg += `<g class="wk-ent" data-tint="${e.screen || "violet"}">${S(A.slabOf({ x: cx - w / 2 + 2.2, y: sy, w: w - 4.4, d: 0.5 * s, r: 0.2 }, 3.4 * s, lh - 3 * s, P, 2), { tone: "hi" })}</g>`;
    top = 1.8 * s + lh;
  } else if (e.type === "phone") {
    const w = 15 * s, d = 26 * s;
    svg = S(A.slabOf({ x: cx - w / 2, y: cy - d / 2, w, d, r: 1.6 }, 0, 1.8 * s, P, 3, 0.5), { tone: "hi" });
    svg += `<g class="wk-ent" data-tint="${e.screen || "violet"}">${S(A.slabOf({ x: cx - w / 2 + 1.2, y: cy - d / 2 + 2, w: w - 2.4, d: d - 4, r: 0.6 }, 1.8 * s, 0.5, P, 2), { tone: "hi" })}</g>`;
    top = 2.3 * s;
  } else if (e.type === "person") {
    svg = S(A.cylinder(cx, cy, 4.2 * s, 0, 10 * s, P, 24, 0.6), { tone: "hi" }) + S(A.cylinder(cx, cy, 3.2 * s, 10.8 * s, 5.2 * s, P, 20, 1.2), { tone: "hi" });
    top = 16 * s;
  } else if (e.type === "queue") {
    const n = Math.max(0, Math.round(e.n == null ? 5 : e.n)), [dx, dy] = e.dir || [1, 0], g = 6.4 * s;
    const items = []; for (let i = 0; i < n; i++) items.push([cx + (i - (n - 1) / 2) * g * dx, cy + (i - (n - 1) / 2) * g * dy]);
    items.sort((a, b) => A.depthOf([a[0], a[1], 0], P) - A.depthOf([b[0], b[1], 0], P));
    const w = Math.abs(dx) ? 4.4 * s : 12 * s, d = Math.abs(dx) ? 12 * s : 4.4 * s;
    const nt = Math.max(n, 1); /* an empty queue still shows its tray */
    svg = S(A.slabOf({ x: cx - (nt * g) / 2 * Math.abs(dx) - (Math.abs(dy) ? 8 * s : 2 * s), y: cy - (nt * g) / 2 * Math.abs(dy) - (Math.abs(dx) ? 8 * s : 2 * s), w: Math.abs(dx) ? nt * g + 4 * s : 16 * s, d: Math.abs(dy) ? nt * g + 4 * s : 16 * s, r: 1.2 }, 0, 1.6, P, 3, 0.4), { tone: "mid" });
    for (const [ix, iy] of items) svg += S(A.slabOf({ x: ix - w / 2, y: iy - d / 2, w, d, r: 0.6 }, 1.6, 7.5 * s, P, 2, 0.4), { tone: "hi" });
    top = 9.5 * s;
  } else if (e.type === "crowd") {
    const spots = [[-10, -6], [10, -3], [0, 8], [-3, -14], [12, 9]].slice(0, e.n == null ? 3 : e.n).map(([a, b]) => [cx + a * s, cy + b * s]);
    spots.sort((a, b) => A.depthOf([a[0], a[1], 0], P) - A.depthOf([b[0], b[1], 0], P));
    for (const [px, py] of spots) svg += S(A.cylinder(px, py, 3.4 * s, 0, 8 * s, P, 20, 0.5), { tone: "hi" }) + S(A.cylinder(px, py, 2.6 * s, 8.7 * s, 4.2 * s, P, 16, 1), { tone: "hi" });
    top = 14 * s;
  } else if (e.type === "stack") {
    /* an amount you can count: one block per unit, and a ghost for the room still left */
    const n = Math.max(0, Math.round(e.n == null ? 3 : e.n)), mx = Math.max(n, Math.round(e.max == null ? n : e.max)), u = 10 * s, h = 4.4 * s, g = 0.7 * s;
    const plan = { x: cx - u / 2, y: cy - u / 2, w: u, d: u, r: 0.9 };
    for (let i = 0; i < n; i++) svg += S(A.slabOf(plan, i * (h + g), h, P, 2, 0.4), { tone: "hi" });
    if (mx > n) svg += `<g class="wk-ghost">${S(A.slabOf(plan, n * (h + g), (mx - n) * (h + g) - g, P, 2), { tone: "mid", crease: "none" })}</g>`;
    top = mx * (h + g);
  } else if (e.type === "bar") {
    /* an amount as a height: v out of max, on a small plinth */
    const full = (e.h || 56) * s, mxv = e.max || e.v || 1, hh = Math.max(1.2 * s, Math.min(1, Math.max(0, e.v || 0) / mxv) * full), w = 11 * s * (e.w || 1), b = 1.4 * s;
    const plan = { x: cx - w / 2, y: cy - w / 2, w, d: w, r: 0.8 };
    svg = `<g data-tint="slate">${S(A.slabOf({ x: cx - w / 2 - 2.5 * s, y: cy - w / 2 - 2.5 * s, w: w + 5 * s, d: w + 5 * s, r: 1.2 }, 0, b, P, 2, 0.3), { tone: "mid" })}</g>`;
    svg += S(A.slabOf(plan, b, hh, P, 2, 0.4), { tone: "hi" });
    if (e.ghost && hh < full - 0.5) svg += `<g class="wk-ghost">${S(A.slabOf(plan, b + hh, full - hh, P, 2), { tone: "mid", crease: "none" })}</g>`;
    top = b + (e.ghost ? full : hh);
  } else if (e.type === "cells") {
    /* a tray of slots: memory, seats, a context window, shelves; filled ones stand up */
    const g = cellsGeom(e), alongY = e.dir === "y", x0 = cx - g.w / 2, y0 = cy - g.d / 2, base = 1.8 * s, th = 3.4 * s;
    svg = `<g data-tint="${e.tray || "slate"}">${S(A.slabOf({ x: x0, y: y0, w: g.w, d: g.d, r: 1.4 }, 0, base, P, 3, 0.4), { tone: "mid" })}</g>`;
    const list = [];
    for (let i = 0; i < g.n; i++) { const a = g.pad + (i % g.cols) * (g.c + g.gp), b = g.pad + Math.floor(i / g.cols) * (g.c + g.gp); list.push({ i, px: x0 + (alongY ? b : a), py: y0 + (alongY ? a : b) }); }
    list.sort((p, q) => A.depthOf([p.px, p.py, 0], P) - A.depthOf([q.px, q.py, 0], P));
    for (const it of list) {
      const fl = cellFill(e, it.i), plan = { x: it.px, y: it.py, w: g.c, d: g.c, r: 0.7 };
      if (fl) svg += `<g data-tint="${esc(fl.t)}"${fl.state ? ` data-state="${esc(fl.state)}"` : ""}>${S(A.slabOf(plan, base, th, P, 2, 0.3), { tone: "hi" })}${fl.g ? glyphOn(it.px + g.c / 2, it.py + g.c / 2, base + th, P, fl.g, Math.min(9, 7 * s)) : ""}</g>`;
      else svg += L(A.planOutline(A.insetPlan(plan, 0.5), base + 0.05, P, 2), { tone: "lo" });
    }
    top = base + th;
  } else if (e.type === "layers") {
    /* a stepped pyramid: the top layer is small and fast, the bottom one big and slow, or any ranked set */
    const items = e.items || [], k = items.length || 1, h = (e.h || 7) * s, wb = (e.size || 56) * s, wt = wb * (e.taper == null ? 0.38 : e.taper);
    for (let j = 0; j < k; j++) {
      const it = items[k - 1 - j] || {}, w = k > 1 ? wb - j * (wb - wt) / (k - 1) : wb;
      svg += `<g data-tint="${esc(it.tint || e.tint || "blue")}">${S(A.slabOf({ x: cx - w / 2, y: cy - w / 2, w, d: w, r: 1.2 }, j * h, h, P, 2, 0.4), { tone: "hi" })}</g>`;
      if (it.text) {
        const cs = [[cx + w / 2, cy - w / 2], [cx + w / 2, cy + w / 2], [cx - w / 2, cy + w / 2]].map(([x, y]) => A.iso([x, y, j * h + h / 2], P));
        const rt = cs.reduce((a, b) => (b[0] > a[0] ? b : a));
        extra.push({ from: rt, text: it.text, tone: it.tone || "" });
      }
    }
    top = k * h;
  } else if (e.type === "doc") {
    /* a page, or a small pile of them, with lines of writing on the top one */
    const w = 17 * s, d = 22 * s, pile = Math.max(1, Math.min(4, e.pile || 1)), th = 1.1 * s;
    for (let j = 0; j < pile; j++) {
      const o = (pile - 1 - j), plan = { x: cx - w / 2 + o * 2.4 * s - (pile - 1) * 1.2 * s, y: cy - d / 2 - o * 1.5 * s + (pile - 1) * 0.75 * s, w, d, r: 0.6 }, z = j * 1.5 * s;
      svg += S(A.slabOf(plan, z, th, P, 2, 0.2), { tone: "hi" });
      if (j === pile - 1) {
        const nl = e.lines == null ? 4 : e.lines;
        for (let i = 0; i < nl; i++) {
          const yy = plan.y + 5 * s + i * 3.6 * s; if (yy > plan.y + d - 3 * s) break;
          const x1 = plan.x + 3 * s, x2 = plan.x + w - 3 * s - (i === 0 ? w * 0.35 : i === nl - 1 ? w * 0.25 : 0);
          svg += L(A.onTop([[x1, yy], [x2, yy]], z + th + 0.05, P), { tone: i === 0 ? "hi" : "mid" });
        }
      }
    }
    top = pile * 1.5 * s + th;
  } else if (e.type === "chip") {
    /* a processor: a square body with pins on every side and its name printed on top */
    const w = 24 * s, hw = w / 2, pz = 0.8 * s, ph = 1.1 * s, pl = 3.2 * s, pw = 2 * s, np = Math.max(2, e.pins || 5), bh = 4.2 * s;
    const pins = (side) => { let o = ""; for (let i = 0; i < np; i++) { const t = -hw + 3.5 * s + i * (w - 7 * s) / (np - 1) - pw / 2;
      const plan = side === "+x" ? { x: cx + hw - 0.5, y: cy + t, w: pl, d: pw, r: 0.2 } : side === "-x" ? { x: cx - hw - pl + 0.5, y: cy + t, w: pl, d: pw, r: 0.2 } : side === "+y" ? { x: cx + t, y: cy + hw - 0.5, w: pw, d: pl, r: 0.2 } : { x: cx + t, y: cy - hw - pl + 0.5, w: pw, d: pl, r: 0.2 };
      o += S(A.slabOf(plan, pz, ph, P, 1), { tone: "mid", crease: "none" }); } return o; };
    const back = [vx > 0 ? "-x" : "+x", vy > 0 ? "-y" : "+y"], front = [vx > 0 ? "+x" : "-x", vy > 0 ? "+y" : "-y"];
    svg = `<g class="wk-pins">${back.map(pins).join("")}</g>` + S(A.slabOf({ x: cx - hw, y: cy - hw, w, d: w, r: 1.4 }, 0, bh, P, 3, 0.6), { tone: "hi" });
    svg += L(A.planOutline({ x: cx - hw + 3 * s, y: cy - hw + 3 * s, w: w - 6 * s, d: w - 6 * s, r: 0.8 }, bh + 0.05, P, 2), { tone: "faint" });
    svg += `<g class="wk-pins">${front.map(pins).join("")}</g>`;
    if (e.glyph) svg += faceText(cx, cy, bh + 0.1, P, e.glyph, Math.min(7.5 * s, (w - 8 * s) / (String(e.glyph).length * 0.62)));
    top = bh;
  } else if (e.type === "rack") {
    /* a server cabinet: one slot per unit, each with a light that says ok, busy, bad or off */
    const n = Math.max(1, e.n || 4), w = 20 * s, d = 16 * s, uh = 7 * s, base = 2.4 * s, hh = base + n * uh + 1.6 * s;
    svg = S(A.slabOf({ x: cx - w / 2, y: cy - d / 2, w, d, r: 1 }, 0, hh, P, 2, 0.6), { tone: "hi" });
    const fy = vy > 0 ? cy + d / 2 : cy - d / 2, fx = vx > 0 ? cx + w / 2 : cx - w / 2, sx = vx > 0 ? 1 : -1;
    let seams = "";
    for (let i = 1; i < n; i++) { const z = base + i * uh; seams += A.segment([cx - w / 2, fy, z], [cx + w / 2, fy, z], P) + A.segment([fx, cy - d / 2, z], [fx, cy + d / 2, z], P); }
    if (seams) svg += L(seams, { tone: "lo" });
    for (let i = 0; i < n; i++) {
      const z = base + (n - 1 - i) * uh + uh / 2, lit = e.lit, st = Array.isArray(lit) ? (lit[i] || "off") : lit == null ? "ok" : i < lit ? "ok" : "off";
      svg += L(A.segment([cx - sx * (w / 2 - 2.5 * s), fy, z], [cx + sx * (w / 2 - 9 * s), fy, z], P), { tone: "faint" });
      const p = A.iso([cx + sx * (w / 2 - 3.4 * s), fy, z], P);
      svg += `<circle class="wk-led" data-on="${esc(st)}" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${(1.6 * s).toFixed(2)}"/>`;
    }
    top = hh;
  } else if (e.type === "timeline") {
    /* time as a strip: each slice as long as it lasted, coloured by who had it */
    const segs = e.segs || [], unit = (e.unit || 1.5) * U * s, dep = 16 * s, hh = 4 * s, b = 1.4 * s, len = timelineLen(e), x0 = cx - len / 2, y0 = cy - dep / 2;
    svg = `<g data-tint="slate">${S(A.slabOf({ x: x0 - 2 * s, y: y0 - 2 * s, w: len + 4 * s, d: dep + 4 * s, r: 1.2 }, 0, b, P, 2, 0.3), { tone: "mid" })}</g>`;
    let at = x0;
    for (const g of segs) {
      const ww = (g.w || 1) * unit;
      if (g.tint !== null && g.tint !== "none") {
        svg += `<g data-tint="${esc(g.tint || e.tint || "blue")}"${g.state ? ` data-state="${esc(g.state)}"` : ""}>${S(A.slabOf({ x: at + 0.7, y: y0, w: ww - 1.4, d: dep, r: 0.6 }, b, hh, P, 2, 0.3), { tone: "hi" })}`;
        if (g.text) { const fs = Math.min(8 * s, (ww - 3) / (String(g.text).length * 0.62)); if (fs >= 3.2) svg += faceText(at + ww / 2, cy, b + hh + 0.1, P, g.text, fs, "x"); }
        svg += `</g>`;
      }
      at += ww;
    }
    top = b + hh;
  }
  /* a soft contact shadow, so things sit on the floor */
  let shade = "";
  if (e.type !== "zone" && e.type !== "panel") {
    const ft = footOf(e);
    if (ft) shade = `<path class="wk-shadow" d="${A.planOutline({ x: ft.x - 2 * s, y: ft.y - 2 * s, w: ft.w + 4 * s, d: ft.d + 4 * s, r: (ft.r || 1) + 2 }, 0, P, 3)}"/>`;
    else { const r = radiusOf(e) * (e.type === "crowd" ? 0.9 : 1.08); shade = `<path class="wk-shadow" d="${A.onTop(A.circleRing(cx, cy, r, 28), 0, P, true)}"/>`; }
  }
  let halo = "";
  if (e.state === "hot") { const c = A.iso([cx, cy, 0], P); halo = `<ellipse class="wk-halo" cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="30" ry="15"/>`; }
  const tint = e.type === "device" || e.type === "phone" ? "" : (e.tint || (e.type === "db" ? "violet" : e.type === "model" ? "violet" : e.type === "person" || e.type === "crowd" ? "sand" : e.type === "doc" ? "paper" : e.type === "chip" || e.type === "rack" ? "slate" : "blue"));
  return { svg: `<g class="wk-ent" data-id="${esc(e.id)}" data-type="${e.type}"${tint ? ` data-tint="${tint}"` : ""}${e.state ? ` data-state="${e.state}"` : ""}>${shade}${halo}${svg}</g>`, top, extra };
}
function drawZone(e, P) {
  const plan = { x: e.x * U, y: e.y * U, w: e.w * U, d: e.d * U, r: 2 };
  return `<g class="wk-ent wk-zonewrap" data-id="${esc(e.id)}" data-tint="${e.tint || "slate"}"><path class="wk-zone-fill" d="${A.onTop(A.roundedPlan(plan, 3), 0.2, P, true)}"/><path class="wk-zone" d="${A.onTop(A.roundedPlan(plan, 3), 0.25, P, true)}"/></g>`;
}
function drawPanel(e, P) {
  const c = A.iso([e.x * U, e.y * U, 0], P), x = c[0] + (e.dx || 0), y = c[1] + (e.dy || 0);
  const lines = e.lines || [], w = Math.max(e.title ? e.title.length * 6.2 + 24 : 0, ...lines.map((l) => l.replace(/^[#=]\s*/, "").length * 6.1 + 24), 90), h = 14 + (e.title ? 16 : 0) + lines.length * 14;
  let o = `<g class="wk-panel"><rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h}" rx="6"/>`;
  let ty = y + 15;
  if (e.title) { o += `<text class="wk-pt" x="${x + 10}" y="${ty}">${esc(e.title.toUpperCase())}</text>`; ty += 16; }
  for (const l of lines) { const m = /^([#=])\s*/.exec(l); o += `<text class="${m ? (m[1] === "#" ? "wk-pm" : "wk-pb") : ""}" x="${x + 10}" y="${ty}" xml:space="preserve">${esc(l.replace(/^[#=]\s*/, ""))}</text>`; ty += 14; }
  return `<g class="wk-ent" data-id="${esc(e.id)}">${o}</g></g>`;
}
/* a long code name in a narrow table cell may break after _ . or /, never in the middle of a word or a number */
const soft = (h) => String(h).replace(/(^|>)([^<]*)/g, (m, a, t) => a + t.replace(/([A-Za-z][A-Za-z0-9]*)([_./])(?=[A-Za-z0-9]{2,})/g, "$1$2<wbr>"));
/* labels beside a pyramid's layers, in one column, pushed apart so none overlap */
function sideLabels(list) {
  if (!list.length) return "";
  const x = Math.max(...list.map((l) => l.from[0])) + 18, gap = 22;
  const rows = list.map((l) => ({ l, y: l.from[1] })).sort((a, b) => a.y - b.y);
  for (let i = 1; i < rows.length; i++) if (rows[i].y < rows[i - 1].y + gap) rows[i].y = rows[i - 1].y + gap;
  /* keep the column centred on the layers it labels */
  const dy = rows.reduce((a, r) => a + r.y, 0) / rows.length - list.reduce((a, l) => a + l.from[1], 0) / list.length;
  let o = "";
  for (const r of rows) { const y = r.y - dy, fx = r.l.from[0].toFixed(1), fy = r.l.from[1].toFixed(1), tx = (x - 4).toFixed(1), ty = y.toFixed(1); o += `<g class="wk-side"><path class="wk-lead" data-fx="${fx}" data-fy="${fy}" data-tx="${tx}" data-ty="${ty}" d="M${fx} ${fy}L${tx} ${ty}"/>` + pill(x, y, r.l.text, { tone: r.l.tone || "muted", anchor: "start" }) + `</g>`; }
  return o;
}

/* ---------- a scene: entities, links, flows ---------- */
function anchor(ents, ref) {
  if (Array.isArray(ref)) {
    if (typeof ref[0] === "string") { const a = ents[ref[0]], b = ents[ref[1]]; return [a.x * U, b.y * U]; }
    return [ref[0] * U, ref[1] * U];
  }
  const e = ents[ref]; return [e.x * U, e.y * U];
}
function linkPoints(ents, k) {
  const pts = [anchor(ents, k.from), ...(k.via || []).map((v) => anchor(ents, v)), anchor(ents, k.to)];
  const shorten = (p, q, by) => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return [p[0] + dx / l * Math.min(by, l * 0.45), p[1] + dy / l * Math.min(by, l * 0.45)]; };
  const rf = typeof k.from === "string" ? radiusOf(ents[k.from]) : 0;
  const rt = typeof k.to === "string" ? radiusOf(ents[k.to]) : 0;
  pts[0] = shorten(pts[0], pts[1], rf); pts[pts.length - 1] = shorten(pts[pts.length - 1], pts[pts.length - 2], rt);
  return pts;
}
/* the path a flow takes: its links joined end to end. Each link is turned to meet the one before it,
   so a route may list its links in travel order or in arrow order; a reverse flow runs against the
   arrows either way */
function routePoints(sc, f) {
  const ks = (f.route || []).map((lid) => sc.links[lid]).filter(Boolean);
  if (!ks.length) return [];
  const key = (r) => (typeof r === "string" ? r : JSON.stringify(r)), back = !!f.reverse;
  let flip = ks.map(() => back);
  if (ks.length > 1) {
    const next = [key(ks[1].from), key(ks[1].to)], toOk = next.includes(key(ks[0].to)), fromOk = next.includes(key(ks[0].from));
    flip[0] = toOk && fromOk ? back : toOk ? false : fromOk ? true : back;
    for (let i = 1; i < ks.length; i++) { const end = key(flip[i - 1] ? ks[i - 1].from : ks[i - 1].to); flip[i] = key(ks[i].from) === end ? false : key(ks[i].to) === end ? true : back; }
    /* listed along the arrows but meant against them: run the whole chain the other way */
    if (back && flip.filter(Boolean).length * 2 < flip.length) { ks.reverse(); flip = flip.reverse().map((x) => !x); }
  }
  const pts = [];
  ks.forEach((k, i) => { const lp = linkPoints(sc.ents, k); if (flip[i]) lp.reverse(); if (i) lp.shift(); pts.push(...lp); });
  return pts;
}
function along(pts, t) {
  const segs = []; let total = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(l); total += l; }
  let d = Math.max(0, Math.min(1, t)) * total;
  for (let i = 0; i < segs.length; i++) { if (d <= segs[i] || i === segs.length - 1) { const u = segs[i] ? d / segs[i] : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u]; } d -= segs[i]; }
  return pts[pts.length - 1];
}
function lengthOf(pts) { let t = 0; for (let i = 1; i < pts.length; i++) t += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return t; }

function normalise(walk) {
  let prev = null;
  walk.steps.forEach((st, i) => {
    let sc = st.scene;
    if (typeof sc === "function") sc = sc(prev ? JSON.parse(JSON.stringify(prev)) : { ents: {}, links: {}, flows: [] });
    if (!sc) sc = prev || { ents: {}, links: {}, flows: [] };
    sc = { ents: sc.ents || {}, links: sc.links || {}, flows: sc.flows || [] };
    for (const id in sc.ents) sc.ents[id] = Object.assign({ id }, sc.ents[id]);
    for (const id in sc.links) sc.links[id] = Object.assign({ id, heads: "end", style: "solid" }, sc.links[id]);
    st.scene = sc; st.i = i; prev = sc;
  });
  return walk;
}
function projectionFor(walk) {
  const pts = [];
  for (const st of walk.steps) for (const id in st.scene.ents) {
    const e = st.scene.ents[id], s = e.s || 1;
    if (e.type === "zone") { pts.push([e.x * U, e.y * U, 0], [(e.x + e.w) * U, (e.y + e.d) * U, 0], [e.x * U, (e.y + e.d) * U, 0], [(e.x + e.w) * U, e.y * U, 0]); continue; }
    if (e.type === "panel") continue;
    const ft = footOf(e), z = Math.max(24 * s, heightOf(e));
    if (ft) { for (const [a, b] of [[ft.x, ft.y], [ft.x + ft.w, ft.y], [ft.x + ft.w, ft.y + ft.d], [ft.x, ft.y + ft.d]]) pts.push([a, b, 0], [a, b, z]); continue; }
    const r = radiusOf(e); for (const [a, b] of [[-r, -r], [r, -r], [r, r], [-r, r]]) pts.push([e.x * U + a, e.y * U + b, 0], [e.x * U + a, e.y * U + b, z]);
  }
  if (!pts.length) pts.push([-60, -60, 0], [60, 60, 0]);
  const v = walk.view || {};
  return A.fitProjection(pts, W, H, { pad: v.pad || 44, headroom: v.headroom || 34, azimuth: v.azimuth || 45, elevation: v.elevation || 30 });
}

/* ---------- the player ---------- */
function mount(root, walk) {
  normalise(walk);
  const P = projectionFor(walk);
  const n = walk.steps.length;
  const metricDefs = walk.metrics || [];
  root.innerHTML = `
<div class="wk-top"><div class="wk-metrics">${metricDefs.map((m) => `<div class="wk-tile" data-k="${esc(m.k)}"><small>${esc(m.label)}</small><b>–</b></div>`).join("")}</div>
<div class="wk-ctl"><button class="wk-btn wk-replay" type="button" title="Play this step's traffic again">↻ Replay</button><button class="wk-btn wk-pause" type="button" aria-pressed="false">❚❚ Pause</button></div></div>
<div class="wk-body"><div class="wk-main"><div class="wk-stage"><div class="iso wk-iso"><svg class="wk-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label=""><g class="wk-floor"></g><g class="wk-links"></g><g class="wk-ents"></g><g class="wk-packets"></g><g class="wk-pills"></g></svg></div>
<div class="wk-legend">${(walk.legend || []).map((l) => `<span><i data-kind="${esc(l.kind)}"></i>${esc(l.label)}</span>`).join("")}</div></div>${walk.goals && walk.goals.length ? `<div class="wk-goals"><small>You'll learn</small><ul>${walk.goals.map((g) => `<li data-step="${g.step}"><i></i><span>${g.text}</span></li>`).join("")}</ul></div>` : ""}</div>
<aside class="wk-aside"><div class="wk-stephead"><span class="wk-n"></span><span class="wk-chip"></span></div><h3 class="wk-title"></h3><div class="wk-text" aria-live="polite"></div><div class="wk-table" hidden></div><div class="wk-pair" hidden></div><div class="wk-callout" hidden></div><div class="wk-changes" hidden></div>
<div class="wk-nav"><button class="wk-btn wk-back" type="button">← Back</button><button class="wk-btn primary wk-next" type="button"><span></span><span>→</span></button></div>
<div class="wk-keys"><kbd>←</kbd><kbd>→</kbd> step · <kbd>R</kbd> replay · <kbd>Space</kbd> pause</div>
</aside></div>
<div class="wk-strip"><div class="wk-striph"><span>In this walk</span><span class="wk-stripn"></span></div><ol>${walk.steps.map((s, i) => `<li><button type="button" data-go="${i}"><i>${i + 1}</i><span>${esc(s.short || "")}</span></button></li>`).join("")}</ol></div>`;
  const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];
  const svg = $(".wk-svg"), gFloor = $(".wk-floor"), gLinks = $(".wk-links"), gEnts = $(".wk-ents"), gPk = $(".wk-packets"), gPills = $(".wk-pills");
  /* the floor grid, once, wide enough to stay under the view when it zooms out */
  { const xs = [], ys = [];
    for (const st of walk.steps) for (const id in st.scene.ents) { const e = st.scene.ents[id]; xs.push(e.x, e.type === "zone" ? e.x + e.w : e.x); ys.push(e.y, e.type === "zone" ? e.y + e.d : e.y); }
    const x0 = Math.floor(Math.min(...xs) - 16), x1 = Math.ceil(Math.max(...xs) + 16), y0 = Math.floor(Math.min(...ys) - 16), y1 = Math.ceil(Math.max(...ys) + 16);
    let d = ""; for (let i = x0; i <= x1; i++) d += A.onTop([[i * U, y0 * U], [i * U, y1 * U]], 0, P); for (let j = y0; j <= y1; j++) d += A.onTop([[x0 * U, j * U], [x1 * U, j * U]], 0, P);
    gFloor.innerHTML = `<path d="${d}" fill="none" stroke-width=".7" stroke-dasharray="1 3"/>`; }

  let cur = -1, paused = false, inView = true, raf = 0, last = 0, routes = [], packets = [], clock = 0;
  function renderScene(st, prevSt) {
    const sc = st.scene, prevEnts = prevSt ? prevSt.scene.ents : {};
    const focus = st.focus && st.focus.length ? new Set(st.focus) : null;
    const dimmed = (id) => focus && !focus.has(id);
    const hot = new Set(); for (const f of sc.flows) for (const lid of f.route || []) hot.add(lid);
    /* links first, on the floor; the ones traffic is using glow */
    let lk = "";
    for (const id in sc.links) {
      const k = sc.links[id], pts = linkPoints(sc.ents, k).map((p) => A.iso([p[0], p[1], 0.6], P));
      const dim = focus && !(focus.has("link:" + id) || (typeof k.from === "string" && focus.has(k.from)) || (typeof k.to === "string" && focus.has(k.to))) ? " data-dim" : "";
      const d = `M${pts.map((p) => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L")}`;
      if (hot.has(id) && k.style !== "off") lk += `<path class="wk-glow"${dim} d="${d}"/>`;
      lk += `<path class="wk-link" data-link="${esc(id)}" data-style="${k.style}"${dim} d="${d}"/>`;
      let heads = "";
      if (k.heads === "end" || k.heads === "both") heads += arrowHead(pts[pts.length - 2], pts[pts.length - 1], k.style);
      if (k.heads === "both" || k.heads === "start") heads += arrowHead(pts[1], pts[0], k.style);
      if (heads) lk += dim ? heads.replace(/<path class="wk-head"/g, '<path class="wk-head" data-dim') : heads;
    }
    gLinks.innerHTML = lk;
    /* entities, back to front, keyed so new ones can arrive and old ones leave */
    const order = Object.values(sc.ents).map((e) => ({ e, d: e.type === "zone" ? -1e9 : A.depthOf([e.x * U, e.y * U, 0], P) + (e.type === "panel" ? 1e8 : 0) })).sort((a, b) => a.d - b.d);
    const keep = new Set();
    let pills = "", ents = "", fresh = [];
    for (const { e } of order) {
      keep.add(e.id);
      let drawn, top = 0, extra = [];
      if (e.type === "zone") drawn = drawZone(e, P); else if (e.type === "panel") drawn = drawPanel(e, P); else { const r = drawEntity(e, P); drawn = r.svg; top = r.top; extra = r.extra; }
      if (dimmed(e.id)) drawn = drawn.replace(/^<g class="wk-ent/, '<g data-dim class="wk-ent');
      ents += drawn;
      if (!prevEnts[e.id] && prevSt) fresh.push(e.id);
      const dimAttr = dimmed(e.id) ? " data-dim" : "";
      /* name below, tags above */
      if (e.type === "zone") {
        if (!e.label) continue;
        const at = e.labelAt || "front", corner = at === "back" ? [e.x, e.y] : at === "left" ? [e.x, e.y + e.d] : at === "right" ? [e.x + e.w, e.y] : [e.x + e.w, e.y + e.d];
        const c = A.iso([corner[0] * U, corner[1] * U, 0.3], P);
        pills += `<g class="wk-pillset" data-id="${esc(e.id)}"${dimAttr}>${pill(c[0], c[1] + (at === "back" ? -12 : 12), e.label, { tone: "muted", anchor: at === "left" ? "end" : at === "right" ? "start" : "middle" })}</g>`; continue; }
      if (e.type === "panel") continue;
      const base = A.iso([e.x * U, e.y * U, 0], P), peak = A.iso([e.x * U, e.y * U, top], P);
      const ft = footOf(e), r = radiusOf(e);
      let below = base[1] + r * P.scale * 0.95 + 13;
      if (ft) below = Math.max(...[[ft.x, ft.y], [ft.x + ft.w, ft.y], [ft.x + ft.w, ft.y + ft.d], [ft.x, ft.y + ft.d]].map(([a, b]) => A.iso([a, b, 0], P)[1])) + 14;
      let ps = "";
      if (e.label) ps += pill(base[0], below, e.label, { name: true });
      (e.tags || []).forEach((t, i) => { const tg = typeof t === "string" ? { text: t } : t; ps += pill(peak[0] + (tg.dx || 0), peak[1] - 16 - i * 22 + (tg.dy || 0), tg.text, { tone: tg.tone || "" }); });
      ps += sideLabels(extra || []);
      if (ps) pills += `<g class="wk-pillset" data-id="${esc(e.id)}"${dimAttr}>${ps}</g>`;
    }
    /* the old ones leave gently: keep a fading copy of each one that is gone */
    const leaving = [...gEnts.children].filter((g) => !keep.has(g.dataset.id)).map((g) => g.outerHTML.replace("wk-ent", "wk-ent wk-out"));
    gEnts.innerHTML = ents + leaving.join("");
    for (const g of [...gEnts.children]) { if (fresh.includes(g.dataset.id)) g.classList.add("wk-in"); if (g.classList.contains("wk-out")) setTimeout(() => g.remove(), 380); }
    gPills.innerHTML = pills;
    /* link labels on top of everything */
    let ll = "";
    for (const id in sc.links) { const k = sc.links[id]; if (!k.label) continue; const pts = linkPoints(sc.ents, k), p = along(pts, k.labelAt ?? 0.5), c = A.iso([p[0], p[1], 0.6], P); const dim = focus && !(focus.has("link:" + id) || (typeof k.from === "string" && focus.has(k.from) && typeof k.to === "string" && focus.has(k.to))); ll += `<g class="wk-linklabel" data-link="${esc(id)}"${dim ? " data-dim" : ""}>${pill(c[0], c[1] - 13, k.label, { tone: k.labelTone || "muted" })}</g>`; }
    gPills.insertAdjacentHTML("beforeend", ll);
    /* flows */
    routes = sc.flows.map((f) => { const pts = routePoints(sc, f); const dim = !!focus && !f.route.some((lid) => { const k = sc.links[lid]; return k && (focus.has("link:" + lid) || (typeof k.from === "string" && focus.has(k.from)) || (typeof k.to === "string" && focus.has(k.to))); });
      return { f, pts, len: lengthOf(pts), next: 0.15 + Math.random() * 0.3, dim }; });
    packets = []; gPk.innerHTML = "";
    if (rm()) staticPackets();
  }
  function staticPackets() {
    let o = "";
    for (const r of routes) for (const t of [0.3, 0.7]) { const p = along(r.pts, t), c = A.iso([p[0], p[1], 3], P); o += dimWrap(packetSvg(r.f.kind || "req", c, false, r.f.label), r.dim); }
    gPk.innerHTML = o;
  }
  const dimWrap = (svgText, dim) => (dim ? `<g data-dim>${svgText}</g>` : svgText);
  function packetSvg(kind, c, x, label) {
    if (x) return `<g transform="translate(${c[0].toFixed(1)} ${c[1].toFixed(1)})"><circle class="wk-x" r="6"/><path class="wk-x" d="M-3 -3L3 3M3 -3L-3 3"/></g>`;
    if (label) { const w = String(label).length * 6 + 14; return `<g class="wk-pkl" data-kind="${kind}" transform="translate(${c[0].toFixed(1)} ${(c[1] - 2).toFixed(1)})"><g class="wk-pkl-in"><rect x="${(-w / 2).toFixed(1)}" y="-8" width="${w.toFixed(1)}" height="16" rx="8"/><text text-anchor="middle" dominant-baseline="central">${esc(label)}</text></g></g>`; }
    const r = kind === "heavy" ? 7 : 5;
    if (kind === "bad" || kind === "slow") return `<rect class="wk-pk" data-kind="${kind}" x="${(c[0] - r).toFixed(1)}" y="${(c[1] - r).toFixed(1)}" width="${r * 2}" height="${r * 2}" rx="1.5"/>`;
    return `<circle class="wk-pk" data-kind="${kind}" cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${r}"/>`;
  }
  function tick(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; clock += dt;
    let o = "";
    for (const r of routes) {
      const f = r.f, rate = f.rate ?? 0.6;
      r.next -= dt;
      if (r.next <= 0 && packets.filter((p) => p.r === r).length < (f.max || (f.label ? 3 : 6))) { r.next = rate > 0 ? 1 / rate : 1e9; packets.push({ r, d: 0, back: false, dead: 0 }); }
    }
    packets = packets.filter((p) => {
      const f = p.r.f, speed = f.speed || 55;
      if (p.dead) { p.dead -= dt; return p.dead > 0; }
      p.d += speed * dt * (p.back ? -1 : 1);
      if (f.fail != null && !p.back && p.d >= f.fail * p.r.len) { p.d = f.fail * p.r.len; p.dead = 0.9; return true; }
      if (p.d >= p.r.len) { if (f.bounce) { p.back = true; p.d = p.r.len; } else return false; }
      if (p.back && p.d <= 0) return false;
      return true;
    });
    for (const p of packets) { const w = along(p.r.pts, p.d / (p.r.len || 1)), c = A.iso([w[0], w[1], 3], P), f = p.r.f; o += dimWrap(p.dead ? packetSvg("bad", c, true) : packetSvg(p.back ? (f.back || "res") : (f.kind || "req"), c, false, p.back ? f.backLabel : f.label), p.r.dim); }
    gPk.innerHTML = o;
    if (inView && !paused && !rm() && routes.length) raf = requestAnimationFrame(tick);
  }
  function play() { if (!raf && inView && !paused && !rm() && routes.length) { last = 0; raf = requestAnimationFrame(tick); } }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }

  /* the camera: each step frames what it is about (its focus, or everything it shows), smoothly */
  let vb = [0, 0, W, H], vbRaf = 0, framePending = false;
  const isoBox = $(".wk-iso");
  const aspect = () => { const w = isoBox.clientWidth, h = isoBox.clientHeight; return w > 0 && h > 0 ? w / h : W / H; };
  const fitTo = (x, y, w, h, ar) => { if (w / h > ar) h = w / ar; else w = h * ar; return [x - w / 2, y - h / 2, w, h]; };
  /* words keep about one size on screen as the camera zooms; on a narrow stage (a phone) they shrink
     less than the picture does, or they would be too small to read */
  const zOf = (bw) => { const cw = isoBox.clientWidth; return Math.pow(bw / W, 0.8) * (cw ? Math.min(1.8, Math.max(1, Math.pow(560 / cw, 0.8))) : 1); };
  function setVB(b) { vb = b; svg.setAttribute("viewBox", b.map((v) => v.toFixed(1)).join(" ")); svg.style.setProperty("--wk-z", zOf(b[2]).toFixed(3)); }
  function targetBox(st) {
    const ar = aspect();
    /* a step's frame "all" fits everything that step shows (no focus, nothing dimmed); a walk whose
       view.frame is "all" keeps one camera on the whole floor, widened if a label at its edge would be cut off */
    const all = !!(walk.view && walk.view.frame === "all");
    const focus = !all && st.frame !== "all" && st.focus && st.focus.length ? new Set(st.focus) : null;
    const v = walk.view || {}, pad = focus ? 30 : 24, maxZ = focus ? (v.zoom || 2.6) : Math.min(v.zoom || 2.3, 2.3);
    const measure = () => {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      const add = (el) => { let b; try { b = el.getBBox(); } catch (e) { return; } if (!b || (!b.width && !b.height)) return; x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height); };
      for (const g of gEnts.children) if (!g.classList.contains("wk-out") && (!focus || focus.has(g.dataset.id))) add(g);
      for (const g of gPills.children) { if (g.classList.contains("wk-pillset")) { if (!focus || focus.has(g.dataset.id)) add(g); } else if (!focus || !g.hasAttribute("data-dim")) add(g); }
      if (focus) for (const p of gLinks.querySelectorAll(".wk-link")) if (focus.has("link:" + p.dataset.link)) add(p);
      if (!isFinite(x0)) return all && isoBox.clientWidth ? fitTo(W / 2, H / 2, W, H, ar) : null;
      x0 -= pad; y0 -= pad; x1 += pad; y1 += pad;
      if (all) { x0 = Math.min(x0, 0); y0 = Math.min(y0, 0); x1 = Math.max(x1, W); y1 = Math.max(y1, H); }
      const b = fitTo((x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0, ar);
      if (b[2] < W / maxZ) return fitTo(b[0] + b[2] / 2, b[1] + b[3] / 2, W / maxZ, (W / maxZ) / ar, ar);
      return b;
    };
    /* labels keep their size on screen, so they grow when the camera pulls back:
       measure once, then again with the labels at the size the new frame gives them */
    let b = measure();
    if (!b) return null;
    const z0 = svg.style.getPropertyValue("--wk-z");
    for (let k = 0; k < 2; k++) { svg.style.setProperty("--wk-z", zOf(b[2]).toFixed(3)); b = measure() || b; }
    svg.style.setProperty("--wk-z", z0);
    return b;
  }
  /* labels that would land on each other at the zoom the camera is heading for (most often on a phone,
     where words are drawn larger than the picture) are pushed apart, sideways or up and down,
     whichever moves them less; labels beside a pyramid only move up and down, with their lead */
  function spread(z) {
    const pills = [...gPills.querySelectorAll(".wk-pill")], it = [];
    for (const p of pills) { p.style.removeProperty("--wk-dx"); p.style.removeProperty("--wk-dy"); }
    for (const l of gPills.querySelectorAll(".wk-lead[data-ty]")) l.setAttribute("d", `M${l.dataset.fx} ${l.dataset.fy}L${l.dataset.tx} ${l.dataset.ty}`);
    for (const p of pills) {
      if (p.closest("[data-dim]")) continue;
      const r = p.querySelector("rect"); if (!r) continue;
      const x = +r.getAttribute("x"), y = +r.getAttribute("y"), w = +r.getAttribute("width"), h = +r.getAttribute("height"), a = p.dataset.anchor;
      const x0 = a === "start" ? x : a === "end" ? x + w - w * z : x + w / 2 - w * z / 2, cy = y + h / 2;
      it.push({ p, x0, x1: x0 + w * z, y0: cy - h * z / 2, y1: cy + h * z / 2, dx: 0, dy: 0, side: !!p.closest(".wk-side") });
    }
    let moved = false;
    for (let pass = 0; pass < 24; pass++) {   /* a tall stack of labels (a ranked list) needs many rounds to spread */
      let any = false;
      for (let i = 0; i < it.length; i++) for (let j = i + 1; j < it.length; j++) {
        const A = it[i], B = it[j], g = 2 * z;
        const ox = Math.min(A.x1 + A.dx, B.x1 + B.dx) - Math.max(A.x0 + A.dx, B.x0 + B.dx), oy = Math.min(A.y1 + A.dy, B.y1 + B.dy) - Math.max(A.y0 + A.dy, B.y0 + B.dy);
        if (ox <= 0.5 || oy <= 0.5) continue;
        if (!A.side && !B.side && ox < oy) { const sh = (ox + g) / 2, left = A.x0 + A.x1 + 2 * A.dx <= B.x0 + B.x1 + 2 * B.dx; A.dx += left ? -sh : sh; B.dx += left ? sh : -sh; }
        else { const sh = (oy + g) / 2, up = A.y0 + A.y1 + 2 * A.dy <= B.y0 + B.y1 + 2 * B.dy; A.dy += up ? -sh : sh; B.dy += up ? sh : -sh; }
        any = moved = true;
      }
      if (!any) break;
    }
    for (const t of it) {
      if (t.dx) t.p.style.setProperty("--wk-dx", t.dx.toFixed(1) + "px");
      if (!t.dy) continue;
      t.p.style.setProperty("--wk-dy", t.dy.toFixed(1) + "px");
      const l = t.side ? t.p.parentNode.querySelector(".wk-lead") : null;
      if (l) l.setAttribute("d", `M${l.dataset.fx} ${l.dataset.fy}L${l.dataset.tx} ${(+l.dataset.ty + t.dy).toFixed(1)}`);
    }
    return moved;
  }
  function frame(animate) {
    if (cur < 0) return;
    let t = targetBox(walk.steps[cur]);
    if (!t) { framePending = true; return; }
    /* moved labels may need a little more room: frame again with them where they now sit */
    if (spread(zOf(t[2]))) t = targetBox(walk.steps[cur]) || t;
    framePending = false;
    if (vbRaf) cancelAnimationFrame(vbRaf); vbRaf = 0;
    if (!animate || rm()) { setVB(t); return; }
    const from = vb.slice(), t0 = performance.now(), dur = 720;
    const stepf = (now) => { const u = Math.min(1, (now - t0) / dur), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; setVB(from.map((v, i) => v + (t[i] - v) * e)); vbRaf = u < 1 ? requestAnimationFrame(stepf) : 0; };
    vbRaf = requestAnimationFrame(stepf);
  }

  /* the story beside the stage, for any step; also used to measure every step */
  function story(st, j) {
    $(".wk-n").textContent = `STEP ${j + 1} / ${n}`;
    const chip = $(".wk-chip"); chip.textContent = CH[st.chapter] || st.chapter || ""; chip.dataset.ch = st.chapter || "";
    $(".wk-title").textContent = st.title || "";
    const text = $(".wk-text");
    if (st.chapter === "recap" && Array.isArray(st.recap)) text.innerHTML = `<ul class="wk-recap">${st.recap.map((r) => `<li>${r}</li>`).join("")}</ul>` + (st.body || []).map((b) => `<p>${b}</p>`).join("");
    else text.innerHTML = (st.body || []).map((b) => `<p>${b}</p>`).join("");
    const tb = $(".wk-table");
    if (st.table && st.table.rows && st.table.rows.length) { tb.hidden = false; tb.innerHTML = `<table>${st.table.head ? `<thead><tr>${st.table.head.map((h) => `<th scope="col">${soft(h)}</th>`).join("")}</tr></thead>` : ""}<tbody>${st.table.rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td>${soft(c)}</td>` : `<th scope="row">${soft(c)}</th>`)).join("")}</tr>`).join("")}</tbody></table>`; } else { tb.hidden = true; tb.innerHTML = ""; }
    const pr = $(".wk-pair");
    if (st.pair && st.pair.length) { pr.hidden = false; pr.innerHTML = st.pair.map((p) => `<div${p.tone ? ` data-tone="${esc(p.tone)}"` : ""}><b>${soft(p.title)}</b><span>${soft(p.text)}</span></div>`).join(""); } else { pr.hidden = true; pr.innerHTML = ""; }
    const co = $(".wk-callout"); if (st.callout) { co.hidden = false; co.dataset.kind = st.callout.kind || "idea"; co.innerHTML = `<small>${CALL[st.callout.kind] || "Note"}</small>${st.callout.text}`; } else co.hidden = true;
    const ch = $(".wk-changes"); if (st.changes && st.changes.length) { ch.hidden = false; ch.innerHTML = `<small>What changed</small>` + st.changes.map((c) => { const m = /^([+\-~])\s*/.exec(c); return `<div data-op="${m ? m[1] : "~"}">${esc(c.replace(/^[+\-~]\s*/, ""))}</div>`; }).join(""); } else ch.hidden = true;
  }
  function tiles(st, bump) {
    const mv = st.metrics || {};
    $$(".wk-tile").forEach((t) => { const k = t.dataset.k, v = mv[k], val = v && typeof v === "object" ? v.v : v, tone = v && typeof v === "object" ? v.tone : ""; const b = t.querySelector("b"); const txt = val == null ? "–" : String(val); if (b.textContent !== txt) { b.textContent = txt; if (bump) { t.classList.remove("wk-bump"); void t.offsetWidth; t.classList.add("wk-bump"); } } t.dataset.tone = tone || ""; });
  }
  /* hold the aside and the tiles at their tallest step, so Back, Next and the strip below stay put */
  const aside = $(".wk-aside"), top = $(".wk-top"), stage = $(".wk-stage"), legendEl = $(".wk-legend");
  let sizedAt = -1;
  /* beside a very tall story the stage stops at about square, rather than becoming a tall empty box */
  /* the scene takes the height the story beside it leaves, from landscape up to 0.8 of its width;
     on a phone it keeps its own shape and the story sits below it */
  function sizeStage(storyH) {
    if (window.matchMedia && window.matchMedia("(max-width:980px)").matches) { isoBox.style.height = ""; return; }
    const w = isoBox.clientWidth; if (!w) return;
    const goals = $(".wk-goals"), want = storyH - (legendEl ? legendEl.offsetHeight : 0) - 2 - (goals ? goals.offsetHeight + 14 : 0);
    isoBox.style.height = Math.round(Math.max(w * H / W, Math.min(w * 0.8, want))) + "px";
  }
  function holdHeight() {
    if (framePending) frame(false);
    const w = aside.clientWidth; if (!w || w === sizedAt || cur < 0) return;
    sizedAt = w; aside.style.minHeight = top.style.minHeight = ""; const live = $(".wk-text"); live.removeAttribute("aria-live");
    let max = 0, maxTop = 0; walk.steps.forEach((st, j) => { story(st, j); tiles(st, false); max = Math.max(max, aside.offsetHeight); maxTop = Math.max(maxTop, top.offsetHeight); });
    story(walk.steps[cur], cur); tiles(walk.steps[cur], false); live.setAttribute("aria-live", "polite");
    aside.style.minHeight = max + "px"; top.style.minHeight = maxTop + "px";
    sizeStage(max);
  }
  /* a walk on a hidden tab has no width yet: size it when it shows or the window changes */
  /* next frame: resizing the aside inside its own observer is reported as a loop */
  if ("ResizeObserver" in window) new ResizeObserver(() => requestAnimationFrame(holdHeight)).observe(aside);
  let isoSize = "";
  if ("ResizeObserver" in window) new ResizeObserver(() => requestAnimationFrame(() => { const k = isoBox.clientWidth + "x" + isoBox.clientHeight; if (k !== isoSize && isoBox.clientWidth) { isoSize = k; frame(false); } })).observe(isoBox);
  window.addEventListener("resize", holdHeight);
  document.addEventListener("click", (e) => { if (e.target.closest && e.target.closest(".tab")) setTimeout(holdHeight, 0); });
  root.addEventListener("pointerenter", holdHeight);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { sizedAt = -1; holdHeight(); });

  function go(i, fromUser) {
    i = Math.max(0, Math.min(n - 1, i));
    const st = walk.steps[i], prevSt = cur >= 0 ? walk.steps[cur] : null;
    cur = i;
    renderScene(st, prevSt);
    frame(!!prevSt);
    story(st, i);
    /* tiles */
    tiles(st, true);
    /* goals, strip, nav */
    $$(".wk-goals li").forEach((li) => li.toggleAttribute("data-done", i + 1 >= +li.dataset.step));
    $$(".wk-strip li").forEach((li, j) => { li.toggleAttribute("data-done", j < i); li.toggleAttribute("data-on", j === i); });
    $(".wk-stripn").textContent = `Step ${i + 1} of ${n}`;
    $(".wk-back").disabled = i === 0;
    const nx = $(".wk-next"); nx.disabled = i === n - 1; nx.firstElementChild.textContent = i === n - 1 ? "Done" : `Next: ${walk.steps[i + 1].short || ""}`;
    svg.setAttribute("aria-label", `${walk.title}: step ${i + 1}, ${st.title}`);
    if (fromUser) { const on = $(".wk-strip li[data-on]"), ol = $(".wk-strip ol");
      /* sideways only: scrollIntoView would also scroll the page to the strip */
      if (on && ol && ol.scrollWidth > ol.clientWidth) { const a = on.getBoundingClientRect(), b = ol.getBoundingClientRect(); ol.scrollTo({ left: ol.scrollLeft + a.left - b.left - (ol.clientWidth - a.width) / 2, behavior: "smooth" }); } }
    play();
  }
  root.addEventListener("click", (ev) => {
    const b = ev.target.closest("button"); if (!b) return;
    if (b.dataset.go != null) go(+b.dataset.go, true);
    else if (b.classList.contains("wk-next")) go(cur + 1, true);
    else if (b.classList.contains("wk-back")) go(cur - 1, true);
    else if (b.classList.contains("wk-replay")) { const st = walk.steps[cur]; renderScene(st, null); frame(false); play(); }
    else if (b.classList.contains("wk-pause")) { paused = !paused; b.setAttribute("aria-pressed", String(paused)); b.textContent = paused ? "▶ Play" : "❚❚ Pause"; if (paused) stop(); else play(); }
  });
  root.addEventListener("keydown", (ev) => {
    if (ev.target !== root && ev.target.tagName === "BUTTON" && (ev.key === " " || ev.key === "Enter")) return;
    if (ev.key === "ArrowRight") { go(cur + 1, true); ev.preventDefault(); }
    else if (ev.key === "ArrowLeft") { go(cur - 1, true); ev.preventDefault(); }
    else if (ev.key === "r" || ev.key === "R") { $(".wk-replay").click(); ev.preventDefault(); }
    else if (ev.key === " ") { $(".wk-pause").click(); ev.preventDefault(); }
  });
  if ("IntersectionObserver" in window) new IntersectionObserver((es) => { inView = es.some((e) => e.isIntersecting); if (inView) { holdHeight(); if (framePending) frame(false); play(); } else stop(); }, { threshold: 0.05 }).observe(root);
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); else play(); });
  go(0, false);
}

function boot() {
  const reg = window.WALKS || {};
  document.querySelectorAll("[data-walk]").forEach((root) => { const w = reg[root.dataset.walk]; if (w && !root.dataset.mounted) { root.dataset.mounted = "1"; try { mount(root, w); } catch (e) { console.error("walk " + root.dataset.walk, e); } } });
}
/* deferred scripts run before DOMContentLoaded in file order, so boot now, and again once the data file has run */
boot(); document.addEventListener("DOMContentLoaded", boot); window.addEventListener("load", boot);
window.WALK = { boot };
})();
