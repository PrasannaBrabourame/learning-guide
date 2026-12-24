/* Walkthrough on The scheduler tab: a decision before every step. Request 40 waits behind thirty-nine
   documents, then goes first, then takes turns in slices. Memory fills, and the three ways to make room
   each choose a different unlucky user. Last, a ragged batch padded to its longest row, then packed. */
(window.WALKS = window.WALKS || {})["serving-svsched"] = (function () {
  /* place things by where they sit on screen: a = across (left to right), d = down (back to front) */
  const at = (a, d, e) => Object.assign({ x: (a + d) / 2, y: (d - a) / 2 }, e);
  const sched = at(-9, -9, { type: "block", glyph: "next?", s: 1.25, label: "The scheduler", tint: "orange" });
  const card = at(7, -15, { type: "chip", glyph: "GPU", s: 1.35, label: "The card", tint: "slate" });
  /* the ordering story */
  const docs = at(-21, -3, { type: "doc", pile: 4, s: 1.5, lines: 6, label: "39 long documents" });
  const S = { a: 0, d: 9 }, U = 1.2;                         /* the strip: its centre, and grid units per second */
  const sx = (S.a + S.d) / 2, sy = (S.d - S.a) / 2;
  const doc = (i) => ({ w: 0.4, tint: i % 2 ? "blue" : "slate" });
  const me = { w: 0.35, tint: "rose" };
  const round = (i) => ({ w: 1, tint: i % 2 ? "blue" : "slate", text: String(i) });
  const docsRow = Array.from({ length: 39 }, (_, i) => doc(i));
  const strip = (segs, tag) => at(S.a, S.d, { type: "timeline", unit: U, segs, label: "The card's next 16 seconds", tags: [{ text: tag, tone: "muted" }] });
  /* you stand beside your own slice of the strip */
  const you = (segs, idx) => { const len = segs.reduce((t, g) => t + g.w, 0) * U, before = segs.slice(0, idx).reduce((t, g) => t + g.w, 0) * U;
    return { type: "person", x: sx - len / 2 + before + segs[idx].w * U / 2, y: sy + 3.2, s: 1.25, tint: "rose", label: "You: 40 tokens" }; };
  const bar = (id, v, text, tone) => at(id === "mine" ? 19 : 26, id === "mine" ? -4 : 0, { type: "bar", v, max: 16, h: 46, w: 1.4, ghost: true, tint: tone === "red" ? "rose" : tone === "green" ? "green" : "amber", label: id === "mine" ? "Your wait" : "Last document's wait", tags: [{ text, tone }] });
  const fcfs = docsRow.concat([me]), shortest = [me].concat(docsRow);
  const chunked = [round(1), me].concat(Array.from({ length: 15 }, (_, i) => round(i + 2)));
  /* the memory story */
  const cache = (fill) => at(6, 4, { type: "cells", n: 16, cols: 8, s: 1.4, fill, tint: "teal", label: "Cache: room for 16 requests" });
  const door = (n) => at(-20, 1, { type: "queue", n, dir: [1, 0], s: 1.1, label: n + " waiting at the door" });
  const host = at(25, 6, { type: "db", s: 1.1, label: "Host memory", tint: "slate" });
  /* the padding story: eight prompts, one row each, real tokens then padding */
  const rows = [2, 8, 4, 7, 2, 5, 4, 8];
  const padFill = rows.flatMap((l) => Array.from({ length: 8 }, (_, i) => (i < l ? "teal" : { t: "rose", state: "bad" })));
  const batch = (n, fill, label, tags) => at(2, 5, { type: "cells", n, cols: 8, s: 1.35, fill, tint: "teal", label, tags });
  const L = (from, to, extra) => Object.assign({ from, to, heads: "end" }, extra);
  const loop = { ents: { door: door(5), sched, card, cache: cache(11) }, links: { ds: L("door", "sched"), sc: L("sched", "card", { label: "next step" }), cc: L("card", "cache", { heads: "both" }) },
    flows: [{ route: ["ds"], kind: "req", rate: 0.6 }, { route: ["sc"], kind: "msg", label: "who runs", rate: 0.5, speed: 50 }, { route: ["cc"], kind: "write", bounce: true, rate: 0.5 }] };
  const ordering = (p, segs, idx, tag) => { for (const k of ["door", "cache", "host"]) delete p.ents[k]; for (const k of ["ds", "cc", "ch"]) delete p.links[k];
    p.ents.docs = docs; p.ents.strip = strip(segs, tag); p.ents.you = you(segs, idx);
    p.links.dd = L("docs", "sched"); p.links.ys = L("you", "sched", { style: "dashed" }); delete p.links.sc.label; return p; };
  return {
    title: "Who runs next: the scheduler's choices, and who pays for them",
    summary: "Forty requests arrive at once and yours is the short one. Watch the order of service decide your wait, then watch memory fill up and the three ways of making room each pick a different unlucky user, and a padded batch waste a third of its arithmetic.",
    plain: "the scheduler is the part of the engine that decides what runs next, before every step. This walk puts your one-line question behind thirty-nine long documents and tries three orders of service. Then the card's memory fills up and it must queue newcomers or throw a running request out. Last, it shows a batch of uneven prompts padded to the longest one, and the waste packing removes. The pain never disappears; the scheduler only chooses who gets it.",
    reallife: "A supermarket with one till. Strict queueing is fair and puts the person buying milk behind six full trolleys. A basket-only lane helps them and slows the trolleys. Nobody has found an order that pleases both.",
    startby: "Press Next and watch the pink slice, you, move along the strip as the order changes; then watch the cache seats fill and the padding turn red. Arrow keys work too.",
    terms: [
      ["scheduler", "the part of the engine that decides, before every step, which requests run, wait or get thrown out"],
      ["token", "a word or a piece of one; models read and write text in tokens"],
      ["prefill", "the model reading a whole prompt in one pass before it writes anything"],
      ["first come, first served", "serving requests strictly in the order they arrived"],
      ["head-of-line blocking", "a short job stuck behind a long one that got there first"],
      ["shortest first", "serving the smallest request next, whenever it arrived"],
      ["starvation", "a request that keeps being overtaken, so it never runs or never finishes"],
      ["ageing rule", "a rule that a request which has waited too long can no longer be overtaken"],
      ["chunked prefill", "cutting long prompts into slices so every request gets a turn early"],
      ["throughput", "how much work the card finishes per second, across everyone"],
      ["cache", "the numbers the model keeps for every token so far, in the card's own memory; it grows with every token"],
      ["GPU", "graphics processing unit: the chip on the graphics card that runs the model"],
      ["queue", "requests waiting in line for their turn"],
      ["preempt", "throw out a request that has already started, to make room for another"],
      ["evict", "remove a request's cache from the card's memory to make room"],
      ["recompute", "drop the evicted cache and redo that request's prefill when it comes back"],
      ["swap", "copy the evicted cache out to host memory, and back again later"],
      ["host memory", "the computer's main memory, outside the graphics card: bigger, and slower to reach"],
      ["PCIe", "the slot and link that connects a graphics card to the rest of the computer; the slowest link here"],
      ["batch", "a group of requests the card processes together in one pass"],
      ["padding", "filler added so every row of a batch is as long as the longest; computed, then thrown away"],
      ["bucketing", "grouping prompts of similar length, so each group needs less padding"],
      ["packing", "laying prompts end to end in one long row, so no padding is needed"],
      ["attention mask", "flags that stop packed prompts from seeing each other's tokens"],
    ],
    metrics: [{ k: "first", label: "First token after" }, { k: "held", label: "Requests the cache holds" }, { k: "waste", label: "Work spent on filler" }],
    legend: [{ kind: "req", label: "a request" }, { kind: "msg", label: "the scheduler's decision" }, { kind: "write", label: "cache being written" }, { kind: "bad", label: "a request thrown out" }],
    goals: [
      { text: "Why the order of service decides who waits", step: 2 },
      { text: "Shortest first, starvation, and the compromise that ships", step: 4 },
      { text: "Why memory, not arithmetic, drives every decision", step: 5 },
      { text: "The three ways to make room, and who each one hurts", step: 6 },
      { text: "Padding, and why packing removes it", step: 8 },
    ],
    steps: [
      {
        short: "Every step", chapter: "concept", title: "A decision before every step",
        body: ["The <b>scheduler</b> decides what runs next. Before every step it asks: what is running, what is queued, and <b>how much cache memory is free</b>?", "Then it admits new requests, keeps the running ones going, and sometimes throws one out to make room. It answers that question thousands of times a second."],
        callout: { kind: "idea", text: "A decision every step, not a decision every request. That is what lets finished seats refill straight away." },
        metrics: { first: "–", held: "11 of 16", waste: "–" },
        focus: ["door", "sched", "card", "cache"],
        scene: loop,
      },
      {
        short: "Request 40", chapter: "problem", title: "You are request 40, behind thirty-nine documents",
        body: ["Forty requests arrive at once. Thirty-nine are documents of 8,000 tokens; yours is a <b>one-line question</b> of 40 tokens, and you arrived last.", "First come, first served: you wait <b>15.6 seconds</b> for 2 milliseconds of actual work. That is <b>head-of-line blocking</b>: a short job stuck behind long ones."],
        table: { head: ["First come, first served", "First token"], rows: [["Your question", "15.6 s"], ["A typical document", "7.8 s"], ["The unluckiest document", "15.6 s"]] },
        callout: { kind: "warn", text: "Nothing is overloaded and throughput is excellent. It is purely a scheduling decision, and no amount of extra hardware fixes it." },
        metrics: { first: { v: "15.6 s", tone: "red" }, held: "–", waste: "–" },
        focus: ["strip", "you", "mine", "last"],
        scene: (p) => { ordering(p, fcfs, 39, "39 documents, then you");
          p.ents.mine = bar("mine", 15.6, "15.6 s", "red"); p.ents.last = bar("last", 15.6, "15.6 s", "amber");
          p.flows = [{ route: ["dd", "sc"], kind: "req", label: "document", rate: 0.5, speed: 50 }]; return p; },
      },
      {
        short: "Shortest first", chapter: "technique", title: "Shortest first: you go to the front",
        body: ["Serve the smallest prompt next and your 40 tokens go first: <b>2 milliseconds</b>. In this one batch it costs the documents only your 2 milliseconds.", "The danger is steady traffic. While short requests keep arriving, a long one can be overtaken for ever: <b>starvation</b>. So shortest first needs an <b>ageing rule</b>: wait too long and you can no longer be overtaken."],
        table: { head: ["Shortest first", "First token"], rows: [["Your question", "2 ms"], ["A typical document", "7.8 s"], ["The unluckiest document", "15.6 s"]] },
        callout: { kind: "tip", text: "The average wait is roughly the same in both orders. What changed is who waits, and an average is exactly the number that hides it." },
        changes: ["~ You: last in line → first", "~ Your wait: 15.6 s → 2 ms"],
        metrics: { first: { v: "2 ms", tone: "green" }, held: "–", waste: "–" },
        focus: ["strip", "you", "mine", "last"],
        scene: (p) => { ordering(p, shortest, 0, "you, then 39 documents");
          p.ents.mine = bar("mine", 0.002, "2 ms", "green");
          p.flows = [{ route: ["ys", "sc"], kind: "req", label: "40 tokens", rate: 0.35, speed: 50 }, { route: ["dd", "sc"], kind: "req", label: "document", rate: 0.35, speed: 50 }]; return p; },
      },
      {
        short: "Chunked", chapter: "solution", title: "Chunked prefill: everyone gets a turn early",
        body: ["Cut every long prompt into slices and take turns. After one round, a slice of each document, it is your turn: <b>about 1 second</b>.", "The documents finish slightly later, the last at 16.0 seconds instead of 15.6. <b>Nobody is blocked and nobody is starved.</b> This is the compromise that is actually shipped."],
        table: { head: ["Chunked prefill", "First token"], rows: [["Your question", "1.0 s"], ["A typical document", "8.0 s"], ["The unluckiest document", "16.0 s"]] },
        callout: { kind: "tip", text: "The cost is real but small: more scheduling decisions, and slightly lower peak throughput, because long prompts no longer get the card to themselves." },
        changes: ["~ Documents: whole → slices, one round at a time", "~ Your wait: 1.0 s; the last document: 16.0 s"],
        metrics: { first: { v: "1.0 s", tone: "green" }, held: "–", waste: "–" },
        focus: ["strip", "you", "mine", "last"],
        scene: (p) => { ordering(p, chunked, 1, "16 rounds: a slice of every document each");
          p.ents.mine = bar("mine", 1.0, "1.0 s", "green"); p.ents.last = bar("last", 16, "16.0 s", "amber");
          p.flows = [{ route: ["dd", "sc"], kind: "req", label: "a slice", rate: 0.6, speed: 50 }, { route: ["ys", "sc"], kind: "req", label: "40 tokens", rate: 0.25, speed: 50 }]; return p; },
      },
      {
        short: "Memory", chapter: "problem", title: "The real limit: memory that keeps growing",
        body: ["What drives every decision is <b>memory, not arithmetic</b>. Each request's cache grows with every token it writes, and nobody knows in advance how long an answer will be.", "This card's cache holds 16 requests at once. All 16 seats are taken and <b>8 more</b> are at the door. A batch that fitted ten steps ago may not fit now."],
        changes: ["+ 24 requests at once", "~ Cache: 16 of 16 seats taken", "+ 8 waiting at the door"],
        metrics: { first: "–", held: { v: "16 of 16", tone: "amber" }, waste: "–" },
        focus: ["door", "sched", "cache", "card"],
        scene: (p) => { for (const k of ["docs", "strip", "you", "mine", "last"]) delete p.ents[k]; delete p.links.dd; delete p.links.ys;
          p.ents.door = door(8); p.ents.cache = Object.assign(cache(16), { tags: [{ text: "full, and every seat still growing", tone: "amber" }] });
          p.links.ds = L("door", "sched", { style: "dashed" }); p.links.cc = L("card", "cache", { heads: "both" });
          p.flows = [{ route: ["cc"], kind: "write", bounce: true, rate: 0.9 }, { route: ["ds"], kind: "req", rate: 0.4, fail: 0.85 }]; return p; },
      },
      {
        short: "Make room", chapter: "tradeoff", title: "Three ways to make room, three different victims",
        body: ["<b>Queue</b> the newcomers at the door. Or evict a running request and <b>recompute</b> its prefill when it resumes. Or <b>swap</b>: copy its cache out to host memory over PCIe, the slowest link in the machine, and back.", "Queueing keeps every stream smooth and makes newcomers wait. Evicting starts people sooner and makes every stream lumpier. <b>The pain only moves.</b>"],
        table: { head: ["24 at once", "First token", "Each token after"], rows: [["Queue at the door", "2,200 ms", "18 ms"], ["Evict, recompute", "470 ms", "35.6 ms"], ["Evict, swap", "425 ms", "42.8 ms"]] },
        callout: { kind: "warn", text: "If eviction always takes the newest request, a long one can be thrown out again and again and never finish. Real schedulers add priority or ageing." },
        changes: ["- 2 running requests evicted", "+ Their cache copied out to host memory"],
        metrics: { first: { v: "425 to 2,200 ms", tone: "amber" }, held: { v: "14 + 2 thrown out", tone: "red" }, waste: "–" },
        focus: ["door", "cache", "host", "card"],
        scene: (p) => { const f = Array.from({ length: 16 }, (_, i) => (i >= 14 ? { t: "rose", state: "bad" } : "teal"));
          p.ents.cache = Object.assign(cache(f), { tags: [{ text: "2 thrown out", tone: "red" }] }); p.ents.door = door(6); p.ents.host = host;
          p.links.ch = L("cache", "host", { label: "swap, over PCIe", labelAt: 0.5, style: "dashed", heads: "both" });
          p.flows = [{ route: ["ch"], kind: "bad", label: "cache out", rate: 0.35, speed: 40 }, { route: ["ds"], kind: "req", rate: 0.5 }, { route: ["cc"], kind: "write", bounce: true, rate: 0.6 }]; return p; },
      },
      {
        short: "Padding", chapter: "problem", title: "Uneven prompts, padded to the longest",
        body: ["Prompts in one batch are different lengths. The naive way to run them together pads every row to the longest, and those <b>padding</b> positions are computed, then thrown away.", "Eight prompts from 222 to 978 tokens: 7,824 positions computed for 4,858 real tokens. <b>38% of the batch is arithmetic on filler</b>, and the card reports itself busy throughout."],
        table: { head: ["Pad every row", "Positions"], rows: [["Real tokens", "4,858"], ["Computed", "7,824"], ["Wasted on padding", "2,966 (38%)"]] },
        callout: { kind: "warn", text: "Padding looks exactly like real work to every gauge: high use, busy chip. The tokens you wanted per second are fewer than the card's own count." },
        metrics: { first: "–", held: "–", waste: { v: "38%", tone: "red" } },
        focus: ["batch"],
        scene: (p) => { for (const k of ["door", "cache", "host", "sched", "card"]) delete p.ents[k]; p.links = {};
          p.ents.batch = batch(64, padFill, "One batch: 8 prompts, one row each", [{ text: "red: padding", tone: "red" }]); p.flows = []; return p; },
      },
      {
        short: "Packing", chapter: "solution", title: "Pack them end to end",
        body: ["Modern engines <b>pack</b> a batch for prefill: the prompts laid end to end in one long row, with an <b>attention mask</b> stopping them from seeing each other. Every position computed is one somebody wanted.", "<b>Bucketing</b> similar lengths first, then padding, is the cheap middle way: it cuts the waste here to 19%, not to zero."],
        table: { head: ["How the batch is built", "Waste"], rows: [["Pad every row to the longest", "38%"], ["Bucket similar lengths, then pad", "19%"], ["Pack end to end", "0%"]] },
        changes: ["- 2,966 positions of padding", "~ 64 positions a row → 4,858 real tokens, end to end"],
        metrics: { first: "–", held: "–", waste: { v: "0%", tone: "green" } },
        focus: ["batch"],
        scene: (p) => { p.ents.batch = batch(40, 40, "Packed: the same 8 prompts, end to end", [{ text: "no padding", tone: "green" }]); return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["The <b>scheduler</b> decides before every step: who runs, who waits, who is thrown out.", "<b>First come, first served</b> left a 2 ms question waiting 15.6 s. <b>Shortest first</b> fixes that and risks starvation. <b>Chunked prefill</b> gives everyone an early turn.", "<b>Memory</b> drives it all: every request's cache grows with every token.", "When memory runs out, <b>queue</b>, <b>recompute</b> or <b>swap</b>. Each picks a different unlucky user.", "<b>Padding</b> wastes arithmetic on filler; <b>packing</b> removes it."],
        metrics: { first: "2 ms to 15.6 s", held: "16 at most", waste: "38% to 0%" },
        frame: "all",
        scene: (p) => { p.ents = { door: door(3), sched, card, cache: cache(16), host };
          p.links = { ds: L("door", "sched"), sc: L("sched", "card"), cc: L("card", "cache", { heads: "both" }), ch: L("cache", "host", { style: "dashed", heads: "both" }) };
          p.flows = [{ route: ["ds"], kind: "req", rate: 0.5 }, { route: ["sc"], kind: "msg", rate: 0.5 }, { route: ["cc"], kind: "write", bounce: true, rate: 0.5 }]; return p; },
      },
    ],
  };
})();
