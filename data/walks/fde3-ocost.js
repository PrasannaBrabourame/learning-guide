/* Walkthrough on "The bill" tab: a code assistant costs $0.0285 a query on a Pro coordinator and must come in at
   $0.0135 or less without the judge's score dropping under 0.90. Read the ledger, tier the coordinator, rerank the
   retrieval, cache the static prefix, skip the levers that only look clever, and see when a cache pays at all.
   Every figure is the tab's own ledger and caching calculator. */
(window.WALKS = window.WALKS || {})["fde3-ocost"] = (function () {
  /* u runs left to right on screen, v runs top to bottom (a v unit looks half as long) */
  const at = (u, v) => ({ x: (u + v) / 2, y: (v - u) / 2 });
  const coord = (tier, extra) => Object.assign({ type: "chip", glyph: tier, label: "Coordinator", tint: tier === "PRO" ? "violet" : "teal", s: 1.4 }, at(0, 0), extra);
  const subs = Object.assign({ type: "chip", glyph: "SUB", label: "Two sub-agents", tint: "blue", s: 1.0 }, at(-12, 10));
  const prefix = (extra) => Object.assign({ type: "doc", lines: 5, label: "Static prefix", tint: "amber", s: 1.2 }, at(-14, -10), extra);
  /* the chunks each sub-agent puts in its prompt: twenty places on the tray */
  const chunks = (fill, label) => Object.assign({ type: "cells", n: 20, cols: 10, s: 0.85, fill, label }, at(-12, 24));
  const judge = (score, tone, extra) => Object.assign({ type: "chip", glyph: "JUDGE", label: "The judge, floor 0.90", tint: "sand", s: 1.0, tags: [{ text: score, tone }] }, at(10, 14), extra);
  /* the bill as a height, on the same scale as the budget beside it */
  const TOP = 0.0285;
  const cost = (v) => Object.assign({ type: "bar", v, max: TOP, ghost: true, w: 1.5, tint: v <= 0.0135 ? "green" : "rose", label: "Cost per query", tags: [{ text: "$" + v.toFixed(4), tone: v <= 0.0135 ? "green" : "red" }] }, at(14, -4));
  const budget = Object.assign({ type: "bar", v: 0.0135, max: TOP, w: 1.5, tint: "slate", label: "Budget", tags: [{ text: "$0.0135", tone: "muted" }] }, at(21, 1));
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const teal10 = Array.from({ length: 20 }, (_, i) => (i < 10 ? "teal" : null));
  const kept4 = Array.from({ length: 20 }, (_, i) => (i < 4 ? { t: "green", state: "good" } : "paper"));
  const ask = { route: ["q"], kind: "req", label: "question", back: "res", backLabel: "chunks", bounce: true, rate: 0.3 };
  return {
    title: "Halve the bill, keep the quality",
    summary: "A code assistant answers for $0.0285 a query and must come in at $0.0135 without its judged quality dropping under 0.90. Watch the ledger point at the big lines, then a cheaper tier, fewer and better chunks and a cached prefix bring the bar under the budget.",
    plain: "every model call is billed by the token: what goes in, what comes out, and the thinking, which is billed like output. This walk follows one code assistant, a coordinator with two helpers, through a challenge: cut the cost per question by more than half while a judge keeps scoring the answers at 0.90 or better. No single change is enough. The ledger shows where the money goes, and three changes together do it.",
    reallife: "A restaurant halving the cost of its signature dish without the critics noticing. A cheaper cut (the tier), fewer but better garnishes (reranking), the stock made once a day instead of per order (the cache). A freezer of ready portions helps the regulars, but not the critic who orders something new every visit.",
    startby: "Press Next to meet the assistant and its bill, then watch the cost bar fall towards the budget. Arrow keys work too.",
    terms: [
      ["token", "a small chunk of text, about three quarters of a word; models are paid for by the token"],
      ["coordinator", "the top agent that sends work to its helpers and writes the final answer"],
      ["sub-agent", "a helper agent with one narrow job, here searching one source"],
      ["judge", "a model that scores each answer against a reference answer"],
      ["held-out queries", "test questions kept back from tuning, so the grade stays honest"],
      ["tier", "the size of model: Flash-Lite, Flash or Pro, each dearer and stronger than the last"],
      ["Flash-Lite", "the budget tier: cheapest, for simple high-volume steps"],
      ["Flash", "the strong default tier"],
      ["Pro", "the top tier, for complex reasoning, several times the price of Flash"],
      ["thinking", "the model working things out before it answers, billed like output"],
      ["ledger", "a per-call record of input, cached, thinking and output tokens with prices applied"],
      ["static prefix", "the opening of the prompt that never changes: system prompt, tool schemas, policy docs"],
      ["system prompt", "the fixed instructions sent to the model ahead of every user message, saying what it is for and how to behave"],
      ["tool schema", "the name, description and parameter definition the model sees for a tool"],
      ["chunk", "a short passage cut from a longer document, so search can return just the useful part"],
      ["rerank", "fetch broadly, then let a ranking model pick the few best chunks"],
      ["cache", "a saved copy of the prompt's opening, so later calls pay about a tenth to read it"],
      ["semantic cache", "a store of past answers, looked up by meaning; a hit never calls the model"],
      ["time to live", "how long the cache lives before it expires"],
      ["storage", "the fee for keeping a cache alive, per million tokens per hour"],
      ["breakeven", "the number of reads per window above which the cache saves money"],
    ],
    metrics: [{ k: "cost", label: "Cost per query" }, { k: "qual", label: "Quality, judged" }, { k: "pass", label: "Verdict" }],
    legend: [{ kind: "req", label: "a question" }, { kind: "res", label: "chunks or an answer" }, { kind: "write", label: "the static prefix" }, { kind: "bad", label: "paid for, no use" }],
    goals: [
      { text: "Read the ledger before pulling a lever", step: 2 },
      { text: "Why the cheaper tier alone misses the floor", step: 3 },
      { text: "How reranking and caching close the gap", step: 5 },
      { text: "Levers that look clever and do not pay", step: 6 },
      { text: "When a cache pays for itself", step: 7 },
    ],
    steps: [
      {
        short: "The bill", chapter: "problem", title: "Three cents a question, and a budget of 1.35",
        body: ["The lab's code assistant: a <b>coordinator</b> sends each question to a documentation agent and a community agent, then writes one cited answer. A judge scores it against reference answers.", "On a Pro coordinator with high thinking it costs <b>$0.0285</b> a question. The budget is <b>$0.0135</b>, graded on sixteen held-out queries."],
        table: { head: ["Target", "Now", "Must be"], rows: [["Cost per query", "$0.0285", "at most $0.0135"], ["Quality, judged", "0.95", "at least 0.90"], ["Coordinator tier", "Pro", "never Flash-Lite"]] },
        metrics: { cost: { v: "$0.0285", tone: "red" }, qual: { v: "0.95", tone: "green" }, pass: { v: "over budget", tone: "red" } },
        focus: ["coord", "subs", "judge", "cost", "budget"],
        scene: {
          ents: { coord: coord("PRO"), subs, chunks: chunks(teal10, "Chunks in each prompt: 10"), judge: judge("0.95", "green"), cost: cost(0.0285), budget },
          links: { q: L("coord", "subs", { heads: "both" }), c: L("subs", "chunks", { style: "dashed", heads: "none" }), j: L("coord", "judge") },
          flows: [ask, { route: ["j"], kind: "res", label: "answer", rate: 0.3 }],
        },
      },
      {
        short: "Ledger", chapter: "concept", title: "Read the ledger before you pull a lever",
        body: ["A per-call <b>ledger</b> prices every line: input, output, and <b>thinking</b>, which bills as output, the priciest meter.", "The coordinator's lines on the Pro rate are the biggest. Its <b>static prefix</b> is sent on both of its turns, so it is paid for twice a question."],
        table: { head: ["Ledger line", "Tokens", "Per query"], rows: [["Coordinator input", "10,500", "$0.0105"], ["Coordinator output", "700", "$0.0070"], ["Coordinator thinking", "600", "$0.0060"], ["Two sub-agents", "9,600", "$0.0042"], ["Retrieval", "", "$0.0008"]] },
        metrics: { cost: { v: "$0.0285", tone: "red" }, qual: { v: "0.95", tone: "green" }, pass: { v: "over budget", tone: "red" } },
        focus: ["prefix", "coord", "cost"],
        scene: (s) => { s.ents.prefix = prefix({ tags: [{ text: "paid twice a question", tone: "amber" }] });
          s.ents.coord = coord("PRO", { state: "hot", tags: [{ text: "thinking: high", tone: "red" }] });
          s.links.p = L("prefix", "coord"); s.flows = [{ route: ["p"], kind: "write", label: "prefix", rate: 0.5 }, ask]; return s; },
      },
      {
        short: "Flash", chapter: "technique", title: "Move the coordinator to Flash",
        body: ["Switch the coordinator to <b>Flash</b>, the strong default tier. Its three lines shrink to under a third: <b>$0.0114</b> a question, under budget.", "But quality falls to <b>0.89</b>, a hundredth under the floor."],
        table: { head: ["Coordinator line", "Pro", "Flash"], rows: [["Input", "$0.0105", "$0.0032"], ["Output", "$0.0070", "$0.0018"], ["Thinking", "$0.0060", "$0.0015"]] },
        callout: { kind: "idea", text: "No lever is free: quality, speed and cost pull against each other. Pick the lowest tier that clears your quality bar, and prove it with an evaluation." },
        changes: ["~ Coordinator: Pro to Flash", "~ $0.0285 to $0.0114", "~ Quality 0.95 to 0.89"],
        metrics: { cost: { v: "$0.0114", tone: "green" }, qual: { v: "0.89", tone: "red" }, pass: { v: "under the floor", tone: "red" } },
        focus: ["coord", "judge", "cost", "budget"],
        scene: (s) => { s.ents.prefix = prefix(); s.ents.coord = coord("FLASH", { tags: [{ text: "Pro to Flash", tone: "green" }] });
          s.ents.cost = cost(0.0114); s.ents.judge = judge("0.89: a hundredth short", "red", { state: "hot" }); return s; },
      },
      {
        short: "Rerank", chapter: "solution", title: "Fetch twenty, keep the best four",
        body: ["Each sub-agent now fetches 20 chunks and a ranking model keeps the <b>best four</b>. Better chunks lift quality, and fewer chunks shrink the prompts.", "The ranking costs $0.0020 a question. Net: <b>$0.0120</b> at quality <b>0.90</b>. It passes."],
        table: { head: ["", "Top 10", "20, reranked to 4"], rows: [["Chunks in each prompt", "10", "4"], ["Sub-agents' input", "9,000 tokens", "4,200 tokens"], ["Cost per query", "$0.0114", "$0.0120"], ["Quality", "0.89", "0.90"]] },
        changes: ["+ Reranking, 20 to 4", "~ Quality 0.89 to 0.90"],
        metrics: { cost: { v: "$0.0120", tone: "green" }, qual: { v: "0.90", tone: "green" }, pass: { v: "passes", tone: "green" } },
        focus: ["subs", "chunks", "judge", "cost"],
        scene: (s) => { s.ents.coord = coord("FLASH"); s.ents.chunks = chunks(kept4, "20 fetched, best 4 kept"); s.ents.judge = judge("0.90: passes", "green", { state: "lit" });
          s.ents.cost = cost(0.0120); s.links.c = L("subs", "chunks", { style: "green", heads: "start" });
          s.flows = [Object.assign({}, ask, { backLabel: "best 4" }), { route: ["p"], kind: "write", rate: 0.4 }]; return s; },
      },
      {
        short: "Cache", chapter: "technique", title: "Cache the static prefix",
        body: ["The static prefix is the same on every call, so <b>cache</b> it. Writing the cache costs the full input rate; each read costs <b>about a tenth</b>.", "The coordinator's input falls from $0.0032 to $0.0007. Total: <b>$0.0096</b> at 0.90, with room under the budget."],
        table: { head: ["Caching rule", "Value"], rows: [["Write", "full input rate"], ["Each read", "about a tenth"], ["Smallest block", "4,096 tokens"], ["Order", "static first, per-turn context last"]] },
        changes: ["+ Cache the static prefix", "~ $0.0120 to $0.0096"],
        metrics: { cost: { v: "$0.0096", tone: "green" }, qual: { v: "0.90", tone: "green" }, pass: { v: "passes, with room", tone: "green" } },
        focus: ["prefix", "coord", "cost", "budget"],
        scene: (s) => { s.ents.prefix = prefix({ state: "lit", tint: "green", tags: [{ text: "cached: reads at a tenth", tone: "green" }] });
          s.ents.judge = judge("0.90: passes", "green"); s.ents.cost = cost(0.0096); s.links.p = L("prefix", "coord", { style: "green" });
          s.flows = [{ route: ["p"], kind: "write", label: "a tenth", rate: 0.5 }, ask]; return s; },
      },
      {
        short: "Traps", chapter: "tradeoff", title: "Levers that look clever and do not pay here",
        body: ["A <b>semantic cache</b> answers a repeated question without calling the model. On real traffic about three in ten repeat. The sixteen <b>held-out</b> queries never do, so the grade sees only its cost.", "Trimming the prefix and the budget tier fail too."],
        table: { head: ["Lever", "Graded", "Why not"], rows: [["Semantic cache", "$0.0005 more", "held-out queries never repeat"], ["Trim the prefix to 2,000 tokens", "0.88, no cache", "under the 4,096 minimum"], ["Flash-Lite coordinator", "0.76", "too weak to coordinate; not allowed"]] },
        metrics: { cost: { v: "$0.0096", tone: "green" }, qual: { v: "0.90", tone: "green" }, pass: { v: "passes, with room", tone: "green" } },
        focus: ["sem", "coord", "judge"],
        scene: (s) => { s.ents.sem = Object.assign({ type: "db", glyph: "SEEN", label: "Semantic cache", tint: "rose", s: 1.0, tags: [{ text: "held-out queries: no hits", tone: "red" }, { text: "real traffic: 3 in 10 hit", tone: "green" }] }, at(-2, 22));
          s.links.s = L("coord", "sem", { style: "red" }); s.flows = [{ route: ["s"], kind: "bad", label: "no hit", back: "res", bounce: true, rate: 0.35 }, ask]; return s; },
      },
      {
        short: "Breakeven", chapter: "insight", title: "A cache pays only when it is read enough",
        body: ["Take an 8,000-token block on Flash, read <b>20 times an hour</b>, cached for an hour. Without a cache: $0.0480. With one: <b>$0.0152</b>, 68 percent off.", "Storage bills while nobody reads. Under <b>five reads</b> an hour on Flash, or seven on Pro, the cache costs more than it saves."],
        table: { head: ["One hour, 8,000 tokens", "Cost"], rows: [["No cache: 20 reads at full rate", "$0.0480"], ["Cache: write, 20 reads at a tenth, storage", "$0.0152"], ["Breakeven on Flash, on Pro", "5 reads, 7 reads"]] },
        callout: { kind: "warn", text: "Put the per-turn part first, a timestamp say, and no call matches the cached opening. You pay the write and the storage, and nothing hits." },
        metrics: { cost: { v: "$0.0096", tone: "green" }, qual: { v: "0.90", tone: "green" }, pass: { v: "passes, with room", tone: "green" } },
        focus: ["prefix", "reads"],
        scene: (s) => { delete s.ents.sem; delete s.links.s;
          s.ents.prefix = prefix({ label: "Static block, 8,000 tokens", state: "lit", tint: "green", tags: [{ text: "cached for an hour", tone: "green" }] });
          s.ents.reads = Object.assign({ type: "cells", n: 20, cols: 10, s: 0.9, label: "20 reads in one hour", fill: Array.from({ length: 20 }, (_, i) => (i < 5 ? "amber" : "green")),
            tags: [{ text: "the other 15 save", tone: "green" }, { text: "the first 5 pay for the cache", tone: "amber" }] }, at(2, -18));
          s.links.r = L("prefix", "reads", { style: "green", heads: "none" });
          s.flows = [{ route: ["r"], kind: "write", label: "read", rate: 0.6 }]; return s; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Tokens in, tokens out, and <b>thinking</b> billed as output. Read the <b>ledger</b> first: the big lines are the ones to cut.", "A cheaper <b>tier</b> alone missed the floor by a hundredth. No single lever was enough.", "<b>Rerank</b> to the best four chunks and <b>cache</b> the static prefix: $0.0096 at 0.90.", "A semantic cache cannot help a grader that never repeats a question. A prefix under 4,096 tokens cannot be cached.", "A cache pays above its <b>breakeven</b>: about five reads an hour on Flash."],
        metrics: { cost: { v: "$0.0096", tone: "green" }, qual: { v: "0.90", tone: "green" }, pass: { v: "passes, with room", tone: "green" } },
        frame: "all",
        scene: (s) => { delete s.ents.reads; delete s.links.r; s.ents.prefix = prefix({ tint: "green", tags: [{ text: "cached", tone: "green" }] });
          s.flows = [{ route: ["p"], kind: "write", rate: 0.4 }, ask, { route: ["j"], kind: "res", label: "answer", rate: 0.3 }]; return s; },
      },
    ],
  };
})();
