/* Walkthrough on the CUDA graphs tab: one decode step is 520 separate launches from the CPU, each with a
   fixed cost, and at batch size 1 that paperwork is over a third of the step. Record the sequence once and
   replay it with one call; pay for it with fixed shapes, batch-size buckets and padding; and see the
   overhead wash out at a large batch. */
(window.WALKS = window.WALKS || {})["serving-svgraph"] = (function () {
  /* place things by where they sit on screen: a = across (left to right), d = down (back to front) */
  const at = (a, d, e) => Object.assign({ x: (a + d) / 2, y: (d - a) / 2 }, e);
  const cpu = at(-21, -7, { type: "chip", glyph: "CPU", s: 1.15, label: "The CPU", tint: "slate" });
  const gpu = at(0, -9, { type: "chip", glyph: "GPU", s: 1.6, label: "The GPU", tint: "violet" });
  const pile = at(-13, 6, { type: "doc", pile: 4, s: 1.5, lines: 6, label: "520 launches, every step", tags: [{ text: "a few µs each", tone: "amber" }] });
  const page = at(-13, 6, { type: "doc", pile: 1, s: 1.5, lines: 7, tint: "green", label: "The recorded graph", tags: [{ text: "recorded once", tone: "green" }] });
  /* one decode step drawn to time: 1 ms = 1 unit of the strip */
  const work = (w) => ({ w, tint: "teal", text: "" }), launch = (w) => ({ w, tint: "amber", text: "" });
  const noGraph = [];
  for (let i = 0; i < 6; i++) noGraph.push(launch(1.664 / 6), work(3.055 / 6));
  const withGraph = [launch(0.25)].concat(Array.from({ length: 6 }, () => work(3.055 / 6)));
  const big = [];
  for (let i = 0; i < 6; i++) big.push(launch(1.664 / 6), work(17.08 / 6));
  const strip = (segs, unit, tags) => at(12, 10, { type: "timeline", unit: unit || 2.8, segs, label: "One decode step, in time", tags });
  const share = (v, text, tone) => at(23, -10, { type: "bar", v, max: 50, h: 46, w: 1.5, ghost: true, tint: tone === "red" ? "rose" : tone === "amber" ? "amber" : "green", label: "Paperwork share", tags: [{ text, tone }] });
  const B = ["1", "2", "4", "8", "16", "32", "64", "128", "256"];
  const buckets = (on) => at(-5, 15, { type: "cells", n: 9, cols: 9, s: 1.8, glyphs: B, fill: B.map((b) => (b === on ? { t: "teal", state: "lit" } : "slate")), label: "A graph captured for each batch size" });
  const seats = at(15, 13, { type: "cells", n: 8, cols: 8, s: 1.7, fill: ["teal", "teal", "teal", "teal", "teal", { t: "rose", state: "bad" }, { t: "rose", state: "bad" }, { t: "rose", state: "bad" }], label: "Bucket 8, holding a batch of 5", tags: [{ text: "3 seats computed for nobody", tone: "red" }] });
  const L = (from, to, extra) => Object.assign({ from, to, heads: "end" }, extra);
  const launches = { route: ["cg"], kind: "msg", label: "launch", rate: 2.2, speed: 70, max: 8 };
  return {
    title: "Record the paperwork once, replay it with one call",
    summary: "One decode step is 520 separate launches from the CPU to the GPU, each with a fixed cost. At batch size 1 that paperwork is over a third of the step. Record the sequence once and replay it, then pay for it with fixed shapes and padding, and watch the overhead wash out at a large batch.",
    plain: "every operation the model performs is a separate instruction, a launch, sent from the computer's main processor to the graphics card, and each one costs a few millionths of a second however small the job. One decode step is hundreds of launches. When the step's real work is small, as it is for one user, that paperwork is a big share of it. A CUDA graph records the whole sequence once and replays it with a single call. The price is that the recording is fixed.",
    reallife: "A barista making the same order a hundred times a morning. Calling out every step for every cup takes longer than the coffee. A button that makes “the usual” in one press removes the calling out, as long as nobody changes the order.",
    startby: "Press Next to watch the launches pile up, then see the amber paperwork slivers vanish from the strip when the graph is replayed. Arrow keys work too.",
    terms: [
      ["CPU", "the computer's main processor, which sends the graphics card its instructions"],
      ["GPU", "graphics processing unit: the graphics card that runs the model"],
      ["kernel launch", "one instruction sent from the CPU to the GPU to run one operation"],
      ["launch overhead", "the fixed cost of sending a launch, whatever the size of the work"],
      ["µs", "a microsecond: a millionth of a second; a thousand of them make a millisecond"],
      ["decode step", "one pass of the model that writes one more token of the answer"],
      ["token", "a word or a piece of one; models write their answers one token at a time"],
      ["batch size", "how many requests the GPU works on together in one step"],
      ["CUDA", "NVIDIA's toolkit for programming its graphics cards"],
      ["NVIDIA", "the company that makes the most widely used graphics cards for AI"],
      ["CUDA graph", "a recorded sequence of launches that is replayed as one call"],
      ["capture", "recording the sequence of launches once, in advance"],
      ["replay", "running the whole recorded sequence again with a single call"],
      ["driver", "the software that sits between programs and the graphics card"],
      ["Python", "the programming language most model code is written in"],
      ["shape", "the sizes of the blocks of numbers an operation works on"],
      ["memory address", "where in memory a piece of data lives"],
      ["bucket", "one of a few fixed batch sizes that a graph was captured for"],
      ["padding", "empty seats added to reach a bucket's size; computed, then thrown away"],
      ["throughput benchmark", "a test that measures how much the whole system produces per second, not how one user feels"],
      ["scheduler", "the part of the engine that decides which requests run together on each step"],
    ],
    metrics: [{ k: "launch", label: "Launches per step" }, { k: "share", label: "Paperwork share of the step" }, { k: "tps", label: "Tokens a second, one user" }],
    legend: [{ kind: "msg", label: "one launch" }, { kind: "write", label: "recording or replaying the graph" }],
    goals: [
      { text: "Why one decode step is hundreds of launches, each with a fixed cost", step: 2 },
      { text: "What recording and replaying a graph removes", step: 4 },
      { text: "Why fixed recordings mean buckets and padding", step: 6 },
      { text: "Why it matters to one user and barely shows in a big batch", step: 7 },
    ],
    steps: [
      {
        short: "Launches", chapter: "concept", title: "Every operation is a separate instruction",
        body: ["Every operation the model performs is a separate instruction, a <b>kernel launch</b>, sent from the CPU (the computer's main processor) to the GPU (the graphics card running the model).", "One decode step through a large model launches <b>hundreds</b> of them: 520 here, every step, for every token."],
        callout: { kind: "idea", text: "Each launch is a little piece of paperwork with a fixed cost, whatever the size of the job it asks for." },
        metrics: { launch: "520", share: "–", tps: "–" },
        focus: ["cpu", "gpu", "pile"],
        scene: { ents: { cpu, gpu, pile }, links: { cg: L("cpu", "gpu"), cp: L("cpu", "pile", { style: "dashed" }) }, flows: [launches] },
      },
      {
        short: "Paperwork", chapter: "problem", title: "At batch size 1, a third of the step is paperwork",
        body: ["Each launch costs <b>a few microseconds</b>. Times 520, that is 1.66 milliseconds every step. With one user the model's real work is small: 3.06 milliseconds.", "So <b>35% of every step</b> is launch overhead: hundreds of tiny launches, and the work between them is smaller than the cost of asking for it."],
        table: { head: ["Batch size 1, no graph", "One step"], rows: [["Model work", "3.06 ms"], ["Launch overhead", "1.66 ms"], ["Overhead share", "35.3%"], ["Tokens a second, per user", "212"]] },
        callout: { kind: "warn", text: "This is the case graphs exist for: one user, streaming, low batch. Exactly the interactive work people care most about." },
        metrics: { launch: "520", share: { v: "35%", tone: "red" }, tps: "212" },
        focus: ["strip", "share", "gpu"],
        scene: (p) => { p.ents.strip = strip(noGraph, 2.8, [{ text: "amber: launch overhead", tone: "amber" }]); p.ents.share = share(35.3, "35%", "red");
          p.links.gs = L("gpu", "strip", { style: "dashed" }); return p; },
      },
      {
        short: "Record", chapter: "technique", title: "Record the whole sequence once",
        body: ["CUDA is NVIDIA's toolkit for programming its graphics cards. A <b>CUDA graph</b> records the whole sequence of launches <b>once, in advance</b>: that recording is called capture.", "The pile of 520 forms becomes <b>one recorded page</b>."],
        changes: ["- 520 separate launches", "+ One recorded graph"],
        metrics: { launch: "520 → 1 recording", share: { v: "35%", tone: "red" }, tps: "212" },
        focus: ["cpu", "pile", "gpu"],
        scene: (p) => { p.ents.pile = page; p.links.cp = L("cpu", "pile", { label: "capture, once" }); p.flows = [{ route: ["cp"], kind: "write", label: "record", rate: 0.35, speed: 35 }]; return p; },
      },
      {
        short: "Replay", chapter: "solution", title: "Replay it with a single call",
        body: ["Now every step is <b>one call</b> that replays the recording. The launches happen inside the driver instead of being issued one by one from Python, and the per-launch cost <b>largely disappears</b>.", "Overhead falls to 0.25 milliseconds. The work is identical; you have stopped paying to ask for it 520 times a step."],
        table: { head: ["Batch size 1", "No graph", "Graph"], rows: [["Launch overhead", "1.66 ms", "0.25 ms"], ["Overhead share", "35.3%", "7.6%"], ["Step time", "4.72 ms", "3.31 ms"], ["Tokens a second, per user", "212", "303"]] },
        changes: ["- Six amber slivers of paperwork", "~ Step: 4.72 → 3.31 ms"],
        metrics: { launch: { v: "1 replay", tone: "green" }, share: { v: "7.6%", tone: "green" }, tps: { v: "303", tone: "green" } },
        focus: ["strip", "share", "pile", "gpu"],
        scene: (p) => { p.ents.strip = strip(withGraph, 2.8, [{ text: "one replay, then the work", tone: "green" }]); p.ents.share = share(7.6, "7.6%", "green");
          p.links.cp = L("cpu", "pile", { style: "dashed" }); p.links.pg = L("pile", "gpu", { label: "one call" }); p.flows = [{ route: ["pg"], kind: "write", label: "replay", rate: 0.5, speed: 45 }]; return p; },
      },
      {
        short: "Rigid", chapter: "tradeoff", title: "The price: a recording is fixed",
        body: ["A recorded graph is fixed: <b>same operations, same shapes, same memory addresses</b>. But in serving the batch size changes constantly.", "So engines capture a graph for each of a set of batch sizes, called <b>buckets</b>, and pad every batch up to the nearest one. Here: 1, 2, 4, 8 and so on up to 256."],
        callout: { kind: "warn", text: "An operation whose shape depends on the data cannot be captured at all, and a scheduler that changes batch size every step has to pad." },
        changes: ["+ Nine buckets, one graph each"],
        metrics: { launch: "1 replay", share: "7.6%", tps: "303" },
        focus: ["buckets", "pile"],
        scene: (p) => { delete p.links.gs; p.ents.buckets = buckets(null); p.links.pb = L("pile", "buckets", { style: "dashed" }); p.flows = []; return p; },
      },
      {
        short: "Padding", chapter: "problem", title: "A batch of 5 runs as a batch of 8",
        body: ["A batch of <b>5</b> requests has no graph of its own, so it is padded up to the <b>8</b> bucket. Three seats are computed for requests that do not exist.", "That is <b>38% of the step</b> spent on padding. More buckets cut the waste, and cost more capture time and more memory. The bucket list is a genuine trade-off, not a detail."],
        changes: ["+ Batch of 5, padded to 8", "+ 38% of the step on padding"],
        metrics: { launch: "1 replay", share: "6.8%", tps: "271" },
        focus: ["buckets", "seats"],
        scene: (p) => { delete p.ents.strip; delete p.links.pg; p.ents.buckets = buckets("8"); p.ents.seats = seats; p.links.bs = L("buckets", "seats", { label: "pad 5 up to 8" }); return p; },
      },
      {
        short: "Big batch", chapter: "insight", title: "At a large batch, the overhead washes out",
        body: ["Now 256 requests, no graph. The model's work grows to <b>17.08 milliseconds</b> a step, but the launches still cost 1.66. Overhead is down to <b>8.9%</b>.", "Real work grows with the batch while launch cost does not. That is why graphs look pointless in a throughput benchmark, and matter enormously to <b>one user watching text appear</b>."],
        table: { head: ["No graph", "Batch 1", "Batch 256"], rows: [["Model work", "3.06 ms", "17.08 ms"], ["Launch overhead", "1.66 ms", "1.66 ms"], ["Overhead share", "35.3%", "8.9%"]] },
        changes: ["~ Batch: 1 → 256", "~ Paperwork share: 35% → 8.9%"],
        metrics: { launch: "520", share: { v: "8.9%", tone: "green" }, tps: "53 each, 256 users" },
        focus: ["strip", "share"],
        scene: (p) => { delete p.ents.seats; delete p.ents.buckets; delete p.links.bs; delete p.links.pb; p.ents.pile = pile;
          p.ents.strip = strip(big, 0.62, [{ text: "same slivers, far more work", tone: "muted" }]); p.ents.share = share(8.9, "8.9%", "green"); p.links.gs = L("gpu", "strip", { style: "dashed" });
          p.flows = [launches]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Every operation is a separate <b>launch</b> from CPU to GPU with a fixed cost: 520 a step here.", "With one user the work is small, so <b>35% of the step</b> was paperwork.", "A <b>CUDA graph</b> records the sequence once and <b>replays</b> it with one call: 7.6%.", "The recording is fixed, so engines keep <b>buckets</b> of batch sizes and <b>pad</b> up to them.", "At a big batch the overhead washes out. Graphs matter most to <b>one user watching text appear</b>."],
        metrics: { launch: "520 → 1", share: "35% → 7.6%", tps: "212 → 303" },
        frame: "all",
        scene: (p) => { p.ents.pile = page; p.ents.strip = strip(withGraph, 2.8); p.ents.share = share(7.6, "7.6%", "green"); p.links = { cg: L("cpu", "gpu"), pg: L("pile", "gpu"), gs: L("gpu", "strip", { style: "dashed" }) };
          p.flows = [{ route: ["pg"], kind: "write", rate: 0.5 }]; return p; },
      },
    ],
  };
})();
