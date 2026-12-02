/* Walkthrough on the DeepEval tab: one automatic test run on a merge request, from the test file through
   the bot's answers, three metrics and the judge model's calls to scores, a blocked merge and the bill.
   The numbers are illustrative: 120 test cases, 3 metrics, about 3 judge calls a metric, 1,500 tokens a call. */
(window.WALKS = window.WALKS || {})["aieval-run"] = (function () {
  const dev = { type: "person", x: -28, y: 0, label: "A developer", tint: "sand" };
  const repo = { type: "block", x: -16, y: 0, label: "Merge request", glyph: "PR", tint: "slate", s: 0.85 };
  const file = { type: "queue", x: -4, y: -12, label: "Test file", tint: "blue" };
  const deep = { type: "block", x: -4, y: 2, label: "DeepEval", glyph: "eval", tint: "teal", s: 0.95 };
  const bot = { type: "model", x: 10, y: -12, label: "The help bot", glyph: "bot", tint: "violet", s: 0.85 };
  const judge = { type: "model", x: 10, y: 6, label: "Judge model", glyph: "judge", tint: "orange", s: 0.85 };
  const gate = { type: "block", x: 24, y: 0, label: "Merge gate", glyph: "gate", tint: "teal", s: 0.85 };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const tag = (e, text, tone) => Object.assign({}, e, { tags: [{ text, tone }] });
  const board = (lines, title) => ({ type: "panel", x: -30, y: -8, dx: 0, dy: -20, title: title || "the run", lines });
  const push = L("dev", "repo"), start = L("repo", "deep", { style: "dashed" }), read = L("file", "deep");
  const ask = L("deep", "bot"), mark = L("deep", "judge"), verdict = L("deep", "gate");
  const base = { dev, repo, file, deep, bot, judge, gate };
  const scene = (over, lines, title, links, flows) => ({ ents: Object.assign({}, base, over || {}, { sum: board(lines, title) }), links: links || { push }, flows: flows || [] });
  return {
    title: "One DeepEval run, from a test file to a blocked merge",
    summary: "Follow one automatic DeepEval run on a change to the shop's help bot: the test cases, the bot's answers, three metrics, the judge model's calls, scores against thresholds, a blocked merge and the bill.",
    plain: "a developer changes the bot and opens a request to merge it. This walk follows the automatic test run that follows: the test cases, the metrics, the judge model's questions, the scores against thresholds, the report and the bill.",
    reallife: "An exam board with a marking scheme. Scripts arrive, each examiner works through the scheme question by question, marks are written next to each answer with a comment, and any script under the pass mark is sent back.",
    startby: "Press Next to follow one test run step by step. Arrow keys work too.",
    terms: [
      ["DeepEval", "a free, open-source Python library for testing AI answers like unit tests"],
      ["test case", "one question with the bot's answer and, where useful, the expected answer and the source text"],
      ["metric", "one ready-made check that scores an answer from 0 to 1"],
      ["threshold", "the score a metric must reach for the test to pass"],
      ["judge model", "a second AI model asked to mark the first one's answer"],
      ["pipeline", "the automatic checks that run on every change before it is released"],
      ["merge", "joining a change into the main copy of the code"],
      ["merge request", "asking for a change to be joined into the main copy, which starts the checks"],
      ["unit test", "a small automatic check that one piece of code still does what it should"],
      ["token", "a piece of text about three quarters of a word, the unit a model reads and is paid by"],
      ["faithfulness", "how much of an answer the source text actually supports"],
      ["answer relevancy", "whether the answer addresses the question asked"],
      ["G-Eval", "a DeepEval metric that marks answers against criteria you write in plain words"],
      ["retrieval context", "the policy text the bot was handed to answer from"],
    ],
    metrics: [{ k: "cases", label: "Test cases" }, { k: "calls", label: "Judge calls" }, { k: "passed", label: "Passed" }, { k: "merge", label: "Merge" }],
    legend: [{ kind: "req", label: "a question or an answer" }, { kind: "msg", label: "a judge call" }, { kind: "bad", label: "a failed test" }],
    goals: [
      { text: "What goes into a DeepEval test case", step: 2 },
      { text: "How a metric turns judge calls into a score", step: 5 },
      { text: "How a failing score blocks a merge", step: 7 },
      { text: "Where the bill comes from", step: 7 },
    ],
    steps: [
      {
        short: "A change", chapter: "problem", title: "A change, and a request to merge it",
        body: ["A developer changes how the bot fetches policy pages, so it finds them faster. She opens a merge request.", "Opening it starts the pipeline automatically. Among its checks is a DeepEval run: the same kind of check as the unit tests for ordinary code, but for the bot's answers."],
        callout: { kind: "idea", text: "The run starts on every change, not when someone remembers. That is what makes it a safety net." },
        metrics: { cases: "waiting", calls: "0", passed: "waiting", merge: "waiting" },
        scene: scene({ repo: tag(repo, "change opened", "blue") }, ["change     faster page search", "pipeline   started", "includes   DeepEval run"], "the merge request", { push, start }, [{ route: ["push", "start"], kind: "req", rate: 0.5, speed: 60 }]),
      },
      {
        short: "Test cases", chapter: "technique", title: "The test file: 120 test cases",
        body: ["The test file holds 120 test cases. Each has the input, a customer question, and where useful the expected output written from the policy.", "The actual output and the retrieval context are filled in during the run: the bot answers each input now, and the policy text it fetched is recorded beside the answer."],
        callout: { kind: "tip", text: "Input and expected output are written once. Actual output and context are captured fresh on every run." },
        changes: ["+ 120 test cases loaded"],
        metrics: { cases: "120", calls: "0", passed: "waiting", merge: "waiting" },
        scene: scene({ file: tag(file, "120 cases", "blue") }, ["input              written", "expected output    written", "actual output      this run", "retrieval context  this run"], "one test case", { push, start, read }, [{ route: ["read"], kind: "req", rate: 0.8, speed: 70 }]),
      },
      {
        short: "Answers", chapter: "technique", title: "The bot answers every input",
        body: ["DeepEval sends each of the 120 questions to the changed bot and records what comes back, along with the policy text the bot was handed for that question.", "Nothing is marked yet. This step only collects the answers to be marked."],
        metrics: { cases: "120", calls: "0", passed: "waiting", merge: "waiting" },
        scene: scene({ bot: tag(bot, "120 answers", "violet") }, ["questions sent    120", "answers recorded  120", "context recorded  120"], "collecting answers", { push, start, read, ask }, [{ route: ["ask"], kind: "req", rate: 0.9, speed: 80 }]),
      },
      {
        short: "Metrics", chapter: "technique", title: "Three metrics, each with a threshold",
        body: ["The test file names three metrics. Faithfulness: is every claim in the policy text? Answer relevancy: does it address the question? And a G-Eval metric with the team's own criterion: no promise the policy does not allow.", "Each has a threshold of 0.7. A score at or above it passes; below it, the test fails."],
        callout: { kind: "tip", text: "Pick metrics by the worry. A bot that answers from documents needs faithfulness and relevancy at least." },
        changes: ["+ faithfulness 0.7", "+ answer relevancy 0.7", "+ G-Eval: no extra promises 0.7"],
        metrics: { cases: "120", calls: "0", passed: "waiting", merge: "waiting" },
        scene: scene({ deep: tag(deep, "3 metrics", "teal") }, ["faithfulness        0.7", "answer relevancy    0.7", "no extra promises   0.7"], "metrics and thresholds", { push, start, read }),
      },
      {
        short: "Judge calls", chapter: "technique", title: "The judge model answers small questions",
        body: ["Each metric marks an answer by asking a judge model a few small questions: list the claims, check each against the text, give a verdict, write a reason. That is about three calls per metric per test case.", "120 cases, 3 metrics, 3 calls: 1,080 judge calls, each reading about 1,500 tokens. The run takes a few minutes, mostly waiting for the judge."],
        callout: { kind: "idea", text: "DeepEval organises the marking. The judge model does the reading, and the judge is what you pay for." },
        metrics: { cases: "120", calls: "1,080", passed: "marking", merge: "waiting" },
        scene: scene({ judge: tag(judge, "1,080 calls", "orange") }, ["120 cases", "× 3 metrics", "× about 3 calls", "= 1,080 judge calls"], "the judge's work", { push, start, read, mark }, [{ route: ["mark"], kind: "msg", rate: 1.2, speed: 90 }]),
      },
      {
        short: "Scores", chapter: "solution", title: "Scores, with a reason for each",
        body: ["Every metric returns a score from 0 to 1 and a sentence explaining it. 117 of the 120 cases pass all three.", "Three fail. Two score low on faithfulness: the faster page search sometimes fetched last year's delivery page, so the bot quoted an old price. One fails the promise criterion: it offered a refund on a sale item."],
        callout: { kind: "warn", text: "The change looked like a speed-up. The run found it had changed what the bot says." },
        changes: ["- 2 fail faithfulness: an old delivery price", "- 1 fails no extra promises: a sale refund"],
        metrics: { cases: "120", calls: "1,080", passed: { v: "117 of 120", tone: "amber" }, merge: "waiting" },
        scene: scene({ judge: tag(judge, "3 low scores", "red") }, ["passed all three   117", "faithfulness low     2", "promise broken       1"], "the scores", { push, start, read, mark, verdict }, [{ route: ["verdict"], kind: "bad", rate: 0.4, speed: 60 }]),
      },
      {
        short: "Blocked", chapter: "solution", title: "The merge is blocked, fixed, and the bill is small",
        body: ["Three failed tests fail the pipeline, exactly as a broken unit test would, and the merge is blocked. The report lists each failure with its score and reason, so the developer sees “quoted £4.95, policy says £3.95” without reading 120 answers.", "She fixes the page search to fetch only the current pages; the run passes 120 of 120 and the change merges. The bill for one run: about 1.6 million tokens, roughly £5 at an illustrative £3 per million."],
        callout: { kind: "tip", text: "Cases × metrics × calls × tokens × price. Every factor is a dial you can turn down." },
        changes: ["+ Report with reasons", "+ Fix: only current pages fetched", "+ 120 of 120, merged"],
        metrics: { cases: "120", calls: "1,080", passed: { v: "120 of 120", tone: "green" }, merge: { v: "merged after the fix", tone: "green" } },
        scene: scene({ gate: tag(gate, "blocked, then merged", "green") }, ["first run    117 of 120: blocked", "after fix    120 of 120: merged", "tokens       about 1.6 million", "cost         about £5 a run"], "the outcome", { push, start, verdict }),
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A <b>test case</b> holds the input and the expected output; the run adds the actual output and the context.", "A <b>metric</b> asks a <b>judge model</b> small questions and returns a score from 0 to 1 with a reason.", "Below the <b>threshold</b> the test fails, and a failed test blocks the merge like a broken unit test.", "DeepEval is free; the <b>judge calls</b> are the bill."],
        callout: { kind: "next", text: "The simulations below take one test case through faithfulness, write your own G-Eval criteria, and put a price on a run." },
        metrics: { cases: "120", calls: "1,080", passed: "120 of 120", merge: { v: "merged", tone: "green" } },
      },
    ],
    page: "aieval", pane: "evdeep",
  };
})();
