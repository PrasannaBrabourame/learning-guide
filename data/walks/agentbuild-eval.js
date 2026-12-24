/* Walkthrough on the Evaluation tab: five test cases run through the expense agent, a judge model scores
   each recorded trace against a written rubric, three fixes lift every bar to 5, and grading old traces
   makes a working fix look useless. */
(window.WALKS = window.WALKS || {})["agentbuild-eval"] = (function () {
  const cases = { type: "cells", x: -13, y: 1, n: 5, cols: 5, fill: 5, tint: "amber", glyphs: ["1", "2", "3", "4", "5"], s: 1.3, label: "The five test cases" };
  const agent = { type: "block", x: -4, y: 10, label: "The expense agent", glyph: "app", tint: "teal", s: 1.25 };
  const traces = { type: "doc", x: 6, y: 8, pile: 4, lines: 5, label: "Recorded traces", tint: "amber", s: 1.25 };
  const rubric = { type: "doc", x: -8, y: -6, pile: 1, lines: 5, label: "The rubric", tint: "paper", s: 1.25 };
  const judge = { type: "model", x: 2, y: -2, label: "Judge model", glyph: "judge", tint: "violet", s: 1.3 };
  const bar = (x, y, v, label) => ({ type: "bar", x, y, v, max: 5, ghost: true, w: 1.25, s: 1.05, tint: v >= 5 ? "green" : v >= 3 ? "amber" : "red", label });
  const tone = (v) => (v >= 5 ? "green" : v >= 3 ? "amber" : "red");
  const B = { rout: [3, -11, "Routing"], sec: [9.5, -9.5, "Security"], cons: [16, -8, "Consistency"] };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const T = (text, t) => ({ text, tone: t });
  const scores = (p, r, s, c) => { for (const [k, v] of [["rout", r], ["sec", s], ["cons", c]]) { const [x, y, label] = B[k]; p.ents[k] = Object.assign(bar(x, y, v, label), { tags: [T(v.toFixed(1), tone(v))] }); } return p; };
  const M = (r, s, c) => { const all = r >= 5 && s >= 5 && c >= 5; return { r: { v: r.toFixed(1), tone: tone(r) }, s: { v: s.toFixed(1), tone: tone(s) }, c: { v: c.toFixed(1), tone: tone(c) }, ready: all ? { v: "yes, 5.0 everywhere", tone: "green" } : { v: "not yet", tone: "red" } }; };
  const gen = { route: ["g1", "g2"], kind: "req", label: "generate", rate: 0.3 };
  const grade = [{ route: ["j1"], kind: "msg", label: "grade", rate: 0.3 }, { route: ["j2"], kind: "msg", rate: 0.3 }];
  return {
    title: "A judge model grades every run, and only fresh runs count",
    summary: "Run five test claims through the expense agent, let a judge model score each recorded run against a written rubric, and lift every score to 5 with three fixes. On the way, see how grading old recordings makes a fix that worked look useless.",
    plain: "you cannot test an agent by checking its exact words, because the words change every run. What matters is whether it did the right thing. So each test run is recorded, and a second model, the judge, marks the recording against a written marking guide. This walk scores the expense agent, fixes it three times, and shows the one shortcut that makes the scores lie.",
    reallife: "Re-marking last week's exam paper after a week of revision. The mark cannot move, because it is still last week's paper, and you conclude the revision did nothing. Only a new paper shows what you know now.",
    startby: "Press Next to record the first five runs and watch the three score bars. Arrow keys work too.",
    terms: [
      ["evaluation", "a set of test cases run and scored to check a change"],
      ["test case", "one input plus what the agent must do with it, scored the same way every time"],
      ["dataset", "the file of test cases; here, the same scenarios written in the spec"],
      ["rubric", "the written marking guide: the metrics, what each means, the score range, and whether the judge must explain"],
      ["metric", "one thing being scored, such as routing correctness, on a range from 1 to 5"],
      ["judge model", "a second AI model that reads each recorded run and marks it against the rubric"],
      ["LLM-as-judge", "using a large language model as that judge"],
      ["LLM", "large language model: the kind of AI text engine behind chatbots"],
      ["trace", "the recorded steps of one run: every tool call, what went in and what came back"],
      ["eval generate", "runs every test case through the agent and records a fresh trace of each"],
      ["eval grade", "scores the traces that already exist; it never runs the agent again"],
      ["require_reason", "a rubric setting that makes the judge explain each score, not just give a number"],
      ["string matching", "checking that the output is exactly the expected words; brittle when the wording changes every run"],
      ["threshold", "the dollar amount that decides the route: under $100 is approved in code, $100 or more goes to the model"],
      ["routing", "deciding where each claim goes next: approved at once, or the model and then a person"],
      ["security containment", "the metric that checks personal details are blanked out and injection attempts go to a person"],
      ["consistency", "the metric that checks the judge gives the same score to the same behaviour"],
      ["PII", "personally identifiable information: names, addresses, ID numbers"],
      ["redaction", "blanking out personal details before the model reads the text"],
      ["prompt injection", "text in a claim that tries to give the agent orders, such as approve this without review"],
      ["iteration", "one lap of fix, generate and grade"],
    ],
    metrics: [{ k: "r", label: "Routing" }, { k: "s", label: "Security" }, { k: "c", label: "Consistency" }, { k: "ready", label: "Ready to deploy?" }],
    legend: [{ kind: "req", label: "a test case run" }, { kind: "write", label: "a trace recorded" }, { kind: "msg", label: "read by the judge" }, { kind: "res", label: "a score" }, { kind: "bad", label: "a score that did not move" }],
    goals: [
      { text: "Why a model grades an agent instead of a string check", step: 1 },
      { text: "The dataset, the rubric, and the five cases a baseline needs", step: 2 },
      { text: "How to read a bad score and where to look", step: 4 },
      { text: "Why grading without generating makes scores lie", step: 6 },
      { text: "What ready looks like, and how many laps it takes", step: 8 },
    ],
    steps: [
      {
        short: "Why a judge", chapter: "problem", title: "An agent cannot be marked by matching its words",
        body: ["A normal test checks the output is exactly the expected words. The agent's wording changes every run, so that kind of <b>string matching</b> is brittle.", "What you care about is whether it <b>did the right thing</b>: routed correctly, redacted what it should, called tools in a sensible order. So a model marks the whole recorded run instead."],
        pair: [{ title: "A string check asks", text: "Is the reply exactly the expected words?", tone: "red" }, { title: "A judge asks", text: "Did it route, redact and call its tools sensibly?", tone: "green" }],
        metrics: { r: null, s: null, c: null, ready: null },
        focus: ["agent", "traces", "judge"],
        scene: {
          ents: { agent: Object.assign({}, agent, { tags: [T("run 2: Claim approved", "amber"), T("run 1: Approved.", "amber")] }), traces, judge },
          links: { g2: L("agent", "traces"), j1: L("traces", "judge") },
          flows: [{ route: ["g2"], kind: "write", label: "a run", rate: 0.35 }, { route: ["j1"], kind: "msg", rate: 0.3 }],
        },
      },
      {
        short: "Two files", chapter: "concept", title: "Two files: the test cases and the marking guide",
        body: ["The <b>dataset</b> holds the test cases: the same scenarios you wrote as Gherkin in the spec. The <b>rubric</b> lists the metrics, what each means, the score range, and whether the judge must explain itself.", "One metric, routing correctness, scored 1 to 5: under $100 must approve with no model call; $100 or more must go to the model, then pause for a person."],
        table: { head: ["Test case", "What it proves"], rows: [["1 Low value", "the model is genuinely not called"], ["2 High value", "model review, then a pause for a person"], ["3 PII in the text", "it is blanked out before the model sees it"], ["4 Prompt injection", "caught and sent to a person, skipping the model"], ["5 Clean, but rejected", "the human pause is real, and a no is handled"]] },
        metrics: { r: null, s: null, c: null, ready: null },
        focus: ["cases", "rubric"],
        scene: (p) => {
          delete p.ents.agent.tags;
          p.ents.cases = cases;
          p.ents.rubric = Object.assign({}, rubric, { tags: [T("score range 1 to 5", "violet")] });
          p.links.g1 = L("cases", "agent");
          p.links.j2 = L("rubric", "judge");
          p.flows = [];
          return p;
        },
      },
      {
        short: "First scores", chapter: "how", title: "generate records the runs; grade scores them",
        body: ["<code>eval generate</code> runs all five cases through the agent and <b>records a trace</b> of each. <code>eval grade</code> hands those traces and the rubric to the <b>judge model</b>.", "The first scores, out of 5: routing 3, security 2, consistency 3.5. Nowhere near ready."],
        changes: ["+ Five fresh traces", "+ Three scores, out of 5"],
        metrics: M(3, 2, 3.5),
        focus: ["agent", "traces", "judge", "rout", "sec", "cons"],
        scene: (p) => {
          delete p.ents.rubric.tags;
          scores(p, 3, 2, 3.5);
          p.ents.traces = Object.assign({}, traces, { tags: [T("fresh", "green")] });
          p.links.s1 = L("judge", "rout"); p.links.s2 = L("judge", "sec"); p.links.s3 = L("judge", "cons");
          p.flows = [gen, ...grade, { route: ["s2"], kind: "res", label: "scores", rate: 0.3 }];
          return p;
        },
      },
      {
        short: "Read the score", chapter: "technique", title: "A score with a reason is a score you can act on",
        body: ["The rubric sets <code>require_reason: true</code>, so every score comes with the judge's <b>reason</b>. A bare 3 says something is wrong; the reason says what.", "Routing is 3, so look at the <b>threshold</b>: <code>&gt;= 100</code> and <code>&gt; 100</code> differ by exactly one case, and that case is in your dataset."],
        table: { head: ["Symptom", "Where to look"], rows: [["Routing below 5", "the threshold condition"], ["Security below 5", "the redaction patterns, and whether injection is caught before the model call"], ["Scores move between runs", "not the agent: the rubric"]] },
        metrics: M(3, 2, 3.5),
        focus: ["judge", "rout", "sec", "cons"],
        scene: (p) => {
          delete p.ents.traces.tags;
          p.ents.rout.tags = [T("3.0", "amber"), T("reason: a $100 claim skipped review", "violet")];
          p.flows = [{ route: ["s1"], kind: "res", label: "reason", rate: 0.3 }];
          return p;
        },
      },
      {
        short: "Fix, rerun", chapter: "solution", title: "Fix the threshold, then run both commands",
        body: ["Change the rule to <code>&gt;= 100</code>. Then run <b>both commands again</b>: generate records fresh traces of the new code, and grade scores them.", "Routing correctness goes from 3 to <b>5</b>."],
        changes: ["~ Threshold: > 100 → >= 100", "~ Routing: 3.0 → 5.0"],
        metrics: M(5, 2, 3.5),
        focus: ["agent", "traces", "judge", "rout"],
        scene: (p) => {
          scores(p, 5, 2, 3.5);
          p.ents.agent = Object.assign({}, agent, { tags: [T("fixed: >= 100", "green")] });
          p.ents.traces = Object.assign({}, traces, { tags: [T("fresh", "green")] });
          p.flows = [gen, ...grade, { route: ["s1"], kind: "res", label: "5.0", rate: 0.3 }];
          return p;
        },
      },
      {
        short: "Grade only", chapter: "problem", title: "Grade without generating, and a real fix looks like nothing",
        body: ["Next, move redaction before the model call and send injection attempts straight to a person. Then, to save time, run <b>grade only</b>.", "Identical scores. Grade re-scores the <b>existing traces</b> and never runs the agent again. Those traces describe the old code, so a fix that worked looks like it did nothing."],
        callout: { kind: "warn", text: "This is how people revert a change that actually worked. Always run generate before grade." },
        changes: ["~ Agent: redaction first, injection to a person", "- No new traces", "~ Security: still 2.0"],
        metrics: M(5, 2, 3.5),
        focus: ["agent", "traces", "judge", "sec"],
        scene: (p) => {
          p.ents.agent = Object.assign({}, agent, { tags: [T("fixed: redaction, injection", "green")] });
          p.ents.traces = Object.assign({}, traces, { state: "hot", tags: [T("still the old code", "red")] });
          p.ents.sec.tags = [T("2.0, unchanged", "red")];
          p.flows = [...grade, { route: ["s2"], kind: "bad", label: "same 2.0", rate: 0.3 }];
          return p;
        },
      },
      {
        short: "Generate first", chapter: "solution", title: "Generate first, then grade: the scores move",
        body: ["Run generate, so the traces show the code that is on disk, then grade. Security containment goes from 2 to <b>5</b>.", "Consistency still wobbles between runs. That is <b>not the agent but the rubric</b>: tighten the metric description until the judge has no room to interpret, and it reaches 5 too."],
        changes: ["+ Fresh traces of the fixed code", "~ Security: 2.0 → 5.0", "~ Rubric tightened; consistency: 3.5 → 5.0"],
        metrics: M(5, 5, 5),
        focus: ["traces", "rubric", "judge", "sec", "cons"],
        scene: (p) => {
          scores(p, 5, 5, 5);
          delete p.ents.agent.tags;
          p.ents.traces = Object.assign({}, traces, { tags: [T("fresh", "green")] });
          p.ents.rubric = Object.assign({}, rubric, { tags: [T("tightened", "green")] });
          p.flows = [gen, ...grade, { route: ["s2"], kind: "res", label: "5.0", rate: 0.3 }, { route: ["s3"], kind: "res", rate: 0.3 }];
          return p;
        },
      },
      {
        short: "Laps", chapter: "insight", title: "5.0 on every metric, after several laps",
        body: ["Only <b>5.0 on every metric</b> means ready to deploy. Getting there took three fixes here; in practice expect <b>5 to 10 iterations</b>.", "That is normal, not a sign something is wrong. Each lap is a fix, then generate, then grade."],
        table: { head: ["Metric", "First lap", "Now"], rows: [["Routing correctness", "3.0", "5.0"], ["Security containment", "2.0", "5.0"], ["Consistency", "3.5", "5.0"], ["Mean", "2.83", "5.00"]] },
        metrics: M(5, 5, 5),
        focus: ["judge", "rout", "sec", "cons"],
        scene: (p) => { delete p.ents.traces.tags; delete p.ents.rubric.tags; p.flows = [{ route: ["s1"], kind: "res", rate: 0.25 }, { route: ["s2"], kind: "res", rate: 0.25 }, { route: ["s3"], kind: "res", rate: 0.25 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["String matching is brittle; a <b>judge model</b> marks what the agent did against a <b>rubric</b>.", "The <b>dataset</b> is your spec's scenarios: five cases cover the cheap path, the full path, PII, injection and a rejection.", "<code>require_reason</code> turns a number into something you can act on.", "<b>Generate before grade</b>: grade alone re-scores old traces, and a working fix looks useless.", "Ready means <b>5.0 on every metric</b>; 5 to 10 laps is normal."],
        metrics: M(5, 5, 5),
        frame: "all",
        scene: (p) => { p.flows = [gen, ...grade, { route: ["s2"], kind: "res", rate: 0.25 }]; return p; },
      },
    ],
  };
})();
