/* Walkthrough on the Batching & paging tab: eight requests wanting 8 to 210 tokens share four slots. Static batching
   leaves slots idle until the longest request ends; continuous batching refills between steps. Then the KV cache pool:
   reserve the maximum, grow contiguously, or page it in fixed blocks with a table, which also lets prompts be shared. */
(window.WALKS = window.WALKS || {})["llm-lmbatch"] = (function () {
  const REQ = [12, 140, 8, 95, 30, 210, 15, 60];
  const TINT = ["violet", "teal", "amber", "blue", "green", "rose", "orange", "sand"];
  const UNIT = 20 / 350, LEFT = -10, YS = [-3.3, -1.1, 1.1, 3.3];
  /* one slot as a strip of decode steps: [request index or -1 for idle, steps] */
  const strip = (k, runs, idleBad, lit) => {
    const steps = runs.reduce((a, r) => a + r[1], 0);
    return { type: "timeline", x: LEFT + steps * UNIT / 2, y: YS[k], s: 1, unit: UNIT,
      segs: runs.map(([r, w]) => (r < 0 ? Object.assign({ w, tint: idleBad ? "red" : "paper", text: "idle" }, idleBad ? { state: "bad" } : {})
        : Object.assign({ w, tint: lit && !lit.includes(r) ? "slate" : TINT[r], text: String(REQ[r]) }, lit && lit.includes(r) ? { state: "lit" } : {}))) };
  };
  const FIRST = [[[0, 12], [-1, 128]], [[1, 140]], [[2, 8], [-1, 132]], [[3, 95], [-1, 45]]];
  const STATIC = [[[0, 12], [-1, 128], [4, 30], [-1, 180]], [[1, 140], [5, 210]], [[2, 8], [-1, 132], [6, 15], [-1, 195]], [[3, 95], [-1, 45], [7, 60], [-1, 150]]];
  const CONT = [[[0, 12], [5, 210]], [[1, 140], [-1, 82]], [[2, 8], [4, 30], [6, 15], [7, 60], [-1, 109]], [[3, 95], [-1, 127]]];
  const slots = (plan, idleBad, lit) => ({ s1: strip(0, plan[0], idleBad, lit), s2: strip(1, plan[1], idleBad, lit), s3: strip(2, plan[2], idleBad, lit), s4: strip(3, plan[3], idleBad, lit) });
  const W = { type: "chip", x: -15, y: 0, s: 1.1, glyph: "W", tint: "slate", label: "One pass over the weights" };
  const feeds = () => ({ f1: { from: "W", to: [LEFT - 0.6, YS[0]] }, f2: { from: "W", to: [LEFT - 0.6, YS[1]] }, f3: { from: "W", to: [LEFT - 0.6, YS[2]] }, f4: { from: "W", to: [LEFT - 0.6, YS[3]] } });
  const pass = [1, 2, 3, 4].map((i) => ({ route: ["f" + i], kind: "msg", rate: 0.3, speed: 40 }));
  /* the KV pool: 128 blocks of 16 tokens; conversations A 9, B 28, C 4, D 17 blocks in use */
  const CT = { A: "violet", B: "teal", C: "amber", D: "blue" };
  const USE = { A: 9, B: 28, C: 4, D: 17 };
  const pool = (mode, tag, tone) => {
    let fill = [];
    if (mode === "reserve") for (const c of "ABCD") { for (let i = 0; i < 32; i++) fill.push(i < USE[c] ? CT[c] : "paper"); }
    else if (mode === "grow") {
      const gap = (n) => { for (let i = 0; i < n; i++) fill.push({ t: "red", state: "bad" }); };
      const run = (c) => { for (let i = 0; i < USE[c]; i++) fill.push(CT[c]); };
      run("A"); gap(4); run("B"); gap(5); run("C"); gap(5); run("D");
      while (fill.length < 128) fill.push(null);
    } else {
      /* scattered: blocks dealt round the conversations wherever space is free */
      const left = Object.assign({}, USE), order = [];
      while (order.length < 58) for (const c of "ABCD") if (left[c] > 0) { order.push(c); left[c]--; }
      fill = Array(128).fill(null);
      order.forEach((c, i) => { fill[(i * 37) % 128] = c; });
      let waste = 0;
      fill = fill.map((c, i) => {
        if (!c) { if (waste < 2 && i % 41 === 7) { waste++; return { t: "red", state: "bad" }; } return null; }
        if (mode === "share" && (c === "A" || c === "B") && i % 3 === 0) return { t: "green", state: "good" };
        return CT[c];
      });
      for (let i = 0; waste < 2 && i < 128; i++) if (fill[i] === null) { fill[i] = { t: "red", state: "bad" }; waste++; }
    }
    return { type: "cells", x: 0, y: 11, n: 128, cols: 16, cell: 4.5, fill, label: "KV pool: 128 blocks of 16 tokens", tags: [{ text: tag, tone, dy: -40 }] };
  };
  const table = (tag) => ({ type: "doc", x: 10, y: 9, s: 1.1, pile: 2, label: "Block table", tags: [{ text: tag, tone: "muted" }] });
  return {
    title: "Many conversations, one card",
    summary: "Eight requests share four slots on one card. Watch static batching leave slots idle until the longest request ends, and continuous batching refill them between steps. Then share one pool of cache memory three ways and see why fixed blocks with a table win.",
    plain: "reading a model's weights to write one token costs the same whether one conversation is waiting or forty. So a card pays for itself by serving as many conversations at once as it can. Two things get in the way: requests finish at very different times, and each one needs cache memory that grows as it writes. This walk fixes the first by refilling slots between steps and the second by cutting memory into small blocks.",
    reallife: "A taxi rank at a station. Send cars only in convoys and most wait empty for the slowest fare; send each car the moment it is free and the rank keeps moving. Park them nose to tail and gaps open up that no car fits; give each its own numbered bay and every space gets used.",
    startby: "Press Next and watch the slots fill, idle and refill, then the memory pool. Arrow keys work too.",
    terms: [
      ["W", "the model's weights, read once for every decode step"],
      ["weights", "the model's learnt numbers"],
      ["token", "one word-sized piece of text"],
      ["request", "one conversation asking for an answer; the number on each is how many tokens it wants"],
      ["decode step", "one pass over the weights that writes one more token for every conversation in the batch"],
      ["batch", "the conversations processed together in one pass"],
      ["slot", "one place in the batch, held by one conversation"],
      ["slot-step", "one slot for one decode step: the unit of work the card offers"],
      ["static batching", "fix the batch, run it until every request in it is done, then start the next"],
      ["continuous batching", "add and remove requests between decode steps"],
      ["utilisation", "the share of slots doing useful work"],
      ["idle", "a slot doing nothing while the card runs"],
      ["prefill", "reading a new request's whole prompt in one pass before it writes anything"],
      ["tail latency", "how slow the unlucky requests are, not the average"],
      ["KV cache", "the stored keys and values for every token so far, so they are not worked out again"],
      ["KV pool", "the memory set aside on the card for every conversation's KV cache"],
      ["block", "a small fixed-size piece of the pool, holding 16 tokens' keys and values"],
      ["contiguous", "side by side in one unbroken run"],
      ["fragmentation", "free memory that exists but is unusable because of its shape"],
      ["block table", "the map from a conversation's position to whichever physical blocks hold it"],
      ["paged attention", "keeping the KV cache in fixed blocks found through a block table"],
      ["system prompt", "the fixed instructions sent ahead of every user message"],
      ["prefix sharing", "conversations that start the same pointing at the same blocks"],
      ["copy-on-write", "sharing blocks until one conversation changes them, then copying"],
    ],
    metrics: [{ k: "use", label: "Doing useful work" }, { k: "waste", label: "Wasted" }, { k: "free", label: "Still available" }],
    legend: [{ kind: "msg", label: "one pass over the weights" }],
    goals: [
      { text: "Why a card serves many conversations at once", step: 1 },
      { text: "What continuous batching fixes", step: 3 },
      { text: "Why reserving memory up front wastes the card", step: 5 },
      { text: "How fixed blocks and a table solve it", step: 7 },
    ],
    steps: [
      {
        short: "One pass", chapter: "concept", title: "One pass over the weights serves every slot",
        body: ["Reading the weights to write one token costs the same for <b>one conversation or forty</b>. So a card earns its keep by running as many as it can at once.", "Here four <b>slots</b> share each pass. Eight requests want 12, 140, 8, 95, 30, 210, 15 and 60 tokens; the first four start together."],
        metrics: { use: "–", waste: "–", free: "–" },
        focus: ["W", "s1", "s2", "s3", "s4"],
        scene: { ents: Object.assign({ W }, slots(FIRST)), links: feeds(), flows: pass },
      },
      {
        short: "Static", chapter: "problem", title: "Static batching waits for the slowest",
        body: ["<b>Static batching</b> runs a batch until every request in it is done, then starts the next. The short requests finish in a few steps, and their slots sit <b>idle</b>.", "Over 350 steps the card offers 1,400 slot-steps and only 570 do work: <b>41%</b>."],
        table: { head: ["Static batching", "Count"], rows: [["decode steps", "350"], ["slot-steps on offer", "1,400"], ["slot-steps doing work", "570"], ["wasted", "830"]] },
        metrics: { use: { v: "41%", tone: "red" }, waste: { v: "830 slot-steps", tone: "red" }, free: "–" },
        focus: ["s1", "s2", "s3", "s4"],
        scene: (p) => { Object.assign(p.ents, slots(STATIC, true)); return p; },
      },
      {
        short: "Continuous", chapter: "solution", title: "Continuous batching refills between steps",
        body: ["<b>Continuous batching</b> decides between every decode step, not every batch. The moment a slot frees up, the next waiting request joins.", "The same 570 slot-steps of work now take <b>222 steps</b> instead of 350. Utilisation rises to <b>64%</b>, and the waste falls from 830 to 318."],
        pair: [{ title: "Static", text: "350 steps, 41% used, 830 wasted", tone: "red" }, { title: "Continuous", text: "222 steps, 64% used, 318 wasted", tone: "green" }],
        metrics: { use: { v: "64%", tone: "green" }, waste: "318 slot-steps", free: "–" },
        focus: ["s1", "s2", "s3", "s4"],
        scene: (p) => { Object.assign(p.ents, slots(CONT)); return p; },
      },
      {
        short: "The catch", chapter: "tradeoff", title: "Joining mid-flight has a cost",
        body: ["Each request that joins mid-flight (the coloured ones) first needs its whole prompt read, called <b>prefill</b>. That work competes with the decode steps of everyone already running.", "Mixing the two in one batch is where <b>tail latency</b> comes from: the unlucky requests that wait behind someone else's prompt."],
        metrics: { use: "64%", waste: "318 slot-steps", free: "–" },
        focus: ["s1", "s2", "s3", "s4"],
        scene: (p) => { Object.assign(p.ents, slots(CONT, false, [4, 5, 6, 7])); return p; },
      },
      {
        short: "Reserve", chapter: "problem", title: "Memory: reserve the maximum for each",
        body: ["Each conversation also needs a <b>KV cache</b> that grows as it writes, and nobody knows how long it will get. Four share a pool of 128 blocks.", "Give each room for its longest possible answer, 32 blocks, and the pool is full. Only 58 blocks hold real tokens: <b>45%</b>."],
        table: { head: ["Conversation", "Blocks in use", "Blocks reserved"], rows: [["A", "9", "32"], ["B", "28", "32"], ["C", "4", "32"], ["D", "17", "32"]] },
        metrics: { use: { v: "45% of the pool", tone: "red" }, waste: "70 blocks held empty", free: { v: "0 blocks", tone: "red" } },
        focus: ["P"],
        scene: (p) => { for (const k of ["s1", "s2", "s3", "s4", "W"]) p.ents[k] = Object.assign({}, p.ents[k], { state: "dim" }); p.flows = [];
          p.ents.P = pool("reserve", "every block reserved", "red"); return p; },
      },
      {
        short: "Grow", chapter: "problem", title: "Grow side by side, and gaps appear",
        body: ["Now give each conversation only what it uses, but in one <b>contiguous</b> run. As they grow and finish, the free space breaks into gaps too small to use.", "58 blocks allocated, <b>14 unusable</b>, 56 genuinely free. Memory that is free and unusable at the same time is <b>fragmentation</b>."],
        metrics: { use: "58 of 128 blocks", waste: { v: "14 blocks unusable", tone: "amber" }, free: "56 blocks" },
        focus: ["P"],
        scene: (p) => { p.ents.P = pool("grow", "14 blocks stuck in gaps", "amber"); return p; },
      },
      {
        short: "Pages", chapter: "solution", title: "Fixed blocks anywhere, found through a table",
        body: ["<b>Paged attention</b> cuts the cache into fixed blocks. A conversation may hold any free blocks anywhere, and a <b>block table</b> maps its positions to them.", "Waste falls to at most a part-filled last block each: 2 unusable, <b>68 available</b>. It is the virtual memory idea from operating systems, applied to the cache."],
        table: { head: ["Strategy", "Unusable", "Available"], rows: [["reserve the maximum", "0, but all reserved", "0"], ["contiguous, grow", "14", "56"], ["fixed blocks and a table", "2", "68"]] },
        metrics: { use: "58 of 128 blocks", waste: { v: "2 blocks", tone: "green" }, free: { v: "68 blocks", tone: "green" } },
        focus: ["P", "T"],
        scene: (p) => { p.ents.P = pool("page", "blocks scattered, nothing stuck", "green"); p.ents.T = table("position → block");
          p.links = Object.assign(p.links, { tp: { from: "T", to: "P", style: "dashed" } }); p.flows = [{ route: ["tp"], kind: "msg", label: "look up", rate: 0.3, speed: 35 }]; return p; },
      },
      {
        short: "Share", chapter: "insight", title: "A table lets conversations share blocks",
        body: ["Because every lookup goes through the table, two conversations that start with the same <b>system prompt</b> can point at the <b>same blocks</b> instead of each holding a copy.", "They only split when they start to differ, copying a block at that moment. With one long shared preamble on every request, the saving is very large."],
        metrics: { use: "58 of 128 blocks", waste: "2 blocks", free: { v: "68 blocks", tone: "green" } },
        focus: ["P", "T"],
        scene: (p) => { p.ents.P = pool("share", "green blocks: shared by A and B", "green"); p.ents.T = table("A and B → same prompt blocks"); return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["One pass over the weights serves <b>every slot</b>, so keep the batch full.", "<b>Static batching</b> waits for the slowest request; <b>continuous batching</b> refills between steps.", "New requests bring <b>prefill</b>, which can slow everyone: watch the tail.", "Reserving the maximum or growing side by side <b>wastes</b> the cache pool.", "Fixed <b>blocks</b> and a table use nearly all of it, and let prompts be shared."],
        metrics: { use: "64% and 58 blocks", waste: "318 slot-steps, 2 blocks", free: "68 blocks" },
        frame: "all",
        scene: (p) => { Object.assign(p.ents, slots(CONT)); p.ents.W = W; p.ents.P = pool("page", "blocks scattered, nothing stuck", "green"); p.ents.T = table("position → block");
          p.links = Object.assign(feeds(), { tp: { from: "T", to: "P", style: "dashed" } }); p.flows = pass.concat([{ route: ["tp"], kind: "msg", rate: 0.25, speed: 35 }]); return p; },
      },
    ],
  };
})();
