/* Walkthrough on the Learning tab: one rule, from a manager's guess to a line found in a logbook.
   Its numbers are the simulation's below it: a guess of 25 km is right on 787 of 1,000 new orders, logbook A's 50 orders give 42 km and 880,
   and the first 5 orders of logbook B give 17 km and 685. */
(window.WALKS = window.WALKS || {})["ai-learn"] = (function () {
  const boss = { type: "person", x: -15, y: 7, label: "The manager", tint: "sand" };
  const book = { type: "db", x: -11, y: -4, label: "The logbook", tint: "slate" };
  const app = { type: "model", x: -2, y: -2, s: 1.15, label: "The apprentice", glyph: "learn", tint: "orange" };
  const fresh = { type: "crowd", x: 12, y: 4, label: "1,000 new orders", tint: "sand", n: 4 };
  /* the rule is one number, the line in km, so it is drawn as a height that moves */
  const line = (km, tone) => ({ type: "bar", x: 5, y: -7, v: km, max: 80, h: 50, ghost: true, w: 1.3, tint: tone === "red" ? "red" : tone === "amber" ? "amber" : "blue", label: "The rule: late beyond", tags: [{ text: km + " km", tone: tone || "blue" }] });
  /* how many of the 1,000 new orders it gets right, and how many of its own logbook */
  const test = (n, tone, text) => ({ type: "bar", x: 13, y: -5, v: n, max: 1000, ghost: true, w: 1.3, tint: tone === "red" ? "red" : tone === "amber" ? "amber" : "green", label: "Right on 1,000 new orders", tags: [{ text: text || n + " right", tone: tone || "green" }] });
  const inBook = (n, of, tone) => ({ type: "bar", x: -12, y: -11, v: n, max: of, ghost: true, w: 1.2, tint: tone === "red" ? "red" : "slate", label: "Right in the logbook", tags: [{ text: n + " of " + of, tone: tone || "muted" }] });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const tag = (e, text, tone) => Object.assign({}, e, { tags: [{ text, tone }] });
  const g = L("boss", "line", { style: "dashed", label: "a guess", labelAt: 0.8 }), r = L("book", "app"), w = L("app", "line"), t = L("line", "fresh");
  return {
    title: "From a guess to a rule the logbook wrote",
    summary: "A manager guesses which orders will be late, a learner finds a better rule in fifty past orders, and both are marked on a thousand orders neither has seen.",
    plain: "the shop wants to warn customers whose order will be late. The manager guesses a rule. Then the apprentice is given fifty past orders and finds a better one, and both rules are marked on a thousand orders neither has seen. The walk also shows the two ways learning goes wrong: too few examples, and a score taken on the same examples the rule was made from.",
    reallife: "A new driver asking “how early should I leave for the airport?” A colleague guesses. The driver with a year of trip notes looks at which trips were late and finds the leaving time that would have worked most often. Then next month's trips show whether the notes were worth more than the guess.",
    startby: "Press Next to follow one rule from a guess to a line found in the logbook. Arrow keys work too.",
    terms: [
      ["logbook", "the shop's record of past orders: the distance of each, and whether it arrived late"],
      ["example", "one past order with its answer attached"],
      ["label", "the answer attached to an example: here, late or on time"],
      ["the line", "the distance above which the rule says “late”; engineers call it a threshold"],
      ["training", "the machine trying many possible lines on the logbook and keeping the one with the fewest mistakes"],
      ["model", "what training leaves behind: here, a single number, the line"],
      ["new orders", "orders that were never in the logbook, used to mark the rule honestly; engineers call them a test set"],
      ["machine learning", "a program working out its own rule from examples, with nobody writing the rule"],
      ["km", "kilometres, the distance from the depot to the customer"],
      ["overfitting", "a rule that fits the quirks of its few examples and then does worse on new cases"],
    ],
    metrics: [{ k: "rule", label: "The rule" }, { k: "from", label: "Where it came from" }, { k: "book", label: "Right in the logbook" }, { k: "test", label: "Right on 1,000 new orders" }],
    legend: [{ kind: "req", label: "orders being read or marked" }, { kind: "write", label: "a rule being written" }, { kind: "bad", label: "a rule that marks badly" }],
    goals: [
      { text: "What training does, step by step", step: 4 },
      { text: "Why a rule is marked on orders it has not seen", step: 5 },
      { text: "How too few examples mislead a learner", step: 6 },
      { text: "What the learner did not learn", step: 8 },
    ],
    steps: [
      {
        short: "The job", chapter: "problem", title: "Which orders will be late?",
        body: ["The shop wants to send a warning before a late parcel, not an apology after it. For that it needs to say, when the order is placed, whether it is likely to arrive late.", "The one thing known about every order at that moment is how far the customer lives from the depot."],
        metrics: { rule: "none yet", from: null, book: null, test: null },
        focus: ["boss", "fresh"],
        scene: { ents: { boss, fresh: tag(fresh, "late or on time?", "amber") }, links: {}, flows: [] },
      },
      {
        short: "The guess", chapter: "problem", title: "The manager writes a rule from a hunch",
        body: ["The manager has a feeling that the far-away orders are the late ones, and writes a rule: late if the customer is more than 25 km away.", "A thousand new orders arrive and each is checked against what really happened. The rule is right on 787. It is wrong on 213, mostly orders between 25 and 40 km that it warned about and that arrived on time."],
        callout: { kind: "warn", text: "A hunch gives you a rule and no way to know how good it is. The marking on new orders is what tells you." },
        changes: ["+ A hand-written rule: late beyond 25 km", "~ Right on 787 of 1,000 new orders"],
        metrics: { rule: "late beyond 25 km", from: "the manager's hunch", book: "not used", test: { v: "787", tone: "amber" } },
        table: { head: ["The guess: 25 km", "New orders"], rows: [["right", "787"], ["wrong", "213"]] },
        focus: ["line", "test", "fresh"],
        scene: { ents: { boss, line: line(25, "amber"), fresh, test: test(787, "amber") }, links: { g, t }, flows: [{ route: ["t"], rate: 0.5, speed: 70 }] },
      },
      {
        short: "The logbook", chapter: "technique", title: "Fifty past orders, each with its answer",
        body: ["The shop has been writing down every delivery. The apprentice is handed 50 past orders. Each has a distance and a label: late, or on time.", "No rule is handed over. An order with its answer attached is called an example, and the examples are the only teaching the machine gets."],
        changes: ["+ 50 examples: a distance and a label each"],
        metrics: { rule: "none yet", from: "50 past orders", book: null, test: null },
        table: { head: ["Distance", "Label"], rows: [["12 km", "on time"], ["58 km", "late"], ["37 km", "on time"], ["... 47 more", ""]] },
        focus: ["book", "app"],
        scene: { ents: { boss, book: tag(book, "50 orders, labelled", "blue"), app }, links: { r }, flows: [{ route: ["r"], rate: 0.5, speed: 70 }] },
      },
      {
        short: "Training", chapter: "technique", title: "Try every line, keep the one with the fewest mistakes",
        body: ["The apprentice tries a line at 1 km and counts how many of the 50 orders it gets wrong. Then 2 km, then 3, up to 80.", "The fewest mistakes come at 42 km: 46 of the 50 orders right. That number, 42, is the whole of what it learned. Engineers call what is left behind a model."],
        callout: { kind: "idea", text: "Training is trial and counting. There is no insight in it: the machine keeps whatever scored best on the examples." },
        changes: ["+ 80 lines tried, one kept", "+ The model: one number, 42"],
        metrics: { rule: "late beyond 42 km", from: "training on 50 orders", book: { v: "46 of 50", tone: "green" }, test: "not marked yet" },
        table: { head: ["Three of the 80 tries", "Right in the logbook"], rows: [["25 km", "36 of 50"], ["42 km", "46 of 50"], ["60 km", "34 of 50"]] },
        focus: ["book", "app", "line", "inBook"],
        scene: { ents: { boss, book, app: tag(app, "tries 80 lines", "blue"), line: line(42, "green"), inBook: inBook(46, 50) }, links: { r, w }, flows: [{ route: ["r", "w"], kind: "write", rate: 0.5, speed: 70 }] },
      },
      {
        short: "The test", chapter: "solution", title: "Mark it on orders it has never seen",
        body: ["The learned line is checked on the same 1,000 new orders as the guess. It is right on 880, against 787.", "In its own logbook it scored 46 of 50, which is 92 in 100. On new orders it scores 88 in 100. The logbook score is always the flattering one, because the line was chosen to fit those very orders."],
        callout: { kind: "tip", text: "Quote the score on new orders, never the score on the examples the rule was made from." },
        changes: ["+ Right on 880 of 1,000 new orders", "~ 93 more right than the guess", "- The logbook score flattered it: 92 in 100 against 88"],
        metrics: { rule: "late beyond 42 km", from: "training on 50 orders", book: "46 of 50", test: { v: "880", tone: "green" } },
        table: { head: ["", "Right"], rows: [["the guess, 25 km, on new orders", "787 of 1,000"], ["the learned line, 42 km, on new orders", "880 of 1,000"], ["the learned line, in its own logbook", "46 of 50"]] },
        focus: ["line", "test", "fresh"],
        scene: { ents: { boss, book, app, line: line(42, "green"), inBook: inBook(46, 50), fresh, test: test(880, "green", "880, against 787") }, links: { r, w, t }, flows: [{ route: ["t"], rate: 0.6, speed: 70 }] },
      },
      {
        short: "Too few", chapter: "tradeoff", title: "Five orders are not enough",
        body: ["Another week, another logbook, and this time only its first 5 orders. One short trip happened to run late, so the apprentice draws its line at 17 km. It scores 4 of 5 in the logbook.", "On the 1,000 new orders that line is right on 685, worse than the manager's guess. Given the first 10 orders, the line moves to 38 km and scores 880."],
        callout: { kind: "warn", text: "A learner trusts its examples completely. With too few, it learns the accidents in them. This is called overfitting." },
        changes: ["- 5 orders: a line at 17 km, right on 685", "+ 10 orders: a line at 38 km, right on 880"],
        metrics: { rule: "late beyond 17 km", from: "training on 5 orders", book: "4 of 5", test: { v: "685", tone: "red" } },
        table: { head: ["On 1,000 new orders", "Line", "Right"], rows: [["5 orders", "17 km", "685"], ["the guess", "25 km", "787"], ["10 orders", "38 km", "880"]] },
        focus: ["book", "line", "test"],
        scene: { ents: { boss, book: tag(book, "only 5 orders", "red"), app, line: line(17, "red"), inBook: inBook(4, 5, "red"), fresh, test: test(685, "red") }, links: { r, w, t }, flows: [{ route: ["r", "w", "t"], kind: "bad", rate: 0.5, speed: 70 }] },
      },
      {
        short: "The ceiling", chapter: "tradeoff", title: "More orders stop helping at about 88 in 100",
        body: ["With 400 orders the line is still at 42 km and still right on 880. The best line anyone could draw scores 885. More examples of the same kind will not move it.", "Distance is not the whole story. Some near orders are late because of traffic, and some far ones arrive early. To do better the logbook needs more columns, such as the day and the weather."],
        callout: { kind: "idea", text: "When more examples stop helping, the machine needs more to look at, not more of the same. The machine learning lab picks up from here." },
        changes: ["~ 50 orders: 880. 400 orders: 880", "- One column cannot get past 885"],
        metrics: { rule: "late beyond 42 km", from: "training on 400 orders", book: "357 of 400", test: { v: "880", tone: "amber" } },
        table: { head: ["Orders", "Line", "New orders"], rows: [["50", "42 km", "880"], ["400", "42 km", "880"], ["best possible", "", "885"]] },
        focus: ["book", "inBook", "test"],
        scene: { ents: { boss, book: tag(book, "400 orders", "blue"), app, line: line(42, "green"), inBook: inBook(357, 400), fresh, test: test(880, "amber", "880; the best line, 885") }, links: { r, w, t }, flows: [{ route: ["r", "w", "t"], rate: 0.5, speed: 70 }] },
      },
      {
        short: "No why", chapter: "insight", title: "It found a number, not a reason",
        body: ["The apprentice does not know what a van is, or why far orders run late. It found that 42 split the logbook best.", "If the shop opens a second depot, far from one may be near to the other. The line goes on saying 42, with the same confidence, until someone trains it again on orders from the new arrangement."],
        callout: { kind: "warn", text: "A learned rule describes the world its examples came from. When that world changes, the rule goes out of date and gives no warning." },
        changes: ["- No reason is stored, only the number", "~ When the world changes, train again"],
        metrics: { rule: "late beyond 42 km", from: "the old logbook", book: "46 of 50", test: { v: "unknown after a change", tone: "amber" } },
        focus: ["book", "app", "line", "fresh"],
        scene: { ents: { boss, book: tag(book, "last year's orders", "amber"), app, line: line(42, "amber"), fresh: tag(fresh, "a second depot now", "amber"), test: test(880, "amber", "unknown after a change") }, links: { r, w, t: L("line", "fresh", { style: "dashed" }) }, flows: [] },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["<b>Machine learning</b>: the rule comes out of examples, and nobody writes it.", "An <b>example</b> is a past case with its <b>label</b>, the answer, attached.", "<b>Training</b> tries many rules on the examples and keeps the one with the fewest mistakes. What is kept is the <b>model</b>.", "Mark the model on <b>new orders</b>. The score on its own examples flatters it.", "Too few examples teach it accidents. More columns help where more rows have stopped helping.", "It learns a pattern, not a reason, and the pattern goes out of date."],
        callout: { kind: "next", text: "The simulation below puts your own guess against the learned line, with three logbooks and seven sizes to try." },
        frame: "all",
        metrics: { rule: "late beyond 42 km", from: "training on 50 orders", book: "46 of 50", test: { v: "880", tone: "green" } },
      },
    ],
    page: "ai", pane: "ailearn",
  };
})();
