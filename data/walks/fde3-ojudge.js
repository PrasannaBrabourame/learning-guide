/* Walkthrough on "The judge on trial" tab: a hospital wants a model to grade AI-drafted nurse handover notes.
   People agree first, the rubric and the prompt are written down, the judge is tested against the people with a
   number that corrects for luck, and only then is it trusted. */
(window.WALKS = window.WALKS || {})["fde3-ojudge"] = (function () {
  /* u runs left to right on screen, v runs top to bottom (a v unit looks half as long) */
  const at = (u, v) => ({ x: (u + v) / 2, y: (v - u) / 2 });
  const put = (o, u, v) => Object.assign({}, o, at(u, v));
  const judge = Object.assign({ type: "chip", glyph: "JUDGE", label: "The judge", tint: "violet", s: 1.5, pins: 5 }, at(0, 0));
  const drafts = Object.assign({ type: "doc", pile: 3, lines: 5, label: "Handover drafts", tint: "paper", s: 1.35 }, at(-14, 0));
  const crit = Object.assign({ type: "doc", lines: 3, label: "The criterion", tint: "amber", s: 1.2 }, at(-9, -16));
  const records = Object.assign({ type: "db", label: "Patient records", tint: "teal", s: 1.1 }, at(-9, 16));
  const out = Object.assign({ type: "doc", lines: 4, label: "Score and reasons", tint: "green", s: 1.25 }, at(14, 0));
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const seg = (w, tint, text) => ({ w, tint, text });
  const eras = Object.assign({ type: "timeline", unit: 1.35, s: 1.15, label: "How grading got cheaper",
    segs: [seg(3, "sand", "PEOPLE"), seg(3, "slate", "MATHS"), seg(3, "slate", "OVERLAP"), seg(3, "blue", "MEANING"), seg(3, "violet", "JUDGES")] }, at(6, 22));
  const nurse = (u, v, label, tint) => Object.assign({ type: "person", label, tint, s: 1.4 }, at(u, v));
  const rubric = (lines) => Object.assign({ type: "doc", lines, label: "Written guidelines", tint: "amber", s: 1.35 }, at(-2, -18));
  const prompt = Object.assign({ type: "layers", size: 46, h: 6.5, s: 1.15, taper: 0.5, label: "The judge's prompt",
    items: [{ text: "1 role: you are an evaluator", tint: "violet" }, { text: "2 the steps people follow", tint: "blue" }, { text: "3 criteria, every step defined", tint: "amber" },
      { text: "4 reasons first, then scores", tint: "teal" }, { text: "5 examples on the boundaries", tint: "green" }, { text: "6 the inputs, fenced off", tint: "slate" }] }, at(4, -16));
  const tray = (fill, glyphs, n) => Object.assign({ type: "cells", n, cols: 5, fill, glyphs, s: 1.6, label: "The rating sheet" }, at(-8, 10));
  const bar = (u, v, val, max, tint, label, tag, tone) => Object.assign({ type: "bar", v: val, max, ghost: true, w: 1.6, h: 64, tint, label, tags: [{ text: tag, tone }] }, at(u, v));
  const skewFill = [...Array(17).fill("green"), "slate", "amber", "amber"];
  const skewGlyph = [...Array(17).fill("P"), "F", "≠", "≠"];
  return {
    title: "Put the judge on trial before you trust it",
    summary: "A hospital wants a model to grade AI-drafted handover notes. Watch people agree on a rubric first, the judge's prompt get written down, percent agreement flatter a skewed sheet, and the judge join the people as one more rater.",
    plain: "an autorater, or judge, is a model that grades another model's work. It reads a criterion, the answer and what the answer was written from, and returns a score with its reasons. The tempting idea is that a judge needs no people at all. It does: people agree on what good looks like first, and then you check the judge against them with a number that corrects for lucky agreement. Only then does the judge save you time.",
    reallife: "A new examiner joins a driving school. Before anyone trusts their marks, the senior examiners agree on a marking sheet, and the newcomer marks tests the seniors have already marked. If their marks line up as well as the seniors line up with each other, they can mark on their own.",
    startby: "Press Next to meet the judge, then watch people agree before it is trusted. Arrow keys work too.",
    terms: [
      ["autorater", "a model that scores another model's answer against a criterion and explains why; also called a judge"],
      ["judge", "the same thing as an autorater: a model that grades, which must itself be checked against people"],
      ["criterion", "one thing a rubric scores, on a scale with every step written down"],
      ["rubric", "the set of criteria and their scales: what a 5 looks like, what a 1 looks like"],
      ["labelled data", "examples that people have already scored, used to check that a judge agrees with them"],
      ["perplexity", "a maths score of how surprised a model is by a text; cheap, needs no people, and weak"],
      ["overlap score", "counting the words an answer shares with one reference answer; brittle, because the right answer in other words scores as wrong"],
      ["embeddings", "numbers that capture what a text means, so two answers can be compared by meaning"],
      ["pointwise", "scoring one answer on a scale, such as 1 to 5"],
      ["pairwise", "showing the judge two answers and asking which is better"],
      ["cold start", "nothing to compare against yet: no earlier version, no benchmark"],
      ["win rate", "the share of side-by-side comparisons the new version wins; it can hide answers that got worse"],
      ["evaluator", "whoever scores an answer, a person or a model; the judge's prompt opens by telling it that is its role"],
      ["temperature", "the setting for how much randomness the model uses; 1 lets you see how much the judge varies"],
      ["homogeneity trap", "every answer gets the same score, so the scores carry no information"],
      ["rater", "whoever gives a score: a person, or the judge"],
      ["percent agreement", "the share of items two raters scored the same; it ignores how often they would agree by luck"],
      ["skew", "most items share one score, so raters agree by luck most of the time"],
      ["Pearson correlation", "how two columns of scores rise and fall together; a rater always two points higher still correlates well"],
      ["Cohen’s kappa", "agreement with the luck taken out, for exactly two raters with no blanks"],
      ["Krippendorff’s alpha", "agreement with the luck taken out, for any number of raters, with blanks allowed; the usual choice"],
      ["fine-tuning", "training a model further on your own examples; the last resort when a judge will not line up"],
    ],
    legend: [{ kind: "req", label: "something the judge reads" }, { kind: "res", label: "a score coming back" }, { kind: "ping", label: "a person's rating" }, { kind: "write", label: "a guideline written down" }],
    goals: [
      { text: "What a judge reads and what it returns", step: 1 },
      { text: "Why people must agree before any judge is trusted", step: 3 },
      { text: "Why to score on a scale first", step: 4 },
      { text: "Why percent agreement flatters, and what corrects for luck", step: 7 },
      { text: "How to tell the judge is as good as a person", step: 8 },
    ],
    steps: [
      {
        short: "A judge", chapter: "concept", title: "A model that grades another model's work",
        body: ["A hospital group wants nurse handover notes drafted from the records, because a handover for five patients eats half an hour of every shift. Thousands of drafts need grading.", "An <b>autorater</b>, or <b>judge</b>, is a model that reads a criterion, the draft and the records it came from, and returns a <b>score with its reasons</b>."],
        table: { head: ["It grades", "Why a model"], rows: [["Tone and style", "subjective"], ["Organisation and flow", "slow for people"], ["Faithful to the sources", "slow for people"], ["Live traffic", "too much to read"]] },
        focus: ["judge", "drafts", "crit", "records", "out"],
        scene: {
          ents: { judge, drafts, crit, records, out },
          links: { d: L("drafts", "judge"), c: L("crit", "judge"), r: L("records", "judge"), o: L("judge", "out") },
          flows: [{ route: ["d"], kind: "req", label: "draft", rate: 0.35 }, { route: ["c"], kind: "req", rate: 0.3 }, { route: ["r"], kind: "req", rate: 0.3 }, { route: ["o"], kind: "res", label: "3 of 5, and why", rate: 0.3, speed: 36 }],
        },
      },
      {
        short: "The big lie", chapter: "problem", title: "The big lie: a judge needs no people",
        body: ["Grading got cheaper in stages: people labelled everything, then maths with no labels, then overlap with one reference answer, then comparing meaning. Then judges, and <b>the big lie</b>: that a judge needs no <b>labelled data</b>.", "It does. People still have to tell you whether the judge is right. It saves money only after that."],
        table: { head: ["Stage", "Cost", "Catch"], rows: [["People label all", "huge", "accurate"], ["Perplexity", "cheap", "weak"], ["Overlap", "cheap", "brittle"], ["Embeddings", "cheap", "better"], ["Judges", "cheap", "need people"]] },
        callout: { kind: "warn", text: "A judge you never checked against people is a confident stranger, not a grader." },
        focus: ["eras", "judge"],
        scene: (s) => { for (const k of ["drafts", "crit", "records", "out"]) delete s.ents[k]; s.ents.eras = eras;
          s.ents.judge = Object.assign({}, judge, { state: "hot", tags: [{ text: "the big lie: no labels needed", tone: "red" }] }); s.links = {}; s.flows = []; return s; },
      },
      {
        short: "People first", chapter: "solution", title: "People first: six weeks on the wards",
        body: ["Before any judge, the team spent <b>six weeks</b> with doctors and nurses in batches, all rating the same drafts. They <b>disagreed</b>: a cardiac nurse wanted a different handover from a general-ward nurse.", "The disagreements forced the guidelines to be written down sharply. That became the <b>rubric</b>, and only then was it handed to a model as a judge."],
        callout: { kind: "idea", text: "Then the judge did in minutes what the batches did in weeks, and the half hour became five to ten minutes per handover. People first, judge second." },
        changes: ["+ Six weeks of people rating the same drafts", "+ Their disagreements, written down as guidelines", "~ The judge waits its turn"],
        focus: ["cardiac", "ward", "doctor", "drafts", "crit"],
        scene: (s) => { delete s.ents.eras;
          s.ents.judge = Object.assign({}, judge, { state: "dim" }); s.ents.drafts = drafts;
          s.ents.doctor = nurse(-30, -10, "Doctor", "sand"); s.ents.cardiac = nurse(-30, 14, "Cardiac nurse", "rose"); s.ents.ward = nurse(-12, 22, "Ward nurse", "blue");
          s.ents.cardiac.tags = [{ text: "rates it 2", tone: "red" }]; s.ents.ward.tags = [{ text: "rates it 4", tone: "amber" }];
          s.ents.crit = rubric(6);
          s.links = { a: L("drafts", "cardiac", { style: "dashed" }), b: L("drafts", "ward", { style: "dashed" }), c: L("drafts", "doctor", { style: "dashed" }), x: L("cardiac", "ward", { style: "red", heads: "both", label: "disagree", labelTone: "red" }), w: L("drafts", "crit", { style: "dashed" }) };
          s.flows = [{ route: ["a"], kind: "ping", rate: 0.35 }, { route: ["b"], kind: "ping", rate: 0.35 }, { route: ["c"], kind: "ping", rate: 0.3 }, { route: ["w"], kind: "write", rate: 0.4 }]; return s; },
      },
      {
        short: "Scale first", chapter: "tradeoff", title: "One draft on a scale, before two side by side",
        body: ["<b>Pointwise</b>: score one draft from 1 to 5. <b>Pairwise</b>: show two drafts and ask which is better.", "Start pointwise. It needs nothing to compare against and maps to a pass mark. Go pairwise later, when a new version wants the old one's place."],
        pair: [{ title: "Pointwise: start here", text: "Absolute, no cold start, the exact change on every draft. Costs: every step of the scale must be defined, and tiny gains are hard to see.", tone: "green" }, { title: "Pairwise: later", text: "Needs one definition of good and sees small steady gains. But a win rate can hide drafts that got worse, and the order shown sways it." }],
        focus: ["judge", "drafts", "da", "db"],
        scene: (s) => { for (const k of ["cardiac", "ward", "doctor", "crit"]) delete s.ents[k]; s.ents.judge = Object.assign({}, judge);
          s.ents.drafts = Object.assign({}, drafts, { pile: 1, label: "One draft", tags: [{ text: "pointwise: 4 of 5", tone: "green" }] });
          s.ents.da = Object.assign({ type: "doc", lines: 4, label: "Draft A", tint: "paper", s: 1.35 }, at(13, -12)); s.ents.db = Object.assign({ type: "doc", lines: 5, label: "Draft B", tint: "paper", s: 1.35 }, at(13, 12));
          s.ents.da.tags = [{ text: "pairwise", tone: "violet" }]; s.ents.db.tags = [{ text: "B is better", tone: "violet" }];
          s.links = { p: L("drafts", "judge", { heads: "both" }), a: L("da", "judge", { heads: "both" }), b: L("db", "judge", { heads: "both" }) };
          s.flows = [{ route: ["p"], kind: "req", label: "draft", back: "res", backLabel: "4 of 5", bounce: true, rate: 0.3 }, { route: ["a"], kind: "req", label: "A", rate: 0.3 }, { route: ["b"], kind: "req", label: "B", rate: 0.3 }]; return s; },
      },
      {
        short: "The prompt", chapter: "how", title: "Write the judge's prompt in six parts",
        body: ["A <b>rubric</b> is a set of criteria, each on a scale with <b>every step defined</b> and distinct. Its verdict combines them, for example at least 4 on every criterion before going live.", "The judge's prompt has six parts, in this order. Reasons come <b>before</b> the scores, and the inputs are fenced off so the judge cannot mistake them for instructions."],
        table: { head: ["Setting", "Why"], rows: [["Temperature 1", "to see how much the judge varies"], ["No forced format", "until you check it leaves the scores alone"], ["Pass mark", "at least 4 on every criterion"]] },
        focus: ["prompt", "judge"],
        scene: (s) => { for (const k of ["da", "db", "drafts"]) delete s.ents[k]; s.ents.prompt = prompt;
          s.links = { p: L("prompt", "judge") }; s.flows = [{ route: ["p"], kind: "req", rate: 0.45 }]; return s; },
      },
      {
        short: "All fives", chapter: "problem", title: "Everyone gets an A, and nothing is measured",
        body: ["The judge gives every draft a 5. Percent agreement is a perfect 100, and the numbers that correct for luck are <b>not defined</b>: with no spread there is nothing to agree about.", "This is the <b>homogeneity trap</b>: criteria too easy, and a model trained to be agreeable. Make the criteria hard enough to expose real differences."],
        callout: { kind: "warn", text: "A judge that gives everyone full marks is useless, not generous." },
        changes: ["~ Every draft scores 5", "~ Percent agreement: 100", "- Kappa and alpha: not defined"],
        focus: ["sheet", "pct", "alpha", "judge"],
        scene: (s) => { delete s.ents.prompt; s.ents.judge = put(judge, -12, -14); s.ents.judge.tags = [{ text: "5, 5, 5, 5 ...", tone: "amber" }];
          s.ents.sheet = Object.assign(tray(Array(10).fill("green"), Array(10).fill("5"), 10), { label: "Rating sheet: all 5" });
          s.ents.pct = bar(10, -6, 100, 100, "amber", "Percent agreement", "100%", "amber"); s.ents.alpha = bar(16, 10, 0, 1, "rose", "Alpha", "not defined", "red");
          s.links = { j: L("judge", "sheet") }; s.flows = [{ route: ["j"], kind: "res", label: "5", rate: 0.5 }]; return s; },
      },
      {
        short: "Luck", chapter: "technique", title: "Ninety percent agreement, and most of it is luck",
        body: ["Two raters mark twenty items pass or fail, and 18 are passes. They agree on 18 of 20: <b>90 percent</b>. Raters guessing at that same rate would agree about 82 percent of the time by luck.", "Take the luck out and <b>Cohen’s kappa</b> is about <b>0.45</b>. The two disagreements are the only items that carry information."],
        table: { head: ["Measure", "This sheet"], rows: [["Percent agreement", "90%"], ["Agreement by luck", "about 82%"], ["Kappa, luck removed", "about 0.45"]] },
        callout: { kind: "warn", text: "Correlation lies too: a rater who always scores two points higher correlates at 0.88 and agrees 20 percent of the time. Moving together is not agreeing." },
        changes: ["~ Sheet: 17 both pass, 1 both fail, 2 disagree", "~ Percent agreement: 90%", "+ Kappa, luck removed: 0.45"],
        focus: ["sheet", "pct", "alpha"],
        scene: (s) => { s.ents.sheet = Object.assign(tray(skewFill, skewGlyph, 20), { label: "Rating sheet: 18 of 20 pass" });
          delete s.ents.judge;
          s.ents.pct = bar(10, -6, 90, 100, "amber", "Percent agreement", "90%: flatters", "amber"); s.ents.alpha = bar(16, 10, 0.45, 1, "rose", "Kappa, luck removed", "0.45", "red");
          s.links = {}; s.flows = []; return s; },
      },
      {
        short: "One more", chapter: "solution", title: "Seat the judge as one more rater",
        body: ["To test the judge, add it to the people's study as <b>one more rater</b>, or swap it for one person, and work out <b>Krippendorff’s alpha</b> again. Alpha takes any number of raters and allows blanks.", "If alpha <b>barely moves</b>, the judge agrees with people as well as they agree with each other. Calibrated judges usually reach about 80 to 95 percent agreement with people."],
        table: { head: ["Alpha", "Reading"], rows: [["above 0.8", "good enough to go on"], ["0.6 to 0.8", "acceptable"], ["below 0.4", "poor"]] },
        callout: { kind: "tip", text: "If it disagrees, work cheapest first: check the expectation and the maths, read the judge's reasons, sharpen the rubric with boundary examples, check for a bias to long answers, try pairwise. Fine-tuning comes last." },
        focus: ["cardiac", "ward", "doctor", "judge", "pct", "alpha", "study"],
        scene: (s) => { delete s.ents.sheet; s.ents.judge = Object.assign(put(judge, -2, 18), { state: "lit", tags: [{ text: "one more rater", tone: "violet" }] });
          s.ents.doctor = nurse(-12, -14, "Doctor", "sand"); s.ents.cardiac = nurse(-20, -1, "Cardiac nurse", "rose"); s.ents.ward = nurse(-13, 11, "Ward nurse", "blue");
          s.ents.pct = bar(16, -8, 0.86, 1, "green", "Alpha, people only", "above 0.8", "green"); s.ents.alpha = bar(22, 8, 0.85, 1, "green", "Alpha, judge added", "barely moved", "green");
          s.ents.study = { type: "zone", x: -16, y: -4, w: 27, d: 19, label: "The study: three people and the judge", labelAt: "back", tint: "violet" };
          s.links = {}; s.flows = []; return s; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A <b>judge</b> reads a criterion, an answer and its sources, and returns a <b>score with reasons</b>.", "The <b>big lie</b> is that it needs no people. People agree first; their disagreements write the <b>rubric</b>.", "Start <b>pointwise</b>; go pairwise later, for a new version against the old.", "Everyone getting an A is the <b>homogeneity trap</b>. Make the criteria harder.", "<b>Percent agreement</b> flatters a skewed sheet. Use kappa or, better, <b>alpha</b>, and trust the judge when adding it barely moves alpha."],
        frame: "all",
        scene: (s) => { s.ents.judge = Object.assign({}, s.ents.judge); delete s.ents.judge.tags; delete s.ents.judge.state; return s; },
      },
    ],
  };
})();
