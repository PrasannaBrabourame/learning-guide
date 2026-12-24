/* Walkthrough: the threshold, told with the lab's own class of twenty. The screener scores every
   learner; you choose the line above which you flag. Scores are the ranked-list tab's: Mira 0.91,
   Ben 0.88, Kai 0.86, Lena 0.79, Tara 0.71 ... Noor 0.44, the other eight below 0.40. Four learners
   (Mira, Ben, Lena, Noor) really need reading support. The tray holds the class in score order, so
   every line is a cut in reading order: 0.70 flags the first five, 0.40 the first twelve, 0.87 the
   first two. */
(window.WALKS = window.WALKS || {}).metrics = (function () {
  const SCORES = [".91", ".88", ".86", ".79", ".71", ".66", ".62", ".58", ".55", ".51", ".47", ".44", "", "", "", "", "", "", "", ""];
  const INITIALS = ["M", "B", "K", "L", "T", "", "", "", "", "", "", "N", "", "", "", "", "", "", "", ""];
  const NEED = [0, 1, 3, 11];
  /* violet: needs support, before any line. After a line: green found, amber a false alarm, red missed */
  const colours = (k) => SCORES.map((_, i) => {
    const need = NEED.includes(i);
    if (k == null) return need ? "violet" : "paper";
    return i < k ? (need ? "green" : "amber") : need ? "red" : "paper";
  });
  /* the tags float clear of the tray, so the scores on the back row stay readable */
  const tray = (k, glyphs, tags) => ({ type: "cells", x: 0, y: 0, n: 20, cols: 5, s: 1.2, fill: colours(k), glyphs, label: "The class of twenty", tags: (tags || []).map((t) => Object.assign({ dy: -34 }, t)) });
  const scr = { type: "chip", x: -8, y: 6, s: 1.2, glyph: "AI", tint: "blue", label: "The screener" };
  const bar = (x, y, label, v, tint, text, tone) => ({ type: "bar", x, y, v, max: 1, ghost: true, w: 1.3, s: 0.85, tint, label, tags: [{ text, tone }] });
  const line = (v, text, tone) => bar(3, -6, "The line", v, "orange", text || "flag above " + v.toFixed(2), tone || "amber");
  const rec = (v, tone) => bar(5, -8, "Recall", v, "green", v.toFixed(2), tone);
  const prec = (v, tone) => bar(7, -10, "Precision", v, tone === "red" ? "rose" : "amber", v.toFixed(2), tone);
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const at = (k, glyphs, tags, extra) => (p) => { p.ents.tray = tray(k, glyphs, tags); Object.assign(p.ents, extra || {}); p.links.s = L("scr", "tray"); return p; };
  return {
    title: "Where to draw the line",
    summary: "The screener scores every learner in the class of twenty. You choose the line above which you flag, and every place you put it trades missed learners against false alarms. Walk the line down and up and read the numbers.",
    plain: "the screener does not say yes or no. It gives every learner a score, and you choose the line above which you flag them for reading support. Set the line low and you find everyone who needs help, plus a crowd who do not. Set it high and you flag only the sure cases, and miss some who matter. This walk takes the lab's class of twenty, four of whom really need support, and moves the line.",
    reallife: "A smoke alarm's sensitivity dial. Turn it up and it catches every fire and every slice of toast. Turn it down and breakfast is peaceful and one real fire goes unnoticed. The right setting depends on what a missed fire costs compared with a false alarm.",
    startby: "Press Next to score the class. Then step on as the line sits at 0.70, drops to 0.40 and rises to 0.87. Each time, watch the colours in the class tray and the two bars. Arrow keys work too.",
    terms: [
      ["the screener", "the AI model that reads each learner's notes and scores how likely they are to need reading support"],
      ["score", "the number the screener gives a learner, from 0 to 1; the tray shows the class best score first"],
      ["threshold, the line", "the score above which you flag a learner; everyone below is left alone"],
      ["flagged", "picked out for a follow-up from a teacher"],
      ["found, false alarm, missed", "green: flagged and needed it; amber: flagged but fine; red: needed support and not flagged"],
      ["false alarm", "a learner flagged who did not need support; each costs a teacher twenty minutes"],
      ["miss", "a learner who needed support and was not flagged; it costs a term of help"],
      ["precision", "of the learners you flagged, the share who really needed it"],
      ["recall", "of the learners who really needed it, the share you flagged"],
      ["ranked list", "the class sorted by score, best first; in the ranked-list tab you drag the line yourself"],
    ],
    metrics: [{ k: "line", label: "The line" }, { k: "caught", label: "Found, of 4" }, { k: "alarms", label: "False alarms" }, { k: "prec", label: "Precision" }],
    legend: [{ kind: "req", label: "a learner being scored" }],
    goals: [
      { text: "The screener gives scores; the line is your decision", step: 2 },
      { text: "What recall and precision count", step: 4 },
      { text: "Why lowering the line raises one and lowers the other", step: 5 },
      { text: "How the cost of a miss picks the line", step: 7 },
    ],
    steps: [
      {
        short: "The class", chapter: "problem", title: "Twenty learners, four who need help",
        body: ["A learning centre runs its AI screener over one <b>class of twenty</b>. Their teacher says four genuinely need reading support: Mira, Ben, Lena and Noor, in violet.", "The screener does not see the teacher's view. It reads each learner's observation notes and <b>scores</b> how likely they are to need help."],
        table: { head: ["The class", "Learners"], rows: [["need reading support", "4: Mira, Ben, Lena, Noor"], ["fine", "16"]] },
        callout: { kind: "idea", text: "The screener's job is to score. Deciding what score is worth a follow-up is yours, and it is a decision about learners and teacher time." },
        metrics: { line: null, caught: null, alarms: null, prec: null },
        focus: ["tray", "scr"],
        scene: {
          ents: { tray: tray(null, INITIALS, [{ text: "4 need support", tone: "violet" }]), scr },
          links: { s: L("scr", "tray", { label: "reads the notes" }) },
          flows: [{ route: ["s"], rate: 0.8, speed: 50 }],
        },
      },
      {
        short: "Scores", chapter: "technique", title: "Every learner gets a score, not a verdict",
        body: ["The screener gives each learner a <b>number from 0 to 1</b>, and the tray now shows the class best first. Mira 0.91, Ben 0.88, Lena 0.79. Noor scores only 0.44.", "And Kai, who is fine, scores 0.86. Twelve learners score 0.44 or more; the other eight score below 0.40. Somewhere on this list you must <b>draw a line</b>."],
        table: { head: ["Learner", "Score", "Needs support"], rows: [["Mira", "0.91", "yes"], ["Ben", "0.88", "yes"], ["Kai", "0.86", "no"], ["Lena", "0.79", "yes"], ["Noor", "0.44", "yes"]] },
        changes: ["+ Twenty scores, Mira 0.91 at the top"],
        metrics: { line: null, caught: null, alarms: null, prec: null },
        focus: ["tray", "scr"],
        scene: (p) => { p.ents.tray = tray(null, SCORES, [{ text: "best score first", tone: "blue" }]); p.links.s = L("scr", "tray", { label: "scores" }); return p; },
      },
      {
        short: "Default", chapter: "technique", title: "Draw the line at 0.70",
        body: ["The screener's own default flags anyone above <b>0.70</b>: the first five in the tray. Mira, Ben and Lena need it; Kai and Tara do not.", "Noor, at 0.44, is <b>missed</b>. Of the four who needed support, three were found. Of the five flagged, three needed it."],
        table: { head: ["At 0.70", "Learners"], rows: [["flagged", "5"], ["needed it", "3"], ["false alarms", "2"], ["missed", "1"]] },
        changes: ["+ The line at 0.70", "~ 5 flagged: 3 right, 2 false alarms, 1 missed"],
        metrics: { line: "0.70", caught: { v: "3", tone: "amber" }, alarms: { v: 2, tone: "amber" }, prec: "0.60" },
        focus: ["tray", "line"],
        scene: at(5, SCORES, [{ text: "5 flagged", tone: "amber" }], { line: line(0.7) }),
      },
      {
        short: "Two numbers", chapter: "insight", title: "Recall and precision",
        body: ["<b>Recall</b> is how many of the learners who needed support you found: 3 of 4, 0.75. <b>Precision</b> is how many of your flags were right: 3 of 5, 0.60.", "Every line you draw gives a pair. Moving the line trades one against the other. No setting maximises both."],
        callout: { kind: "idea", text: "Recall asks: did we find them? Precision asks: when we flagged, were we right? Say which one you mean, every time." },
        metrics: { line: "0.70", caught: { v: "3 (recall 0.75)", tone: "amber" }, alarms: { v: 2, tone: "amber" }, prec: "0.60" },
        focus: ["rec", "prec", "line"],
        scene: (p) => { p.ents.rec = rec(0.75, "amber"); p.ents.prec = prec(0.6, "amber"); return p; },
      },
      {
        short: "Lower", chapter: "tradeoff", title: "Lower the line to 0.40",
        body: ["Lower the line to 0.40 and the first twelve are flagged. All four who need support are found, Noor included, and so are eight who were fine. <b>Recall 1.00</b>, <b>precision 0.33</b>.", "Eight false alarms at twenty minutes each is 160 teacher minutes. Whether that is worth paying depends on what a miss costs."],
        table: { head: ["At 0.40", "Learners"], rows: [["flagged", "12"], ["needed it", "4"], ["false alarms", "8"], ["missed", "0"]] },
        changes: ["~ The line at 0.40", "~ 12 flagged: 4 right, 8 false alarms, 0 missed"],
        metrics: { line: "0.40", caught: { v: "4 (recall 1.00)", tone: "green" }, alarms: { v: 8, tone: "red" }, prec: { v: "0.33", tone: "red" } },
        focus: ["tray", "line", "rec", "prec"],
        scene: at(12, SCORES, [{ text: "160 teacher minutes", tone: "amber" }], { line: line(0.4), rec: rec(1, "green"), prec: prec(0.33, "red") }),
      },
      {
        short: "Higher", chapter: "tradeoff", title: "Raise the line to 0.87",
        body: ["Raise it to 0.87, just above Kai, and only Mira and Ben are flagged, both rightly. <b>Precision 1.00</b>. But Lena and Noor slip through: <b>recall 0.50</b>.", "Compared with the default, you saved forty teacher minutes and cost Lena a term of help. If a miss costs more than a false alarm, this is the wrong line."],
        callout: { kind: "warn", text: "A high-precision screener that misses half the learners who need help can look excellent in a demo and be useless in a classroom. Ask what a miss costs." },
        changes: ["~ The line at 0.87", "~ 2 flagged: 2 right, 0 false alarms, 2 missed"],
        metrics: { line: "0.87", caught: { v: "2 (recall 0.50)", tone: "red" }, alarms: { v: 0, tone: "green" }, prec: { v: "1.00", tone: "green" } },
        focus: ["tray", "line", "rec", "prec"],
        scene: at(2, SCORES, [{ text: "Lena and Noor missed", tone: "red" }], { line: line(0.87), rec: rec(0.5, "red"), prec: prec(1, "green") }),
      },
      {
        short: "The choice", chapter: "solution", title: "Let the costs pick the line",
        body: ["A missed learner loses a <b>term of help</b>. A false alarm costs a teacher <b>twenty minutes</b>. A term is worth far more, so the line goes low enough to reach Noor, around 0.40.", "The centre accepts 160 minutes of extra follow-ups. Different decision, different costs, different line: if a flag moved a learner out of class for a term, the line would go higher."],
        pair: [{ title: "A miss", text: "One learner loses a term of help." }, { title: "A false alarm", text: "One teacher loses twenty minutes.", tone: "green" }],
        changes: ["~ The line set by cost: 0.40 here"],
        metrics: { line: "0.40", caught: { v: "4 (recall 1.00)", tone: "green" }, alarms: { v: 8, tone: "amber" }, prec: "0.33" },
        focus: ["tray", "line"],
        scene: at(12, SCORES, [{ text: "160 teacher minutes", tone: "amber" }], { line: line(0.4, "set by cost", "green"), rec: rec(1, "green"), prec: prec(0.33, "amber") }),
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["The screener gives <b>scores</b>; the <b>line</b> is your decision.", "<b>Recall</b>: of the learners who needed support, how many you found. <b>Precision</b>: of those you flagged, how many needed it.", "Moving the line trades one against the other; nothing maximises both.", "The <b>cost of a miss</b> (a term of help) against the <b>cost of a false alarm</b> (twenty teacher minutes) picks the line."],
        callout: { kind: "next", text: "The next tabs reuse this same class. In the ranked-list tab you drag this line yourself; in found vs flagged you weigh the two mistakes." },
        metrics: { line: "0.40", caught: { v: "4 (recall 1.00)", tone: "green" }, alarms: { v: 8, tone: "amber" }, prec: "0.33" },
        frame: "all",
      },
    ],
  };
})();
