/* Walkthrough on the Start here tab: one product photo, a table that cannot hold it, and a line of three inspectors that can.
   Steps 2 and 3 quote the nudge simulation below the walk (37 of 75 against 75 of 75; the tallies 19, 60, 72 and so on).
   Step 6 ends on the answer 0.7, which is where the blame walkthrough on the next-but-one tab begins.
   The photos and the edge picture are worked out here the same way the tab's simulations work them out. */
(window.WALKS = window.WALKS || {}).dl = (function () {
  const ART = { shoe: ["......", "...##.", "...##.", "..###.", "######", "######"], shirt: ["##..##", "######", "######", ".####.", ".####.", ".####."] };
  const photo = (name, dx) => { const g = Array.from({ length: 10 }, () => Array(10).fill(0)); ART[name].forEach((row, r) => { for (let c = 0; c < 6; c++) if (row[c] === "#" && 2 + c + dx < 10) g[2 + r][2 + c + dx] = 1; }); return g; };
  const pad = (g) => { const n = g.length, o = Array.from({ length: n + 2 }, () => Array(n + 2).fill(0)); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) o[y + 1][x + 1] = g[y][x]; return o; };
  const conv = (g, k) => { const n = g.length - 2, o = []; for (let y = 0; y < n; y++) { o.push([]); for (let x = 0; x < n; x++) { let s = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) s += g[y + i][x + j] * k[i][j]; o[y].push(s); } } return o; };
  /* inspector 1's notes: every square where the window finds a dark square beside a light one, upright or flat
     (the twelve by twelve map's outer ring is empty for the shoe, so the picture keeps the photo's own 10 by 10 shape) */
  const UP = [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]], FLAT = [[-1, -1, -1], [0, 0, 0], [1, 1, 1]];
  const edges = (g) => { const u = conv(pad(pad(g)), UP), f = conv(pad(pad(g)), FLAT), o = []; for (let y = 1; y <= 10; y++) for (let x = 1; x <= 10; x++) o.push(u[y][x] || f[y][x] ? "amber" : null); return o; };
  const inked = (g) => g.flat().map((v) => (v ? "blue" : null));

  const team = { type: "crowd", n: 3, x: -3.5, y: 23.3, label: "The team of three", tint: "sand", s: 0.8 };
  const pile = { type: "stack", n: 10, x: -21.2, y: 7.1, label: "4,000 photos", tint: "slate", s: 1.2 };
  const table = { type: "block", x: -9.9, y: -7.1, label: "A table model", glyph: "rows", tint: "amber" };
  const pic = { type: "cells", n: 100, cols: 10, x: -7.1, y: 7.1, s: 0.7, label: "The shirt, nudged 2 squares right", fill: inked(photo("shirt", 2)) };
  const score = { type: "bar", x: -21.2, y: -4.2, v: 37, max: 75, h: 50, ghost: true, label: "Nudged photos right", tint: "teal" };
  const tallies = { type: "doc", x: 6.4, y: 19.1, lines: 3, label: "Three hand-made columns", tint: "amber", s: 1.3 };
  const i1 = { type: "block", x: -9.9, y: -7.1, label: "Inspector 1", glyph: "edge", tint: "teal", s: 0.9 };
  const edgeMap = { type: "cells", n: 100, cols: 10, x: 3.5, y: -3.5, s: 0.7, label: "Inspector 1's notes: edges", fill: edges(photo("shoe", 0)) };
  const i2 = { type: "block", x: 0, y: -17, label: "Inspector 2", glyph: "part", tint: "blue", s: 0.9 };
  const i3 = { type: "block", x: 16.3, y: -4.9, label: "Inspector 3", glyph: "name", tint: "violet", s: 0.9 };
  const sure = { type: "bar", x: 10.6, y: -19, v: 0.7, max: 1, h: 50, ghost: true, label: "Shoe: how sure", tint: "violet" };
  const learned = { type: "layers", x: 2.8, y: 25.4, label: "What real networks learn", items: [{ text: "whole objects", tint: "violet" }, { text: "textures, parts", tint: "blue" }, { text: "edges, colour changes", tint: "teal" }] };
  const gpu = { type: "chip", x: 15.5, y: 9.9, label: "A graphics chip", glyph: "GPU", tint: "slate", s: 1.1 };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const tag = (e, text, tone) => Object.assign({}, e, { tags: [{ text, tone }] });
  const tags = (e, list) => Object.assign({}, e, { tags: list.map(([text, tone]) => ({ text, tone })) });
  const line = { p1: L("pic", "i1"), e1: L("i1", "edge"), e2: L("edge", "i2"), e3: L("i2", "i3", { label: "shape notes", labelAt: 0.6 }), e4: L("i3", "sure") };
  return {
    title: "One photo down the line of inspectors",
    summary: "The shop's photos will not fit in a table, and nobody can write the columns by hand. Follow one photo down a line of three inspectors that work the columns out for themselves.",
    plain: "the shop has four thousand product photos and nobody to label them. A model that learns from a table is tried first and fails, because a photo moved two squares sideways is a different row. Hand-made columns fix that, but only for drawings this simple. This walk then sends one photo down a line of three inspectors, each reading the notes of the one before, and shows what each one writes down.",
    reallife: "A factory line that checks parcels. The first worker only feels for corners. The second reads those notes and decides box, tube or bag. The third reads that and writes the product name. No worker sees the whole job, and nobody gave them a rule book: they learned their part by being corrected.",
    startby: "Press Next to follow one photo from the pile to an answer. Arrow keys work too.",
    terms: [
      ["pixel", "one small square of a photo; these photos are 10 squares by 10, each inked or blank"],
      ["row", "one line of a table: one example, with a value in every column"],
      ["feature", "a measured property that helps to tell examples apart, such as how many edges a photo has"],
      ["edge", "a place where an inked square sits next to a blank one"],
      ["layer", "one inspector: a row of small adding machines that all read the same notes"],
      ["neural network", "the whole line of layers, each passing its notes to the next"],
      ["weight", "one adjustable number inside a layer; an inspector's habits are its weights"],
      ["deep", "having many layers one after another"],
      ["labelled example", "a photo together with the right answer for it"],
      ["GPU", "graphics processing unit: a chip that does thousands of small sums at once"],
    ],
    metrics: [{ k: "cols", label: "Who chooses what to look at" }, { k: "nudge", label: "Right on 75 nudged photos" }, { k: "ans", label: "The line's answer" }],
    legend: [{ kind: "req", label: "a photo and its notes moving forward" }, { kind: "bad", label: "a wrong match" }, { kind: "write", label: "a hand-made column" }, { kind: "msg", label: "a correction going back" }],
    goals: [
      { text: "Why a photo will not fit in a table", step: 2 },
      { text: "What a feature is, and why hand-made ones run out", step: 3 },
      { text: "What each layer in the line writes down", step: 6 },
      { text: "What learning its own features costs", step: 8 },
    ],
    steps: [
      {
        short: "The pile", chapter: "problem", title: "Four thousand photos and three people",
        body: ["The shop sells shoes, shirts and bags. Suppliers and customers send photos faster than the <b>team of three</b> can sort them, and <b>four thousand</b> are waiting without a label.", "The team already has a <b>model that learns from tables</b> of orders. The obvious first move is to give it the photos."],
        metrics: { cols: "nobody yet", nudge: "not tried", ans: null },
        focus: ["team", "pile", "table"],
        scene: { ents: { team, pile: tag(pile, "no labels", "amber"), table: tag(table, "built for orders", "muted") }, links: { t: L("team", "pile", { style: "dashed", label: "sort by hand?" }) }, flows: [] },
      },
      {
        short: "As a table", chapter: "problem", title: "A photo as a row in a table",
        body: ["A photo of 10 squares by 10 becomes a row with <b>100 columns</b>, one per square. The model stores one tidy photo of each product and names a new photo after the stored one it agrees with on most squares.", "Now the shirt arrives two squares to the right. It agrees with the stored shoe on 77 squares and with the stored shirt on only 72, so the model calls a shirt a shoe. Across 75 nudged photos it is right on <b>37</b>."],
        table: { head: ["Nudged shirt against", "Squares that agree"], rows: [["Stored shoe", "77 of 100"], ["Stored shirt", "72 of 100"], ["Stored bag", "74 of 100"]] },
        callout: { kind: "warn", text: "To a table, the same shirt two squares to the right is a different row. Position is not what a product is." },
        changes: ["+ 100 columns, one per square", "- Right on only 37 of 75 nudged photos"],
        metrics: { cols: "nobody: raw squares", nudge: { v: "37 of 75", tone: "red" }, ans: { v: "shirt called a shoe", tone: "red" } },
        focus: ["pic", "table", "score"],
        scene: (p) => { p.ents.pic = pic; p.ents.table = tags(table, [["says shoe: wrong", "red"], ["100 columns", "amber"]]); p.ents.score = tag(score, "37 of 75", "red");
          delete p.links.t; p.links.pp = L("pile", "pic"); p.links.pt = L("pic", "table"); p.links.ts = L("table", "score");
          p.flows = [{ route: ["pt"], kind: "bad", label: "shirt", rate: 0.5, speed: 60 }]; return p; },
      },
      {
        short: "By hand", chapter: "technique", title: "Columns made by hand",
        body: ["Someone on the team invents three better columns: how much ink, how many upright edges, how many flat edges. Those are <b>features</b>.", "The tallies do not change when the product moves, so the same model is now right on <b>75 of 75</b>. But a person had to think of them, and they only work because these drawings are so simple."],
        table: { head: ["Product", "Ink", "Upright, flat edges"], rows: [["Shoe", "19", "60, 72"], ["Shirt", "28", "84, 72"], ["Bag", "30", "72, 72"]] },
        callout: { kind: "idea", text: "Good features make the problem easy. For real photos, speech and text, nobody knows how to write them down." },
        changes: ["+ Three hand-made features", "~ Right on nudged photos: 37 to 75 of 75", "- A person has to invent every feature"],
        metrics: { cols: { v: "a person, by hand", tone: "amber" }, nudge: { v: "75 of 75", tone: "green" }, ans: "shirt" },
        focus: ["team", "tallies", "table", "score"],
        scene: (p) => { p.ents.tallies = tag(tallies, "ink, upright, flat", "amber"); p.ents.table = tags(table, [["says shirt: right", "green"], ["3 columns", "green"]]);
          p.ents.score = tag(Object.assign({}, score, { v: 75 }), "75 of 75", "green");
          p.links.tt = L("team", "tallies", { label: "invents" }); p.links.td = L("tallies", "table");
          p.flows = [{ route: ["tt", "td"], kind: "write", rate: 0.4, speed: 60 }, { route: ["pt"], label: "shirt", rate: 0.5, speed: 60 }]; return p; },
      },
      {
        short: "Edges", chapter: "technique", title: "The first inspector notices edges",
        body: ["Replace the person with a <b>line of inspectors</b>. The first slides a small window across the photo and asks one question at every position: is there an <b>edge</b> here, a dark square beside a light one?", "It writes its answers as a new picture the same shape as the photo. For the shoe, the upright edges add up to 60 and the flat ones to 72: the same tallies the person invented, found by sliding one small pattern."],
        table: { head: ["The shoe", "Found by inspector 1", "Invented by the person"], rows: [["Upright edges", "60", "60"], ["Flat edges", "72", "72"]] },
        changes: ["+ Inspector 1: a small window slid across the photo", "- The person and the hand-made columns"],
        metrics: { cols: "the first layer", nudge: "75 of 75", ans: null },
        focus: ["pic", "i1", "edge"],
        scene: (p) => { ["team", "tallies", "table"].forEach((k) => delete p.ents[k]); p.links = { pp: p.links.pp, p1: line.p1, e1: line.e1 };
          p.ents.pile = pile; p.ents.pic = Object.assign({}, pic, { label: "The shoe photo, 10 by 10", fill: inked(photo("shoe", 0)) });
          p.ents.i1 = tag(i1, "edges found", "green"); p.ents.edge = tag(edgeMap, "upright 60, flat 72", "amber");
          p.flows = [{ route: ["p1", "e1"], rate: 0.5, speed: 60 }]; return p; },
      },
      {
        short: "Shapes", chapter: "technique", title: "The second inspector reads the edge notes",
        body: ["The second inspector never sees the photo. It reads only the <b>edge notes</b> and looks for combinations: two long flat edges close together make a sole, two upright edges with a gap make a strap.", "This is the whole reason for <b>depth</b>. Each layer works on something simpler than the raw photo, because the layer before has already tidied it."],
        table: { head: ["Inspector 2 looks for", "And writes"], rows: [["Two flat edges, close together", "a sole"], ["An upright pair with a gap", "a strap"], ["A wide top, a narrow body", "a collar"]] },
        callout: { kind: "idea", text: "A deep network does not solve one hard problem. It solves several easy ones in a row." },
        changes: ["+ Inspector 2: reads edge notes, writes shape notes"],
        metrics: { cols: "the first two layers", nudge: "75 of 75", ans: null },
        focus: ["edge", "i2"],
        scene: (p) => { p.ents.i1 = tag(i1, "edges", "muted"); p.ents.i2 = tag(i2, "shapes found", "green"); p.links.e2 = line.e2;
          p.flows = [{ route: ["p1", "e1", "e2"], rate: 0.5, speed: 60 }]; return p; },
      },
      {
        short: "A name", chapter: "solution", title: "The last inspector names the product",
        body: ["The third inspector reads the shape notes and gives one number between 0 and 1 for each product. For this photo it says <b>shoe, 0.7</b>, where a perfect answer would be 1.", "That <b>gap of 0.3</b> is not a failure. It is the signal the line learns from, and the Blame flows backward tab follows it back down the line sum by sum."],
        table: { head: ["Inspector 3 reads", "Note"], rows: [["A sole", "yes"], ["A strap", "no"], ["A collar", "no"], ["So it says", "shoe, 0.7 of a perfect 1"]] },
        changes: ["+ Inspector 3: shape notes in, a name out", "~ Answer 0.7 where 1 was wanted"],
        metrics: { cols: "all three layers", nudge: "75 of 75", ans: { v: "shoe, 0.7 sure", tone: "amber" } },
        focus: ["i2", "i3", "sure"],
        scene: (p) => { p.ents.i2 = tags(i2, [["collar: no", "muted"], ["strap: no", "muted"], ["sole: yes", "green"]]); p.ents.i3 = tag(i3, "a name", "green");
          p.ents.sure = tag(sure, "0.7: a gap of 0.3", "amber"); p.links.e3 = line.e3; p.links.e4 = line.e4;
          p.flows = [{ route: ["p1", "e1", "e2", "e3", "e4"], rate: 0.5, speed: 60 }]; return p; },
      },
      {
        short: "No rule book", chapter: "insight", title: "Nobody told them what to look for",
        body: ["Nobody programmed the first inspector to find edges. Every inspector starts with <b>random habits</b>, and thousands of corrected answers shape them.", "Train a network on real photos and the first layer nearly always becomes edge and colour detectors, the middle layers textures and parts, the last ones whole objects. The <b>features are learned</b>, which is what the lab's title means."],
        callout: { kind: "tip", text: "Machine learning learns the answer from features. Deep learning learns the features too." },
        changes: ["+ Corrections flow back down the line", "~ Every inspector's habits are learned, not written"],
        metrics: { cols: { v: "the line itself", tone: "green" }, nudge: "75 of 75", ans: "shoe, 0.7 sure" },
        focus: ["i1", "i2", "i3", "learned"],
        scene: (p) => { p.ents.i1 = tag(i1, "learned: edges", "violet"); p.ents.i2 = tag(i2, "learned: parts", "violet"); p.ents.i3 = tag(i3, "learned: names", "violet");
          p.ents.learned = learned; p.flows = [{ route: ["p1", "e1", "e2", "e3", "e4"], rate: 0.4, speed: 60 }, { route: ["e1", "e2", "e3", "e4"], kind: "msg", label: "correction", reverse: true, rate: 0.35, speed: 55 }]; return p; },
      },
      {
        short: "The price", chapter: "tradeoff", title: "What learning your own features costs",
        body: ["A line that works out its own features needs far more corrected examples than three hand-made tallies did: <b>thousands of labelled photos</b>, not dozens.", "It needs a <b>graphics chip</b>, a GPU, to do the sums in reasonable time. And it cannot explain itself: the tallies were three numbers a person could read, the line is <b>millions of weights</b>."],
        table: { head: ["The price", "What it means"], rows: [["Data", "thousands of labelled photos, not dozens"], ["Computing", "a graphics chip, a GPU, for the sums"], ["Explanation", "millions of weights, not three readable tallies"]] },
        callout: { kind: "warn", text: "If the data already has good columns, as a table of orders does, a simpler model is usually cheaper and just as good." },
        changes: ["- Thousands of labelled examples", "- Hours on a graphics chip", "- Hard to say why it answered"],
        metrics: { cols: "the line itself", nudge: "75 of 75", ans: "shoe, 0.7 sure" },
        focus: ["pile", "gpu", "i2"],
        scene: (p) => { p.ents.pile = tag(pile, "thousands, labelled", "amber"); p.ents.gpu = tag(gpu, "does the sums", "muted");
          p.ents.i2 = tags(i2, [["millions of weights", "amber"], ["learned: parts", "violet"]]); p.links.g = L("gpu", "edge", { style: "dashed" }); p.flows = []; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "What to keep",
        body: ["The tabs that follow open the line up: why it needs more than one inspector, how the blame travels back, and what the inspectors built for photos and for sentences do."],
        metrics: { cols: { v: "the line itself", tone: "green" }, nudge: { v: "75 of 75", tone: "green" }, ans: "shoe, 0.7 sure" },
        recap: ["A photo as raw squares fails the moment the product moves: <b>37 of 75</b>.", "Features fix it: <b>75 of 75</b>. Somebody has to supply them.", "A deep network is a <b>line of layers</b>, each reading the notes of the one before.", "The layers <b>learn their own features</b>: edges, then parts, then things.", "The price is <b>data, computing and explanation</b>."],
        frame: "all",
        scene: (p) => { p.ents.i2 = tag(i2, "learned: parts", "violet"); p.ents.gpu = gpu;
          p.flows = [{ route: ["p1", "e1", "e2", "e3", "e4"], rate: 0.4, speed: 60 }]; return p; },
      },
    ],
  };
})();
