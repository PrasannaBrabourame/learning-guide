/* Walkthrough on the Gates that never flake tab: Ben's draft report, about to go to his parents, carries four
   faults: an internal code (L3.2), another learner's name (Kai), a band outside the allowed list ("medium"), and a
   reading score of 0.88 marked low. Four deterministic gates catch them: no model, no labels, no sample size. A
   hundred re-runs give a hundred identical verdicts and 0 flakes. Gates run on every report; model graders come
   after this door, on samples, never instead. Then the deadband: Kai +0.0004 and Lena -0.0003 sit in opposite
   columns; a +/-0.05 deadband puts both in No change, while Tara (-0.31) and Mira (+0.28) keep their columns. */
(window.WALKS = window.WALKS || {})["metrics-mgate"] = (function () {
  const FAULTS = [{ text: "L3.2", tone: "red" }, { text: "Kai", tone: "red" }, { text: "medium", tone: "red" }, { text: "0.88, low", tone: "red" }];
  const report = (tags) => ({ type: "doc", x: -10, y: -4, s: 1.3, lines: 5, tint: "paper", label: "Ben's draft", tags });
  const gates = (lit, tag) => ({ type: "rack", x: -4, y: -4, n: 4, s: 1.15, lit, label: "Four gates", tags: [tag] });
  const parents = { type: "crowd", x: 8, y: -4, n: 2, label: "Ben's parents" };
  const judge = { type: "chip", x: 2, y: -4, s: 0.95, glyph: "JUDGE", tint: "orange", label: "Model judge", tags: [{ text: "a sample", tone: "amber" }] };
  const runs = { type: "cells", x: -2, y: -12, n: 100, cols: 10, s: 0.55, fill: 100, tint: "green", label: "100 re-runs", tags: [{ text: "0 flakes", tone: "green" }] };
  /* the dashboard: three columns on the floor, the learners standing in them */
  const zone = (x, w, tint, label) => ({ type: "zone", x, y: 4, w, d: 6, tint, label, labelAt: "back" });
  const kid = (x, label, text, tone) => ({ type: "person", x, y: 8.5, s: 1.2, label, tags: [{ text, tone }] });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const held = { route: ["rg"], kind: "msg", label: "Ben's report", fail: 0.9, rate: 0.35, speed: 40 };
  const pass = { route: ["rg", "gp"], kind: "msg", label: "Ben's report", rate: 0.35, speed: 40 };
  return {
    title: "Gates first, judgement later",
    summary: "Ben's draft report is about to go home with four faults in it. Four plain rules catch all four, the same way every time. Then a dashboard splits two learners 0.0007 apart into opposite columns, and a small no-change zone fixes it.",
    plain: "before anything reaches a parent, run checks that cannot change their mind. Search the text for a pattern, check the class list, check a list of allowed words, and check that a score matches its label. Each one is right or wrong about each report, every time, so it can run on every report. A dashboard needs the same care: a column boundary with no tolerance turns decimal noise into a worried conversation at home.",
    reallife: "A lift that will not move while its doors are open. It does not check a sample of trips or weigh an opinion: the rule fires the same way every time. The engineer who services the lift still matters, just not for the doors.",
    startby: "Press Next to see Ben's draft and its four faults. Watch the four lamps on the gates, and whether the report gets past them. Arrow keys work too.",
    terms: [
      ["gate", "a check that holds a report back when it trips, that is, when its rule finds a fault; it gives no score"],
      ["lamp", "one light per gate: red when that gate trips, green when it is clear"],
      ["internal code", "a label staff use for a part of the curriculum, such as L3.2; it means nothing to a parent"],
      ["regex", "a text pattern a program searches for, such as a letter, a digit, a dot and a digit, which finds L3.2"],
      ["roster check", "the gate that looks for any name on the class list other than Ben's"],
      ["privacy incident", "one family being shown something about another family's child"],
      ["band", "low, med or high: the level of support a report names; the score-band consistency gate checks that a score of 0.70 or above carries the band high"],
      ["enum", "a field only allowed to hold values from a fixed list, here low, med or high; the enum validity gate checks it"],
      ["strict reader", "a program further down the line that accepts only the listed values and shows a blank for anything else"],
      ["verdict", "a gate's answer for one report: held or clear"],
      ["flake", "a check that passes and fails on different runs of the same thing"],
      ["deterministic", "the same input always gives the same verdict, so one document is enough to test it"],
      ["model judge", "an AI model asked to grade reports; it gives an opinion, so its answers can vary"],
      ["sample", "a handful of reports picked to check, instead of every one"],
      ["statistical check", "a check run on a sample of reports, whose answer is a score or a rate, not a yes or a no"],
      ["model grader", "a model that scores reports; the table of quality scores it fills is a scorecard"],
      ["dashboard", "the screen that sorts learners into columns for teachers: Needs attention (a teacher steps in), No change and Improving"],
      ["term-on-term change", "how far a learner's scores moved since last term: here an average of at most four domain scores"],
      ["domain score", "a score for one area of learning, such as reading or writing"],
      ["deadband", "a small zone around zero treated as no change, so decimal noise cannot flip a label"],
      ["decimal noise", "tiny differences in the last decimal places that no teacher could ever observe"],
    ],
    metrics: [{ k: "held", label: "Gates tripped" }, { k: "flakes", label: "Flakes in 100 runs" }, { k: "band", label: "Deadband" }],
    legend: [{ kind: "msg", label: "Ben's report on its way home" }, { kind: "ping", label: "one re-run of the gates" }],
    goals: [
      { text: "What a gate is, and the four that guard a parent report", step: 3 },
      { text: "Why a plain rule gives the same verdict every time", step: 5 },
      { text: "Why gates run first, and judges run on samples", step: 6 },
      { text: "How a deadband stops noise flipping a label", step: 8 },
    ],
    steps: [
      {
        short: "The draft", chapter: "problem", title: "A draft with four faults, on its way home",
        body: ["Ben's report is a draft, about to go to his parents. <b>Four faults</b> are planted in it, one per red tag.", "<b>Nothing stands between</b> this draft and home yet. Every fault would land on the kitchen table, in front of his parents."],
        table: { head: ["In the draft", "What is wrong"], rows: [["(code L3.2)", "a code only staff understand"], ["like his classmate Kai", "another child's name"], ["writing band “medium”", "not one of the allowed bands"], ["reading score 0.88, band low", "the number and the label disagree"]] },
        metrics: { held: "–", flakes: "–", band: "–" },
        focus: ["report", "parents"],
        scene: {
          ents: { report: report(FAULTS), parents },
          links: { rp: L("report", "parents", { label: "goes home" }) },
          flows: [{ route: ["rp"], kind: "msg", label: "Ben's report", rate: 0.35, speed: 40 }],
        },
      },
      {
        short: "Text gates", chapter: "how", title: "Two gates that read the words",
        body: ["A <b>gate</b> is a plain rule that holds the report when it trips. Lamp one is the code scan: a <b>regex</b> that matches a letter, a digit, a dot and a digit. It finds L3.2.", "Lamp two is the roster check: any name on the class list except Ben's. It finds Kai. That is a <b>privacy incident</b>, not a quality issue."],
        table: { head: ["Gate", "The rule", "It found"], rows: [["code scan", "a regex over the text", "L3.2"], ["roster check", "the class list minus Ben", "Kai"]] },
        changes: ["+ four gates between the draft and home", "~ lamps one and two: red", "~ the report is held"],
        metrics: { held: { v: "2", tone: "red" }, flakes: "–", band: "–" },
        focus: ["report", "gates"],
        scene: (p) => {
          p.ents.gates = gates(["bad", "bad", "off", "off"], { text: "2 tripped", tone: "red" });
          delete p.links.rp; p.links.rg = L("report", "gates"); p.links.gp = L("gates", "parents");
          p.flows = [held]; return p;
        },
      },
      {
        short: "Field gates", chapter: "how", title: "Two gates that check the fields",
        body: ["Lamp three is <b>enum validity</b>: a band must be low, med or high. “Medium” is not on the list, so a strict reader further on would show a blank.", "Lamp four is <b>score-band consistency</b>: a score of 0.70 or above must carry the band high. A reading score of 0.88 marked low contradicts itself."],
        table: { head: ["Gate", "The rule", "It found"], rows: [["enum validity", "the band is low, med or high", "medium"], ["score-band consistency", "0.70 or above means high", "0.88 marked low"]] },
        callout: { kind: "idea", text: "No model, no labels, no sample size. Each gate is a mechanical rule about one document." },
        metrics: { held: { v: "4", tone: "red" }, flakes: "–", band: "–" },
        focus: ["report", "gates"],
        scene: (p) => { p.ents.gates = gates(["bad", "bad", "bad", "bad"], { text: "4 tripped", tone: "red" }); return p; },
      },
      {
        short: "Release", chapter: "solution", title: "Fix the four faults, and the report goes home",
        body: ["Fix each fault and its lamp turns green. Drop the code, take out Kai's name, write med, and set the band to high.", "Nothing was scored, weighed or sampled. The fixing was <b>mechanical</b>, and the report <b>goes home</b>."],
        changes: ["- (code L3.2)", "~ like his classmate Kai → showing patience with tricky pages", "~ medium → med", "~ band low → band high"],
        callout: { kind: "tip", text: "The roster check catches a disclosure, not a quality problem, using only the class list you already hold." },
        metrics: { held: { v: "0", tone: "green" }, flakes: "–", band: "–" },
        focus: ["report", "gates", "parents"],
        scene: (p) => {
          p.ents.report = report([{ text: "4 fixes", tone: "green" }]);
          p.ents.gates = gates(["ok", "ok", "ok", "ok"], { text: "0 tripped", tone: "green" });
          p.flows = [pass]; return p;
        },
      },
      {
        short: "100 runs", chapter: "insight", title: "A hundred runs, a hundred identical verdicts",
        body: ["Re-run the four gates on the same report a hundred times. Every run gives the same <b>verdict</b>, so the flakes come to <b>0</b>.", "There is no judgement here, so nothing can have an off day. Each rule is exactly right or wrong about each report. That is what <b>deterministic</b> means."],
        table: { head: ["Re-run the gates", "Result"], rows: [["runs", "100"], ["identical verdicts", "100"], ["flakes", "0"], ["sample size needed", "1 document"]] },
        metrics: { held: { v: "0", tone: "green" }, flakes: { v: "0", tone: "green" }, band: "–" },
        focus: ["gates", "runs"],
        scene: (p) => {
          p.ents.runs = runs; p.links.gr = L("gates", "runs", { style: "dashed" });
          p.flows = [pass, { route: ["gr"], kind: "ping", rate: 2, speed: 70 }]; return p;
        },
      },
      {
        short: "Gates first", chapter: "tradeoff", title: "Gates on every report, a judge on a sample",
        body: ["A gate never flakes, so it runs on <b>every single report</b>. Statistical checks, such as a model judge's scores, run on <b>samples</b>.", "Each lamp is a rule a first-year programmer could write in an afternoon. Together they catch the worst failures this system can produce."],
        pair: [{ title: "Gates: every report", text: "Plain rules. The same verdict every time.", tone: "green" }, { title: "Model judge: a sample", text: "An opinion. It comes after the gates, never instead." }],
        callout: { kind: "warn", text: "Model graders and scorecards come after this door, never instead of it." },
        metrics: { held: { v: "0", tone: "green" }, flakes: { v: "0", tone: "green" }, band: "–" },
        focus: ["gates", "judge", "parents"],
        scene: (p) => {
          p.ents.judge = judge; delete p.links.gp;
          p.links.gj = L("gates", "judge"); p.links.jp = L("judge", "parents");
          p.flows = [{ route: ["rg", "gj", "jp"], kind: "msg", label: "Ben's report", rate: 0.35, speed: 40 }]; return p;
        },
      },
      {
        short: "0.0007", chapter: "problem", title: "0.0007 apart, opposite columns",
        body: ["A dashboard sorts learners by their <b>term-on-term change</b>: an average of at most four domain scores. The column depends only on its sign.", "Lena moved -0.0003 and Kai +0.0004. They are <b>0.0007 apart</b>, yet Lena lands in Needs attention, the column that asks a teacher to step in."],
        table: { head: ["Learner", "Change", "Column"], rows: [["Tara", "-0.31", "Needs attention"], ["Lena", "-0.0003", "Needs attention"], ["Kai", "+0.0004", "Improving"], ["Mira", "+0.28", "Improving"]] },
        callout: { kind: "warn", text: "The screener is not wrong here. A boundary with no tolerance is measuring noise, and starting a worried conversation at home." },
        metrics: { held: { v: "0", tone: "green" }, flakes: { v: "0", tone: "green" }, band: { v: "none", tone: "red" } },
        focus: ["zNA", "zIm", "tara", "lena", "kai", "mira"],
        scene: (p) => {
          p.ents.zNA = zone(-9, 8.5, "rose", "Needs attention"); p.ents.zIm = zone(0.5, 8.5, "green", "Improving");
          p.ents.tara = kid(-6, "Tara", "-0.31", "red"); p.ents.lena = kid(-2, "Lena", "-0.0003", "red");
          p.ents.kai = kid(2, "Kai", "+0.0004", "green"); p.ents.mira = kid(6, "Mira", "+0.28", "green");
          p.flows = []; return p;
        },
      },
      {
        short: "Deadband", chapter: "solution", title: "A small no-change zone stops the flip",
        body: ["Add a <b>deadband</b>: any change between -0.05 and +0.05 counts as no change. Lena and Kai both stand in it now.", "Tara and Mira keep their columns, because their changes are real. <b>Fix the boundary</b> before you measure the screener."],
        changes: ["+ No change: -0.05 to +0.05", "~ Lena: Needs attention → No change", "~ Kai: Improving → No change"],
        callout: { kind: "tip", text: "Without a deadband, the Needs attention count mostly measures decimal noise." },
        metrics: { held: { v: "0", tone: "green" }, flakes: { v: "0", tone: "green" }, band: { v: "±0.05", tone: "green" } },
        focus: ["zNA", "zNC", "zIm", "tara", "lena", "kai", "mira"],
        scene: (p) => {
          p.ents.zNA = zone(-9, 4.5, "rose", "Needs attention"); p.ents.zNC = zone(-4, 8, "slate", "No change"); p.ents.zIm = zone(4.5, 4.5, "green", "Improving");
          p.ents.lena = kid(-2, "Lena", "-0.0003", "muted"); p.ents.kai = kid(2, "Kai", "+0.0004", "muted");
          return p;
        },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Four <b>gates</b> stand between a draft and a parent: code scan, roster check, enum validity and score-band consistency.", "Each gate is a plain rule: a hundred runs give a hundred identical verdicts, with <b>0 flakes</b>.", "Gates run on <b>every report</b>. Model judges come after the door, on samples, never instead of it.", "A <b>deadband</b> of ±0.05 stops 0.0007 of noise splitting Kai and Lena into opposite columns."],
        metrics: { held: { v: "0", tone: "green" }, flakes: { v: "0", tone: "green" }, band: { v: "±0.05", tone: "green" } },
        frame: "all",
        scene: (p) => { p.flows = [{ route: ["rg", "gj", "jp"], kind: "msg", label: "Ben's report", rate: 0.35, speed: 40 }]; return p; },
      },
    ],
  };
})();
