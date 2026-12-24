/* Walkthrough: the memory ladder. Where the data sits decides how fast the chip can work.
   The ladder is one stepped pile (small and fast on top, big and slow below); a number is fetched
   from each rung in turn while a clock bar, drawn in tens, shows how long the sums wait. */
(window.WALKS = window.WALKS || {}).gpu = (function () {
  /* positions: u runs across the screen, v down it */
  const at = (u, v) => ({ x: (u + v) / 2, y: (v - u) / 2 });
  const RUNGS = [
    { text: "Registers", tint: "green", cycles: "~1", tens: 0.15 },
    { text: "Shared memory", tint: "teal", cycles: "~30", tens: 1.48 },
    { text: "L2 cache", tint: "blue", cycles: "~200", tens: 2.3 },
    { text: "Card's main memory", tint: "amber", cycles: "~450", tens: 2.65 },
    { text: "Computer's memory", tint: "rose", cycles: "~10,000", tens: 4 },
  ];
  /* the ladder, with the rung being fetched from called out */
  const ladderAt = (cur, lit) => Object.assign({ type: "layers", s: 1.3, size: 60, label: "The memory ladder",
    items: RUNGS.map((r, i) => { const on = lit ? lit.includes(i) : cur < 0 || i === cur; return { text: r.text, tint: on ? r.tint : "slate", tone: (lit ? on : i === cur) ? (lit ? "green" : "amber") : "" }; }) }, at(-12, -10));
  const units = Object.assign({ type: "chip", glyph: "math", label: "The arithmetic units", tint: "orange", s: 1.35, pins: 6 }, at(-12, 22));
  const clockAt = (i, text) => Object.assign({ type: "bar", v: RUNGS[i].tens, max: 4, h: 70, w: 1.5, ghost: true, tint: RUNGS[i].tint, label: "Cycles to fetch",
    tags: [{ text: text || RUNGS[i].cycles + " cycle" + (i ? "s" : ""), tone: i >= 3 ? "red" : i === 2 ? "amber" : "green" }] }, at(-31, 12));
  const bend = at(9, 0);
  const tile = Object.assign({ type: "cells", n: 16, cols: 4, tint: "teal", s: 1.2, fill: 16, label: "A tile, kept on the top floors" }, at(9, 21));
  const L = (from, to, extra) => Object.assign({ from, to, heads: "both" }, extra);
  const fetchFrom = (i, speed, kind) => ({
    ents: { ladder: ladderAt(i), units, clock: clockAt(i) },
    links: { up: L("ladder", "units") },
    flows: [{ route: ["up"], bounce: true, rate: 0.5, speed, kind: kind || "req", label: "number" }],
  });
  return {
    title: "The memory ladder: where the data sits decides the speed",
    summary: "A graphics chip does its sums in one place, and the numbers it needs may be stored on any of five floors, each slower to reach than the one above: about 1 cycle at the top, about 10,000 at the bottom. Fetch from each floor and watch the clock.",
    plain: "a graphics chip can do thousands of sums at once, but only on numbers it is holding right now. Those numbers live on a ladder of memories: a tiny fast one next to the sums, then bigger and slower ones, down to the computer's own memory at the far end of the link that plugs the card in. Each rung down is slower: about 1 tick of the clock at the top, about 10,000 at the bottom. This walk fetches the same number from each rung and reads the clock, then shows what fast code does about it.",
    reallife: "A chef with a hand's reach of chopping board, a shelf behind, a fridge across the kitchen, a storeroom down the corridor, and a wholesaler across town. The knife work is the same speed everywhere; what decides the night is how often the chef has to walk.",
    startby: "Press Next to fetch a number from each floor in turn, top to bottom, and read the clock; then see what fast code does. Arrow keys work too.",
    terms: [
      ["HBM", "high-bandwidth memory: the card’s own main memory, 80 gigabytes on the A100, roomy but slow to reach"],
      ["arithmetic units", "the parts of the chip that actually do the sums; thousands of them, all at once"],
      ["registers", "the tiny store right next to the arithmetic units; the fastest memory there is and the smallest"],
      ["shared memory", "a small fast scratchpad a group of threads on the chip can share, one floor below registers"],
      ["cache", "a copy of recently used data kept closer to the sums than the main memory, so the next read is quicker"],
      ["cycle", "one tick of the chip's clock; a sum takes about one, a fetch from main memory takes hundreds"],
      ["bandwidth", "how much data can move between two floors per second; the real limit on most model code"],
      ["tiling", "cutting a big calculation into blocks small enough to live on the fast floors while they are worked on"],
      ["kernel", "a function that runs on the graphics chip"],
      ["A100", "the graphics card this lab takes its figures from"],
      ["byte", "the basic unit of memory: eight bits"],
      ["per byte", "for each byte fetched"],
      ["L2 cache", "a store on the card that every part of the chip shares, kept by the hardware"],
      ["roofline", "a picture of a card's two limits, what its memory allows and what its arithmetic allows; it has its own tab"],
      ["tensor cores", "special units that only multiply small matrices, much faster than the ordinary ones; they have their own tab"],
    ],
    metrics: [{ k: "floor", label: "Fetching from" }, { k: "cycles", label: "Cycles to fetch" }, { k: "idle", label: "Sums waiting" }],
    legend: [{ kind: "req", label: "a fetch going out" }, { kind: "res", label: "data coming back" }, { kind: "heavy", label: "a large load moving" }],
    goals: [
      { text: "Why the sums spend most of their time waiting", step: 5 },
      { text: "The five floors of memory and how far apart they are", step: 6 },
      { text: "What fast code does: fetch once, reuse many times", step: 7 },
    ],
    steps: [
      {
        short: "The sums", chapter: "problem", title: "Thousands of sums, nothing to add",
        body: ["The chip's <b>arithmetic units</b> can do thousands of multiplications per tick of the clock. On their own, they are idle: a sum needs numbers, and the numbers are somewhere else, on a <b>ladder of memories</b>.", "This is the graphics chip from the two machines above: it spent its silicon on sums, not on hiding slow memory, so where the numbers are decides everything."],
        callout: { kind: "idea", text: "A graphics chip is rarely limited by how fast it can add. It is limited by how fast it can be fed." },
        metrics: { floor: "nowhere yet", cycles: null, idle: { v: "all of them", tone: "red" } },
        focus: ["units", "ladder"],
        scene: { ents: { ladder: ladderAt(-1), units: Object.assign({}, units, { state: "dim", tags: [{ text: "waiting for numbers", tone: "amber" }] }) }, links: { up: L("ladder", "units", { style: "dashed" }) }, flows: [] },
      },
      {
        short: "Registers", chapter: "technique", title: "Floor one: registers, about one cycle",
        body: ["The number is in a <b>register</b>, right beside the arithmetic unit. Fetching it takes about <b>one tick</b>, so the sum happens at full speed and the clock bar barely rises.", "Registers are tiny: a few dozen numbers per thread. Everything cannot live here, so the question is what does."],
        changes: ["+ Fetch from registers: 1 cycle"],
        metrics: { floor: "registers", cycles: { v: "~1", tone: "green" }, idle: { v: "none", tone: "green" } },
        focus: ["ladder", "units", "clock"],
        scene: fetchFrom(0, 130),
      },
      {
        short: "Shared", chapter: "technique", title: "Floor two: shared memory, about thirty",
        body: ["One floor down: a scratchpad shared by the threads of one block. About <b>thirty cycles</b> to fetch.", "A sum that waits thirty cycles for every number runs at a thirtieth of full speed, unless the chip has other work queued to switch to meanwhile. That queue is how a graphics chip <b>hides the wait</b>."],
        callout: { kind: "tip", text: "The clock bar is drawn in tens: each quarter of its height is ten times more cycles than the quarter below. Otherwise the last floor would be the only bar you could see." },
        changes: ["+ Fetch from shared memory: ~30 cycles"],
        metrics: { floor: "shared memory", cycles: { v: "~30", tone: "green" }, idle: "a few" },
        focus: ["ladder", "units", "clock"],
        scene: fetchFrom(1, 95),
      },
      {
        short: "L2", chapter: "technique", title: "Floor three: the cache, about two hundred",
        body: ["The <b>L2 cache</b> holds copies of recently used data for the whole chip. About <b>two hundred cycles</b> away.", "Now the units are properly waiting. Two hundred ticks is two hundred sums that did not happen."],
        changes: ["+ Fetch from L2: ~200 cycles"],
        metrics: { floor: "L2 cache", cycles: { v: "~200", tone: "amber" }, idle: { v: "most", tone: "amber" } },
        focus: ["ladder", "units", "clock"],
        scene: fetchFrom(2, 65),
      },
      {
        short: "Main memory", chapter: "technique", title: "Floor four: the card's main memory, about 450",
        body: ["The <b>card's main memory</b> (HBM in the table above) is where the model's weights actually live: 80 gigabytes on the A100, about <b>450 cycles</b> away.", "Every weight a model uses comes from here at least once. Fast code fetches each one once and reuses it many times on the upper floors."],
        callout: { kind: "tip", text: "The number that matters is how many sums you do per byte fetched from here. The A100 needs about 150, the number from the first card; fewer, and the chip waits." },
        changes: ["+ Fetch from the card's main memory: ~450 cycles"],
        metrics: { floor: "card's main memory", cycles: { v: "~450", tone: "amber" }, idle: { v: "nearly all", tone: "red" } },
        focus: ["ladder", "units", "clock"],
        scene: (() => { const s = fetchFrom(3, 48); s.ents.ladder.items[3].text = "Card's main memory: the weights"; return s; })(),
      },
      {
        short: "Off the card", chapter: "problem", title: "Floor five: the computer's memory, about ten thousand",
        body: ["If the data is not on the card at all, it comes from the <b>computer's own memory</b>, over the link that plugs the card in. About <b>ten thousand cycles</b>: the clock bar is full.", "Code that fetches from here inside a loop is slow in a way no clever arithmetic can fix. Every such trip has to be designed out."],
        table: { head: ["Floor", "Cycles to fetch"], rows: [["Registers", "~1"], ["Shared memory", "~30"], ["L2 cache", "~200"], ["Card's main memory", "~450"], ["Computer's memory", "~10,000"]] },
        changes: ["+ Fetch over the link: ~10,000 cycles"],
        metrics: { floor: "the computer's memory", cycles: { v: "~10,000", tone: "red" }, idle: { v: "all of them", tone: "red" } },
        focus: ["ladder", "units", "clock"],
        scene: (() => { const s = fetchFrom(4, 26, "heavy"); s.ents.units = Object.assign({}, units, { state: "hot" }); s.links.up.style = "dashed"; s.links.up.label = "over the link"; s.links.up.labelTone = "red"; s.links.up.labelAt = 0.72; return s; })(),
      },
      {
        short: "Fast code", chapter: "solution", title: "What fast code does: fetch once, reuse many times",
        body: ["Cut the calculation into <b>tiles</b> small enough to fit on the upper floors. Fetch a tile from main memory once, in one piece, then do every sum that needs it from shared memory and registers before fetching the next.", "The same sums, far fewer trips: with tiles 32 wide, each number comes up from main memory <b>32 times less often</b>. That is the whole trick behind every fast kernel."],
        callout: { kind: "idea", text: "Count fetches, not sums. Then arrange the work so that each fetch from a slow floor feeds as many sums as possible." },
        pair: [{ title: "Without tiles", text: "The sums keep going back down the ladder for their numbers." }, { title: "Tiles 32 wide", text: "Each number comes up from main memory 32 times less often.", tone: "green" }],
        changes: ["+ Each tile fetched once, in one piece", "~ Sums run from the top two floors"],
        metrics: { floor: "mostly the top two", cycles: { v: "~1 to 30", tone: "green" }, idle: { v: "few", tone: "green" } },
        focus: ["ladder", "tile", "units", "clock"],
        scene: (() => { const s = fetchFrom(1, 95); s.ents.ladder = ladderAt(-1, [0, 1]);
          s.ents.clock = clockAt(1, "~1 to 30 cycles"); s.ents.units = Object.assign({}, units, { state: "lit" }); s.ents.tile = tile;
          s.links = { load: L("ladder", "tile", { heads: "end", via: [[bend.x, bend.y]], label: "once, in one piece" }), use: L("tile", "units", { label: "reused, many times", labelTone: "green" }) };
          s.flows = [{ route: ["load"], kind: "heavy", label: "tile", rate: 0.12, speed: 40 }, { route: ["use"], bounce: true, rate: 1.2, speed: 120 }]; return s; })(),
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["The chip is limited by how fast it is <b>fed</b>, not how fast it adds.", "Five floors: <b>registers</b> ~1, <b>shared memory</b> ~30, <b>L2</b> ~200, <b>the card's main memory</b> ~450, <b>the computer's memory</b> ~10,000 cycles.", "Fast code <b>fetches once and reuses many times</b>: tiles on the upper floors.", "Count fetches, not sums."],
        callout: { kind: "next", text: "The memory ladder tab takes each floor in turn. The rest of this lab covers threads and warps, the roofline, access patterns, tiling, tensor cores, fusion and compilers." },
        metrics: { floor: "mostly the top two", cycles: { v: "~1 to 30", tone: "green" }, idle: { v: "few", tone: "green" } },
        frame: "all",
      },
    ],
  };
})();
