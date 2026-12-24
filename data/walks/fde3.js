/* Walkthrough: judge it, climb it, pay for it. */
(window.WALKS = window.WALKS || {}).fde3 = (function () {
  /* u runs left to right on screen, v runs top to bottom (a v unit looks half as long) */
  const at = (u, v) => ({ x: (u + v) / 2, y: (v - u) / 2 });
  const judge = (extra) => Object.assign({ type: "chip", glyph: "JUDGE", label: "The judge", tint: "violet", s: 1.4 }, at(0, 0), extra);
  const reports = Object.assign({ type: "doc", pile: 4, lines: 5, label: "32 reports", tint: "paper", s: 1.2 }, at(-14, 8));
  const rubric = (tags) => Object.assign({ type: "doc", lines: 5, label: "Rubric: 19 criteria", tint: "amber", s: 1.15, tags }, at(-12, -10));
  const analyst = Object.assign({ type: "person", label: "The analyst", tint: "sand", s: 1.2, tags: [{ text: "scored it 2", tone: "muted" }] }, at(16, -14));
  /* one report, scored fifteen times on one criterion; a match with the analyst's 2 is green */
  const runs = (digits, label) => Object.assign({ type: "cells", n: 15, cols: 5, s: 1.25, label, glyphs: digits.map(String),
    fill: digits.map((d) => (d === 2 ? { t: "green", state: "good" } : { t: "rose" })) }, at(14, 6));
  const agent = Object.assign({ type: "block", glyph: "AGENT", label: "The report agent", tint: "orange", s: 1.1 }, at(-27, 8));
  /* the two criteria the sponsors insist on, as heights out of 5, beside the bar of 4 */
  const mean = (u, v, val, label) => Object.assign({ type: "bar", v: val, max: 5, ghost: true, w: 1.5, s: 1.0, tint: val > 4 ? "green" : "rose", label, tags: [{ text: val.toFixed(1), tone: val > 4 ? "green" : "red" }] }, at(u, v));
  const mark = Object.assign({ type: "bar", v: 4, max: 5, ghost: true, w: 1.5, s: 1.0, tint: "slate", label: "The bar: 4", tags: [{ text: "above 4 on both", tone: "muted" }] }, at(24, 12));
  const tokens = (u, v, val, max, label) => Object.assign({ type: "bar", v: val, max, ghost: true, w: 1.5, s: 0.9, tint: val < max ? "green" : "amber", label, tags: [{ text: val.toLocaleString("en-GB"), tone: val < max ? "green" : "amber" }] }, at(u, v));
  const L = (from, to, extra) => Object.assign({ from, to, heads: "both" }, extra);
  return {
    title: "Judge it, climb it, pay for it",
    summary: "Follow the day's report agent: put its AI judge on trial against an analyst, then climb: change one thing in the harness, measure, keep what helped, and watch the bill while you do it.",
    plain: "by now the agent exists; here it writes investment reports on vacant lots. What is left is the uncomfortable part: deciding whether it is any good, making it better on purpose rather than by feel, and paying for it. An AI judge can grade the reports, but first you check the judge against a person. Then you climb: change one thing, measure, keep it if the score rose. And the bill is tokens, so fewer tokens is the cheapest improvement there is.",
    reallife: "A new examiner at a driving school. Before they grade anyone, they grade twenty tests the senior examiner already marked, and you compare. Only then do you let them score the learners, and only then does changing the lesson plan tell you anything. And every lesson costs fuel.",
    startby: "Press Next to put the judge on trial, then climb with it, then read the bill. Arrow keys work too.",
    terms: [
      ["coding agent", "an AI agent that writes and runs code itself, using the tools and instructions you give it"],
      ["judge", "a model that scores an answer against a rubric; it must itself be checked against people"],
      ["rubric", "the written scoring guide the judge follows: what a 5 looks like, what a 1 looks like"],
      ["criterion", "one thing the rubric scores, such as cost per acre"],
      ["calibrated", "a judge whose scores line up with what people would give; checked, not assumed"],
      ["mean", "the average: add the scores up and divide by how many there are"],
      ["baseline", "the score before any change, which every later change is measured against"],
      ["skill", "a folder of written instructions the agent loads for one kind of task"],
      ["harness", "everything around the model you control: the skills, the tools, the retries, the limits; it is what you change to improve"],
      ["hill climbing", "change one thing, measure, keep it if the score rose, repeat"],
      ["token", "a piece of text about four letters long; models are billed per token in and per token out"],
      ["thinking", "the model's private working before it answers; billed as output tokens"],
    ],
    metrics: [{ k: "agree", label: "Judge agrees with people" }, { k: "score", label: "Means: cost · flood" }, { k: "cost", label: "Bill per run" }],
    legend: [{ kind: "req", label: "a report to grade" }, { kind: "write", label: "a score" }, { kind: "ping", label: "a human check" }, { kind: "res", label: "a change kept" }],
    goals: [
      { text: "Why a judge must be checked against people before it is trusted", step: 3 },
      { text: "Consistent is not the same as right", step: 3 },
      { text: "What the harness is and why it is what you change", step: 5 },
      { text: "Why fewer tokens is the cheapest improvement", step: 7 },
    ],
    steps: [
      {
        short: "Too many", chapter: "problem", title: "Six hundred scores, no time",
        body: ["The report agent writes investment reports on vacant lots. The analysts' rubric scores each report on nineteen criteria, so 32 reports make <b>608 scores</b>. Every change to the agent means scoring them all again, and nobody has time to do that by hand.", "So a <b>judge</b> model grades them: it reads a report against one criterion and gives a score from 1 to 5."],
        table: { head: ["Count", "Number"], rows: [["Reports", "32"], ["Criteria in the rubric", "19"], ["Scores per round", "608"]] },
        callout: { kind: "idea", text: "A judge turns a pile of reports into a number. The question is whether the number means anything." },
        metrics: { agree: { v: "unknown", tone: "red" }, score: null, cost: null },
        focus: ["reports", "rubric", "judge"],
        scene: {
          ents: { reports, rubric: rubric([{ text: "cost per acre: 1 to 5", tone: "muted" }]), judge: judge() },
          links: { a: L("reports", "judge", { heads: "end" }), r: L("rubric", "judge", { heads: "end", style: "dashed" }) },
          flows: [{ route: ["a"], kind: "req", label: "report", rate: 0.5 }],
        },
      },
      {
        short: "Erratic", chapter: "problem", title: "The same report, fifteen scores",
        body: ["Give the judge one report fifteen times and ask about one criterion, cost per acre. It scores 2, 4, 3, 5, 1, 4... An analyst scored the same report by hand: <b>2</b>.", "This judge is a <b>dice roll</b>. Any improvement it reports is noise until it agrees with itself and with people."],
        changes: ["+ Fifteen runs of the same report", "~ Scores from 1 to 5; 4 of 15 match the analyst"],
        metrics: { agree: { v: "4 of 15", tone: "red" }, score: null, cost: null },
        focus: ["judge", "runs", "analyst"],
        scene: (s) => { s.ents.judge = judge({ state: "hot", tags: [{ text: "all over the place", tone: "red" }] }); s.ents.analyst = analyst;
          s.ents.runs = runs([2, 4, 3, 5, 1, 4, 2, 3, 5, 2, 1, 4, 3, 2, 5], "One report, 15 runs: 4 match");
          s.links.s = L("judge", "runs", { heads: "end" }); s.links.p = L("analyst", "runs", { heads: "end", style: "dashed" });
          s.flows = [{ route: ["s"], kind: "write", label: "a score", rate: 0.5 }, { route: ["p"], kind: "ping", rate: 0.3 }]; return s; },
      },
      {
        short: "Calibrate", chapter: "technique", title: "Calibrate: tighten the rubric until it lines up",
        body: ["Rewrite the criterion with an example report for a 2 and one for a 4. Run the fifteen again: 2, 2, 2, 2, 3, 2... <b>Thirteen of fifteen</b> match the analyst.", "Beware the other failure: a judge that says 4 every single time is perfectly consistent and simply wrong. Agreeing with itself is not the test. <b>Agreeing with people</b> is."],
        callout: { kind: "warn", text: "Check the judge on thirty reports an analyst has already scored. With no labels at all, repeated runs still show whether the judge agrees with itself, but only people can show it is right." },
        changes: ["~ Criterion rewritten with examples", "~ 13 of 15 match the analyst"],
        metrics: { agree: { v: "13 of 15", tone: "green" }, score: null, cost: null },
        focus: ["rubric", "judge", "runs", "analyst"],
        scene: (s) => { s.ents.rubric = rubric([{ text: "+ an example of a 2 and a 4", tone: "green" }]); s.ents.judge = judge({ tags: [{ text: "lines up", tone: "green" }] });
          s.ents.runs = runs([2, 2, 2, 2, 3, 2, 2, 2, 2, 2, 2, 3, 2, 2, 2], "15 runs: 13 match"); return s; },
      },
      {
        short: "A number", chapter: "technique", title: "Now the number means something",
        body: ["With a judge you trust, score the ten target reports on the two criteria the sponsors insist on: cost per acre and neighbouring flood risk. Both means come out at <b>2.1 out of 5</b>. The bar is <b>above four on both</b>.", "That is the <b>baseline</b>, and for the first time it is a number you can defend. Every change from here is measured against it."],
        table: { head: ["Criterion", "Mean, ten reports"], rows: [["Cost per acre", "2.1"], ["Neighbouring flood risk", "2.1"], ["The bar", "above 4 on both"]] },
        changes: ["+ Baseline: 2.1 and 2.1 across ten reports"],
        metrics: { agree: { v: "13 of 15", tone: "green" }, score: "2.1 · 2.1", cost: "$0.19 a run" },
        focus: ["agent", "cost", "flood", "mark"],
        scene: (s) => { delete s.ents.runs; delete s.ents.analyst; delete s.links.s; delete s.links.p; s.ents.judge = judge();
          s.ents.agent = agent; s.links.g = L("agent", "reports", { heads: "end" });
          s.ents.cost = mean(10, -4, 2.1, "Cost per acre"); s.ents.flood = mean(17, 4, 2.1, "Flood risk"); s.ents.mark = mark;
          s.links.m = L("judge", "cost", { heads: "end", style: "dashed" });
          s.flows = [{ route: ["g"], kind: "res", label: "report", rate: 0.5 }, { route: ["a"], kind: "req", rate: 0.5 }, { route: ["m"], kind: "write", rate: 0.4 }]; return s; },
      },
      {
        short: "Harness", chapter: "insight", title: "You climb by changing the harness, not the model",
        body: ["The model is a fixed thing you rent. What you own is the <b>harness</b> around it: the skills (its written instructions), which tools it has, how results are fed back, when it retries, when it stops.", "Read the <b>judge's reasons</b> for every lot at four or below. They name what the agent lacks: it took lot size in square feet, and it checked only the lot's own flood zone."],
        callout: { kind: "idea", text: "Swapping the model is one change among many, and usually not the first to try. The harness is where the leverage is." },
        changes: ["+ The harness: skills, tools, retries"],
        metrics: { agree: { v: "13 of 15", tone: "green" }, score: "2.1 · 2.1", cost: "$0.19 a run" },
        focus: ["harness", "agent", "reasons", "judge"],
        scene: (s) => { s.ents.harness = Object.assign({ type: "zone", w: 10, d: 10, label: "The harness: skills, tools, retries", labelAt: "back", tint: "teal" }, { x: -14.5, y: 12.5 });
          s.ents.reasons = Object.assign({ type: "doc", lines: 4, label: "The judge's reasons", tint: "paper", s: 1.15, tags: [{ text: "only the lot's own flood zone", tone: "red" }, { text: "lot size in square feet", tone: "red" }] }, at(-2, 22));
          s.links.why = L("judge", "reasons", { heads: "end", style: "dashed" });
          s.flows = [{ route: ["why"], kind: "write", label: "why", rate: 0.4 }, { route: ["g"], kind: "res", rate: 0.4 }]; return s; },
      },
      {
        short: "Climb", chapter: "solution", title: "Change one thing, measure, keep or drop",
        body: ["Change one thing, run the ten reports, read the means, keep or drop. Fixing the units lifts cost per acre to <b>4.7</b>. The neighbours' flood zones give flood risk 4.1, kept, though one run that close to the bar can wobble under it.", "Citing every source lifts flood risk to <b>4.8</b>. A 400-word cap cuts the neighbour analysis and drops it to 4.2, so the cap goes. Three kept, one dropped, <b>on purpose</b>."],
        table: { head: ["Change, one run each", "Mean after", "Kept?"], rows: [["Units fixed, working shown", "cost 4.7", "kept"], ["Neighbours' flood zones", "flood 4.1", "kept"], ["Every source cited", "flood 4.8", "kept"], ["Reports capped at 400 words", "flood 4.2", "dropped"]] },
        changes: ["+ Units fixed: cost 4.7, kept", "+ Neighbours' zones: flood 4.1, kept", "+ Sources cited: flood 4.8, kept", "- 400 word cap: flood 4.2, dropped"],
        metrics: { agree: { v: "13 of 15", tone: "green" }, score: { v: "4.7 · 4.8", tone: "green" }, cost: "$0.23 a run" },
        focus: ["agent", "cost", "flood", "mark"],
        scene: (s) => { delete s.ents.reasons; delete s.links.why;
          s.ents.agent = Object.assign({}, agent, { tags: [{ text: "+ sources cited", tone: "green" }, { text: "+ neighbours' zones", tone: "green" }, { text: "+ units fixed", tone: "green" }] });
          s.ents.cost = mean(10, -4, 4.7, "Cost per acre"); s.ents.flood = mean(17, 4, 4.8, "Flood risk");
          s.flows = [{ route: ["g"], kind: "res", label: "one change", rate: 0.4 }, { route: ["a"], kind: "req", rate: 0.5 }, { route: ["m"], kind: "write", rate: 0.4 }]; return s; },
      },
      {
        short: "The bill", chapter: "tradeoff", title: "Pay for it: the bill is tokens",
        body: ["Every run is billed in <b>tokens</b>. The ten reports send about 124,000 tokens in and get 11,000 back, thinking included. At the lab's Pro prices, $1 per million in and $10 per million out, that is $0.23 a run, up from $0.19.", "The cheapest improvement is usually <b>fewer tokens</b>: trim the skills, send only the neighbours' flood rows, think less on the look-ups. A run falls to <b>$0.16</b>, and on lots you never tuned on both means stay above four."],
        table: { head: ["", "After the climb", "Fewer tokens"], rows: [["Tokens in", "124,000", "81,000"], ["Tokens out", "11,000", "8,000"], ["Means", "4.7 · 4.8", "4.6 · 4.5"], ["Bill per run", "$0.23", "$0.16"]] },
        callout: { kind: "tip", text: "Measure cost per run alongside the score. A change that lifts the score by a tenth and doubles the cost is usually a bad trade." },
        changes: ["~ Skills trimmed, only the neighbours' flood rows sent", "~ Means 4.6 and 4.5, bill $0.16 a run"],
        metrics: { agree: { v: "13 of 15", tone: "green" }, score: { v: "4.6 · 4.5", tone: "green" }, cost: { v: "$0.16 a run", tone: "green" } },
        focus: ["tin", "tout", "cost", "flood"],
        scene: (s) => { s.ents.agent = Object.assign({}, agent, { tags: [{ text: "skills trimmed", tone: "green" }] });
          s.ents.tin = tokens(-5, 26, 81000, 124000, "Tokens in, per run"); s.ents.tout = tokens(5, 28, 8000, 11000, "Tokens out, per run");
          s.ents.cost = mean(10, -4, 4.6, "Cost per acre"); s.ents.flood = mean(17, 4, 4.5, "Flood risk"); return s; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A <b>judge</b> turns reports into a number; check it against <b>people</b> first.", "<b>Consistent</b> is not <b>right</b>: a judge that always says 4 is useless.", "Improve by changing the <b>harness</b>: read the judge's reasons, change one thing, measure, keep or drop.", "The bill is <b>tokens</b>; fewer tokens is the cheapest improvement, and the means held."],
        callout: { kind: "next", text: "The rest of day three puts the judge on trial in detail, climbs with it, opens a coding agent's harness, meters the bill and keeps the whole thing honest." },
        metrics: { agree: { v: "13 of 15", tone: "green" }, score: { v: "4.6 · 4.5", tone: "green" }, cost: { v: "$0.16 a run", tone: "green" } },
        frame: "all",
      },
    ],
  };
})();
