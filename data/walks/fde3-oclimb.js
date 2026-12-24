/* Walkthrough on "Climb with a judge" tab: a report agent with nineteen criteria and no labels. A self-consistency
   study finds the criteria the judge can score, the grids show the traps, and a hill climb reads the judge's
   reasons, changes the skills one edit at a time, and stops to press the progress check. */
(window.WALKS = window.WALKS || {})["fde3-oclimb"] = (function () {
  /* u runs left to right on screen, v runs top to bottom (a v unit looks half as long) */
  const at = (u, v) => ({ x: (u + v) / 2, y: (v - u) / 2 });
  const skills = Object.assign({ type: "doc", pile: 2, lines: 3, label: "Skills", tint: "amber", s: 1.3 }, at(-16, -14));
  const agent = Object.assign({ type: "block", glyph: "AGENT", label: "Report agent", tint: "orange", s: 1.3 }, at(-16, 6));
  const reports = Object.assign({ type: "doc", pile: 4, lines: 5, label: "Reports on vacant lots", tint: "paper", s: 1.3 }, at(2, 16));
  const rubric = Object.assign({ type: "cells", n: 19, cols: 5, s: 1.35, label: "Rubric: 19 criteria", tray: "slate", fill: Array(19).fill("slate") }, at(6, -10));
  const judge = Object.assign({ type: "chip", glyph: "JUDGE", label: "The judge", tint: "violet", s: 1.4 }, at(18, 4));
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  /* one criterion's grid: eight reports down, five passes across, coloured by score */
  const tone = { 1: "rose", 2: "amber", 3: "sand", 4: "teal", 5: "green" };
  const grid = (u, v, M, label) => Object.assign({ type: "cells", n: 40, cols: 5, s: 1.45, label, fill: M.flat().map((x) => tone[x]), glyphs: M.flat().map(String) }, at(u, v));
  const COST = [[4, 4, 4, 4, 4], [2, 2, 2, 2, 2], [5, 5, 5, 4, 5], [3, 3, 3, 3, 3], [1, 1, 1, 1, 1], [4, 4, 5, 4, 4], [2, 2, 2, 2, 3], [5, 5, 5, 5, 5]];
  const NOISE = [[2, 5, 3, 4, 1], [3, 1, 5, 2, 4], [4, 2, 1, 5, 3], [1, 4, 2, 3, 5], [5, 3, 4, 1, 2], [2, 4, 5, 1, 3], [3, 5, 1, 4, 2], [4, 1, 3, 2, 5]];
  const TONE = Array.from({ length: 8 }, () => [5, 5, 5, 5, 5]);
  const EXEC = [[4, 4, 2, 4, 4], [5, 5, 3, 5, 5], [3, 3, 1, 3, 3], [4, 4, 2, 4, 4], [2, 2, 1, 2, 2], [5, 5, 3, 5, 5], [3, 3, 1, 3, 3], [4, 4, 2, 4, 4]];
  const rank = Object.assign({ type: "layers", size: 50, h: 5.6, s: 1.15, taper: 0.34, label: "Ranked by alpha",
    items: [{ text: "data-density 0.97", tint: "green" }, { text: "cost-per-acre 0.96", tint: "green" }, { text: "citation-check 0.92", tint: "green" }, { text: "neighbouring-flood-risk 0.75", tint: "amber", tone: "amber" },
      { text: "executive-summary 0.51", tint: "rose", tone: "red" }, { text: "zoning-check minus 0.03", tint: "rose", tone: "red" }, { text: "analyst-insight minus 0.22", tint: "rose", tone: "red" }, { text: "report-tone: not defined", tint: "slate", tone: "red" }] }, at(-8, -2));
  const mean = (u, v, val, label, tone) => Object.assign({ type: "bar", v: val, max: 5, ghost: true, w: 1.5, h: 64, tint: tone === "green" ? "green" : "amber", label, tags: [{ text: val.toFixed(2), tone }] }, at(u, v));
  const mark = Object.assign({ type: "bar", v: 4, max: 5, ghost: true, w: 1.5, h: 64, tint: "slate", label: "The bar: 4", tags: [{ text: "above 4 on both", tone: "muted" }] }, at(34, 2));
  /* five slots for five runs; a run not made yet is an empty slot */
  const RUNS = at(16, 32), SLOT = 2 * 1.4 * 1.2;
  const runs = (tints) => Object.assign({ type: "timeline", unit: 1.4, s: 1.2, label: "Runs, each one versioned",
    segs: [0, 1, 2, 3, 4].map((i) => ({ w: 2, tint: tints[i] || "none", text: tints[i] ? String(i + 1) : "" })) }, RUNS);
  const slot = (i) => [RUNS.x + (i - 2) * SLOT, RUNS.y];
  const amb = "amber", grn = "green";
  const climbBase = (s) => { for (const k of ["rank", "gridA", "gridB"]) delete s.ents[k]; s.ents.skills = Object.assign({}, skills, at(-10, -14)); s.ents.agent = Object.assign({}, agent, at(-12, 6)); s.ents.judge = Object.assign({}, judge, at(4, -4), { tags: [{ text: "one pass", tone: "violet" }] }); return s; };
  return {
    title: "Find the criteria you can trust, then climb on them",
    summary: "A report agent comes with nineteen criteria and no labels. A self-consistency study shows which criteria the judge scores the same way every time, the grids expose the traps, and a hill climb reads the judge's reasons until both sponsor criteria clear four.",
    plain: "the agent writes investment reports on vacant lots, and nobody has had time to rate any by hand. So you cannot test the judge against people yet. Instead you run the judge over the same reports several times and treat each run, a pass, as a separate rater. Criteria it scores the same way every pass are worth climbing on; criteria it scores differently every pass are noise. Then you climb: run the agent, read the judge's reasons for every low score, change one thing in the skills, and run again.",
    reallife: "A wine taster who scores the same glass five times without knowing it is the same glass. Where the scores agree, you can use that taster to compare wines. Where they jump around, the score says more about the taster’s mood than the wine.",
    startby: "Press Next to run the study, read two grids, and then climb. Arrow keys work too.",
    terms: [
      ["criterion", "one thing the rubric scores, such as cost per acre, on a scale of 1 to 5"],
      ["rubric", "the analysts' list of nineteen criteria that they think describe a good report"],
      ["labels", "scores that people have given by hand; here there are none"],
      ["skill", "a folder of written instructions the agent loads for one kind of task"],
      ["self-consistency", "running the judge over the same reports several times and checking it agrees with itself"],
      ["pass", "one complete scoring run of every report by the judge; each pass is treated as a rater"],
      ["rater", "whoever gives a score; here, each pass of the same judge"],
      ["alpha", "Krippendorff's agreement number, corrected for luck: above 0.8 is reliable, below zero is worse than guessing"],
      ["majority vote", "the evaluation service scores four samples and returns the most common score, which makes agreement look better than it is"],
      ["distractor", "a number the analysis tool prints that says nothing about whether the judge is reliable, such as the mean"],
      ["homogeneity trap", "every report scores the same, so perfect agreement carries no information"],
      ["skew", "almost every score is the same value, so agreement is high by luck and alpha falls to near zero"],
      ["spread of the pass means", "how far each whole pass's average drifts from the rest; a big value means one pass behaved differently"],
      ["hill climbing", "change one thing, run again, keep it if the score rose, repeat"],
      ["single pass", "each report scored once: fast but noisy, so a mean close to the bar can flip between runs"],
      ["rationale", "the judge's written reason for a score; the thing you actually climb on"],
      ["versioned run", "each climb writes its own record of every step and its own results, so runs can be compared"],
      ["progress check", "the lab's grader; it reads the latest run only"],
    ],
    metrics: [{ k: "cost", label: "Cost per acre, mean" }, { k: "flood", label: "Flood risk, mean" }, { k: "run", label: "Run" }],
    legend: [{ kind: "req", label: "a report going to the judge" }, { kind: "res", label: "a score or a report" }, { kind: "write", label: "an edit to the skills" }],
    goals: [
      { text: "How a judge with no labels can still be tested: self-consistency", step: 2 },
      { text: "Which numbers describe the judge, and which are distractors", step: 3 },
      { text: "The traps that look like agreement", step: 4 },
      { text: "The climb: read the reasons, change one thing, run again", step: 7 },
      { text: "Why you stop and press the check as soon as you clear the bar", step: 8 },
    ],
    steps: [
      {
        short: "No labels", chapter: "problem", title: "Nineteen criteria, and nobody has rated a report",
        body: ["A prototype agent writes <b>investment reports on vacant lots</b>, from a few <b>skills</b> an analyst drafted in a hurry. It comes with a <b>rubric of nineteen criteria</b>.", "What it lacks is <b>labels</b>. Nobody has had time to rate reports by hand, so the judge cannot be tested against people yet."],
        pair: [{ title: "You have", text: "The agent, its skills, a judge, and nineteen criteria the analysts believe in." }, { title: "You lack", text: "Any report scored by a person, so no study of the judge against people." }],
        metrics: { cost: null, flood: null, run: null },
        focus: ["skills", "agent", "reports", "rubric"],
        scene: {
          ents: { skills, agent, reports, rubric: Object.assign({}, rubric, { tags: [{ text: "no labels yet", tone: "red" }] }) },
          links: { s: L("skills", "agent"), r: L("agent", "reports") },
          flows: [{ route: ["s"], kind: "write", rate: 0.35 }, { route: ["r"], kind: "res", label: "report", rate: 0.35 }],
        },
      },
      {
        short: "Passes", chapter: "technique", title: "Self-consistency: every pass is a rater",
        body: ["Run every report through the judge <b>several times</b> and treat each pass as a <b>rater</b>. The lab's bigger run was 32 lots, 19 criteria and 15 passes.", "A criterion the judge scores the same way pass after pass is a <b>candidate</b>. One it scores differently every pass is <b>noise</b>, whatever the analysts hoped."],
        table: { head: ["The study", "Size"], rows: [["Lots", "32"], ["Criteria", "19"], ["Passes", "15"]] },
        callout: { kind: "warn", text: "The evaluation service majority-votes four samples behind every score, which inflates every agreement number. Be stricter than the usual tables, and remember that consistent is not the same as right." },
        metrics: { cost: null, flood: null, run: null },
        focus: ["reports", "judge", "passes"],
        scene: (s) => { s.ents.judge = judge; s.ents.passes = Object.assign({ type: "stack", n: 15, max: 15, s: 1.2, tint: "violet", label: "15 passes", tags: [{ text: "each pass is a rater", tone: "violet" }] }, at(30, 18));
          s.ents.rubric = Object.assign({}, rubric, { state: "dim" });
          s.links = { j: L("reports", "judge"), p: L("judge", "passes") };
          s.flows = [{ route: ["j"], kind: "req", label: "same report", rate: 0.45 }, { route: ["p"], kind: "res", rate: 0.6 }]; return s; },
      },
      {
        short: "Two grids", chapter: "how", title: "Read the grid: a row that never changes",
        body: ["The analysis tool prints one grid per criterion: reports down, passes across, coloured here by score. On <b>cost-per-acre</b> each row keeps its colour: every report gets the same score every pass, and the scores spread from 1 to 5. Alpha is <b>0.96</b>.", "On <b>analyst-insight</b> no report ever gets the same score twice. Alpha is <b>below zero</b>, and its sensible-looking mean of 3.0 is a distractor."],
        table: { head: ["Number", "Describes"], rows: [["Mean, lowest, highest", "the reports, not the judge"], ["Widest range on one report", "the judge"], ["Spread of the pass means", "the judge"], ["Alpha", "the judge"]] },
        metrics: { cost: null, flood: null, run: null },
        focus: ["gridA", "gridB"],
        scene: (s) => { for (const k of ["skills", "agent", "reports", "rubric", "judge", "passes"]) delete s.ents[k];
          s.ents.gridA = grid(0, -16, COST, "cost-per-acre: alpha 0.96, reliable");
          s.ents.gridB = grid(0, 18, NOISE, "analyst-insight: alpha below 0, noise");
          s.links = {}; s.flows = []; return s; },
      },
      {
        short: "Traps", chapter: "problem", title: "Agreement that measures nothing",
        body: ["<b>report-tone</b> agrees perfectly because every report scores 5. That is the <b>homogeneity trap</b>: alpha is not defined, and the criterion cannot tell a good report from a bad one.", "<b>executive-summary</b> looks steady along each row, but the third pass scores everything two points lower. The <b>spread of the pass means</b> gives it away, and alpha is only 0.51."],
        table: { head: ["Criterion", "Looks like", "Really"], rows: [["report-tone", "100% agreement", "all 5s, no signal"], ["zoning-check", "90% agreement", "skew: alpha near 0"], ["executive-summary", "steady rows", "one pass 2 lower"]] },
        changes: ["~ Left grid: report-tone, every cell a 5", "~ Right grid: executive-summary, pass 3 sinks"],
        metrics: { cost: null, flood: null, run: null },
        focus: ["gridA", "gridB"],
        scene: (s) => { s.ents.gridA = grid(0, -16, TONE, "report-tone: all 5s, alpha not defined");
          s.ents.gridB = grid(0, 18, EXEC, "executive-summary: pass 3 sinks, alpha 0.51"); return s; },
      },
      {
        short: "Pick", chapter: "solution", title: "Climb on what the judge can score",
        body: ["Ranked by alpha, three criteria are reliable: <b>data-density</b>, <b>cost-per-acre</b> and <b>citation-check</b>. Citation-check has the lowest mean of all and is still a fine choice: a low mean is a fact about the reports.", "The sponsors insist on cost per acre and <b>neighbouring flood risk</b>, which is only moderate at 0.75. Note the concern in your report and climb anyway: the problem it detects must be fixed."],
        callout: { kind: "idea", text: "Consistent is not the same as right. A reliable criterion is still only a candidate for a study against people later." },
        metrics: { cost: null, flood: null, run: null },
        focus: ["rank"],
        scene: (s) => { delete s.ents.gridA; delete s.ents.gridB; s.ents.rank = rank; return s; },
      },
      {
        short: "Baseline", chapter: "how", title: "Run once, score once, read the reasons",
        body: ["The climb: run the agent on the <b>ten target lots</b>, score the two sponsor criteria in a <b>single pass</b>, and read the means. Baseline: <b>2.10</b> on both. The bar is above 4 on both.", "Then read the judge's <b>rationale</b> for every lot at 4 or below. They name what the agent lacks: lot size arrives in square feet, so cost per acre is off by a factor of about 43,560; and only the lot's own flood zone is assessed, not its neighbours'."],
        changes: ["+ Run 1: cost 2.10, flood 2.10", "+ The judge's reasons for every low lot"],
        metrics: { cost: { v: "2.10", tone: "red" }, flood: { v: "2.10", tone: "red" }, run: "1" },
        focus: ["judge", "cost", "flood", "mark", "why"],
        scene: (s) => { climbBase(s); delete s.ents.reports; s.ents.judge.tags = [{ text: "10 lots, one pass", tone: "violet" }];
          s.ents.cost = mean(16, -18, 2.1, "Cost per acre", "red"); s.ents.flood = mean(25, -8, 2.1, "Flood risk", "red"); s.ents.mark = mark;
          s.ents.why = Object.assign({ type: "doc", lines: 5, label: "The judge's reasons", tint: "rose", s: 1.25, tags: [{ text: "only the lot's own flood zone", tone: "red" }, { text: "lot size in square feet", tone: "red" }] }, at(12, 20));
          s.ents.runs = runs([amb]);
          s.links = { s: L("skills", "agent"), j: L("agent", "judge"), w: L("judge", "why") };
          s.flows = [{ route: ["j"], kind: "req", rate: 0.4 }, { route: ["w"], kind: "write", rate: 0.4 }]; return s; },
      },
      {
        short: "Climb", chapter: "technique", title: "Change the skills, one edit at a time",
        body: ["Each reason points at one edit. Fix the units and show the formula: cost per acre jumps to <b>4.70</b>. Add the neighbours' flood zones: flood risk <b>4.10</b>, over the bar but close enough to wobble on a single pass.", "Cite the source for every number: <b>4.70 and 4.80</b>, clear with a margin. Each run writes its own versioned record, so any change that made things worse is one comparison away."],
        table: { head: ["Run", "Edit", "Cost · flood"], rows: [["1", "none", "2.10 · 2.10"], ["2", "units and formula", "4.70 · 2.30"], ["3", "+ neighbours' zones", "4.90 · 4.10"], ["4", "+ sources cited", "4.70 · 4.80"]] },
        metrics: { cost: { v: "4.70", tone: "green" }, flood: { v: "4.80", tone: "green" }, run: "4" },
        focus: ["skills", "agent", "cost", "flood", "mark", "runs"],
        scene: (s) => { delete s.ents.why; delete s.ents.reports; s.ents.skills = Object.assign({}, skills, at(-10, -14), { pile: 4, lines: 6, tags: [{ text: "+ neighbours, sources", tone: "green" }, { text: "+ units, formula", tone: "green" }] });
          s.ents.cost = mean(16, -18, 4.7, "Cost per acre", "green"); s.ents.flood = mean(25, -8, 4.8, "Flood risk", "green");
          s.ents.runs = runs([amb, amb, grn, grn]);
          s.links = { s: L("skills", "agent"), j: L("agent", "judge") };
          s.flows = [{ route: ["s"], kind: "write", rate: 0.45 }, { route: ["j"], kind: "req", rate: 0.4 }]; return s; },
      },
      {
        short: "Stop", chapter: "insight", title: "Clear the bar, then press the check first",
        body: ["The <b>progress check</b> reads only the <b>last run</b>. Run 4 cleared the bar, so press the button now, before experimenting further.", "Run 5 tries the analysts' wish for reports under 400 words. Flood risk falls from 4.80 to <b>4.20</b>: the neighbour analysis gets cut off. Drop the edit. Had that run dipped under 4, the check would have read it and not credited you."],
        callout: { kind: "tip", text: "Clear the bar by a margin, not by a decimal: with one pass per report, the mean wobbles by a few tenths between runs." },
        changes: ["+ Run 5: 400-word cap, flood 4.20", "- The cap, dropped", "~ The check reads run 5, not run 4"],
        metrics: { cost: { v: "4.60", tone: "green" }, flood: { v: "4.20", tone: "amber" }, run: "5" },
        focus: ["runs", "check", "flood", "mark"],
        scene: (s) => { s.ents.skills = Object.assign({}, skills, at(-10, -14), { pile: 4, lines: 6 }); s.ents.flood = mean(25, -8, 4.2, "Flood risk", "amber"); s.ents.cost = mean(16, -18, 4.6, "Cost per acre", "green");
          s.ents.runs = runs([amb, amb, grn, grn, amb]);
          s.ents.check = Object.assign({ type: "block", glyph: "CHECK", label: "Progress check", tint: "teal", s: 1.2, tags: [{ text: "reads the last run only", tone: "amber" }] }, at(38, 22));
          s.links = { c: L("check", slot(4), { style: "dashed", label: "reads run 5", labelTone: "amber" }) };
          s.flows = [{ route: ["c"], kind: "ping", rate: 0.4 }]; return s; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["No labels? Run the judge several times on the same reports and treat <b>each pass as a rater</b>.", "Read the <b>judge's numbers</b>: widest range on a report, spread of the pass means, alpha. The mean is a <b>distractor</b>.", "Watch for agreement that measures nothing: <b>all fives</b>, <b>skew</b>, one pass that drifts.", "Climb: read the judge's <b>reasons</b>, change <b>one thing</b>, run again, keep or drop.", "<b>Press the check</b> as soon as both means clear the bar by a margin."],
        metrics: { cost: { v: "4.70", tone: "green" }, flood: { v: "4.80", tone: "green" }, run: "4, credited" },
        frame: "all",
        scene: (s) => { s.ents.flood = mean(25, -8, 4.8, "Flood risk", "green"); s.ents.cost = mean(16, -18, 4.7, "Cost per acre", "green");
          s.ents.runs = runs([amb, amb, grn, grn, amb]);
          s.ents.check = Object.assign({}, s.ents.check, { tags: [{ text: "pressed after run 4", tone: "green" }] }); s.links = {}; s.flows = []; return s; },
      },
    ],
  };
})();
