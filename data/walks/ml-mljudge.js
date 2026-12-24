/* Walkthrough on the Judge it tab: the 200 held-back orders sorted into four boxes at a warning line of 50 (29, 11, 5, 155),
   a missed late order priced at 10 minutes and a needless warning at 2, the cheapest line at 23% (62 minutes against 120),
   the line moving to 78% when the prices swap, and the learning curve: distance alone stops near 80.7%, all five columns
   near 90%, and eight times the data buys almost nothing. Every figure is the tab's own. */
(window.WALKS = window.WALKS || {})["ml-mljudge"] = (function () {
  /* the 200 held-back orders: the first 40 are the late ones (green warned, red missed), then the 160 on time (amber warned for nothing) */
  const sorted = (tp, fp) => { const f = []; for (let i = 0; i < 200; i++) f.push(i < tp ? "green" : i < 40 ? "red" : i < 40 + fp ? "amber" : null); return f; };
  const pile = (tp, fp) => ({ type: "cells", x: 3, y: 1, n: 200, cols: 20, s: 0.55, fill: sorted(tp, fp), label: "The held-back pile", tags: [{ text: "40 late, 160 on time", tone: "muted", dy: -12 }] });
  const bar = (x, y, v, max, tint, label, tag, tone) => ({ type: "bar", x, y, v, max, h: 50, w: 1.3, ghost: true, tint, label, tags: [{ text: tag, tone }] });
  const line = (t, tone) => bar(-7, -9, t, 100, "violet", "Warning line", t + "%", tone || "violet");
  const minutes = (m, tone) => bar(13, -5, m, 400, tone === "green" ? "green" : "red", "Minutes lost", m + " minutes", tone || "red");
  /* the learning curve, read at one logbook size at a time; it stands where the orders stood */
  const curve = (n, km, all, tone) => ({
    size: bar(-3, 1, n, 2560, "slate", "Orders in the logbook", n.toLocaleString("en-GB") + " orders", "muted"),
    base: bar(3, 1, 80, 100, "sand", "Always “on time”", "80.0%", "muted"),
    km: bar(9, 1, km, 100, "teal", "Distance only", km.toFixed(1) + "%", "blue"),
    all: bar(15, 1, all, 100, tone === "red" ? "red" : "green", "All five columns", all.toFixed(1) + "%", tone || "green"),
  });
  const model = { type: "model", x: -13, y: -3, s: 1.25, label: "The model", tint: "blue" };
  return {
    title: "Two ways to be wrong, and they do not cost the same",
    summary: "The model gives each order a chance of being late, and a person sets the line for a warning. Sort the orders into four boxes, price the two mistakes, find the cheapest line, then ask whether more orders or better columns would lift the score.",
    plain: "the model does not say “late”. It gives each order a chance from 0 to 100, and somebody chooses the line above which a warning is sent. Lower the line and more late orders are caught, with more needless warnings. This walk prices the two mistakes in minutes, finds the cheapest line, and then reads a learning curve to see whether more data would help.",
    reallife: "A weather forecaster deciding when to say “take an umbrella”. Say it at a 10% chance of rain and people carry umbrellas for nothing. Wait for 90% and they get wet. The right line depends on how bad wet is.",
    startby: "Press Next to sort the 200 orders at a line of 50, then lower the line and watch the red orders turn green while the minutes fall. Arrow keys work too.",
    terms: [
      ["model", "what learning produces: a set of numbers that turns an order's details into a prediction"],
      ["chance", "the model's estimate, from 0 to 100, that this order will be late"],
      ["warning line", "the chance above which a warning is sent; engineers call it a threshold"],
      ["held-back pile", "200 logbook orders the model never learned from, kept back to judge it"],
      ["logbook", "the shop's record of past orders and how each one turned out"],
      ["four boxes", "every order counted by what was said and what happened; engineers call the table a confusion matrix"],
      ["missed late", "a late order that got no warning; engineers call it a false negative"],
      ["needless warning", "a warning for an order that arrived on time; engineers call it a false positive"],
      ["minutes lost", "staff time spent on mistakes: an unhappy phone call for each missed late order, a message to reassure for each needless warning"],
      ["costs swapped", "the same orders with the prices the other way round: 2 minutes for a miss, 10 for a needless warning"],
      ["learning curve", "a chart of a model's score against how many examples it learned from"],
      ["column", "one fact recorded about every order, such as its distance or its courier"],
      ["distance only", "a model that sees one column, the distance, and nothing else"],
      ["plateau", "the flat part of the curve, where more examples stop helping"],
      ["baseline", "the score of the laziest possible answer, here saying “on time” every time"],
      ["points", "the gap between two percentages: from 80.7% to 90.1% is 9.4 points"],
      ["underfitting", "a model too simple, or shown too little, to catch the pattern, however much data it gets"],
    ],
    metrics: [{ k: "line", label: "Warning line" }, { k: "mins", label: "Minutes lost" }, { k: "right", label: "Right" }],
    legend: [{ kind: "req", label: "chances and orders" }, { kind: "bad", label: "minutes lost" }],
    goals: [
      { text: "Why the model gives a chance, and who sets the line", step: 1 },
      { text: "The four boxes, and the two ways to be wrong", step: 2 },
      { text: "How pricing the mistakes finds the cheapest line", step: 4 },
      { text: "Why the line is a business decision", step: 5 },
      { text: "How a learning curve says: more rows, or better columns", step: 8 },
    ],
    steps: [
      {
        short: "A chance", chapter: "concept", title: "The model gives a chance, not a verdict",
        body: ["The model does not say “late”. For each order it gives a <b>chance of being late</b>, from 0 to 100.", "Somebody has to choose <b>the warning line</b>. Above it, the customer is warned. It starts half-way, at 50."],
        callout: { kind: "idea", text: "Move the line down and more late orders are caught, with more needless warnings. Move it up and the opposite happens." },
        metrics: { line: "50%", mins: null, right: null },
        focus: ["model", "line"],
        scene: { ents: { model, line: line(50) }, links: { a: { from: "model", to: "line", label: "a chance, 0 to 100" } }, flows: [{ route: ["a"], kind: "req", rate: 0.35, speed: 45, max: 1 }] },
      },
      {
        short: "Four boxes", chapter: "how", title: "Four boxes: what was said, and what happened",
        body: ["Sort the 200 orders in the <b>held-back pile</b>. At the 50 line, <b>29 late orders</b> are warned in time (green) and <b>11 are missed</b> (red).", "5 orders that came on time are warned for nothing (amber). The other 155 are rightly left alone."],
        table: { head: ["", "Warned", "Not warned"], rows: [["Late", "29", "11 missed"], ["On time", "5 needless", "155"]] },
        changes: ["+ The 200 orders, sorted into four boxes"],
        metrics: { line: "50%", mins: null, right: "184 of 200" },
        focus: ["line", "pile"],
        scene: (s) => { s.ents.pile = pile(29, 5); s.links.b = { from: "line", to: "pile" }; s.flows = [{ route: ["b"], kind: "req", label: "200 orders", rate: 0.3, speed: 45, max: 1 }]; return s; },
      },
      {
        short: "Two prices", chapter: "how", title: "The two mistakes do not cost the same",
        body: ["A missed late order means an <b>unhappy phone call</b>: say 10 minutes. A needless warning means a worried customer and a message to reassure them: 2 minutes.", "At the 50 line that is 11 calls and 5 messages: <b>120 minutes</b> lost."],
        table: { head: ["Where the line goes", "Minutes lost"], rows: [["never warn anyone", "400"], ["warn everyone", "320"], ["at 50", "120"]] },
        changes: ["+ Minutes lost: 120"],
        metrics: { line: "50%", mins: { v: "120", tone: "red" }, right: "184 of 200" },
        focus: ["pile", "minutes"],
        scene: (s) => { s.ents.minutes = minutes(120); s.links.m = { from: "pile", to: "minutes", label: "11 calls, 5 messages", labelAt: 0.75 }; s.flows = [{ route: ["m"], kind: "bad", label: "minutes", rate: 0.35, speed: 40, max: 1 }]; return s; },
      },
      {
        short: "Cheapest", chapter: "solution", title: "The cheapest line is 23%",
        body: ["Lower the line to <b>23%</b>. Now 37 late orders are warned in time, only 3 are missed, and 16 customers are worried for nothing.", "That costs <b>62 minutes</b> instead of 120. It gets 181 of 200 right, three fewer than at 50, yet it is the cheaper line."],
        table: { head: ["At the line", "50%", "23%"], rows: [["warned in time", "29", "37"], ["missed", "11", "3"], ["needless", "5", "16"], ["minutes lost", "120", "62"]] },
        callout: { kind: "tip", text: "A missed late order costs about 5 times a needless warning, so it pays to warn early and accept some fuss. Half-way is only the best line when both mistakes cost the same." },
        changes: ["~ The line: 50%, then 23%", "~ Minutes lost: 120, then 62"],
        metrics: { line: "23%", mins: { v: "62", tone: "green" }, right: "181 of 200" },
        focus: ["line", "pile", "minutes"],
        scene: (s) => { s.ents.line = line(23, "green"); s.ents.pile = pile(37, 16); s.ents.minutes = minutes(62, "green"); s.links.m.label = "3 calls, 16 messages"; return s; },
      },
      {
        short: "Who decides", chapter: "tradeoff", title: "A business decision, not a technical one",
        body: ["On next month's 1,000 orders, the 23 line costs <b>548 minutes</b> against 680 at 50, even though it gets fewer right.", "Swap the prices, 2 minutes for a miss and 10 for a needless warning, and the cheapest line jumps to <b>78%</b>. Then it pays to warn only when the model is nearly sure."],
        table: { head: ["Next month", "Line at 23%", "Line at 50%"], rows: [["right", "862", "904"], ["late, warned", "166 of 200", "139 of 200"], ["needless", "104", "35"], ["minutes lost", "548", "680"]] },
        callout: { kind: "idea", text: "The model is the same at every position. Only the decision changes, and it rests on what each mistake costs the shop." },
        changes: ["+ Costs swapped: the cheapest line moves to 78%"],
        metrics: { line: "23%, or 78% swapped", mins: "548 next month", right: "862 next month" },
        focus: ["model", "line", "swap"],
        scene: (s) => { s.ents.swap = bar(-1, -15, 78, 100, "amber", "Costs swapped", "78%", "amber"); return s; },
      },
      {
        short: "Ten orders", chapter: "problem", title: "More orders, or better columns?",
        body: ["The score is stuck and there is budget for one thing: <b>collect more orders</b>, or <b>find more facts</b> about each order. Train two models at every logbook size: one sees only distance, one sees all five columns.", "With 10 orders, all five columns score <b>52.0%</b>: below distance alone and below saying “on time” every time."],
        callout: { kind: "warn", text: "Every extra column is one more thing chance can fool the model with, and 10 orders are not enough to rule the flukes out." },
        changes: ["+ A logbook of 10 orders", "+ Two models: distance only, and all five columns"],
        metrics: { line: null, mins: null, right: { v: "52.0%", tone: "red" } },
        focus: ["size", "base", "km", "all"],
        scene: (s) => { for (const k of ["pile", "minutes", "swap"]) delete s.ents[k]; delete s.links.b; delete s.links.m; s.flows = []; Object.assign(s.ents, curve(10, 65.2, 52.0, "red")); return s; },
      },
      {
        short: "320 orders", chapter: "how", title: "320 orders: one model stops near the baseline",
        body: ["With 320 orders, distance alone scores <b>80.7%</b>, barely above the baseline. It has reached its <b>plateau</b>. All five columns score 90.1%.", "Doubling the logbook would move the distance model by 0.1 points. Giving it the other four columns is worth <b>9.4 points</b>."],
        table: { head: ["Orders", "Distance only", "All five"], rows: [["10", "65.2%", "52.0%"], ["40", "77.2%", "88.0%"], ["320", "80.7%", "90.1%"]] },
        callout: { kind: "warn", text: "The distance model is underfitting: one column cannot hold the pattern, however many rows it reads." },
        changes: ["~ Orders: 10, then 320", "~ All five columns: 52.0%, then 90.1%"],
        metrics: { line: null, mins: null, right: { v: "90.1%", tone: "green" } },
        focus: ["size", "base", "km", "all"],
        scene: (s) => { Object.assign(s.ents, curve(320, 80.7, 90.1)); return s; },
      },
      {
        short: "2,560 orders", chapter: "insight", title: "Eight times the data bought almost nothing",
        body: ["From 320 orders to 2,560, distance alone went from 80.7% to 80.6%, and all five columns from 90.1% to 90.0%. <b>Both curves are flat.</b>", "The 9.4 points between the two came from <b>better columns</b>, not more rows."],
        callout: { kind: "tip", text: "Before paying for more rows, draw this curve. If it is flat, go and find a new fact about each order." },
        changes: ["~ Orders: 320, then 2,560", "~ Scores: almost unchanged"],
        metrics: { line: null, mins: null, right: "90.0%" },
        focus: ["size", "base", "km", "all"],
        scene: (s) => { Object.assign(s.ents, curve(2560, 80.6, 90.0)); return s; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["The model gives a <b>chance</b>; a person sets <b>the warning line</b>.", "Four boxes: warned in time, <b>missed</b>, warned for nothing, and rightly left alone.", "Price the two mistakes. At 10 minutes and 2, the cheapest line is <b>23%</b>: 62 minutes against 120 at 50.", "Where the line goes is a <b>business decision</b>: swap the prices and it moves to 78%.", "A flat learning curve says: find <b>better columns</b>, not more rows."],
        callout: { kind: "next", text: "Below, drag the warning line and the two prices, then drag the logbook size and watch both curves flatten." },
        metrics: { line: "23%", mins: "62", right: "181 of 200" },
        frame: "all",
        scene: (s) => {
          for (const k of ["size", "base", "km", "all"]) delete s.ents[k];
          s.ents.pile = pile(37, 16); s.ents.minutes = minutes(62, "green"); s.ents.swap = bar(-1, -15, 78, 100, "amber", "Costs swapped", "78%", "amber");
          s.links.b = { from: "line", to: "pile" }; s.links.m = { from: "pile", to: "minutes", label: "3 calls, 16 messages", labelAt: 0.75 };
          s.flows = [{ route: ["a"], kind: "req", rate: 0.3, speed: 45, max: 1 }, { route: ["m"], kind: "bad", label: "minutes", rate: 0.3, speed: 40, max: 1 }];
          return s;
        },
      },
    ],
  };
})();
