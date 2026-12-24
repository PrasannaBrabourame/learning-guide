/* Walkthrough on the How wrong, how often tab: bands are ordered (low 0, med 1, high 2). Five learners with
   the teacher's bands: Ravi med, Kai low, Tara med, Ben high, Suki low. Case A: Ravi said high and Kai said med,
   two one-band slips, MAE 0.40, quadratic penalty 2. Case B: Ben said low, one two-band miss, MAE still 0.40,
   quadratic penalty 4. MAE is the sentence for a committee; the quadratic penalty is the number to decide with. */
(window.WALKS = window.WALKS || {})["metrics-mband"] = (function () {
  const B = ["L", "M", "H"];
  const WHO = ["Ravi", "Kai", "Tara", "Ben", "Suki"];
  const TRUTH = { Ravi: 1, Kai: 0, Tara: 1, Ben: 2, Suki: 0 };
  const CASEA = { Ravi: 2, Kai: 1, Tara: 1, Ben: 2, Suki: 0 };
  const CASEB = { Ravi: 1, Kai: 0, Tara: 1, Ben: 0, Suki: 0 };
  /* one tray per learner: three slots, low to high. Violet is the teacher's band, the screener's is green when it
     matches, amber one band out, red two bands out */
  const fillOf = (n, pred) => {
    const t = TRUTH[n], p = pred ? pred[n] : null, d = p == null ? 0 : Math.abs(t - p);
    return [0, 1, 2].map((b) => (p == null ? (b === t ? "violet" : null) : b === p ? (d === 0 ? "green" : d === 1 ? "amber" : "red") : b === t ? "violet" : null));
  };
  const tray = (n, i, pred) => ({ type: "cells", x: -6, y: -10 + i * 5, n: 3, cols: 3, s: 1.35, label: n, fill: fillOf(n, pred), glyphs: B,
    tags: pred && Math.abs(TRUTH[n] - pred[n]) ? [{ text: Math.abs(TRUTH[n] - pred[n]) + (Math.abs(TRUTH[n] - pred[n]) === 1 ? " band out" : " bands out"), tone: Math.abs(TRUTH[n] - pred[n]) === 2 ? "red" : "amber" }] : [] });
  const trays = (pred) => { const o = {}; WHO.forEach((n, i) => { o["t" + n] = tray(n, i, pred); }); return o; };
  const out = (n) => ({ type: "stack", x: 5, y: -1, n, max: 4, s: 1.3, tint: "amber", label: "Bands out", tags: [{ text: n + " in all", tone: "amber" }] });
  const sq = (n) => ({ type: "stack", x: 9, y: -5, n, max: 4, s: 1.3, tint: n > 2 ? "red" : "amber", label: "Squared", tags: [{ text: "penalty " + n, tone: n > 2 ? "red" : "amber" }] });
  const mae = { type: "bar", x: 13, y: -9, v: 0.4, max: 2, ghost: true, w: 1.3, s: 0.8, tint: "blue", label: "MAE", tags: [{ text: "0.40", tone: "blue" }] };
  const report = { type: "doc", x: 8, y: 8, s: 1.2, lines: 4, tint: "paper", label: "Ben's report home", tags: [{ text: "doing fine", tone: "red" }] };
  const parents = { type: "crowd", x: 6, y: 14, n: 2, label: "Ben's parents" };
  const committee = { type: "crowd", x: 17, y: -13, n: 4, label: "The committee", tags: [{ text: "0.4 of a band out", tone: "violet" }] };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  return {
    title: "One big miss is not two small ones",
    summary: "Five learners, each placed in a band: low, med or high. In case A the screener slips one band on two learners; in case B it sends Ben, who needs the most help, home as low. The average error calls them equal. Square each miss before adding and the big one shows.",
    plain: "the screener puts each learner in a band, low, med or high, and bands have an order. Being one band out is a small slip; being two bands out is a learner who needs the most help being told they are fine. This walk scores two worlds with the same five learners. A plain average of the bands out cannot tell them apart; squaring each miss first can.",
    reallife: "A weather forecast that says cloudy on two days when it rains, against one that says sunny on the day of the storm. Count the steps each was out and both come to two. Only one of them left you soaked without a coat.",
    startby: "Press Next to see the teacher's bands. Then watch the coloured blocks in each learner's tray and the two piles on the right as case A changes to case B. Arrow keys work too.",
    terms: [
      ["band", "low, med or high support, scored 0, 1 and 2 because the order matters"],
      ["L, M, H", "low, med and high, printed on each learner's slots"],
      ["the teacher's band", "the band the learner's teacher gives, in violet: the answer to check against"],
      ["bands out", "how far the screener's band is from the teacher's: 0, 1 or 2; the pile adds them up"],
      ["squared", "each learner's bands out multiplied by itself, then added: the second pile"],
      ["MAE", "mean absolute error: the bands out, added up and divided by the number of learners"],
      ["quadratic penalty", "each learner's bands out, squared, then added, so a two-band miss costs four, not two"],
      ["case A, case B", "two made-up results for the same five learners: two small slips, or one big miss"],
      ["error table", "a grid of the teacher's band against the screener's band; its far corner holds the two-band misses"],
      ["committee", "the people at the learning centres who read the results and decide"],
    ],
    metrics: [{ k: "case", label: "World" }, { k: "mae", label: "MAE" }, { k: "quad", label: "Quadratic penalty" }],
    legend: [{ kind: "msg", label: "a report going home" }],
    goals: [
      { text: "Why bands out is a distance, not just right or wrong", step: 2 },
      { text: "What MAE counts, and what it cannot see", step: 4 },
      { text: "How squaring makes one big miss cost more than two slips", step: 5 },
      { text: "Which number to say and which to decide with", step: 7 },
    ],
    steps: [
      {
        short: "Bands", chapter: "concept", title: "Low, med, high: bands have an order",
        body: ["The screener places each learner in a <b>band</b>: low, med or high support. Each tray here is one learner, with three slots from low to high.", "Violet marks <b>the teacher's band</b>, the answer we check against. Because bands are in order, a guess can be a little wrong or very wrong."],
        table: { head: ["Band", "Scored as"], rows: [["low", "0"], ["med", "1"], ["high", "2"]] },
        metrics: { case: "–", mae: "–", quad: "–" },
        focus: ["tRavi", "tKai", "tTara", "tBen", "tSuki"],
        scene: { ents: trays(null), links: {}, flows: [] },
      },
      {
        short: "Case A", chapter: "how", title: "Case A: two small slips",
        body: ["In case A the screener puts <b>Ravi</b> in high when his teacher says med, and <b>Kai</b> in med when his teacher says low. Each is <b>one band out</b>, in amber.", "Tara, Ben and Suki are right, in green. Two near misses: annoying, survivable."],
        changes: ["~ Ravi: med → high, 1 band out", "~ Kai: low → med, 1 band out"],
        metrics: { case: "A", mae: "–", quad: "–" },
        focus: ["tRavi", "tKai", "tTara", "tBen", "tSuki"],
        scene: (p) => { Object.assign(p.ents, trays(CASEA)); return p; },
      },
      {
        short: "MAE", chapter: "how", title: "MAE: the average distance",
        body: ["Add up the bands out: 1 for Ravi, 1 for Kai, 0 for the rest. That is <b>2</b>. Divide by the five learners and you get <b>0.40</b>.", "That is the <b>mean absolute error</b>, MAE: on average the screener is 0.4 of a band out."],
        table: { head: ["Learner", "Bands out"], rows: [["Ravi", "1"], ["Kai", "1"], ["Tara, Ben, Suki", "0"], ["Added, then ÷ 5", "2 ÷ 5 = 0.40"]] },
        metrics: { case: "A", mae: "0.40", quad: "–" },
        focus: ["out", "mae", "tRavi", "tKai"],
        scene: (p) => { p.ents.out = out(2); p.ents.mae = mae; return p; },
      },
      {
        short: "Case B", chapter: "problem", title: "Case B: one big miss, and MAE does not move",
        body: ["In case B the screener gets four learners right. But <b>Ben</b>, whose teacher says high, is placed in <b>low</b>: two bands out, in red.", "Add up the bands out: still <b>2</b>. MAE: still <b>0.40</b>. Nothing on that bar moved."],
        changes: ["~ Ravi and Kai: now right", "~ Ben: high → low, 2 bands out", "~ MAE: 0.40 → 0.40"],
        metrics: { case: { v: "B", tone: "red" }, mae: { v: "0.40, unchanged", tone: "red" }, quad: "–" },
        focus: ["tBen", "out", "mae"],
        scene: (p) => { Object.assign(p.ents, trays(CASEB)); p.ents.tBen.state = "hot"; return p; },
      },
      {
        short: "Square it", chapter: "technique", title: "Square each miss before adding",
        body: ["The <b>quadratic penalty</b> squares each learner's bands out before adding. One band out stays 1. Two bands out becomes <b>4</b>.", "Case A: 1 + 1 = 2. Case B: 4. The same five learners, the same MAE, and now a number that tells the two worlds apart."],
        table: { head: ["World", "MAE", "Quadratic penalty"], rows: [["A: two slips", "0.40", "2"], ["B: one big miss", "0.40", "4"]] },
        callout: { kind: "tip", text: "Try to keep MAE at exactly 0.40 and make the penalty as bad as you can: the worst is one two-band miss, penalty 4." },
        metrics: { case: { v: "B", tone: "red" }, mae: "0.40", quad: { v: "2 → 4", tone: "red" } },
        focus: ["sq", "out", "tBen"],
        scene: (p) => { p.ents.sq = Object.assign(sq(4), { tags: [{ text: "penalty 4", tone: "red" }, { text: "case A was 2", tone: "muted" }] }); return p; },
      },
      {
        short: "Ben", chapter: "insight", title: "Ben goes home as doing fine",
        body: ["Ben needs the most help in this group. In case B his parents get a report that says he is <b>doing fine</b>.", "That is the exact error that costs a learner a <b>term of help</b>. Two one-band slips never do that. MAE prices them the same; the squared penalty does not."],
        callout: { kind: "warn", text: "An average error can stay perfectly still while the worst possible mistake moves in underneath it." },
        metrics: { case: { v: "B", tone: "red" }, mae: "0.40", quad: { v: "4", tone: "red" } },
        focus: ["tBen", "report", "parents"],
        scene: (p) => { p.ents.report = report; p.ents.parents = parents; p.links.home = L("report", "parents"); p.links.br = L("tBen", "report", { style: "dashed" }); p.flows = [{ route: ["home"], kind: "msg", label: "doing fine", rate: 0.35, speed: 40 }]; return p; },
      },
      {
        short: "Report both", chapter: "solution", title: "Say one number, decide with the other",
        body: ["<b>MAE</b> is the sentence for a committee: &ldquo;we are on average 0.4 of a band out&rdquo;. The <b>quadratic penalty</b> is the number to decide with, because it knows one catastrophe is not two slips.", "Report both. Then look at which learners sit in the <b>corner of the error table</b>: teacher says high, screener says low."],
        pair: [{ title: "Say it: MAE 0.40", text: "Easy to explain. Blind to how big each miss was." }, { title: "Decide with it: penalty 4", text: "Makes the two-band miss cost what it costs.", tone: "green" }],
        metrics: { case: { v: "B", tone: "red" }, mae: "0.40", quad: { v: "4", tone: "red" } },
        focus: ["committee", "mae", "sq", "out"],
        scene: (p) => { delete p.ents.tBen.state; p.ents.committee = committee; p.links.cm = L("mae", "committee", { style: "dashed", label: "say this", labelTone: "blue" }); p.flows = []; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Bands are <b>ordered</b>, so a miss has a size: one band out is a slip, two bands out is a catastrophe.", "<b>MAE</b> averages the bands out: 0.40 for two slips and 0.40 for Ben sent home as low.", "The <b>quadratic penalty</b> squares each miss first: 2 for case A, 4 for case B.", "Say MAE, <b>decide with the penalty</b>, report both, and check the corner of the error table."],
        metrics: { case: { v: "B", tone: "red" }, mae: "0.40", quad: { v: "4", tone: "red" } },
        frame: "all",
        scene: (p) => { p.ents.sq = sq(4); p.flows = []; return p; },
      },
    ],
  };
})();
