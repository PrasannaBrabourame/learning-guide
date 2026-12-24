/* Walkthrough on the GPU lab's fusion and FlashAttention tab: a five-step chain makes ten trips to HBM as
   five kernels; fusing them one at a time takes it to two trips and one launch. Then attention, whose N x N
   score matrix is written once and read twice and grows with the square of the length, and FlashAttention,
   which works tile by tile in shared memory with an online softmax and never writes the matrix at all. */
(window.WALKS = window.WALKS || {})["gpu-fuse"] = (function () {
  /* positions: u runs across the screen, v down it; the operations in a row, HBM below them */
  const at = (u, v) => ({ x: (u + v) / 2, y: (v - u) / 2 });
  const OPS = [["mm", "Matmul"], ["bias", "Add bias"], ["gelu", "GeLU"], ["drop", "Dropout"], ["res", "Residual add"]];
  const hbm = Object.assign({ type: "db", label: "HBM: 80 GB", tint: "amber", s: 1.4 }, at(0, 12));
  const trips = Object.assign({ type: "stack", n: 10, max: 10, tint: "amber", label: "Round trips to HBM" }, at(-20, 14));
  const cpu = Object.assign({ type: "chip", glyph: "CPU", label: "The CPU", tint: "slate", s: 0.95, pins: 4, tags: [{ text: "4 µs per launch", tone: "red" }] }, at(-20, -32));
  const blk = (label, tint, u) => Object.assign({ type: "block", label, tint, s: 0.95 }, at(u, -14));
  const scoreBar = (v, tag, tone, tint) => Object.assign({ type: "bar", v, max: 80, w: 1.5, ghost: true, tint, label: "Score matrix in HBM", tags: [{ text: tag, tone }] }, at(20, 14));
  const smem = (tags) => Object.assign({ type: "cells", n: 8, cols: 4, tint: "teal", s: 1.1, fill: 4, label: "Shared memory: one tile", tags }, at(0, -32));
  /* the chain with its first n steps fused into one kernel */
  const chain = (p, n) => {
    OPS.forEach(([id, label], i) => { p.ents[id] = blk(label, i < n && n > 1 ? "green" : i === 0 ? "violet" : "slate", -20 + 10 * i); });
    const links = {}, flows = [];
    if (n === 1) { links.k0 = { from: "hbm", to: "mm", heads: "both" }; flows.push({ route: ["k0"], bounce: true, kind: "write", rate: 0.45, speed: 50 }); }
    else {
      links.in = { from: "hbm", to: "mm" };
      for (let i = 0; i < n - 1; i++) links["c" + i] = { from: OPS[i][0], to: OPS[i + 1][0], style: "green" };
      links.out = { from: OPS[n - 1][0], to: "hbm" };
      flows.push({ route: ["in"].concat(Array.from({ length: n - 1 }, (_, i) => "c" + i), ["out"]), kind: "res", rate: 0.45, speed: 60 });
    }
    for (let j = n; j < 5; j++) { links["k" + j] = { from: "hbm", to: OPS[j][0], heads: "both" }; flows.push({ route: ["k" + j], bounce: true, kind: "write", rate: 0.45, speed: 50 }); }
    p.links = links; p.flows = flows;
    p.ents.trips = Object.assign({}, trips, { n: 2 * (6 - n) });
    return p;
  };
  /* attention: the obvious way, or tiled and fused */
  const attention = (p, flash) => {
    ["mm", "bias", "gelu", "drop", "res", "cpu"].forEach((id) => delete p.ents[id]);
    p.ents.scores = blk("Scores", flash ? "green" : "violet", -14);
    p.ents.soft = blk("Softmax", flash ? "green" : "slate", 0);
    p.ents.wsum = blk("Weighted sum", flash ? "green" : "slate", 14);
    p.ents.trips = Object.assign({}, trips, { n: flash ? 0 : 3, label: "Score matrix trips" });
    if (!flash) {
      p.links = { w: { from: "scores", to: "hbm" }, r1: { from: "hbm", to: "soft" }, r2: { from: "hbm", to: "wsum" } };
      p.flows = [{ route: ["w"], kind: "heavy", rate: 0.4, speed: 40, label: "write" }, { route: ["r1"], kind: "heavy", rate: 0.4, speed: 40, label: "read" }, { route: ["r2"], kind: "heavy", rate: 0.4, speed: 40, label: "read again" }];
    } else {
      p.links = { in: { from: "hbm", to: "scores" }, c1: { from: "scores", to: "soft", style: "green" }, c2: { from: "soft", to: "wsum", style: "green" }, out: { from: "wsum", to: "hbm" }, t: { from: "soft", to: "smem", heads: "both" } };
      p.flows = [{ route: ["in", "c1", "c2", "out"], kind: "res", rate: 0.4, speed: 60 }, { route: ["t"], bounce: true, kind: "msg", rate: 1.2, speed: 70, label: "tile" }];
    }
    return p;
  };
  return {
    title: "Fusion and FlashAttention: stop sending values down the ladder",
    summary: "A five-step chain from inside a transformer makes ten trips to HBM. Fuse it one step at a time and watch the trips, bytes and time collapse. Then meet attention's score matrix, which grows with the square of the length, and the tiled version that never writes it down.",
    plain: "when you write several operations in a row, each one usually becomes its own kernel that reads from main memory and writes straight back, so the next one can read it again. Fusion does them all in one kernel and keeps the in-between values on the chip. The sums are identical; you just stop paying for the same trip over and over. FlashAttention is the same idea applied to attention.",
    reallife: "Painting a fence with the paint tin kept in the shed. You can walk back after every board to dip your brush, or carry the tin to the fence once and paint the whole run. Same fence, same paint, a fraction of the walking.",
    startby: "Press Next to see the chain unfused, then fuse it one step at a time and watch the round trips stack shrink. Arrow keys work too.",
    terms: [
      ["transformer", "the kind of model behind today's AI chat systems, built from repeated layers"],
      ["matmul", "short for matrix multiply: the one step in this chain doing real arithmetic"],
      ["bias", "a fixed number added to each value"],
      ["GeLU", "an activation: a smooth rule applied to each value on its own"],
      ["activation", "the in-between results a model produces as it runs"],
      ["dropout", "a mask that zeroes some values at random during training"],
      ["residual add", "adding a layer's input back onto its output"],
      ["elementwise", "an operation applied to each value independently"],
      ["kernel", "one function launched onto the GPU"],
      ["HBM", "high-bandwidth memory: the card's main memory, 80 GB on the A100"],
      ["round trips", "reads from and writes to HBM"],
      ["registers", "each thread's own tiny, fastest store"],
      ["tensor", "a block of numbers, such as a layer's activations"],
      ["intermediate", "a value produced by one step purely to feed the next"],
      ["fusion", "doing several operations inside one kernel"],
      ["fuse", "do several operations inside one kernel"],
      ["framework", "a toolkit for building models, such as PyTorch"],
      ["launch", "the CPU telling the GPU to start one kernel"],
      ["launch overhead", "the fixed cost of starting any kernel at all"],
      ["µs", "microseconds: millionths of a second"],
      ["ms", "milliseconds: thousandths of a second"],
      ["batch", "several requests handled together"],
      ["sequence", "the run of tokens a model is working on"],
      ["CPU", "the computer's general-purpose processor, which tells the card what to do"],
      ["CUDA", "the toolkit and language for writing programs that run on the GPU"],
      ["CUDA graphs", "a recorded run of many launches, replayed as one call"],
      ["torch.compile", "a PyTorch tool that turns model code into fewer, fused kernels"],
      ["attention", "the step where each token looks at every other token"],
      ["token", "a word or piece of a word, the unit a model reads"],
      ["score matrix", "every token's relevance to every other token, N × N of them"],
      ["heads", "parallel copies of attention, each with its own scores; 32 here"],
      ["softmax", "turns raw scores into probabilities that add to one"],
      ["normalise", "scale numbers so they add up to one"],
      ["weighted sum", "adding up values, each multiplied by its probability"],
      ["quadratic", "doubling the input makes it four times bigger"],
      ["context", "how many tokens the model can look at at once"],
      ["FlashAttention", "attention worked out in tiles inside one kernel, so the score matrix is never written to HBM"],
      ["tile", "a small square of the data, worked on while it sits in fast memory"],
      ["shared memory", "the fast scratch space a block's threads share"],
      ["online softmax", "a softmax worked out from a running maximum and a running sum, without seeing every score at once"],
      ["running maximum", "the biggest score seen so far, updated as each tile arrives"],
      ["GB", "gigabytes: thousands of millions of bytes"],
      ["TFLOP", "a trillion sums, where one sum is one multiply or one add"],
      ["sums per byte", "how many sums a job does for each byte it fetches"],
      ["GPU", "graphics processing unit: the chip that does thousands of small calculations at once"],
    ],
    metrics: [{ k: "kern", label: "Kernels" }, { k: "trips", label: "Trips to HBM" }, { k: "gb", label: "Bytes moved" }, { k: "time", label: "Time" }],
    legend: [{ kind: "write", label: "a round trip to HBM" }, { kind: "res", label: "values kept on the chip" }, { kind: "heavy", label: "the score matrix crossing HBM" }, { kind: "msg", label: "a tile in shared memory" }],
    goals: [
      { text: "Why five small kernels make ten trips to HBM", step: 1 },
      { text: "How fusion cuts the trips without changing the sums", step: 3 },
      { text: "Why launches matter when the work is small", step: 4 },
      { text: "Why attention's score matrix grows with the square", step: 6 },
      { text: "How FlashAttention never writes it down", step: 8 },
    ],
    steps: [
      {
        short: "Unfused", chapter: "problem", title: "Five operations, ten trips to HBM",
        body: ["A small chain from inside a transformer: a <b>matmul</b>, then add bias, GeLU, dropout and a residual add. Written plainly, that is <b>five kernels</b>.", "Each one reads its input from HBM and writes its output back: <b>ten trips</b>, 0.67 GB. Four of the five do one sum per value."],
        callout: { kind: "idea", text: "The matmul is the only step doing real arithmetic, and the only one worth its own kernel. The other four are pure traffic." },
        changes: ["+ Five kernels on 8192 × 4096 values", "+ Each reads from HBM and writes back"],
        metrics: { kern: "5", trips: { v: "10", tone: "red" }, gb: { v: "0.67 GB", tone: "red" }, time: { v: "356 µs", tone: "red" } },
        scene: (p) => { p.ents = { hbm }; return chain(p, 1); },
      },
      {
        short: "Fuse two", chapter: "concept", title: "Fusion: one kernel, and the in-between value stays on the chip",
        body: ["Fuse the matmul and the bias add into <b>one kernel</b>. Their in-between result stays in registers and never goes back to HBM.", "The arithmetic is identical. One write and one read of the full tensor are gone: <b>8 trips</b>, 0.54 GB."],
        changes: ["~ Matmul and add bias: one kernel", "- One write and one read of the in-between tensor"],
        metrics: { kern: "4", trips: { v: "8", tone: "amber" }, gb: { v: "0.54 GB", tone: "amber" }, time: { v: "284 µs", tone: "amber" } },
        focus: ["mm", "bias", "hbm", "trips"],
        scene: (p) => chain(p, 2),
      },
      {
        short: "Fuse all", chapter: "how", title: "Fuse the whole chain: one trip in, one trip out",
        body: ["Fuse all five. Now there is <b>one kernel</b>, and the four cheap steps happen on values sitting in registers.", "Ten trips became <b>two</b>, and 356 µs became <b>71 µs</b>. Every serious framework ships fused versions of exactly these chains."],
        table: { head: ["Fused", "Trips", "Total time"], rows: [["none", "10", "356 µs"], ["first 2", "8", "284 µs"], ["first 3", "6", "213 µs"], ["first 4", "4", "142 µs"], ["all 5", "2", "71 µs"]] },
        changes: ["~ All five steps: one kernel", "~ Trips: 8 → 2"],
        metrics: { kern: { v: "1", tone: "green" }, trips: { v: "2", tone: "green" }, gb: { v: "0.13 GB", tone: "green" }, time: { v: "71 µs", tone: "green" } },
        scene: (p) => chain(p, 5),
      },
      {
        short: "Launches", chapter: "tradeoff", title: "The cost people forget: starting a kernel",
        body: ["Every kernel launch has a fixed cost of a few microseconds, <b>4 µs</b> here. Five kernels paid 20 µs; one pays 4.", "At this size that is a few percent. At <b>batch 1 with short sequences</b>, the sums shrink but the launches do not, and they start to dominate."],
        callout: { kind: "tip", text: "That is why CUDA graphs and torch.compile exist: fewer launches, or many launches replayed as one call." },
        changes: ["+ The CPU, starting each kernel", "~ Launch cost: 20 µs → 4 µs"],
        metrics: { kern: { v: "1", tone: "green" }, trips: { v: "2", tone: "green" }, gb: { v: "0.13 GB", tone: "green" }, time: "67 µs memory, 4 µs launch" },
        focus: ["cpu", "mm", "hbm"],
        scene: (p) => { p.ents.cpu = cpu; p.links.l = { from: "cpu", to: "mm" }; p.flows.push({ route: ["l"], kind: "req", rate: 0.35, speed: 45, label: "launch" }); return p; },
      },
      {
        short: "Attention", chapter: "problem", title: "Attention writes down a table nobody wanted",
        body: ["Attention, done the obvious way, builds a <b>score matrix</b>: every token's relevance to every other. With 32 heads and 8,192 tokens it is <b>4.3 GB</b>.", "It is written to HBM once, read back for the softmax, then <b>read again</b> for the weighted sum: 13.29 GB moved for 1.1 TFLOP of sums."],
        changes: ["- The fused chain", "+ Attention in three steps", "+ The score matrix: 4.3 GB in HBM"],
        metrics: { kern: "3", trips: { v: "3 for the matrix", tone: "red" }, gb: { v: "13.29 GB", tone: "red" }, time: { v: "6.6 ms", tone: "red" } },
        scene: (p) => { attention(p, false); p.ents.bar = scoreBar(4.3, "4.3 GB", "amber", "amber"); return p; },
      },
      {
        short: "Quadratic", chapter: "problem", title: "It grows with the square of the length",
        body: ["Double the sequence and the score matrix grows <b>four times</b>, and so does its traffic. At 32,768 tokens it is <b>68.7 GB</b> of an 80 GB card.", "The sums are large but survivable. It is the <b>intermediate</b> that makes long context impossible, and it exists only to be consumed by the next step."],
        table: { head: ["Tokens", "Score matrix"], rows: [["2,048", "0.3 GB"], ["4,096", "1.1 GB"], ["8,192", "4.3 GB"], ["16,384", "17.2 GB"], ["32,768", "68.7 GB"]] },
        changes: ["~ Tokens: 8,192 → 32,768", "~ Score matrix: 4.3 → 68.7 GB"],
        metrics: { kern: "3", trips: { v: "3 for the matrix", tone: "red" }, gb: { v: "× 4 per doubling", tone: "red" }, time: { v: "× 4 per doubling", tone: "red" } },
        focus: ["bar", "hbm", "trips"],
        scene: (p) => { p.ents.bar = scoreBar(68.7, "68.7 GB at 32,768 tokens", "red", "rose"); return p; },
      },
      {
        short: "FlashAttention", chapter: "solution", title: "FlashAttention: never write it down",
        body: ["Tile attention and fuse its three steps. Each tile of scores is made in <b>shared memory</b>, used at once and thrown away.", "The score matrix <b>never exists</b> in HBM. The sums are the same 1.1 TFLOP; the traffic is not."],
        table: { head: ["8,192 tokens", "Standard", "Tiled"], rows: [["Bytes moved", "13.29 GB", "0.40 GB"], ["Sums per byte", "82.7", "2,730.7"], ["Time in memory", "6.6 ms", "0.2 ms"]] },
        changes: ["~ Back to 8,192 tokens", "~ Three steps: one kernel, tile by tile", "- The score matrix in HBM"],
        metrics: { kern: { v: "1", tone: "green" }, trips: { v: "0 for the matrix", tone: "green" }, gb: { v: "0.40 GB", tone: "green" }, time: { v: "0.2 ms", tone: "green" } },
        focus: ["soft", "smem", "bar"],
        scene: (p) => { attention(p, true); p.ents.smem = smem([]); p.ents.bar = scoreBar(0, "never exists", "green", "green"); return p; },
      },
      {
        short: "Online softmax", chapter: "technique", title: "The trick: a running total, not the whole table",
        body: ["A softmax normally needs <b>every score</b> before it can normalise any. That is exactly why the matrix had to exist.", "The <b>online softmax</b> keeps a running maximum and a running sum, and rescales the partial answer as each tile arrives. Same answer, and no whole row is ever held."],
        callout: { kind: "idea", text: "Tiling, fusion and FlashAttention are one idea: produce the value where you need it, use it, and do not send it down the ladder." },
        changes: ["+ A running maximum and a running sum", "~ Each new tile rescales the partial answer"],
        metrics: { kern: { v: "1", tone: "green" }, trips: { v: "0 for the matrix", tone: "green" }, gb: { v: "0.40 GB", tone: "green" }, time: { v: "0.2 ms", tone: "green" } },
        focus: ["soft", "smem"],
        scene: (p) => { p.ents.smem = smem([{ text: "running maximum and sum", tone: "green" }]); return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Five separate kernels make <b>ten trips</b> to HBM; fused into one, the chain makes <b>two</b>, and 356 µs becomes 71 µs.", "The sums never change. Only the <b>in-between values</b> stop travelling.", "Each launch costs a few microseconds, which dominates when the work is small: hence <b>CUDA graphs</b> and torch.compile.", "Attention's <b>score matrix</b> grows with the square of the length: 68.7 GB at 32,768 tokens.", "<b>FlashAttention</b> works tile by tile with an online softmax, so the matrix never exists in HBM."],
        metrics: { kern: { v: "1", tone: "green" }, trips: { v: "0 for the matrix", tone: "green" }, gb: { v: "0.40 GB", tone: "green" }, time: { v: "0.2 ms", tone: "green" } },
        frame: "all",
      },
    ],
  };
})();
