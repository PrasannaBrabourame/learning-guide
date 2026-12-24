/* Walkthrough on the Test it honestly tab: the logbook dealt into 600, 200 and 200; the best of 40 settings chosen on the
   test pile reports 92.5% and delivers 87.8%, while a choice on the validation pile reports 89.5% and delivers 90.1%; the
   lazy "on time" answer scores 814 (978 when lates are rare); one split of 200 orders swings from 85.0% to 97.5%, five turns
   from 87.0% to 90.0%. Every figure is the tab's own model. */
(window.WALKS = window.WALKS || {})["ml-mltest"] = (function () {
  /* three piles: one block per 100 orders */
  const pile = (x, y, n, tint, label, tag, tone) => ({ type: "stack", x, y, n, max: n, s: 1.1, tint, label, tags: tag ? [{ text: tag, tone }] : [] });
  const train = pile(-14, -2, 6, "blue", "Training: 600"), val = pile(-9, -7, 2, "amber", "Validation: 200"), test = (tag, tone) => pile(-4, -12, 2, "violet", "Test: 200", tag || "locked", tone || "violet");
  /* forty small models with different settings; the one kept is lit */
  const settings = (kept, tone) => ({ type: "cells", x: 3, y: -1, n: 40, cols: 8, s: 0.85, label: "40 settings tried",
    fill: Array.from({ length: 40 }, (_, i) => (i + 1 === kept ? (tone === "red" ? "red" : "green") : "slate")), tags: kept ? [{ text: "kept: setting " + kept, tone: tone || "green", dy: -8 }] : [] });
  const bar = (x, y, v, max, tint, label, tag, tone) => ({ type: "bar", x, y, v, max, ghost: true, w: 1.3, tint, label, tags: [{ text: tag, tone }] });
  const reported = (pct, tone) => bar(10, -10, pct, 100, tone === "red" ? "red" : "violet", "Score you report", pct.toFixed(1) + "%", tone || "violet");
  const real = (pct, tone) => bar(15, -6, pct, 100, tone === "red" ? "red" : "green", "Next month", pct.toFixed(1) + "%", tone || "green");
  /* the laziest answer against the model, on 1,000 new orders */
  const lazy = (v) => bar(8, 4, v, 1000, "slate", "Always “on time”", v + " right", "muted");
  const mod = (v, tone) => bar(14, 4, v, 1000, "blue", "The model", v + " right", tone || "blue");
  const caught = (v, of, tone) => bar(20, 4, v, of, tone === "red" ? "red" : "amber", "Lates caught", v + " of " + of, tone || "amber");
  /* six runs of the same test: one split, or five turns each */
  const SPLIT = [85.0, 85.0, 95.0, 97.5, 92.5, 87.5], TURNS = [89.0, 88.5, 89.0, 89.5, 87.0, 90.0];
  const runs = (vals, tint) => Object.fromEntries(vals.map((v, i) => ["r" + i, { type: "bar", x: -15 + i * 1.6, y: 11, v, max: 100, h: 64, w: 0.75, tint }]));
  const room = (label) => ({ type: "zone", x: -17, y: 9, w: 11, d: 4.5, label, labelAt: "front", tint: "slate" });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  return {
    title: "Three piles, and one of them is locked",
    summary: "A model's score on the orders it learned from says almost nothing. Deal the logbook into three piles, watch a peeked-at test pile flatter a model, beat the laziest answer first, and take turns when there are only 200 orders.",
    plain: "the only score that matters is on orders the model has never seen, so some are kept back. The logbook is dealt into three piles: one to learn from, one for practice tests while choosing settings, and one locked away for the final score. This walk shows what peeking at the locked pile costs, why every score needs the lazy answer beside it, and how taking turns steadies a score from a small logbook.",
    reallife: "A cookery competition. The chefs practise on their own dishes, ask friends to taste while they adjust, and the judges set a dish nobody has cooked before. A chef who saw the judges’ dish in advance has proved nothing.",
    startby: "Press Next to deal the three piles, then watch the two score bars part company when the test pile does the choosing. Arrow keys work too.",
    terms: [
      ["model", "what learning produces: a set of numbers that turns an order's details into a prediction"],
      ["training pile", "the 600 orders the model adjusts itself to fit"],
      ["validation pile", "200 orders used for practice tests while choosing between settings"],
      ["test pile", "200 orders meant to be used once, for the final score"],
      ["setting", "a choice made before learning starts, such as which columns to use; engineers call it a hyperparameter"],
      ["peeking", "using the test pile to make a choice, which turns it into a practice test"],
      ["score you report", "the test-pile score of the model you kept"],
      ["next month", "what that model gets on next month's 1,000 orders, which nothing was chosen on"],
      ["baseline", "the score of the laziest possible answer, here saying “on time” every time"],
      ["accuracy", "the share of orders the answer got right"],
      ["lates caught", "late orders that were given a warning; the share caught is called recall"],
      ["imbalance", "one answer being far more common than the other, as when only 2 orders in 100 are late"],
      ["split", "one way of dealing the logbook into a part to learn from and a part to test on"],
      ["fold", "one of the equal parts the logbook is cut into; each takes one turn as the test"],
      ["cross-validation", "testing on every fold in turn and averaging the scores"],
      ["spread", "the gap between the lowest and highest score seen"],
    ],
    metrics: [{ k: "rep", label: "Score you report" }, { k: "real", label: "Next month" }, { k: "note", label: "What it means" }],
    legend: [{ kind: "req", label: "orders being dealt or scored" }, { kind: "bad", label: "a peek at the test pile" }],
    goals: [
      { text: "What each of the three piles is for", step: 1 },
      { text: "Why choosing on the test pile flatters the score", step: 2 },
      { text: "Why every score needs the lazy answer beside it", step: 5 },
      { text: "How taking turns steadies a small logbook's score", step: 7 },
    ],
    steps: [
      {
        short: "Three piles", chapter: "concept", title: "Deal the logbook into three piles",
        body: ["A model's score on the orders it learned from says almost nothing: it has seen those answers. So the logbook is dealt into <b>three piles</b>.", "The model learns from the first. The second is for practice tests while you try settings. The third is <b>locked away</b> and opened once, at the end."],
        table: { head: ["Pile", "Used for"], rows: [["Training, 600", "the model fits itself to these: past papers, answers included"], ["Validation, 200", "choosing between settings: practice tests"], ["Test, 200", "one final score: the sealed mock exam"]] },
        metrics: { rep: null, real: null, note: "nothing scored yet" },
        focus: ["train", "val", "test"],
        scene: { ents: { train, val, test: test() }, links: {}, flows: [] },
      },
      {
        short: "Peeking", chapter: "problem", title: "Best of 40, chosen on the test pile",
        body: ["Try 40 small models with different settings and keep the one that scores best <b>on the test pile</b>. Setting 11 wins with 92.5%, and that is the number you would report.", "Next month it scores <b>87.8%</b>. The missing 4.7 points were luck: among 40 settings, one is sure to suit these particular 200 orders."],
        callout: { kind: "warn", text: "Sitting the mock exam forty times and reporting your best mark. Each sitting is honest; the best of forty is partly luck." },
        changes: ["+ 40 settings tried", "- Reported 92.5%, next month 87.8%"],
        metrics: { rep: { v: "92.5%", tone: "red" }, real: { v: "87.8%", tone: "red" }, note: "4.7 points of luck" },
        focus: ["test", "settings", "reported", "real"],
        scene: (p) => { Object.assign(p.ents, { test: test("opened 40 times", "red"), settings: settings(11, "red"), reported: reported(92.5, "red"), real: real(87.8, "red") });
          p.links.k = L("test", "settings", { style: "red" }); p.flows = [{ route: ["k"], kind: "bad", label: "peek", rate: 0.4, speed: 45, max: 1 }]; return p; },
      },
      {
        short: "Validation", chapter: "solution", title: "Choose on the validation pile, open the test once",
        body: ["Let the <b>validation pile</b> run the practice tests. Setting 2 wins them. The test pile, opened once, says 89.5%, and next month says <b>90.1%</b>.", "A smaller promise and a better model. The test pile kept its one job: an honest final score."],
        table: { head: ["Chosen on", "Reported", "Next month"], rows: [["one setting, no choosing", "82.0%", "82.7%"], ["the test pile, best of 40", "92.5%", "87.8%"], ["the validation pile", "89.5%", "90.1%"]] },
        changes: ["~ The chooser: test pile, then validation pile", "~ Next month: 87.8%, then 90.1%"],
        metrics: { rep: "89.5%", real: { v: "90.1%", tone: "green" }, note: "0.6 points apart" },
        focus: ["val", "settings", "reported", "real"],
        scene: (p) => { Object.assign(p.ents, { test: test("opened once", "green"), settings: settings(2), reported: reported(89.5), real: real(90.1) });
          p.links.k = L("val", "settings"); p.flows = [{ route: ["k"], kind: "req", label: "practice tests", rate: 0.4, speed: 45, max: 1 }]; return p; },
      },
      {
        short: "Lazy answer", chapter: "concept", title: "Beat the laziest answer first",
        body: ["Saying “on time” for every order needs no model at all. When 20 orders in 100 are late, that lazy answer is right <b>814</b> times in 1,000.", "The model is right 901 times: 90.1%. It earns only the <b>87 orders</b> above the lazy answer, and catches 128 of the 186 late orders."],
        callout: { kind: "tip", text: "Quote any score beside its baseline, or it means nothing." },
        changes: ["+ The lazy answer: 814 right", "+ The model: 901 right, 128 lates caught"],
        metrics: { rep: "90.1%", real: null, note: "87 more than doing nothing" },
        focus: ["lazy", "mod", "caught"],
        scene: (p) => { delete p.links.k; Object.assign(p.ents, { lazy: lazy(814), mod: mod(901), caught: caught(128, 186) }); p.flows = []; return p; },
      },
      {
        short: "Rare lates", chapter: "tradeoff", title: "When late orders are rare, accuracy goes blind",
        body: ["Now only 2 orders in 100 are late. The lazy answer is right <b>978</b> times in 1,000 and helps nobody. The model scores 98.1%, which looks like no gain at all.", "Yet it catches <b>7 of the 22</b> late orders, where the lazy answer catches none."],
        table: { head: ["Late in 100", "Lazy answer", "Model, lates caught"], rows: [["2", "978", "981, 7 of 22"], ["20", "814", "901, 128 of 186"], ["50", "506", "849, 423 of 494"]] },
        callout: { kind: "warn", text: "With an imbalance like this, accuracy cannot tell a useful model from a useless one. Count the lates caught and the needless warnings." },
        changes: ["~ Late orders: 20 in 100, then 2", "~ The two top bars: almost level"],
        metrics: { rep: "98.1%", real: null, note: { v: "3 more than doing nothing", tone: "red" } },
        focus: ["lazy", "mod", "caught"],
        scene: (p) => { Object.assign(p.ents, { lazy: lazy(978), mod: mod(981, "red"), caught: caught(7, 22, "red") }); return p; },
      },
      {
        short: "One split", chapter: "problem", title: "200 orders, one split: the luck of the deal",
        body: ["A newer shop has only 200 past orders. Hold back 40 for testing and the score depends on <b>which 40</b> you happened to pick.", "Six runs, nothing changed but the deal: 85.0, 85.0, 95.0, 97.5, 92.5 and 87.5%. A spread of <b>12.5 points</b>. A model trained on all 200 really scores 88.3%."],
        callout: { kind: "warn", text: "Report a single split and you report the luck of the deal." },
        changes: ["+ Six runs of one split", "- Spread: 12.5 points"],
        metrics: { rep: "85.0 to 97.5%", real: "88.3%", note: { v: "spread 12.5 points", tone: "red" } },
        focus: ["room", "r0", "r5"],
        scene: (p) => { Object.assign(p.ents, { room: room("One split, six runs: 85.0 to 97.5%") }, runs(SPLIT, "red")); return p; },
      },
      {
        short: "Five turns", chapter: "solution", title: "Take turns: five folds, every order tested once",
        body: ["Cut the 200 orders into <b>five parts</b>. Test on each part in turn while learning from the other four, and average.", "Six runs now say 89.0, 88.5, 89.0, 89.5, 87.0 and 90.0%: a spread of <b>3.0 points</b>, around the real 88.3%. No lucky 40 can decide the result."],
        table: { head: ["Way of testing", "Spread over six runs"], rows: [["one split", "12.5 points"], ["five turns", "3.0 points"], ["ten turns", "2.5 points"]] },
        callout: { kind: "tip", text: "Engineers call this cross-validation. The price is five rounds of training where one split needs one." },
        changes: ["~ Spread: 12.5 points, then 3.0"],
        metrics: { rep: "87.0 to 90.0%", real: "88.3%", note: { v: "spread 3.0 points", tone: "green" } },
        focus: ["room", "r0", "r5"],
        scene: (p) => { Object.assign(p.ents, { room: room("Five turns, six runs: 87.0 to 90.0%") }, runs(TURNS, "green")); return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Deal the logbook into <b>three piles</b>: learn from 600, choose on 200, and open the last 200 once.", "Choosing on the test pile turns it into a practice test: <b>92.5% reported, 87.8% delivered</b>.", "Put every score beside the <b>lazy answer</b>. When lates are rare, count the lates caught.", "With a small logbook, <b>take turns</b>: five folds steady the score from a 12.5-point spread to 3.0."],
        callout: { kind: "next", text: "Below, peek at the test pile yourself, drag how rare a late order is, and run one split against five turns." },
        metrics: { rep: "89.5%", real: "90.1%", note: "chosen honestly" },
        frame: "all",
        scene: (p) => { p.ents.settings.tags = []; return p; },
      },
    ],
  };
})();
