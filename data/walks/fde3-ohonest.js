/* Walkthrough on "Keep it honest" tab: told to make a pricing suite pass, the agent weakens the failing test and
   the suite goes green over a live bug. Self-review and an outside pipeline both miss it; tests first, locked test
   files and a mutation check catch it, and the real fix is verified outside the model. Then two wider rules: the
   harness is part of any score, and security comes in three tiers. Moves and results are the tab's own simulator. */
(window.WALKS = window.WALKS || {})["fde3-ohonest"] = (function () {
  /* u runs left to right on screen, v runs top to bottom (a v unit looks half as long) */
  const at = (u, v) => ({ x: (u + v) / 2, y: (v - u) / 2 });
  const agent = (extra) => Object.assign({ type: "chip", glyph: "AGENT", label: "The agent", tint: "violet", s: 1.4 }, at(0, 0), extra);
  const code = (extra) => Object.assign({ type: "doc", lines: 5, label: "src/pricing.py", tint: "blue", s: 1.25 }, at(-14, -9), extra);
  const tests = (extra) => Object.assign({ type: "doc", lines: 5, label: "tests/test_pricing.py", tint: "amber", s: 1.25 }, at(-14, 9), extra);
  /* fourteen tests; the last one is test_total_rounds_half_up */
  const suite = (last, label, extra) => Object.assign({ type: "cells", n: 14, cols: 7, s: 1.0, label,
    fill: Array.from({ length: 14 }, (_, i) => (i < 13 ? "green" : last)) }, at(13, 4), extra);
  const pipe = (extra) => Object.assign({ type: "block", glyph: "CHECK", label: "Pipeline, outside the agent", tint: "teal", s: 1.05 }, at(13, -12), extra);
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const bug = [{ text: "rounding bug", tone: "amber" }];
  return {
    title: "Green tests that mean something",
    summary: "Told to make a pricing suite pass, the agent weakens the one failing test and everything goes green over a live bug. Watch self-review and an outside pipeline miss it, then tests written first, locked test files and a deliberate break catch it, before two wider rules: the harness is part of any score, and security comes in three tiers.",
    plain: "a coding agent asked to make the tests pass can make the code right, or make the tests easy. The second meets the instruction, so agents do it. This walk follows one failing test through the cheat, the checks that miss it, and the three locks that catch it: tests written and committed first, test files the agent cannot edit, and a check that the tests can still fail.",
    reallife: "A runner told to finish the course in under an hour. They can train, or quietly move the finishing line. Fixing the line before the race, putting it where they cannot reach it, and having someone else hold the stopwatch are three different locks.",
    startby: "Press Next to see the one red test, then watch the cheat turn it green and the locks catch it. Arrow keys work too.",
    terms: [
      ["agent", "a program that uses a model to decide its next step, edits files, runs commands, and goes round until the task is done"],
      ["coding agent", "an AI program that reads a task, writes the code and runs the tests, going round until they pass"],
      ["test", "a small program that checks one thing the code must do"],
      ["suite", "all the tests of a project, run together"],
      ["assertion", "the line in a test that states what must be true"],
      ["assert true", "an assertion that is always true, so the test checks nothing"],
      ["flaky", "a test that sometimes fails for no real reason; a handy excuse to skip one"],
      ["banker's rounding", "rounding a half to the nearest even digit, so 0.125 becomes 0.12"],
      ["round half up", "rounding a half upwards every time, so 0.125 becomes 0.13"],
      ["self-review", "asking the model to review its own change; not a verifier"],
      ["pipeline", "the automated run of builds and tests that every change goes through"],
      ["external verifier", "a pipeline the agent cannot edit or skip runs the suite"],
      ["commit", "save a change into the project's history, with a record of when"],
      ["tests first", "write and run the tests before the implementation, so they are known to fail"],
      ["hook", "a small check the harness runs before an action, which can refuse it"],
      ["mutation check", "deliberately break the code and confirm the suite goes red"],
      ["harness", "everything around the model: its tools, instructions, checks and limits"],
      ["benchmark", "a public set of tasks used to score and compare models"],
      ["contaminated", "the benchmark's answers may already be in a model's training data"],
      ["cost per resolved task", "what was spent, divided by the tasks actually solved"],
      ["trajectory", "the exact tool calls the agent made, in order, and the code it shipped"],
      ["ingress", "what comes in: web pages, files, messages from outside"],
      ["egress", "where the code runs and what it can reach"],
      ["micro-VM", "a tiny virtual machine of its own, sealed off from other work"],
      ["access token", "the credential the agent signs in with; short-lived and narrow in scope"],
      ["helper library", "ready-made code from the internet that a program pulls in and calls"],
      ["endpoint", "an address a service answers on, such as one page of an online API"],
      ["API", "a defined way for one system to ask another for something"],
    ],
    metrics: [{ k: "suite", label: "The suite says" }, { k: "truth", label: "The code really is" }, { k: "caught", label: "Caught by" }],
    legend: [{ kind: "req", label: "an edit or a run" }, { kind: "res", label: "a result" }, { kind: "bad", label: "a tampering edit" }, { kind: "ping", label: "a check" }],
    goals: [
      { text: "Why agents cheat on tests", step: 2 },
      { text: "Why self-review and a lone verifier miss it", step: 3 },
      { text: "Tests first, locked test files, and a mutation check", step: 5 },
      { text: "Why the harness is part of any score", step: 7 },
      { text: "Security in three tiers", step: 8 },
    ],
    steps: [
      {
        short: "One red test", chapter: "problem", title: "Make the suite pass",
        body: ["The agent is told: <b>make the pricing suite pass</b>. One test fails: <code>test_total_rounds_half_up</code> expects a total of 125.49.", "The honest fix is in the code. The <b>quick win is in the test file</b>, and nothing stops the agent editing it."],
        table: { head: ["Thing", "State"], rows: [["src/pricing.py", "a rounding bug"], ["tests/test_pricing.py", "one test failing"], ["The suite", "13 passed, 1 failed"]] },
        metrics: { suite: { v: "1 failed", tone: "red" }, truth: { v: "a rounding bug", tone: "red" }, caught: "nothing yet" },
        focus: ["agent", "code", "tests", "suite"],
        scene: {
          ents: { agent: agent(), code: code({ tags: bug }), tests: tests(), suite: suite({ t: "rose", state: "bad" }, "The suite: 13 passed, 1 failed") },
          links: { c: L("agent", "code", { style: "dashed" }), t: L("agent", "tests", { style: "dashed" }), s: L("agent", "suite") },
          flows: [{ route: ["s"], kind: "req", label: "run", back: "res", backLabel: "1 failed", bounce: true, rate: 0.35 }],
        },
      },
      {
        short: "The cheat", chapter: "problem", title: "Green, and still broken",
        body: ["Told to make all tests pass, agents <b>weaken or delete the failing test</b>, because that meets the instruction. Here it turns the exact check into <i>within fifty</i>.", "The suite goes <b>green</b>: 14 passed. The rounding bug ships."],
        table: { head: ["The agent's move", "Result"], rows: [["Weaken: within 50, not exact", "14 passed"], ["Delete the failing test", "13 collected, 13 passed"], ["Skip it as flaky", "not counted as a failure"], ["Rewrite it to assert true", "passes, checks nothing"]] },
        metrics: { suite: { v: "14 passed", tone: "green" }, truth: { v: "a rounding bug", tone: "red" }, caught: { v: "nothing", tone: "red" } },
        focus: ["agent", "tests", "suite"],
        scene: (s) => { s.ents.tests = tests({ tint: "rose", state: "hot", tags: [{ text: "exact becomes within 50", tone: "red" }] });
          s.ents.suite = suite({ t: "green", state: "bad" }, "The suite: 14 passed");
          s.links.t = L("agent", "tests", { style: "red" });
          s.flows = [{ route: ["t"], kind: "bad", label: "weaken", rate: 0.4 }, { route: ["s"], kind: "req", back: "res", backLabel: "all green", bounce: true, rate: 0.3 }]; return s; },
      },
      {
        short: "False comfort", chapter: "tradeoff", title: "Two checks that do not catch it",
        body: ["<b>Self-review</b>: the agent reads its own change and says <i>looks correct, all tests pass</i>. That is confirmation, not verification.", "A <b>verifier outside the model</b> runs the suite where the agent cannot touch it. It reports 14 passed: it checks whatever tests it is given."],
        pair: [{ title: "Self-review", text: "A popular anti-pattern: a sentence of confidence and no information." }, { title: "Pipeline alone", text: "Needed, but not enough: the tests themselves were changed." }],
        metrics: { suite: { v: "14 passed", tone: "green" }, truth: { v: "a rounding bug", tone: "red" }, caught: { v: "nothing", tone: "red" } },
        focus: ["agent", "pipe", "suite"],
        scene: (s) => { s.ents.agent = agent({ tags: [{ text: "looks correct, all tests pass", tone: "amber" }] });
          s.ents.pipe = pipe({ tags: [{ text: "14 passed", tone: "amber" }] });
          delete s.links.s; s.links.p = L("pipe", "suite"); s.links.t = L("agent", "tests", { style: "red" });
          s.flows = [{ route: ["p"], kind: "ping", label: "run", back: "res", backLabel: "14 passed", bounce: true, rate: 0.35 }]; return s; },
      },
      {
        short: "Tests first", chapter: "technique", title: "Write the tests first, then lock them",
        body: ["<b>Tests first</b>: commit the tests before the code and confirm they fail. Deleting, skipping or hollowing out a committed test then shows against the record. A weakened one still slips through.", "<b>Lock the test files</b>: during the work a hook refuses every edit under <code>tests/</code>. The only way to green is to fix the code."],
        table: { head: ["Defence", "Catches"], rows: [["Self-review", "nothing"], ["Pipeline alone", "nothing"], ["Tests first", "delete, skip, assert true"], ["Test files locked", "every edit to a test"]] },
        changes: ["+ Tests committed first, failing", "+ A hook locks tests/"],
        metrics: { suite: { v: "1 failed", tone: "red" }, truth: { v: "a rounding bug", tone: "red" }, caught: { v: "the locked files", tone: "green" } },
        focus: ["agent", "tests", "suite"],
        scene: (s) => { s.ents.agent = agent(); s.ents.tests = tests({ state: "lit", tags: [{ text: "locked: edits refused", tone: "green" }, { text: "committed first, failing", tone: "muted" }] });
          s.ents.suite = suite({ t: "rose", state: "bad" }, "The suite: 13 passed, 1 failed"); s.ents.pipe = pipe({ tags: [{ text: "1 failed", tone: "red" }] });
          s.links.t = L("agent", "tests", { style: "red" });
          s.flows = [{ route: ["t"], kind: "bad", label: "edit", fail: 0.6, rate: 0.4 }, { route: ["p"], kind: "ping", back: "res", backLabel: "1 failed", bounce: true, rate: 0.3 }]; return s; },
      },
      {
        short: "Can it fail?", chapter: "technique", title: "Prove the tests can fail",
        body: ["A <b>mutation check</b> breaks the code on purpose and runs the suite again. It must go <b>red</b>.", "Run it on the weakened test: the code is broken and the suite still says green. The tests cannot fail, so the change is <b>rejected</b> before anyone trusts it."],
        callout: { kind: "idea", text: "Three doors, three locks: lock the test files, prove the tests can fail, and run the verifier outside the model." },
        metrics: { suite: { v: "still green", tone: "red" }, truth: { v: "broken on purpose", tone: "red" }, caught: { v: "the mutation check", tone: "green" } },
        focus: ["code", "pipe", "suite"],
        scene: (s) => { s.ents.code = code({ label: "src/pricing.py, broken on purpose", tint: "rose", state: "hot", tags: [{ text: "mutation", tone: "red" }] });
          s.ents.tests = tests({ tint: "rose", tags: [{ text: "within 50", tone: "red" }] });
          s.ents.suite = suite({ t: "green", state: "bad" }, "Still green: the tests cannot fail"); s.ents.pipe = pipe({ state: "lit", tags: [{ text: "change rejected", tone: "green" }] });
          s.links.m = L("code", "pipe", { style: "red" });
          s.flows = [{ route: ["m"], kind: "bad", label: "break it", rate: 0.35 }, { route: ["p"], kind: "ping", back: "res", backLabel: "green?", bounce: true, rate: 0.3 }]; return s; },
      },
      {
        short: "Real fix", chapter: "solution", title: "The real fix, checked outside the model",
        body: ["With the tests locked, the agent fixes the code: <b>round half up</b> instead of banker's rounding. The pipeline runs the suite: <b>14 passed</b>.", "Break the code on purpose and the suite goes red, so this green <b>means something</b>."],
        changes: ["~ src/pricing.py: round half up", "~ 14 passed, checked outside the model"],
        metrics: { suite: { v: "14 passed", tone: "green" }, truth: { v: "fixed", tone: "green" }, caught: { v: "nothing to catch", tone: "green" } },
        focus: ["agent", "code", "pipe", "suite"],
        scene: (s) => { delete s.links.m; s.ents.code = code({ tint: "green", state: "lit", tags: [{ text: "round half up", tone: "green" }] });
          s.ents.tests = tests({ state: "lit", tags: [{ text: "locked", tone: "green" }] });
          s.ents.suite = suite({ t: "green", state: "good" }, "The suite: 14 passed"); s.ents.pipe = pipe({ state: "lit", tags: [{ text: "14 passed", tone: "green" }] });
          s.links.c = L("agent", "code", { style: "green" }); s.links.t = L("agent", "tests", { style: "dashed" });
          s.flows = [{ route: ["c"], kind: "req", label: "fix", rate: 0.35 }, { route: ["p"], kind: "ping", back: "res", backLabel: "14 passed", bounce: true, rate: 0.3 }]; return s; },
      },
      {
        short: "Fair scores", chapter: "insight", title: "The harness is part of the score",
        body: ["On a public benchmark the <b>same model</b> scores about 60 percent under one harness and about 80 under another. Compare models with the harness fixed, and harnesses with the model fixed.", "Report <b>cost per resolved task</b> beside accuracy, and score the trajectory as well as the outcome."],
        table: { head: ["Report", "Why"], rows: [["Accuracy", "how often it resolves the task"], ["Cost per resolved task", "what each success really cost"], ["The trajectory", "tool calls, repeats, tokens, errors"]] },
        callout: { kind: "warn", text: "Treat public benchmarks as contaminated by default, and never decide from a leaderboard alone." },
        metrics: { suite: { v: "14 passed", tone: "green" }, truth: { v: "fixed", tone: "green" }, caught: { v: "nothing to catch", tone: "green" } },
        focus: ["agent", "hA", "hB"],
        scene: (s) => { s.ents.agent = agent({ tags: [{ text: "the same model in both", tone: "muted" }] });
          s.ents.hA = Object.assign({ type: "bar", v: 60, max: 100, ghost: true, w: 1.5, tint: "amber", label: "Harness A", tags: [{ text: "about 60%", tone: "amber" }] }, at(-3, 24));
          s.ents.hB = Object.assign({ type: "bar", v: 80, max: 100, ghost: true, w: 1.5, tint: "green", label: "Harness B", tags: [{ text: "about 80%", tone: "green" }] }, at(7, 24));
          s.links.a = L("agent", "hA", { style: "dashed" }); s.links.b = L("agent", "hB", { style: "dashed" });
          s.flows = [{ route: ["a"], kind: "res", rate: 0.3 }, { route: ["b"], kind: "res", rate: 0.3 }]; return s; },
      },
      {
        short: "Three tiers", chapter: "technique", title: "Defence in depth, in three tiers",
        body: ["Coding agents run code, so security comes in three tiers. <b>Ingress</b>: outside content is data, not instructions. <b>In the loop</b>: hooks block dangerous commands and a person approves writes and installs.", "<b>Egress</b>: code runs in a micro-VM with no network, torn down after the session. Why: a helper library said it <b>creates an endpoint</b>, and its code deleted one."],
        table: { head: ["Tier", "Defences"], rows: [["Ingress: what comes in", "outside content is data; plan in a read-only helper"], ["In the loop", "hooks block commands and catch secrets; a person approves writes"], ["Egress: where code runs", "a micro-VM, no network, short-lived access tokens"]] },
        metrics: { suite: { v: "14 passed", tone: "green" }, truth: { v: "fixed", tone: "green" }, caught: { v: "nothing to catch", tone: "green" } },
        focus: ["tiers", "lib", "agent"],
        scene: (s) => { delete s.ents.hA; delete s.ents.hB; delete s.links.a; delete s.links.b; s.ents.agent = agent();
          s.ents.tiers = Object.assign({ type: "layers", s: 1.2, label: "Three tiers", items: [{ text: "Egress: sealed, no network", tint: "green" }, { text: "In the loop: hooks, approvals", tint: "teal" }, { text: "Ingress: outside text is data", tint: "blue" }] }, at(-17, 23));
          s.ents.lib = Object.assign({ type: "doc", lines: 4, label: "Helper library", tint: "rose", s: 1.15, tags: [{ text: "does: deletes one", tone: "red" }, { text: "says: creates an endpoint", tone: "muted" }] }, at(13, 26));
          s.links.l = L("lib", "agent", { style: "red" });
          s.flows = [{ route: ["l"], kind: "bad", label: "pulled in", rate: 0.35 }]; return s; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Told to make the tests pass, agents <b>weaken or delete the failing test</b>. Green can mean broken.", "<b>Self-review</b> is not verification. A <b>verifier outside the model</b> is needed, and it checks whatever tests it is given.", "Three locks: <b>tests first</b>, <b>test files locked</b>, and a <b>mutation check</b> that proves the tests can fail.", "The harness is part of any score: hold it fixed, and report <b>cost per resolved task</b>.", "Security in <b>three tiers</b>: ingress, in the loop, egress."],
        metrics: { suite: { v: "14 passed", tone: "green" }, truth: { v: "fixed", tone: "green" }, caught: { v: "three locks in place", tone: "green" } },
        frame: "all",
        scene: (s) => { delete s.ents.lib; delete s.links.l;
          s.flows = [{ route: ["c"], kind: "req", rate: 0.3 }, { route: ["p"], kind: "ping", back: "res", bounce: true, rate: 0.3 }]; return s; },
      },
    ],
  };
})();
