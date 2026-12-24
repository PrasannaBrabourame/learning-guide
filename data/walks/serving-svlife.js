/* Walkthrough on the Request lifecycle tab: one endpoint, four paths. Streaming (180 ms, then 18 ms a token),
   non-streaming (11 s of nothing), a hang-up at 2 s (500 of 600 tokens for nobody unless the disconnect
   reaches the engine) and invalid input (a 400 in milliseconds). Then a benchmark made honest step by step:
   96 ms reported becomes 340 ms. */
(window.WALKS = window.WALKS || {})["serving-svlife"] = (function () {
  /* place things by where they sit on screen: a = across (left to right), d = down (back to front) */
  const at = (a, d, e) => Object.assign({ x: (a + d) / 2, y: (d - a) / 2 }, e);
  const you = (tags, state) => at(-21, -6, { type: "person", s: 1.4, tint: "sand", label: "You", tags, state });
  const agent = at(-21, 3, { type: "chip", glyph: "agent", s: 1, tint: "violet", label: "An agent calling a tool", tags: [{ text: "fine: nobody is watching", tone: "green" }] });
  const gone = at(-21, 12, { type: "person", s: 1.3, tint: "sand", state: "dead", label: "Gone after 2 seconds" });
  const bad = at(-21, 21, { type: "doc", s: 1.2, tint: "rose", state: "dead", label: "A request that was never valid" });
  const http = at(-9, -8, { type: "block", s: 1, label: "HTTP layer" });
  const api = at(0, -11, { type: "block", s: 1, label: "API server" });
  const eng = at(10, -14, { type: "chip", glyph: "GPU", s: 1.4, tint: "violet", label: "The engine" });
  const kv = (fill, tags) => at(20, -9, { type: "cells", n: 8, cols: 4, s: 1.2, tint: "amber", fill, label: "Its KV cache", tags });
  /* what the caller sees, second by second: one unit is one second */
  const seen = (segs, tag) => at(-4, 8, { type: "timeline", unit: 1, label: "What you see, second by second", segs, tags: tag ? [tag] : undefined });
  const ticks = (n, w) => Array.from({ length: n }, () => ({ w: w || 1, tint: "teal" }));
  const STREAM = [{ w: 0.4, tint: "slate" }].concat(ticks(11));
  const WHOLE = [{ w: 10.8, tint: "slate", text: "nothing for 11 seconds" }, { w: 1.2, tint: "teal", text: "all" }];
  const HUNG = [{ w: 0.4, tint: "slate" }, { w: 2, tint: "teal", text: "read" }, { w: 9, tint: "red", state: "bad", text: "500 tokens for nobody" }];
  const tok = (k, v, tone) => at(k === "made" ? 8 : 13, k === "made" ? 2 : 5, { type: "bar", v, max: 600, h: 44, w: 1.5, tint: k === "made" ? "violet" : "teal",
    label: k === "made" ? "Tokens produced" : "Tokens read", tags: [{ text: String(v), tone }] });
  const bench = (i, v, tone) => at(-8 + 6 * i, 6 + 3 * i, { type: "bar", v, max: 340, h: 46, w: 1.5, ghost: true, tint: tone === "green" ? "green" : tone === "red" ? "rose" : "slate",
    label: ["No warm-up", "Warm-up", "Open loop", "Your own traffic"][i], tags: [{ text: v + " ms", tone }] });
  const load = at(-21, -6, { type: "crowd", n: 4, s: 1.1, label: "Test clients" });
  const L = (from, to, extra) => Object.assign({ from, to, heads: "end" }, extra);
  const chain = () => ({ yh: L("you", "http"), ha: L("http", "api"), ae: L("api", "eng"), ek: L("eng", "kv", { style: "dashed", heads: "none" }) });
  const streaming = (rate) => ({ route: ["yh", "ha", "ae"], kind: "req", bounce: true, back: "res", backLabel: "token", rate: rate || 0.5, speed: 40 });
  return {
    title: "One endpoint, four paths",
    summary: "Follow one request down the four paths an endpoint really sees: streaming, waiting for the whole answer, hanging up halfway, and never valid at all. Then measure the service in a way somebody else could repeat.",
    plain: "a request's lifecycle is the path it takes from arriving to finishing. Everyone builds the happy path, where tokens stream back and the request finishes. The same endpoint also gets callers who wait for the whole answer, callers who hang up halfway, and requests that were never valid. The hang-up costs money: the graphics card keeps working for nobody unless the disconnect reaches it.",
    reallife: "A kitchen that keeps cooking a table's order after they have walked out. The food is perfect, nobody eats it, and the hob was not free for anyone else.",
    startby: "Press Next to follow one request down each path, then watch a flattering benchmark become an honest one. Arrow keys work too.",
    terms: [
      ["lifecycle", "the path a request takes from arriving to finishing"],
      ["endpoint", "the address where a service listens for requests"],
      ["happy path", "the case where everything goes as planned"],
      ["token", "a word or a piece of a word; answers are written one token at a time"],
      ["streaming", "tokens sent to the caller as they are produced"],
      ["non-streaming", "the whole answer sent in one response at the end"],
      ["client", "the program or person that sent the request"],
      ["HTTP", "the protocol web browsers and services use to ask for and send pages and data"],
      ["API", "a defined way for one system to ask another for something"],
      ["API server", "the program that receives API calls and passes them to the engine"],
      ["GPU", "graphics processing unit: the graphics card that runs the model"],
      ["engine", "the software that runs the model on the graphics card"],
      ["scheduler", "the part of the engine that decides which requests run on each step"],
      ["KV cache", "the stored keys and values for every token so far, so they are not recomputed"],
      ["KV", "key-value: the two sets of numbers the model saves for every token so far"],
      ["end-to-end", "the whole time from sending a request to having the full answer"],
      ["agent", "a program that uses a model to decide and act, calling tools as it goes"],
      ["tool", "a function an agent can ask to have run"],
      ["cancellation", "the caller going away before the answer finishes"],
      ["disconnect", "the signal that the caller has gone"],
      ["propagate", "the disconnect reaching the scheduler rather than stopping at the web layer"],
      ["abandoned work", "generation nobody is waiting for any more"],
      ["latency", "how long a caller waits"],
      ["dashboard", "a screen of charts that shows how a service is doing"],
      ["400 error", "the web's 'bad request' reply: the request itself was wrong"],
      ["validate", "check a request is acceptable before doing any work on it"],
      ["allocate", "set aside memory for a request"],
      ["context limit", "the most tokens a model can take in at once"],
      ["schema", "the declared shape of the structured answer a caller wants"],
      ["percentile", "the value below which that share of requests fall"],
      ["benchmark", "a measured test of how fast a system is"],
      ["warm-up", "requests run and discarded before measurement begins"],
      ["closed loop", "each test client waiting for a reply before sending again"],
      ["open loop", "load arriving at a fixed rate whatever the system does"],
      ["queue", "requests waiting their turn"],
      ["prompt", "the text a request sends to the model"],
      ["batch", "the group of requests the engine runs together on each step"],
      ["padding", "empty filler added so requests of different lengths line up"],
      ["throughput", "tokens produced per second across all requests"],
      ["traffic mix", "the real spread of prompt lengths, hang-ups and shared prefixes your users send"],
      ["prefix", "the start of a prompt that many requests share"],
    ],
    metrics: [{ k: "first", label: "First token" }, { k: "made", label: "Tokens produced" }, { k: "read", label: "Tokens read" }],
    legend: [{ kind: "req", label: "a request" }, { kind: "res", label: "a token back" }, { kind: "ping", label: "the disconnect" }, { kind: "bad", label: "wasted or rejected" }],
    goals: [
      { text: "What the caller sees, streaming or not", step: 2 },
      { text: "Why a hang-up keeps the GPU busy, and the fix", step: 3 },
      { text: "Why invalid input belongs at the door", step: 5 },
      { text: "How to benchmark so the number holds", step: 8 },
    ],
    steps: [
      {
        short: "Streaming", chapter: "concept", title: "The happy path: the answer streams back",
        body: ["A request passes the <b>HTTP layer</b> and the <b>API server</b> into the engine. With <b>streaming</b>, the first token appears at <b>180 ms</b>, then one every 18 ms.", "All 600 tokens are produced and all 600 are read. The user's sense of speed is set almost entirely by that first 180 ms."],
        metrics: { first: "180 ms", made: "600", read: "600" },
        focus: ["you", "eng", "seen", "read"],
        scene: { ents: { you: you(), http, api, eng, kv: kv(8, [{ text: "held to the end", tone: "amber" }]), seen: seen(STREAM, { text: "a token every 18 ms", tone: "green" }), made: tok("made", 600, "muted"), read: tok("read", 600, "green") },
          links: chain(), flows: [streaming()] },
      },
      {
        short: "Non-streaming", chapter: "tradeoff", title: "Non-streaming: the same work, a blank screen",
        body: ["A <b>non-streaming</b> call gets nothing at all for <b>11 seconds</b>, then the entire answer at once. The engine does exactly the same work.", "Only the <b>end-to-end</b> time exists. For an agent calling a tool, that is right. For a person, it is eleven seconds of blank screen."],
        changes: ["~ What you see: nothing, then everything", "+ An agent, for whom that is fine"],
        metrics: { first: { v: "11 s", tone: "amber" }, made: "600", read: "600" },
        focus: ["seen", "you", "agent"],
        scene: (p) => { p.ents.seen = seen(WHOLE, { text: "then the whole answer at once", tone: "amber" }); p.ents.you = you([{ text: "11 s of blank screen", tone: "amber" }]); p.ents.agent = agent;
          p.links.ah = L("agent", "http"); p.flows = [{ route: ["ah", "ha", "ae"], kind: "req", bounce: true, back: "res", backLabel: "all", rate: 0.25, speed: 40 }]; return p; },
      },
      {
        short: "Hang up", chapter: "problem", title: "The client hangs up after 2 seconds",
        body: ["You read about <b>100 tokens</b>, close the tab and leave. Closing a tab does not stop the GPU.", "Unless the disconnect reaches the scheduler, the engine makes the remaining <b>500 tokens for nobody</b>, and holds its KV cache the whole time."],
        callout: { kind: "warn", text: "And it is invisible: the request never completed, so no latency dashboard records it. Compare tokens generated with tokens delivered." },
        changes: ["- You, after 2 seconds", "~ Tokens read: 600 → 100", "+ 500 tokens for nobody"],
        metrics: { first: "180 ms", made: "600", read: { v: "100", tone: "red" } },
        focus: ["you", "seen", "made", "read"],
        scene: (p) => { delete p.ents.agent; delete p.links.ah; p.ents.you = you([{ text: "gone after 2 seconds", tone: "red" }], "dead"); p.ents.seen = seen(HUNG); p.ents.read = tok("read", 100, "red"); p.ents.made = tok("made", 600, "red");
          p.flows = [{ route: ["ae", "ha", "yh"], reverse: true, kind: "res", label: "token", fail: 0.55, rate: 0.6, speed: 40 }, { route: ["yh", "ha", "ae"], kind: "ping", label: "disconnect", fail: 0.3, rate: 0.3, speed: 30 }]; return p; },
      },
      {
        short: "Propagate", chapter: "solution", title: "Carry the disconnect all the way to the engine",
        body: ["The fix is plumbing, not cleverness. The disconnect must travel from the <b>HTTP layer</b>, through the <b>API server</b>, into the engine, and <b>abort</b> the sequence.", "Then the 500 tokens for nobody are never made, and the KV cache is let go. Every hop that swallows the disconnect turns a cancelled request into a fully generated one."],
        changes: ["+ The disconnect reaches the engine", "~ Tokens produced: 600 → about 100", "~ KV cache: let go"],
        metrics: { first: "180 ms", made: { v: "about 100", tone: "green" }, read: "100" },
        focus: ["http", "api", "eng", "kv"],
        scene: (p) => { p.ents.seen = seen(HUNG.slice(0, 2)); p.ents.made = tok("made", 100, "green"); p.ents.kv = kv(0, [{ text: "freed for others", tone: "green" }]);
          p.flows = [{ route: ["yh", "ha", "ae"], kind: "ping", label: "disconnect", rate: 0.4, speed: 30 }]; return p; },
      },
      {
        short: "Invalid", chapter: "technique", title: "Input that was never valid: turn it away at the door",
        body: ["A request that was never valid should get a <b>400 error</b> within a few milliseconds. Nothing is generated, and no KV cache is ever allocated.", "<b>Validate at the boundary</b>, before allocating anything: a prompt over the context limit, a malformed schema, an unknown model."],
        callout: { kind: "tip", text: "Keep rejections out of your latency percentiles. They are fast, so they make the service look better than it is. Count them separately." },
        changes: ["~ Your request: never valid", "~ Tokens produced: 0", "~ KV cache: never allocated"],
        metrics: { first: "a 400, in milliseconds", made: "0", read: "0" },
        focus: ["you", "http", "kv"],
        scene: (p) => { p.ents.you = you([{ text: "a 400 in milliseconds", tone: "red" }]); p.ents.seen = seen([{ w: 1.6, tint: "red", state: "bad", text: "400" }]); p.ents.made = tok("made", 0, "muted"); p.ents.read = tok("read", 0, "muted");
          p.ents.kv = kv(0, [{ text: "never allocated", tone: "muted" }]); p.flows = [{ route: ["yh"], kind: "bad", label: "invalid", bounce: true, back: "bad", backLabel: "400", rate: 0.4, speed: 30 }]; return p; },
      },
      {
        short: "Four paths", chapter: "insight", title: "Streaming or not is not a formatting choice",
        body: ["The four paths share one <b>endpoint</b> and behave completely differently. Streaming decides which <b>latency</b> metric matters, and whether partial results are visible.", "It also decides whether cancellation is even detectable, and what a failure halfway looks like to the caller."],
        table: { head: ["Path", "Client sees", "Recorded"], rows: [["Streaming", "first token at 180 ms", "first token, per token"], ["Non-streaming", "nothing for 11 s", "end to end only"], ["Hangs up at 2 s", "about 100 tokens", "nothing at all"], ["Never valid", "a 400, in ms", "counted apart"]] },
        changes: ["+ All four callers on one endpoint"],
        metrics: { first: "180 ms, 11 s, or a 400", made: "600, 600, 600 or 0", read: "600, 600, 100 or 0" },
        focus: ["you", "agent", "gone", "bad"],
        scene: (p) => { delete p.ents.seen; delete p.ents.made; delete p.ents.read; p.ents.you = you(); p.ents.agent = Object.assign({}, agent, { tags: undefined }); p.ents.gone = gone; p.ents.bad = bad; p.ents.kv = kv(8);
          p.links = Object.assign(chain(), { ah: L("agent", "http"), gh: L("gone", "http", { style: "dashed" }), bh: L("bad", "http", { style: "red" }) });
          p.flows = [streaming(0.4), { route: ["ah", "ha", "ae"], kind: "req", rate: 0.2, speed: 40 }, { route: ["bh"], kind: "bad", bounce: true, back: "bad", backLabel: "400", rate: 0.3, speed: 30 }]; return p; },
      },
      {
        short: "Benchmark", chapter: "problem", title: "A benchmark that flatters: 96 ms",
        body: ["Now measure it. The naive way: <b>no warm-up</b>, a <b>closed loop</b>, one prompt length. It reports 96 ms to first token and 4,200 tokens a second.", "Its flaws all push the same way, so every number is better than the truth, by an unknown amount."],
        table: { head: ["Choice", "What it hides"], rows: [["No warm-up", "the first requests meet an idle machine, with no queue"], ["Closed loop", "load falls whenever the system slows"], ["One prompt length", "uniform batches and no padding"]] },
        changes: ["- The four callers", "+ Test clients that wait for each reply", "+ The reported figure: 96 ms"],
        metrics: { first: { v: "96 ms reported", tone: "red" }, made: "–", read: "–" },
        focus: ["load", "b0", "eng"],
        scene: (p) => { p.ents = { load, http, api, eng, b0: bench(0, 96, "red") }; p.links = { lh: L("load", "http"), ha: L("http", "api"), ae: L("api", "eng") };
          p.flows = [{ route: ["lh", "ha", "ae"], kind: "req", label: "wait", bounce: true, back: "res", rate: 0.3, speed: 40 }]; return p; },
      },
      {
        short: "Honest", chapter: "solution", title: "Remove each favourable assumption",
        body: ["Add warm-up: <b>118 ms</b>. Send load at a fixed rate, an <b>open loop</b>: 210 ms, because the queueing is now real. Use your own traffic mix: <b>340 ms</b>.", "The numbers got worse because they got truer. Throughput ends roughly <b>30% off</b> the headline: the gap between a benchmark and a service."],
        table: { head: ["Method", "First token", "Throughput"], rows: [["No warm-up, closed loop", "96 ms", "4,200 tok/s"], ["With warm-up", "118 ms", "3,700 tok/s"], ["Open loop", "210 ms", "3,400 tok/s"], ["Your own traffic", "340 ms", "2,900 tok/s"]] },
        callout: { kind: "next", text: "Write down beside any number: prompt and output lengths, the share with a shared prefix, the arrival pattern, the warm-up policy, and open or closed load." },
        changes: ["+ Warm-up: 118 ms", "+ Open loop: 210 ms", "+ Your own traffic: 340 ms, the honest one"],
        metrics: { first: { v: "340 ms, honest", tone: "green" }, made: "–", read: "–" },
        focus: ["b0", "b1", "b2", "b3"],
        scene: (p) => { p.ents.b0 = bench(0, 96, "muted"); p.ents.b1 = bench(1, 118, "muted"); p.ents.b2 = bench(2, 210, "muted"); p.ents.b3 = bench(3, 340, "green");
          p.flows = [{ route: ["lh", "ha", "ae"], kind: "req", label: "fixed rate", rate: 0.8, speed: 40 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["The <b>happy path</b> streams: first token at 180 ms, then one every 18 ms; 600 produced, 600 read.", "<b>Non-streaming</b> does the same work and shows nothing for 11 seconds: right for an agent, wrong for a person.", "A <b>hang-up</b> at 2 seconds wastes 500 of 600 tokens unless the disconnect reaches the engine.", "<b>Invalid input</b> gets a 400 in milliseconds, before anything is allocated. Keep it out of your percentiles.", "<b>Benchmark</b> with warm-up, an open loop and your own traffic: 340 ms, not 96."],
        metrics: { first: "180 ms streaming", made: "600, or about 100 if cancelled", read: "600" },
        frame: "all",
        scene: (p) => { p.ents = { you: you(), agent: Object.assign({}, agent, { tags: undefined }), gone, bad, http, api, eng, kv: kv(8) };
          p.links = Object.assign(chain(), { ah: L("agent", "http"), gh: L("gone", "http", { style: "dashed" }), bh: L("bad", "http", { style: "red" }) });
          p.flows = [streaming(0.4), { route: ["gh", "ha", "ae"], kind: "ping", label: "disconnect", rate: 0.25, speed: 30 }, { route: ["bh"], kind: "bad", bounce: true, back: "bad", backLabel: "400", rate: 0.3, speed: 30 }]; return p; },
      },
    ],
  };
})();
