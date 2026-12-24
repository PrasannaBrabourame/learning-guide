/* Walkthrough on the GPU lab's memory ladder tab: the card drawn as a floor plan, so who can reach each memory
   is visible. A layer's weights start in HBM, a tile is staged in one block's shared memory, each thread keeps
   its running total in registers, L2 catches a re-read nobody arranged; then the two traps, a register spill
   and a copy off the card inside the loop; and the one move all fast code repeats. */
(window.WALKS = window.WALKS || {})["gpu-mem"] = (function () {
  /* positions: u runs across the screen, v down it; fast memories at the top, slow ones below */
  const at = (u, v) => ({ x: (u + v) / 2, y: (v - u) / 2 });
  const sm1 = Object.assign({ type: "chip", glyph: "SM", label: "SM 1", tint: "slate", s: 1.15 }, at(-6, -18));
  const sm2 = Object.assign({ type: "chip", glyph: "SM", label: "SM 2", tint: "slate", s: 1.0 }, at(20, -10));
  const regs = Object.assign({ type: "cells", n: 8, cols: 4, tint: "green", s: 1.2, fill: 0, label: "Registers: 256 KB" }, at(-20, -21));
  const smem = Object.assign({ type: "cells", n: 16, cols: 4, tint: "teal", s: 1.15, fill: 0, label: "Shared memory: 164 KB" }, at(8, -24));
  const l2 = Object.assign({ type: "db", label: "L2 cache: 40 MB", tint: "blue", s: 1.0 }, at(2, -4));
  const hbm = Object.assign({ type: "db", label: "HBM: 80 GB", tint: "amber", s: 1.35 }, at(2, 17));
  const host = Object.assign({ type: "db", label: "The computer's memory", tint: "rose", s: 1.15 }, at(2, 46));
  const bw1 = Object.assign({ type: "bar", v: 2000, max: 2000, w: 1.5, tint: "amber", label: "From HBM", tags: [{ text: "2,000 GB/s", tone: "amber" }] }, at(16, 30));
  const bw2 = Object.assign({ type: "bar", v: 64, max: 2000, w: 1.5, ghost: true, tint: "rose", label: "Over PCIe", tags: [{ text: "~64 GB/s", tone: "red" }] }, at(24, 34));
  const L = (from, to, extra) => Object.assign({ from, to, heads: "both" }, extra);
  const links = () => ({ h: L("hbm", "l2"), a: L("l2", "sm1"), b: L("l2", "sm2"), s: L("sm1", "smem"), r: L("sm1", "regs") });
  const who = (text) => [{ text, tone: "violet" }];
  const plain = (e) => { const c = Object.assign({}, e); delete c.tags; return c; };
  const tileUp = { route: ["h", "a", "s"], kind: "heavy", label: "tile", rate: 0.16, speed: 42 };
  const reads = { route: ["s"], bounce: true, kind: "msg", rate: 1.0, speed: 95 };
  const total = { route: ["r"], bounce: true, kind: "res", rate: 1.3, speed: 130 };
  return {
    title: "Five memories, five owners: what each rung is for",
    summary: "The card drawn as a floor plan, so you can see who reaches each memory. Follow a layer's weights from HBM into one block's shared memory and one thread's registers, watch L2 catch a re-read nobody planned, then hit the two traps: a register spill and a copy off the card inside the loop.",
    plain: "every memory on the card has a size, an owner and a job. Registers belong to one thread and hold its running totals. Shared memory belongs to one block and holds the tile everyone is reading. L2 belongs to the whole card and quietly catches repeat reads. HBM holds everything and is where every kernel starts and ends. The computer's own memory sits off the card altogether. Fast code is the same move again and again: lift the data one rung and use it many times while it is there.",
    reallife: "A kitchen at service. What is in your hand, what is on your own board, the shared pass, the walk-in fridge, and a warehouse across town. Each cook owns their board; the whole line shares the pass; nobody should be driving to the warehouse mid-service.",
    startby: "Press Next to follow a layer's weights from HBM up to one thread, and watch the label above each memory say who can see it. Arrow keys work too.",
    terms: [
      ["HBM", "high-bandwidth memory: the card's main memory, 80 GB on the A100"],
      ["L2 cache", "a 40 MB store the whole card shares, keeping copies of recently used data; the hardware runs it, not you"],
      ["L1", "a small cache inside each SM, which splits its space with shared memory"],
      ["cache", "a copy of recently used data kept nearer the sums, so the next read is quicker"],
      ["hit", "the data was already in the cache, so nothing had to come from further down"],
      ["SM", "streaming multiprocessor: one of the A100's 108 sub-processors"],
      ["shared memory", "the fast scratch space the threads of one block share"],
      ["registers", "the fastest store there is: each thread's own few dozen numbers"],
      ["thread", "one lane of work, running the kernel on its own data"],
      ["block", "a group of threads that runs on one SM and shares its shared memory"],
      ["kernel", "a function that runs on the GPU"],
      ["tile", "a small square of the data, loaded once and reused while it sits on a fast rung"],
      ["weights", "the numbers a model has learnt; they live in HBM"],
      ["activations", "the in-between results a model produces as it runs"],
      ["cycle", "one tick of the chip's clock, roughly a billionth of a second"],
      ["spill", "when a kernel wants more registers than fit, the compiler parks some in HBM"],
      ["compiler", "the program that turns your kernel into instructions for the chip"],
      ["bandwidth", "how many bytes a second can flow"],
      ["GB/s", "gigabytes a second: HBM manages about 2,000, PCIe about 64"],
      ["PCIe", "the slot and link that connects a graphics card to the rest of the computer"],
      ["tensor", "a block of numbers, such as a layer's weights"],
      [".cpu()", "a call that copies a tensor from the card to the computer's own memory"],
      ["fusion", "doing several steps in one kernel, so in-between results never go back to HBM"],
      ["FlashAttention", "attention worked out in tiles, so its big in-between table is never written to HBM"],
      ["KV cache", "the stored keys and values for every token so far, kept so they are not worked out again"],
      ["arithmetic units", "the parts of the chip that do the sums"],
      ["GPU", "graphics processing unit: the chip that does thousands of small calculations at once"],
      ["CPU", "the computer's general-purpose processor, fast at one thing at a time"],
      ["A100", "the graphics card this lab takes its figures from"],
      ["roofline", "a picture of a card's two limits, what its memory allows and what its arithmetic allows; the next tab"],
    ],
    metrics: [{ k: "rung", label: "The rung" }, { k: "who", label: "Who can see it" }, { k: "cycles", label: "Cycles away" }],
    legend: [{ kind: "heavy", label: "a tile moving up" }, { kind: "msg", label: "a read from shared memory" }, { kind: "res", label: "data coming back" }, { kind: "bad", label: "a trip that should not happen" }],
    goals: [
      { text: "Where the numbers start and end", step: 1 },
      { text: "What shared memory, registers and L2 are each for, and who sees them", step: 4 },
      { text: "The two traps: a register spill and a copy off the card", step: 6 },
      { text: "The one move all fast code repeats", step: 7 },
    ],
    steps: [
      {
        short: "HBM", chapter: "concept", title: "The numbers start, and end, in HBM",
        body: ["A layer's <b>weights</b> and its activations live in <b>HBM</b>, the card's main memory: 80 GB at about 2.0 TB/s. Every kernel reads from here and writes back to here.", "It is roomy and it is the <b>bottleneck</b>: about 450 cycles away, and the card wants about 150 sums for every byte it fetches."],
        table: { head: ["HBM on the A100", ""], rows: [["Holds", "80 GB"], ["Speed", "about 2.0 TB/s"], ["Distance", "~450 cycles"], ["Who sees it", "everything"]] },
        callout: { kind: "idea", text: "If you remember one rung, remember this one. The roofline, access patterns, tiling and fusion all exist because of the gap between HBM and the sums." },
        metrics: { rung: "HBM", who: "everything", cycles: { v: "~450", tone: "amber" } },
        focus: ["hbm", "l2", "sm1", "sm2"],
        scene: { ents: { sm1, sm2, regs, smem, l2, hbm: Object.assign({}, hbm, { tags: who("everything sees it") }) }, links: links(),
          flows: [{ route: ["h", "a"], kind: "req", label: "read", back: "res", backLabel: "write back", bounce: true, rate: 0.35, speed: 40 }] },
      },
      {
        short: "Shared", chapter: "how", title: "Shared memory: one block's staging area",
        body: ["A block loads a <b>tile</b> of weights from HBM <b>once</b>, into shared memory beside its SM. Then all 256 of its threads read it many times, about 30 cycles a read.", "Only that block sees it. It is <b>164 KB per SM</b>, split with the L1 cache, and it is the reason tiling works at all."],
        table: { head: ["Shared memory", ""], rows: [["Holds", "164 KB per SM, split with L1"], ["Distance", "~30 cycles"], ["Who sees it", "one block"], ["Used for", "a tile, loaded once, read many times"]] },
        changes: ["+ A tile, lifted from HBM once", "+ Many quick reads from shared memory"],
        metrics: { rung: "shared memory", who: "one block", cycles: { v: "~30", tone: "green" } },
        focus: ["smem", "sm1", "l2", "hbm"],
        scene: (p) => { p.ents.hbm = plain(hbm); p.ents.smem = Object.assign({}, smem, { fill: 16, tags: who("one block sees it") }); p.flows = [tileUp, reads]; return p; },
      },
      {
        short: "Registers", chapter: "how", title: "Registers: one thread's own",
        body: ["Each thread keeps its <b>running total</b> and its loop counter in registers, about <b>1 cycle</b> away. Nobody else can see them.", "The SM has 256 KB of them, 65,536 registers of 32 bits, shared out among every thread it holds. So each thread gets only a <b>few dozen</b>."],
        table: { head: ["Registers", ""], rows: [["Holds", "256 KB per SM"], ["Distance", "~1 cycle"], ["Who sees it", "one thread"], ["Used for", "running totals, loop counters"]] },
        changes: ["+ A running total, kept in a register"],
        metrics: { rung: "registers", who: "one thread", cycles: { v: "~1", tone: "green" } },
        focus: ["regs", "sm1", "smem"],
        scene: (p) => { p.ents.smem = plain(p.ents.smem); p.ents.regs = Object.assign({}, regs, { fill: 1, tags: who("one thread sees it") }); p.flows = [total, Object.assign({}, reads, { rate: 0.6 })]; return p; },
      },
      {
        short: "L2", chapter: "insight", title: "L2: the safety net nobody arranged",
        body: ["SM 2 asks for the same weights SM 1 just used. They are still in <b>L2</b>, 40 MB shared by the whole card, so they come back in about 200 cycles without a trip to HBM.", "You never allocate L2; <b>the hardware runs it</b>. Two kernels can look identical and differ only in whether one happens to fit in it."],
        table: { head: ["L2 cache", ""], rows: [["Holds", "40 MB, for the whole card"], ["Distance", "~200 cycles"], ["Who sees it", "every SM"], ["Run by", "the hardware, not you"]] },
        changes: ["+ SM 2 reads the same weights", "~ Served from L2: no trip to HBM"],
        metrics: { rung: "L2 cache", who: "every SM", cycles: { v: "~200", tone: "amber" } },
        focus: ["l2", "sm1", "sm2"],
        scene: (p) => { p.ents.regs = plain(p.ents.regs); p.ents.l2 = Object.assign({}, l2, { tags: who("every SM sees it") });
          p.flows = [{ route: ["b"], reverse: true, bounce: true, kind: "req", label: "same weights?", back: "res", backLabel: "hit", rate: 0.35, speed: 38 }]; return p; },
      },
      {
        short: "Budgets", chapter: "tradeoff", title: "Ask for more, fit fewer, or spill",
        body: ["Registers and shared memory are <b>budgets per SM</b>. Give each thread more registers, or each block more shared memory, and fewer blocks fit on the SM at once.", "Ask for far too many registers and the compiler <b>spills</b> some to HBM. A variable that looks local now costs a main-memory trip, about 450 cycles."],
        pair: [{ title: "A bit too many", text: "Fewer blocks fit on the SM, so fewer are on hand to hide waits." }, { title: "Far too many", text: "Registers spill to HBM: a local variable costs a main-memory trip." }],
        changes: ["~ Registers: every slot taken", "+ Spilled values travel to HBM and back"],
        metrics: { rung: "registers, spilled to HBM", who: "one thread", cycles: { v: "~450", tone: "red" } },
        focus: ["regs", "sm1", "l2", "hbm"],
        scene: (p) => { p.ents.l2 = plain(l2); p.ents.regs = Object.assign({}, regs, { fill: Array.from({ length: 8 }, () => ({ t: "rose", state: "bad" })), tags: [{ text: "too many: spilled", tone: "red" }] });
          p.flows = [{ route: ["r", "a", "h"], reverse: true, kind: "bad", label: "spill", rate: 0.35, speed: 40 }]; return p; },
      },
      {
        short: "Off the card", chapter: "problem", title: "The rung people fall off: off the card",
        body: ["The computer's own memory is reached over <b>PCIe</b>, the link that plugs the card in: about 10,000 cycles away and roughly <b>thirty times less bandwidth</b> than HBM.", "A stray <b>.cpu()</b> inside a loop, or a tensor that is not where you think it is, puts this rung in every step. The code reads normally and runs slower than with no GPU at all."],
        table: { head: ["Rung", "Bandwidth", "Distance"], rows: [["HBM", "about 2,000 GB/s", "~450 cycles"], ["The computer's memory, over PCIe", "roughly 64 GB/s", "~10,000 cycles"]] },
        callout: { kind: "warn", text: "Leaving the card at all costs roughly twenty times what reaching its own memory does. Load weights at startup and return results at the end; never visit inside a loop." },
        changes: ["+ A .cpu() copy inside the loop, every step"],
        metrics: { rung: "the computer's memory", who: "the CPU", cycles: { v: "~10,000", tone: "red" } },
        focus: ["host", "hbm", "bw1", "bw2"],
        scene: (p) => { p.ents.regs = Object.assign({}, regs, { fill: 1 }); Object.assign(p.ents, { host, bw1, bw2 });
          p.links.p = L("hbm", "host", { style: "dashed", label: "PCIe", labelTone: "red", labelAt: 0.55 });
          p.flows = [{ route: ["p"], bounce: true, kind: "bad", label: ".cpu()", rate: 0.3, speed: 18 }]; return p; },
      },
      {
        short: "Up a rung", chapter: "solution", title: "One move, repeated: lift it a rung, use it many times",
        body: ["Every fast kernel makes the same move: <b>get the data one rung higher</b>, and <b>use it more times</b> while it is there.", "Here the tile comes up from HBM once, the threads read it from shared memory again and again, and each running total never leaves its register. Nothing crosses PCIe inside the loop."],
        callout: { kind: "idea", text: "Tiling does it, fusion does it, FlashAttention does it, and the KV cache is the same instinct applied to a different problem." },
        changes: ["- The copy off the card", "+ One tile up, many reads, totals kept in registers"],
        metrics: { rung: "the top two", who: "one block, one thread", cycles: { v: "~1 to 30", tone: "green" } },
        focus: ["hbm", "l2", "sm1", "smem", "regs"],
        scene: (p) => { p.links.p.style = "off"; delete p.links.p.label; p.ents.smem = Object.assign({}, smem, { fill: 16 }); p.flows = [tileUp, reads, total]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["<b>HBM</b> (80 GB, everyone): where data starts and ends, and the bottleneck for most real work.", "<b>Shared memory</b> (164 KB per SM, one block): the staging area for a tile. <b>Registers</b> (256 KB per SM, one thread): running totals.", "<b>L2</b> (40 MB, every SM) is run by the hardware and catches reuse you never arranged.", "Too many registers means fewer blocks, then a <b>spill</b> to HBM. A copy <b>off the card</b> in a loop is the slowest rung of all.", "All fast code: <b>lift the data a rung and use it many times</b>."],
        callout: { kind: "tip", text: "The cycle counts are rough and change between generations. Treat them as orders of magnitude; the order of the rungs is what stays true." },
        metrics: { rung: "the top two", who: "one block, one thread", cycles: { v: "~1 to 30", tone: "green" } },
        frame: "all",
      },
    ],
  };
})();
