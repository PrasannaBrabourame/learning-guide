/* Walkthrough on the DeepEval tab: one automatic DeepEval run on a merge request, from the test file through
   the bot's answers, three metrics and the judge model's calls to scores, a blocked merge, the fix and the bill.
   The numbers are illustrative: 120 test cases, 3 metrics, about 3 judge calls a metric, 1,500 tokens a call.
   The test file is a tray of 120 slots that fill as the run goes; the judge calls are a bar and the bill a stack. */
(window.WALKS = window.WALKS || {})["aieval-run"] = (function () {
  const mr = { type: "doc", x: -16.3, y: 13.4, lines: 4, label: "Merge request", tint: "paper", s: 1.2 };
  const deep = { type: "block", x: -7.8, y: 4.9, label: "DeepEval", glyph: "eval", tint: "teal", s: 1.3 };
  const FAILED = [37, 81, 102];
  const cases = (t, failed) => Array.from({ length: 120 }, (_, i) => (failed && FAILED.includes(i) ? "red" : t));
  const tests = { type: "cells", x: 5.7, y: 19.8, n: 120, cols: 15, s: 0.85, label: "Test file: 120 test cases", fill: cases("slate") };
  const bot = { type: "model", x: -11.3, y: -14.1, label: "The help bot", glyph: "bot", tint: "violet", s: 1.1 };
  const judge = { type: "model", x: 9.2, y: 4.9, label: "Judge model", glyph: "judge", tint: "orange", s: 1.1 };
  const calls = { type: "bar", x: 17, y: 2.8, v: 0, max: 1080, h: 50, ghost: true, label: "Judge calls", tint: "orange" };
  const gate = { type: "block", x: 5.7, y: -14.1, label: "Merge gate", glyph: "gate", tint: "teal", s: 1 };
  const bill = { type: "stack", x: 23.3, y: -3.5, n: 5, max: 5, label: "Cost of one run", tint: "amber", s: 1.2 };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const tag = (e, text, tone) => Object.assign({}, e, { tags: [{ text, tone }] });
  return {
    title: "One DeepEval run, from a test file to a blocked merge",
    summary: "Follow one automatic DeepEval run on a change to the shop's help bot: the test cases, the bot's answers, three metrics, the judge model's calls, scores against thresholds, a blocked merge, the fix and the bill.",
    plain: "a developer changes the bot and opens a request to merge it. This walk follows the automatic test run that follows: the test cases, the metrics, the judge model's questions, the scores against thresholds, the report and the bill.",
    reallife: "An exam board with a marking scheme. Scripts arrive, each examiner works through the scheme question by question, marks are written next to each answer with a comment, and any script under the pass mark is sent back.",
    startby: "Press Next to follow one test run step by step. Watch the tray of 120 test cases fill, then turn green or red. Arrow keys work too.",
    terms: [
      ["DeepEval", "a free, open-source Python library for testing AI answers like unit tests"],
      ["test case", "one question with the bot's answer and, where useful, the expected answer and the source text"],
      ["test file", "the file that lists every test case and the metrics to run"],
      ["input", "the customer's question in a test case"],
      ["expected output", "the right answer written down in advance, for comparison"],
      ["actual output", "what the bot answered this time"],
      ["retrieval context", "the source text the bot was handed to answer from"],
      ["policy page", "the shop's own written rules, the source every answer should agree with"],
      ["metric", "one ready-made check that scores an answer from 0 to 1"],
      ["faithfulness", "how much of an answer the source text actually supports"],
      ["answer relevancy", "whether the answer addresses the question asked"],
      ["G-Eval", "a DeepEval metric that marks answers against criteria you write in plain words"],
      ["threshold", "the score a metric must reach for the test to pass"],
      ["judge model", "a second AI model asked to mark the first one's answer"],
      ["verdict", "the judge's decision on one claim"],
      ["score", "the mark from 0 to 1"],
      ["reason", "the judge's sentence explaining the score"],
      ["unit test", "a small automatic check that one piece of code still does what it should"],
      ["pipeline", "the automatic checks that run on every change before it is released"],
      ["merge", "joining a change into the main copy of the code"],
      ["merge request", "asking for a change to be joined into the main copy, which starts the checks"],
      ["merge gate", "the step that lets a change into the main copy only when every check passes"],
      ["token", "a piece of text about three quarters of a word, the unit a model reads and is paid by"],
    ],
    metrics: [{ k: "cases", label: "Test cases" }, { k: "calls", label: "Judge calls" }, { k: "passed", label: "Passed" }, { k: "merge", label: "Merge" }],
    legend: [{ kind: "req", label: "a question or an answer" }, { kind: "msg", label: "a judge call" }, { kind: "bad", label: "red: a failed test" }, { kind: "res", label: "green: a passed test" }],
    goals: [
      { text: "What goes into a DeepEval test case", step: 2 },
      { text: "How a metric turns judge calls into a score", step: 5 },
      { text: "How a failing score blocks a merge", step: 7 },
      { text: "Where the bill comes from", step: 8 },
    ],
    steps: [
      {
        short: "A change", chapter: "problem", title: "A change, and a request to merge it",
        body: ["A developer changes how the bot fetches policy pages, so it finds them faster. She opens a <b>merge request</b>.", "Opening it starts the <b>pipeline</b> automatically. Among its checks is a <b>DeepEval run</b>: the same kind of check as the unit tests for ordinary code, but for the bot's answers."],
        table: { head: ["The request", "Detail"], rows: [["Change", "faster page search"], ["Pipeline", "started"], ["Checks include", "a DeepEval run"]] },
        callout: { kind: "idea", text: "The run starts on every change, not when someone remembers. That is what makes it a safety net." },
        metrics: { cases: "waiting", calls: "0", passed: "waiting", merge: "waiting" },
        focus: ["mr", "deep"],
        scene: { ents: { mr: tag(mr, "faster page search", "blue"), deep }, links: { start: L("mr", "deep", { style: "dashed" }) },
          flows: [{ route: ["start"], kind: "req", rate: 0.5, speed: 60 }] },
      },
      {
        short: "Test cases", chapter: "concept", title: "The test file: 120 test cases",
        body: ["The test file holds <b>120 test cases</b>. Each has the input, a customer question, and where useful the <b>expected output</b> written from the policy.", "The actual output and the retrieval context are filled in <b>during the run</b>: the bot answers each input now, and the policy text it fetched is recorded beside the answer."],
        table: { head: ["Part of a test case", "Filled in"], rows: [["Input", "written once"], ["Expected output", "written once"], ["Actual output", "this run"], ["Retrieval context", "this run"]] },
        callout: { kind: "tip", text: "Input and expected output are written once. Actual output and context are captured fresh on every run." },
        changes: ["+ 120 test cases loaded"],
        metrics: { cases: "120", calls: "0", passed: "waiting", merge: "waiting" },
        focus: ["tests", "deep"],
        scene: (p) => { p.ents.tests = tests; p.links.read = L("tests", "deep"); p.flows = [{ route: ["read"], kind: "req", rate: 0.8, speed: 70 }]; return p; },
      },
      {
        short: "Answers", chapter: "how", title: "The bot answers every input",
        body: ["DeepEval sends each of the 120 questions to the <b>changed bot</b> and records what comes back, along with the <b>policy text</b> the bot was handed for that question.", "Nothing is marked yet. This step only <b>collects</b> the answers to be marked."],
        table: { head: ["Collected", "Count"], rows: [["Questions sent", "120"], ["Answers recorded", "120"], ["Policy text recorded", "120"]] },
        changes: ["+ 120 answers, each with its policy text"],
        metrics: { cases: "120", calls: "0", passed: "waiting", merge: "waiting" },
        focus: ["deep", "bot", "tests"],
        scene: (p) => { p.ents.bot = tag(bot, "120 answers", "violet"); p.ents.tests.fill = cases("violet");
          p.links.ask = L("deep", "bot"); p.flows = [{ route: ["ask"], kind: "req", label: "question", bounce: true, backLabel: "answer", rate: 0.5, speed: 60 }]; return p; },
      },
      {
        short: "Metrics", chapter: "technique", title: "Three metrics, each with a threshold",
        body: ["The test file names three metrics. <b>Faithfulness</b>: is every claim in the policy text? <b>Answer relevancy</b>: does it address the question? And a <b>G-Eval</b> metric with the team's own criterion: no promise the policy does not allow.", "Each has a threshold of 0.7. A score at or above it passes; below it, the test fails."],
        table: { head: ["Metric", "It asks", "Pass at"], rows: [["Faithfulness", "is every claim in the policy text?", "0.7"], ["Answer relevancy", "does it address the question?", "0.7"], ["No extra promises (G-Eval)", "no promise the policy does not allow", "0.7"]] },
        callout: { kind: "tip", text: "Pick metrics by the worry. A bot that answers from documents needs faithfulness and relevancy at least." },
        changes: ["+ faithfulness 0.7", "+ answer relevancy 0.7", "+ G-Eval: no extra promises 0.7"],
        metrics: { cases: "120", calls: "0", passed: "waiting", merge: "waiting" },
        focus: ["deep", "calls"],
        scene: (p) => { p.ents.bot = bot; p.ents.deep = Object.assign({}, deep, { tags: [{ text: "faithfulness: pass at 0.7", tone: "blue" }, { text: "answer relevancy: pass at 0.7", tone: "blue" }, { text: "no extra promises: pass at 0.7", tone: "blue" }] });
          p.ents.calls = calls; p.flows = []; return p; },
      },
      {
        short: "Judge calls", chapter: "how", title: "The judge model answers small questions",
        body: ["Each metric marks an answer by asking a <b>judge model</b> a few small questions: list the claims, check each against the text, give a verdict, write a reason. That is about <b>three calls</b> per metric per test case.", "120 cases, 3 metrics, 3 calls: <b>1,080 judge calls</b>, each reading about 1,500 tokens. The run takes a few minutes, mostly waiting for the judge."],
        table: { head: ["Factor", "Number"], rows: [["Test cases", "120"], ["× metrics", "3"], ["× calls per metric", "about 3"], ["= judge calls", "1,080"]] },
        callout: { kind: "idea", text: "DeepEval organises the marking. The judge model does the reading, and the judge is what you pay for." },
        metrics: { cases: "120", calls: "1,080", passed: "marking", merge: "waiting" },
        focus: ["deep", "judge", "calls"],
        scene: (p) => { p.ents.judge = tag(judge, "about 1,500 tokens a call", "orange"); p.ents.calls = tag(Object.assign({}, calls, { v: 1080 }), "1,080", "orange");
          p.links.mark = L("deep", "judge"); p.flows = [{ route: ["mark"], kind: "msg", rate: 1.2, speed: 90 }]; return p; },
      },
      {
        short: "Scores", chapter: "solution", title: "Scores, with a reason for each",
        body: ["Every metric returns a <b>score</b> from 0 to 1 and a sentence explaining it. <b>117 of the 120</b> cases pass all three.", "Three fail. Two score low on <b>faithfulness</b>: the faster page search sometimes fetched last year's delivery page, so the bot quoted an old price. One fails the promise criterion: it offered a refund on a sale item."],
        table: { head: ["Result", "Cases"], rows: [["Passed all three", "117"], ["Faithfulness low: an old delivery price", "2"], ["Promise broken: a sale refund", "1"]] },
        callout: { kind: "warn", text: "The change looked like a speed-up. The run found it had changed what the bot says." },
        changes: ["- 2 fail faithfulness: an old delivery price", "- 1 fails no extra promises: a sale refund"],
        metrics: { cases: "120", calls: "1,080", passed: { v: "117 of 120", tone: "amber" }, merge: "waiting" },
        focus: ["tests", "deep", "judge"],
        scene: (p) => { p.ents.tests.fill = cases("green", true); p.ents.judge = tag(judge, "3 low scores", "red");
          p.ents.deep = Object.assign({}, deep, { tags: [{ text: "faithfulness: 2 below 0.7", tone: "red" }, { text: "answer relevancy: all pass", tone: "green" }, { text: "no extra promises: 1 below 0.7", tone: "red" }] });
          p.flows = [{ route: ["mark"], kind: "msg", bounce: true, backLabel: "score + reason", rate: 0.4, speed: 60 }]; return p; },
      },
      {
        short: "Blocked", chapter: "solution", title: "Three failed tests block the merge",
        body: ["Three failed tests fail the <b>pipeline</b>, exactly as a broken unit test would, and the <b>merge is blocked</b>.", "The <b>report</b> lists each failure with its score and reason. The developer sees “quoted £4.95, policy says £3.95” without reading 120 answers."],
        table: { head: ["Failure", "Reason in the report"], rows: [["Faithfulness, 2 cases", "quoted £4.95, policy says £3.95"], ["No extra promises, 1 case", "offered a refund on a sale item"]] },
        callout: { kind: "tip", text: "A failed test stops the merge by itself. Nobody has to notice the problem first." },
        changes: ["- 3 failed tests: merge blocked", "+ Report with a reason for each failure"],
        metrics: { cases: "120", calls: "1,080", passed: { v: "117 of 120", tone: "red" }, merge: { v: "blocked", tone: "red" } },
        focus: ["deep", "gate", "tests"],
        scene: (p) => { p.ents.judge = judge; p.ents.gate = tag(gate, "blocked: 3 failed", "red");
          p.links.verdict = L("deep", "gate"); p.flows = [{ route: ["verdict"], kind: "bad", rate: 0.4, speed: 60 }]; return p; },
      },
      {
        short: "Fix and bill", chapter: "tradeoff", title: "Fixed, merged, and the bill is small",
        body: ["She <b>fixes</b> the page search to fetch only the current pages. The run passes <b>120 of 120</b> and the change merges.", "The <b>bill</b> for one run: about 1.6 million tokens, roughly £5 at an illustrative £3 per million."],
        table: { head: ["The bill", "One run"], rows: [["Judge calls", "1,080"], ["Tokens", "about 1.6 million"], ["Price, illustrative", "£3 per million"], ["Cost", "about £5"]] },
        callout: { kind: "tip", text: "Cases × metrics × calls × tokens × price. Every factor is a dial you can turn down." },
        changes: ["+ Fix: only current pages fetched", "+ 120 of 120, merged"],
        metrics: { cases: "120", calls: "1,080", passed: { v: "120 of 120", tone: "green" }, merge: { v: "merged after the fix", tone: "green" } },
        focus: ["mr", "tests", "gate", "bill"],
        scene: (p) => { p.ents.mr = tag(mr, "fix: current pages only", "green"); p.ents.tests.fill = cases("green");
          p.ents.deep = Object.assign({}, deep, { tags: [{ text: "all three metrics pass", tone: "green" }] });
          p.ents.gate = tag(gate, "120 of 120: merged", "green"); p.ents.bill = tag(bill, "about £5", "amber");
          p.flows = [{ route: ["start"], kind: "req", rate: 0.4, speed: 60 }, { route: ["verdict"], kind: "res", rate: 0.5, speed: 60 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A <b>test case</b> holds the input and the expected output; the run adds the actual output and the context.", "A <b>metric</b> asks a <b>judge model</b> small questions and returns a score from 0 to 1 with a reason.", "Below the <b>threshold</b> the test fails, and a failed test blocks the merge like a broken unit test.", "DeepEval is free; the <b>judge calls</b> are the bill."],
        callout: { kind: "next", text: "The simulations below take one test case through faithfulness, write your own G-Eval criteria, and put a price on a run." },
        metrics: { cases: "120", calls: "1,080", passed: "120 of 120", merge: { v: "merged", tone: "green" } },
        frame: "all",
        scene: (p) => { p.flows = [{ route: ["verdict"], kind: "res", rate: 0.4, speed: 60 }]; return p; },
      },
    ],
    page: "aieval", pane: "evdeep",
  };
})();
