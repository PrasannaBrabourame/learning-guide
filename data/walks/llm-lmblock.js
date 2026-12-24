/* Walkthrough on The block tab: a model is one block (attention, then feed-forward, each with add back and normalise)
   stacked dozens of times. Most weights sit in feed-forward. Take add back out and training stops; switch off the
   volume knob (normalise) and the signal compounds until it is noise. Mechanisms versus capacity. */
(window.WALKS = window.WALKS || {})["llm-lmblock"] = (function () {
  const PARTS = [["add back", "amber"], ["feed-forward: each token alone", "teal"], ["normalise", "slate"], ["add back", "amber"], ["attention: tokens mix", "violet"], ["normalise", "slate"]];
  const tower = (items) => ({ type: "layers", x: 0, y: 0, s: 1.1, size: 46, h: 8.5, taper: 1, items, label: "One block" });
  const T0 = tower(PARTS.map(([text, tint]) => ({ text, tint })));
  /* the stack of blocks, top first; tints passed per slab */
  const pile = (n, tintOf, label, tags) => ({ type: "layers", x: -10, y: -2, s: 1, size: 40, h: 2, taper: 1, items: Array.from({ length: n }, (_, i) => ({ tint: tintOf(i, n) })), label, tags: tags || [] });
  const plain = (i) => (i % 2 ? "blue" : "violet");
  /* with no add back: the training signal fades on the way down (top 3 still strong, next 8 weak, the rest gone) */
  const fade = (i) => (i < 3 ? "green" : i < 11 ? "amber" : "red");
  /* knob off: the volume at each of 40 layers, top first, coloured by how loud it has become */
  const loud = (i, n) => { const layer = n - i; return layer <= 8 ? "slate" : layer <= 20 ? "amber" : layer <= 32 ? "orange" : "red"; };
  const W = { type: "cells", x: 9, y: 3, n: 30, cols: 6, cell: 6, fill: Array(20).fill("teal").concat(Array(9).fill("violet"), ["sand"]), label: "Where the weights sit", tags: [{ text: "two thirds: feed-forward", tone: "green" }] };
  const BARS = [[8, 3.46, 1.221], [16, 7.3, 1.027], [24, 20.68, 1.129], [32, 49.88, 1.183], [40, 142.41, 1.165]];
  const bar = (j, on) => { const [layer, off, gain] = BARS[j]; const v = on ? gain : off;
    return { type: "bar", x: -2 + 3 * j, y: 4, s: 1.1, v, max: 142.41, h: 64, tint: on ? "green" : v > 50 ? "red" : v > 4 ? "amber" : "slate", label: "layer " + layer }; };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const ab = () => ({ a: L([4.5, 8], "T"), b: L("T", "S") });
  const bypass = () => L([4.5, 8], "S", { via: [[-4.6, 4.6]], style: "dashed" });
  const through = { route: ["a", "b"], kind: "msg", label: "token", rate: 0.35, speed: 40 };
  const carried = { route: ["r"], kind: "write", label: "input", rate: 0.3, speed: 40 };
  return {
    title: "One block, stacked: what each piece is for",
    summary: "Build one block from its six layers, stack it 32 times, and see where the weights sit. Then take pieces out: lose add back and training stops; switch off normalise and the signal is 142 times too loud by layer 40.",
    plain: "a model is one small unit stacked dozens of times. Each unit lets the tokens swap information, then works on each token alone. Two quiet helpers make the stacking possible: one adds each layer's input back onto its output, the other resets the size of the numbers before every step. This walk builds one block, stacks it, finds where the weights live, and then takes pieces out to see which ones a model cannot live without.",
    reallife: "An assembly line of identical stations. Each does the same two jobs to every part that passes, a conveyor alongside carries the original part so nothing is lost, and every station is set to the same speed before the part arrives.",
    startby: "Press Next and read the block from the bottom up. Arrow keys work too.",
    terms: [
      ["token", "one piece of text from the model's fixed list"],
      ["block", "one repeated unit of the model: attention, then feed-forward, each with add back and normalise"],
      ["layer", "one block in the stack; a 7B model has 32"],
      ["attention", "the step where tokens look at each other and swap information"],
      ["feed-forward", "the step where each token is worked on alone; it holds most of the weights"],
      ["add back", "adding a layer's input to its output, so the original survives; also called a residual"],
      ["residual", "another name for add back"],
      ["normalise", "rescale the numbers to a standard size before each step"],
      ["weights", "the learnt numbers inside the model; also called parameters"],
      ["7B", "seven billion weights"],
      ["parameter", "one learnt number inside the model"],
      ["projection", "one of the four weight tables attention uses to make its queries, keys and values and to combine the result"],
      ["embedding table", "the lookup that turns each token id into a list of numbers"],
      ["training signal", "the message that tells each weight which way to move; also called the gradient"],
      ["gradient", "another name for the training signal"],
      ["signal", "the running list of numbers each block reads and adds to"],
      ["volume", "how big the signal's numbers currently are"],
      ["station", "one layer the signal passes through"],
      ["head", "one of several attention runs side by side"],
      ["capacity", "how much a model can hold; losing some makes it worse, not broken"],
      ["mechanism", "a part the stack cannot work without"],
    ],
    metrics: [{ k: "blocks", label: "Blocks stacked" }, { k: "sig", label: "Training signal at layer 1" }, { k: "loud", label: "Loudest layer" }],
    legend: [{ kind: "msg", label: "a token passing through" }, { kind: "write", label: "the input, carried past" }],
    goals: [
      { text: "What one block does, layer by layer", step: 1 },
      { text: "Where most of the weights live", step: 4 },
      { text: "Why taking out add back stops training", step: 5 },
      { text: "What normalise does for a deep stack", step: 7 },
      { text: "Which parts are negotiable when shrinking a model", step: 8 },
    ],
    steps: [
      {
        short: "One block", chapter: "concept", title: "A model is one block, repeated",
        body: ["A model is not a one-off design. It is <b>one block</b>, repeated. Every block does two jobs: <b>attention</b>, where tokens swap information, and <b>feed-forward</b>, where each token is worked on alone.", "Mix, then think. Read the block from the bottom up."],
        table: { head: ["Layer", "What it does"], rows: [["normalise", "rescale the numbers to a standard size"], ["attention", "tokens mix: each looks at the others"], ["add back", "add the layer's input to its output"], ["feed-forward", "each token is worked on by itself"]] },
        metrics: { blocks: "1", sig: "–", loud: "–" },
        focus: ["T"],
        scene: { ents: { T: T0 }, links: { a: L([4.5, 8], "T"), b: L("T", [-7, -1.4]) }, flows: [through] },
      },
      {
        short: "Stacked", chapter: "how", title: "Then stacked dozens of times",
        body: ["The same block is stacked <b>32 times</b> in a 7-billion-parameter model, and <b>80 or more</b> in the largest. What leaves one block goes straight into the next.", "Mix, then think. Mix, then think. Dozens of times."],
        changes: ["+ 31 more copies of the same block", "~ What leaves a block now feeds the next one"],
        metrics: { blocks: "32", sig: "–", loud: "–" },
        focus: ["T", "S"],
        scene: (p) => { p.ents.S = pile(32, plain, "32 blocks: a 7B model", [{ text: "80 or more in the largest", tone: "muted" }]); p.links = ab(); return p; },
      },
      {
        short: "Add back", chapter: "technique", title: "Add the input back, every time",
        body: ["The two <b>add back</b> layers add each layer's input to its output. So information can travel <b>straight up</b> the stack untouched.", "They also give the <b>training signal</b> a clear path back down to layer 1. Normalise keeps the numbers in a sane range at every step."],
        callout: { kind: "idea", text: "Take either quiet piece out of a deep stack and it does not get worse. It stops training." },
        metrics: { blocks: "32", sig: { v: "reaches it", tone: "green" }, loud: "–" },
        focus: ["T", "S"],
        scene: (p) => { p.links.r = bypass(); p.flows = [through, carried]; return p; },
      },
      {
        short: "Weights", chapter: "insight", title: "Most weights sit in feed-forward",
        body: ["Attention gets the attention, but roughly <b>two thirds</b> of a 7B model's weights sit in the <b>feed-forward</b> layers.", "Most of the rest are attention's four projections, and a few percent are the embedding table. When people say a model knows a fact, the weights they mean are mostly in feed-forward."],
        table: { head: ["Part", "Share of the weights"], rows: [["feed-forward", "roughly two thirds"], ["attention's four projections", "most of the rest"], ["embedding table", "a few percent"]] },
        metrics: { blocks: "32", sig: { v: "reaches it", tone: "green" }, loud: "–" },
        focus: ["T", "W"],
        scene: (p) => { p.ents.W = W; return p; },
      },
      {
        short: "No add back", chapter: "problem", title: "Take the add back out",
        body: ["Now remove <b>add back</b> from the 32-block stack. On the way down, the training signal is multiplied by something smaller than one at every block.", "By <b>layer 1</b> it is effectively zero, so the early layers never learn. This is not a worse model. It is one that <b>cannot be trained</b>."],
        callout: { kind: "warn", text: "This is the problem add back was invented to solve. Before it, models were capped at a handful of layers." },
        metrics: { blocks: "32", sig: { v: "effectively zero", tone: "red" }, loud: "–" },
        focus: ["T", "S"],
        scene: (p) => { delete p.links.r; p.flows = [through]; p.ents.W = Object.assign({}, W, { state: "dim" });
          p.ents.T = tower(PARTS.map(([text, tint]) => (text === "add back" ? { text: "add back: removed", tint: "paper", tone: "red" } : { text, tint })));
          p.ents.S = pile(32, fade, "32 blocks: green at the top, red below", [{ text: "signal gone by layer 1", tone: "red" }]); return p; },
      },
      {
        short: "Volume", chapter: "problem", title: "Each block turns the volume up",
        body: ["Every block adds its output onto a running <b>signal</b>, and each one nudges the volume up, by <b>13%</b> on average. Adding dozens of times compounds.", "By layer 12 the signal is 5 times as loud; by layer 40, <b>142 times</b>. The top layers end up reacting to volume, not meaning."],
        table: { head: ["Layer", "Volume, knob off"], rows: [["8", "3.5×"], ["16", "7.3×"], ["24", "20.7×"], ["32", "49.9×"], ["40", "142.4×"]] },
        metrics: { blocks: "40", sig: "–", loud: { v: "142×, at layer 40", tone: "red" } },
        focus: ["S", "B0", "B1", "B2", "B3", "B4"],
        scene: (p) => { for (const k of ["T", "W"]) delete p.ents[k]; p.links = {}; p.flows = [];
          p.ents.S = pile(40, loud, "40 blocks, knob off");
          BARS.forEach((_, j) => { p.ents["B" + j] = bar(j, false); });
          p.ents.B4.tags = [{ text: "142 times as loud", tone: "red" }]; return p; },
      },
      {
        short: "Knob on", chapter: "solution", title: "Reset the volume before every station",
        body: ["Turn the knob on: before every station, the signal is <b>rescaled</b> to a standard volume. That knob is the normalise layer.", "Now no layer hears more than <b>1.24</b>, at any depth. Forty layers behave like one, and this runs twice in every block of every model you have used."],
        table: { head: ["Layers deep", "Loudest, knob off", "Loudest, knob on"], rows: [["12", "5.04", "1.24"], ["40", "142.41", "1.24"]] },
        metrics: { blocks: "40", sig: "–", loud: { v: "1.24 at worst", tone: "green" } },
        focus: ["S", "B0", "B1", "B2", "B3", "B4"],
        scene: (p) => { p.ents.S = pile(40, () => "green", "40 blocks, knob on", [{ text: "every station hears volume 1.0", tone: "green" }]);
          BARS.forEach((_, j) => { p.ents["B" + j] = bar(j, true); }); return p; },
      },
      {
        short: "Capacity", chapter: "tradeoff", title: "Which parts can you lose?",
        body: ["Take each piece out of a 32-block stack in turn. Without <b>add back</b> or <b>normalise</b>, the stack will not train at all. Those are mechanisms.", "Without feed-forward or attention it trains but is much worse, and one head instead of 32 is noticeably worse. That is <b>capacity</b>: negotiable when you shrink a model."],
        table: { head: ["Take out", "What happens"], rows: [["add back", "does not train"], ["normalise", "does not train: the numbers run away"], ["feed-forward", "trains, much worse"], ["attention", "trains, cannot use context at all"], ["one head of 32", "noticeably worse"]] },
        metrics: { blocks: "32", sig: "–", loud: "–" },
        focus: ["T"],
        scene: (p) => { BARS.forEach((_, j) => { delete p.ents["B" + j]; }); p.ents.S = Object.assign(pile(32, plain, "32 blocks: a 7B model"), { state: "dim" });
          p.ents.T = tower([
            { text: "no add back: stops training", tint: "red", tone: "red" }, { text: "no feed-forward: much worse", tint: "orange", tone: "amber" },
            { text: "no normalise: stops training", tint: "red", tone: "red" }, { text: "no add back: stops training", tint: "red", tone: "red" },
            { text: "no attention: much worse", tint: "orange", tone: "amber" }, { text: "no normalise: stops training", tint: "red", tone: "red" }]); return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A model is <b>one block</b>, repeated: 32 times in a 7B model, 80 or more in the largest.", "Each block mixes with <b>attention</b>, then works on each token alone in <b>feed-forward</b>.", "<b>Add back</b> carries the input straight up and gives training a path back down.", "About <b>two thirds</b> of the weights sit in feed-forward.", "<b>Normalise</b> resets the volume before every station, so depth stops compounding.", "Lose a mechanism and training stops; lose capacity and the model is only worse."],
        metrics: { blocks: "32", sig: { v: "reaches it", tone: "green" }, loud: { v: "1.24 at worst", tone: "green" } },
        frame: "all",
        scene: (p) => { p.ents.T = T0; p.ents.S = pile(32, plain, "32 blocks: a 7B model"); p.ents.W = Object.assign({}, W, { tags: [] });
          p.links = Object.assign(ab(), { r: bypass() }); p.flows = [through, carried]; return p; },
      },
    ],
  };
})();
