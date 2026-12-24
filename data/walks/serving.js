/* Walkthrough: what an inference engine does that the model does not. One user costs one full read of the
   weights per token; eight users one at a time wait for each other; batching fills the seats of one pass;
   bigger batches trade the wait per token for throughput; the cache decides how many seats fit; and the
   scheduler fills every pass. */
(window.WALKS = window.WALKS || {}).serving = (function () {
  /* place things by where they sit on screen: a = across (left to right), d = down (back to front) */
  const at = (a, d, e) => Object.assign({ x: (a + d) / 2, y: (d - a) / 2 }, e);
  const users = (n, label) => at(-24, -2, { type: "crowd", n, s: 1.1, tint: "sand", label });
  const queue = (n) => at(-14, -3, { type: "queue", n, s: 1, label: "Waiting requests" });
  const engine = (tags) => at(2, -5, { type: "chip", glyph: "engine", s: 1.4, tint: "orange", label: "The engine, on the chip", tags });
  const weights = at(3, -19, { type: "db", s: 1.3, tint: "violet", label: "The model's weights" });
  /* the seats in one pass: how many requests ride on each read of the weights */
  const seats = (fill, tags) => at(5, 11, { type: "cells", n: 64, cols: 16, s: 0.75, tint: "teal", fill, label: "Seats in one pass", tags });
  const cache = (fill, tags) => at(13, -18, { type: "cells", n: 16, cols: 8, s: 1, tint: "amber", fill, label: "The cache", tags });
  const sched = at(-6, -11, { type: "block", glyph: "next?", s: 1, tint: "orange", label: "The scheduler", tags: [{ text: "deciding every pass", tone: "amber" }] });
  const tps = (v, text, tone) => at(19, 6, { type: "bar", v, max: 1800, h: 44, w: 1.5, tint: "green", label: "Tokens a second, total", tags: [{ text, tone: tone || "green" }] });
  const wait = (v, text, tone, ghost) => at(24, 10, { type: "bar", v, max: 160, h: 44, w: 1.5, ghost, tint: tone === "red" ? "rose" : tone === "amber" ? "amber" : "teal", label: "Wait per token, each user", tags: [{ text, tone: tone || "muted" }] });
  const L = (from, to, extra) => Object.assign({ from, to, heads: "end" }, extra);
  /* the request path in, one pass of the weights, and tokens back along the front */
  const base = (n, label, qn) => ({
    ents: { users: users(n, label), queue: queue(qn), engine: engine(), weights },
    links: { u: L("users", "queue"), q: L("queue", "engine"), w: L("engine", "weights", { heads: "both", label: "read every weight, once per pass", labelAt: 0.6 }), r: L("engine", "users", { via: [[-3, 9]], style: "dashed" }) },
    flows: [],
  });
  const run = (rateIn, rateW) => [{ route: ["u", "q"], rate: rateIn }, { route: ["w"], bounce: true, kind: "heavy", rate: rateW, speed: 60 }, { route: ["r"], kind: "res", rate: rateIn }];
  return {
    title: "What the engine does that the model does not",
    summary: "Loading a model and calling it once is easy. Serving a thousand people at once, on a chip billed by the hour, is the engine's job: batching, a cache, a scheduler, and the trade between throughput and the wait per token.",
    plain: "to write one token for one user, the engine has to read the whole model once. Read it once and write one token for eight users instead, and you get eight times the output for almost the same work. That is batching, and it is most of what an inference engine does. This walk serves one user, then eight, then sixty-four, adds a cache, then hands a thousand to the scheduler, and shows the trade: more tokens a second for everyone, a slightly longer wait for each.",
    reallife: "A pizza oven. Baking one pizza takes twelve minutes and heats the whole oven. Baking eight at once takes thirteen. A restaurant that fires one pizza at a time serves nobody; one that waits for eight orders serves everyone a minute later.",
    startby: "Press Next to add users and watch the engine batch them, read the trade at step 4, then add the cache. Arrow keys work too.",
    terms: [
      ["inference engine", "the program that runs a model for many users at once: queues requests, batches them, keeps the cache, schedules the chip"],
      ["chip", "the graphics processor the model runs on, paid for by the hour"],
      ["weights", "the model's numbers, tens of gigabytes of them; every token written means reading them all once"],
      ["token", "a word or a piece of one; the model writes its reply one token at a time"],
      ["pass", "one full read of the weights, which writes one token for every request riding on it"],
      ["decode", "writing the reply one token at a time, one full pass of the weights for each"],
      ["batch", "a group of requests the engine serves in one pass of the weights"],
      ["seat", "one place in a pass; a batch of 64 fills 64 seats"],
      ["throughput", "tokens written per second across all users"],
      ["latency", "how long one user waits, for the first token and then for each one after"],
      ["queue", "requests waiting their turn"],
      ["KV cache", "the stored keys and values for every token so far, so they are not recomputed; it eats chip memory fast"],
      ["prefill", "the model reading the whole prompt in one parallel pass before it writes anything"],
      ["prefix caching", "keeping the work already done on a shared opening, such as the same instructions at the start of every request, so it is not done again"],
      ["scheduler", "the part of the engine that decides, every pass, which requests join and which wait"],
      ["batch size", "how many requests ride on one pass of the weights"],
      ["speculative decoding", "a small model guesses a few tokens and the big model checks them all in one pass"],
      ["request lifecycle", "the path a request takes from arriving to finishing"],
    ],
    metrics: [{ k: "batch", label: "Batch size" }, { k: "tps", label: "Tokens a second, total" }, { k: "wait", label: "Wait per token, each user" }],
    legend: [{ kind: "req", label: "a request" }, { kind: "heavy", label: "one pass of the weights" }, { kind: "res", label: "a token back to a user" }, { kind: "write", label: "the cache" }],
    goals: [
      { text: "Why one token costs one full read of the model", step: 1 },
      { text: "Batching: one pass, many users", step: 3 },
      { text: "The trade: throughput against the wait per token", step: 4 },
      { text: "What the cache saves and what it costs", step: 5 },
      { text: "What the scheduler decides a thousand times a second", step: 6 },
    ],
    steps: [
      {
        short: "One user", chapter: "problem", title: "One user, one token, one full read",
        body: ["One user asks a question. To write each token of the reply, the engine reads <b>every weight</b> in the model once, tens of gigabytes, and produces <b>one token</b>.", "Twenty milliseconds a pass, <b>fifty tokens a second</b>, and the chip is mostly waiting for memory. For one user, that is fine."],
        callout: { kind: "idea", text: "Writing a token is not limited by arithmetic. It is limited by how fast the weights can be read, and they are read whole every time." },
        metrics: { batch: 1, tps: "50", wait: "20 ms" },
        focus: ["engine", "weights", "seats"],
        scene: (() => { const s = base(1, "One user", 1); s.ents.seats = seats(1, [{ text: "1 seat used of 64", tone: "muted" }]); s.ents.tps = tps(50, "50"); s.ents.wait = wait(20, "20 ms"); s.flows = run(0.3, 0.45); return s; })(),
      },
      {
        short: "Eight users", chapter: "problem", title: "Eight users, one at a time",
        body: ["Eight users arrive. Serve them <b>one at a time</b> and each waits for the other seven. The eighth sees their first token after a long pause.", "The chip is still mostly waiting for memory. Reading the weights <b>eight times</b> to write eight tokens is the waste."],
        changes: ["+ Seven more users, in the queue", "~ Still one seat used per pass", "~ Wait per token: 20 → 160 ms"],
        metrics: { batch: 1, tps: "50", wait: { v: "160 ms", tone: "red" } },
        focus: ["queue", "seats", "wait"],
        scene: (p) => { p.ents.users = users(4, "8 users"); p.ents.queue = queue(7); p.ents.seats = seats(1, [{ text: "one at a time", tone: "red" }]); p.ents.wait = wait(160, "160 ms", "red"); p.flows = run(0.6, 0.45); return p; },
      },
      {
        short: "Batch", chapter: "technique", title: "Batching: one pass, eight tokens",
        body: ["The engine lines the eight requests up and runs them through <b>one pass</b> together. The pass takes a little longer, 23 milliseconds instead of 20, and writes <b>eight tokens</b> instead of one.", "<b>350 tokens a second</b> from the same chip. That is most of what an engine is for."],
        table: { head: ["Eight users", "One at a time", "Batched"], rows: [["Passes for 8 tokens", "8", "1"], ["Time a pass", "20 ms", "23 ms"], ["Tokens a second", "50", "350"]] },
        callout: { kind: "tip", text: "Batching works because the weights are read once for the whole batch. The arithmetic for eight users is nearly free compared with the read." },
        changes: ["~ Eight seats filled in one pass", "~ Tokens a second: 50 → 350"],
        metrics: { batch: 8, tps: { v: "350", tone: "green" }, wait: "23 ms" },
        focus: ["seats", "tps", "wait"],
        scene: (p) => { p.ents.queue = queue(1); p.ents.seats = seats(8, [{ text: "8 seats, one read", tone: "green" }]); p.ents.tps = tps(350, "350"); p.ents.wait = wait(23, "23 ms"); p.flows = run(0.6, 0.4); return p; },
      },
      {
        short: "The trade", chapter: "tradeoff", title: "Bigger batches: more total, slower each",
        body: ["Sixty-four users in a batch: a pass takes <b>40 milliseconds</b> and writes 64 tokens. That is <b>1,600 tokens a second</b>, and every user now waits 40 ms per token instead of 20.", "Throughput for everyone rises. The wait for each person rises too. You choose the batch size by <b>how long a user may wait</b>."],
        table: { head: ["Batch", "Tokens a second", "Wait per token"], rows: [["1", "50", "20 ms"], ["8", "350", "23 ms"], ["64", "1,600", "40 ms"]] },
        changes: ["~ All 64 seats filled", "~ 40 ms a pass, 1,600 tokens a second"],
        metrics: { batch: 64, tps: { v: "1,600", tone: "green" }, wait: { v: "40 ms", tone: "amber" } },
        focus: ["seats", "tps", "wait"],
        scene: (p) => { p.ents.users = users(5, "64 users"); p.ents.queue = queue(3); p.ents.seats = seats(64, [{ text: "64 seats, one read", tone: "green" }]); p.ents.tps = tps(1600, "1,600"); p.ents.wait = wait(40, "40 ms", "amber"); p.flows = run(0.9, 0.3); return p; },
      },
      {
        short: "The cache", chapter: "technique", title: "The cache: do not redo what you have already done",
        body: ["Every token the model has read leaves a trace it needs again for the next one. Without a cache, writing token 500 means re-reading the first 499. The engine keeps those traces in chip memory: <b>the cache</b>.", "It makes long replies cheap and <b>eats memory fast</b>. How many users fit in a batch is often decided by how much cache fits on the chip."],
        changes: ["+ The cache, in chip memory", "~ Batch size now limited by cache room"],
        metrics: { batch: "as many as the cache holds", tps: { v: "1,600", tone: "green" }, wait: "40 ms" },
        focus: ["cache", "engine", "seats"],
        scene: (p) => { p.ents.cache = cache(13, [{ text: "fills as replies grow", tone: "amber" }]); p.ents.seats = seats(64, [{ text: "seats limited by cache room", tone: "amber" }]);
          p.links.c = L("engine", "cache", { heads: "both" }); p.flows = run(0.9, 0.3).concat([{ route: ["c"], bounce: true, kind: "write", rate: 0.6 }]); return p; },
      },
      {
        short: "Scheduler", chapter: "solution", title: "The scheduler decides, a thousand times a second",
        body: ["A thousand users, some wanting ten tokens, some four thousand. Which join the next pass? Who has waited longest? Is there <b>cache room</b>? Should a new prompt be read now, which delays everyone, or after this pass?", "The engine answers those questions <b>every pass</b>. That decision loop, not the model, is what makes serving work."],
        callout: { kind: "idea", text: "The model is the same file whoever runs it. The engine's scheduling is where one provider is fast and cheap and another is not." },
        changes: ["+ A thousand users", "+ The scheduler, filling each pass from the queue"],
        metrics: { batch: "chosen each pass", tps: { v: "1,500 to 1,800", tone: "green" }, wait: "under 50 ms, target" },
        focus: ["sched", "queue", "engine", "cache"],
        scene: (p) => { p.ents.users = users(5, "1,000 users"); p.ents.queue = queue(7); p.ents.sched = sched; p.ents.cache = cache(14); p.ents.seats = seats(64);
          p.ents.tps = tps(1650, "1,500 to 1,800"); p.ents.wait = wait(50, "under 50 ms, target", "muted", true);
          delete p.links.q; p.links.qs = L("queue", "sched"); p.links.se = L("sched", "engine");
          p.flows = [{ route: ["u", "qs", "se"], rate: 1.2 }, { route: ["w"], bounce: true, kind: "heavy", rate: 0.35, speed: 60 }, { route: ["r"], kind: "res", rate: 1.2 }, { route: ["c"], bounce: true, kind: "write", rate: 0.6 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["One token costs one full read of the <b>weights</b>.", "<b>Batching</b> reads them once for many users: most of the engine's value.", "Bigger batches raise <b>throughput</b> and the <b>wait per token</b> together; pick by the wait you can accept.", "The <b>cache</b> makes long replies cheap and eats memory, which caps the batch.", "The <b>scheduler</b> fills every pass; it is where providers differ."],
        callout: { kind: "next", text: "The rest of this lab takes each piece in turn: prefill and decode, the scheduler, prefix caching, speculative decoding, launch overhead, many tuned variants on one model, splitting the two phases, cache tiers, structured output, the request lifecycle and the metrics that matter." },
        metrics: { batch: "chosen each pass", tps: { v: "1,500 to 1,800", tone: "green" }, wait: "under 50 ms" },
        frame: "all",
        scene: (p) => p,
      },
    ],
  };
})();
