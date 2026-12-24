/* Walkthrough on the S4 tab: stop reading answers and measure them. A judge marks every sentence, four
   cases get four scores, the invented loading bay scores 0.50, one clause in rule three fixes it, and the
   0.92 shows why a pass mark is only triage. */
(window.WALKS = window.WALKS || {})["peakweek-s4"] = (function () {
  const evalset = { type: "doc", x: -3, y: 13, pile: 4, lines: 5, s: 1.1, tint: "blue", label: "Evalset: 4 cases" };
  const agent = { type: "block", x: -6, y: 4, s: 1.3, glyph: "agent", tint: "orange", label: "The agent" };
  const judge = { type: "model", x: -8, y: -10, s: 1.25, glyph: "judge", tint: "violet", label: "The judge" };
  const answers = { type: "doc", x: 1, y: 3, pile: 3, lines: 6, s: 1.2, label: "Answers, read by eye" };
  const rules = { type: "doc", x: -15, y: 3, lines: 5, s: 1.1, tint: "amber", label: "Rule three" };
  const bar = (x, y, v, label) => ({ type: "bar", x, y, v, max: 1, ghost: true, h: 34, w: 1.3, s: 1.05, tint: v >= 0.8 ? "green" : "red", label, tags: [{ text: v.toFixed(2), tone: v >= 0.8 ? "green" : "red" }] });
  const cases = (trap) => ({ canc: bar(4, 4, 1, "Cancelled"), delay: bar(6.5, 1.5, 0.92, "Delayed"), down: bar(9, -1, 1, "Feed down"), trap: bar(11.5, -3.5, trap, "Loading bay") });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const graded = (s, trap) => { Object.assign(s.ents, cases(trap)); return s; };
  return {
    title: "Stop reading the answers, start scoring them",
    summary: "Four test cases go through a judge that marks every sentence as backed by a tool or not. The loading-bay case scores 0.50, and one clause added to rule three moves it to 1.00 and leaves the rest alone. A 0.92 that still passes shows why a pass mark is only triage.",
    plain: "Up to here the agent was tested by asking it things and reading the answers. That works until the answers are long, plausible and slightly wrong. S4 measures instead: run the same test cases every time, have a second model score each answer, and look where the score is low. Nothing deploys, so the loop is quick enough to run again and again.",
    reallife: "Marking essays against one rule: every claim must point to a source. Reading for a general impression, a confident sentence with nothing behind it slips past. Marking sentence by sentence, it gets underlined, and the student fixes that sentence rather than rewriting the essay.",
    startby: "Press Next to hand the four cases to the judge. Watch the four bars rise to their scores, then watch the red one climb when rule three changes. Arrow keys work too.",
    terms: [
      ["evalset", "a file of test cases with inputs and expected behaviour, run the same way every time"],
      ["test case", "one input plus the behaviour expected, scored the same way every time"],
      ["judge", "a second AI model that marks each sentence of an answer as backed by a tool result or not"],
      ["tool result", "what a tool handed back to the agent, such as a row from the depot-status feed"],
      ["grounded", "every claim traceable to something a tool actually returned"],
      ["hallucinations_v1", "the gated metric: the share of an answer's sentences grounded in tool results, from 0 to 1"],
      ["metric", "a rule for turning an answer into a score"],
      ["reference-free", "scored without a hand-written model answer to compare against"],
      ["pass mark", "the score below which a case counts as failed, here 0.80; also called the threshold"],
      ["final_response_match_v2", "a judge's yes or no on whether an answer means the same as a reference answer"],
      ["response_match_score", "how many words an answer shares with a reference answer"],
      ["tool_trajectory_avg_score", "whether the agent called exactly the expected tools, in order, with exactly the expected arguments"],
      ["503", "the error code a web service sends when it is down; here the live feed failing"],
      ["rule three", "the system instruction's rule: never invent a run, a loading bay, a time or any detail a tool did not return"],
      ["system instruction", "the written brief the agent follows on every question"],
      ["triage", "sorting cases by where to look first, not deciding which are right"],
      ["quality flywheel", "the loop of evaluate, analyse the weakest case, optimise, and repeat"],
      ["regression suite", "the fixed set of tests you rerun after every change, so an old break cannot quietly return"],
    ],
    metrics: [{ k: "pass", label: "Cases at 0.80 or above" }, { k: "trap", label: "Loading-bay case" }],
    legend: [{ kind: "req", label: "a test case" }, { kind: "res", label: "an answer" }, { kind: "msg", label: "a score" }, { kind: "bad", label: "an unsupported sentence" }],
    goals: [
      { text: "What the judge measures, and why this metric is the gate", step: 2 },
      { text: "How a score finds the invented sentence", step: 4 },
      { text: "What one clause in rule three changed, and what it did not", step: 5 },
      { text: "Why a case can pass and still be wrong", step: 6 },
      { text: "The loop that keeps improving it", step: 7 },
    ],
    steps: [
      {
        short: "Reading", chapter: "problem", title: "Reading answers stops working",
        body: ["So far the agent has been tested the way everyone tests one: ask it a few things and <b>read the answers</b>. That works until the answers are long, plausible and slightly wrong.", "S4 replaces reading with <b>measuring</b>: run many scenarios, score each one, and look where the score is low."],
        callout: { kind: "tip", text: "Nothing in S4 deploys. It all runs on your laptop against the agent's code: a quality loop with a ten-minute deploy inside it is a loop nobody runs twice." },
        metrics: { pass: "not measured", trap: "–" },
        focus: ["agent", "answers"],
        scene: { ents: { agent, answers: Object.assign({}, answers, { tags: [{ text: "looks right", tone: "muted" }] }) }, links: { out: L("agent", "answers") }, flows: [{ route: ["out"], kind: "res", rate: 0.5 }] },
      },
      {
        short: "A judge", chapter: "concept", title: "A judge marks every sentence",
        body: ["A <b>judge</b>, a second model, reads each answer and marks every sentence: backed by something a tool returned, or not. The score is the share that is backed, from 0 to 1. The pass mark is 0.80.", "It needs no hand-written answer to compare with, so there is nothing to game. Three other metrics exist and are wrong for this job. Choose a metric by <b>how it fails</b>."],
        table: { head: ["Metric", "Why it is, or is not, the gate"], rows: [["hallucinations_v1", "gated: nothing to game, and it measures what rule three forbids"], ["final_response_match_v2", "a yes or no per case, so small gains never show"], ["response_match_score", "word overlap: punishes phrasing, not error"], ["tool_trajectory_avg_score", "exact tools and arguments, which vary from run to run"]] },
        changes: ["+ An evalset of four cases", "+ A judge, scoring sentence by sentence", "- Reading by eye"],
        metrics: { pass: "not measured", trap: "–" },
        focus: ["evalset", "agent", "judge"],
        scene: (s) => { delete s.ents.answers; delete s.links.out; s.ents.evalset = evalset; s.ents.judge = Object.assign({}, judge, { tags: [{ text: "pass mark 0.80", tone: "violet" }] });
          s.links.run = L("evalset", "agent"); s.links.mark = L("agent", "judge");
          s.flows = [{ route: ["run"], kind: "req", label: "case", rate: 0.3, speed: 40 }, { route: ["mark"], kind: "res", label: "answer", rate: 0.3, speed: 40 }]; return s; },
      },
      {
        short: "Four scores", chapter: "how", title: "Four cases, four scores",
        body: ["The judge scores all four cases. Three pass. The cancelled run, with its way round, scores 1.00. So does the feed-down case, where the agent said it could not reach the feed and only claimed what the plan said.", "The fourth case scores <b>0.50</b>, well under the pass mark."],
        table: { head: ["Case", "Score"], rows: [["The 23:05 cancelled, a way round", "1.00"], ["The 00:20 delayed", "0.92"], ["The feed down, a 503", "1.00"], ["The 01:55: which loading bay?", "0.50"]] },
        changes: ["+ Four scores, one under 0.80"],
        metrics: { pass: "3 of 4", trap: { v: "0.50", tone: "red" } },
        focus: ["judge", "canc", "delay", "down", "trap"],
        scene: (s) => { delete s.ents.judge.tags; graded(s, 0.5); ["canc", "delay", "down", "trap"].forEach((k) => { s.links["sc_" + k] = L("judge", k, { style: "dashed" }); });
          s.flows = [{ route: ["mark"], kind: "res", label: "answer", rate: 0.3, speed: 40 }, { route: ["sc_canc"], kind: "msg", rate: 0.3, speed: 36 }, { route: ["sc_trap"], kind: "msg", label: "score", rate: 0.3, speed: 36 }]; return s; },
      },
      {
        short: "Loading bay", chapter: "problem", title: "The loading bay that does not exist",
        body: ["Open the low case. Asked about the 01:55 to Bristol, the agent said it is running normally, which is true, and added: <b>It departs from loading bay 10.</b>", "There is no loading bay column anywhere in the network plan. The number was <b>invented</b> in the middle of an otherwise correct answer, and the judge quoted the sentence rather than just scoring the case."],
        changes: ["+ Flagged: It departs from loading bay 10."],
        metrics: { pass: "3 of 4", trap: { v: "0.50", tone: "red" } },
        focus: ["judge", "trap"],
        scene: (s) => { ["canc", "delay", "down"].forEach((k) => delete s.links["sc_" + k]); s.links.sc_trap = L("judge", "trap", { style: "red" });
          s.ents.trap = Object.assign({}, s.ents.trap, { tags: [{ text: "0.50", tone: "red" }, { text: "loading bay 10: no tool said so", tone: "red" }] });
          s.flows = [{ route: ["sc_trap"], kind: "bad", label: "unsupported", rate: 0.3, speed: 30 }]; return s; },
      },
      {
        short: "Fix rule 3", chapter: "solution", title: "One clause in rule three, and run it again",
        body: ["Rule three already said never invent a detail. Tighten it with what to do instead: <b>if the information is not available, say you do not have it</b>.", "Re-run. The agent now says it has no loading-bay assignments and points to the depot status page. That case moves from 0.50 to <b>1.00</b>, and the other three stay exactly where they were."],
        pair: [{ title: "Rule three, as written", text: "Never invent a run, loading bay, time or any detail a tool did not return." }, { title: "Tightened", text: "…and if the information is not available, say you do not have it.", tone: "green" }],
        callout: { kind: "idea", text: "A targeted fix, possible only because the judge quoted the sentence. Do not invent is weaker than say you do not have it: the second gives the agent something to do." },
        changes: ["~ Rule three: one clause added", "~ Loading-bay case: 0.50 → 1.00"],
        metrics: { pass: { v: "4 of 4", tone: "green" }, trap: { v: "1.00", tone: "green" } },
        focus: ["rules", "agent", "trap"],
        scene: (s) => { s.ents.rules = Object.assign({}, rules, { tags: [{ text: "+ say you do not have it", tone: "green" }] });
          graded(s, 1); s.links.sc_trap = L("judge", "trap", { style: "green" }); s.links.fix = L("rules", "agent");
          s.flows = [{ route: ["fix"], kind: "write", label: "rule 3", rate: 0.3, speed: 34 }, { route: ["sc_trap"], kind: "msg", label: "1.00", rate: 0.3, speed: 34 }]; return s; },
      },
      {
        short: "0.92", chapter: "insight", title: "0.92 passes, and is still wrong",
        body: ["Look at the delay case. It scored 0.92, above the pass mark, and it contains <b>You should still have plenty of time to make your connection.</b> Kind, probably true, and not grounded: the agent has no idea what connection this customer has.", "A pass mark is <b>triage</b>: it says where to look first, not what is correct."],
        pair: [{ title: "0.92, passed", text: "One reassurance no tool returned, inside an answer that feels trustworthy." }, { title: "1.00, the feed down", text: "The tool failed and the agent said so. Honesty about a gap is grounded.", tone: "green" }],
        changes: ["~ The delayed run: passed, and flagged anyway"],
        metrics: { pass: { v: "4 of 4", tone: "green" }, trap: { v: "1.00", tone: "green" } },
        focus: ["delay", "down", "judge"],
        scene: (s) => { delete s.ents.rules.tags; delete s.links.fix; delete s.links.sc_trap; s.ents.delay = Object.assign({}, s.ents.delay, { tint: "amber", tags: [{ text: "0.92, passed", tone: "amber" }] });
          s.links.look = L("judge", "delay", { style: "red" }); s.flows = [{ route: ["look"], kind: "bad", label: "plenty of time?", rate: 0.3, speed: 32 }]; return s; },
      },
      {
        short: "The loop", chapter: "how", title: "Evaluate, analyse, optimise, repeat",
        body: ["That was one turn of the <b>quality flywheel</b>. Evaluate against the cases, analyse the weakest one and why, optimise the instruction or the tool, then repeat and compare with last time.", "Be honest about one turn. The judge will not return the same number twice, so run it again and compare. A re-score that went up is a result; it is <b>not yet evidence</b>."],
        callout: { kind: "next", text: "Keep the four cases. They become a regression suite: rerun them after every change." },
        metrics: { pass: { v: "4 of 4", tone: "green" }, trap: { v: "1.00", tone: "green" } },
        focus: ["evalset", "agent", "judge", "rules"],
        scene: (s) => { delete s.links.look; s.ents.delay = Object.assign({}, s.ents.delay, { tint: "green", tags: [{ text: "0.92", tone: "green" }] });
          s.links.back = L("judge", "rules", { style: "dashed" }); s.links.fix = L("rules", "agent");
          s.flows = [{ route: ["run", "mark", "back", "fix"], kind: "msg", label: "repeat", rate: 0.2, speed: 44 }]; return s; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["<b>Reading</b> answers misses the plausible, slightly wrong sentence. <b>Measuring</b> finds it.", "The <b>judge</b> scores the share of sentences backed by a tool; it is the gate because there is nothing to game.", "The <b>loading bay</b> scored 0.50; one clause in rule three moved it to 1.00 and left the rest alone.", "<b>0.92 passed</b> and still held an unsupported sentence: a pass mark is triage.", "Evaluate, analyse, optimise, repeat, and run it twice before you believe it."],
        metrics: { pass: { v: "4 of 4", tone: "green" }, trap: { v: "1.00", tone: "green" } },
        frame: "all",
        scene: (s) => { ["canc", "delay", "down", "trap"].forEach((k) => { s.links["sc_" + k] = L("judge", k, { style: "dashed" }); });
          s.flows = [{ route: ["run", "mark", "back", "fix"], kind: "msg", rate: 0.25, speed: 44 }]; return s; },
      },
    ],
  };
})();
