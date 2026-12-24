/* Walkthrough on the Disaggregation tab: one long prompt takes the shared pool for a burst and one user's
   stream stalls while the dashboard stays green. Chunked prefill breaks the stall into small pieces; separate
   prefill and decode pools remove it, at the price of a KV transfer and a harder system. */
(window.WALKS = window.WALKS || {})["serving-svdisagg"] = (function () {
  /* place things by where they sit on screen: a = across (left to right), d = down (back to front) */
  const at = (a, d, e) => Object.assign({ x: (a + d) / 2, y: (d - a) / 2 }, e);
  /* the sim's own patterns: 1 = a token delivered, 0 = a step stalled behind somebody's prefill */
  const P = {
    smooth: Array(28).fill(1),
    shared: [1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1],
    chunk: [1, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 1, 0, 1],
  };
  const stream = (pat, tag) => at(0, 12, { type: "timeline", unit: 0.55, label: "Your answer: one cell per decode step",
    segs: pat.map((v) => (v ? { w: 1, tint: "teal" } : { w: 1, tint: "red", state: "bad" })), tags: tag ? [tag] : undefined });
  const pool = (lit, tags) => at(-4, -8, { type: "rack", n: 8, s: 1.3, lit, label: "One pool: 8 cards", tags });
  const users = at(17, -12, { type: "crowd", n: 4, s: 1.1, label: "People mid-answer" });
  const long = at(-23, -5, { type: "doc", pile: 4, s: 1.4, label: "A very long prompt" });
  const pieces = at(-15, 4, { type: "cells", n: 8, cols: 8, s: 1.2, tint: "amber", label: "The long prompt, in pieces" });
  const sender = at(-25, 7, { type: "person", s: 1.3, tint: "amber", label: "Sent the long prompt", tags: [{ text: "first token: 220 → 290 ms", tone: "amber" }] });
  const stutter = (v, tone) => at(21, 3, { type: "bar", v, max: 470, h: 44, w: 1.5, tint: tone === "red" ? "rose" : tone === "amber" ? "amber" : "green", label: "Longest stutter", tags: [{ text: v + " ms", tone }] });
  const dash = at(-24, 14, { type: "panel", title: "Dashboard", lines: ["Throughput: fine", "Utilisation: high", "Mean latency: acceptable"], dx: -40, dy: 4 });
  const pre = (tint, tags) => at(-12, -11, { type: "rack", n: 3, s: 1.3, tint, lit: ["busy", "busy", "busy"], label: "Prefill pool: 3 cards", tags });
  const dec = (tint, tags) => at(7, -5, { type: "rack", n: 5, s: 1.3, tint, lit: ["ok", "ok", "ok", "ok", "ok"], label: "Decode pool: 5 cards", tags });
  const q = at(-2, -6, { type: "queue", n: 3, s: 1.1, label: "A queue in between" });
  const L = (from, to, extra) => Object.assign({ from, to, heads: "end" }, extra);
  const tokens = (route, rate) => ({ route, kind: "res", label: "token", rate: rate || 0.9, speed: 50 });
  const allOk = Array(8).fill("ok"), allBusy = Array(8).fill("busy"), mixed = ["busy", "ok", "busy", "ok", "busy", "ok", "busy", "ok"];
  return {
    title: "One long prompt, and everyone's answer stops",
    summary: "A very long prompt makes every streaming answer pause. Watch one user's stream stall while the dashboard stays green, then fix it two ways: cut the long prompt into pieces, or give prefill and decode a pool each.",
    plain: "disaggregation means splitting the two phases of a request, prefill and decode, onto separate machines. Run together on one card, they get in each other's way: one long prompt takes the card for a burst and everyone streaming pauses. Cutting the long prompt into pieces is the cheap fix. Separate pools are the big one, at the price of shipping each request's saved numbers across and a much more complicated system.",
    reallife: "One till serving both a weekly shop and people buying a newspaper. You can let the newspapers through between the trolley's items, or open a second till just for big trolleys. Doing nothing means the newspaper queue is hostage to the trolleys.",
    startby: "Press Next to send one very long prompt into a shared pool and watch your own answer stall. Arrow keys work too.",
    terms: [
      ["prompt", "the text a user sends; the model reads all of it before answering"],
      ["token", "a word or a piece of a word; answers are written one token at a time"],
      ["prefill", "the first phase: reading the whole prompt in one burst of work"],
      ["decode", "the second phase: writing the answer one token at a time"],
      ["decode step", "one pass of the model that writes one more token of the answer"],
      ["streaming", "sending the answer to the user token by token, as it is written"],
      ["card", "a graphics card that runs the model"],
      ["pool", "a group of cards that all do the same job"],
      ["interference", "one request's work delaying another's"],
      ["stutter", "a visible pause in a streaming answer"],
      ["throughput", "how many tokens the cards produce per second, across everyone"],
      ["utilisation", "how much of the time the cards are busy"],
      ["mean latency", "the average wait, which hides the few long ones"],
      ["chunked prefill", "splitting a long prompt into pieces interleaved with decode steps"],
      ["time to first token", "how long before the first word of an answer appears"],
      ["time per output token", "the gap between one word of the answer and the next"],
      ["disaggregation", "running the two phases on separate pools of cards"],
      ["KV cache", "the numbers saved for every token so far, so they are not worked out again"],
      ["KV transfer", "shipping a request's cache from one pool to the other"],
      ["handover", "the moment a request moves from the prefill pool to the decode pool"],
      ["compute-bound", "limited by how fast the card can do arithmetic"],
      ["memory-bound", "waiting on memory rather than on arithmetic"],
      ["memory bandwidth", "how many bytes per second can flow out of memory"],
      ["queue", "requests waiting their turn"],
      ["failure domain", "a part of the system that can break on its own"],
      ["capacity model", "the sums that say how many cards you need for a given load"],
    ],
    metrics: [{ k: "stutter", label: "Longest stutter" }, { k: "ttft", label: "Time to first token" }, { k: "tpot", label: "Time per output token" }],
    legend: [{ kind: "res", label: "a token to a user" }, { kind: "heavy", label: "a long prompt's prefill" }, { kind: "write", label: "a KV cache handed over" }],
    goals: [
      { text: "Why one long prompt makes everyone's answer stutter", step: 2 },
      { text: "Why the dashboard does not show it", step: 3 },
      { text: "How chunked prefill shrinks the pause, and what it costs", step: 4 },
      { text: "How separate prefill and decode pools remove it, and the price", step: 6 },
    ],
    steps: [
      {
        short: "One pool", chapter: "concept", title: "Your answer arrives one step at a time",
        body: ["Eight cards in <b>one pool</b> serve a stream of ordinary chat requests. Each <b>decode step</b> writes one more token of everyone's answer.", "Your answer is the strip in front: <b>each cell is a decode step</b> you got. With nothing in the way, it streams smoothly."],
        metrics: { stutter: "–", ttft: "–", tpot: "18 ms" },
        focus: ["pool", "users", "stream"],
        scene: { ents: { pool: pool(allOk), users, stream: stream(P.smooth) }, links: { pu: L("pool", "users") }, flows: [tokens(["pu"])] },
      },
      {
        short: "Long prompt", chapter: "problem", title: "One long prompt, and everyone stops",
        body: ["Now a <b>very long prompt</b> arrives. Its prefill occupies the cards in one burst, and every user currently streaming <b>pauses</b>.", "Red cells are steps you did not get, <b>stalled behind somebody's prefill</b>. The longest visible stutter is <b>470 ms</b>."],
        callout: { kind: "warn", text: "That pause is invisible in an average, and extremely visible to the person watching text stop." },
        changes: ["+ One very long prompt", "~ Your stream: two long red gaps", "+ Longest stutter: 470 ms"],
        metrics: { stutter: { v: "470 ms", tone: "red" }, ttft: "220 ms", tpot: "18 ms" },
        focus: ["long", "pool", "stream", "stutter"],
        scene: (p) => { p.ents.long = long; p.ents.pool = pool(allBusy); p.ents.stream = stream(P.shared, { text: "red: stalled", tone: "red" }); p.ents.stutter = stutter(470, "red");
          p.links.lp = L("long", "pool", { label: "prefill, in one burst" }); p.flows = [{ route: ["lp"], kind: "heavy", rate: 0.5, speed: 30 }, tokens(["pu"], 0.25)]; return p; },
      },
      {
        short: "Dashboard", chapter: "insight", title: "The card is busy, just not for you",
        body: ["The card does useful work throughout. It is simply doing <b>somebody else's</b>.", "So the dashboard looks fine: <b>throughput is fine</b>, utilisation is high, mean latency is acceptable. Look at the <b>gaps</b>, not the averages."],
        callout: { kind: "idea", text: "This is the failure mode that generates complaints no dashboard explains." },
        changes: ["+ The dashboard: all fine", "~ Your stream: the gaps are still there"],
        metrics: { stutter: { v: "470 ms", tone: "red" }, ttft: "220 ms", tpot: "18 ms" },
        focus: ["dash", "stream", "pool"],
        scene: (p) => { p.ents.dash = dash; p.ents.pool = pool(allBusy, [{ text: "busy: somebody else's work", tone: "amber" }]); return p; },
      },
      {
        short: "Chunking", chapter: "technique", title: "Chunked prefill: cut the long prompt into pieces",
        body: ["The first fix is <b>chunked prefill</b>: break the long prompt into pieces, and interleave them with decode steps.", "Nobody waits for the whole thing. Your gaps shrink to <b>one cell</b> at a time, and the longest stutter drops to <b>60 ms</b>."],
        changes: ["- The prompt in one burst", "+ The long prompt, in pieces", "~ Longest stutter: 470 → 60 ms"],
        metrics: { stutter: { v: "60 ms", tone: "green" }, ttft: "290 ms", tpot: "20 ms" },
        focus: ["pieces", "pool", "stream", "stutter"],
        scene: (p) => { delete p.ents.dash; delete p.ents.long; delete p.links.lp; p.ents.pieces = pieces; p.ents.pool = pool(mixed); p.ents.stream = stream(P.chunk, { text: "short gaps, spread out", tone: "amber" }); p.ents.stutter = stutter(60, "green");
          p.links.cp = L("pieces", "pool", { label: "one piece at a time" });
          p.flows = [{ route: ["cp"], kind: "heavy", rate: 0.9, speed: 40 }, tokens(["pu"], 0.8)]; return p; },
      },
      {
        short: "The cost", chapter: "tradeoff", title: "What chunking costs: a little, on one person",
        body: ["Chunking is cheap and effective, and it slows the prefill a little. The long prompt's own <b>time to first token</b> rose from 220 to <b>290 ms</b>.", "Time per output token rose a fraction, from 18 to <b>20 ms</b>. You moved a large pause off many users and onto one, in small pieces."],
        table: { head: ["", "One pool", "Chunked"], rows: [["Longest stutter", "470 ms", "60 ms"], ["Time to first token", "220 ms", "290 ms"], ["Time per output token", "18 ms", "20 ms"]] },
        callout: { kind: "tip", text: "Usually a very good trade. For most systems this is the right answer and the whole answer." },
        metrics: { stutter: { v: "60 ms", tone: "green" }, ttft: { v: "290 ms", tone: "amber" }, tpot: "20 ms" },
        focus: ["sender", "pieces", "stream"],
        scene: (p) => { p.ents.sender = sender; return p; },
      },
      {
        short: "Two pools", chapter: "solution", title: "The bigger fix: a prefill pool and a decode pool",
        body: ["Separate them entirely: run prefill on <b>one pool</b> and decode on <b>another</b>. Here, 3 prefill cards and 5 decode cards.", "When a request changes hands, its <b>KV cache</b> ships across. The two jobs never share hardware, so your stream has no gaps: <b>10 ms</b> at worst."],
        changes: ["- One shared pool", "+ Prefill pool: 3 cards", "+ Decode pool: 5 cards", "+ The KV cache, shipped at the handover"],
        metrics: { stutter: { v: "10 ms", tone: "green" }, ttft: "250 ms", tpot: "17 ms" },
        focus: ["long", "pre", "dec", "stream"],
        scene: (p) => { delete p.ents.pool; delete p.ents.pieces; delete p.ents.sender; p.ents.long = long; p.ents.pre = pre(); p.ents.dec = dec();
          p.ents.stream = stream(P.smooth, { text: "no gaps", tone: "green" }); p.ents.stutter = stutter(10, "green");
          p.links = { lp: L("long", "pre", { label: "prefill" }), kv: L("pre", "dec", { label: "KV cache" }), du: L("dec", "users") };
          p.flows = [{ route: ["lp"], kind: "heavy", rate: 0.4, speed: 30 }, { route: ["kv"], kind: "write", rate: 0.4, speed: 30 }, tokens(["du"])]; return p; },
      },
      {
        short: "Why it works", chapter: "concept", title: "Each pool is sized for its own bottleneck",
        body: ["Recall the two phases: prefill is <b>compute-bound</b>, decode is <b>memory-bound</b>. Apart, each pool is sized for its own bottleneck.", "The pools can be tuned, and even <b>bought differently</b>: more compute for one, more memory bandwidth and capacity for the other."],
        pair: [{ title: "Prefill pool", text: "Compute-bound. Buy more arithmetic." }, { title: "Decode pool", text: "Memory-bound. Buy more memory bandwidth and capacity.", tone: "green" }],
        changes: ["+ Prefill pool: more compute", "+ Decode pool: more memory bandwidth"],
        metrics: { stutter: { v: "10 ms", tone: "green" }, ttft: "250 ms", tpot: "17 ms" },
        focus: ["pre", "dec"],
        scene: (p) => { p.links.lp = L("long", "pre"); p.ents.pre = pre("orange", [{ text: "more compute", tone: "amber" }]); p.ents.dec = dec("teal", [{ text: "more memory bandwidth", tone: "green" }]); return p; },
      },
      {
        short: "The price", chapter: "tradeoff", title: "The price: a transfer and a harder system",
        body: ["You pay with a <b>KV transfer</b> at every handover, a real amount of memory whose cost grows with prompt length.", "And a much harder system: <b>two pools</b> to size and to scale, a queue in between, two failure domains and a harder capacity model."],
        table: { head: ["Arrangement", "Longest stutter", "Complexity"], rows: [["One pool", "470 ms", "low"], ["Chunked prefill", "60 ms", "moderate"], ["Two pools", "10 ms", "high"]] },
        callout: { kind: "warn", text: "The right answer at large scale, and a poor first move. Try chunking before splitting the fleet." },
        changes: ["+ A queue between the pools", "~ The KV cache: bigger for longer prompts"],
        metrics: { stutter: { v: "10 ms", tone: "green" }, ttft: "250 ms", tpot: "17 ms" },
        focus: ["q", "pre", "dec"],
        scene: (p) => { p.ents.q = q; delete p.links.kv; p.links.pq = L("pre", "q", { label: "KV transfer" }); p.links.qd = L("q", "dec");
          p.flows = [{ route: ["lp"], kind: "heavy", rate: 0.4, speed: 30 }, { route: ["pq", "qd"], kind: "write", rate: 0.4, speed: 30 }, tokens(["du"])]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Prefill and decode on one pool get in each other's way: one long prompt makes everyone <b>stutter</b>, 470 ms here.", "The dashboard stays fine. Look at the <b>gaps</b>, not the averages.", "<b>Chunked prefill</b> interleaves the long prompt in pieces: 60 ms, at a small cost to that one prompt.", "<b>Disaggregation</b> gives prefill and decode a pool each and ships the <b>KV cache</b> between them: 10 ms.", "Two pools cost a transfer and a harder system. <b>Chunk first</b>; split at large scale."],
        metrics: { stutter: { v: "470 → 60 → 10 ms", tone: "green" }, ttft: "220 / 290 / 250 ms", tpot: "18 / 20 / 17 ms" },
        frame: "all",
        scene: (p) => { delete p.ents.q; p.ents.pre = pre(); p.ents.dec = dec();
          p.links = { lp: L("long", "pre", { label: "prefill" }), kv: L("pre", "dec", { label: "KV cache" }), du: L("dec", "users") };
          p.flows = [{ route: ["lp"], kind: "heavy", rate: 0.4, speed: 30 }, { route: ["kv"], kind: "write", rate: 0.4, speed: 30 }, tokens(["du"])]; return p; },
      },
    ],
  };
})();
