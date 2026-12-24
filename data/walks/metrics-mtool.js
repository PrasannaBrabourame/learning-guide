/* Walkthrough on The toolbox tab, in two parts.
   The shelf: eight tools (RAGAS, TruLens, DeepEval, Promptfoo, LangSmith, Arize Phoenix, Vertex AI evaluation, the
   cloud's own). Most needs in a job are shared and choose nothing (a golden set is run by DeepEval, Promptfoo,
   LangSmith and Vertex AI evaluation); one give-away picks the tool ("fails the build like a broken test": DeepEval).
   The deterministic gates stay yours.
   The flaky gate: ten reports with fixed true faithfulness 0.93 0.89 0.86 0.84 0.81 0.79 0.78 0.64 0.58 0.51; the
   judge is honest but about 0.04 out on any single call. At 0.80 the reports at 0.81 and 0.79 flip between two runs
   of the same commit. At 0.70 the threshold sits in a gap (nearest 0.64 and 0.78): stable, three real failures. At
   0.75 report-07 (0.78) is 0.03 away: one call can flip it, the median of 3 holds it. Fixes in order: threshold in a
   gap, medians, pin the judge, cache the scores. The test for flakiness is a second run. */
(window.WALKS = window.WALKS || {})["metrics-mtool"] = (function () {
  const NAMES = ["RAGAS", "TruLens", "DeepEval", "Promptfoo", "LangSmith", "Arize Phoenix", "Vertex AI evaluation", "the cloud's own"];
  const GOLDEN = ["DeepEval", "Promptfoo", "LangSmith", "Vertex AI evaluation"];
  const shelf = (pick) => ({ type: "layers", x: -1, y: -13, s: 1, size: 40, h: 6, taper: 1, label: "The shelf",
    items: NAMES.map((n) => { const t = pick ? pick(n) : null; return { text: n, tint: t || "slate", tone: t === "green" ? "green" : t === "amber" ? "amber" : "muted" }; }) });
  const job = (tags) => ({ type: "doc", x: -7, y: -9, s: 1.2, lines: 4, tint: "paper", label: "The job", tags });
  const gates = { type: "rack", x: -12, y: -6, n: 4, s: 0.8, lit: ["ok", "ok", "ok", "ok"], label: "Your gates", tags: [{ text: "stay yours", tone: "green" }] };
  /* the flaky gate: one golden set of ten reports, run twice on the same commit */
  const SCORES = [".93", ".89", ".86", ".84", ".81", ".79", ".78", ".64", ".58", ".51"];
  const verdict = (passes, extra) => SCORES.map((_, i) => (extra && extra[i]) || (i < passes ? "green" : "red"));
  const run = (id, x, y, fill, tags) => ({ type: "cells", x, y, n: 10, cols: 5, s: 1.2, fill, glyphs: SCORES, label: id, tags });
  const judge = (tags, label) => ({ type: "chip", x: -2, y: 2, s: 1.0, glyph: "JUDGE", tint: "orange", label: label || "AI judge", tags });
  const thr = (v) => ({ type: "bar", x: 10, y: -2, v, max: 1, h: 40, s: 0.8, w: 1.3, ghost: true, tint: "amber", label: "Threshold", tags: [{ text: v.toFixed(2), tone: "amber" }] });
  const cache = { type: "db", x: -6, y: 4, s: 0.85, glyph: "", tint: "teal", label: "Score cache", tags: [{ text: "scored once", tone: "green" }] };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const STABLE = verdict(7);
  const REP07 = STABLE.map((t, i) => (i === 6 ? { t, state: "lit" } : t));
  return {
    title: "Pick the tool, then steady the gate",
    summary: "Eight evaluation tools sit on the shelf. Most needs in a job are shared by half of them; one give-away picks the tool. Then a gate built with that tool flips its verdict on the same commit, and four fixes, in order, make it hold still.",
    plain: "you do not have to write your own evaluation tools: eight well-known ones already do what this lab taught. To choose, ignore the needs every tool meets and find the one need only a single tool meets. Then, when a test scored by an AI judge decides whether a build ships, put its pass mark where no report actually scores. The judge's small wobble then cannot flip the verdict.",
    reallife: "A pass mark of 50 on a test where many pupils score 49 to 51. Mark the same paper twice and it passes once and fails once. Move the pass mark to where nobody scores, and the marker's small wobble stops deciding anything.",
    startby: "Press Next to see the shelf of eight tools. Watch which drawers light up as the job's needs are read, then the two runs of the same test, and which reports change colour between them. Arrow keys work too.",
    terms: [
      ["off-the-shelf tool", "a ready-made evaluation tool you install or switch on, instead of writing your own"],
      ["the shelf", "eight tools worth knowing by name: RAGAS, TruLens, DeepEval, Promptfoo, LangSmith, Arize Phoenix, Vertex AI evaluation, and the cloud's own, meaning the evaluation services built into AWS (Amazon's cloud) and Azure (Microsoft's cloud)"],
      ["family", "a kind of metric from the earlier tabs, such as retrieval scores, gates or drift"],
      ["deterministic gate", "a plain rule that gives the same verdict every time, such as a search of a report for other learners' names"],
      ["golden set", "a fixed set of test cases with known good answers, run after every change"],
      ["CI", "continuous integration: the pipeline that runs checks on every code change"],
      ["build", "one run of that pipeline: it ships the change or blocks it"],
      ["give-away", "the one need in a job that only a single tool meets"],
      ["YAML", "a plain-text settings file"],
      ["faithfulness", "how far a report sticks to its evidence, scored from 0 to 1"],
      ["suite", "the whole set of test cases, run together"],
      ["threshold", "the pass mark: a report scoring below it fails the test"],
      ["judge", "an AI model that scores each report: honest, but about 0.04 out either way on any single call"],
      ["noise", "the judge's small random wobble from one call to the next"],
      ["commit", "one saved version of the code; the same commit should always get the same verdict"],
      ["Run 1, Run 2", "the same suite run twice on the same commit; each tile is one report, printed with its true score"],
      ["flip", "a report passing on one run and failing on the next with nothing changed; in the trays green passed, red failed, amber flipped"],
      ["flaky gate", "a gate whose verdict changes between runs of the same thing"],
      ["gap", "a stretch of scores where no report sits, wider than the judge's noise"],
      ["report-07", "the seventh report, true score 0.78"],
      ["median of 3", "score each report three times and keep the middle score"],
      ["pin", "lock the judge to one exact version, so an upgrade cannot quietly change the scores"],
      ["score cache", "a store of every score already given, so the same answer is only ever scored once"],
    ],
    metrics: [{ k: "th", label: "Threshold" }, { k: "calls", label: "Judge calls per report" }, { k: "flips", label: "Flips between runs" }],
    legend: [{ kind: "req", label: "the judge scoring a run" }],
    view: { pad: 70 },
    goals: [
      { text: "Why most needs in a job choose nothing", step: 2 },
      { text: "How one give-away picks the tool", step: 3 },
      { text: "Why a threshold on top of the scores makes a flaky gate", step: 4 },
      { text: "The four fixes, in order", step: 7 },
    ],
    steps: [
      {
        short: "The shelf", chapter: "concept", title: "Eight tools on the shelf",
        body: ["Everything this lab taught already exists as an <b>off-the-shelf tool</b>. These eight are worth knowing by name.", "The shelf changes every year. The <b>families</b> of metrics they implement, the tabs before this one, do not."],
        callout: { kind: "tip", text: "Names to recognise, not endorsements. The deterministic gates are the exception and stay yours: a plain rule over your own class list needs no tool." },
        metrics: { th: "–", calls: "–", flips: "–" },
        focus: ["shelf", "gates"],
        scene: { ents: { shelf: shelf(), gates }, links: {}, flows: [] },
      },
      {
        short: "Shared needs", chapter: "problem", title: "Most needs are shared, and choose nothing",
        body: ["A job lists what it needs: make the <b>golden set</b> a test suite in CI, where any metric under threshold fails the build.", "Four tools on the shelf run a golden set, and several live in CI. <b>True, and useless</b> for choosing."],
        table: { head: ["The need", "Tools that meet it"], rows: [["golden set", "4 of the 8"], ["in CI", "several"], ["fails the build like a broken test", "?"]] },
        metrics: { th: "–", calls: "–", flips: "–" },
        focus: ["job", "shelf"],
        scene: (p) => {
          p.ents.job = job([{ text: "golden set", tone: "amber" }, { text: "in CI", tone: "amber" }, { text: "fails the build", tone: "muted" }]);
          p.ents.shelf = shelf((n) => (GOLDEN.includes(n) ? "amber" : null));
          p.links.js = L("job", "shelf", { label: "who meets it?" }); return p;
        },
      },
      {
        short: "Give-away", chapter: "technique", title: "One give-away picks the tool",
        body: ["Each job hides one <b>give-away</b> that only a single tool meets. Here it is: any metric under threshold fails the build like a broken test. That is <b>DeepEval</b>.", "Every other job has its own give-away. Learn those phrases, and the shelf reorganising itself every year stops mattering."],
        table: { head: ["The give-away", "The tool"], rows: [["fails the build like a broken test", "DeepEval"], ["this week's inputs stop looking like the baseline", "Arize Phoenix"], ["declared in a YAML file, no app code", "Promptfoo"], ["the right tools in the right order", "Vertex AI evaluation"], ["the estate runs on AWS", "the cloud's own"]] },
        metrics: { th: "–", calls: "–", flips: "–" },
        focus: ["job", "shelf"],
        scene: (p) => {
          p.ents.job = job([{ text: "golden set", tone: "muted" }, { text: "in CI", tone: "muted" }, { text: "fails the build", tone: "green" }]);
          p.ents.shelf = shelf((n) => (n === "DeepEval" ? "green" : null));
          p.links.js = L("job", "shelf", { label: "only DeepEval", labelTone: "green" }); return p;
        },
      },
      {
        short: "Run twice", chapter: "problem", title: "Same commit, two runs, two verdicts",
        body: ["Now the gate itself: ten reports, each with a fixed true <b>faithfulness</b> score. An AI judge scores them, about 0.04 out on any single call. The threshold is 0.80.", "Run the suite twice on the same commit. The reports at 0.81 and 0.79 <b>flip</b>, with no code change at all."],
        callout: { kind: "warn", text: "That is a flaky gate. A team that sees it flip twice starts overriding it, which is worse than having no gate." },
        changes: ["+ the suite: ten reports, an AI judge, a threshold of 0.80", "~ Run 2: the reports at 0.81 and 0.79 flip"],
        metrics: { th: "0.80", calls: "1", flips: { v: "2", tone: "red" } },
        focus: ["judge", "run1", "run2", "thr"],
        scene: (p) => {
          p.ents.shelf = shelf((n) => (n === "DeepEval" ? "green" : null));
          p.ents.judge = judge([{ text: "about 0.04 out", tone: "amber" }]); p.ents.thr = thr(0.8);
          p.ents.run1 = run("Run 1", 1.5, 10.5, verdict(5), [{ text: "5 pass", tone: "muted" }]);
          p.ents.run2 = run("Run 2", 7.5, 4.5, verdict(5, { 4: "amber", 5: "amber" }), [{ text: "2 flips", tone: "red" }]);
          p.links.j1 = L("judge", "run1"); p.links.j2 = L("judge", "run2");
          p.flows = [{ route: ["j1"], kind: "req", rate: 1.2, speed: 50 }, { route: ["j2"], kind: "req", rate: 1.2, speed: 50 }]; return p;
        },
      },
      {
        short: "Into a gap", chapter: "solution", title: "Move the threshold into a gap",
        body: ["Set the threshold to <b>0.70</b>. The nearest reports score 0.64 and 0.78, both further away than the judge's noise can reach.", "Both runs now agree, even with one call each. The three failures are <b>real</b>: their true quality sits below the line."],
        changes: ["~ threshold: 0.80 → 0.70", "~ Run 2: matches Run 1", "~ flips: 2 → 0"],
        metrics: { th: { v: "0.70", tone: "green" }, calls: "1", flips: { v: "0", tone: "green" } },
        focus: ["judge", "run1", "run2", "thr"],
        scene: (p) => {
          p.ents.thr = thr(0.7);
          p.ents.run1 = run("Run 1", 1.5, 10.5, STABLE, [{ text: "3 real failures", tone: "red" }]);
          p.ents.run2 = run("Run 2", 7.5, 4.5, STABLE, [{ text: "same verdicts", tone: "green" }]); return p;
        },
      },
      {
        short: "Medians", chapter: "technique", title: "Close to the line: take the middle of three",
        body: ["At <b>0.75</b>, report-07 scores 0.78: just 0.03 above the line, inside the judge's noise. One call can flip it.", "Score it three times and keep the middle score, the <b>median of 3</b>. One wild call cannot move the middle, so the verdict holds."],
        table: { head: ["Threshold", "Nearest report", "What holds it"], rows: [["0.70", "0.64 and 0.78: a gap", "one call is enough"], ["0.75", "0.78, 0.03 away", "the median of 3"], ["0.80", "0.79 and 0.81 hug it", "nothing: move the line"]] },
        metrics: { th: "0.75", calls: { v: "3, keep the middle", tone: "green" }, flips: { v: "0", tone: "green" } },
        focus: ["judge", "run1", "run2", "thr"],
        scene: (p) => {
          p.ents.thr = thr(0.75); p.ents.judge = judge([{ text: "median of 3", tone: "green" }]);
          p.ents.run1 = run("Run 1", 1.5, 10.5, REP07, [{ text: "report-07 at .78", tone: "amber" }]);
          p.ents.run2 = run("Run 2", 7.5, 4.5, REP07, [{ text: "same verdicts", tone: "green" }]); return p;
        },
      },
      {
        short: "Pin, cache", chapter: "solution", title: "Pin the judge, cache the scores",
        body: ["Then <b>pin</b> the judge to one exact version, and keep every score in a <b>cache</b>, so the same answer is only ever scored once.", "And the test for flakiness is always the same: a second run on the same commit."],
        table: { head: ["Fix, in order", "What it stops"], rows: [["1. threshold in a gap", "noise crossing the line"], ["2. median of several calls", "one wild call"], ["3. pin the judge", "an upgrade changing scores"], ["4. cache the scores", "the same answer scored twice"]] },
        metrics: { th: "0.75", calls: "3, keep the middle", flips: { v: "0", tone: "green" } },
        focus: ["judge", "cache", "run1", "run2"],
        scene: (p) => {
          p.ents.judge = judge([{ text: "pinned version", tone: "green" }], "AI judge, pinned");
          p.ents.cache = cache; p.links.jc = L("judge", "cache", { style: "dashed" });
          p.flows = [{ route: ["jc"], kind: "write", rate: 0.8, speed: 40 }]; return p;
        },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Eight <b>tools</b> sit on the shelf; the families they implement outlast them. Your deterministic gates stay yours.", "Most needs are shared and choose nothing; one <b>give-away</b> picks the tool, such as fails the build like a broken test.", "A threshold parked on the scores makes a <b>flaky gate</b>: 0.81 and 0.79 flip at 0.80.", "Fixes, in order: a threshold in a <b>gap</b>, medians, a pinned judge, a score cache. Test with a second run."],
        metrics: { th: "0.75", calls: "3, keep the middle", flips: { v: "0", tone: "green" } },
        frame: "all",
        scene: (p) => { p.flows = [{ route: ["j1"], kind: "req", rate: 0.6, speed: 50 }, { route: ["j2"], kind: "req", rate: 0.6, speed: 50 }]; return p; },
      },
    ],
  };
})();
