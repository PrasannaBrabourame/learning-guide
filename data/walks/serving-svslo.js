/* Walkthrough on the Metrics & SLOs tab: one streaming answer is two waits; throughput is billed, goodput is
   felt; a 400 ms mean can hide a bad tail; with a 12 s target on 200-token answers the median holds at 4.14 s
   while P99 breaks at 35 requests a second and explodes near saturation; a bigger batch trades per-token
   speed for room; and the right target depends on who is waiting. */
(window.WALKS = window.WALKS || {})["serving-svslo"] = (function () {
  /* place things by where they sit on screen: a = across (left to right), d = down (back to front) */
  const at = (a, d, e) => Object.assign({ x: (a + d) / 2, y: (d - a) / 2 }, e);
  const crowd = (rate, n) => at(-22, -10, { type: "crowd", n: n || 4, s: 1.1, label: "Arriving: " + rate + " a second" });
  const queue = (n) => at(-12, -10, { type: "queue", n, s: 1, label: "Queue" });
  const pool = (tags) => at(-2, -12, { type: "rack", n: 6, s: 1.3, lit: ["busy", "busy", "ok", "ok", "ok", "ok"], label: "The pool", tags });
  const batch = (n) => at(-2, -1, { type: "cells", n, cols: n > 32 ? 16 : 8, s: 0.8, tint: "teal", label: "Batch: " + n + " seats" });
  const util = (v, tone) => at(4, -22, { type: "bar", v, max: 100, h: 36, w: 1.4, ghost: true, tint: tone === "red" ? "rose" : "teal", label: "Utilisation", tags: [{ text: v + "%", tone: tone || "muted" }] });
  const you = (tags) => at(-19, 4, { type: "person", s: 1.4, tint: "sand", label: "You", tags });
  const answer = at(-4, 11, { type: "timeline", unit: 1.1, label: "One answer: two waits",
    segs: [{ w: 2.4, tint: "amber", text: "134 ms" }, { w: 8.4, tint: "teal", text: "200 tokens × 20 ms" }],
    tags: [{ text: "first token, then the rest", tone: "muted" }] });
  /* a mean of 400 ms, two ways: ten cells, each one request in ten */
  const ta = at(0, 5, { type: "cells", n: 10, cols: 10, s: 1.1, tint: "teal", glyphs: Array(10).fill("400"), label: "Everyone at 400 ms", tags: [{ text: "mean: 400 ms", tone: "green" }] });
  const tb = at(-9, 14, { type: "cells", n: 10, cols: 10, s: 1.1, tint: "teal", glyphs: Array(9).fill("200").concat(["2.2"]),
    fill: Array(9).fill("teal").concat([{ t: "red", state: "bad" }]), label: "90 at 200 ms, 10 at 2.2 s", tags: [{ text: "mean: also 400 ms", tone: "red" }] });
  /* end-to-end latency for a 200-token answer, against a 12 s target */
  const MAXS = 36;
  const tg = at(6, 2, { type: "bar", v: 12, max: MAXS, h: 46, w: 1.4, ghost: true, tint: "violet", label: "Target", tags: [{ text: "12 s", tone: "violet" }] });
  const pb = (k, v) => { const ok = v <= 12; return at(k === "b50" ? 10 : k === "b90" ? 14 : 18, k === "b50" ? 4 : k === "b90" ? 6 : 8,
    { type: "bar", v, max: MAXS, h: 46, w: 1.4, tint: ok ? "green" : "rose", label: k === "b50" ? "P50" : k === "b90" ? "P90" : "P99", tags: [{ text: v.toFixed(2) + " s", tone: ok ? "green" : "red" }] }); };
  const bars = (p, p50, p90, p99) => { p.ents.tg = tg; p.ents.b50 = pb("b50", p50); p.ents.b90 = pb("b90", p90); p.ents.b99 = pb("b99", p99); };
  const agent = at(-19, 15, { type: "chip", glyph: "agent", s: 1, tint: "violet", label: "An agent loop", tags: [{ text: "end to end is all that exists", tone: "amber" }] });
  const L = (from, to, extra) => Object.assign({ from, to, heads: "end" }, extra);
  const arrivals = (rate) => ({ route: ["cq", "qp"], kind: "req", rate, speed: 40 });
  return {
    title: "The number users feel is not the one on the dashboard",
    summary: "A streaming answer has two waits, and an average hides both. Set a target, raise the load, and watch the median stay calm while the slowest requests break it. Then see what a bigger batch buys, and what it costs.",
    plain: "a metric is a number you track, and an SLO is the target you promise for it. For a streaming answer, latency is two waits: how long until something appears, and how fast the rest arrives. Report percentiles rather than averages. The slowest few requests are where the complaints come from, and they break long before the average moves.",
    reallife: "A bus timetable that promises an average wait of eight minutes. What riders notice is how long until the bus appears and how fast it then goes. The night the bus never comes is the one they tell their friends about.",
    startby: "Press Next to split one answer into its two waits, then turn the load up a step at a time. Arrow keys work too.",
    terms: [
      ["metric", "a number you track about a running service"],
      ["SLO", "service level objective: the latency target you have committed to"],
      ["latency", "how long a user waits"],
      ["streaming", "sending the answer token by token as it is written"],
      ["token", "a word or a piece of a word; answers arrive one token at a time"],
      ["time to first token", "how long before anything appears: queueing plus reading the prompt"],
      ["time per output token", "how fast the answer streams once it has begun"],
      ["end to end", "time to first token plus time per token times the tokens generated"],
      ["abandonment", "users giving up and leaving before the answer arrives"],
      ["throughput", "tokens per second across all requests; what you are billed against"],
      ["goodput", "requests per second that met their latency target"],
      ["mean", "the average: add them all up and divide"],
      ["percentile", "the value below which that share of requests fall"],
      ["P50", "the median: half of all requests are faster than this"],
      ["P90", "nine requests in ten are faster than this"],
      ["P99", "the slowest 1%: one request in a hundred is worse than this"],
      ["tail", "the slowest few requests"],
      ["queueing", "waiting in line before the work starts"],
      ["preemption", "pausing a running request to make room for others"],
      ["dashboard", "a screen of charts that shows how a service is doing"],
      ["load", "how many requests arrive each second"],
      ["pool", "the group of graphics cards serving the requests"],
      ["queue", "requests waiting their turn"],
      ["utilisation", "how much of the time the pool is busy"],
      ["saturation", "the point where arrivals exceed what capacity can absorb"],
      ["headroom", "spare capacity kept free so the queue stays short"],
      ["batch", "the group of requests the pool works on together in each step"],
      ["agent loop", "read the situation, ask the model, call a tool, feed the result back, repeat until there is an answer"],
      ["tool call", "a request an agent makes automatically, with no human watching it stream"],
      ["endpoint", "the address where a service listens for requests"],
      ["batch size", "how many requests the pool works on together in each step"],
    ],
    metrics: [{ k: "ttft", label: "Time to first token" }, { k: "p50", label: "Median (P50)" }, { k: "p99", label: "P99, target 12 s" }, { k: "util", label: "Utilisation" }],
    legend: [{ kind: "req", label: "a request arriving" }, { kind: "res", label: "tokens streaming back" }],
    goals: [
      { text: "Why latency is two waits, and which one users feel", step: 1 },
      { text: "Why percentiles beat averages", step: 3 },
      { text: "How the tail breaks while the median holds", step: 5 },
      { text: "What a bigger batch buys, and what it costs", step: 7 },
    ],
    steps: [
      {
        short: "Two waits", chapter: "concept", title: "Latency is two waits, not one",
        body: ["A streaming answer has two delays: how long until something appears, the <b>time to first token</b>, and how fast the rest arrives, the <b>time per output token</b>.", "Different parts of the system produce them, and they move in <b>opposite directions</b> when you tune. A single average hides both."],
        table: { head: ["Metric", "What the user feels"], rows: [["Time to first token", "'Did it hear me?' Abandonment lives here"], ["Time per output token", "under about 30 ms reads as fluent; over 80 ms, laboured"], ["End to end", "the first token, plus per token × tokens"]] },
        metrics: { ttft: "134 ms", p50: "4.14 s", p99: "–", util: "–" },
        focus: ["you", "answer", "pool"],
        scene: { ents: { pool: pool(), you: you(), answer }, links: { py: L("pool", "you") }, flows: [{ route: ["py"], kind: "res", label: "token", rate: 0.9, speed: 45 }] },
      },
      {
        short: "Throughput", chapter: "concept", title: "Throughput is billed; goodput is what users got",
        body: ["<b>Throughput</b> is tokens per second across all requests: 6.0k at 30 requests a second. Users feel none of it, and it trades against both waits.", "<b>Goodput</b> counts the requests per second that met their latency target. It is the honest one. Throughput that ignores whether anyone was served well is a vanity figure."],
        changes: ["+ 30 requests arriving every second", "+ A queue in front of the pool"],
        metrics: { ttft: "134 ms", p50: "4.14 s", p99: "–", util: "29%" },
        focus: ["crowd", "queue", "pool"],
        scene: (p) => { p.ents.crowd = crowd(30); p.ents.queue = queue(2); p.ents.pool = pool([{ text: "throughput: 6.0k tokens a second", tone: "blue" }]);
          p.links.cq = L("crowd", "queue"); p.links.qp = L("queue", "pool"); p.flows.push(arrivals(0.6)); return p; },
      },
      {
        short: "Percentiles", chapter: "concept", title: "Report percentiles, not means",
        body: ["<b>P90</b> is the wait that 90 requests in 100 beat; <b>P99</b>, the one that 99 in 100 beat. A <b>mean</b> of 400 ms fits two very different products.", "Everybody at 400 ms. Or 90% at 200 ms while 10% wait 2.2 seconds. On a busy system that tail is no outlier: queueing and preemption cause it."],
        callout: { kind: "idea", text: "The tail is where your complaints come from." },
        changes: ["- One answer", "+ Two products, both with a 400 ms mean"],
        metrics: { ttft: "134 ms", p50: "4.14 s", p99: "–", util: "29%" },
        focus: ["ta", "tb"],
        scene: (p) => { delete p.ents.answer; p.ents.ta = ta; p.ents.tb = tb; return p; },
      },
      {
        short: "Target", chapter: "how", title: "Set a target: 12 seconds for a 200-token answer",
        body: ["An <b>SLO</b> is the target you promise. Every answer here is 200 tokens, so set <b>12 seconds</b> end to end. At 30 requests a second, P50 is 4.14 s and P99 is 11.84 s.", "Everyone is inside the target, including the unlucky. Note the utilisation: <b>29%</b>, probably lower than you would like."],
        changes: ["- The two products", "+ A 12 s target, against P50, P90 and P99", "+ The batch: 32 seats"],
        metrics: { ttft: "134 ms", p50: "4.14 s", p99: { v: "11.84 s", tone: "green" }, util: "29%" },
        focus: ["tg", "b50", "b90", "b99"],
        scene: (p) => { delete p.ents.ta; delete p.ents.tb; bars(p, 4.14, 6.21, 11.84); p.ents.util = util(29); p.ents.batch = batch(32); return p; },
      },
      {
        short: "Tail breaks", chapter: "problem", title: "A little more load: the median holds, the tail breaks",
        body: ["Raise the load to <b>35 a second</b>. The median does not move: 4.14 s. But P99 rises to <b>12.68 s</b>, past the target.", "Your dashboard is green. One request in a hundred is having a bad time, and those are the ones that get reported to you."],
        callout: { kind: "warn", text: "The mean is a poor alarm. Queueing delay stays flat, then goes vertical, so the tail breaks long before the average moves." },
        changes: ["~ Arriving: 30 → 35 a second", "~ P99: 11.84 → 12.68 s, past the target"],
        metrics: { ttft: "137 ms", p50: "4.14 s", p99: { v: "12.68 s", tone: "red" }, util: "34%" },
        focus: ["crowd", "tg", "b50", "b99"],
        scene: (p) => { p.ents.crowd = crowd(35, 5); bars(p, 4.14, 6.44, 12.68); p.ents.util = util(34); p.flows = [p.flows[0], arrivals(0.7)]; return p; },
      },
      {
        short: "Saturation", chapter: "insight", title: "Near full, the queue goes vertical",
        body: ["At <b>95 a second</b> the pool is 93% busy. Time to first token climbs from 134 to 408 ms, and P99 reaches <b>34.86 s</b>.", "Past about 90% utilisation, queueing delay grows faster than load. For a latency-sensitive service, <b>headroom is the product</b>."],
        callout: { kind: "warn", text: "Push arrivals past what the pool can absorb and the queue grows without bound, taking every percentile with it." },
        changes: ["~ Arriving: 35 → 95 a second", "~ Utilisation: 34% → 93%", "~ P99: 12.68 → 34.86 s"],
        metrics: { ttft: { v: "408 ms", tone: "red" }, p50: "4.42 s", p99: { v: "34.86 s", tone: "red" }, util: { v: "93%", tone: "red" } },
        focus: ["queue", "util", "b90", "b99"],
        scene: (p) => { p.ents.crowd = crowd(95, 9); p.ents.queue = queue(8); bars(p, 4.42, 12.61, 34.86); p.ents.util = util(93, "red"); p.flows = [p.flows[0], arrivals(1.6)]; return p; },
      },
      {
        short: "Batch size", chapter: "tradeoff", title: "A bigger batch: more room, slower tokens",
        body: ["Back at 30 a second, raise the batch from <b>32 to 64</b>. Utilisation halves, 29% to 15%: more room for throughput. But each token takes longer: 20.0 to <b>27.1 ms</b>.", "Every request waits for the slowest part of a bigger step, and P99 passes the target. No setting improves both: choose, and write it down."],
        table: { head: ["Batch", "32 seats", "64 seats"], rows: [["Utilisation", "29%", "15%"], ["Time per token", "20.0 ms", "27.1 ms"], ["P50", "4.14 s", "5.58 s"], ["P99", "11.84 s", "13.61 s"]] },
        changes: ["~ Arriving: back to 30 a second", "~ Batch: 32 → 64 seats", "~ Time per token: 20.0 → 27.1 ms"],
        metrics: { ttft: "164 ms", p50: "5.58 s", p99: { v: "13.61 s", tone: "red" }, util: "15%" },
        focus: ["batch", "util", "b50", "b99"],
        scene: (p) => { p.ents.crowd = crowd(30); p.ents.queue = queue(2); p.ents.batch = batch(64); bars(p, 5.58, 7.74, 13.61); p.ents.util = util(15); p.flows = [p.flows[0], arrivals(0.6)]; return p; },
      },
      {
        short: "Who waits", chapter: "insight", title: "Which target depends on who is waiting",
        body: ["A <b>streaming chat</b> can tolerate a slow end to end if the first token is quick, because the user sees progress.", "A <b>tool call</b> inside an agent loop cannot: nobody is watching, and end to end is all that exists. One endpoint often serves both, which is a good reason to separate them."],
        changes: ["+ An agent loop on the same endpoint", "~ Batch: back to 32 seats"],
        metrics: { ttft: "134 ms", p50: "4.14 s", p99: "11.84 s", util: "29%" },
        focus: ["you", "agent", "pool"],
        scene: (p) => { p.ents.batch = batch(32); bars(p, 4.14, 6.21, 11.84); p.ents.util = util(29); p.ents.you = you([{ text: "watching: the first token matters most", tone: "green" }]); p.ents.agent = agent;
          p.links.pa = L("pool", "agent"); p.flows = [p.flows[0], arrivals(0.6), { route: ["pa"], kind: "res", label: "all at once", rate: 0.3, speed: 40 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Latency is <b>two waits</b>: time to first token, then time per token. Report them separately.", "<b>Throughput</b> is what you are billed for; <b>goodput</b> counts the requests that met their target.", "Report <b>percentiles</b>: a 400 ms mean can hide one request in ten waiting 2.2 seconds.", "The tail breaks first: at 35 a second P99 passes 12 s while P50 stays at 4.14 s. Near full, <b>headroom</b> is the product.", "A bigger batch trades per-token speed for room. <b>Choose</b> which you are optimising, and write it down."],
        metrics: { ttft: "134 ms", p50: "4.14 s", p99: "11.84 s at 30 a second", util: "29%" },
        frame: "all",
        scene: (p) => { delete p.ents.agent; delete p.links.pa; p.ents.you = you(); p.flows = [p.flows[0], arrivals(0.6)]; return p; },
      },
    ],
  };
})();
