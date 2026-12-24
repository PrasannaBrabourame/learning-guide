/* Walkthrough on the fleet lab's KV-aware routing tab: worker 3 already holds the start of a prompt.
   Workers fingerprint their cache blocks and announce them, the router's index finds 14 of 16 leading
   blocks on worker 3, then the dial between cache and load is tried at both ends and in the middle,
   with the tab's own forty requests from three tenants. */
(window.WALKS = window.WALKS || {})["fleet-flroute"] = (function () {
  const router = { type: "block", x: -3, y: 8.5, glyph: "route", tint: "orange", s: 1.2, label: "The router" };
  const rack = (i, x, y) => ({ type: "rack", x, y, n: 2, s: 1.1, tint: "violet", label: "Worker " + i, lit: ["ok", "ok"] });
  const w1 = rack(1, -3.5, -10.5), w2 = rack(2, 3, -4), w3 = rack(3, 9, 2), w4 = rack(4, 15.5, 8.5);
  const SIDE = 50; /* tags on the column sit beside a rack, clear of the name above it */
  const side = (text, tone) => ({ text, tone, dx: SIDE, dy: 26 });
  /* one request: sixteen blocks, the first fourteen of them the app's system prompt */
  const req = (fill, label) => ({ type: "cells", x: -9, y: 13.5, n: 16, cols: 4, s: 1.25, fill, tint: "violet", label: label || "One request, 16 blocks" });
  const match = Array.from({ length: 16 }, (_, i) => (i < 14 ? "green" : "red"));
  /* the tab's forty requests: green read from cache, amber read again */
  const SEQ = { load: "mmmmHHmmmmHHHHHHHmHmHHHHHmHHHmmHHHHHHmHm", half: "mHHHHHmHHmHmHHHHHHHHHHHHHHHHHHHHHHHmHHHH", cache: "mHHHHHmHHmmHHHHHmHHmmHHHHHmHHmmHHHHHmHHm" };
  const batch = (k) => ({ type: "cells", x: -9, y: 13.5, n: 40, cols: 8, s: 0.95, fill: [...SEQ[k]].map((c) => (c === "H" ? "green" : "red")), label: "40 requests, 3 tenants" });
  /* load on each worker, from the same forty requests */
  const bar = (x, y, v, tint, tags) => ({ type: "bar", x, y, v, max: 64, ghost: true, w: 1.3, h: 40, tint, tags });
  const bars = (vals, tints, tags) => ({ ld1: bar(-1, -13.5, vals[0], tints[0], tags && tags[0]), ld2: bar(5.5, -7, vals[1], tints[1], tags && tags[1]), ld3: bar(12, -0.5, vals[2], tints[2], tags && tags[2]), ld4: bar(18, 6, vals[3], tints[3], tags && tags[3]) });
  const index = (tags) => ({ type: "doc", x: 3, y: -18.5, s: 1.3, pile: 2, lines: 5, label: "The router's index", tags });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const links = { in: L("req", "router"), r1: L("router", "w1"), r2: L("router", "w2"), r3: L("router", "w3"), r4: L("router", "w4") };
  const evLinks = { e1: L("w1", "index", { style: "dashed" }), e2: L("w2", "index", { style: "dashed" }), e3: L("w3", "index", { style: "dashed" }), e4: L("w4", "index", { style: "dashed" }),
    ri: L("index", "router", { via: [[-10.5, -15]], style: "dashed", label: "looks up", labelAt: 0.14 }) };
  const ask = (k, extra) => Object.assign({ route: [k], kind: "req", back: "res", bounce: true, rate: 0.5 }, extra);
  const again = (k, extra) => Object.assign({ route: [k], kind: "slow", rate: 0.35 }, extra);
  const ev = (k, label, rate) => ({ route: [k], kind: "write", label, rate: rate || 0.3 });
  return {
    title: "Who already holds this prompt?",
    summary: "Worker 3 has already read the start of a prompt. Watch workers announce the blocks they hold, and the router's index find 14 of 16. Then turn the dial between cache and load to both ends and the middle. One worker drowns, then the cache is wasted, then the first word comes fastest.",
    plain: "each worker keeps a KV cache: its memory of prompts it has already read. A request whose opening is already in a worker's cache skips reading that part, which is often most of the wait for the first word. The router can only use that if it knows who holds what. And if it sends everything to the worker holding the most, that worker becomes the queue. This walk shows how the router finds the match, then tries three settings of the dial between cache and load.",
    reallife: "Four chefs, and one has already chopped the onions for tonight's soup. Every soup order sent to her skips the chopping, until she has twenty orders and the other three stand idle. Send each order to whoever is free and every chef chops their own onions. The kitchen does best sending soup to her while her line stays short.",
    startby: "Press Next to see where the prompt is cached and how the router finds it. Then watch the four load bars and the tray of 40 requests as the dial moves. Arrow keys work too.",
    terms: [
      ["worker", "one machine running one copy of the model; the router chooses between them"],
      ["router", "the piece in front of the workers that decides which one gets each request"],
      ["KV cache", "a worker's stored memory of what it has already read, kept on its GPU (graphics chip)"],
      ["system prompt", "the fixed instructions at the start of every request from one app"],
      ["prefix", "the opening of a prompt, often shared by many requests"],
      ["prefill", "the model reading the whole prompt before it writes anything; a cached prefix skips part of it"],
      ["block", "a fixed-size chunk of the cache, a run of tokens (word pieces)"],
      ["fingerprint", "a short code worked out from a block's contents (a hash): same contents, same code"],
      ["evict", "throw a block out of the cache to make room"],
      ["index", "the router's table from fingerprint to the workers holding that block"],
      ["leading blocks", "the blocks at the start of a request, in order"],
      ["tenant", "one customer or app sharing the fleet, each with its own system prompt"],
      ["cache hit", "a request lands on a worker that already holds its prefix, so that part is not read again"],
      ["load", "how much work a worker has; reading a prompt again costs far more than a hit"],
      ["first word", "time to first token: how long until the answer starts to appear"],
      ["event", "a worker's announcement that it gained or lost a cached block"],
      ["stale", "correct when it was written, wrong now"],
      ["round trip", "the time for a message to go and come back"],
    ],
    metrics: [{ k: "dial", label: "The router weighs" }, { k: "hit", label: "Hit the cache" }, { k: "ttft", label: "First word after" }],
    legend: [{ kind: "req", label: "a request" }, { kind: "res", label: "an answer" }, { kind: "slow", label: "a prompt read again" }, { kind: "write", label: "a block announced" }],
    goals: [
      { text: "Why a cached prompt only helps on the worker that holds it", step: 1 },
      { text: "How fingerprints and an index tell the router who holds what", step: 3 },
      { text: "Why following only the cache, or only the load, is slow", step: 5 },
      { text: "Why a weighting beats both ends, and what keeps the index honest", step: 7 },
    ],
    steps: [
      {
        short: "One worker", chapter: "concept", title: "The start of the prompt is cached in one worker",
        body: ["Each worker keeps a <b>KV cache</b>: its memory of prompts it has already read. Worker 3 has read this app's long <b>system prompt</b>.", "Send the next request there and it skips reading that part again, often most of the wait for the first word. Send it to worker 1 and the saving is gone: worker 1 reads it all from scratch."],
        pair: [{ title: "To worker 3", text: "The cached start is skipped.", tone: "green" }, { title: "To worker 1", text: "The whole prompt is read again." }],
        metrics: { dial: "not set yet", hit: null, ttft: null },
        focus: ["req", "router", "w3", "w1"],
        scene: { ents: { req: req(null), router, w1, w2, w3: Object.assign({}, w3, { tags: [side("has read this start", "green")] }), w4 },
          links, flows: [{ route: ["in"], kind: "req", label: "request", rate: 0.5 }, ask("r3", { backLabel: "fast" }), again("r1", { label: "read again" })] },
      },
      {
        short: "Fingerprints", chapter: "how", title: "Blocks, fingerprints and the router's index",
        body: ["The cache is kept in fixed chunks called <b>blocks</b>. Each worker takes a <b>fingerprint</b> of every block, and announces each block it adds or evicts.", "The router keeps an <b>index</b> from fingerprint to worker. It never looks inside a worker. It looks up the index."],
        table: { head: ["A worker announces", "The index records"], rows: [["Worker 3 added a block", "that fingerprint: on worker 3"], ["Worker 1 evicted a block", "that fingerprint: gone from worker 1"]] },
        changes: ["+ The router's index", "+ Every worker announces its blocks"],
        metrics: { dial: "not set yet", hit: null, ttft: null },
        focus: ["index", "w1", "w3", "router"],
        scene: (p) => { delete p.ents.w3.tags; p.ents.index = index(); Object.assign(p.links, evLinks);
          p.flows = [ev("e3", "added", 0.4), ev("e1", "evicted", 0.35), ev("e2"), ev("e4"), ask("r2"), ask("r4")]; return p; },
      },
      {
        short: "14 of 16", chapter: "how", title: "Fingerprint the request: 14 of 16 blocks are on worker 3",
        body: ["A new request is cut into blocks and fingerprinted the same way. The router looks up its <b>leading blocks</b> in the index.", "Worker 3 already holds <b>14 of the 16</b>. Only the last 2 blocks need reading, so the router sends it there."],
        callout: { kind: "idea", text: "Routing to whoever is least busy would throw away the most valuable thing the fleet has: work already done." },
        metrics: { dial: "not set yet", hit: null, ttft: null },
        focus: ["req", "router", "w3"],
        scene: (p) => { p.ents.req = req(match, "14 blocks already on worker 3");
          p.ents.w3 = Object.assign({}, w3, { tags: [side("holds 14 of 16", "green")] });
          p.flows = [{ route: ["in"], kind: "req", label: "request", rate: 0.5 }, ask("r3", { label: "2 blocks to read", backLabel: "answer", rate: 0.4 }), ev("e3"), ev("e1"), ev("e2"), ev("e4")]; return p; },
      },
      {
        short: "Cache only", chapter: "problem", title: "Cache only: one worker becomes the queue",
        body: ["Now 40 requests arrive from three <b>tenants</b>, each with its own system prompt. Turn the dial to <b>cache only</b> and every request goes where its prompt is cached.", "That piles everything onto one worker. It carries <b>4 times the average</b> load while three sit idle. Only 70% hit the cache, and the first word takes 1,588 ms."],
        callout: { kind: "warn", text: "You optimised for the cache and made the service slower." },
        changes: ["~ Dial: cache only", "+ Worker 3 takes every request", "~ Workers 1, 2 and 4: idle"],
        metrics: { dial: { v: "cache only", tone: "red" }, hit: { v: "70%", tone: "amber" }, ttft: { v: "1,588 ms", tone: "red" } },
        focus: ["batch", "router", "w3", "ld1", "ld2", "ld3", "ld4"],
        scene: (p) => { delete p.ents.req; delete p.ents.index; for (const k of Object.keys(evLinks)) delete p.links[k];
          p.ents.batch = batch("cache"); p.links.in = L("batch", "router");
          p.ents.w3 = Object.assign({}, w3, { lit: ["bad", "bad"], state: "hot" });
          Object.assign(p.ents, bars([0, 0, 64, 0], ["teal", "teal", "red", "teal"], [null, null, [{ text: "4 times the average", tone: "red" }], null]));
          p.flows = [{ route: ["in"], kind: "req", rate: 1.1 }, ask("r3", { rate: 1.2 })]; return p; },
      },
      {
        short: "Load only", chapter: "problem", title: "Load only: the cache is left to luck",
        body: ["Turn the dial to <b>load only</b>. Requests land wherever there is room, so the load is even: the busiest worker carries just 1.09 times the average.", "But a shared system prompt is read again on whichever worker happens to be free. Only <b>63%</b> hit the cache, and the first word takes 429 ms."],
        callout: { kind: "warn", text: "You are paying to read prompts again that a worker had already read." },
        changes: ["~ Dial: load only", "~ Load spread evenly", "~ More requests read their prompt again"],
        metrics: { dial: { v: "load only", tone: "amber" }, hit: { v: "63%", tone: "amber" }, ttft: { v: "429 ms", tone: "amber" } },
        focus: ["batch", "w1", "w2", "w3", "w4", "ld1", "ld2", "ld3", "ld4"],
        scene: (p) => { p.ents.batch = batch("load"); p.ents.w3 = w3;
          Object.assign(p.ents, bars([17, 19, 16, 18], ["teal", "teal", "teal", "teal"]));
          p.flows = [{ route: ["in"], kind: "req", rate: 1.1 }, ask("r1", { rate: 0.4 }), again("r2", { label: "read again" }), ask("r3", { rate: 0.4 }), again("r4"), ask("r4", { rate: 0.3 })]; return p; },
      },
      {
        short: "Weigh both", chapter: "solution", title: "Weigh both: the middle beats either end",
        body: ["Every real router scores both and picks a balance. At <b>half and half</b>, 88% of requests hit the cache and the busiest worker carries 1.12 times the average.", "The first word comes in <b>264 ms</b>. The middle is not a compromise here: it beats both ends on the number users feel."],
        table: { head: ["Dial", "Hit the cache", "First word"], rows: [["Load only", "63%", "429 ms"], ["Half and half", "88%", "264 ms"], ["Cache only", "70%", "1,588 ms"]] },
        callout: { kind: "idea", text: "Sweep the dial and the wait falls from both ends to a low point in between. That is why it is a weighting, not a switch." },
        metrics: { dial: { v: "half and half", tone: "green" }, hit: { v: "88%", tone: "green" }, ttft: { v: "264 ms", tone: "green" } },
        focus: ["batch", "router", "w1", "w2", "w3", "w4", "ld1", "ld2", "ld3", "ld4"],
        scene: (p) => { p.ents.batch = batch("half");
          Object.assign(p.ents, bars([14, 14, 9, 13], ["green", "green", "green", "green"]));
          p.flows = [{ route: ["in"], kind: "req", rate: 1.1 }, ask("r1", { rate: 0.4 }), ask("r2", { rate: 0.4 }), ask("r3", { rate: 0.35 }), ask("r4", { rate: 0.4 })]; return p; },
      },
      {
        short: "Fresh index", chapter: "insight", title: "It only works while the index is fresh",
        body: ["The index is only as good as the <b>events</b>. Workers announce blocks as they cache and evict, so the index is right within a round trip.", "If the events stop, the router is guessing. A <b>stale</b> index sends a request to a worker that evicted its prompt ten seconds ago, and the prompt is read again."],
        pair: [{ title: "Events flowing", text: "The index is right within a round trip.", tone: "green" }, { title: "Events stopped", text: "Requests go to a worker that evicted the prompt ten seconds ago." }],
        changes: ["~ Worker 3's events stop", "~ The index still says worker 3", "+ A request is read again"],
        metrics: { dial: { v: "half and half", tone: "green" }, hit: { v: "falling", tone: "amber" }, ttft: { v: "rising", tone: "amber" } },
        focus: ["index", "w3", "router", "w1"],
        scene: (p) => { for (const k of ["ld1", "ld2", "ld3", "ld4"]) delete p.ents[k]; p.ents.index = index([{ text: "10 seconds old", tone: "amber" }]); Object.assign(p.links, evLinks);
          p.links.e3 = L("w3", "index", { style: "off" });
          p.ents.w3 = Object.assign({}, w3, { tags: [side("evicted it", "amber")] });
          p.flows = [{ route: ["in"], kind: "req", rate: 0.8 }, again("r3", { label: "read again", rate: 0.45 }), ask("r1", { rate: 0.4 }), ask("r2", { rate: 0.35 }), ev("e1", "added"), ev("e2"), ev("e4")]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A <b>KV cache</b> lives inside one worker; the saving only exists if the request lands there.", "Workers <b>fingerprint</b> their blocks and announce every add and evict; the router keeps an <b>index</b>.", "<b>Cache only</b> makes one worker the queue; <b>load only</b> reads shared prompts again.", "<b>Weigh both</b>: in the middle the first word comes fastest.", "Without fresh <b>events</b> the index goes stale and the router guesses."],
        metrics: { dial: { v: "half and half", tone: "green" }, hit: { v: "88%", tone: "green" }, ttft: { v: "264 ms", tone: "green" } },
        frame: "all",
        scene: (p) => { p.ents.index = index(); p.links.e3 = L("w3", "index", { style: "dashed" }); p.ents.w3 = w3;
          p.flows = [{ route: ["in"], kind: "req", rate: 1 }, ask("r1", { rate: 0.4 }), ask("r2", { rate: 0.4 }), ask("r3", { rate: 0.35 }), ask("r4", { rate: 0.4 }), ev("e1"), ev("e2"), ev("e3"), ev("e4")]; return p; },
      },
    ],
  };
})();
