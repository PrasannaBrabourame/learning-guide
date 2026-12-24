/* Walkthrough on The platform tab: watching a live agent, from the trace it writes to the person who gets
   woken up. Trace and session, the content switch that turns empty results into scores, the metric shelf,
   the price of grading every trace, clusters of failures, and the alert that reached nobody. */
(window.WALKS = window.WALKS || {})["evals-geap"] = (function () {
  /* place things by where they sit on screen: a = across (left to right), d = down (back to front) */
  const at = (a, d, e) => Object.assign({ x: (a + d) / 2, y: (d - a) / 2 }, e);
  const agent = at(-26, -10, { type: "model", glyph: "AI", label: "Live agent", tint: "violet" });
  const T = (text) => ({ w: 2, tint: "blue", text });
  const timeline = at(-11, -10, { type: "timeline", unit: 1.4, segs: [T("Trace 1"), T("Trace 2"), T("Trace 3")], label: "One session, three traces" });
  const session = { type: "zone", x: -16, y: -1.5, w: 11, d: 4, tint: "green" };
  const capture = (on) => at(5, -10, { type: "block", glyph: on ? "on" : "off", label: "Content capture", tint: on ? "green" : "slate", s: 0.9, state: on ? "lit" : "dim" });
  const evaluator = (tags) => at(19, -10, { type: "chip", glyph: "Eval", label: "Evaluator", tint: "violet", s: 1.2, tags });
  const bucket = at(5, -26, { type: "db", label: "Cloud Storage bucket", tint: "teal", s: 0.9 });
  const registry = at(33, -18, { type: "doc", lines: 4, label: "Metric registry", tint: "amber" });
  const graded = (v, tag) => at(-22, 22, { type: "bar", v, max: 40000, h: 50, ghost: true, w: 1.6, tint: "blue", label: "Graded a day", tags: [{ text: tag }] });
  const cost = (v, tag, tone) => at(-10, 22, { type: "bar", v, max: 4800, h: 50, ghost: true, w: 1.6, tint: tone === "red" ? "rose" : "green", label: "Cost a month", tags: [{ text: tag, tone }] });
  const CL = [].concat(Array(19).fill("violet"), Array(14).fill("amber"), Array(9).fill("rose"), Array(5).fill("slate"));
  const clusters = (fill) => at(3, 16, { type: "cells", n: 47, cols: 8, cell: 6, fill, label: "47 failures" });
  const alert = at(17, 12, { type: "block", glyph: "!", label: "Alert policy", tint: "red", s: 0.9 });
  const oncall = (state, tag, tone) => at(29, 16, { type: "person", label: "On call", s: 1.3, state, tags: [{ text: tag, tone }] });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const OK = { v: "±0.5%", tone: "green" };
  return {
    title: "Watching a live agent, from trace to pager",
    summary: "Follow one live agent's record from the turn it writes to the person who gets woken up: the switch that turns empty results into scores, the shelf of metrics, what grading every trace costs, clusters of failures, and the alert that reached nobody.",
    plain: "a live agent writes a record of every turn. An evaluator grades that record, a monitor decides how much of it to grade, and an alert wakes a person when quality drops. This walk builds that chain one link at a time, and shows the quiet way each link fails.",
    reallife: "Quality control in a factory. Checking every item is thorough and expensive. Checking one in fifty tells you nearly as much for a fraction of the cost, until you check so few that you miss the fault.",
    startby: "Press Next and watch the evaluator's tag: empty first, then scores. Later, watch the two bars drop when you sample. Arrow keys work too.",
    terms: [
      ["trace", "the record of one turn: what the user said, the tool calls, and the reply"],
      ["session", "the whole conversation those turns belong to"],
      ["telemetry", "the record a running system writes about itself"],
      ["OTEL", "OpenTelemetry: the common standard for that record"],
      ["GenAI", "generative AI: models that write text, images or sound"],
      ["content capture", "the switch that makes traces record what was said, not only that a tool was called"],
      ["span", "one timed step inside a trace, such as one tool call"],
      ["Cloud Storage bucket", "cheap file storage in the cloud"],
      ["reference", "a pointer to where the content is kept, like a link"],
      ["Base64", "a way of turning a file into text so it can be pasted somewhere"],
      ["evaluator", "the service that grades traces against metrics"],
      ["adaptive rubric", "a marking scheme generated afresh for each case"],
      ["static rubric", "the same marking scheme every time"],
      ["multi-turn", "graded across the whole conversation, not one turn"],
      ["judge", "a model that grades another model's work"],
      ["metric registry", "one shared list of metric definitions, used everywhere"],
      ["model call", "one request to an AI model, which you pay for"],
      ["sampling", "grading only a share of traces, picked at random"],
      ["cap", "a hard maximum on how many traces get graded"],
      ["margin of error", "how far the score could be from the truth"],
      ["failure cluster", "a group of failures that share one underlying cause"],
      ["root cause", "the single thing producing many different symptoms"],
      ["system instruction", "the written brief the agent follows every time"],
      ["tool description", "the text the model reads to decide which tool to use"],
      ["hallucination", "a confident detail the model made up"],
      ["alert policy", "a rule that raises an alert when a metric crosses a threshold"],
      ["threshold", "the line a score must not cross"],
      ["page", "an alert sent to the phone of whoever is on call"],
      ["on call", "the person whose turn it is to respond to alerts"],
      ["notification channel", "where an alert is delivered, such as email or a text message"],
      ["incident", "a recorded alert that someone should deal with"],
    ],
    metrics: [{ k: "graded", label: "Traces graded a day" }, { k: "cost", label: "Cost a month" }, { k: "moe", label: "Margin of error" }],
    legend: [{ kind: "req", label: "a trace on its way" }, { kind: "heavy", label: "large content" }, { kind: "bad", label: "a failure" }, { kind: "msg", label: "a page" }],
    goals: [
      { text: "Why a trace and a session catch different failures", step: 1 },
      { text: "Why empty results mean plumbing, not a good agent", step: 2 },
      { text: "How sampling and a cap make monitoring affordable", step: 6 },
      { text: "How clustering turns 47 failures into four fixes", step: 7 },
      { text: "How an alert can fire and still reach nobody", step: 8 },
    ],
    steps: [
      {
        short: "Trace, session", chapter: "concept", title: "Two words everything else is built on",
        body: ["A <b>trace</b> is one turn: the user said something, the agent called some tools and replied. A <b>session</b> is the whole conversation those turns belong to.", "Some failures only exist at one level, so you need both, and knowing which level a failure lives in is <b>most of the diagnosis</b>."],
        pair: [{ title: "A trace problem", text: "a wrong tool call, inside one turn" }, { title: "A session problem", text: "a wrong assumption in turn one that ruins turn five" }],
        focus: ["agent", "timeline", "session"],
        scene: {
          ents: { session, agent, timeline },
          links: { at: L("agent", "timeline") },
          flows: [{ route: ["at"], kind: "req", label: "turn", rate: 0.5 }],
        },
      },
      {
        short: "Empty", chapter: "problem", title: "The evaluation runs, and finds nothing",
        body: ["<b>Telemetry</b> is the record a running system writes about itself. By default, traces record that a tool was called, <b>not what was said</b>.", "Grading needs the content. Without it, the evaluation runs, finds nothing to look at, and returns <b>empty results</b> rather than an error."],
        callout: { kind: "idea", text: "Empty is a plumbing problem; a low score is a quality problem. Never treat the first as the second." },
        changes: ["+ Content capture: off", "+ Evaluator: empty results, no error"],
        focus: ["timeline", "capture", "evaluator"],
        scene: (p) => { p.ents.capture = capture(false); p.ents.evaluator = evaluator([{ text: "empty results", tone: "amber" }]);
          p.links.ts = L("timeline", "capture"); p.links.se = L("capture", "evaluator");
          p.flows.push({ route: ["ts", "se"], kind: "ping", label: "tool called", rate: 0.5 }); return p; },
      },
      {
        short: "Capture on", chapter: "solution", title: "Switch content on, and offload what is too big",
        body: ["Deploy with <code>OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT=true</code>. Now traces carry what was said, and the evaluator returns <b>scores</b>.", "Images and large documents then blow past <b>span size limits</b>. Offload them to a bucket, so spans carry a <b>reference</b>, like a link, instead of the content."],
        table: { head: ["Don't", "Because"], rows: [["turn content capture off", "it removes the thing evaluation reads"], ["Base64 the images into the span", "same limit, now hit sooner"], ["drop the images and audio", "you go blind to the hardest inputs"]] },
        changes: ["~ Content capture: off → on", "+ A bucket for large content; spans keep a reference"],
        focus: ["capture", "bucket", "evaluator"],
        scene: (p) => { p.ents.capture = capture(true); p.ents.evaluator = evaluator([{ text: "scores", tone: "green" }]); p.ents.bucket = bucket;
          p.links.cb = L("capture", "bucket", { heads: "both" });
          p.flows = [p.flows[0], { route: ["ts", "se"], kind: "req", label: "reference", rate: 0.5 }, { route: ["cb"], kind: "heavy", label: "content", rate: 0.35 }]; return p; },
      },
      {
        short: "Metric shelf", chapter: "concept", title: "Four kinds of metric, registered once",
        body: ["If a competent person could disagree with the verdict, use a <b>judge</b>. If code can check it, use <b>code</b>: free, instant, and it never has an opinion.", "<b>Register once</b>: the same definition grades offline experiments and live monitors, so their numbers stay comparable."],
        table: { head: ["Kind", "Example", "Right when"], rows: [["Adaptive rubric", "Agent Final Response Quality", "the right answer depends on the question"], ["Static rubric", "Safety", "the standard never varies"], ["Multi-turn", "Multi-turn Task Success", "the failure only appears across turns"], ["Custom", "judge-based or code-based", "you have your own definition of good"]] },
        changes: ["+ Metric registry, feeding the evaluator"],
        focus: ["registry", "evaluator"],
        scene: (p) => { p.ents.registry = registry; p.links.re = L("registry", "evaluator", { label: "metrics", labelAt: 0.35 });
          p.flows.push({ route: ["re"], kind: "write", rate: 0.3 }); return p; },
      },
      {
        short: "Grade all", chapter: "tradeoff", title: "Grade every live trace, and pay for it forever",
        body: ["Every graded trace is a <b>model call</b> you pay for. At 40,000 traces a day and $0.004 each, grading them all costs $160 a day.", "That is <b>$4,800 a month</b>, to learn something a fraction of the traffic would have told you."],
        table: { head: ["Grade every trace", ""], rows: [["Traces graded a day", "40,000"], ["Cost per graded trace", "$0.004"], ["Cost a day", "$160"], ["Cost a month", "$4,800"], ["Margin of error", "±0.5%"]] },
        metrics: { graded: "40,000", cost: { v: "$4,800", tone: "red" }, moe: OK },
        focus: ["graded", "cost"],
        scene: (p) => { p.ents.graded = graded(40000, "40,000"); p.ents.cost = cost(4800, "$4,800", "red"); delete p.links.re.label; return p; },
      },
      {
        short: "Sample, cap", chapter: "solution", title: "Sample a share, and cap the total",
        body: ["<b>Sampling</b> sets the proportion, so cost still grows with traffic. A <b>cap</b> sets the absolute maximum, so a busy day cannot produce a surprise bill. Set both.", "At 10% with a cap of 1,000, the month costs $120 and the error is ±3.1%: tight enough to spot a genuine drift."],
        table: { head: ["Setting", "A month", "Error"], rows: [["100%, no cap", "$4,800", "±0.5%"], ["10%", "$480", "±1.5%"], ["10%, cap 1,000", "$120", "±3.1%"]] },
        callout: { kind: "warn", text: "Sample too little and the cost control becomes a blindfold: past ±6%, you would miss a real five-point quality drop for days." },
        metrics: { graded: "1,000", cost: { v: "$120", tone: "green" }, moe: { v: "±3.1%", tone: "green" } },
        changes: ["~ Graded a day: 40,000 → 1,000", "~ Cost a month: $4,800 → $120"],
        focus: ["graded", "cost"],
        scene: (p) => { p.ents.graded = graded(1000, "1,000"); p.ents.cost = cost(120, "$120", "green"); return p; },
      },
      {
        short: "Clusters", chapter: "technique", title: "47 failures, grouped into four causes",
        body: ["A run produced 47 failures. Read one at a time, that is a week of work and 47 small fixes. Grouped by meaning, it is <b>four root causes</b>.", "Fix the <b>largest</b> first: nineteen failures, one edited instruction, one re-run to confirm."],
        table: { head: ["Cluster", "Cases", "First fix"], rows: [["Incomplete execution", "19", "sharpen the system instruction"], ["Wrong tool selected", "14", "rewrite the two overlapping tool descriptions"], ["Ungrounded claim", "9", "state only what tools returned, plus the hallucination metric"], ["Excessive turns", "5", "ask for everything in one question"]] },
        callout: { kind: "tip", text: "Clustering covers only some metrics: task success and tool use quality. Design the run so the metrics you most want clustered are among them." },
        metrics: { graded: "1,000", cost: "$120", moe: "±3.1%" },
        changes: ["+ 47 failures, coloured by cluster"],
        focus: ["clusters", "evaluator"],
        scene: (p) => { p.ents.clusters = clusters(CL); p.links.ec = L("evaluator", "clusters"); p.flows.push({ route: ["ec"], kind: "bad", label: "failure", rate: 0.6 }); return p; },
      },
      {
        short: "Silent alert", chapter: "problem", title: "The alert fires, and reaches nobody",
        body: ["At 3am the monitor finds a quality drop. The policy is enabled and incidents are recorded, yet <b>nobody is notified</b>: the <i>use notification channel</i> box was left unchecked.", "Check it, and attach <b>more than one channel</b>. One channel is a single point of failure for the thing meant to tell you something failed."],
        pair: [{ title: "Box unchecked", text: "everything recorded, nothing delivered", tone: "red" }, { title: "Box checked, two channels", text: "someone actually wakes up", tone: "green" }],
        metrics: { graded: "1,000", cost: "$120", moe: "±3.1%" },
        changes: ["+ Alert policy, recording incidents", "+ On call: never paged"],
        focus: ["alert", "oncall", "evaluator"],
        scene: (p) => { p.ents.alert = alert; p.ents.oncall = oncall("dim", "nobody notified", "red");
          p.links.ea = L("evaluator", "alert"); p.links.ao = L("alert", "oncall", { style: "red", label: "page", labelAt: 0.5 });
          p.flows.push({ route: ["ea"], kind: "bad", rate: 0.5 }, { route: ["ao"], kind: "msg", fail: 0.5, rate: 0.5 }); return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A <b>trace</b> is one turn; a <b>session</b> is the whole conversation. Some failures live at only one level.", "No content captured means <b>empty results</b>, not an error: empty is plumbing, low is quality.", "Pick metrics by kind, and <b>register them once</b> so offline and live numbers compare.", "<b>Sample and cap</b>: $120 a month at ±3.1%, instead of $4,800 for precision you do not need.", "<b>Cluster</b> failures before fixing them, and make sure an alert reaches a person, on <b>more than one channel</b>."],
        metrics: { graded: "1,000", cost: "$120", moe: "±3.1%" },
        frame: "all",
        scene: (p) => { p.ents.oncall = oncall("lit", "paged", "green"); p.links.re.label = "metrics"; p.links.ao = L("alert", "oncall", { style: "green", label: "page", labelAt: 0.5 });
          p.links.ao2 = L("alert", "oncall", { via: [[25.5, 4.5]], style: "green", label: "backup channel", labelAt: 0.5 });
          p.flows = p.flows.filter((f) => f.route[0] !== "ao").concat([{ route: ["ao"], kind: "msg", rate: 0.5 }, { route: ["ao2"], kind: "msg", rate: 0.4 }]); return p; },
      },
    ],
  };
})();
