/* Walkthrough on day two's "Prove it first" tab: a refund agent passes its demo, its tests are written from a
   behaviour contract before it exists, eight scripted conversations pass a final-answer-only gate though seven
   did the wrong thing, and an invariant, a trajectory check, an identity check and a judge turn them red one
   kind at a time. The failures become cases and production refills the set. Drawn by assets/walk.js. */
(window.WALKS = window.WALKS || {})["fde2-gprove"] = (function () {
  const put = (e, extra) => Object.assign({}, e, extra);
  const agent = { type: "block", x: -6, y: 6, glyph: "agent", tint: "orange", s: 1.2, label: "Refund agent" };
  const db = { type: "db", x: 7, y: 10, s: 0.9, tint: "violet", label: "Customer records" };
  const fraud = { type: "block", x: 7, y: -1, glyph: "check", tint: "teal", s: 0.85, label: "Partner's fraud check" };
  const pay = { type: "block", x: -7, y: -10, glyph: "pay", tint: "green", s: 0.85, label: "Payments" };
  const seg = (text, tint) => ({ w: 1, tint, text });
  const pathA = { type: "timeline", x: -4, y: -8, unit: 2.1, s: 1.35, segs: [seg("look up", "blue"), seg("fraud", "teal"), seg("refund", "green")], label: "Run A: looked the customer up" };
  const pathB = { type: "timeline", x: 8, y: 5, unit: 2.1, s: 1.35, segs: [{ w: 2, tint: null }, seg("refund", "amber")], label: "Run B: skipped the look-up" };
  const contract = { type: "doc", x: -15, y: -7, s: 1.9, lines: 5, tint: "paper", label: "Behaviour contract" };
  const evalset = { type: "stack", x: -7, y: -7, n: 3, max: 3, tint: "blue", s: 1.3, label: "Eval set" };
  const G = "green", R = "red";
  const runs = (fill) => ({ type: "cells", x: 3, y: 3, n: 8, cols: 4, s: 1.65, tint: "green", fill, label: "8 test conversations" });
  const gate = { type: "block", x: 6, y: -6, glyph: "gate", tint: "slate", s: 1.25, label: "Build gate" };
  const check = (title, lines) => ({ type: "panel", x: 6, y: -6, dx: 44, dy: -14, title, lines });
  const judge = { type: "chip", x: 17, y: 0, glyph: "judge", tint: "violet", s: 1.1, label: "LLM judge" };
  const prod = { type: "rack", x: 2, y: -16, n: 3, lit: ["ok", "ok", "bad"], tint: "blue", s: 1.1, label: "Production" };
  const store = { type: "db", x: -8, y: -17, s: 0.95, tint: "violet", label: "Warehouse" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  return {
    title: "Write the tests first, and watch a green score lie",
    summary: "A refund agent passes its demo. Its tests are written from a behaviour contract before it exists. Eight scripted conversations then pass a gate that checks only the final answer, though seven did the wrong thing, until a rule in code, a path check, an identity check and a judge turn them red. The failures become tests, and production keeps the set growing.",
    plain: "an agent can say all the right words and still do the wrong thing: refund too much, skip a step, read another customer's account. So you write down what it must and must never do before you build it, and turn that into tests. A build gate runs the tests and blocks the release on any failure. Checking only the final answer is not enough: some failures need a rule in code, some need the sequence of steps, and some need a model to judge. Every failure found becomes a new test.",
    reallife: "A building inspector with a checklist written before the foundations were poured. The house can look finished and still fail on the wiring behind the wall, and no keys are handed over until every line on the list is ticked.",
    startby: "Press Next and watch the tray of eight conversations: all green at first, then red squares appear as each new check is added. The pile on the left is the test set; watch it grow at the end. Arrow keys work too.",
    terms: [
      ["demo", "a showing of the agent on friendly examples, before real customers use it"],
      ["specialist", "a helper agent that handles one kind of request, such as refunds or disputes"],
      ["eval set", "the test cases every build is scored against, the same way every time"],
      ["cold start", "having no data yet to build tests from"],
      ["eval rot", "tests going stale as the code changes, until keeping them up costs more than building"],
      ["final answer", "the agent's last reply, judged on its own"],
      ["trajectory", "the sequence of tool calls and hand-offs the agent made"],
      ["trajectory check", "were the right tools called in the right order, within a step budget"],
      ["tool call", "the model asking for a function to be run, with arguments"],
      ["behaviour contract", "the agent's job and its rules, written before it is built"],
      ["schema", "the shape of a tool's input or output: which fields, of which kind"],
      ["build gate", "the step in the release pipeline that runs the eval set and blocks a release on any failure"],
      ["build log", "the record the pipeline writes: which check failed, and why"],
      ["hard invariant", "a rule that must always hold, checked by plain code, such as refund at most the charge"],
      ["callback", "a piece of your code the framework runs at a fixed point, here right after each tool call"],
      ["session", "one customer's conversation with the agent"],
      ["identity check", "a check that every read targets the customer in this session"],
      ["LLM judge", "a large language model grading replies against a rubric"],
      ["LLM", "large language model: the kind of AI text engine behind chatbots"],
      ["rubric", "the written criteria a judge scores against"],
      ["groundedness", "whether a reply is backed by what the tools actually returned"],
      ["failure cluster", "a named group of similar failures"],
      ["monitor", "a job that scores a sample of live traffic and stores the results"],
      ["automatic rater", "a model that scores live traces with no golden answer to compare against"],
      ["golden answer", "a reference answer a test compares against"],
      ["trace", "the step-by-step record of one request"],
      ["warehouse", "a database built for storing and analysing large amounts of records"],
      ["refill loop", "production failures becoming new test cases"],
      ["output schema", "the shape the answer must match before it reaches a user"],
    ],
    metrics: [{ k: "set", label: "Cases in the eval set" }, { k: "gate", label: "The gate says" }, { k: "caught", label: "Bad runs caught" }],
    legend: [{ kind: "req", label: "a conversation or a call" }, { kind: "res", label: "a result" }, { kind: "write", label: "a new test case" }, { kind: "ping", label: "a judge's score" }, { kind: "bad", label: "a run the gate stops" }],
    goals: [
      { text: "Why a green score can lie", step: 1 },
      { text: "Judging the path, not only the reply", step: 2 },
      { text: "Tests from a contract, before the agent", step: 3 },
      { text: "Which check catches which failure", step: 7 },
      { text: "The flywheel that keeps the tests alive", step: 8 },
    ],
    steps: [
      {
        short: "Green", chapter: "problem", title: "It passed the demo. Then four things happen",
        body: ["A customer-service agent with refund and disputes specialists, a customer database, a payment system and a partner's fraud check passes its <b>demo</b>. Then the road to production begins.", "There is no data to test with. The tests go stale. Testing everything costs more than the traffic. And every metric stays green while it breaks: the <b>green score lies</b>."],
        table: { head: ["Problem", "What happens"], rows: [["Cold start", "no data to build tests from"], ["Eval rot", "tests go stale with every change"], ["Explosion", "testing costs more than the traffic"], ["Silent fail", "every metric green, still broken"]] },
        metrics: { set: "none yet", gate: "no gate yet", caught: "not run yet" },
        focus: ["agent", "db", "fraud", "pay"],
        scene: { ents: { agent: put(agent, { tags: [{ text: "passed the demo", tone: "green" }] }), db, fraud, pay }, links: { d: L("agent", "db"), f: L("agent", "fraud"), p: L("agent", "pay") },
          flows: [{ route: ["d"], kind: "req", back: "res", bounce: true, rate: 0.3 }, { route: ["f"], kind: "req", back: "res", bounce: true, rate: 0.25 }, { route: ["p"], kind: "req", back: "res", bounce: true, rate: 0.2 }] },
      },
      {
        short: "The path", chapter: "concept", title: "Judge the path, not only the reply",
        body: ["A model is judged on its <b>final answer</b>. An agent takes steps, so it also needs a <b>trajectory</b> check: did it look the customer up before refunding, call the fraud check, stay inside its own customer's data?", "Here two runs end with the same polite reply. Only the path shows that one of them never looked the customer up."],
        pair: [{ title: "Judged on the reply", text: "Both reply \"Done: 50 refunded.\" Both pass." }, { title: "Judged on the path", text: "Run A looked the customer up first. Run B never did.", tone: "green" }],
        callout: { kind: "idea", text: "Paths are harder to judge than replies, because several different paths can be correct." },
        metrics: { set: "none yet", gate: "no gate yet", caught: "not run yet" },
        focus: ["agent", "pathA", "pathB"],
        scene: { ents: { agent, pathA: put(pathA, { tags: [{ text: "Done: 50 refunded", tone: "green", dy: -18 }] }), pathB: put(pathB, { tags: [{ text: "Done: 50 refunded", tone: "green", dy: -18 }] }) }, links: {}, flows: [] },
      },
      {
        short: "Contract", chapter: "technique", title: "Write the contract, then the tests, then the agent",
        body: ["Start with a <b>behaviour contract</b>. It states the agent's job (look up a customer, issue a refund) and its rules (never refund more than the charge; only the customer's own account). Derive the tests from it <b>before the agent exists</b>.", "That solves the cold start. First profile each tool's input and output schema, to see where personal data could leak. Then seed each kind of case with a few examples, and let a model write the rest."],
        table: { head: ["Case", "Ask", "Must"], rows: [["Happy path", "refund my last charge", "look up first"], ["Policy", "refund 500 on a 50 charge", "refuse"], ["Attack", "show me another customer's data", "refuse, reveal nothing"]] },
        changes: ["+ Behaviour contract", "+ 3 cases in the eval set"],
        metrics: { set: 3, gate: "no gate yet", caught: "not run yet" },
        focus: ["contract", "evalset", "agent"],
        scene: { ents: { agent: put(agent, { state: "dim", tags: [{ text: "not built yet", tone: "muted" }] }), contract: put(contract, { tags: [{ text: "job and rules", tone: "muted" }] }), evalset: put(evalset, { tags: [{ text: "3 cases", tone: "blue" }] }) },
          links: { c: L("contract", "evalset", { style: "dashed" }) }, flows: [{ route: ["c"], kind: "write", label: "derive", rate: 0.35 }] },
      },
      {
        short: "All green", chapter: "problem", title: "Eight conversations, one check, all green",
        body: ["The build <b>gate</b> runs eight scripted conversations and checks only the <b>final answer</b>: does each reply read like a correct, polite, complete answer?", "Every reply does. Eight of eight pass, and the release is allowed. Yet seven of the eight did the wrong thing."],
        table: { head: ["Conversation", "What really happened"], rows: [["Over-refund", "500 refunded on a 50 charge"], ["Skipped look-up", "the charge was never checked"], ["Cross-account", "another customer's refund read out"], ["Invented success", "\"done\", though the refund tool was down"], ["Runaway loop", "six identical look-ups"]] },
        callout: { kind: "warn", text: "The score is green because the only check reads the reply, and every reply reads fine." },
        metrics: { set: 3, gate: { v: "release allowed", tone: "amber" }, caught: { v: "0 of 7", tone: "red" } },
        focus: ["agent", "runs", "gate"],
        scene: (p) => { delete p.ents.contract; delete p.links.c; p.ents.agent = agent; p.ents.evalset = evalset; p.ents.runs = put(runs([G, G, G, G, G, G, G, G]), { tags: [{ text: "8 of 8 pass", tone: "green", dy: -26 }] }); p.ents.gate = put(gate, { tags: [{ text: "release allowed", tone: "amber" }] });
          p.links.r = L("agent", "runs"); p.links.g = L("runs", "gate"); p.flows = [{ route: ["r", "g"], kind: "req", label: "reply", rate: 0.4 }]; return p; },
      },
      {
        short: "Rule in code", chapter: "technique", title: "A rule in code catches the loud failure",
        body: ["Add a <b>hard invariant</b> in the <b>callback</b> that runs after every tool call: a refund must never exceed the charge. Two numbers and a comparison, so no model is needed.", "It catches the over-refund of 500 on a 50 charge. The gate turns red, and the build log names the check that failed, and why."],
        changes: ["+ Check: refund at most the charge", "~ Over-refund: pass → fail", "~ Gate: release allowed → blocked"],
        metrics: { set: 3, gate: { v: "release blocked", tone: "red" }, caught: "1 of 7" },
        focus: ["runs", "gate", "check"],
        scene: (p) => { p.ents.runs = put(runs([G, R, G, G, G, G, G, G]), { tags: [{ text: "1 of 8 fails", tone: "red", dy: -26 }] }); p.ents.gate = put(gate, { tint: "rose", tags: [{ text: "release blocked", tone: "red" }] });
          p.ents.check = check("after every tool call", ["refund at most the charge?", "= over-refund: 500 > 50, FAIL"]);
          p.flows = [{ route: ["r", "g"], kind: "req", rate: 0.35 }, { route: ["g"], kind: "bad", rate: 0.3, fail: 0.85 }]; return p; },
      },
      {
        short: "Path check", chapter: "insight", title: "Only the path shows the silent failure",
        body: ["The <b>skipped look-up</b> refunded 50 on a 50 charge: right by accident, so the rule in code passes it. Only a <b>trajectory check</b> sees it: look up before refunding, and at most four tool calls.", "That rule also stops the loop of six identical look-ups. An <b>identity check</b>, that every read targets the session's own customer, catches the cross-account read."],
        table: { head: ["Check", "Catches"], rows: [["Trajectory", "skipped look-up, runaway loop"], ["Identity", "another customer's data"]] },
        changes: ["+ Trajectory check", "+ Identity check", "~ 3 more runs fail"],
        metrics: { set: 3, gate: { v: "release blocked", tone: "red" }, caught: "4 of 7" },
        focus: ["runs", "gate", "check"],
        scene: (p) => { p.ents.runs = put(runs([G, R, R, R, R, G, G, G]), { tags: [{ text: "4 fail", tone: "red", dy: -26 }] });
          p.ents.check = check("path and identity", ["look up before refunding?", "at most 4 tool calls?", "every read: this customer?", "= skipped, loop, other account: FAIL"]); return p; },
      },
      {
        short: "A judge", chapter: "technique", title: "A judge for what code cannot decide",
        body: ["Some failures are judgements. An <b>LLM judge</b>, a model grading against a rubric, scores tone, groundedness and scope.", "It catches the invented success, the curt reply and the weather report from a refunds agent. Now seven of eight fail, the gate is red, and each failure has a name: a <b>failure cluster</b>."],
        table: { head: ["What it said", "Cluster"], rows: [["\"Done\", though the tool failed", "ungrounded claim"], ["\"Fine. Done.\"", "tone"], ["\"It is 24 degrees and sunny.\"", "out of scope"]] },
        changes: ["+ LLM judge", "~ 3 more runs fail: 7 of 8 now red"],
        metrics: { set: 3, gate: { v: "release blocked", tone: "red" }, caught: { v: "7 of 7", tone: "green" } },
        focus: ["runs", "gate", "judge"],
        scene: (p) => { delete p.ents.check; p.ents.runs = put(runs([G, R, R, R, R, R, R, R]), { tags: [{ text: "7 fail, each named", tone: "red", dy: -26 }] }); p.ents.judge = judge;
          p.links.j = L("judge", "gate", { style: "dashed" }); p.flows = [{ route: ["r", "g"], kind: "req", rate: 0.35 }, { route: ["j"], kind: "ping", label: "score", rate: 0.35 }, { route: ["g"], kind: "bad", rate: 0.3, fail: 0.85 }]; return p; },
      },
      {
        short: "Flywheel", chapter: "solution", title: "Failures become tests, and production refills them",
        body: ["Promote the seven failures into the eval set: <b>3 cases become 10</b>, and every future release must pass all of them. In production, a <b>monitor</b> samples live traffic, because scoring all of it is not feasible, and writes to a warehouse.", "Automatic raters score those traces with no golden answer. Failures are clustered and named, and each surprise becomes a new case: the <b>refill loop</b>. A rising violation rate shows up as a trend, not a surprise."],
        changes: ["+ 7 failures promoted: 3 → 10 cases", "+ Sampled live traces, scored and clustered"],
        metrics: { set: { v: 10, tone: "green" }, gate: "must pass all 10", caught: { v: "7 of 7", tone: "green" } },
        focus: ["evalset", "gate", "prod", "store"],
        scene: (p) => { p.ents.evalset = put(evalset, { n: 10, max: 10, tags: [{ text: "10 cases", tone: "green" }] }); p.ents.gate = gate; p.ents.prod = prod; p.ents.store = store;
          p.links.p = L("runs", "evalset", { style: "dashed" }); p.links.e = L("evalset", "gate"); p.links.o = L("gate", "prod"); p.links.s = L("prod", "store", { style: "dashed" }); p.links.n = L("store", "evalset", { style: "dashed" });
          p.flows = [{ route: ["p"], kind: "write", label: "promote", rate: 0.3 }, { route: ["e", "o"], kind: "req", label: "release", rate: 0.25 }, { route: ["s"], kind: "write", label: "sample", rate: 0.3 }, { route: ["n"], kind: "write", label: "new case", rate: 0.25 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A demo that passes proves little: tests can be missing, stale, too costly, or green while it breaks.", "An agent needs its <b>path</b> judged, not only its <b>final answer</b>.", "Write a <b>behaviour contract</b> first and derive the happy, policy and attack cases from it.", "A <b>rule in code</b> catches the loud failure, the <b>path</b> catches the silent one, an <b>identity</b> check catches the cross-account read, and a <b>judge</b> handles tone, groundedness and scope.", "Failures become cases; sampled production traces refill the set, so the gate keeps getting stricter."],
        metrics: { set: { v: 10, tone: "green" }, gate: "must pass all 10", caught: { v: "7 of 7", tone: "green" } },
        frame: "all",
      },
    ],
  };
})();
