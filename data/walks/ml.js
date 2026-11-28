/* Walkthrough on the start tab: the shop’s late-delivery project, from the first complaint to a live warning. Its numbers are the ones the page’s simulations compute. */
(window.WALKS = window.WALKS || {}).ml = (function () {
  const team = { type: "person", x: -14, y: 12, label: "The team", tint: "sand" };
  const book = { type: "db", x: -8, y: 6, label: "The logbook", tint: "sand" };
  const trn = { type: "db", x: -11, y: -11, label: "Training pile", tint: "blue", s: 0.9 };
  const val = { type: "db", x: -1, y: -1, label: "Validation pile", tint: "violet", s: 0.75 };
  const tst = { type: "db", x: 9, y: 9, label: "Test pile", tint: "amber", s: 0.75 };
  const model = { type: "model", x: 2, y: -14, label: "The model", tint: "teal" };
  const lazy = { type: "block", x: 14, y: -2, label: "Always “on time”", glyph: "lazy", tint: "slate", s: 0.8 };
  const page = { type: "phone", x: 14, y: -16, label: "The order page", tint: "green" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const tag = (e, text, tone) => Object.assign({}, e, { tags: [{ text, tone }] });
  const board = (lines, title, at) => Object.assign({ type: "panel", x: -1, y: -1, dx: -71, dy: -50, title, lines }, at || {});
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
        body: ["A small online shop keeps a logbook of every order: how far it travelled, which courier took it, the weather forecast, the weekday, the weight, and whether it arrived late. Of the last 1,000 orders, 200 were late.", "Customers do not mind a late parcel as much as a surprise. The team wants the order page to say “this one may be late” at the moment of ordering. Nobody on the team can write the rule for that."],
        metrics: { data: "1,000", beat: "not set", score: "no model", caught: { v: 0, tone: "red" } },
        scene: { ents: { team, book: tag(book, "1,000 orders, 200 late", "amber"), page: tag(page, "no warning", "muted") }, links: {}, flows: [] },
      },
      {
        short: "The question", chapter: "technique", title: "Write the question down before touching the data",
        body: ["Four decisions come first. One row is one order. The answer to predict, the label, is “late”: arrived after the promised day. The facts allowed are the five known when the order is placed. The prediction will be used for one thing, a line on the order page.", "That third decision matters most. A fact written down after the parcel arrives, such as how late it was signed for, would give the answer away."],
        callout: { kind: "idea", text: "A project fails more often on a vague question than on a weak method." },
        changes: ["+ One row is one order", "+ The label: late, yes or no", "+ Five columns known at order time"],
        metrics: { data: "1,000", beat: "not set", score: "no model", caught: { v: 0, tone: "red" } },
        scene: { ents: { team, book: tag(book, "label: late?", "violet"), q: board(["distance", "courier", "weather forecast", "weekday", "parcel weight"], "known at order time"), page: tag(page, "no warning", "muted") }, links: {}, flows: [] },
      },
      {
        short: "Three piles", chapter: "technique", title: "Shuffle, then deal the logbook into three piles",
        body: ["The team shuffles the 1,000 orders and deals them out. 600 go to the training pile, the only orders the model will ever learn from. 200 go to the validation pile for practice tests. 200 go to the test pile, which is sealed.", "Each pile keeps the same mix: 120 late orders in the first, 40 in each of the others. Shuffling first matters. Dealing by date would put all of December in one pile."],
        changes: ["+ Training pile: 600 orders", "+ Validation pile: 200 orders", "+ Test pile: 200 orders, sealed"],
        metrics: { data: "600", beat: "not set", score: "no model", caught: { v: 0, tone: "red" } },
        scene: { ents: { book, trn: tag(trn, "600", "blue"), val: tag(val, "200", "violet"), tst: tag(tst, "200, sealed", "amber") }, links: { d1, d2, d3 }, flows: [{ route: ["d1"], kind: "write", rate: 0.7 }, { route: ["d2"], kind: "write", rate: 0.3 }, { route: ["d3"], kind: "write", rate: 0.3 }] },
      },
      {
        short: "Score to beat", chapter: "insight", title: "Set the score to beat before there is a model",
        body: ["What does the laziest possible answer score? Say “on time” for every order and you are right whenever an order is on time. In the test pile that is 160 orders out of 200.", "So 80% is not a good score here. It is the score of doing nothing, and it catches no late order at all. The model has to beat 160, and it has to catch lates."],
        callout: { kind: "warn", text: "A score quoted without its baseline tells you nothing." },
        changes: ["+ Baseline: 160 of 200, no lates caught"],
        metrics: { data: "600", beat: "160 of 200", score: "no model", caught: { v: "0 of 40", tone: "red" } },
        scene: { ents: { book, trn, val, tst: tag(tst, "40 late, 160 on time", "amber"), lazy: tag(lazy, "right on 160", "muted") }, links: { d1, d2, d3, z: L("tst", "lazy", { style: "dashed" }) }, flows: [{ route: ["z"], kind: "ping", rate: 0.4 }] },
      },
      {
        short: "Training", chapter: "technique", title: "Training: the model reads 600 orders with their answers",
        body: ["The model starts as a set of numbers that mean nothing. It reads the training pile, compares its guesses with the real answers, and nudges its numbers until the guesses fit. On a logbook this small that takes a moment.", "Afterwards it is right on 547 of the 600 orders it studied. That number flatters. It has seen every one of those answers, so it proves nothing about new orders."],
        changes: ["+ A trained model", "~ 547 of 600 on orders it has already seen"],
        metrics: { data: "600", beat: "160 of 200", score: { v: "547 of 600, seen", tone: "amber" }, caught: "not yet tested" },
        scene: { ents: { trn: tag(trn, "answers shown", "blue"), val, tst: tag(tst, "sealed", "amber"), model: tag(model, "learning", "blue"), lazy }, links: { t1 }, flows: [{ route: ["t1"], kind: "req", rate: 0.9 }] },
      },
      {
        short: "Practice tests", chapter: "technique", title: "Practice on the validation pile, as often as you like",
        body: ["Every project has choices to try: which columns, how the courier’s name is written as numbers, how cautious the model should be. Each choice gives a slightly different model.", "The validation pile is where they are compared. This model gets 180 of its 200 orders right. Because the pile is used again and again to pick a winner, its score slowly becomes flattering too. That is why a third pile exists."],
        changes: ["+ 180 of 200 on the validation pile", "~ Used many times, so not the final word"],
        metrics: { data: "600", beat: "160 of 200", score: { v: "180 of 200, practice", tone: "amber" }, caught: "not yet tested" },
        scene: { ents: { trn, val: tag(val, "practice tests", "violet"), tst: tag(tst, "sealed", "amber"), model: tag(model, "180 of 200", "violet"), lazy }, links: { t1, v1 }, flows: [{ route: ["v1"], kind: "ping", rate: 0.6 }] },
      },
      {
        short: "The mock exam", chapter: "solution", title: "Open the test pile once",
        body: ["With every choice made, the envelope is opened. On 200 orders it has never seen and nothing was chosen on, the model is right on 184. The baseline was 160.", "Of the 40 late orders it catches 29 and misses 11. It also sends 5 needless warnings to customers whose parcels arrive on time. Those three numbers say more than the 184 does."],
        callout: { kind: "tip", text: "Once you change anything because of the test score, the test pile has become a practice pile." },
        changes: ["+ 184 of 200 on unseen orders", "+ 29 of 40 lates caught, 5 needless warnings"],
        metrics: { data: "600", beat: "160 of 200", score: { v: "184 of 200", tone: "green" }, caught: { v: "29 of 40", tone: "green" } },
        scene: { ents: { trn, val, tst: tag(tst, "opened once", "green"), model: tag(model, "184 of 200", "green"), lazy: tag(lazy, "160 of 200", "muted") }, links: { t1, e1 }, flows: [{ route: ["e1"], kind: "ping", rate: 0.6 }] },
      },
      {
        short: "The warning line", chapter: "tradeoff", title: "Decide how sure the model must be before it warns",
        body: ["The model gives each order a chance of being late. So far it warned above 50 in 100. A missed late order costs the shop about ten minutes on the phone. A needless warning costs about two.", "At those prices the cheapest line is 23 in 100. The model now catches 37 of the 40 lates and sends 16 needless warnings: 62 minutes lost in place of 120. It is right on 181 orders, three fewer than before, and the shop is better off."],
        callout: { kind: "idea", text: "The model did not change. Only the decision made with its answer did." },
        changes: ["~ Warning line moved from 50 to 23", "~ 37 of 40 lates caught, 16 needless warnings"],
        metrics: { data: "600", beat: "160 of 200", score: { v: "181 of 200", tone: "green" }, caught: { v: "37 of 40", tone: "green" } },
        scene: { ents: { tst: tag(tst, "opened once", "green"), model: tag(model, "warn above 23 in 100", "violet"), lazy, costs: board(["at 50:  11 missed,  5 needless", "        120 minutes", "at 23:   3 missed, 16 needless", "         62 minutes"], "what mistakes cost", { x: -8, y: 6, dx: -80, dy: -60 }) }, links: { e1 }, flows: [{ route: ["e1"], kind: "ping", rate: 0.4 }] },
      },
      {
        short: "Next month", chapter: "solution", title: "Switch it on: the real exam is next month",
        body: ["The warning goes onto the order page. Over the next 1,000 real orders, 200 run late, and the model warns the customer in time for 166 of them. It also worries 104 customers for nothing. It is right on 862 orders against 800 for the baseline.", "Left at the half-way line it would have been right on 904 and caught only 139. More right answers, and 132 more minutes lost: 680 against 548."],
        changes: ["+ A warning on the order page", "+ 166 of 200 lates caught next month"],
        metrics: { data: "600", beat: "800 of 1,000", score: { v: "862 of 1,000", tone: "green" }, caught: { v: "166 of 200", tone: "green" } },
        scene: { ents: { team, model: tag(model, "live", "green"), lazy: tag(lazy, "800 of 1,000", "muted"), page: tag(page, "“may be late”", "green") }, links: { out }, flows: [{ route: ["out"], kind: "res", rate: 0.6 }] },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Write the <b>question</b> first: the row, the label, the columns known in time, and what the answer is for.", "Deal <b>three piles</b>: one to learn from, one for practice tests, one opened once.", "Set the <b>baseline</b> before training: here 160 of 200 for always saying “on time”.", "Trust only the score on <b>unseen orders</b>: 184 of 200, not 547 of 600.", "Place the <b>warning line</b> by what each mistake costs, not at half-way by habit."],
        callout: { kind: "next", text: "The model is live, and the world keeps changing. The walk on the Ship and watch tab follows it through drift, week by week." },
        metrics: { data: "600", beat: "800 of 1,000", score: { v: "862 of 1,000", tone: "green" }, caught: { v: "166 of 200", tone: "green" } },
      },
    ],
    page: "ml", pane: "mlstart",
  };
})();
