/* Walkthrough on the start tab: the shop’s late-delivery project, from the first complaint to a live warning. Its numbers are the ones the page’s simulations compute. */
(window.WALKS = window.WALKS || {}).ml = (function () {
  const team = { type: "person", x: -15, y: 9, label: "The team", tint: "sand" };
  const book = { type: "db", x: -12, y: 3, label: "The logbook", tint: "sand" };
  /* the three piles as amounts: one slab for every 100 orders */
  const pile = (x, y, n, tint, label) => ({ type: "stack", x, y, n, max: n, s: 1.1, tint, label });
  const trn = pile(-14, -5, 6, "blue", "Training pile");
  const val = pile(-8, -7, 2, "violet", "Validation pile");
  const tst = pile(-2, -9, 2, "amber", "Test pile");
  /* the five columns known at order time, and one written down too late */
  const cols = { type: "cells", x: -8, y: -6, n: 6, cols: 6, s: 1.3, fill: ["green", "green", "green", "green", "green", "red"], label: "Columns", tags: [{ text: "5 known at order time", tone: "green", dy: -10 }, { text: "1 written after arrival", tone: "red", dy: -10 }] };
  const model = { type: "model", x: 0, y: 0, label: "The model", tint: "teal" };
  const bar = (x, y, v, max, tint, label, text, tone) => ({ type: "bar", x, y, v, max, h: 50, w: 1.3, ghost: true, tint, label, tags: [{ text, tone }] });
  const score = (v, max, text, tone) => bar(6, -4, v, max, tone === "green" ? "green" : tone, "The model’s score", text, tone);
  const lazy = (v, max, text) => bar(12, -4, v, max, "slate", "Always “on time”", text, "muted");
  const minutes = (v, max, text) => bar(22, -6, v, max, "green", "Minutes lost", text, "green");
  /* the late orders, one square each: green were warned in time, red were missed */
  const lates = (n, caught, text, tone) => { const f = []; for (let i = 0; i < n; i++) f.push(i < caught ? "green" : "red"); return { type: "cells", x: 5, y: -15, n, cols: n > 40 ? 20 : 10, s: n > 40 ? 0.5 : 0.8, fill: f, label: "Late orders", tags: [{ text, tone, dy: -12 }] }; };
  const page = { type: "phone", x: 12, y: -12, label: "The order page", tint: "green" };
  /* before there is a model the page stands beside the team; from launch it sits at the end of the line */
  const early = Object.assign({}, page, { x: -4, y: 4 });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const tag = (e, text, tone) => Object.assign({}, e, { tags: [{ text, tone }] });
  const d1 = L("book", "trn"), d2 = L("book", "val"), d3 = L("book", "tst");
  const t1 = L("trn", "model"), v1 = L("val", "model", { style: "dashed" }), e1 = L("tst", "model", { style: "dashed" }), out = L("model", "page");
  return {
    title: "One model, from the logbook to a live warning",
    summary: "Follow the shop’s late-delivery project from a logbook of 1,000 past orders to a warning on the order page, and see which checks keep the score honest.",
    plain: "this walk follows the shop’s late-delivery project from the first complaint to a warning on the order page. The team writes down the question, deals the logbook into three piles, sets the score to beat, lets a small model learn, tests it once on orders it never saw, and switches it on. The numbers above the scene are the ones the simulations on this page compute.",
    reallife: "An apprentice and a stack of past papers. Most papers are for studying. A few are for practice tests along the way. One sealed envelope is the mock exam, opened once at the end. The real exam is next month’s orders.",
    startby: "Press Next to follow the project from the logbook to the order page. Arrow keys work too.",
    terms: [
      ["logbook", "the shop’s table of 1,000 past orders; engineers call it a dataset"],
      ["column", "one fact recorded about every order, such as its distance"],
      ["label", "the answer column, here whether the order was late"],
      ["model", "what learning produces: a set of numbers that turns an order’s details into a prediction"],
      ["training", "showing the model past orders with their answers so it can adjust itself"],
      ["training pile", "the 600 orders the model learns from"],
      ["validation pile", "200 orders used for practice tests while choosing between settings"],
      ["test pile", "200 orders locked away and used once, as the mock exam"],
      ["baseline", "the score of the laziest possible answer, here saying “on time” every time"],
      ["needless warning", "a warning sent for an order that arrived on time; engineers call it a false alarm"],
      ["drift", "the world changing after launch, so a pattern learned earlier stops fitting"],
    ],
    metrics: [{ k: "data", label: "Orders to learn from" }, { k: "beat", label: "Score to beat" }, { k: "score", label: "The model’s score" }, { k: "caught", label: "Late orders caught" }],
    legend: [{ kind: "write", label: "orders dealt into piles" }, { kind: "req", label: "orders the model learns from" }, { kind: "ping", label: "orders it is tested on" }, { kind: "res", label: "warnings reaching customers" }],
    goals: [
      { text: "What has to be decided before any learning", step: 2 },
      { text: "Why the logbook is dealt into three piles", step: 3 },
      { text: "Why a score needs a baseline beside it", step: 4 },
      { text: "Why the best score is not always the best decision", step: 8 },
    ],
    steps: [
      {
        short: "The complaint", chapter: "problem", title: "Parcels run late and nobody is told",
        body: ["A small online shop keeps a logbook of every order: how far it travelled, which courier took it, the weather forecast, the weekday, the weight, and whether it arrived late. Of the last 1,000 orders, <b>200 were late</b>.", "Customers do not mind a late parcel as much as a surprise. The team wants the order page to say <b>“this one may be late”</b> at the moment of ordering. Nobody on the team can <b>write the rule</b> for that."],
        metrics: { data: "1,000", beat: "not set", score: "no model", caught: { v: 0, tone: "red" } },
        scene: { ents: { team, book: tag(book, "1,000 orders, 200 late", "amber"), page: tag(early, "no warning", "muted") }, links: {}, flows: [] },
      },
      {
        short: "The question", chapter: "technique", title: "Write the question down before touching the data",
        body: ["<b>Four decisions</b> come first. One row is one order. The answer to predict, the <b>label</b>, is “late”: arrived after the promised day. The facts allowed are the five <b>known when the order is placed</b>. The prediction will be used for one thing, a line on the order page.", "That third decision matters most. A fact written down after the parcel arrives, such as how late it was signed for, would give the answer away."],
        table: { head: ["Decision", "Here"], rows: [["One row", "one order"], ["The label", "late, yes or no"], ["Facts allowed", "five, known at order time"], ["Used for", "a line on the order page"]] },
        callout: { kind: "idea", text: "A project fails more often on a vague question than on a weak method." },
        changes: ["+ One row is one order", "+ The label: late, yes or no", "+ Five columns known at order time"],
        metrics: { data: "1,000", beat: "not set", score: "no model", caught: { v: 0, tone: "red" } },
        focus: ["book", "cols"],
        scene: { ents: { team, book: tag(book, "label: late?", "violet"), cols, page: tag(early, "no warning", "muted") }, links: { c: L("book", "cols") }, flows: [] },
      },
      {
        short: "Three piles", chapter: "technique", title: "Shuffle, then deal the logbook into three piles",
        body: ["The team shuffles the 1,000 orders and deals them out. 600 go to the <b>training pile</b>, the only orders the model will ever learn from. 200 go to the <b>validation pile</b> for practice tests. 200 go to the <b>test pile</b>, which is sealed.", "Each pile keeps the same mix: 120 late orders in the first, 40 in each of the others. Shuffling first matters. Dealing by date would put all of December in one pile."],
        table: { head: ["Pile", "Orders", "Late ones"], rows: [["Training", "600", "120"], ["Validation", "200", "40"], ["Test, sealed", "200", "40"]] },
        changes: ["+ Training pile: 600 orders", "+ Validation pile: 200 orders", "+ Test pile: 200 orders, sealed"],
        metrics: { data: "600", beat: "not set", score: "no model", caught: { v: 0, tone: "red" } },
        focus: ["book", "trn", "val", "tst"],
        scene: { ents: { book, trn: tag(trn, "600", "blue"), val: tag(val, "200", "violet"), tst: tag(tst, "200, sealed", "amber") }, links: { d1, d2, d3 }, flows: [{ route: ["d1"], kind: "write", rate: 0.7 }, { route: ["d2"], kind: "write", rate: 0.3 }, { route: ["d3"], kind: "write", rate: 0.3 }] },
      },
      {
        short: "Score to beat", chapter: "insight", title: "Set the score to beat before there is a model",
        body: ["What does the laziest possible answer score? Say “on time” for every order and you are right whenever an order is on time. In the test pile that is <b>160 orders out of 200</b>.", "So <b>80% is not a good score</b> here. It is the score of doing nothing, and it catches no late order at all. The model has to beat 160, and it has to catch lates."],
        table: { head: ["Always “on time”", "On the test pile"], rows: [["right", "160 of 200, 80%"], ["late orders caught", "0 of 40"]] },
        callout: { kind: "warn", text: "A score quoted without its baseline tells you nothing." },
        changes: ["+ Baseline: 160 of 200, no lates caught"],
        metrics: { data: "600", beat: "160 of 200", score: "no model", caught: { v: "0 of 40", tone: "red" } },
        focus: ["tst", "lazy", "lates"],
        scene: { ents: { book, trn, val, tst: tag(tst, "40 late, 160 on time", "amber"), lazy: lazy(160, 200, "right on 160"), lates: lates(40, 0, "test pile: none caught", "red") }, links: { d1, d2, d3, z: L("tst", "lazy", { style: "dashed" }) }, flows: [{ route: ["z"], kind: "ping", rate: 0.4 }] },
      },
      {
        short: "Training", chapter: "technique", title: "Training: the model reads 600 orders with their answers",
        body: ["The model starts as a set of numbers that mean nothing. It reads the training pile, compares its guesses with the real answers, and <b>nudges its numbers</b> until the guesses fit. On a logbook this small that takes a moment.", "Afterwards it is right on <b>547 of the 600</b> orders it studied. That number <b>flatters</b>. It has seen every one of those answers, so it proves nothing about new orders."],
        changes: ["+ A trained model", "~ 547 of 600 on orders it has already seen"],
        metrics: { data: "600", beat: "160 of 200", score: { v: "547 of 600, seen", tone: "amber" }, caught: "not yet tested" },
        focus: ["trn", "model", "score"],
        scene: (s) => { delete s.links.z; s.flows = [{ route: ["t1"], kind: "req", rate: 0.9 }]; s.links.t1 = t1; Object.assign(s.ents, { trn: tag(trn, "answers shown", "blue"), tst: tag(tst, "sealed", "amber"), model: tag(model, "learning", "blue"), score: score(547, 600, "547 of 600, seen", "amber"), lates: lates(40, 0, "test pile: not yet tested", "muted") }); return s; },
      },
      {
        short: "Practice tests", chapter: "technique", title: "Practice on the validation pile, as often as you like",
        body: ["Every project has choices to try: which columns, how the courier’s name is written as numbers, how cautious the model should be. Each choice gives a slightly different model.", "The <b>validation pile</b> is where they are compared. This model gets <b>180 of its 200</b> orders right. Because the pile is used again and again to pick a winner, its score slowly becomes <b>flattering too</b>. That is why a third pile exists."],
        changes: ["+ 180 of 200 on the validation pile", "~ Used many times, so not the final word"],
        metrics: { data: "600", beat: "160 of 200", score: { v: "180 of 200, practice", tone: "amber" }, caught: "not yet tested" },
        focus: ["val", "model", "score"],
        scene: (s) => { s.links.v1 = v1; s.flows = [{ route: ["v1"], kind: "ping", rate: 0.6 }]; Object.assign(s.ents, { trn, val: tag(val, "practice tests", "violet"), model: tag(model, "180 of 200", "violet"), score: score(180, 200, "180 of 200, practice", "violet") }); return s; },
      },
      {
        short: "The mock exam", chapter: "solution", title: "Open the test pile once",
        body: ["With every choice made, the envelope is opened. On 200 orders it has never seen and nothing was chosen on, the model is right on <b>184</b>. The baseline was 160.", "Of the 40 late orders it <b>catches 29</b> and misses 11. It also sends <b>5 needless warnings</b> to customers whose parcels arrive on time. Those three numbers say more than the 184 does."],
        table: { head: ["Test pile", "The model", "Always “on time”"], rows: [["right", "184 of 200", "160 of 200"], ["late orders caught", "29 of 40", "none"], ["needless warnings", "5", "none"]] },
        callout: { kind: "tip", text: "Once you change anything because of the test score, the test pile has become a practice pile." },
        changes: ["+ 184 of 200 on unseen orders", "+ 29 of 40 lates caught, 5 needless warnings"],
        metrics: { data: "600", beat: "160 of 200", score: { v: "184 of 200", tone: "green" }, caught: { v: "29 of 40", tone: "green" } },
        focus: ["tst", "model", "score", "lazy", "lates"],
        scene: (s) => { delete s.links.v1; s.links.e1 = e1; s.flows = [{ route: ["e1"], kind: "ping", rate: 0.6 }]; Object.assign(s.ents, { val, tst: tag(tst, "opened once", "green"), model: tag(model, "184 of 200", "green"), score: score(184, 200, "184 of 200", "green"), lazy: lazy(160, 200, "160 of 200"), lates: lates(40, 29, "test pile: 29 caught, 11 missed", "green") }); return s; },
      },
      {
        short: "The warning line", chapter: "tradeoff", title: "Decide how sure the model must be before it warns",
        body: ["The model gives each order a chance of being late. So far it warned above 50 in 100. A missed late order costs the shop about ten minutes on the phone. A needless warning costs about two.", "At those prices the cheapest line is <b>23 in 100</b>. The model now catches 37 of the 40 lates and sends 16 needless warnings: <b>62 minutes</b> lost in place of 120. It is right on 181 orders, three fewer than before, and the shop is better off."],
        table: { head: ["", "Line at 50", "Line at 23"], rows: [["late orders missed", "11", "3"], ["needless warnings", "5", "16"], ["minutes lost", "120", "62"], ["right", "184", "181"]] },
        callout: { kind: "idea", text: "The model did not change. Only the decision made with its answer did." },
        changes: ["~ Warning line moved from 50 to 23", "~ 37 of 40 lates caught, 16 needless warnings"],
        metrics: { data: "600", beat: "160 of 200", score: { v: "181 of 200", tone: "green" }, caught: { v: "37 of 40", tone: "green" } },
        focus: ["model", "lates", "minutes"],
        scene: (s) => { s.flows = [{ route: ["e1"], kind: "ping", rate: 0.4 }]; Object.assign(s.ents, { model: tag(model, "warn above 23 in 100", "violet"), score: score(181, 200, "181 of 200", "green"), lates: lates(40, 37, "test pile: 37 caught, 3 missed", "green"), minutes: minutes(62, 120, "62, was 120") }); return s; },
      },
      {
        short: "Next month", chapter: "solution", title: "Switch it on: the real exam is next month",
        body: ["The warning goes onto the order page. Over the next 1,000 real orders, 200 run late, and the model warns the customer in time for <b>166 of them</b>. It also worries 104 customers for nothing. It is right on <b>862 orders</b> against 800 for the baseline.", "Left at the half-way line it would have been right on 904 and caught only 139. More right answers, and <b>132 more minutes</b> lost: 680 against 548."],
        table: { head: ["Next month", "Line at 23", "Half-way line"], rows: [["right", "862", "904"], ["late orders warned", "166 of 200", "139 of 200"], ["minutes lost", "548", "680"]] },
        changes: ["+ A warning on the order page", "+ 166 of 200 lates caught next month"],
        metrics: { data: "600", beat: "800 of 1,000", score: { v: "862 of 1,000", tone: "green" }, caught: { v: "166 of 200", tone: "green" } },
        focus: ["model", "page", "lates", "minutes"],
        scene: (s) => { s.links = { d1, d2, d3, t1, e1, out }; s.flows = [{ route: ["out"], kind: "res", rate: 0.6 }]; Object.assign(s.ents, { team, tst: tag(tst, "opened once", "green"), model: tag(model, "live", "green"), score: score(862, 1000, "862 of 1,000", "green"), lazy: lazy(800, 1000, "800 of 1,000"), lates: lates(200, 166, "next month: 166 of 200 warned", "green"), minutes: minutes(548, 680, "548, not 680"), page: tag(page, "“may be late”", "green") }); return s; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Write the <b>question</b> first: the row, the label, the columns known in time, and what the answer is for.", "Deal <b>three piles</b>: one to learn from, one for practice tests, one opened once.", "Set the <b>baseline</b> before training: here 160 of 200 for always saying “on time”.", "Trust only the score on <b>unseen orders</b>: 184 of 200, not 547 of 600.", "Place the <b>warning line</b> by what each mistake costs, not at half-way by habit."],
        callout: { kind: "next", text: "The model is live, and the world keeps changing. The walk on the Ship and watch tab follows it through drift, week by week." },
        metrics: { data: "600", beat: "800 of 1,000", score: { v: "862 of 1,000", tone: "green" }, caught: { v: "166 of 200", tone: "green" } },
        frame: "all",
        scene: (s) => { s.flows = [{ route: ["d1"], kind: "write", rate: 0.3 }, { route: ["t1"], kind: "req", rate: 0.4 }, { route: ["out"], kind: "res", rate: 0.5 }]; Object.assign(s.ents, { book, trn, val, tst, model, page, lates: lates(200, 166, "166 of 200 warned", "green") }); return s; },
      },
    ],
    page: "ml", pane: "mlstart",
  };
})();
