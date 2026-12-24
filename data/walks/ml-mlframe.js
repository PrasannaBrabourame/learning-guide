/* Walkthrough on the Frame it tab: the one sentence that frames the late-order job, the four kinds of answer, and the
   columns test: five real columns score 92.0% on the mock exam and 90.4% next month; the signed-for delay scores 99.5%
   and then 80.3%, catching 3 of 200 lates; the order number only counts rows. The figures are the tab's own model. */
(window.WALKS = window.WALKS || {})["ml-mlframe"] = (function () {
  /* the framing sentence, one block per part; the part being read is lit */
  const PARTS = [["When", 1.6], ["What", 1.6], ["From which facts", 3.4], ["What next", 2.4], ["How scored", 2.4]];
  const sentence = (lit, done) => ({ type: "timeline", x: -10, y: -10, unit: 1.4, label: "The framing sentence",
    segs: PARTS.map(([t, w], i) => ({ w, text: t, tint: i === lit ? "amber" : done && done.includes(i) ? "green" : "slate" })) });
  const order = { type: "doc", x: -7, y: 5, s: 1.2, label: "A new order", tint: "paper" };
  const model = { type: "model", x: -1, y: -1, s: 1.3, label: "The model", tint: "blue" };
  const page = { type: "device", x: 5, y: -7, s: 1.1, label: "The order page", screen: "amber" };
  /* an order's life: the prediction is made at the first slice, so later facts do not exist yet */
  const life = (late) => ({ type: "timeline", x: 3, y: 13, unit: 1.5, label: "An order's life",
    segs: [{ w: 2.6, text: "placed", tint: "green" }, { w: 2.6, text: "on the van", tint: "slate" }, { w: 2.8, text: "signed for", tint: late ? "red" : "slate" }] });
  /* the four kinds of answer, each drawn as the thing it gives back */
  const kNum = { type: "bar", x: 6, y: 2, v: 35, max: 60, h: 44, w: 1.3, tint: "blue", label: "A number", tags: [{ text: "regression", tone: "blue" }] };
  const kCat = { type: "cells", x: 11.5, y: -3.5, n: 2, cols: 2, s: 1.4, fill: ["red", "green"], label: "A category", tags: [{ text: "classification", tone: "green", dy: -6 }] };
  const kGrp = { type: "crowd", x: 13, y: 9, n: 5, s: 1.1, tint: "teal", label: "Groups nobody named", tags: [{ text: "clustering", tone: "violet" }] };
  const kRank = { type: "layers", x: 18.5, y: 3.5, s: 0.5, taper: 0.55, label: "A list in order", items: [{ text: "first", tint: "amber" }, { text: "second", tint: "sand" }, { text: "third", tint: "paper" }], tags: [{ text: "ranking", tone: "amber" }] };
  /* the seven logbook columns: green may be learned from, red gives the answer away, amber only counts rows */
  const cols = (fill, tag, tone) => ({ type: "cells", x: 12, y: 6, n: 7, cols: 7, s: 1.2, fill, label: "The logbook's 7 columns", tags: [{ text: tag, tone, dy: -6 }] });
  const FIVE = ["green", "green", "green", "green", "green", null, null];
  const bar = (x, y, v, max, tint, label, tag, tone) => ({ type: "bar", x, y, v, max, ghost: true, w: 1.3, tint, label, tags: [{ text: tag, tone }] });
  const mock = (pct, tone) => bar(10, -4, pct, 100, tone === "red" ? "red" : "blue", "Mock exam", pct.toFixed(1) + "%", tone || "blue");
  const next = (pct, tone) => bar(16, -4, pct, 100, tone === "red" ? "red" : "green", "Next month", pct.toFixed(1) + "%", tone || "green");
  const caught = (n, tone) => bar(22, -4, n, 200, tone === "red" ? "red" : "amber", "Lates caught", n + " of 200", tone || "amber");
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const pipe = { a: L("order", "model"), b: L("model", "page") };
  const run = (label) => [{ route: ["a", "b"], kind: "req", label: label || "order", rate: 0.35, speed: 60, max: 1 }];
  return {
    title: "One sentence before any code",
    summary: "Most projects that fail were framed badly, not trained badly. Write the late-order job as one sentence, name the kind of answer it wants, then pick the columns and catch the one that cheats.",
    plain: "framing is writing one sentence: when the prediction is made, what is predicted, from which facts, and what happens next. Each part rules something out. This walk frames the shop's late-order warning, sorts jobs by the kind of answer they want, and then trains the model on different columns to find the one that makes the mock exam nearly perfect and next month a failure.",
    reallife: "A weather forecast. It is only useful if you know when it was made, what it forecasts, from which readings, and what you will do about it. “It rained this morning”, said after lunch, is not a forecast at all.",
    startby: "Press Next to read the framing sentence one part at a time, then watch the two score bars when the cheating column is ticked. Arrow keys work too.",
    terms: [
      ["framing", "writing the job as one sentence: when the prediction is made, what is predicted, from which facts, and what happens next"],
      ["prediction", "the model's answer for one order, made before anyone knows the truth"],
      ["model", "what learning produces: a set of numbers that turns an order's details into a prediction"],
      ["column", "one fact recorded about every order"],
      ["feature", "a column the model is allowed to learn from"],
      ["logbook", "the shop's record of past orders: each one's details, and whether it arrived late"],
      ["regression", "predicting a number, such as minutes or pounds"],
      ["classification", "predicting which category something belongs to, such as late or on time"],
      ["category", "one of a fixed set of named answers"],
      ["clustering", "finding groups of similar things when nobody has named the groups in advance"],
      ["ranking", "putting a list in order, best first"],
      ["mock exam", "200 logbook orders the model never learned from, used to score it; also called the held-back pile or test pile"],
      ["next month", "the 1,000 real orders that arrive after the model is finished, the score that matters"],
      ["lates caught", "late orders that were given a warning"],
      ["leakage", "a column that gives away the answer but will not exist when a real prediction is needed"],
      ["signed-for delay", "minutes between the promised time and the signature, written down after the parcel arrives"],
      ["leans on", "how much of the model's decision comes from that column"],
      ["order number", "a counter: how many orders came before this one"],
      ["baseline", "what you score by always giving the commonest answer, here “on time”: 800 of 1,000 next month"],
    ],
    metrics: [{ k: "mock", label: "Mock exam" }, { k: "next", label: "Next month" }, { k: "caught", label: "Lates caught" }],
    legend: [{ kind: "req", label: "an order going through the model" }, { kind: "bad", label: "a fact that arrives too late" }],
    goals: [
      { text: "The four parts of a framing sentence, and what each rules out", step: 3 },
      { text: "The four kinds of answer, and why the kind matters", step: 4 },
      { text: "How a leaking column fools the mock exam", step: 6 },
      { text: "Why row counters stay out of the model", step: 7 },
    ],
    steps: [
      {
        short: "One sentence", chapter: "problem", title: "Framed badly, not trained badly",
        body: ["Most projects that fail were <b>framed badly</b>, not trained badly. Framing is writing one sentence before any code.", "For the shop: at the moment an order is placed, predict whether it will arrive after the promised day, from facts known at that moment, and <b>show a warning</b> if so."],
        callout: { kind: "idea", text: "Each part of that sentence rules something out." },
        metrics: { mock: null, next: null, caught: null },
        focus: ["sentence", "order", "model", "page"],
        scene: { ents: { sentence: sentence(-1), order, model, page }, links: pipe, flows: run() },
      },
      {
        short: "When", chapter: "how", title: "When: the moment the order is placed",
        body: ["The prediction is made <b>when the order is placed</b>. Only facts that exist at that moment may be used.", "That rules out anything written down later, such as <b>when the parcel was signed for</b>. On a new order that fact does not exist yet."],
        changes: ["+ An order's life: placed, on the van, signed for", "- Facts from after it is placed"],
        metrics: { mock: null, next: null, caught: null },
        focus: ["sentence", "order", "life"],
        scene: (p) => { p.ents.sentence = sentence(0); p.ents.life = life(true); p.links.late = L("life", "order", { style: "red" }); p.flows = run().concat([{ route: ["late"], kind: "bad", label: "too late", rate: 0.3, speed: 45, max: 1 }]); return p; },
      },
      {
        short: "The rest", chapter: "how", title: "What, from which facts, what next, how scored",
        body: ["The other parts rule out more. A <b>vague goal</b> cannot be scored. A prediction <b>nobody acts on</b> is a cost with no benefit.", "Writing down how it will be scored stops an argument after launch about whether it worked."],
        table: { head: ["Part", "For the shop", "Rules out"], rows: [["What", "late or on time", "vague goals such as “improve delivery”"], ["From which facts", "distance, courier, weather forecast, weekday, parcel weight", "columns that only count rows, such as the order number"], ["What next", "a warning line on the order page", "a prediction nobody acts on"], ["How scored", "late orders caught against needless warnings", "arguing after launch"]] },
        changes: ["+ All five parts written down"],
        metrics: { mock: null, next: null, caught: null },
        focus: ["sentence", "model", "page"],
        scene: (p) => { p.ents.sentence = sentence(-1, [0, 1, 2, 3, 4]); p.ents.page = Object.assign({}, page, { tags: [{ text: "a warning line", tone: "amber" }] }); delete p.ents.life; delete p.links.late; p.flows = run(); return p; },
      },
      {
        short: "Kind", chapter: "technique", title: "What kind of answer is being asked for?",
        body: ["Every machine learning job gives one of four kinds of answer: <b>a number</b>, <b>a category</b>, a set of groups, or a list in order.", "The kind decides which methods fit and how the result is scored. The late-order job wants a category: late or on time."],
        table: { head: ["The request", "Kind"], rows: [["How many minutes late will this parcel be?", "a number"], ["Will this order arrive late: yes or no?", "a category"], ["Which customers shop in similar ways? No names for the types yet.", "groups"], ["Which five products should appear first for “kettle”?", "a list in order"]] },
        changes: ["+ Four kinds of answer, each drawn as what it gives back"],
        metrics: { mock: null, next: null, caught: null },
        focus: ["kNum", "kCat", "kGrp", "kRank"],
        scene: (p) => { Object.assign(p.ents, { kNum, kCat, kGrp, kRank }); p.flows = []; return p; },
      },
      {
        short: "Five columns", chapter: "solution", title: "Five real columns: an honest score",
        body: ["The logbook has seven columns. Tick the five known when the order is placed: distance, courier, weather forecast, weekday and parcel weight.", "The mock exam says <b>92.0%</b>. Next month delivers <b>90.4%</b>, 1.6 points apart. Close, never exact: that is what an honest test looks like."],
        table: { head: ["Ticked", "Mock exam", "Next month"], rows: [["the five real columns", "184 of 200", "904 of 1,000"], ["no columns at all", "", "800 of 1,000"]] },
        callout: { kind: "tip", text: "With no columns the model can only repeat the commonest answer, “on time”. That baseline is 800 of 1,000." },
        changes: ["+ Five columns ticked", "+ 139 of 200 late orders caught next month"],
        metrics: { mock: "92.0%", next: "90.4%", caught: "139 of 200" },
        focus: ["cols", "mock", "next", "caught"],
        scene: (p) => { ["kNum", "kCat", "kGrp", "kRank"].forEach((k) => delete p.ents[k]); p.ents.page = page; p.ents.sentence = sentence(-1, [0, 1, 2, 3, 4]);
          Object.assign(p.ents, { cols: cols(FIVE, "5 of 7 ticked", "green"), mock: mock(92.0), next: next(90.4), caught: caught(139) }); p.links.c = L("cols", "model"); p.flows = run().concat([{ route: ["c"], kind: "msg", label: "5 columns", rate: 0.3, speed: 45, max: 1 }]); return p; },
      },
      {
        short: "The leak", chapter: "problem", title: "The column that cheats: the signed-for delay",
        body: ["Tick the <b>signed-for delay</b> as well. The mock exam jumps to <b>99.5%</b>, and the model leans on that column for 45% of its decision.", "Next month it is right on only <b>80.3%</b> and catches 3 of the 200 late orders. On a live order that cell is still empty."],
        callout: { kind: "warn", text: "The mock exam was not broken. It had the same margin notes the model studied from, and real orders do not. This is leakage." },
        changes: ["+ Signed-for delay ticked", "~ Mock exam: 92.0%, then 99.5%", "- Next month: 90.4%, then 80.3%"],
        metrics: { mock: { v: "99.5%", tone: "red" }, next: { v: "80.3%", tone: "red" }, caught: { v: "3 of 200", tone: "red" } },
        focus: ["life", "cols", "mock", "next", "caught"],
        scene: (p) => { p.ents.cols = cols(FIVE.slice(0, 6).concat(["red"]), "+ signed-for delay", "red"); p.ents.mock = mock(99.5, "red"); p.ents.next = next(80.3, "red"); p.ents.caught = caught(3, "red");
          p.ents.life = life(true); p.links.late = L("life", "cols", { style: "red" }); p.flows = run().concat([{ route: ["late"], kind: "bad", label: "written after arrival", rate: 0.3, speed: 45, max: 1 }]); return p; },
      },
      {
        short: "A counter", chapter: "insight", title: "A column that only counts: the order number",
        body: ["The <b>order number</b> says how many orders came before this one, and nothing about this one. On its own it scores 800 of 1,000 next month: the baseline. It has learned nothing.", "Next month the numbers run from 1,001 to 2,000, a range the model never saw. <b>Leave row counters out.</b>"],
        table: { head: ["Ticked", "Mock exam", "Next month"], rows: [["five real columns", "184 of 200", "904"], ["five + order number", "183 of 200", "899"], ["order number alone", "160 of 200", "800"]] },
        changes: ["- Signed-for delay unticked", "+ Order number ticked: it leans on it for 1%"],
        metrics: { mock: "91.5%", next: "89.9%", caught: "150 of 200" },
        focus: ["cols", "mock", "next", "caught"],
        scene: (p) => { delete p.ents.life; delete p.links.late; p.ents.cols = cols(["green", "green", "green", "green", "green", "amber", null], "+ order number", "amber"); p.ents.mock = mock(91.5); p.ents.next = next(89.9); p.ents.caught = caught(150); p.flows = run(); return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Most failed projects were <b>framed badly</b>, not trained badly.", "The framing sentence: <b>when</b> the prediction is made, <b>what</b> is predicted, from <b>which facts</b>, and <b>what happens next</b>, plus how it is scored.", "Name the <b>kind of answer</b> first: a number, a category, groups, or a list in order.", "A column written down later <b>leaks</b> the answer: 99.5% on the mock exam, 80.3% next month.", "Row counters such as the order number teach nothing. <b>Leave them out.</b>"],
        callout: { kind: "next", text: "Below, sort ten requests by the kind of answer, then tick the columns yourself and find the one that cheats." },
        metrics: { mock: "92.0%", next: "90.4%", caught: "139 of 200" },
        frame: "all",
        scene: (p) => { p.ents.cols = cols(FIVE, "5 of 7 ticked", "green"); p.ents.mock = mock(92.0); p.ents.next = next(90.4); p.ents.caught = caught(139); p.ents.life = life(false); return p; },
      },
    ],
  };
})();
