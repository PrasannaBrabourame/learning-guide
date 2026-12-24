/* Walkthrough on the ADK build-time tab: one refund test case, from the two kinds of file it can live in,
   to the four fields of one turn and the metrics each field unlocks, then the three ways to run it through
   one engine, the pass marks kept in a file, and the bridge out to the deployed runtime. */
(window.WALKS = window.WALKS || {})["evals-adkeval"] = (function () {
  /* place things by where they sit on screen: a = across (left to right), d = down (back to front) */
  const at = (a, d, e) => Object.assign({ x: (a + d) / 2, y: (d - a) / 2 }, e);
  const testfile = at(-30, -16, { type: "doc", lines: 3, s: 1.2, label: "Test file", tint: "green", tags: [{ text: "free", tone: "green" }] });
  const evalset = at(-30, 8, { type: "doc", lines: 3, pile: 3, s: 1.2, label: "Evalset", tint: "amber", tags: [{ text: "billed", tone: "amber" }] });
  const setZone = { type: "zone", x: -11, y: -8, w: 18, d: 8, label: "Eval set", labelAt: "right", tint: "amber" };
  const caseZone = { type: "zone", x: -9.5, y: -6, w: 15, d: 4, label: "Eval case: one conversation", labelAt: "back", tint: "blue" };
  /* one turn: four fields in order; a field left out is a grey slice */
  const F = (w, text, on, tint) => ({ w, text, tint: on ? tint : "slate", state: on ? undefined : "dim" });
  const turn = (tools, sub, fin) => at(2, -6, { type: "timeline", unit: 1.2, label: "One turn: four fields",
    segs: [F(2, "user", true, "green"), F(3, "tool_uses", tools, "blue"), F(2.5, "sub-agent", sub, "violet"), F(2.5, "final", fin, "teal")] });
  const metrics = (n, tone) => at(24, 4, { type: "stack", n, max: 6, s: 1.3, tint: tone === "red" ? "rose" : "green", label: "Metrics you can compute", tags: [{ text: n + " of 6", tone }] });
  const surf = (a, glyph, label) => at(a, 20, { type: "block", glyph, label, tint: "blue", s: 0.7 });
  const engine = (tags) => at(14, 26, { type: "chip", glyph: "Eval", label: "One eval engine", tint: "violet", s: 1.15, tags });
  const config = at(28, 22, { type: "doc", lines: 3, label: "test_config.json", tint: "green", tags: [{ text: "pass or fail", tone: "green" }] });
  const runtime = at(30, -20, { type: "rack", n: 3, lit: 3, label: "Agent runtime", tint: "teal", tags: [{ text: "real traffic", tone: "blue" }] });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const NEEDS = { head: ["Metric", "Needs"], rows: [["Tool trajectory score", "tool_uses"], ["Response match score", "final_response"], ["Sub-agent attribution", "intermediate_responses"], ["LLM judge: final response quality", "nothing extra"], ["LLM judge: tool use quality", "tool_uses"], ["Safety", "nothing extra"]] };
  return {
    title: "One test case, and what it lets you measure",
    summary: "Follow one refund test case: the two kinds of file it can live in, the four fields of a turn, and how leaving a field out quietly removes metrics. Then run it three ways through one engine, with the pass marks kept in a file.",
    plain: "a test case is a recorded conversation with the expected answer attached. The fields you record decide which metrics can be computed at all. This walk builds one case, switches fields off to see what disappears, then runs it the three ways ADK offers.",
    reallife: "A flight recorder. What it records decides what the investigators can ever learn. Leave out the cockpit voices and nobody can say what the crew were thinking, however good the rest of the record is.",
    startby: "Press Next and watch the strip of four fields, and the green stack of metrics you can compute, as fields go grey. Arrow keys work too.",
    terms: [
      ["ADK", "Agent Development Kit: a toolkit for building agents"],
      ["test file", "a file holding one short session, run constantly while coding"],
      ["evalset", "a file holding many multi-turn sessions, run before merging"],
      ["schema", "the agreed layout of a file"],
      ["session", "one whole conversation"],
      ["multi-turn", "spread over several back-and-forth turns"],
      ["merging", "adding your change to the shared code"],
      ["eval set", "a file of eval cases: a test file or an evalset"],
      ["eval case", "one test conversation, with the answer somebody agreed was correct"],
      ["test case", "one recorded conversation with the expected answer attached"],
      ["invocation", "one turn of the conversation, as the file records it"],
      ["user_content", "what the user said in this turn"],
      ["tool_uses", "the tools the agent should call, in order"],
      ["sub-agent", "a specialist agent that the main agent hands part of the work to"],
      ["intermediate_responses", "what a sub-agent produced along the way"],
      ["final_response", "the reference answer somebody decided was good"],
      ["reference answer", "the answer written down in advance as correct"],
      ["trajectory", "the sequence of steps the agent actually took"],
      ["LLM", "large language model: the kind of AI model that writes text"],
      ["LLM judge", "a model grading answers against a rubric"],
      ["judge metric", "a metric where a model marks the answer against a rubric"],
      ["rubric", "a written marking scheme that says what each score means"],
      ["adk web", "ADK's browser view, for running cases while you build"],
      ["adk eval", "ADK's command for running cases from the command line"],
      ["pytest", "a common Python testing tool"],
      ["CI", "continuous integration: the checks that run automatically on every change"],
      ["AgentEvaluator.evaluate()", "the call that runs a case from a pytest test"],
      ["test_config.json", "the file that holds the pass marks"],
      ["deterministic", "always gives the same verdict for the same input"],
      ["regression", "something that used to work and now does not"],
      ["agent runtime", "the managed service where the deployed agent runs; the runtime for short"],
      ["online monitor", "a check that grades a sample of live traffic"],
      ["failure clustering", "grouping failures that share one cause"],
    ],
    metrics: [{ k: "can", label: "Metrics you can compute" }],
    legend: [{ kind: "write", label: "a case moving between files" }, { kind: "req", label: "a run" }, { kind: "res", label: "a verdict" }],
    goals: [
      { text: "The difference between a test file and an evalset", step: 1 },
      { text: "The four fields of a turn, and why each exists", step: 2 },
      { text: "How leaving out tool_uses removes the metrics that grade the working", step: 4 },
      { text: "Why the pass marks live in a file, not in someone's head", step: 6 },
      { text: "How build-time checks lead to the deployed platform", step: 8 },
    ],
    steps: [
      {
        short: "Two files", chapter: "concept", title: "Two kinds of file, one shared layout",
        body: ["A <b>test file</b> holds one short session you run constantly while coding: local, fast, free.", "An <b>evalset</b> holds many multi-turn sessions you run before merging: slower, billed, and it catches what a single turn never will. One shared <b>schema</b> lets a case move between them unchanged."],
        table: { head: ["", "Test file", "Evalset"], rows: [["File", "*.test.json", "*.evalset.json"], ["Holds", "one session", "many multi-turn sessions"], ["Runs", "while coding: local, free", "before merging: billed"]] },
        focus: ["testfile", "evalset"],
        scene: {
          ents: { testfile, evalset },
          links: { tp: L("testfile", "evalset", { label: "promote", labelAt: 0.5 }) },
          flows: [{ route: ["tp"], kind: "write", label: "case", rate: 0.35 }],
        },
      },
      {
        short: "Case shape", chapter: "how", title: "A case is a conversation; a turn has four fields",
        body: ["An <b>eval set</b> holds eval cases. Each case is a conversation, and each turn of it is an <b>invocation</b>.", "Each invocation records four things: what the user said, the tools used in order, anything a sub-agent produced, and the <b>reference answer</b>."],
        table: { head: ["Field", "In plain terms"], rows: [["user_content", "what the user said: the input to this turn"], ["tool_uses", "the tools called, in order"], ["intermediate_responses", "what a sub-agent produced; optional"], ["final_response", "the reference answer somebody decided was good"]] },
        changes: ["+ Eval set, holding eval cases", "+ One turn, with its four fields"],
        focus: ["setZone", "caseZone", "turn"],
        scene: (p) => { p.ents.setZone = setZone; p.ents.caseZone = caseZone; p.ents.turn = turn(true, true, true); return p; },
      },
      {
        short: "Unlocks", chapter: "technique", title: "The fields decide which metrics exist",
        body: ["The case <i>refund_duplicate_charge</i>: the user says <i>My payment went through twice.</i> It records three tools, lookup_order, check_payments and issue_refund, and a reference answer.", "No sub-agent output is recorded, so <b>5 of the 6</b> metrics can be computed. The case decides what is <b>computable at all</b>."],
        table: NEEDS,
        metrics: { can: { v: "5 of 6", tone: "green" } },
        changes: ["~ Sub-agent output: not recorded", "+ Metrics you can compute: 5"],
        focus: ["turn", "metrics"],
        scene: (p) => { p.ents.turn = turn(true, false, true); p.ents.metrics = metrics(5, "green"); p.links.tm = L("turn", "metrics"); return p; },
      },
      {
        short: "No tools", chapter: "problem", title: "Leave out tool_uses, and the working disappears",
        body: ["Untick tool_uses, the field people skip because it is tedious to write. Tool trajectory and LLM-judge tool use quality both vanish: <b>3 of 6</b>.", "You can still tell the agent was wrong, but <b>never how</b>. This is the field that turns outcome-grading into agent-grading."],
        metrics: { can: { v: "3 of 6", tone: "red" } },
        changes: ["- tool_uses", "~ Metrics you can compute: 5 → 3"],
        focus: ["turn", "metrics"],
        scene: (p) => { p.ents.turn = turn(false, false, true); p.ents.metrics = metrics(3, "red"); return p; },
      },
      {
        short: "No reference", chapter: "tradeoff", title: "Drop the reference answer instead: less fatal",
        body: ["Put the tools back and drop the reference answer: <b>4 of 6</b>. Judge metrics grade against a rubric, not a reference, so quality scoring survives.", "What you lose is the cheap <b>deterministic comparison</b>, your fastest regression signal."],
        callout: { kind: "idea", text: "The quality of your evaluation is capped by the quality of your cases, and cases are written by hand, slowly, by someone who understands the domain." },
        metrics: { can: { v: "4 of 6", tone: "amber" } },
        changes: ["+ tool_uses back", "- final_response", "~ Metrics you can compute: 3 → 4"],
        focus: ["turn", "metrics"],
        scene: (p) => { p.ents.turn = turn(true, false, false); p.ents.metrics = metrics(4, "amber"); return p; },
      },
      {
        short: "Three ways", chapter: "how", title: "Three ways to run it, one engine, one file of pass marks",
        body: ["<b>adk web</b> while you build, <b>adk eval</b> from the command line or a pipeline, and <b>pytest</b> beside your other tests. The verdict is identical in all three.", "The pass marks live in <i>test_config.json</i>: in a file, not in someone's head, which is what makes it a <b>gate</b>."],
        table: { head: ["Surface", "Where it fits"], rows: [["adk web", "interactive, while you build"], ["adk eval", "the command line, and CI"], ["pytest", "AgentEvaluator.evaluate(), with your other tests"]] },
        metrics: { can: { v: "5 of 6", tone: "green" } },
        changes: ["~ Case: back to its usual fields", "+ Three ways in, one engine, one file of pass marks"],
        focus: ["web", "cli", "py", "engine", "config"],
        scene: (p) => { p.ents.turn = turn(true, false, true); p.ents.metrics = metrics(5, "green");
          p.ents.web = surf(-18, "web", "adk web"); p.ents.cli = surf(-6, "eval", "adk eval"); p.ents.py = surf(6, "py", "pytest"); p.ents.engine = engine(); p.ents.config = config;
          p.links.w = L("web", "engine"); p.links.c = L("cli", "engine"); p.links.y = L("py", "engine"); p.links.g = L("engine", "config");
          p.flows = [p.flows[0], { route: ["w", "g"], kind: "req", rate: 0.3 }, { route: ["c", "g"], kind: "req", rate: 0.3 }, { route: ["y", "g"], kind: "req", rate: 0.3 }]; return p; },
      },
      {
        short: "Criteria", chapter: "insight", title: "Two exact checks come as standard",
        body: ["Out of the box: a <b>tool trajectory score</b> against the recorded calls, and a <b>response match score</b> against the reference answer.", "Both are deterministic: ideal regression gates, poor judges of prose. Add <b>LLM-judge metrics</b> and you grade with the same kind of instrument the managed platform uses later."],
        pair: [{ title: "Standard criteria", text: "exact, cheap, repeatable: a regression gate" }, { title: "LLM-judge metrics", text: "grade quality the way the platform will" }],
        metrics: { can: "5 of 6" },
        changes: ["+ Engine: two standard criteria, plus judge metrics"],
        focus: ["engine", "config", "turn"],
        scene: (p) => { p.ents.engine = engine([{ text: "trajectory + match", tone: "blue" }, { text: "+ LLM judge", tone: "violet" }]); return p; },
      },
      {
        short: "Deploy", chapter: "solution", title: "Pass locally, then ask the same question live",
        body: ["An agent that passes locally is <b>deployed to the runtime</b>. There the same quality question is asked continuously: offline runs, online monitors, failure clustering.", "The difference is the input: <b>real traffic</b>, instead of your recorded cases."],
        metrics: { can: "5 of 6" },
        changes: ["+ Agent runtime, serving real traffic"],
        focus: ["config", "runtime"],
        scene: (p) => { p.ents.runtime = runtime; p.links.dr = L("config", "runtime", { label: "deploy", labelAt: 0.5 }); p.flows.push({ route: ["dr"], kind: "write", rate: 0.4 }); return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A <b>test file</b> is one fast, free session; an <b>evalset</b> is many billed ones. One schema lets a case move between them.", "Each turn records four fields: what was said, the tools in order, sub-agent output, and the reference answer.", "The fields decide which metrics exist: leave out <b>tool_uses</b> and you can never grade the working.", "Three ways to run, <b>one engine</b>, and the pass marks kept in <b>a file</b>.", "Pass locally, deploy, and the same question is asked again on <b>real traffic</b>."],
        metrics: { can: "5 of 6" },
        frame: "all",
        scene: (p) => p,
      },
    ],
  };
})();
