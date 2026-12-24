/* Walkthrough on the GPU lab's tiling tab: multiplying two 4096 x 4096 matrices. The naive way fetches every
   value 4,096 times; a 32-wide tile in shared memory cuts the traffic 32 times, a 64-wide tile 64 times, and
   the sums never change. Then the catch, a tile too wide to share the SM, and the second level of tiling
   in registers that real libraries use to get past the ridge. */
(window.WALKS = window.WALKS || {})["gpu-tile"] = (function () {
  /* positions: u runs across the screen, v down it; the inputs on the left, the answer on the right */
  const at = (u, v) => ({ x: (u + v) / 2, y: (v - u) / 2 });
  /* a 4 x 4 grid stands for each matrix; lit cells are what one block is working on */
  const pick = (tint, idx) => Array.from({ length: 16 }, (_, i) => (idx.includes(i) ? tint : null));
  const ROW = [0, 1, 2, 3], COL = [0, 4, 8, 12], T32 = [0], T64 = [0, 1, 4, 5], WIDE = [0, 1, 2, 4, 5, 6, 8, 9, 10];
  const A = Object.assign({ type: "cells", n: 16, cols: 4, tint: "blue", s: 1.2, label: "Matrix A, in HBM" }, at(-13, -16));
  const B = Object.assign({ type: "cells", n: 16, cols: 4, tint: "rose", s: 1.2, label: "Matrix B, in HBM" }, at(-13, 4));
  const C = Object.assign({ type: "cells", n: 16, cols: 4, tint: "green", s: 1.2, label: "C, the answer" }, at(13, -16));
  const mats = (idxA, idxB, idxC) => ({ A: Object.assign({}, A, { fill: pick("blue", idxA) }), B: Object.assign({}, B, { fill: pick("rose", idxB) }), C: Object.assign({}, C, { fill: pick("green", idxC) }) });
  const smem = (fill, tag, tone) => Object.assign({ type: "cells", n: 40, cols: 8, tint: "teal", s: 0.85, fill, label: "Shared memory: 164 KB per SM", tags: [{ text: tag, tone }] }, at(0, -6));
  const moved = (v, tag, tone, tint) => Object.assign({ type: "bar", v, max: 274.9, h: 44, w: 1.4, tint, ghost: true, label: "Bytes moved from HBM", tags: [{ text: tag, tone }] }, at(-2, 28));
  const ai = (v, tag, tone, tint) => Object.assign({ type: "bar", v, max: 156, h: 44, w: 1.4, tint, ghost: true, label: "Sums per byte", tags: [{ text: tag, tone }] }, at(14, 30));
  const tiled = { a: { from: "A", to: "smem" }, b: { from: "B", to: "smem" }, s: { from: "smem", to: "C" } };
  const tiledFlows = (label) => [{ route: ["a"], kind: "heavy", rate: 0.3, speed: 34, label: "tile, once" }, { route: ["b"], kind: "heavy", rate: 0.3, speed: 34 }, { route: ["s"], kind: "msg", rate: 1.6, speed: 90, label }];
  return {
    title: "Tiling: fetch each number once, use it many times",
    summary: "Multiplying two 4096 × 4096 matrices does the same sums however you write it. Watch the naive way fetch every value 4,096 times, then cut it into tiles held in shared memory and watch the traffic fall by the tile width, until the tile grows too wide and libraries tile a second time.",
    plain: "matrix multiply has a lot of sums in it, but written naively it also fetches the same numbers over and over. Tiling cuts the matrices into small squares, loads one square into fast shared memory, and lets every thread in the block work from that copy. The sums stay exactly the same; only the trips to main memory fall, by the width of the tile.",
    reallife: "Building flat-pack furniture with the screws kept in the garage. You can walk out for each screw as you need it, or bring in the bag of screws for one panel and work from that. Same furniture, a fraction of the walks.",
    startby: "Press Next to see the naive way's traffic, then watch it fall as the tiles grow from 32 to 64 wide. Arrow keys work too.",
    terms: [
      ["matrix", "a grid of numbers; A and B are multiplied to give C"],
      ["matrix multiply", "each answer in C is a row of A times a column of B, added up"],
      ["matmul", "short for matrix multiply"],
      ["HBM", "high-bandwidth memory: the card's main memory"],
      ["tile", "a small square of a matrix, small enough to hold in fast memory"],
      ["tiling", "loading a tile once and letting many threads work from the fast copy"],
      ["shared memory", "the fast scratch space the threads of one block share"],
      ["SM", "streaming multiprocessor: one of the card's independent engines, 164 KB of shared memory each"],
      ["block", "a group of threads that runs on one SM and shares its shared memory"],
      ["thread", "one lane of work, running the kernel on its own data"],
      ["registers", "each thread's own tiny, fastest store"],
      ["reuse", "how many times each fetched value is used before it is thrown away"],
      ["TFLOP", "a trillion sums, where one sum is one multiply or one add"],
      ["GB", "gigabytes: thousands of millions of bytes"],
      ["KB", "kilobytes: thousands of bytes"],
      ["ms", "milliseconds: thousandths of a second"],
      ["sums per byte", "how many sums a job does for each byte it fetches; also called arithmetic intensity"],
      ["arithmetic intensity", "the sums a job does for each byte it fetches"],
      ["ridge", "156 sums per byte: below it the card waits on memory, above it on its sums"],
      ["peak", "the most sums a second the card can do: 312 TFLOP/s"],
      ["memory-bound", "waiting for data, so the arithmetic units sit idle between loads"],
      ["arithmetic units", "the parts of the chip that do the sums"],
      ["resident", "loaded on the SM and ready to run"],
      ["latency hiding", "switching to other work while one group of threads waits for memory"],
      ["cuBLAS", "the card maker's library of ready-made, tuned matrix routines"],
      ["CUTLASS", "a library of building blocks for fast matrix kernels"],
      ["kernel", "a function that runs on the GPU"],
      ["fused", "several steps done in one kernel, so in-between results never go back to HBM"],
      ["GPU", "graphics processing unit: the chip that does thousands of small calculations at once"],
    ],
    metrics: [{ k: "reads", label: "Each value read" }, { k: "moved", label: "Bytes moved" }, { k: "ai", label: "Sums per byte" }, { k: "share", label: "Share of peak" }],
    legend: [{ kind: "bad", label: "a fetch from HBM for one sum" }, { kind: "heavy", label: "a tile, fetched once" }, { kind: "msg", label: "a read from the fast copy" }],
    goals: [
      { text: "Why the naive way moves 274.9 GB", step: 1 },
      { text: "How a tile in shared memory cuts the traffic by its width", step: 2 },
      { text: "Why the sums never change", step: 3 },
      { text: "Why the widest tile is not the best", step: 4 },
      { text: "How libraries get past the ridge", step: 5 },
    ],
    steps: [
      {
        short: "Naive", chapter: "problem", title: "The naive way: back to HBM for every answer",
        body: ["Multiply two <b>4096 × 4096</b> matrices. Each answer in C needs a whole row of A and a whole column of B.", "Done naively, a value is fetched again for every answer along its row: <b>4,096 times</b>. That moves <b>274.9 GB</b> for 0.1 TFLOP of sums."],
        table: { head: ["Naive: no tiles", ""], rows: [["Sums to do", "0.1 TFLOP"], ["Each value read", "4,096 times"], ["Bytes moved", "274.9 GB"], ["Time", "137.5 ms"]] },
        metrics: { reads: { v: "4,096 times", tone: "red" }, moved: { v: "274.9 GB", tone: "red" }, ai: { v: "0.5", tone: "red" }, share: { v: "0.3%", tone: "red" } },
        focus: ["A", "B", "C", "moved"],
        scene: {
          ents: Object.assign(mats(ROW, COL, [0]), { moved: moved(274.9, "274.9 GB", "red", "rose"), ai: ai(0.5, "0.5", "red", "violet") }),
          links: { a: { from: "A", to: "C" }, b: { from: "B", to: "C" } },
          flows: [{ route: ["a"], kind: "bad", rate: 1.8, speed: 60 }, { route: ["b"], kind: "bad", rate: 1.8, speed: 60 }],
        },
      },
      {
        short: "Tiles of 32", chapter: "concept", title: "Fetch a tile once, share it with the block",
        body: ["Cut the matrices into small squares, <b>tiles</b>. A block loads one 32-wide tile of A and one of B into <b>shared memory</b>, once.", "Every thread in the block works from that fast copy. Each value now serves 32 threads, so traffic falls <b>32 times</b>, to 8.6 GB."],
        changes: ["+ Shared memory: one tile of A and one of B, 4.0 KB", "~ Each value read 128 times, not 4,096", "~ Bytes moved: 274.9 → 8.6 GB"],
        metrics: { reads: { v: "128 times", tone: "amber" }, moved: { v: "8.6 GB", tone: "amber" }, ai: { v: "15.9", tone: "amber" }, share: { v: "10.2%", tone: "amber" } },
        focus: ["A", "smem", "C", "moved"],
        scene: (p) => {
          Object.assign(p.ents, mats(T32, T32, T32), { smem: smem(1, "4.0 KB per block", "green"), moved: moved(8.6, "8.6 GB", "amber", "amber"), ai: ai(15.9, "15.9", "amber", "violet") });
          p.links = Object.assign({}, tiled); p.flows = tiledFlows("32 uses"); return p;
        },
      },
      {
        short: "Tiles of 64", chapter: "how", title: "A wider tile: the same sums, half the traffic again",
        body: ["Make the tile <b>64 wide</b>. Each value now serves 64 threads, and traffic halves again, to <b>4.3 GB</b>.", "The sums never changed: the same <b>0.1 TFLOP</b> of multiplies and adds every time. Only the fetching fell, by a factor of the tile width."],
        table: { head: ["Tile width", "Each value read", "Bytes moved"], rows: [["1, naive", "4,096 times", "274.9 GB"], ["32", "128 times", "8.6 GB"], ["64", "64 times", "4.3 GB"]] },
        changes: ["~ Tile width: 32 → 64", "~ Shared memory per block: 4.0 → 16.0 KB", "~ Time: 137.5 ms naive, now 2.2 ms"],
        metrics: { reads: { v: "64 times", tone: "amber" }, moved: { v: "4.3 GB", tone: "amber" }, ai: { v: "31.8", tone: "amber" }, share: { v: "20.4%", tone: "amber" } },
        focus: ["A", "smem", "moved", "ai"],
        scene: (p) => {
          Object.assign(p.ents, mats(T64, T64, T64), { smem: smem(4, "16.0 KB per block", "green"), moved: moved(4.3, "4.3 GB", "amber", "amber"), ai: ai(31.8, "31.8", "amber", "violet") });
          p.flows = tiledFlows("64 uses"); return p;
        },
      },
      {
        short: "Too wide", chapter: "tradeoff", title: "Wider is not always better",
        body: ["A wider tile means more reuse, but <b>more shared memory per block</b>. The SM has 164 KB, so fewer blocks fit at once.", "With barely any blocks resident, the SM cannot <b>hide the waits</b>. There is a middle, and it is usually <b>32 or 64</b>."],
        callout: { kind: "warn", text: "You are trading memory traffic against latency hiding. The answer sits in the middle, not at either end." },
        changes: ["~ A much wider tile", "~ Shared memory: most of the SM for one block", "- Room for other blocks"],
        metrics: { reads: "fewer still", moved: "less still", ai: "higher", share: { v: "waits exposed", tone: "red" } },
        focus: ["smem", "A", "B"],
        scene: (p) => {
          Object.assign(p.ents, mats(WIDE, WIDE, WIDE), { smem: smem(Array.from({ length: 30 }, () => ({ t: "rose", state: "bad" })), "too wide: barely any blocks fit", "red") });
          p.flows = tiledFlows("many uses"); return p;
        },
      },
      {
        short: "Tile twice", chapter: "technique", title: "Libraries tile twice, and get past the ridge",
        body: ["One level of tiling lifted matmul from <b>under 1</b> to about <b>30 sums per byte</b>, still short of the ridge at 156.", "Real libraries tile a second time, <b>inside each thread's registers</b>. That carries matmul past the ridge to most of peak."],
        callout: { kind: "idea", text: "You will almost never write this yourself: cuBLAS and CUTLASS have tuned the tile shapes for each generation. When a matmul is unexpectedly slow, it is usually because the shapes stopped the library from tiling well." },
        changes: ["~ Back to a 64-wide tile", "+ Registers: a second, smaller tile in each thread", "~ Sums per byte: past the ridge"],
        metrics: { reads: "fewer again", moved: "less again", ai: { v: "past 156", tone: "green" }, share: { v: "most of peak", tone: "green" } },
        focus: ["smem", "C", "regs", "ai"],
        scene: (p) => {
          Object.assign(p.ents, mats(T64, T64, T64), { smem: smem(4, "16.0 KB per block", "green"), ai: ai(156, "past the ridge", "green", "green"),
            regs: Object.assign({ type: "cells", n: 8, cols: 4, tint: "green", s: 1.1, fill: 8, label: "Registers: a second tile" }, at(15, 0)) });
          p.links.r = { from: "C", to: "regs", heads: "both" };
          p.flows = tiledFlows("64 uses").concat([{ route: ["r"], bounce: true, kind: "res", rate: 1.2, speed: 110 }]); return p;
        },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Naive matmul fetches each value <b>4,096 times</b>: 274.9 GB for 0.1 TFLOP of sums.", "A <b>tile</b> in shared memory serves the whole block: 32 wide moves 8.6 GB, 64 wide 4.3 GB.", "The <b>sums never change</b>; only the fetching falls, by the tile width.", "Too wide a tile crowds the SM's 164 KB, so blocks cannot <b>hide the waits</b>; the middle, 32 or 64, wins.", "Libraries <b>tile twice</b>, the second time in registers, to get past the ridge."],
        metrics: { reads: "fewer again", moved: "less again", ai: { v: "past 156", tone: "green" }, share: { v: "most of peak", tone: "green" } },
        frame: "all",
      },
    ],
  };
})();
