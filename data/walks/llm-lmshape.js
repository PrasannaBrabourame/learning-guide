/* Walkthrough on the Shapes tab: four prompts of twelve tokens travel through a small model as one parcel of
   numbers. The label on the parcel (its shape) is rewritten at every stage: an axis appears, splits into heads,
   squares, and collapses to the last position. Then the trap (same shape, scrambled data) and where the weights live. */
(window.WALKS = window.WALKS || {})["llm-lmshape"] = (function () {
  const tok = ["blue", "teal", "violet", "amber"];
  const batch = { type: "cells", x: -6, y: 3, n: 48, cols: 12, cell: 7, tint: "blue", label: "4 prompts × 12 tokens", tags: [{ text: "[4, 12]", tone: "blue" }] };
  const emb = { type: "doc", x: -3, y: -6, pile: 3, lines: 6, s: 1.3, label: "Embedding table", tint: "violet" };
  const vec = { type: "stack", x: 5, y: -3, n: 8, max: 8, s: 1.5, tint: "teal", label: "One token: 512 numbers", tags: [{ text: "8 slices of 64", tone: "muted" }] };
  const heads = { type: "cells", x: 5, y: -3, n: 8, cols: 4, s: 1.4, fill: ["blue", "teal", "violet", "amber", "green", "rose", "orange", "sand"], glyphs: ["64", "64", "64", "64", "64", "64", "64", "64"], label: "8 heads × 64 numbers", tags: [{ text: "[4, 8, 12, 64]", tone: "violet", dy: -14 }] };
  const scores = { type: "cells", x: 14, y: 1, n: 144, cols: 12, cell: 5.5, tint: "amber", label: "12 × 12 scores, per head", tags: [{ text: "[4, 8, 12, 12]", tone: "amber" }] };
  const lastCol = (on) => Array.from({ length: 48 }, (_, i) => (i % 12 === 11 ? on : "slate"));
  const out = { type: "bar", x: 4, y: 0, v: 32000, max: 32000, h: 60, tint: "green", s: 1.1, label: "One score per vocabulary token", tags: [{ text: "32,000", tone: "green" }] };
  /* the split-into-heads trap: rows are heads 0 and 1, columns are positions 0 to 3; the colour is whose numbers sit there */
  const wrongFill = [0, 0, 1, 1, 2, 2, 3, 3].map((t, i) => ({ t: tok[t], g: "t" + t, state: t === i % 4 ? "" : "bad" }));
  const rightFill = [0, 1, 2, 3, 0, 1, 2, 3].map((t) => ({ t: tok[t], g: "t" + t, state: "good" }));
  const wrong = { type: "cells", x: 8, y: -8, n: 8, cols: 4, s: 1.35, fill: wrongFill, label: "Reshape only", tags: [{ text: "shape ✓, data scrambled", tone: "red", dy: -18 }] };
  const right = { type: "cells", x: 16, y: 0, n: 8, cols: 4, s: 1.35, fill: rightFill, label: "Reshape, then transpose", tags: [{ text: "shape ✓, data right", tone: "green", dy: -18 }] };
  const dept = (x, y, v, tint, label, text) => ({ type: "bar", x, y, v, max: 70, h: 62, ghost: true, w: 1.4, tint, label, tags: [{ text, tone: "muted" }] });
  const E = (v) => dept(-15, -6, v, "violet", "Embedding tables", v + "%");
  const At = (v) => dept(-11, -10, v, "teal", "Attention", v + "%");
  const M = (v) => dept(-7, -14, v, "amber", "Feed-forward (MLP)", v + "%");
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  return {
    title: "Four prompts, one parcel, and the label that keeps changing",
    summary: "Four prompts of twelve tokens go through a small model as one parcel of numbers. Watch its label (the shape) gain a hidden axis, split into heads, turn square, and end as a score for every word. Then see a shape that passes every check with the data scrambled, and where a model keeps its weights.",
    plain: "everything moving through a model is a block of numbers, and three numbers describe almost all of them: how many prompts travel together (batch), how many tokens each one has (sequence), and how many numbers stand for each token (hidden). This walk follows four prompts of twelve tokens through a small model and reads the label at every stage. Then it shows a split that keeps the right shape but scrambles the data, and how the stored weights divide between the model's parts as models grow.",
    reallife: "A parcel at a sorting depot. The same goods travel the whole way, but at each station they are repacked, and the label is rewritten to say how the box is now arranged: so many layers, so many rows, so many items in a row. Read the label wrongly and you unpack the wrong things, even though the box is exactly the size you expected.",
    startby: "Press Next and watch the tray of tokens and the label above it. Arrow keys work too.",
    terms: [
      ["shape", "the size of each side of a block of numbers, written as a list such as [4, 12, 512]"],
      ["batch", "how many separate prompts are processed together in one pass"],
      ["sequence", "how many tokens long each prompt is"],
      ["hidden", "how many numbers stand for each token inside the model; fixed by the model you chose"],
      ["token", "a piece of text, roughly a word or part of one, the unit the model reads"],
      ["token id", "a token's number in the vocabulary: a position in a list, with no meaning of its own"],
      ["vocabulary", "every token the model knows and could write"],
      ["embedding table", "the table that swaps each token id for a row of numbers"],
      ["attention", "the step where every token looks at the others to decide what matters"],
      ["head", "one of several copies of attention running side by side, each with its own slice of the numbers"],
      ["score", "a number saying how much one thing matches another, or how likely a token is to come next"],
      ["feed-forward (MLP)", "the part of each layer that works on every token alone; it holds most of the stored numbers"],
      ["reshape", "read the same numbers with different side lengths, without moving any of them"],
      ["transpose", "swap two sides of the block, which really moves the numbers"],
      ["parameter", "one stored number the model learned in training"],
      ["context window", "the most tokens the model can be handed at once"],
    ],
    metrics: [{ k: "shape", label: "The label (shape)" }, { k: "vals", label: "Numbers in the parcel" }, { k: "size", label: "Model" }],
    legend: [{ kind: "req", label: "the parcel moving on" }, { kind: "msg", label: "one token's numbers" }],
    goals: [
      { text: "The three numbers on every label: batch, sequence, hidden", step: 2 },
      { text: "Where a fourth number, heads, appears and goes", step: 3 },
      { text: "The one shape that grows with the square of the sequence", step: 4 },
      { text: "Why a shape check cannot prove the data is right", step: 6 },
      { text: "Where the weights live, small model against giant", step: 8 },
    ],
    steps: [
      {
        short: "Three numbers", chapter: "concept", title: "Four prompts, twelve tokens each",
        body: ["Four people send a prompt at the same moment, each twelve tokens long. To the model they are one parcel of token ids with a label on it: <b>[4, 12]</b>.", "The first number is the <b>batch</b>, the second the <b>sequence</b>. A third, the <b>hidden</b> width, joins them inside the model. Almost every value in the model carries these three on its label."],
        table: { head: ["Number", "Here", "Who sets it"], rows: [["Batch", "4", "how many conversations share one pass"], ["Sequence", "12", "your prompt, up to the context window"], ["Hidden", "512", "fixed by the model you chose"]] },
        metrics: { shape: "[4, 12]", vals: "48", size: "small" },
        focus: ["batch"],
        scene: { ents: { batch }, links: {}, flows: [] },
      },
      {
        short: "Hidden", chapter: "how", title: "The embedding adds the third number",
        body: ["A token id is only a position in the vocabulary. The <b>embedding table</b> swaps each one for a row of <b>512 numbers</b>, and the label grows a third side: [4, 12, 512].", "That hidden side now stays to the very end. It is the width everything else is measured against."],
        changes: ["+ Hidden side: 512 numbers for every token", "~ 48 numbers → 24,576"],
        metrics: { shape: "[4, 12, 512]", vals: "24,576", size: "small" },
        focus: ["batch", "emb", "vec"],
        scene: (p) => { p.ents.emb = emb; p.ents.vec = vec; p.ents.batch.tags = [{ text: "[4, 12, 512]", tone: "blue" }];
          p.links.a = L("batch", "emb", { style: "dashed", label: "look up", labelAt: 0.5 }); p.links.b = L("emb", "vec");
          p.flows = [{ route: ["a", "b"], kind: "msg", label: "id 4823", rate: 0.35, speed: 45 }]; return p; },
      },
      {
        short: "Heads", chapter: "how", title: "Split into heads: a fourth number",
        body: ["Attention runs several copies side by side, called <b>heads</b>. The 512 numbers are cut into <b>8 heads of 64</b>, and the head side moves in front of the sequence: [4, 8, 12, 64].", "Moving it keeps each head's numbers together in memory, one tidy block to work on. After attention the heads fold back into [4, 12, 512]."],
        changes: ["~ 512 numbers → 8 heads × 64", "+ A fourth number on the label: heads"],
        metrics: { shape: "[4, 8, 12, 64]", vals: "24,576", size: "small" },
        focus: ["heads"],
        scene: (p) => { delete p.ents.vec; p.ents.heads = heads; p.links.a = L("batch", "emb", { style: "dashed" }); p.links.b = L("emb", "heads"); p.links.c = L("batch", "heads");
          p.flows = [{ route: ["c"], kind: "req", label: "split", rate: 0.3, speed: 40 }]; return p; },
      },
      {
        short: "The square", chapter: "problem", title: "The one shape that grows with the square",
        body: ["Inside each head, every token is scored against every token: <b>12 × 12</b> scores, and the label reads [4, 8, 12, 12].", "Every other stage grows in step with the sequence. This one grows with its <b>square</b>, per head. Double the context and this block of scores quadruples, which is why long context was hard."],
        callout: { kind: "warn", text: "Twelve tokens make 144 scores per head. The tray is square because every token meets every token." },
        metrics: { shape: { v: "[4, 8, 12, 12]", tone: "amber" }, vals: "4,608", size: "small" },
        focus: ["heads", "scores"],
        scene: (p) => { p.ents.scores = scores; p.links.d = L("heads", "scores");
          p.flows = [{ route: ["d"], kind: "req", rate: 0.6, speed: 50 }]; return p; },
      },
      {
        short: "Last position", chapter: "how", title: "A score for every word, and only the last one is used",
        body: ["The heads fold back, and the <b>feed-forward</b> step widens each token to 2,048 numbers and back. Most of the model's stored numbers live there.", "Then every position gets a score for each of the <b>32,000</b> tokens in the vocabulary: [4, 12, 32,000]. When writing a reply, only the <b>last position</b> is used. The other eleven are worked out and thrown away."],
        table: { head: ["Stage", "Label", "Numbers"], rows: [["Heads folded back", "[4, 12, 512]", "24,576"], ["Feed-forward", "[4, 12, 2,048]", "98,304"], ["Scores out", "[4, 12, 32,000]", "1.5 million"]] },
        metrics: { shape: { v: "[4, 12, 32,000]", tone: "green" }, vals: "1.5 million", size: "small" },
        focus: ["batch", "out"],
        scene: (p) => { delete p.ents.scores; delete p.links.d; delete p.links.c;
          delete p.ents.heads; delete p.links.b;
          p.ents.batch = Object.assign({}, batch, { fill: lastCol("green"), tags: [{ text: "[4, 12, 32,000]", tone: "green" }, { text: "only the last column is used", tone: "muted" }] });
          p.ents.out = out; p.links.o = L([-1.3, 3], "out");
          p.flows = [{ route: ["o"], kind: "msg", label: "next token?", rate: 0.35, speed: 40 }]; return p; },
      },
      {
        short: "Same shape", chapter: "problem", title: "Right shape, scrambled data",
        body: ["The split into heads can be written two ways that give <b>the same shape</b>. Rows here are the two heads, columns the four positions, and the colour is whose numbers sit there.", "<b>Reshape only</b> hands head 0 the first two tokens whole and head 1 the last two. Reshape then <b>transpose</b> gives each head its own slice of every token. Both pass the shape check, neither raises an error."],
        pair: [{ title: "Reshape only", text: "Each head sees a slice of the sentence, not of each token. The model trains, and is quietly worse." }, { title: "Reshape, then transpose", text: "Every head sees every token, each its own slice of the numbers. That is what heads are meant to get.", tone: "green" }],
        callout: { kind: "idea", text: "A shape check proves the sides are the right size. It proves nothing about what the numbers mean." },
        metrics: { shape: "[B, 2, 4, 4], twice", vals: "same", size: "small" },
        focus: ["wrong", "right"],
        scene: (p) => { for (const k of ["out"]) delete p.ents[k]; delete p.links.o; p.ents.batch = Object.assign({}, batch, { tags: [] });
          p.ents.wrong = wrong; p.ents.right = right; p.flows = []; return p; },
      },
      {
        short: "Small model", chapter: "insight", title: "Where the weights live: the small model",
        body: ["A model is mostly a warehouse of stored numbers, its <b>parameters</b>. In the 124-million-parameter classic, the <b>embedding tables</b> are almost a third of it.", "A third of the warehouse is just the dictionary, one row per vocabulary entry, before any thinking machinery at all."],
        table: { head: ["Part", "Share at 124M"], rows: [["Embedding tables", "31.6%"], ["Attention", "22.8%"], ["Feed-forward (MLP)", "45.5%"]] },
        callout: { kind: "tip", text: "The stored weights outweigh one full-length request's working numbers by about 7 times, so one more user barely touches memory." },
        metrics: { shape: "–", vals: "–", size: "124 million" },
        focus: ["e", "a", "m"],
        scene: (p) => { delete p.ents.wrong; delete p.ents.right; p.ents.e = E(31.6); p.ents.a = At(22.8); p.ents.m = M(45.5); return p; },
      },
      {
        short: "Giant", chapter: "insight", title: "Same recipe at 175 billion",
        body: ["Same dictionary, now <b>0.4%</b> of the model. The vocabulary never grew; the blocks did. Two thirds of the giant is <b>feed-forward</b> weight.", "When people say scaling bought capability, this is where the buying happened. It is also why shrinking and serving costs are about the blocks, not the dictionary."],
        changes: ["~ Embedding tables: 31.6% → 0.4%", "~ Attention: 22.8% → 33.2%", "~ Feed-forward: 45.5% → 66.4%"],
        metrics: { shape: "–", vals: "–", size: { v: "175 billion", tone: "amber" } },
        focus: ["e", "a", "m"],
        scene: (p) => { p.ents.e = E(0.4); p.ents.a = At(33.2); p.ents.m = M(66.4); return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Three numbers label almost everything: <b>batch</b>, <b>sequence</b>, <b>hidden</b>.", "Inside attention the hidden side splits into <b>heads</b>, then folds back.", "The scores are <b>square</b>: double the sequence and they quadruple.", "Out comes a score for every vocabulary token, and only the <b>last position</b> is used.", "<b>Same shape is not same data.</b> Reshape alone scrambles the heads.", "At scale the <b>feed-forward</b> weights are two thirds of the model."],
        metrics: { shape: "[batch, sequence, hidden]", vals: "–", size: "–" },
        frame: "all",
        scene: (p) => { p.ents.batch = Object.assign({}, batch); p.ents.heads = Object.assign({}, heads, { tags: [] }); p.links.b = L("emb", "heads"); p.ents.wrong = Object.assign({}, wrong, { tags: [] }); p.ents.right = Object.assign({}, right, { tags: [] }); return p; },
      },
    ],
  };
})();
