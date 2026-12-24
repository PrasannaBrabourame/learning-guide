/* Walkthrough on the Quantisation tab: a 70B model stored at 16, 8, 4 and 2 bits a weight. Watch the size, the cards
   it needs and the decode speed, then see two 4-bit versions behave completely differently because of a few outlier
   weights, and where the curve bends. Quality figures are the tab's illustrative perplexity changes. */
(window.WALKS = window.WALKS || {})["llm-lmquant"] = (function () {
  const size = (gb, tone) => ({ type: "bar", x: -7.8, y: 5, s: 1.3, v: gb, max: 140, h: 60, ghost: true, tint: tone || "violet", label: "Weights in memory", tags: [{ text: gb + " GB", tone: tone === "red" ? "red" : "violet" }] });
  const chip = (x, y, on, label) => Object.assign({ type: "chip", x, y, s: 0.9, glyph: "80", tint: on ? "slate" : "paper" }, on ? {} : { state: "dim" }, label ? { label } : {});
  const cards = (n) => ({ c1: chip(-7.1, -5.65, n >= 1), c2: chip(-4.1, -8.6, n >= 2, "80 GB cards"), c3: chip(-1.1, -11.6, n >= 3) });
  const speed = (x) => ({ type: "bar", x: 7.8, y: 0.7, s: 1.2, v: x, max: 8, h: 56, ghost: true, tint: "green", label: "Decode speed", tags: [{ text: "about " + x.toFixed(1) + "×", tone: "green" }] });
  /* a tray of weights: three outliers carry outsized influence */
  const OUT = [6, 19, 33];
  const tray = (mode) => ({ type: "cells", x: 4.2, y: 8.5, n: 40, cols: 8, cell: 5, label: "40 weights, 3 outliers",
    fill: Array.from({ length: 40 }, (_, i) => (OUT.includes(i) ? { t: "orange", state: mode === "naive" ? "bad" : mode === "kept" ? "good" : "lit" } : mode === "naive" ? "sand" : "blue")),
    tags: mode === "naive" ? [{ text: "outliers rounded blindly", tone: "red", dy: -45 }] : mode === "kept" ? [{ text: "outliers protected", tone: "green", dy: -45 }] : [] });
  const qual = (v, tag, bad) => ({ type: "bar", x: 11.3, y: -2.8, s: 1.2, v, max: 6.5, h: 56, ghost: true, tint: bad ? "red" : "green", label: "Quality cost", tags: [{ text: tag, tone: bad ? "red" : "green" }] });
  return {
    title: "Same weights, fewer bits each",
    summary: "Store a 70-billion-weight model in 16, 8, 4 and then 2 bits a weight. Watch it shrink from three cards to one and speed up, then see two 4-bit versions behave completely differently because of a few weights that matter far more than the rest.",
    plain: "every weight in a model is a number, and you choose how precisely to store it. Fewer bits each means a smaller model, and because writing a reply is limited by how fast the weights can be read, a faster one too. Rounding costs surprisingly little quality, as long as the rounding is done with care for the few weights that matter most. This walk shrinks one large model step by step and finds where it stops paying.",
    reallife: "Packing for a long trip in a smaller bag. Folding things tightly costs nothing; rolling them is nearly as good. Squash everything flat and the delicate things break, unless you wrap those few first.",
    startby: "Press Next and watch the size, the cards and the speed change. Arrow keys work too.",
    terms: [
      ["weight", "one learnt number inside the model"],
      ["bit", "the smallest unit of computer memory: a 0 or a 1"],
      ["byte", "eight bits, the unit memory is counted in"],
      ["16-bit", "storing each weight in 16 bits, two bytes: the usual unrounded format"],
      ["70B", "seventy billion weights"],
      ["GB", "gigabyte: a billion bytes"],
      ["card", "the graphics card that holds and runs the model; 80 GB each here, 15% kept free"],
      ["quantisation", "storing each weight in fewer bits"],
      ["decode", "writing the answer one token at a time"],
      ["memory-bound", "limited by how fast bytes can be read, not by arithmetic"],
      ["perplexity", "a standard quality measure; lower is better, so a rise is a cost"],
      ["outlier", "a weight far larger than the rest, which rounding damages"],
      ["naive rounding", "rounding every weight to the nearest value, with no care for which ones matter"],
      ["round-to-nearest", "another name for naive rounding"],
      ["GPTQ", "a 4-bit method that rounds one layer at a time and corrects for each rounding using a small sample of text"],
      ["AWQ", "a method that finds the weights that matter most and protects them by scaling"],
      ["calibration sample", "a small sample of real text used to decide how to round"],
      ["layer", "one block of the model"],
      ["scaling", "multiplying a group of weights up before rounding so less detail is lost"],
      ["GGUF k-quants", "a file format that uses different bit widths for different parts of one model"],
      ["tensor", "one table of weights inside the model"],
      ["CPU", "a computer's main processor"],
      ["GPU", "a graphics processor, the chip on the card"],
    ],
    metrics: [{ k: "size", label: "Weights" }, { k: "speed", label: "Decode speed" }, { k: "q", label: "Quality cost" }],
    legend: [],
    goals: [
      { text: "What fewer bits do to size and speed", step: 3 },
      { text: "Why two 4-bit versions can differ so much", step: 6 },
      { text: "Where shrinking stops paying", step: 7 },
    ],
    steps: [
      {
        short: "16 bits", chapter: "concept", title: "A weight is a number; choose its precision",
        body: ["Every weight is a number, and you choose how precisely to store it. <b>16 bits</b>, two bytes, is the usual default.", "At 16 bits a <b>70B</b> model is 140 GB. Keeping 15% of each 80 GB card free, that needs <b>3 cards</b>."],
        metrics: { size: "140 GB", speed: "1.0×", q: "baseline" },
        focus: ["W", "c1", "c2", "c3"],
        scene: { ents: Object.assign({ W: size(140) }, cards(3)), links: {}, flows: [] },
      },
      {
        short: "8 bits", chapter: "how", title: "Eight bits: half the size, close to free",
        body: ["Store each weight in <b>8 bits</b> and the model halves: 70 GB, <b>2 cards</b>.", "Quality barely moves: perplexity rises by 0.10, a change most tests cannot detect. The weights were approximations to begin with."],
        changes: ["~ Weights: 140 GB → 70 GB", "- One card"],
        metrics: { size: "70 GB", speed: "2.0×", q: { v: "+0.10", tone: "green" } },
        focus: ["W", "c1", "c2", "c3", "Q"],
        scene: (p) => { p.ents.W = size(70); Object.assign(p.ents, cards(2)); p.ents.Q = qual(0.1, "+0.10"); return p; },
      },
      {
        short: "Speed", chapter: "insight", title: "Fewer bytes also means faster",
        body: ["Writing one token at a time is <b>memory-bound</b>: the limit is how fast the weights can be read, not how fast they are multiplied.", "So half the bytes is roughly <b>twice the speed</b>. Quantisation speeds a model up, and saves space as a bonus."],
        metrics: { size: "70 GB", speed: { v: "2.0×", tone: "green" }, q: "+0.10" },
        focus: ["W", "S", "Q"],
        scene: (p) => { p.ents.S = speed(2); return p; },
      },
      {
        short: "4 bits", chapter: "technique", title: "Four bits: a quarter, on one card",
        body: ["At <b>4 bits</b> with GPTQ, the 70B model is 35 GB. It fits on <b>one card</b> and decodes about 4 times faster.", "Quality costs a little: perplexity up by 0.40. This is the workhorse that makes a 70B model servable at all on smaller hardware."],
        table: { head: ["Bits a weight", "Size and cards", "Speed"], rows: [["16", "140 GB, 3 cards", "1.0×"], ["8", "70 GB, 2 cards", "2.0×"], ["4", "35 GB, 1 card", "4.0×"]] },
        metrics: { size: "35 GB", speed: { v: "4.0×", tone: "green" }, q: "+0.40" },
        focus: ["W", "S", "Q", "c1", "c2", "c3"],
        scene: (p) => { p.ents.W = size(35); Object.assign(p.ents, cards(1)); p.ents.S = speed(4); p.ents.Q = qual(0.4, "+0.40"); return p; },
      },
      {
        short: "Naive", chapter: "problem", title: "Same 4 bits, rounded naively",
        body: ["Now round every weight to the nearest 4-bit value with no care. Same size, same speed, but perplexity rises by <b>2.80</b>, not 0.40.", "The difference is <b>outliers</b>: a few weights far larger than the rest, with outsized influence on the output. Naive rounding is blind to them."],
        pair: [{ title: "4-bit, GPTQ", text: "35 GB, +0.40", tone: "green" }, { title: "4-bit, naive", text: "35 GB, +2.80", tone: "red" }],
        metrics: { size: "35 GB", speed: "4.0×", q: { v: "+2.80", tone: "red" } },
        focus: ["T", "Q"],
        scene: (p) => { p.ents.T = tray("naive"); p.ents.Q = qual(2.8, "+2.80, naive", true); return p; },
      },
      {
        short: "Protect", chapter: "technique", title: "Good methods protect the weights that matter",
        body: ["<b>GPTQ</b> rounds layer by layer, using a small sample of real text to nudge the weights not yet rounded. <b>AWQ</b> finds the weights that matter most and protects them by scaling.", "GPTQ lands at +0.40 and AWQ at +0.35. Bit width alone tells you almost nothing; the method is what counts."],
        table: { head: ["Method", "How it rounds", "Where you meet it"], rows: [["round-to-nearest", "every weight alike", "the baseline"], ["GPTQ", "layer by layer, with a calibration sample", "4-bit serving on GPUs"], ["AWQ", "protects the weights that matter, by scaling", "4-bit; often better at very low bits"], ["GGUF k-quants", "different bit widths for different tensors", "laptops and CPUs"]] },
        metrics: { size: "35 GB", speed: "4.0×", q: { v: "+0.35 with AWQ", tone: "green" } },
        focus: ["T", "Q"],
        scene: (p) => { p.ents.T = tray("kept"); p.ents.Q = qual(0.35, "+0.35, AWQ"); return p; },
      },
      {
        short: "2 bits", chapter: "tradeoff", title: "Two bits: past the bend",
        body: ["At <b>2 bits</b> each weight has only four possible values. The model is 17.5 GB and about 8 times faster, but perplexity rises by <b>6.50</b>.", "Past the bend, a <b>smaller model at 4 bits</b> usually serves you better than a big one at 2."],
        callout: { kind: "tip", text: "These quality figures are illustrative. The order and the size of the gaps hold; measure the exact numbers on your own work." },
        metrics: { size: "17.5 GB", speed: "8.0×", q: { v: "+6.50", tone: "red" } },
        focus: ["W", "S", "Q"],
        scene: (p) => { p.ents.W = size(17.5, "red"); p.ents.S = speed(8); p.ents.Q = qual(6.5, "+6.50", true); p.ents.T = Object.assign(tray("kept"), { state: "dim" }); return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A weight is a number; <b>fewer bits</b> each makes the model half the size at 8 bits, a quarter at 4.", "Decoding is <b>memory-bound</b>, so fewer bytes also means faster tokens.", "<b>8-bit</b> is close to free; <b>4-bit</b> with a good method fits a 70B model on one card.", "<b>Outliers</b> matter most: naive rounding wrecks them, GPTQ and AWQ protect them.", "At <b>2 bits</b> you are past the bend: a smaller model at 4 bits wins."],
        metrics: { size: "35 GB", speed: "4.0×", q: "+0.40" },
        frame: "all",
        scene: (p) => { p.ents.W = size(35); p.ents.S = speed(4); p.ents.T = tray("kept"); p.ents.Q = qual(0.4, "+0.40"); return p; },
      },
    ],
  };
})();
