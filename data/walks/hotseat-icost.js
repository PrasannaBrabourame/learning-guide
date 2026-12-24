/* Walkthrough on The cost question tab: a chatbot billed $2,016 a month must come down to the 500 to 1,000 the
   customer will pay. Every bill is the tab's own meter: 3,200 requests a day, 4,000 tokens in and 600 out;
   wording 20% shorter $1,786; cache hit rate 60% $1,394; plus half routed to the small model $727; plus context
   trimmed 25% and output capped at half $433. One cell of the trays is 100 tokens. */
(window.WALKS = window.WALKS || {})["hotseat-icost"] = (function () {
  const users = { type: "crowd", x: -17, y: 0, n: 3, label: "Users", tags: [{ text: "3,200 requests a day", tone: "muted" }] };
  /* tokens in: 40 cells of 100; the first ones are the opening that repeats on every call */
  const tray = (fill, tags) => ({ type: "cells", x: -7, y: 0, n: 40, cols: 8, s: 1.05, tint: "blue", label: "Tokens in, each request", fill, tags });
  const split = (rep, own, t) => Array.from({ length: 40 }, (_, i) => (i < rep ? t : i < rep + own ? "blue" : null));
  const outTray = (n) => ({ type: "cells", x: 13, y: 0, n: 6, cols: 6, s: 1.05, tint: "rose", fill: n, label: "Tokens out", tags: [{ text: n * 100 + ", priced higher", tone: "red" }] });
  const big = { type: "model", x: 4, y: 0, s: 1.3, glyph: "AI", tint: "violet", label: "Large model", tags: [{ text: "full price", tone: "muted" }] };
  const small = { type: "model", x: 6, y: 11, s: 0.95, glyph: "AI", tint: "teal", label: "Small model", tags: [{ text: "a fraction of the price", tone: "green" }] };
  const bill = (v, tone) => ({ type: "bar", x: -2, y: -10, v, max: 2100, w: 1.6, s: 1.3, tint: tone === "green" ? "green" : tone === "amber" ? "amber" : "rose", label: "The bill, a month",
    tags: [{ text: "$" + v.toLocaleString("en-GB"), tone: tone || "red" }] });
  /* the band: solid up to the 500 floor, the ghost up to the 1,000 ceiling, on the same scale as the bill */
  const band = { type: "bar", x: 4, y: -10, v: 500, max: 1000, h: 56 * 1000 / 2100, ghost: true, w: 1.6, s: 1.3, tint: "green", label: "What the customer pays", tags: [{ text: "500 to 1,000", tone: "green" }] };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const links = { a: L("users", "tray"), b: L("tray", "big"), c: L("big", "out") };
  const one = [{ route: ["a", "b"], kind: "req", label: "request", rate: 0.4, speed: 45 }, { route: ["c"], kind: "res", label: "answer", rate: 0.4, speed: 45 }];
  const routed = [{ route: ["a"], kind: "req", label: "request", rate: 0.5, speed: 45 }, { route: ["b"], kind: "req", label: "hard", rate: 0.3, speed: 45 }, { route: ["e"], kind: "req", label: "easy", rate: 0.3, speed: 45 },
    { route: ["c"], kind: "res", rate: 0.3, speed: 45 }, { route: ["f"], kind: "res", rate: 0.3, speed: 45 }];
  const fresh = () => ({ ents: { users, tray: tray(40, [{ text: "4,000", tone: "blue" }]), big, out: outTray(6), bill: bill(2016), band }, links: Object.assign({}, links), flows: one });
  return {
    title: "Cut the bill with arithmetic, not wording",
    summary: "A chatbot costs $2,016 a month and the customer will pay 500 to 1,000. Watch shorter wording barely move it. Then do the arithmetic, measure the tokens, cache the part that repeats and send easy requests to a small model. See why cutting too far is a warning too.",
    plain: "a model's bill is requests times tokens times price, so there are exactly three dials. This walk starts from a chatbot billed $2,016 a month, against the 500 to 1,000 the customer will pay. It tries the usual answer first, shorter wording, and watches it barely move. Then it does the arithmetic and measures where the tokens go. It pulls the levers in order: cache what repeats, send easy requests to a cheaper model, trim, cap, and only then tune the wording.",
    reallife: "A taxi firm whose fuel bill is too high. Asking drivers to brake gently helps a little. Counting the miles first shows half of them are empty trips back to the depot, and a small car for short fares beats a lecture about braking.",
    startby: "Press Next to try the usual answer first. Watch the red bill bar against the green band the customer will pay, and the trays of tokens. Arrow keys work too.",
    terms: [
      ["chatbot", "a program that answers typed questions, here by calling a model"],
      ["token", "a small piece of text, about four letters; models are billed by the token, in and out"],
      ["tokens in", "what each request sends: the instructions, the context and the question"],
      ["tokens out", "what comes back: the answer; usually priced several times higher than tokens in"],
      ["request", "one call to the model: one question in, one answer out"],
      ["prompt", "everything sent to the model in one request: instructions, context and the question"],
      ["system prompt", "the fixed instructions sent ahead of every user message, saying what the bot is for and how to behave"],
      ["shared context", "background text sent on every call, such as product facts every answer may need"],
      ["cache", "keep the opening of the prompt that repeats on every call, so that part is billed at about a tenth of the price"],
      ["cache hit", "a request whose repeating opening is found in the cache, so that part is billed at the cheaper rate"],
      ["hit rate", "the share of tokens in that find a cached copy and are billed at the cheaper rate"],
      ["large model", "the expensive, capable model; full price for every token"],
      ["small model", "a cheaper, faster model, good enough for easy requests"],
      ["context", "background text sent with each question, such as passages fetched from documents"],
      ["chat history", "the earlier messages of the conversation, sent again with each request"],
      ["trim", "send less context and a shorter chat history"],
      ["cap", "a limit on how long an answer may be"],
      ["eval set", "a fixed set of test questions with known good answers, scored the same way every time"],
      ["budget alert", "a rule that warns someone when the spend crosses a line"],
      ["band", "the range the customer will pay: 500 to 1,000 a month"],
    ],
    metrics: [{ k: "bill", label: "Bill a month" }, { k: "tin", label: "Tokens in, each request" }, { k: "band", label: "Inside 500 to 1,000?" }],
    legend: [{ kind: "req", label: "a request, with its tokens in" }, { kind: "res", label: "an answer, with its tokens out" }],
    goals: [
      { text: "Why shorter wording is the weak answer", step: 2 },
      { text: "The three dials: requests, tokens, price", step: 3 },
      { text: "Cache and a small model: the two big dials", step: 6 },
      { text: "Why a bill below the band is a warning too", step: 7 },
      { text: "How you prove the saving", step: 8 },
    ],
    steps: [
      {
        short: "The bill", chapter: "problem", title: "$2,016 a month, and the customer will pay 500 to 1,000",
        body: ["A chatbot answers 3,200 requests a day. Its <b>bill is $2,016 a month</b>. The customer will pay <b>500 to 1,000</b>.", "The red bar is the bill. The green bar is what the customer will pay: solid up to 500, outlined up to 1,000. The bill has to come down by half to three quarters."],
        callout: { kind: "warn", text: "The answer almost everyone gives: optimise the prompts. Try it first." },
        metrics: { bill: { v: "$2,016", tone: "red" }, tin: "4,000", band: { v: "no, too high", tone: "red" } },
        focus: ["bill", "band"],
        scene: fresh(),
      },
      {
        short: "Wording", chapter: "problem", title: "Shorter wording barely moves it",
        body: ["Make the prompt's <b>wording 20% shorter</b>. Eight cells of tokens go, and the bill falls only to <b>$1,786</b>.", "Wording is a real lever, but the <b>smallest</b>: it rarely moves a bill by more than ten or twenty percent. This one needs half to three quarters."],
        changes: ["~ Tokens in: 4,000 → 3,200", "~ Bill: $2,016 → $1,786"],
        metrics: { bill: { v: "$1,786", tone: "red" }, tin: "3,200", band: { v: "no, too high", tone: "red" } },
        focus: ["tray", "bill", "band"],
        scene: (p) => { p.ents.tray = tray(32, [{ text: "3,200", tone: "blue" }]); p.ents.bill = bill(1786); return p; },
      },
      {
        short: "Arithmetic", chapter: "concept", title: "Start with arithmetic: three dials",
        body: ["Put the wording back and do the sum. The bill is <b>requests × tokens × price</b>, so there are exactly <b>three dials</b>.", "Every lever turns one of them: fewer tokens, a lower price per token, or the same tokens billed at a cheaper rate. Name the levers in order of what they save."],
        table: { head: ["Dial", "Here"], rows: [["Requests", "3,200 a day"], ["Tokens, each request", "4,000 in, 600 out"], ["Price", "per million tokens; out costs several times in"], ["Bill", "$2,016 a month"]] },
        metrics: { bill: { v: "$2,016", tone: "red" }, tin: "4,000", band: { v: "no, too high", tone: "red" } },
        focus: ["users", "tray", "big", "out"],
        scene: (p) => { p.ents.tray = tray(40, [{ text: "4,000", tone: "blue" }]); p.ents.bill = bill(2016); return p; },
      },
      {
        short: "Measure", chapter: "how", title: "Measure the tokens before cutting anything",
        body: ["Count the tokens in one request. Most of the 4,000 are the <b>same opening on every call</b>: the system prompt and the shared context. Here 60% of them repeat.", "Only the rest is this request's own: its question, its history. You are paying <b>full price</b> for the same opening, 3,200 times a day."],
        changes: ["+ Tokens counted per request", "~ 60% of tokens in: the same opening on every call"],
        metrics: { bill: { v: "$2,016", tone: "red" }, tin: "4,000", band: { v: "no, too high", tone: "red" } },
        focus: ["tray", "big"],
        scene: (p) => { p.ents.tray = tray(split(24, 16, "violet"), [{ text: "same opening, every call", tone: "violet" }]); return p; },
      },
      {
        short: "Cache", chapter: "technique", title: "Cache what repeats",
        body: ["<b>Cache</b> the opening. From the second call on, the repeated 60% is found in the cache and billed at about <b>a tenth of the price</b>.", "Nothing about the answers changes. The bill falls from $2,016 to <b>$1,394</b>."],
        changes: ["~ Cache hit rate: 0 → 60%", "~ Bill: $2,016 → $1,394"],
        metrics: { bill: { v: "$1,394", tone: "red" }, tin: "4,000, 60% cached", band: { v: "no, too high", tone: "red" } },
        focus: ["tray", "big", "bill", "band"],
        scene: (p) => { p.ents.tray = tray(split(24, 16, "green"), [{ text: "60% cached: a tenth of the price", tone: "green" }]); p.ents.bill = bill(1394); return p; },
      },
      {
        short: "Route", chapter: "technique", title: "Send easy requests to a small model",
        body: ["Most requests are easy. Send <b>half</b> of them to a <b>small model</b> that answers for a fraction of the price, and keep the large one for the hard half.", "The bill falls from $1,394 to <b>$727</b>: inside the band. Caching and routing are the two big dials."],
        changes: ["+ Small model takes the easy half", "~ Bill: $1,394 → $727"],
        metrics: { bill: { v: "$727", tone: "green" }, tin: "4,000, 60% cached", band: { v: "yes", tone: "green" } },
        focus: ["tray", "big", "small", "bill", "band"],
        scene: (p) => { p.ents.small = small; p.ents.bill = bill(727, "green"); p.links.e = L("tray", "small"); p.links.f = L("small", "out"); p.flows = routed; return p; },
      },
      {
        short: "Too far", chapter: "tradeoff", title: "Below the band is a warning too",
        body: ["Keep pulling: <b>trim</b> the context and chat history by a quarter, and <b>cap</b> answers at half their length. The bill falls to <b>$433</b>.", "That is below the band, and it is its own warning. Hard trimming and routing can cut <b>answers</b> as well as costs. Check quality on the <b>eval set</b>: the customer asked for 500 to 1,000, not the cheapest possible bot."],
        table: { head: ["Lever", "Bill after"], rows: [["Cache and routing, from before", "$727"], ["Then trim context and chat history by 25%", "$658"], ["Then cap answers at half", "$433"]] },
        changes: ["~ Tokens in: 4,000 → 3,000", "~ Tokens out: 600 → 300", "~ Bill: $727 → $433, below the band"],
        metrics: { bill: { v: "$433", tone: "amber" }, tin: "3,000, 60% cached", band: { v: "no, too low", tone: "amber" } },
        focus: ["tray", "out", "bill", "band"],
        scene: (p) => { p.ents.tray = tray(split(18, 12, "green"), [{ text: "trimmed to 3,000", tone: "amber" }]); p.ents.out = Object.assign(outTray(3), { tags: [{ text: "capped at 300", tone: "amber" }] }); p.ents.bill = bill(433, "amber"); return p; },
      },
      {
        short: "Prove it", chapter: "solution", title: "Settle inside the band, and prove it",
        body: ["Settle where the answers still hold: here, cache and routing alone give <b>$727</b>. Say the levers in the order they saved, with a number for each.", "Then prove it: <b>tokens per request and the bill, before and after</b>, and a <b>budget alert</b> so it does not creep back."],
        table: { head: ["Lever, in order", "Bill after"], rows: [["Start", "$2,016"], ["Cache the repeated opening, 60%", "$1,394"], ["Route the easy half to a small model", "$727"], ["Trim 25% and cap at half", "$433, too far"]] },
        pair: [{ title: "The weak answer", text: "Optimise the prompts. No arithmetic, no order, no way to know when you are done." }, { title: "The strong answer", text: "Requests × tokens × price. Cache, route, trim, cap, then wording. Tokens per request before and after.", tone: "green" }],
        metrics: { bill: { v: "$727", tone: "green" }, tin: "4,000, 60% cached", band: { v: "yes", tone: "green" } },
        focus: ["bill", "band", "alert", "big", "small"],
        scene: (p) => { p.ents.tray = tray(split(24, 16, "green"), [{ text: "60% cached: a tenth of the price", tone: "green" }]); p.ents.out = outTray(6); p.ents.bill = bill(727, "green");
          p.ents.alert = { type: "phone", x: -9, y: -10, s: 0.9, screen: "green", label: "Budget alert" }; p.links.al = L("bill", "alert", { style: "dashed" });
          p.flows = routed.concat([{ route: ["al"], kind: "write", rate: 0.25, speed: 30 }]); return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Shorter <b>wording</b> is real but the smallest lever: $2,016 only fell to $1,786.", "The bill is <b>requests × tokens × price</b>: three dials. Measure tokens per request first.", "<b>Cache</b> the opening that repeats, then send <b>easy requests</b> to a small model: $2,016 to $727.", "<b>Trim</b> and <b>cap</b> next, and only then the wording. Below the band is a warning: check the eval set.", "Prove it with <b>tokens per request before and after</b>, and a budget alert."],
        metrics: { bill: { v: "$727", tone: "green" }, tin: "4,000, 60% cached", band: { v: "yes", tone: "green" } },
        frame: "all",
      },
    ],
  };
})();
