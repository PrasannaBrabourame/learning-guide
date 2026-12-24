/* Walkthrough on the GPU lab's Threads & warps tab: one block of 128 threads turns out to be four warps
   of 32 that move in lockstep; an if splits a warp into passes, sorting the data puts it back together;
   then one SM holds many warps so it can switch while one waits, and registers per thread decide how many fit. */
(window.WALKS = window.WALKS || {})["gpu-gpexec"] = (function () {
  /* positions: the warps above, the SM below them; u runs across the screen, v down it */
  const at = (u, v) => ({ x: (u + v) / 2, y: (v - u) / 2 });
  const kern = Object.assign({ type: "doc", label: "Your kernel", lines: 5, tint: "paper" }, at(-28, -15));
  const blk = Object.assign({ type: "cells", n: 128, cols: 16, tint: "blue", label: "One block: 128 threads" }, at(-6, 0));
  const dec = Object.assign({ type: "chip", glyph: "decode", label: "Fetch and decode", tint: "slate", s: 1.05 }, at(-28, 0));
  const warp = (i, u, v) => Object.assign({ type: "cells", n: 32, cols: 8, tint: "blue", s: 0.85, label: "Warp " + i }, at(u, v));
  const w1 = warp(1, -12, -12), w2 = warp(2, 4, -12), w3 = warp(3, -12, 12), w4 = warp(4, 4, 12);
  const seg = (tint, text) => ({ w: 1, tint, text });
  const tl = Object.assign({ type: "timeline", unit: 2.2, s: 1.15, segs: [seg("blue", "1 pass")], label: "Warp 1's passes" }, at(-29, -15));
  const code = Object.assign({ type: "panel", title: "Same code every time", lines: ["if (route[i] == 0) path_a(i);", "else               path_b(i);"], dx: -40, dy: -84 }, at(-12, -12));
  /* the SM, on the right: each cube in its tray is a whole warp */
  const sm = Object.assign({ type: "chip", glyph: "SM", label: "One SM", tint: "slate", s: 1.2 }, at(-16, 28));
  const slots = Object.assign({ type: "cells", n: 64, cols: 8, s: 1.05, label: "Room for 64 warps" }, at(-6, 42));
  const regs = Object.assign({ type: "bar", v: 32, max: 128, ghost: true, tint: "violet", label: "Registers per thread", tags: [{ text: "32", tone: "violet" }] }, at(-24, 44));
  const mem = Object.assign({ type: "db", label: "The card's memory", tint: "amber", s: 0.95 }, at(-2, 22));
  const A = "amber", B = "violet", C = "blue", D = "green";
  const lanes = (fn) => Array.from({ length: 32 }, (_, i) => fn(i));
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const mid = at(-4, 0);
  const wires = () => ({ i1: L("dec", "w1"), i3: L("dec", "w3"), i2: L("dec", "w2", { via: [[mid.x, mid.y]] }), i4: L("dec", "w4", { via: [[mid.x, mid.y]] }) });
  /* warp slots: ready warps blue, warps waiting on memory amber */
  const slotFill = (resident, waiting) => Array.from({ length: 64 }, (_, i) => (i < waiting ? "amber" : i < resident ? "blue" : null));
  const toMem = { route: ["m"], kind: "req", label: "fetch", back: "res", bounce: true, rate: 0.35, speed: 26 };
  return {
    title: "Thirty-two lanes in lockstep: warps, branches and full SMs",
    summary: "One block of 128 threads turns out to be four warps of 32 that run one instruction together. Put an if inside a warp and watch it take two passes, then four; sort the data and get one pass back. Then fill one SM with warps and watch registers per thread decide how many fit.",
    plain: "you write a GPU program as though each thread runs on its own. It does not. The hardware moves threads in groups of 32 called warps, and every thread in a warp runs the same instruction at the same moment. So an if that sends half a warp one way and half the other makes the warp walk both paths in turn. And because a waiting warp can be swapped for a ready one, an SM wants many warps on hand, which registers per thread limit.",
    reallife: "A rowing eight. They go fast because everyone pulls together. Ask half of them to row and half to steer and you do not get both jobs at once: the boat does one, then the other. The cure is to put people who want the same job in the same boat.",
    startby: "Press Next to see what the hardware does with a block of 128 threads, then put an if inside a warp and count the passes. Arrow keys work too.",
    terms: [
      ["thread", "one lane of work: it runs the same program as its neighbours, on its own data"],
      ["kernel", "the function you write that runs on the GPU; one launch starts many threads"],
      ["launch", "start a kernel running on the GPU with a chosen number of threads"],
      ["block", "a group of threads whose size you choose, which can share fast memory"],
      ["warp", "32 threads the hardware moves in lockstep: its real unit of work"],
      ["lockstep", "all moving together: every lane runs the same instruction at the same moment"],
      ["lane", "one thread's slot within its warp"],
      ["instruction", "one command the hardware carries out, such as add"],
      ["fetch and decode", "reading the next instruction and working out what it asks for; costly silicon, shared by a whole warp"],
      ["branch", "an if: the code takes one path or another depending on the data"],
      ["path", "the stretch of code a thread runs after a branch, such as path_a or path_b"],
      ["pass", "one trip through the branch with some lanes switched on and the rest switched off"],
      ["divergence", "threads in one warp needing different paths through the code"],
      ["throughput", "how much work finishes per second"],
      ["SM", "streaming multiprocessor: one of the A100's 108 sub-processors, with its own registers and shared memory"],
      ["register", "the fastest storage there is, private to one thread"],
      ["shared memory", "the fast scratch space the threads of one block share"],
      ["resident", "loaded on an SM and ready to run"],
      ["occupancy", "how many warps an SM holds, as a share of the 64 it has room for"],
      ["cycle", "one tick of the chip's clock"],
      ["GPU", "graphics processing unit: the chip that does thousands of small calculations at once"],
      ["A100", "the graphics card this lab takes its figures from"],
    ],
    metrics: [{ k: "lanes", label: "Lanes doing useful work" }, { k: "passes", label: "Passes needed" }, { k: "speed", label: "Share of full speed" }, { k: "occ", label: "Warps on the SM" }],
    legend: [{ kind: "msg", label: "one instruction for a whole warp" }, { kind: "write", label: "path A" }, { kind: "req", label: "path B, or a fetch" }, { kind: "res", label: "data coming back" }],
    goals: [
      { text: "Why the hardware runs 32 threads at a time", step: 2 },
      { text: "What an if inside a warp really costs", step: 5 },
      { text: "The fix that keeps the branch", step: 6 },
      { text: "How many warps fit on an SM, and why it matters", step: 8 },
    ],
    steps: [
      {
        short: "Threads", chapter: "concept", title: "You write one thread, you launch many",
        body: ["You write a <b>kernel</b> as if one <b>thread</b> runs it, on its own data. Then you launch it many times over: here, one <b>block</b> of 128 threads.", "On paper, each of the 128 goes its own way. The hardware sees something different, and that difference explains most GPU surprises."],
        metrics: { lanes: null, passes: null, speed: null, occ: null },
        focus: ["kern", "blk"],
        scene: { ents: { kern, blk }, links: { go: L("kern", "blk") }, flows: [{ route: ["go"], kind: "msg", label: "launch", rate: 0.4, speed: 40 }] },
      },
      {
        short: "Warps", chapter: "how", title: "The hardware moves 32 lanes at a time",
        body: ["The hardware cuts the block into <b>warps</b> of 32. Every thread in a warp runs the <b>same instruction</b> at the same moment, in lockstep.", "So 128 threads are four warps, and the chip fetches four instructions, not 128. Ask for 33 threads and you pay for 64: there is no such thing as one and a bit warps."],
        table: { head: ["You launch", "Warps", "Lanes doing nothing"], rows: [["128 threads", "4", "0"], ["64 threads", "2", "0"], ["33 threads", "2", "31"]] },
        callout: { kind: "idea", text: "Why build it this way? Fetching and decoding an instruction is expensive silicon. Shared by 32 lanes, it lets 32 times more of the chip do sums." },
        metrics: { lanes: { v: "32 of 32", tone: "green" }, passes: "1", speed: { v: "100%", tone: "green" }, occ: null },
        focus: ["dec", "w1", "w2", "w3", "w4"],
        scene: (p) => { delete p.ents.blk; p.ents.kern = Object.assign({}, kern, { state: "dim" }); Object.assign(p.ents, { dec, w1, w2, w3, w4 });
          p.links = wires(); p.flows = ["i1", "i2", "i3", "i4"].map((k, j) => ({ route: [k], kind: "msg", label: "add", rate: 0.3, speed: 34 + j * 3 })); return p; },
      },
      {
        short: "An if", chapter: "problem", title: "An if splits the warp: two passes",
        body: ["Now the kernel has an <b>if</b>. In warp 1, the first 16 lanes need path A and the last 16 need path B.", "A warp cannot do both at once. It runs path A with the B lanes <b>switched off</b>, then path B with the A lanes off: <b>two passes</b>, half the speed."],
        changes: ["~ Warp 1: amber lanes need path A, violet lanes path B", "+ A second pass"],
        metrics: { lanes: { v: "16 of 32", tone: "amber" }, passes: { v: "2", tone: "amber" }, speed: { v: "50%", tone: "amber" }, occ: null },
        focus: ["w1", "tl", "code"],
        scene: (p) => { delete p.ents.kern; p.ents.code = code;
          p.ents.w1 = Object.assign({}, w1, { s: 1.1, fill: lanes((i) => (i < 16 ? A : B)), tags: [{ text: "16 lanes + 16 lanes", tone: "amber" }] });
          p.ents.tl = Object.assign({}, tl, { segs: [seg(A, "pass 1: A"), seg(B, "pass 2: B")] });
          p.flows = [{ route: ["i1"], kind: "write", label: "path A", rate: 0.3, speed: 32 }, { route: ["i1"], kind: "req", label: "path B", rate: 0.3, speed: 30 }]; return p; },
      },
      {
        short: "Stripes", chapter: "insight", title: "Which lanes split does not matter. How many paths does.",
        body: ["Arrange the data so even lanes need A and odd lanes need B. It looks far worse: stripes across the warp.", "It costs exactly the same: <b>two paths, two passes</b>. The hardware counts how many different paths the warp must walk, <b>not which lanes</b> want them."],
        changes: ["~ Warp 1: split in half → alternating lanes", "~ Passes: still 2"],
        metrics: { lanes: { v: "16 of 32", tone: "amber" }, passes: { v: "2", tone: "amber" }, speed: { v: "50%", tone: "amber" }, occ: null },
        focus: ["w1", "tl", "code"],
        scene: (p) => { p.ents.w1.fill = lanes((i) => (i % 2 ? B : A)); p.ents.w1.tags = [{ text: "every other lane", tone: "amber" }]; return p; },
      },
      {
        short: "Four paths", chapter: "problem", title: "Four routines: four passes, a quarter of the speed",
        body: ["Now pick one of four routines by lane number. Each pass has only <b>8 of 32 lanes</b> doing useful work while the other 24 wait.", "Four passes, a <b>quarter of the throughput</b>, from code that reads as an ordinary choice over independent items."],
        table: { head: ["Arrangement", "Passes", "Speed"], rows: [["All 32 the same way", "1", "100%"], ["First 16, last 16", "2", "50%"], ["Alternating", "2", "50%"], ["Four routines", "4", "25%"]] },
        metrics: { lanes: { v: "8 of 32", tone: "red" }, passes: { v: "4", tone: "red" }, speed: { v: "25%", tone: "red" }, occ: null },
        focus: ["w1", "tl"],
        scene: (p) => { delete p.ents.code; p.ents.w1.fill = lanes((i) => [A, B, C, D][i % 4]); p.ents.w1.tags = [{ text: "four routines", tone: "red" }];
          p.ents.tl.segs = [seg(A, "pass 1"), seg(B, "pass 2"), seg(C, "pass 3"), seg(D, "pass 4")];
          p.flows = [["write", "A"], ["req", "B"], ["msg", "C"], ["res", "D"]].map(([kind, n], j) => ({ route: ["i1"], kind, label: "path " + n, rate: 0.22, speed: 28 + j * 2 })); return p; },
      },
      {
        short: "Sort first", chapter: "solution", title: "Keep the branch, sort the data",
        body: ["The fix is almost never deleting the branch. <b>Sort the work</b> so that threads travelling together want the same path, then launch.", "Now each warp sees one answer: one pass, all 32 lanes busy. Different warps on different paths cost nothing, because <b>divergence only counts inside a warp</b>."],
        callout: { kind: "tip", text: "The branch is still there. It just stops diverging, because every warp now gets one answer." },
        changes: ["~ Each warp: one path for all 32 lanes", "- Passes: 4 → 1"],
        metrics: { lanes: { v: "32 of 32", tone: "green" }, passes: { v: "1", tone: "green" }, speed: { v: "100%", tone: "green" }, occ: null },
        focus: ["dec", "w1", "w2", "w3", "w4", "tl"],
        scene: (p) => { const one = (w, t, n) => Object.assign({}, w, { fill: lanes(() => t), tags: [{ text: "all path " + n }] });
          p.ents.w1 = one(w1, A, "A"); p.ents.w2 = one(w2, B, "B"); p.ents.w3 = one(w3, C, "C"); p.ents.w4 = one(w4, D, "D");
          p.ents.tl.segs = [seg(A, "1 pass")];
          p.flows = [["i1", "write", "A"], ["i2", "req", "B"], ["i3", "msg", "C"], ["i4", "res", "D"]].map(([r, kind, n], j) => ({ route: [r], kind, label: "path " + n, rate: 0.28, speed: 32 + j * 2 })); return p; },
      },
      {
        short: "Many warps", chapter: "how", title: "A full SM hides the wait for memory",
        body: ["An <b>SM</b> holds many warps at once; in this tray each cube is a whole warp. When one asks memory for a number it waits hundreds of cycles, so the SM <b>runs another warp</b> meanwhile.", "With 256 threads a block and 32 registers a thread, 8 blocks fit: 64 warps, every slot. That is 100% <b>occupancy</b>."],
        table: { head: ["One A100 SM has room for", "At most"], rows: [["Registers", "65,536"], ["Shared memory", "164 KB"], ["Warps", "64"], ["Blocks", "32"]] },
        metrics: { lanes: null, passes: null, speed: null, occ: { v: "64 of 64", tone: "green" } },
        focus: ["sm", "slots", "mem", "regs"],
        scene: (p) => { for (const k of ["w1", "w2", "w3", "w4"]) delete p.ents[k].tags;
          Object.assign(p.ents, { sm, mem, regs, slots: Object.assign({}, slots, { fill: slotFill(64, 8), tags: [{ text: "8 waiting, 56 ready", tone: "amber" }] }) });
          p.links.m = L("sm", "mem", { style: "dashed" }); p.links.s = L("sm", "slots");
          p.flows = [toMem, { route: ["s"], kind: "msg", label: "next warp", rate: 0.5, speed: 40 }]; return p; },
      },
      {
        short: "Registers", chapter: "tradeoff", title: "More registers per thread, fewer warps to switch to",
        body: ["Registers are handed out per thread, so every thread in the block pays. Raise <b>registers per thread</b> from 32 to 64 and only 4 blocks fit; at 128, only 2: 16 warps.", "Yet occupancy is a means, not a goal. A <b>fast kernel at 25%</b> beats a slow one at 75%. Raise it only when the SM stalls with nothing to run."],
        table: { head: ["Registers", "Blocks", "Occupancy"], rows: [["32", "8", "100%"], ["40", "6", "75%"], ["64", "4", "50%"], ["128", "2", "25%"]] },
        callout: { kind: "warn", text: "It falls in steps, not smoothly: 32 to 40 registers costs two whole blocks. Often the fix is to shave a couple of variables." },
        changes: ["~ Registers per thread: 32 → 128", "- Warps on the SM: 64 → 16"],
        metrics: { lanes: null, passes: null, speed: null, occ: { v: "16 of 64", tone: "red" } },
        focus: ["sm", "slots", "mem", "regs"],
        scene: (p) => { p.ents.regs = Object.assign({}, regs, { v: 128, tags: [{ text: "128", tone: "violet" }] });
          p.ents.slots = Object.assign({}, slots, { fill: slotFill(16, 8), tags: [{ text: "16 of 64 slots", tone: "red" }] }); return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["You write one <b>thread</b>; the hardware runs <b>warps</b> of 32 in lockstep. 33 threads cost the same as 64.", "An <b>if</b> that splits a warp runs each path in turn. Only the number of paths counts: two paths, two passes, half the speed.", "<b>Sort the data</b> so each warp wants one path. Different warps on different paths cost nothing.", "An SM hides memory waits by switching between <b>resident warps</b>; registers and shared memory per block decide how many fit.", "<b>Occupancy</b> is a means, not a goal. Raise it only when the SM has nothing to run."],
        metrics: { lanes: { v: "32 of 32", tone: "green" }, passes: "1", speed: { v: "100%", tone: "green" }, occ: "16 of 64" },
        frame: "all",
        scene: (p) => { p.ents.slots.tags = []; return p; },
      },
    ],
  };
})();
