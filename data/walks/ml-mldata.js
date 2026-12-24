/* Walkthrough on the Data and features tab: the logbook as it came (47 distances in metres, one order 61 times, 90 blank
   forecasts) scores 743 of 1,000, below the 800 baseline; fixed, 904. Couriers numbered alphabetically learn 19.5, 20.0 and
   21.0% late; as one yes-or-no column each, 11.1, 24.9 and 30.0%. Distance in metres drowns the weather until one scale.
   Every figure is the tab's own model. */
(window.WALKS = window.WALKS || {})["ml-mldata"] = (function () {
  const book = { type: "db", x: -7, y: 7, s: 1.1, label: "The training pile", tint: "slate" };
  const model = { type: "model", x: 0, y: 0, s: 1.3, label: "The model", tint: "blue" };
  /* the three faults, each a count that falls to nothing when it is fixed */
  const fault = (x, y, v, max, label, tag) => ({ type: "bar", x, y, v, max, ghost: true, w: 1.2, h: 44, tint: v ? "red" : "green", label, tags: [{ text: tag, tone: v ? "red" : "green" }] });
  const metres = (on) => fault(-21, 1, on ? 47 : 0, 90, "Distances in metres", on ? "47 rows" : "fixed");
  const dups = (on) => fault(-14.5, 0.5, on ? 60 : 0, 90, "Copies of one order", on ? "60 extra rows" : "fixed");
  const blanks = (on) => fault(-8, 0, on ? 90 : 0, 90, "Blank forecasts", on ? "90 rows" : "fixed");
  /* next month's 1,000 orders: how many the model gets right */
  const score = (v, tag, tone) => ({ type: "bar", x: -2, y: -10, v, max: 1000, ghost: true, w: 1.4, tint: tone === "red" ? "red" : tone === "amber" ? "amber" : "green", label: "Right next month", tags: [{ text: tag, tone }] });
  /* the three couriers: the bar is the late share the model learned; the tag says the logbook's */
  const cour = (x, name, learned, real, tone) => ({ type: "bar", x, y: -6, v: learned, max: 40, h: 46, w: 1.3, tint: tone === "red" ? "red" : "teal", label: name, tags: [{ text: "learned " + learned.toFixed(1) + "%, really " + real + "%", tone }] });
  const couriers = (k, r, h, tone) => ({ kes: cour(6, "Kestrel", k, "10.8", tone), rob: cour(12, "Robin", r, "25.1", tone), her: cour(18, "Heron", h, "30.3", tone) });
  /* the new order and the five most similar past orders: red ran late, green arrived on time */
  const ask = { type: "doc", x: 3, y: 15, s: 1.1, label: "An order: 31 km, storm", tint: "paper" };
  const five = (late, tag, tone) => ({ type: "cells", x: 10, y: 12, n: 5, cols: 5, s: 1.3, label: "Its 5 nearest neighbours", fill: [0, 1, 2, 3, 4].map((i) => (i < late ? "red" : "green")), tags: [{ text: tag, tone, dy: -6 }] });
  const mock = (v, tone) => ({ type: "bar", x: 16, y: 8, v, max: 200, ghost: true, w: 1.3, tint: tone === "red" ? "red" : "green", label: "Mock exam", tags: [{ text: v + " of 200", tone }] });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const learn = (label, kind) => ({ route: ["t"], kind: kind || "req", label: label || "rows", rate: 0.35, speed: 55, max: 1 });
  return {
    title: "The model only ever sees numbers",
    summary: "A model never reads “storm” or “Heron”: it gets a row of numbers. Clean three faults out of the logbook, turn courier names into numbers without inventing an order, and put every column on one scale.",
    plain: "two jobs come before any learning. First make the rows true, because a model trained on wrong rows learns the wrong thing faithfully. Then turn every column into numbers without adding a meaning that is not there. This walk cleans the shop's logbook, encodes the courier names two ways, and shows a big-number column drowning the weather until every column shares one scale.",
    reallife: "Packing a removal van from a house inventory. If the list says “piano” where there is a chair, the movers bring the wrong van. And numbering the rooms 1, 2 and 3 does not make the kitchen three times the hall.",
    startby: "Press Next to fix the logbook's faults one at a time, watching the red bars fall and the score rise. Arrow keys work too.",
    terms: [
      ["model", "what learning produces: a set of numbers that turns an order's details into a prediction"],
      ["training pile", "the logbook orders the model learns from"],
      ["row", "one past order in the logbook"],
      ["column", "one fact recorded about every order, such as distance or courier"],
      ["unit", "what a number is measured in, such as kilometres or metres"],
      ["duplicate", "the same order saved more than once, so it counts many times"],
      ["blank", "a cell with nothing in it; also called a missing value"],
      ["forecast", "the weather expected for the delivery day: dry, rain or storm"],
      ["baseline", "the score of the laziest possible answer, here saying “on time” every time: 800 of 1,000"],
      ["lates caught", "late orders that were given a warning"],
      ["needless warning", "a warning sent for an order that arrived on time"],
      ["encoding", "the way a name is turned into numbers for the model"],
      ["late share", "how many of a courier's orders in the training pile were late, out of 100"],
      ["one-hot", "the engineers' name for one yes-or-no column per name: 1 in the column for this courier, 0 in the others"],
      ["nearest neighbours", "a learner that answers by finding the most similar past examples and taking a vote among them"],
      ["vote", "the answer most of the five neighbours had"],
      ["scaling", "rewriting every column so a typical value is about the same size, whatever unit it started in"],
      ["mock exam", "200 logbook orders kept aside to score the model; also called the held-back pile"],
    ],
    metrics: [{ k: "rows", label: "Rows it learns from" }, { k: "right", label: "Right next month" }, { k: "fix", label: "What changed" }],
    legend: [{ kind: "req", label: "rows the model learns from" }, { kind: "bad", label: "a fault being learned" }],
    goals: [
      { text: "Why wrong rows do more harm than no model", step: 2 },
      { text: "How cleaning alone lifts the score", step: 4 },
      { text: "Why names become yes-or-no columns, never 1, 2, 3", step: 6 },
      { text: "Why every column needs one scale", step: 8 },
    ],
    steps: [
      {
        short: "Numbers", chapter: "concept", title: "The model only ever sees numbers",
        body: ["A model never reads “storm” or “Heron”. It gets <b>a row of numbers</b> and does arithmetic on them.", "So two jobs come first: make the rows <b>true</b>, and turn every column into numbers without adding a meaning that is not there."],
        table: { head: ["Job", "What it means"], rows: [["Clean", "wrong units, repeated rows and blanks each teach something false"], ["Encode", "names become yes-or-no columns, never 1, 2, 3"], ["Scale", "big-number columns must not drown small ones"], ["Keep it the same", "do the same to every live order as to the logbook"]] },
        callout: { kind: "idea", text: "Most of the hours in a real project go here, and most of the improvement comes from here too." },
        metrics: { rows: "600", right: null, fix: null },
        focus: ["book", "model"],
        scene: { ents: { book, model }, links: { t: L("book", "model") }, flows: [learn()] },
      },
      {
        short: "Three faults", chapter: "problem", title: "The logbook as it came: worse than no model",
        body: ["The training pile came out of the shop's system with three faults: <b>47 distances in metres</b>, one order saved 61 times, and <b>90 blank forecasts</b>. Every storm is missing, so a storm looks like a dry day.", "Trained on it, the model is right on <b>743</b> of next month's 1,000 orders. Saying “on time” every time gets 800."],
        table: { head: ["Fault", "Rows", "What it teaches"], rows: [["distances in metres", "47", "a few parcels seem to travel 30,000 km"], ["one order, many copies", "60 extra", "one late 31 km trip counted 61 times"], ["blank forecasts", "90", "a storm looks like a dry day"]] },
        callout: { kind: "warn", text: "Nothing crashed and no error appeared. The model learned the misprints as faithfully as the facts." },
        changes: ["+ Three faults, 660 rows", "- 743 right: below the 800 baseline"],
        metrics: { rows: "660", right: { v: "743", tone: "red" }, fix: "nothing fixed" },
        focus: ["metres", "blanks", "book", "score"],
        scene: (p) => { Object.assign(p.ents, { metres: metres(true), dups: dups(true), blanks: blanks(true), score: score(743, "743, below the 800 baseline", "red") }); p.links.s = L("model", "score"); p.flows = [learn("faults", "bad")]; return p; },
      },
      {
        short: "Units, copies", chapter: "how", title: "Convert the metres, remove the copies",
        body: ["Convert the metres and every distance is in kilometres: <b>824</b> right. Remove the 60 copies as well and every order appears once: <b>875</b>.", "The learner and the columns never changed. Only the rows got truer."],
        table: { head: ["Fixed", "Right next month"], rows: [["nothing", "743"], ["the metres", "824"], ["the metres and the copies", "875"]] },
        changes: ["- Metres: 47, then none", "- Copies: 60, then none", "~ Right: 743, then 875"],
        metrics: { rows: "600", right: { v: "875", tone: "amber" }, fix: "units and copies" },
        focus: ["metres", "dups", "book", "score"],
        scene: (p) => { p.ents.metres = metres(false); p.ents.dups = dups(false); p.ents.score = score(875, "875 right", "amber"); p.flows = [learn("faults", "bad")]; return p; },
      },
      {
        short: "Clean", chapter: "solution", title: "Look up the blank forecasts: 904",
        body: ["Look up the forecast for every blank, and the logbook is clean: <b>904 of 1,000</b>. The model now catches 139 late orders and sends 35 needless warnings.", "That is <b>161 more orders right</b> than with nothing fixed, from the same learner, the same columns and 60 fewer rows."],
        callout: { kind: "idea", text: "No cleverer method would have bought that." },
        changes: ["- Blanks: 90, then none", "~ Right: 875, then 904"],
        metrics: { rows: "600", right: { v: "904", tone: "green" }, fix: "all three" },
        focus: ["blanks", "book", "model", "score"],
        scene: (p) => { p.ents.blanks = blanks(false); p.ents.score = score(904, "904 right", "green"); p.flows = [learn()]; return p; },
      },
      {
        short: "Names", chapter: "problem", title: "Names are not amounts",
        body: ["The shop uses three couriers. Number them alphabetically, Heron 1, Kestrel 2, Robin 3, and <b>Kestrel sits halfway</b> between the other two.", "In the logbook Kestrel is late 10.8% of the time and Heron 30.3%. One number can only push steadily up or down, so the model learns <b>nearly the same for all three</b>: 872 right next month."],
        callout: { kind: "warn", text: "Numbering football shirts: nobody thinks number 3 is three times number 1, but arithmetic does." },
        changes: ["+ Couriers as 1, 2 and 3", "- Learned: 19.5%, 20.0% and 21.0%"],
        metrics: { rows: "600", right: { v: "872", tone: "red" }, fix: "couriers as 1, 2, 3" },
        focus: ["model", "kes", "rob", "her"],
        scene: (p) => { Object.assign(p.ents, couriers(19.5, 20.0, 21.0, "red")); p.ents.score = score(872, "872 right", "amber"); p.links.k = L("model", "kes"); p.links.r = L("model", "rob"); p.links.h = L("model", "her"); return p; },
      },
      {
        short: "Yes or no", chapter: "solution", title: "One yes-or-no column each",
        body: ["Give each courier its own column: 1 for this courier, 0 for the others. Engineers call it <b>one-hot</b>.", "Now the model learns 11.1%, 24.9% and 30.0%, each within 0.3 points of the logbook. Right next month: <b>904</b>. The price is three columns where there was one."],
        table: { head: ["Encoding", "Learned", "Right"], rows: [["alphabetical", "19.5, 20.0, 21.0%", "872"], ["sign-up order", "12.4, 21.8, 33.0%", "904"], ["one column each", "11.1, 24.9, 30.0%", "904"]] },
        callout: { kind: "tip", text: "Sign-up order happens to run from the most reliable courier to the least, so it is right by luck. Sign up a fourth courier and the luck ends." },
        changes: ["~ Learned shares now match the logbook", "~ Right: 872, then 904"],
        metrics: { rows: "600", right: { v: "904", tone: "green" }, fix: "one column per courier" },
        focus: ["model", "kes", "rob", "her"],
        scene: (p) => { Object.assign(p.ents, couriers(11.1, 24.9, 30.0, "green")); p.ents.score = score(904, "904 right", "green"); return p; },
      },
      {
        short: "Metres", chapter: "problem", title: "A big-number column drowns the weather",
        body: ["The simplest learner finds the <b>five most similar</b> past orders and takes a vote. Similar means close in every column at once.", "In metres, two orders 2 km apart differ by 2,000. Dry against storm differs by 1. For a 31 km order in a storm, the neighbours are just the nearest distances: <b>1 of 5 ran late</b>, so it votes “on time”, wrongly."],
        callout: { kind: "warn", text: "Nothing about the deliveries changed, only the unit. The mock exam drops to 159 of 200." },
        changes: ["+ An order: 31 km, storm, which ran late", "- Only 1 of its 5 neighbours shares the weather"],
        metrics: { rows: "600", right: null, fix: "distance in metres" },
        focus: ["ask", "five", "mock"],
        scene: (p) => { Object.assign(p.ents, { ask, five: five(1, "1 late: votes on time", "red"), mock: mock(159, "red") }); p.links.n = L("ask", "five"); p.links.m = L("five", "mock"); p.flows = [{ route: ["n"], kind: "req", label: "find 5", rate: 0.3, speed: 45, max: 1 }]; return p; },
      },
      {
        short: "One scale", chapter: "solution", title: "Put every column on one scale",
        body: ["Rewrite every column so a typical value is about the same size. Now a step from dry to storm weighs about as much as <b>a typical step in distance</b>.", "All five neighbours share the storm, 4 of them ran late, and the vote is “late”. Kilometres or metres, the mock exam is <b>174 of 200</b>."],
        table: { head: ["Distance in", "Mock exam"], rows: [["metres, no scaling", "159 of 200"], ["kilometres, no scaling", "169 of 200"], ["either, on one scale", "174 of 200"]] },
        callout: { kind: "tip", text: "In kilometres, distance runs from 1 to 60 while weather is 0 or 1, so a gap of 3 km still outweighs a storm." },
        changes: ["~ Neighbours that ran late: 1, then 4", "~ Mock exam: 159, then 174"],
        metrics: { rows: "600", right: null, fix: "one scale" },
        focus: ["ask", "five", "mock"],
        scene: (p) => { p.ents.five = five(4, "4 late: votes late", "green"); p.ents.mock = mock(174, "green"); return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["The model only sees <b>numbers</b>. Make the rows true first.", "Three faults scored <b>743</b>, below the 800 baseline. Cleaned, <b>904</b>: the biggest gain on the page.", "Names become <b>one yes-or-no column each</b>, never 1, 2, 3.", "Put every column on <b>one scale</b>, or the big numbers decide everything.", "Do exactly the same to <b>every live order</b> as was done to the logbook."],
        callout: { kind: "next", text: "Below, tick the fixes, switch the encodings and change the unit of distance yourself." },
        metrics: { rows: "600", right: { v: "904", tone: "green" }, fix: "clean, encoded, scaled" },
        frame: "all",
        scene: (p) => { for (const k of ["kes", "rob", "her"]) p.ents[k].tags = []; p.flows = [learn()]; return p; },
      },
    ],
  };
})();
