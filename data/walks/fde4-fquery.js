/* Walkthrough on day four's Life of a query tab: one question about leave days travels from the box to a
   cited answer. First why the app stopped copying every source, then the six stations (classify, rewrite,
   fan out, de-duplicate, rerank, ground), why the original wording always rides along, and the three
   clocks that time the wait. Drawn by assets/walk.js. */
(window.WALKS = window.WALKS || {})["fde4-fquery"] = (function () {
  const you = { type: "person", x: -13, y: 7, label: "You, asking", s: 1.3 };
  const hub = { type: "block", x: -10.5, y: -1.5, label: "Search app", glyph: "FIND", tint: "slate", s: 1.2 };
  const root = { type: "model", x: -10.5, y: -1.5, label: "Root agent", glyph: "ROOT", tint: "violet", s: 1.35 };
  const index = { type: "db", x: 3, y: 3, label: "Index of copies", tint: "amber" };
  const conn = { type: "block", x: -6, y: -10, label: "Connector agents", glyph: "LIVE", tint: "teal", s: 0.9 };
  const intra = { type: "db", x: -5, y: -19, label: "Intranet", tint: "violet", s: 0.9 };
  const tix = { type: "db", x: 4.5, y: -12.5, label: "Ticket tracker", tint: "violet", s: 0.9 };
  /* the five documents, one colour each, the same colour in every tray */
  const D = { hb: "teal", lp: "violet", faq: "orange", ben: "amber", pay: "rose" };
  const vars = { type: "cells", x: -2, y: 12, n: 4, cols: 4, s: 1.6, glyphs: ["A", "B", "C", "D"], fill: ["blue", "blue", "blue", "green"], label: "Four variants" };
  const hits = { type: "cells", x: 9, y: 11, n: 8, cols: 4, s: 1.5, fill: [D.hb, D.hb, D.hb, D.ben, D.pay, D.lp, D.lp, D.faq], label: "Eight raw hits" };
  const rank = { type: "layers", x: 14.5, y: 7.5, s: 0.85, label: "Reranked", tags: [{ text: "line at 0.40", tone: "amber" }],
    items: [{ text: "handbook 0.94", tint: D.hb }, { text: "leave policy 0.89", tint: D.lp }, { text: "onboarding FAQ 0.71", tint: D.faq }, { text: "benefits 0.38, out", tint: D.ben, tone: "red" }, { text: "payroll 0.22, out", tint: D.pay, tone: "red" }] };
  const answer = { type: "doc", x: 11, y: 14, lines: 5, s: 1.2, label: "Cited answer", tint: "paper", tags: [{ text: "[1] handbook", tone: "green" }, { text: "[2] onboarding FAQ", tone: "green" }] };
  const ground = { type: "bar", x: 6, y: 16, h: 44, v: 0.91, max: 1, ghost: true, w: 1.5, tint: "green", label: "Grounding score", tags: [{ text: "0.91", tone: "green" }] };
  const seg = (w, tint, text) => ({ w, tint, text: text || "" });
  const line = { type: "timeline", x: 8.5, y: 17.5, unit: 0.48, label: "One request, 33.1 seconds",
    segs: [seg(4.1, "slate", "start"), seg(1.4, "blue"), seg(1.8, "blue"), seg(1.8, "amber"), seg(3.2, "violet", "turn 1"), seg(2.1, "amber", "call"), { w: 18.7, tint: "rose", text: "turn 2 reads 55.8 KB", state: "bad" }] };
  const clock = (x, y, v, tint, label, tag) => ({ type: "bar", x, y, v, max: 34, h: 40, ghost: true, w: 1.3, tint, label, tags: [{ text: tag, tone: tint === "red" ? "red" : tint === "amber" ? "amber" : "green" }] });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const ask = { route: ["q"], kind: "req", label: "leave days?", rate: 0.35 };
  return {
    title: "One question, from the box to a cited answer",
    summary: "A manager asks how many leave days new joiners get. Watch the app stop copying sources, then follow the question through six stations: classify, rewrite, fan out, de-duplicate, rerank and ground. Then see where 33 seconds of waiting go.",
    plain: "the app used to answer only from copies of every source, made ahead of time. Now a root agent hands each question to connector agents that ask the sources live. This walk follows one question through the six things that happen before you see an answer, shows why your exact words are always sent along with the rewrites, and times the wait with three clocks.",
    reallife: "A hotel concierge asked for a good dinner nearby. They phone three restaurants at once instead of reading last year's guidebook, ignore the duplicate answers, drop the places that are full, and hand you two names with the numbers to call.",
    startby: "Press Next to send the question in. Watch the trays: four variants go out, eight hits come back, five documents are left, three are kept. Arrow keys work too.",
    terms: [
      ["index", "the provider's searchable store of copied documents"],
      ["ingested", "copied ahead of time: a source's data, and its list of who may read what, copied into the index"],
      ["access list", "who may read what, as the source system records it"],
      ["root agent", "the one agent that takes the question and hands parts of it on"],
      ["connector agent", "a small agent for one kind of source, such as search, the calendar or tickets, that asks that source live"],
      ["federated", "asked live, where the data already lives, with the user's own permissions; nothing is copied"],
      ["API", "a defined way for one system to ask another for something"],
      ["intent classification", "deciding whether a message wants an answer at all, and which route it needs: fast, or thinking"],
      ["query rewrite", "fixing spelling, adding related words and splitting a two-part question into its parts"],
      ["variant", "one rewritten version of the question; the original wording is sent as one more"],
      ["fan-out", "sending every variant to every source at the same time"],
      ["raw hit", "one document found by one variant; the same document can be found several times"],
      ["de-duplication", "collapsing hits that point at the same document, keyed by its address"],
      ["reranking", "scoring every document again against the rewritten question; anything below the line is dropped"],
      ["threshold", "the score a document must reach to be kept; here the line is at 0.40"],
      ["grounding", "answering only from the documents that were kept, with a citation for each claim"],
      ["grounding score", "how much of the answer is supported by the documents it cites, from 0 to 1"],
      ["citation", "a numbered pointer from a sentence in the answer to the document it came from"],
      ["FAQ", "frequently asked questions: a page of common questions with their answers"],
      ["KAN-10", "the id of one ticket in the tracker; the rewriter misread it as the words can ten"],
      ["token", "a word or a piece of a word: the unit a model reads and writes"],
      ["tool response", "what a tool sends back to the agent; here a search result of 55.8 KB the agent must read"],
      ["tool list", "the list of tools a tool server offers, fetched every turn unless it is kept from last time"],
      ["first token", "the moment anything at all reaches the user, even a line of the model's thinking"],
      ["first answer token", "the moment the reply itself starts to arrive, not counting the thinking"],
      ["last token", "the moment the whole response has arrived"],
    ],
    metrics: [{ k: "docs", label: "Documents in play" }, { k: "ground", label: "Grounding score" }],
    legend: [{ kind: "req", label: "the question, or a variant of it" }, { kind: "res", label: "results or the answer coming back" }, { kind: "write", label: "a copy being made" }],
    goals: [
      { text: "Why the app stopped copying every source first", step: 2 },
      { text: "The six stations a question passes before you see an answer", step: 6 },
      { text: "Why your exact words are always sent too", step: 7 },
      { text: "The three clocks, and which lever moves each", step: 8 },
    ],
    steps: [
      {
        short: "Copy first", chapter: "problem", title: "The old way: copy every source in first",
        body: ["The first version of the app was a search engine with a model bolted on. It could only answer from its own <b>index</b>, so every source had to be <b>ingested</b> first: its data copied in, and its access lists too.", "Every new source meant a copy to make, fields to rework and an index to rebuild. The copy was hours old at best, and usually a day."],
        table: { head: ["One ingested source", "What it costs"], rows: [["Its data", "copied into the index"], ["Its access lists", "copied too, and kept in step"], ["Freshness", "hours old at best, usually a day"], ["The bill", "you pay for all of it"]] },
        callout: { kind: "warn", text: "Effort against return: a pipeline to build and run for every source, only to answer from a copy." },
        metrics: { docs: "–", ground: "–" },
        focus: ["hub", "index", "intra", "tix"],
        scene: {
          ents: { you, hub, index: Object.assign({}, index, { tags: [{ text: "a day old", tone: "red" }] }), intra, tix },
          links: { q: L("you", "hub", { heads: "both" }), r: L("hub", "index", { heads: "both" }), c1: L("intra", "index", { style: "dashed", label: "copied in", labelAt: 0.4 }), c2: L("tix", "index", { style: "dashed" }) },
          flows: [{ route: ["c1"], kind: "write", label: "copy", rate: 0.4 }, { route: ["c2"], kind: "write", rate: 0.5 }, { route: ["r"], kind: "req", back: "res", bounce: true, rate: 0.35 }],
        },
      },
      {
        short: "Agent-first", chapter: "concept", title: "Now: a root agent, and connectors that ask live",
        body: ["The app was rebuilt <b>agent-first</b>. The question goes to a <b>root agent</b>. Beneath it, every connector is a small agent of its own: one for search, one for the calendar, one for tickets.", "Connector agents ask each source <b>live</b>, through a federated search service, instead of reading a copy. A connector became a thin adapter, so the catalogue grew from a few dozen to over a hundred and fifty in a year."],
        callout: { kind: "idea", text: "Copying is now the exception: kept for a source with no live API, or a set of documents that never changes." },
        changes: ["~ Search app → root agent", "+ Connector agents, asking each source live", "- The nightly copies", "~ The index: only what has to be copied"],
        metrics: { docs: "–", ground: "–" },
        focus: ["hub", "conn", "intra", "tix"],
        scene: (s) => {
          s.ents.hub = root; s.ents.conn = Object.assign({}, conn, { tags: [{ text: "over 150 connectors", tone: "green" }] });
          s.ents.index = Object.assign({}, index, { tags: [{ text: "the exception now", tone: "muted" }] });
          delete s.links.c1; delete s.links.c2;
          s.links.a = L("hub", "conn", { heads: "both" }); s.links.f1 = L("conn", "intra", { heads: "both" }); s.links.f2 = L("conn", "tix", { heads: "both" });
          s.flows = [{ route: ["a", "f1"], kind: "req", back: "res", bounce: true, rate: 0.4 }, { route: ["f2"], kind: "req", back: "res", bounce: true, rate: 0.3 }];
          return s;
        },
      },
      {
        short: "Classify", chapter: "how", title: "Classify it, then rewrite it",
        body: ["A manager asks: <em>How many leave days do new joiners get, and when can they start using them?</em> First, <b>intent classification</b>: does this want an answer at all? Yes. It has two parts to put together, so it takes the thinking route, not the fast one.", "Then the <b>query rewrite</b>: spelling fixed, related words added, the two halves split. Three variants come out, and your <b>original wording</b> goes as a fourth."],
        table: { head: ["Variant", "Words sent to the sources"], rows: [["A", "new joiner annual leave allowance"], ["B", "leave accrual waiting period for new hires"], ["C", "when can new hires take time off"], ["D", "your question, word for word"]] },
        metrics: { docs: "–", ground: "–" },
        focus: ["you", "hub", "vars"],
        scene: (s) => {
          s.ents.hub = Object.assign({}, root, { tags: [{ text: "route: thinking", tone: "violet" }, { text: "wants an answer: yes", tone: "green" }] });
          s.ents.vars = vars; s.links.v = L("hub", "vars", { style: "dashed" });
          s.flows = [ask, { route: ["v"], kind: "msg", label: "rewrite", rate: 0.4 }];
          return s;
        },
      },
      {
        short: "Fan out", chapter: "how", title: "Send every variant everywhere, at once",
        body: ["<b>Fan-out</b>: all four variants go to every source at the same time. The index answers for the copied documents; the connector agents ask the live sources.", "Eight <b>raw hits</b> come back. They are not eight documents. The handbook was found by three variants, and the leave policy by two: same colour, same document."],
        table: { head: ["Source", "Raw hits"], rows: [["Index of copies", "5"], ["Live sources, asked now", "3"], ["Together", "8"]] },
        metrics: { docs: { v: "8 hits", tone: "amber" }, ground: "–" },
        focus: ["hub", "index", "conn", "intra", "hits"],
        scene: (s) => {
          s.ents.hub = root; s.ents.hits = hits; delete s.links.v;
          s.ents.vars = Object.assign({}, vars, { state: "dim" });
          s.links.h = L("index", "hits", { style: "dashed" });
          s.flows = [{ route: ["r"], kind: "req", label: "4 variants", back: "res", bounce: true, rate: 0.45 }, { route: ["a", "f1"], kind: "req", label: "4 variants", back: "res", bounce: true, rate: 0.45 }, { route: ["h"], kind: "res", rate: 0.6 }];
          return s;
        },
      },
      {
        short: "Sort and cut", chapter: "technique", title: "Collapse the duplicates, then cut at the line",
        body: ["<b>De-duplication</b> collapses hits that point at the same document address: eight raw hits become five documents, one of each colour.", "<b>Reranking</b> scores each document again against the rewritten question. The <b>threshold</b> is 0.40, so the benefits summary and the payroll calendar fall below the line and are dropped."],
        table: { head: ["Document", "Score", "Kept"], rows: [["handbook, leave section", "0.94", "yes"], ["intranet leave policy", "0.89", "yes"], ["onboarding FAQ", "0.71", "yes"], ["benefits summary", "0.38", "no"], ["payroll calendar", "0.22", "no"]] },
        changes: ["~ 8 raw hits → 5 documents", "- 2 below the 0.40 line"],
        metrics: { docs: { v: "5, then 3", tone: "amber" }, ground: "–" },
        focus: ["hits", "rank"],
        scene: (s) => {
          s.ents.hits = Object.assign({}, hits, { n: 5, cols: 5, fill: [D.hb, D.lp, D.faq, D.ben, D.pay], label: "Five documents" });
          s.ents.rank = rank; delete s.ents.vars; delete s.links.h;
          s.links.k = L("hits", "rank", { style: "dashed" });
          s.flows = [{ route: ["k"], kind: "msg", label: "rescore", rate: 0.4 }];
          return s;
        },
      },
      {
        short: "Ground", chapter: "solution", title: "Answer only from what survived, and cite it",
        body: ["The top three are blended into the <b>grounding</b> context, and the model answers from them alone: <em>New joiners receive fifteen days of leave a year, accrued monthly [1]. Time off can be requested after the ninety-day onboarding period [2].</em>", "Both halves of the question are answered, each with a <b>citation</b>. The <b>grounding score</b> is 0.91: the answer is well supported by what it cites."],
        callout: { kind: "tip", text: "Had the onboarding FAQ fallen below the line, the answer would cover only the first half, and the score would drop to 0.64." },
        changes: ["- The two dropped documents", "+ A cited answer", "+ Grounding score 0.91"],
        metrics: { docs: { v: 3, tone: "green" }, ground: { v: "0.91", tone: "green" } },
        focus: ["rank", "answer", "ground"],
        scene: (s) => {
          s.ents.rank = Object.assign({}, rank, { items: rank.items.slice(0, 3), tags: [{ text: "top three", tone: "green" }] });
          s.ents.answer = answer; s.ents.ground = ground; delete s.ents.hits; delete s.links.k;
          s.links.g = L("rank", "answer", { heads: "end" });
          s.flows = [{ route: ["g"], kind: "res", label: "3 documents", rate: 0.4 }, { route: ["q"], kind: "res", label: "answer", reverse: true, rate: 0.3 }];
          return s;
        },
      },
      {
        short: "Not always", chapter: "insight", title: "Why your exact words ride along",
        body: ["A second question: <em>Explain the KAN-10 escalation.</em> The rewriter reads the ticket id as <b>can ten</b>, so its three variants fetch the generic escalation process.", "Only variant D, your <b>original wording</b>, finds ticket KAN-10 in the tracker, with a score of 0.97. A rewrite is not always an improvement, so the original always goes too."],
        pair: [{ title: "Rewrites only", text: "A confident answer to a different question. Grounding 0.41." }, { title: "Original sent as well", text: "The right ticket, cited. Grounding 0.93.", tone: "green" }],
        metrics: { docs: { v: 1, tone: "green" }, ground: { v: "0.93", tone: "green" } },
        focus: ["vars", "hub", "conn", "tix"],
        scene: (s) => {
          for (const k of ["rank", "answer", "ground"]) delete s.ents[k]; delete s.links.k; delete s.links.g;
          s.ents.vars = Object.assign({}, vars, { fill: [{ t: "rose", state: "bad" }, { t: "rose", state: "bad" }, { t: "rose", state: "bad" }, { t: "green", state: "good" }], label: "A, B, C misread it", tags: [{ text: "D finds it", tone: "green", dx: 30 }] });
          s.ents.tix = Object.assign({}, tix, { state: "lit", tags: [{ text: "KAN-10 · 0.97", tone: "green" }] });
          s.flows = [{ route: ["a", "f2"], kind: "req", label: "KAN-10", back: "res", bounce: true, rate: 0.35 }];
          return s;
        },
      },
      {
        short: "Three clocks", chapter: "tradeoff", title: "Where 33 seconds of waiting go",
        body: ["One real request took <b>33.1 seconds</b>. Starting up, classifying, choosing skills, fetching the tool list, the first turn and the search call take 14.4 of them. The <b>second turn</b> takes 18.7: the root agent reads a 55.8 KB tool response, 36,263 tokens, before it answers.", "Three clocks time the wait. Here nothing reaches the user until 19.8 seconds."],
        table: { head: ["Clock", "Stops when", "Here"], rows: [["First token", "anything appears, even a thought", "19.8 s"], ["First answer token", "the reply itself starts", "19.8 s"], ["Last token", "the whole answer is in", "33.1 s"]] },
        callout: { kind: "tip", text: "Streaming the thinking moves only the first clock, to 9.6 s. Capping the tool response at 8 KB cuts the second turn from 18.7 to 10.8 s: the biggest saving, and the bill with it." },
        metrics: { docs: "–", ground: "–" },
        focus: ["line", "c1", "c2", "c3"],
        scene: (s) => {
          delete s.ents.vars;
          s.ents.tix = tix; s.ents.index = index;
          s.ents.line = line;
          s.ents.c1 = clock(8, 4, 19.8, "green", "First token", "19.8 s");
          s.ents.c2 = clock(12, 4, 19.8, "amber", "First answer token", "19.8 s");
          s.ents.c3 = clock(16, 4, 33.1, "red", "Last token", "33.1 s");
          s.flows = [ask];
          return s;
        },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["<b>Agent-first</b>: a root agent, and connector agents that ask each source live. Copying is the exception now.", "Six stations: <b>classify</b>, <b>rewrite</b>, <b>fan out</b>, <b>de-duplicate</b>, <b>rerank</b> against a line, <b>ground</b> with citations.", "Your <b>original wording</b> always goes as a variant: a rewrite is not always an improvement.", "Three clocks: <b>first token</b>, <b>first answer token</b>, <b>last token</b>. A big tool response is both the wait and the bill."],
        metrics: { docs: "–", ground: "–" },
        frame: "all",
      },
    ],
  };
})();
