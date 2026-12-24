/* Walkthrough on The ranked list tab: underneath its low, med and high labels the screener scores every
   learner, so the class is a ranked list and the cut is a choice. Scores and needs are the tab's twelve rows
   (Mira 0.91 ... Noor 0.44). The model's banding cuts after rank 5 (precision 0.60, recall 0.75); one row up
   gives 0.75 and 0.75 for free; reaching Noor at rank 12 gives recall 1.00 at precision 0.33, eight false
   flags and 160 teacher minutes. Average precision stays 0.77 at every cut. */
(window.WALKS = window.WALKS || {})["metrics-mrank"] = (function () {
  const ROWS = [["Mira", 0.91, 1], ["Ben", 0.88, 1], ["Kai", 0.86, 0], ["Lena", 0.79, 1], ["Tara", 0.71, 0], ["Ravi", 0.66, 0],
    ["Suki", 0.62, 0], ["Tom", 0.58, 0], ["Ana", 0.55, 0], ["Leo", 0.51, 0], ["Zara", 0.47, 0], ["Noor", 0.44, 1]];
  /* each layer is one learner, best score on top; k is how many are flagged, null before any cut */
  const items = (k) => ROWS.map(([n, sc, need], i) => {
    const text = n + " " + sc.toFixed(2);
    if (k == null) return { text, tint: need ? "violet" : "slate", tone: need ? "violet" : "muted" };
    const fl = i < k;
    return { text, tint: need ? (fl ? "green" : "red") : fl ? "amber" : "slate", tone: need ? (fl ? "green" : "red") : fl ? "amber" : "muted" };
  });
  const list = (k, tag) => ({ type: "layers", x: 0, y: 0, s: 1.05, size: 44, h: 6, taper: 0.42, label: "The ranked list", items: items(k), tags: tag ? [{ text: tag, tone: "amber" }] : [] });
  const scr = { type: "chip", x: -7, y: 7, s: 1.25, glyph: "AI", tint: "blue", label: "The screener", tags: [{ text: "a score for everyone", tone: "blue" }] };
  const bar = (x, y, label, v, tint, text, tone) => ({ type: "bar", x, y, v, max: 1, ghost: true, w: 1.3, s: 0.85, tint, label, tags: [{ text, tone }] });
  const rec = (v, tone) => bar(-8, 0, "Recall", v, "green", v.toFixed(2), tone || "amber");
  const prec = (v, tone) => bar(-11, 3, "Precision", v, tone === "red" ? "rose" : "amber", v.toFixed(2), tone || "amber");
  const ap = { type: "bar", x: -14, y: 6, v: 0.77, max: 1, ghost: true, w: 1.3, s: 0.85, tint: "blue", label: "Average precision", tags: [{ text: "0.77", tone: "blue" }] };
  const ff = (n) => ({ type: "cells", x: 11, y: 3, n: 8, cols: 4, s: 1.25, fill: n, tint: "amber", label: "Fine learners flagged", tags: [{ text: n * 20 + " teacher minutes", tone: "amber" }] });
  const committee = { type: "crowd", x: 0, y: 12, n: 4, label: "The committee", tags: [{ text: "recall at least 0.9", tone: "violet" }] };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const scoring = [{ route: ["sl"], kind: "req", label: "score", rate: 0.5, speed: 46 }];
  return {
    title: "The curve belongs to the model, the cut belongs to you",
    summary: "Underneath its low, med and high labels the screener gives every learner a score, so the class becomes a ranked list. Move the cut down the list: up one row for a free improvement, down to rank twelve to reach Noor, and watch the one number that never moves.",
    plain: "the screener does not only say low, med or high. It gives each learner a score, and sorting the scores gives a ranked list. Where you cut that list decides who gets a follow-up, and every cut trades found learners against false flags. This walk moves the cut through twelve learners from the lab's class and shows which number belongs to the model and which decision belongs to people.",
    reallife: "A waiting list at a busy clinic. A nurse sorts the patients by how urgent they look, and that order is the nurse's job. How far down the list the doctors get today depends on how many doctors the clinic pays for, and that is a decision for the people who run it.",
    startby: "Press Next to see the ranked list. Then watch the coloured layers and the bars as the cut moves after rank 5, rank 4 and rank 12. Arrow keys work too.",
    terms: [
      ["score", "the screener's raw number for each learner, before any low, med or high label"],
      ["ranked list", "the learners sorted by score, highest first"],
      ["cut", "the place in the ranked list above which everyone is flagged; also called the threshold or operating point"],
      ["banding", "the screener's default cuts that turned scores into low, med and high"],
      ["flagged", "picked for a teacher's follow-up"],
      ["false flag", "a learner flagged who did not need support, costing twenty teacher minutes"],
      ["recall", "of the learners who needed support, the share you flagged"],
      ["precision", "of the learners you flagged, the share who needed support"],
      ["PR curve", "precision and recall at every possible cut, drawn as one line"],
      ["average precision", "the area under that curve: one number for the whole ranking, the same at every cut"],
      ["committee", "the people at the learning centres who decide how many follow-ups to pay for"],
    ],
    metrics: [{ k: "cut", label: "Cut after rank" }, { k: "rec", label: "Recall" }, { k: "prec", label: "Precision" }, { k: "ap", label: "Average precision" }],
    legend: [{ kind: "req", label: "a learner being scored" }],
    goals: [
      { text: "Why a score turns the cut into a choice", step: 1 },
      { text: "How moving the cut trades recall against precision", step: 4 },
      { text: "Which number belongs to the model", step: 5 },
      { text: "Which decision belongs to people", step: 6 },
    ],
    steps: [
      {
        short: "Scores", chapter: "concept", title: "Underneath every label is a score",
        body: ["The screener labels learners low, med or high. Underneath, it gives <b>every learner a score</b>. Sort the scores and you have a <b>ranked list</b>: twelve learners here, highest first.", "The four who need support are in violet. They are not all at the top. Kai, who is fine, outscores Lena."],
        table: { head: ["Needs support", "Rank", "Score"], rows: [["Mira", "1", "0.91"], ["Ben", "2", "0.88"], ["Lena", "4", "0.79"], ["Noor", "12", "0.44"]] },
        callout: { kind: "idea", text: "A score means a ranking, and a ranking means the cut is a choice." },
        metrics: { cut: "–", rec: "–", prec: "–", ap: "–" },
        focus: ["list", "scr"],
        scene: { ents: { list: list(null), scr }, links: { sl: L("scr", "list") }, flows: scoring },
      },
      {
        short: "Default", chapter: "how", title: "The model's own cut: after rank 5",
        body: ["The screener's banding drew the line <b>after rank 5</b>. Five learners are flagged: Mira, Ben and Lena rightly, Kai and Tara as false flags. Noor, at rank 12, is missed.", "That gives <b>precision 0.60</b> and <b>recall 0.75</b>. Nobody chose this line; somebody else's default did."],
        changes: ["+ Cut after rank 5: 5 flagged", "+ 3 found, 2 false flags, 1 missed"],
        metrics: { cut: "5 (default)", rec: "0.75", prec: "0.60", ap: "–" },
        focus: ["list", "rec", "prec", "ff"],
        scene: (p) => { delete p.ents.scr; delete p.links.sl; p.ents.list = list(5, "cut after rank 5"); p.ents.rec = rec(0.75); p.ents.prec = prec(0.6); p.ents.ff = ff(2); p.flows = []; return p; },
      },
      {
        short: "Up one", chapter: "technique", title: "One row up: a free improvement",
        body: ["Move the cut <b>up one row</b>, to after rank 4. Tara's false flag disappears, and nobody new is missed.", "Precision rises to <b>0.75</b> and recall stays at <b>0.75</b>. The model's own cut was beatable, which is the whole argument for evaluating the score rather than trusting the label."],
        changes: ["~ Cut: after rank 5 → after rank 4", "- Tara no longer flagged", "~ Precision: 0.60 → 0.75"],
        metrics: { cut: { v: "4", tone: "green" }, rec: "0.75", prec: { v: "0.75", tone: "green" }, ap: "–" },
        focus: ["list", "prec", "ff"],
        scene: (p) => { p.ents.list = list(4, "cut after rank 4"); p.ents.prec = prec(0.75, "green"); p.ents.ff = ff(1); return p; },
      },
      {
        short: "Reach Noor", chapter: "tradeoff", title: "All the way down to Noor",
        body: ["Noor needs help and sits at <b>rank 12</b>, score 0.44. To reach her the cut must go to the bottom: all twelve flagged.", "Recall reaches <b>1.00</b>. Precision falls to <b>0.33</b>: eight false flags, 160 teacher minutes, to stop one learner losing a term of help."],
        changes: ["~ Cut: after rank 4 → after rank 12", "+ Noor found", "+ 8 false flags, 160 teacher minutes"],
        metrics: { cut: { v: "12", tone: "amber" }, rec: { v: "1.00", tone: "green" }, prec: { v: "0.33", tone: "red" }, ap: "–" },
        focus: ["list", "rec", "prec", "ff"],
        scene: (p) => { p.ents.list = list(12, "cut after rank 12"); p.ents.rec = rec(1, "green"); p.ents.prec = prec(0.33, "red"); p.ents.ff = ff(8); return p; },
      },
      {
        short: "Never moves", chapter: "insight", title: "The number that never moved",
        body: ["Draw precision and recall at every possible cut as one line: the <b>PR curve</b>. The area under it is <b>average precision</b>, 0.77 here.", "It never moved while you moved the cut, because it describes the whole ranking, not one cut. That makes it the number for comparing model A with model B."],
        table: { head: ["Cut after", "Precision, recall", "Average precision"], rows: [["rank 5", "0.60, 0.75", "0.77"], ["rank 4", "0.75, 0.75", "0.77"], ["rank 12", "0.33, 1.00", "0.77"]] },
        metrics: { cut: "any", rec: "moves", prec: "moves", ap: { v: "0.77, always", tone: "green" } },
        focus: ["ap", "rec", "prec", "list"],
        scene: (p) => { p.ents.ap = Object.assign({}, ap, { tags: [{ text: "0.77", tone: "blue" }, { text: "the model's, at every cut", tone: "green" }] }); return p; },
      },
      {
        short: "Your cut", chapter: "solution", title: "The cut belongs to the committee",
        body: ["Whether eight false flags are worth Noor's term is a question about learners and budgets. It belongs to <b>people</b>, not to the model.", "A request a committee can actually decide: <b>&ldquo;recall at least 0.9, and tell me what precision that costs&rdquo;</b>. Here that means the cut after rank 12, at precision 0.33."],
        pair: [{ title: "The model's", text: "The curve, and its average precision of 0.77. Use it to compare one model with another." }, { title: "The committee's", text: "The cut on that curve: a policy about learners and teacher time.", tone: "green" }],
        metrics: { cut: { v: "12", tone: "amber" }, rec: { v: "1.00", tone: "green" }, prec: { v: "0.33", tone: "red" }, ap: "0.77" },
        focus: ["committee", "list", "ff"],
        scene: (p) => { p.ents.committee = committee; p.links.cl = L("committee", "list", { style: "dashed", label: "the cut", labelTone: "violet" }); p.flows = [{ route: ["cl"], kind: "msg", label: "decide", rate: 0.35, speed: 40 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Under every low, med or high label is a <b>score</b>, so the class is a <b>ranked list</b> and the cut is a choice.", "The model's default cut after rank 5 was <b>beatable</b>: one row up kept recall at 0.75 and lifted precision to 0.75.", "Reaching Noor at rank 12 costs <b>eight false flags</b>, 160 teacher minutes, at precision 0.33.", "<b>Average precision</b>, 0.77, is the model's and never moves. The <b>cut</b> is the committee's."],
        metrics: { cut: { v: "12", tone: "amber" }, rec: { v: "1.00", tone: "green" }, prec: { v: "0.33", tone: "red" }, ap: "0.77" },
        frame: "all",
        scene: (p) => { p.flows = []; return p; },
      },
    ],
  };
})();
