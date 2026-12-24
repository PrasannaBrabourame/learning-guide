/* Walkthrough on the Why the GPU cares tab: one layer 4,096 wide as a matrix multiply, with the batch
   grown through the tab's four settings (1, 8, 64 and 512). The tab's own figures: arithmetic 2 x B x
   4,096 x 4,096 (34, 268, 2,147 and 17,180 MFLOP), weight bytes fetched 34 MB at every setting, and
   uses per fetch 2B (2, 16, 128 and 1,024). The batch and output trays show one slot per example, shrunk
   to fit; the weights tray is symbolic and never changes. */
(window.WALKS = window.WALKS || {})["train-tgpu"] = (function () {
  const P = (u, v) => [(u + v) * 0.7071, (v - u) * 0.7071];   /* u: right across the screen, v: toward you */
  const at = (u, v) => { const [x, y] = P(u, v); return { x, y }; };
  const SIZE = { 1: [1, 1], 8: [4, 0.85], 64: [8, 0.45], 512: [32, 0.2] };   /* cols, slot size */
  const FLOP = { 1: "34", 8: "268", 64: "2,147", 512: "17,180" };
  const USES = { 1: "2", 8: "16", 64: "128", 512: "1,024" };
  const tray = (B, tint, label) => ({ type: "cells", n: B, cols: SIZE[B][0], s: SIZE[B][1], tint, label: label + ": " + B + " × 4,096" });
  const setB = (B, gpuTag, gpuTone, gpuState, usesTone) => (p) => {
    p.ents.batch = Object.assign(tray(B, "teal", "The batch"), at(-7, 5), { tags: [{ text: B === 1 ? "1 example" : B + " examples", tone: "blue" }] });
    p.ents.output = Object.assign(tray(B, "slate", "The output"), at(7, 4));
    p.ents.gpu.tags = [{ text: gpuTag, tone: gpuTone }]; p.ents.gpu.state = gpuState || "";
    p.ents.uses = Object.assign({ type: "bar", v: 2 * B, max: 1024, h: 64, w: 1.2, s: 1.2, ghost: true, tint: usesTone === "green" ? "green" : "amber", label: "Uses per fetch", tags: [{ text: USES[B] + " uses", tone: usesTone || "amber" }] }, at(8, -4));
    p.flows = [
      { route: ["lW"], kind: "heavy", label: "34 MB", rate: 0.3, speed: 35 },
      { route: ["lB"], kind: "req", rate: B === 1 ? 0.25 : B === 8 ? 0.5 : B === 64 ? 0.8 : 1.2, speed: 50 },
      { route: ["lO"], kind: "res", rate: B === 1 ? 0.25 : B === 8 ? 0.5 : B === 64 ? 0.8 : 1.2, speed: 50 },
    ];
    return p;
  };
  const first = {
    ents: {
      weights: Object.assign({ type: "cells", n: 64, cols: 8, s: 0.7, tint: "violet", label: "The weights: 4,096 × 4,096", tags: [{ text: "34 MB in GPU memory" }] }, at(-7, -5)),
      batch: Object.assign(tray(1, "teal", "The batch"), at(-7, 5)),
      gpu: Object.assign({ type: "chip", s: 1.3, label: "GPU" }, at(0, 0)),
      output: Object.assign(tray(1, "slate", "The output"), at(7, 4)),
    },
    links: { lW: { from: "weights", to: "gpu" }, lB: { from: "batch", to: "gpu" }, lO: { from: "gpu", to: "output" } },
    flows: [{ route: ["lW"], kind: "heavy", label: "34 MB", rate: 0.3, speed: 35 }, { route: ["lB"], kind: "req", rate: 0.25, speed: 50 }, { route: ["lO"], kind: "res", rate: 0.25, speed: 50 }],
  };
  return {
    title: "Why the GPU wants a batch",
    summary: "One layer, 4,096 wide, as a matrix multiply. Grow the batch from 1 to 512. The weights fetched stay at 34 MB while the arithmetic grows from 34 to 17,180 MFLOP. Each weight goes from 2 uses per fetch to 1,024.",
    plain: "the slow part of a graphics chip's work is fetching the model's weights from memory. With one example at a time, each weight is fetched, used twice, and dropped. Push many examples through together and each fetched weight is used for all of them, so the chip spends its time calculating instead of waiting.",
    reallife: "Loading the original onto a photocopier is the slow part. Copy one page and most of your time went on loading. Copy 500 from the same original and every copy shares that one load.",
    startby: "Press Next to grow the batch from 1 to 512. The weights tray never changes size; the uses-per-fetch bar goes from almost nothing to full. Arrow keys work too.",
    terms: [
      ["batch", "the group of examples pushed through the network together"],
      ["example", "one item of training data: here, one point"],
      ["weights", "the numbers that hold what the model has learned"],
      ["weighted sum", "multiply each input by its weight, then add them all up"],
      ["matrix multiply", "the one operation a batch turns every layer into: rows of inputs times a block of weights"],
      ["layer", "one row of the network's neurons; this one is 4,096 wide"],
      ["output", "the layer's result: one row for each example"],
      ["GPU", "graphics processing unit: the chip that does thousands of small calculations at once, which is why models train and run on it"],
      ["GPU memory", "the chip's own memory, where the weights wait to be fetched"],
      ["fetch", "read numbers from memory into the part of the chip that calculates"],
      ["uses per fetch", "how many times a weight is used each time it is read from memory"],
      ["memory bound", "waiting on memory rather than on arithmetic"],
      ["arithmetic", "the multiplying and adding the chip does"],
      ["MFLOP", "a million arithmetic operations, each one multiply or add"],
      ["MB", "megabytes: millions of bytes of memory"],
      ["the learning", "the part of training that turns each batch into one nudge for the weights"],
      ["gradient", "the direction training nudges the weights, worked out from a whole batch"],
      ["useful noise", "the small wobble a smaller batch's nudge carries, which helps training find good weights"],
      ["learning rate", "the step size, from the step size tab"],
      ["optimisation", "the training itself: finding better weights step by step"],
      ["batch size", "how many examples go through the model together in one training step"],
    ],
    metrics: [{ k: "b", label: "Batch" }, { k: "flop", label: "Arithmetic" }, { k: "uses", label: "Uses per fetch" }],
    legend: [{ kind: "heavy", label: "weights fetched from memory" }, { kind: "req", label: "an example in the batch" }, { kind: "res", label: "a row of output" }, { kind: "write", label: "a nudge to the weights" }],
    goals: [
      { text: "Why a batch turns a layer into one matrix multiply", step: 1 },
      { text: "What memory bound means, and why a batch of one wastes a GPU", step: 2 },
      { text: "Uses per fetch: the number that makes batching pay", step: 5 },
      { text: "Why batch size is a negotiation", step: 6 },
    ],
    steps: [
      {
        short: "The shape", chapter: "concept", title: "One layer is one big multiply",
        body: ["Every step in this lab pushed a small <b>batch</b> of points through the network together. That is not a training trick: it is a <b>hardware</b> one.", "A batch turns thousands of little weighted sums into one big <b>matrix multiply</b>: the batch times the weights gives the output."],
        table: { head: ["Block", "Shape"], rows: [["the batch", "B × 4,096"], ["the weights", "4,096 × 4,096"], ["the output", "B × 4,096"]] },
        focus: ["batch", "weights", "gpu", "output"],
        scene: first,
      },
      {
        short: "Batch of 1", chapter: "problem", title: "A batch of one: fetched, used twice, thrown away",
        body: ["With a <b>batch of one</b>, every weight is fetched from memory, used twice (one multiply, one add), and thrown away. That is 34 MB fetched for 34 MFLOP of arithmetic.", "The GPU spends its life <b>waiting on memory</b>. That is memory bound, and it is why one-example training wastes a supercomputer."],
        changes: ["+ Uses per fetch: 2"],
        metrics: { b: "1", flop: "34 MFLOP", uses: { v: "2", tone: "red" } },
        focus: ["weights", "gpu", "uses"],
        scene: setB(1, "waiting on memory", "red", "dim", "red"),
      },
      {
        short: "Batch of 8", chapter: "how", title: "A batch of 8: same weights, more work",
        body: ["Now a <b>batch of 8</b>. The weights block does not change size, and neither does the memory traffic: still 34 MB.", "But each fetched weight now does <b>16 operations</b>, two for every example. The arithmetic grows to 268 MFLOP."],
        changes: ["~ Batch: 1 to 8 examples", "~ Uses per fetch: 2 to 16"],
        metrics: { b: "8", flop: "268 MFLOP", uses: "16" },
        focus: ["batch", "gpu", "uses", "weights"],
        scene: setB(8, "268 MFLOP", "amber"),
      },
      {
        short: "Batch of 64", chapter: "how", title: "A batch of 64: every extra row is free",
        body: ["A <b>batch of 64</b>: 128 uses per fetch and 2,147 MFLOP, from the same 34 MB of weights.", "The weights block never changes size. Only the batch does, and every extra row reuses the same weights <b>for free</b>."],
        changes: ["~ Batch: 8 to 64 examples", "~ Uses per fetch: 16 to 128"],
        metrics: { b: "64", flop: "2,147 MFLOP", uses: "128" },
        focus: ["batch", "output", "uses"],
        scene: setB(64, "2,147 MFLOP", "amber", "", "amber"),
      },
      {
        short: "Batch of 512", chapter: "insight", title: "A batch of 512: the GPU is finally busy",
        body: ["A <b>batch of 512</b>: each fetched weight does <b>1,024</b> operations. Same weights, same memory traffic, 512 times the arithmetic.", "That is the single reason batching exists, and it is a property of the <b>hardware</b>, not of the learning."],
        table: { head: ["Batch", "Arithmetic", "Uses per fetch"], rows: [["1", "34 MFLOP", "2"], ["8", "268 MFLOP", "16"], ["64", "2,147 MFLOP", "128"], ["512", "17,180 MFLOP", "1,024"]] },
        callout: { kind: "idea", text: "The same weights fetched once and used many times is the only arithmetic a GPU is fast at." },
        metrics: { b: "512", flop: "17,180 MFLOP", uses: { v: "1,024", tone: "green" } },
        focus: ["gpu", "uses", "batch", "weights"],
        scene: setB(512, "busy: 17,180 MFLOP", "green", "lit", "green"),
      },
      {
        short: "Push back", chapter: "tradeoff", title: "The learning pushes back",
        body: ["A very large batch averages so many examples per step that the <b>gradient</b> loses its <b>useful noise</b>. The learning rate then has to be rescaled to make up for it.", "So the batch size of every real run is a <b>negotiation</b>: the hardware wants big, the optimisation wants small."],
        changes: ["+ The learning: wants a smaller batch", "~ GPU: wants a bigger batch"],
        focus: ["learn", "gpu", "batch", "weights"],
        scene: (p) => { p.ents.learn = Object.assign({ type: "block", tint: "sand", label: "The learning", tags: [{ text: "wants small: keeps useful noise", tone: "amber" }] }, at(-14, 0));
          p.ents.gpu.tags = [{ text: "wants big", tone: "green" }];
          p.links.lAvg = { from: "batch", to: "learn" }; p.links.lNudge = { from: "learn", to: "weights" };
          p.flows = p.flows.concat([{ route: ["lAvg", "lNudge"], kind: "write", label: "nudge", rate: 0.3, speed: 40 }]); return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A batch turns many little weighted sums into one <b>matrix multiply</b>.", "With a batch of one, each weight is fetched to be used twice: the GPU waits on <b>memory</b>.", "A batch of B gets <b>2B uses</b> from every fetch of the same 34 MB: 1,024 at a batch of 512.", "Batching exists for the <b>hardware</b>, not the learning.", "Too big a batch loses useful noise: batch size is a <b>negotiation</b>."],
        metrics: { b: "512", flop: "17,180 MFLOP", uses: "1,024" },
        frame: "all",
      },
    ],
  };
})();
