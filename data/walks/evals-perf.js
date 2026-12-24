/* Walkthrough on the Latency & cost tab: quality is bought with time and money. The wait is measured at
   p99, one request is priced and then a month of them, the step count turns out to rule the bill, the
   cheap levers and the large-context cliff, the four shapes a bill takes, and reserving capacity. */
(window.WALKS = window.WALKS || {})["evals-perf"] = (function () {
  /* place things by where they sit on screen: a = across (left to right), d = down (back to front) */
  const at = (a, d, e) => Object.assign({ x: (a + d) / 2, y: (d - a) / 2 }, e);
  const runtime = (tags) => at(-26, -12, { type: "rack", n: 3, lit: 3, label: "Agent runtime", tint: "teal", tags });
  const model = (glyph, label, tags) => at(-8, -22, { type: "chip", glyph, label, tint: "violet", s: 1.1, tags });
  /* the comparison board: up to three bars, reused for each comparison */
  const bar = (a, label, v, max, tint, tag, tone) => at(a, 22, { type: "bar", v, max, h: 50, ghost: true, w: 1.6, tint, label, tags: [{ text: tag, tone }] });
  const calls = (n, label, segs) => at(-12, 2, { type: "timeline", unit: n > 4 ? 0.75 : 1.2, label, segs: segs || Array.from({ length: n }, () => ({ w: n > 4 ? 1 : 2, tint: "blue" })) });
  const CACHED = [].concat(...Array.from({ length: 4 }, () => [{ w: 0.8, tint: "blue" }, { w: 1.2, tint: "teal" }]));
  const month = (v, tag, tone) => at(8, -2, { type: "bar", v, max: 100800, h: 56, ghost: true, w: 1.8, tint: tone === "red" ? "rose" : tone === "green" ? "green" : "orange", label: "Cost a month", tags: [{ text: tag, tone }] });
  const reserved = (fill, tags) => at(10, -22, { type: "cells", n: 8, cols: 4, fill, tint: "violet", label: "Reserved capacity", tags });
  const seats = at(24, -12, { type: "crowd", n: 4, label: "Licensed users", tags: [{ text: "per seat, per month", tone: "blue" }] });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const work = { route: ["rm"], kind: "req", label: "call", back: "res", bounce: true, rate: 0.5 };
  return {
    title: "Where the time and the money go",
    summary: "Quality is bought with time and money. Measure the wait at p99, price one agent request and then a month of them, and watch the number of steps outweigh every token price. Then the cheap levers, the large-context cliff, the four shapes a bill takes, and reserving capacity.",
    plain: "almost every change that makes an agent better makes it slower or dearer. This walk prices an agent honestly: the slowest requests, not the average, and a month of requests, not one call. The surprise is that an agent decides its own number of steps, and steps multiply everything else.",
    reallife: "A builder paid by the hour who also decides how many visits the job needs. The hourly rate matters less than the number of visits, and the slowest job of the month is the one the customer remembers.",
    startby: "Press Next and watch the strip of model calls grow, and the tall Cost a month bar follow it. Arrow keys work too.",
    terms: [
      ["latency", "how long the user waits for an answer"],
      ["p50", "the middle request: half are faster, half slower"],
      ["p99", "the slowest in a hundred: one request in a hundred is worse than this"],
      ["verification pass", "a second model call that checks the first answer"],
      ["token", "roughly a word: the unit models are priced in"],
      ["input tokens", "what you send: instructions, context and the question"],
      ["output tokens", "what comes back"],
      ["model call", "one request to an AI model, which you pay for"],
      ["step", "one model call inside an agent's work on a single request"],
      ["Flash-class", "a fast, cheap kind of model"],
      ["Pro-class", "a more capable kind of model, priced for it"],
      ["agent fan-out", "one user request turning into an unpredictable chain of model calls and tool runs"],
      ["step cap", "a hard limit on how many steps one request may take"],
      ["cache", "re-using text you have already sent, at a discount"],
      ["batch or flex tier", "cheaper processing with no promise of when it finishes"],
      ["Top-K", "how many snippets are fetched per question"],
      ["recall", "finding everything relevant"],
      ["large-context threshold", "the prompt size, about 200k tokens on the Pro-class model, above which every token in the call costs more"],
      ["inference", "running the model to get an answer"],
      ["vCPU", "virtual processor: a share of a computer's processing power, rented by the hour"],
      ["GiB", "gibibyte: a unit of memory, about a billion bytes"],
      ["Agent Runtime", "the managed service your agent process runs on, billed like any running service"],
      ["Provisioned Throughput", "model capacity reserved in advance, bought in capacity units"],
      ["capacity unit", "one block of reserved model capacity"],
      ["seat", "one licensed user"],
      ["reserved capacity", "paid for in advance, whether or not you use it"],
      ["pay-as-you-go", "billed only for what you actually use, at a higher rate"],
      ["utilisation", "how much of what you paid for got used"],
    ],
    metrics: [{ k: "req", label: "Per request" }, { k: "day", label: "Per day" }, { k: "mon", label: "Per month" }],
    legend: [{ kind: "req", label: "a model call" }, { kind: "res", label: "its answer" }],
    goals: [
      { text: "Why quality, cost and latency are one budget", step: 1 },
      { text: "Why the wait is measured at p99", step: 2 },
      { text: "Why the step count rules an agent's bill", step: 4 },
      { text: "Where the large-context cliff sits", step: 6 },
      { text: "How reserving capacity saves money, and how it wastes it", step: 8 },
    ],
    steps: [
      {
        short: "Pick two", chapter: "concept", title: "Better, faster, cheaper: pick two",
        body: ["Almost every change that makes an agent better makes it <b>slower or more expensive</b>: a bigger model, a verification pass, more retrieved documents, more reasoning steps.", "That is not a problem to solve. It is a <b>budget</b> to spend deliberately, and the failure is spending it by accident."],
        focus: ["model", "b1", "b2", "b3"],
        scene: {
          ents: { runtime: runtime(), model: model("big", "A bigger model"), b1: bar(-24, "Quality", 80, 100, "green", "better", "green"), b2: bar(-12, "Latency", 80, 100, "blue", "slower", "amber"), b3: bar(0, "Cost", 80, 100, "orange", "dearer", "amber") },
          links: { rm: L("runtime", "model") },
          flows: [work],
        },
      },
      {
        short: "p99", chapter: "problem", title: "Measure the wait at p99, not on average",
        body: ["An average hides the slowest one per cent of requests, and those are the users who reload, give up or write in.", "A <b>p50 of 3 seconds</b> with a <b>p99 of 14</b> is not a fast system with a rounding error. It is unusable for a real slice of its traffic."],
        changes: ["+ p50: the middle request, 3 s", "+ p99: the slowest in a hundred, 14 s"],
        focus: ["b1", "b2"],
        scene: (p) => { delete p.ents.b3; p.ents.b1 = bar(-24, "p50", 3, 15, "blue", "3 s", "green"); p.ents.b2 = bar(-12, "p99", 14, 15, "rose", "14 s", "red"); return p; },
      },
      {
        short: "One request", chapter: "how", title: "Price one request, then a month of them",
        body: ["A Flash-class model, 18k input tokens a call, nothing cached, <b>4 model calls</b> a request, 20,000 requests a day.", "That is $0.0336 a request, $672 a day, and <b>$20,160 a month</b>."],
        table: { head: ["Per million tokens", "Flash-class", "Pro-class"], rows: [["input", "$0.30", "$1.25"], ["output", "$2.50", "$10.00"], ["past about 200k input", "n/a", "$2.50 and $15.00"]] },
        metrics: { req: "$0.0336", day: "$672", mon: "$20,160" },
        changes: ["+ One request: 4 model calls", "+ Cost a month: $20,160"],
        focus: ["calls", "month", "model"],
        scene: (p) => { p.ents.model = model("Flash", "Flash-class model"); p.ents.calls = calls(4, "One request: 4 model calls"); p.ents.month = month(20160, "$20,160"); return p; },
      },
      {
        short: "20 steps", chapter: "problem", title: "Twenty calls for one question",
        body: ["Raise the steps from 4 to 20 and the month goes from $20,160 to <b>$100,800</b>. The token prices barely matter next to the step count.", "This is <b>agent fan-out</b>: cost stops following traffic and starts following <b>difficulty</b>, which nobody forecast. A step cap gives it an upper bound."],
        metrics: { req: "$0.1680", day: "$3,360", mon: { v: "$100,800", tone: "red" } },
        changes: ["~ Model calls a request: 4 → 20", "~ Cost a month: $20,160 → $100,800"],
        focus: ["calls", "month"],
        scene: (p) => { p.ents.calls = calls(20, "One request: 20 model calls"); p.ents.month = month(100800, "$100,800", "red"); p.flows = [Object.assign({}, work, { rate: 1.4 })]; return p; },
      },
      {
        short: "Levers", chapter: "solution", title: "Pull the cheap levers first",
        body: ["Back to 4 steps, and serve 60% of the input from <b>cache</b>: the month falls from $20,160 to <b>$14,328</b>, with no quality trade at all.", "The other levers each cost you something. Know what before you pull."],
        table: { head: ["Lever", "What it costs you"], rows: [["cap the agent's steps", "nothing, until a long task hits the cap"], ["explicit caching", "a write cost up front; pays back only on reused context"], ["right-size the model per step", "a routing decision you must evaluate too"], ["batch or flex tiers", "no latency promise: never for interactive use"], ["fetch fewer snippets (Top-K)", "recall: you may miss the one document that mattered"]] },
        metrics: { req: "$0.0239", day: "$478", mon: { v: "$14,328", tone: "green" } },
        changes: ["~ Model calls: 20 → 4", "~ Input served from cache: 0% → 60% (teal)", "~ Cost a month: $14,328"],
        focus: ["calls", "month"],
        scene: (p) => { p.ents.calls = calls(4, "4 calls, 60% of input cached", CACHED); p.ents.month = month(14328, "$14,328", "green"); p.flows = [work]; return p; },
      },
      {
        short: "The cliff", chapter: "problem", title: "One token over, and the whole request re-prices",
        body: ["On a Pro-class model, past roughly <b>200k input tokens</b>, every token in the request is billed at the higher rate, input and output both.", "At 4 calls, 200k tokens a call costs <b>$1.0480</b> a request. 201k costs <b>$2.0820</b>. A cliff, not a slope."],
        metrics: { req: { v: "$2.0820", tone: "red" } },
        changes: ["~ Model: Pro-class", "+ 200k tokens against 201k tokens, per request"],
        focus: ["b1", "b2", "model"],
        scene: (p) => { p.ents.model = model("Pro", "Pro-class model"); p.ents.b1 = bar(-24, "200k tokens", 1.048, 2.2, "green", "$1.0480", "green"); p.ents.b2 = bar(-12, "201k tokens", 2.082, 2.2, "rose", "$2.0820", "red"); return p; },
      },
      {
        short: "Four bills", chapter: "concept", title: "One agent, four ways to be billed",
        body: ["An agentic system usually spans all four billing shapes at once. Pricing it as <b>tokens times price</b> misses the runtime, which bills by the hour whether anyone is talking to it.", "It also misses <b>reserved capacity</b>, which bills whether it is used or not."],
        table: { head: ["Metering", "You pay for", "Typical of"], rows: [["Token-based", "text in and out, per million tokens", "model inference"], ["Resource-based", "vCPU-hours and GiB-hours", "Agent Runtime"], ["Provisioned", "reserved throughput, used or not", "Provisioned Throughput"], ["Seat-based", "a fixed fee per user per month", "packaged end-user products"]] },
        changes: ["+ A tag on each thing that bills", "+ Reserved capacity, and licensed users"],
        focus: ["model", "runtime", "reserved", "seats"],
        scene: (p) => { p.ents.model = model("Pro", "Pro-class model", [{ text: "per token", tone: "blue" }]); p.ents.runtime = runtime([{ text: "per hour", tone: "blue" }]);
          p.ents.reserved = reserved(8, [{ text: "used or not", tone: "blue" }]); p.ents.seats = seats; return p; },
      },
      {
        short: "Reserve", chapter: "tradeoff", title: "Reserve for the steady part, pay as you go for peaks",
        body: ["Reserved capacity costs less per unit, and you pay for it used or not. <b>Pay-as-you-go</b> costs more per unit, and bills only what you use.", "Over one spiky day, reserving <b>half of the peak</b> costs 1,117 units, less than either extreme. Reserving for the whole peak leaves it only <b>59% used</b>."],
        table: { head: ["Reserved", "Day's cost", "Reservation used"], rows: [["none", "1,397 units", "n/a"], ["half of peak", "1,117 units", "84%"], ["all of peak", "1,426 units", "59%"]] },
        changes: ["~ The board: one day's cost at three reservation levels"],
        focus: ["b1", "b2", "b3", "reserved"],
        scene: (p) => { p.ents.b1 = bar(-24, "None reserved", 1397, 1500, "orange", "1,397", "amber"); p.ents.b2 = bar(-12, "Half of peak", 1117, 1500, "green", "1,117", "green"); p.ents.b3 = bar(0, "All of peak", 1426, 1500, "rose", "1,426", "red");
          p.ents.reserved = reserved([].concat(Array(4).fill("violet"), Array(4).fill(null)), [{ text: "half of peak", tone: "green" }]); return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Quality is bought with <b>time and money</b>: a budget to spend on purpose.", "Measure the wait at <b>p99</b>: a p50 of 3 s can hide a p99 of 14 s.", "<b>Steps</b> rule an agent's bill: 4 calls cost $20,160 a month, 20 calls $100,800. Cap them.", "Cache first ($14,328 a month), and stay under the <b>200k cliff</b> on a Pro-class model.", "Bills come in <b>four shapes</b>; reserve for the steady part and pay as you go for peaks."],
        frame: "all",
        scene: (p) => p,
      },
    ],
  };
})();
