/* Walkthrough on the ship tab: twelve weeks after launch, a fourth courier joins and the frozen model slides. Its numbers are the drift simulation’s. */
(window.WALKS = window.WALKS || {})["ml-drift"] = (function () {
  const orders = { type: "crowd", x: -18, y: 6, label: "This week’s orders", tint: "sand", n: 4 };
  const model = { type: "model", x: -6, y: -2, label: "The model", tint: "teal" };
  const known = { type: "block", x: 8, y: -12, label: "Kestrel, Robin, Heron", glyph: "3", tint: "blue" };
  const mag = { type: "block", x: 10, y: 6, label: "Magpie", glyph: "new", tint: "orange" };
  const watch = { type: "block", x: 23, y: -4, label: "The weekly score", glyph: "watch", tint: "amber", s: 0.8 };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const tag = (e, text, tone) => Object.assign({}, e, { tags: [{ text, tone }] });
  const board = (lines, title) => ({ type: "panel", x: -6, y: -2, dx: -70, dy: 55, title, lines });
  const c = L("orders", "model"), a = L("model", "known"), b = L("model", "mag"), w1 = L("known", "watch", { style: "dashed" }), w2 = L("mag", "watch", { style: "dashed" });
  return {
    title: "After launch, the world moves and the model stands still",
    summary: "Follow the late-delivery model for twelve weeks after launch, as a new courier joins, the weekly score slides, an alert fires and the model is taught again.",
    plain: "this walk follows the shop for twelve weeks after the warning goes live. For four weeks the score holds. Then the shop signs a fourth courier, Magpie, that the model has never seen, and the weekly score slides while every dashboard for the website stays green. The walk shows what catches the slide and what repairs it. Its numbers are the drift simulation’s.",
    reallife: "A road map printed last year. It is exactly as accurate as the day it was printed. The roads are what changed, and the map cannot know.",
    startby: "Press Next to follow the model week by week after launch. Arrow keys work too.",
    terms: [
      ["model", "what learning produced: a set of numbers that turns an order’s details into a chance of being late"],
      ["drift", "the world changing after launch, so the pattern the model learned stops fitting"],
      ["weekly score", "the share of last week’s orders the model called correctly, counted once the parcels have arrived"],
      ["baseline", "the score of the laziest possible answer, here saying “on time” every time"],
      ["alert", "an alarm that fires when a number, such as the weekly score, crosses a line"],
      ["retrain", "let the model learn again, from recent orders"],
      ["lates caught", "late orders that were given a warning"],
    ],
    metrics: [{ k: "week", label: "Week after launch" }, { k: "score", label: "Weekly score" }, { k: "mag", label: "Orders with Magpie" }, { k: "caught", label: "Lates caught" }],
    legend: [{ kind: "req", label: "orders the model judges well" }, { kind: "bad", label: "orders it misjudges" }, { kind: "ping", label: "arrival times reaching the score" }],
    goals: [
      { text: "Why a model can get worse with nobody touching it", step: 2 },
      { text: "Why no ordinary dashboard notices", step: 4 },
      { text: "What an alert on the weekly score catches", step: 5 },
      { text: "What retraining on recent orders repairs", step: 6 },
    ],
    steps: [
      {
        short: "Launch", chapter: "solution", title: "Weeks 1 to 4: the model does what the test promised",
        body: ["The model goes live and judges 250 orders a week. In week 1 it is right on 225 of them, a weekly score of 90.0%. Always saying “on time” would have scored 79.6%.", "Weeks 2, 3 and 4 each come in at 89.6%. The world looks like the logbook, so the pattern the model learned still fits."],
        metrics: { week: "1 to 4", score: { v: "90.0%", tone: "green" }, mag: "0 of 250", caught: "35 of 51" },
        scene: { ents: { orders, model: tag(model, "trained on the logbook", "muted"), known: tag(known, "all 250 orders", "green"), watch: tag(watch, "90.0%", "green") }, links: { c, a, w1 }, flows: [{ route: ["c", "a"], kind: "req", rate: 0.7 }, { route: ["w1"], kind: "ping", rate: 0.3 }] },
      },
      {
        short: "Week 5", chapter: "problem", title: "Week 5: the shop signs a fourth courier",
        body: ["Magpie is cheaper, so the shop starts giving it orders: 28 of the 250 in week 5. Magpie is also slower than any courier in the logbook. About half of its parcels arrive late.", "The model has no number for a name it has never seen. It quietly treats every Magpie order like one from Kestrel, the most reliable courier it knows. The weekly score dips to 86.0%."],
        callout: { kind: "warn", text: "Nobody changed the model. The world changed around it." },
        changes: ["+ A fourth courier, never seen in training", "~ Weekly score 90.0% to 86.0%"],
        metrics: { week: 5, score: { v: "86.0%", tone: "amber" }, mag: "28 of 250", caught: "40 of 66" },
        scene: { ents: { orders, model: tag(model, "reads Magpie as Kestrel", "amber"), known: tag(known, "222 orders", "green"), mag: tag(mag, "28 orders", "amber"), watch: tag(watch, "86.0%", "amber") }, links: { c, a, b: L("model", "mag", { style: "red" }), w1, w2 }, flows: [{ route: ["c", "a"], kind: "req", rate: 0.6 }, { route: ["c", "b"], kind: "bad", rate: 0.2 }, { route: ["w1"], kind: "ping", rate: 0.2 }] },
      },
      {
        short: "Week 8", chapter: "problem", title: "Week 8: sliding, and every light is green",
        body: ["By week 8 Magpie carries 96 of the 250 orders, and the weekly score is 79.2%. The model is right on 198 orders where it used to be right on 225. It catches 30 of that week’s 77 late orders.", "The website’s own dashboards show nothing. The order page loads, the model answers in a blink, and no error is logged. A wrong prediction looks exactly like a right one until the parcel arrives."],
        changes: ["~ Magpie carries 96 orders in 250", "~ Weekly score 79.2%"],
        metrics: { week: 8, score: { v: "79.2%", tone: "red" }, mag: "96 of 250", caught: { v: "30 of 77", tone: "red" } },
        scene: { ents: { orders, model: tag(model, "no errors, no slowness", "muted"), known: tag(known, "154 orders", "green"), mag: tag(mag, "96 orders, half late", "red"), watch: tag(watch, "79.2%", "red") }, links: { c, a, b: L("model", "mag", { style: "red" }), w1, w2 }, flows: [{ route: ["c", "a"], kind: "req", rate: 0.4 }, { route: ["c", "b"], kind: "bad", rate: 0.5 }, { route: ["w2"], kind: "ping", rate: 0.3 }] },
      },
      {
        short: "Why silent", chapter: "insight", title: "Why nothing raised the alarm",
        body: ["Ordinary monitoring asks whether the software is running. It was. The question nobody was asking is whether the answers are still right, and that can only be checked once the real arrival times are in.", "So the shop needs one more number: each week, match the predictions against what happened and work out the weekly score. A cheaper early sign needs no waiting at all: a courier name the model was never trained on."],
        callout: { kind: "idea", text: "Watch the inputs for surprises today, and the weekly score once the answers arrive." },
        changes: ["+ Predictions matched with real arrivals, every week"],
        metrics: { week: 8, score: { v: "79.2%", tone: "red" }, mag: "96 of 250", caught: { v: "30 of 77", tone: "red" } },
        scene: { ents: { orders, model, known, mag: tag(mag, "a name never trained on", "amber"), watch: tag(watch, "counted after arrival", "violet"), why: board(["website up        yes", "errors logged     none", "answers right     79.2%"], "what each check sees") }, links: { c, a, b, w1, w2 }, flows: [{ route: ["w1"], kind: "ping", rate: 0.4 }, { route: ["w2"], kind: "ping", rate: 0.4 }] },
      },
      {
        short: "The alert", chapter: "technique", title: "An alert on the weekly score",
        body: ["The team sets an alert: two weeks running below 85%. Weeks 6 and 7 scored 83.2% and 80.4%, so with that alert in place the alarm would have rung after week 7, not after a month of complaints.", "The alert does not say why. Someone opens the week’s orders, sees a fourth name in the courier column, and has the cause in minutes."],
        changes: ["+ Alert: two weeks below 85%", "+ Cause found: a courier the model never saw"],
        metrics: { week: "6 and 7", score: { v: "83.2%, 80.4%", tone: "red" }, mag: "62, then 82", caught: "60 of 132" },
        scene: { ents: { orders, model, known, mag: tag(mag, "the cause", "amber"), watch: tag(watch, "alert rings", "red") }, links: { c, a, b, w1, w2 }, flows: [{ route: ["c", "b"], kind: "bad", rate: 0.4 }, { route: ["w2"], kind: "ping", rate: 0.5 }] },
      },
      {
        short: "Retrain", chapter: "solution", title: "Retrain on the latest four weeks",
        body: ["After week 8 the team retrains on weeks 5 to 8: 1,000 recent orders, 268 of them Magpie’s, with their real arrival times. The new model has a number for Magpie. In week 9 it scores 90.4%.", "Over weeks 9 to 12 it is right on 880 of 1,000 orders and catches 238 of the 316 late ones. The frozen model, left running, would have been right on 771 and caught 119. By week 12 it would be down to 75.6%."],
        callout: { kind: "tip", text: "Retraining only helps once the new pattern is in the data. Retrain before week 5 and nothing improves." },
        changes: ["+ A model trained on weeks 5 to 8", "~ Weekly score 79.2% to 90.4%"],
        metrics: { week: "9 to 12", score: { v: "90.4%", tone: "green" }, mag: "385 of 1,000", caught: { v: "238 of 316", tone: "green" } },
        scene: { ents: { orders, model: tag(model, "retrained after week 8", "green"), known: tag(known, "judged as before", "green"), mag: tag(mag, "now known", "green"), watch: tag(watch, "90.4%", "green") }, links: { c, a, b, w1, w2 }, flows: [{ route: ["c", "a"], kind: "req", rate: 0.5 }, { route: ["c", "b"], kind: "req", rate: 0.4 }, { route: ["w1"], kind: "ping", rate: 0.2 }, { route: ["w2"], kind: "ping", rate: 0.2 }] },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A model is a picture of the world <b>when its data was collected</b>.", "<b>Drift</b> made it worse with nobody touching it: 90.0% in week 1, 79.2% by week 8.", "Software dashboards stay green. Only the <b>weekly score</b>, counted after the parcels arrive, shows it.", "An <b>alert</b> on that score turns months of quiet damage into a week or two.", "<b>Retraining</b> on recent orders repaired it: 880 right in 1,000 against 771."],
        callout: { kind: "next", text: "The simulation below runs the same twelve weeks. Try retraining too early, and try a courier that slows down instead of a new one." },
        metrics: { week: "9 to 12", score: { v: "90.4%", tone: "green" }, mag: "385 of 1,000", caught: { v: "238 of 316", tone: "green" } },
      },
    ],
    page: "ml", pane: "mlship",
  };
})();
