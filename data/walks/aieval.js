/* Walkthrough on the Start here tab: a friendlier set of instructions makes the shop's help bot say 60 days
   where the returns policy says 30, and a test set, rule checks, a judge model and a person stop the release.
   The kinds of wrong, the checkers and the rubric come back on the later tabs. */
(window.WALKS = window.WALKS || {}).aieval = (function () {
  const team = { type: "person", x: -27, y: 0, label: "The team", tint: "sand" };
  const bot = { type: "model", x: -13, y: 0, label: "The help bot", glyph: "bot", tint: "violet", s: 0.9 };
  const policy = { type: "db", x: -13, y: -14, label: "Policy pages", tint: "green" };
  const tests = { type: "queue", x: -13, y: 14, label: "Test set", tint: "slate" };
  const rules = { type: "block", x: 2, y: -11, label: "Rule checks", glyph: "rules", tint: "blue", s: 0.85 };
  const judge = { type: "model", x: 2, y: 1, label: "Judge model", glyph: "judge", tint: "orange", s: 0.85 };
  const person = { type: "person", x: 2, y: 13, label: "A person", tint: "sand" };
  const gate = { type: "block", x: 16, y: 0, label: "Release gate", glyph: "gate", tint: "teal", s: 0.85 };
  const cust = { type: "crowd", x: 29, y: 0, label: "Customers", tint: "sand", n: 4 };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const tag = (e, text, tone) => Object.assign({}, e, { tags: [{ text, tone }] });
  const board = (lines, title) => ({ type: "panel", x: -30, y: -8, dx: -30, dy: -20, title: title || "the test run", lines });
  const ask = L("team", "bot", { style: "dashed" });
  const src = L("policy", "bot");
  const t2b = L("tests", "bot");
  const b2r = L("bot", "rules"), b2j = L("bot", "judge"), p2j = L("policy", "judge");
  const j2p = L("judge", "person"), r2p = L("rules", "person");
  const r2g = L("rules", "gate"), j2g = L("judge", "gate"), p2g = L("person", "gate");
  const g2c = L("gate", "cust");
  const base = { team, bot, policy, tests, rules, judge, person, gate, cust };
  const scene = (over, lines, title, links, flows) => ({ ents: Object.assign({}, base, over || {}, { sum: board(lines, title) }), links: links || { ask, src }, flows: flows || [] });
  return {
    title: "One wrong answer, caught before a customer saw it",
    summary: "A friendlier set of instructions makes the shop's help bot say 60 days where the policy says 30. Follow the change through a test set, rule checks, a judge model and a person, and see the release stopped before any customer reads it.",
    plain: "the team makes the bot sound friendlier, and in doing so it starts telling people they have 60 days to return things. The policy says 30. This walk follows the change through a test set, cheap rules, a judge model and a person, and shows how the release is stopped before any customer reads the wrong answer.",
    reallife: "A shop changes the wording on its returns poster. Before it goes up, someone holds the new poster next to the official policy and reads it line by line. The new wording is friendlier, and one number is wrong.",
    startby: "Press Next to follow the change from the new instructions to the blocked release. Arrow keys work too.",
    terms: [
      ["chatbot", "a program you type a question to and that types an answer back"],
      ["instructions", "the standing text sent to the model before every customer question, telling it how to behave"],
      ["test set", "a list of questions with the right answer for each, written down before testing"],
      ["rule check", "a small program that checks an answer for something exact, such as a number or a pattern"],
      ["judge model", "a second AI model asked to mark the first one's answer against a guide"],
      ["policy page", "the shop's own written rules, the source every answer should agree with"],
      ["release", "putting a new version in front of customers"],
      ["pass rate", "the share of test questions answered correctly"],
      ["false alarm", "a check flagging an answer that was actually fine"],
      ["faithfulness", "how much of an answer the source text actually supports"],
      ["regression", "something that used to work breaking again after a change"],
    ],
    metrics: [{ k: "tested", label: "Questions tested" }, { k: "flagged", label: "Flagged" }, { k: "wrong", label: "Confirmed wrong" }, { k: "release", label: "Release" }],
    legend: [{ kind: "req", label: "a question or an answer passing through" }, { kind: "bad", label: "a wrong answer" }, { kind: "write", label: "something written down" }],
    goals: [
      { text: "Why reading the answers does not catch the wrong ones", step: 2 },
      { text: "What a test set is, and where its answers come from", step: 3 },
      { text: "Why rules run first and a judge second", step: 5 },
      { text: "Why every wrong answer becomes a permanent test", step: 8 },
    ],
    steps: [
      {
        short: "New wording", chapter: "problem", title: "A friendlier bot, and a wrong number",
        body: ["Customers said the shop's help bot sounded stiff, so the team rewrites its instructions to be warmer. In the rewrite, the line that pasted the returns policy word for word is replaced with a friendly summary.", "Asked about returning an unopened lamp, the new bot says: “Of course! You have 60 days to send it back for a full refund.” The policy says 30."],
        callout: { kind: "warn", text: "Nothing in the answer looks wrong. It is polite, specific and confident, which is exactly how a wrong AI answer looks." },
        changes: ["~ Instructions rewritten to sound warmer", "- The bot now says 60 days"],
        metrics: { tested: "0", flagged: "0", wrong: { v: "not known yet", tone: "amber" }, release: "waiting" },
        scene: scene({ bot: tag(bot, "says 60 days", "red") }, ["the new answer:", "“You have 60 days to", " send it back for a", " full refund.”", "the policy: 30 days"], "what the bot now says", { ask, src }, [{ route: ["ask"], kind: "write", rate: 0.4, speed: 60 }]),
      },
      {
        short: "It reads fine", chapter: "insight", title: "Why nobody spots it by reading",
        body: ["One of the team reads ten answers from the new bot. All ten read well, and she signs them off. The 60-day answer is one of them.", "Reading checks whether an answer sounds right. It does not check whether it is right, and a language model sounds right almost all the time."],
        callout: { kind: "idea", text: "A wrong answer is only found by holding it against something: the policy, a written answer, a rule." },
        metrics: { tested: "10, by eye", flagged: "0", wrong: { v: "1 missed", tone: "red" }, release: "waiting" },
        scene: scene({ person: tag(person, "skimmed 10: all fine", "amber"), bot: tag(bot, "says 60 days", "red") }, ["answers read      10", "looked wrong       0", "actually wrong     1"], "reading by eye", { ask, src, j2p: L("bot", "person", { style: "dashed" }) }),
      },
      {
        short: "Test set", chapter: "technique", title: "A test set: forty questions with known answers",
        body: ["The team keeps a test set: forty real questions customers have asked, each with the right answer written down from the policy pages before any testing.", "On every change, every question goes to the bot, and every answer is checked. Nobody has to remember to look."],
        callout: { kind: "tip", text: "The answers are written before the test, from the source. Otherwise you are judging each answer by how it reads." },
        changes: ["+ 40 questions, each with a written answer", "+ Run on every change"],
        metrics: { tested: "40", flagged: "0", wrong: "not checked yet", release: "waiting" },
        scene: scene({ tests: tag(tests, "40 questions", "blue") }, ["returns       14", "refunds        9", "delivery      11", "faulty goods   6"], "the test set", { ask, src, t2b, pt: L("policy", "tests", { style: "dashed" }) }, [{ route: ["t2b"], kind: "req", rate: 0.8, speed: 70 }]),
      },
      {
        short: "Rules first", chapter: "technique", title: "Rules run first: free, instant and exact",
        body: ["A rule check reads every answer for exact things: every number of days must be one the policy uses for that topic, every link must be present, and no answer may contain an address or an order number.", "One answer fails: 60 days appears in no returns policy. It costs nothing and takes a second."],
        callout: { kind: "tip", text: "Rules catch wrong numbers, leaks and broken format. They cannot read meaning, so they come first, not alone." },
        changes: ["+ 1 flagged by a rule: 60 days"],
        metrics: { tested: "40", flagged: { v: "1", tone: "amber" }, wrong: "not checked yet", release: "waiting" },
        scene: scene({ tests: tag(tests, "40 questions", "blue"), rules: tag(rules, "1 flagged: 60 days", "red") }, ["answers checked   40", "numbers wrong      1", "links missing      0", "personal data      0"], "the rule checks", { ask, src, t2b, b2r }, [{ route: ["t2b", "b2r"], kind: "req", rate: 0.8, speed: 70 }]),
      },
      {
        short: "The judge", chapter: "technique", title: "The judge model reads each answer against the source",
        body: ["Next a judge model reads every answer beside the policy text it came from, following a written marking guide: every claim must be in the policy, every part of the question must be answered.", "It flags three. The 60-day answer, which contradicts the policy. A delivery answer that gives the price and leaves out the time the customer asked about. And a refund answer that says “usually within 5 working days”, which it marks down for the word “usually”."],
        callout: { kind: "idea", text: "The judge catches meaning that rules cannot: the half answer had no wrong number in it." },
        changes: ["+ 3 flagged by the judge", "~ 1 of them is the same 60-day answer"],
        metrics: { tested: "40", flagged: { v: "3", tone: "amber" }, wrong: "to confirm", release: "waiting" },
        scene: scene({ rules: tag(rules, "1 flagged", "red"), judge: tag(judge, "3 flagged", "amber") }, ["60 days      contradicts policy", "delivery     half an answer", "“usually”    marked down"], "the judge's flags", { ask, src, t2b, b2j, p2j }, [{ route: ["t2b", "b2j"], kind: "req", rate: 0.8, speed: 70 }, { route: ["p2j"], kind: "write", rate: 0.4, speed: 60 }]),
      },
      {
        short: "A person", chapter: "technique", title: "A person checks only what was flagged",
        body: ["Someone who knows the policy reads the three flagged answers, not all forty. Two are really wrong: the 60 days and the half delivery answer.", "The third is fine: refunds really do arrive within 5 working days, and “usually” is not a broken promise. That is a false alarm, and the team tightens the guide so the judge stops marking it down."],
        callout: { kind: "tip", text: "People read what machines doubt. Three answers, five minutes, instead of forty." },
        changes: ["+ 2 confirmed wrong", "~ 1 false alarm: the guide is tightened"],
        metrics: { tested: "40", flagged: "3", wrong: { v: "2", tone: "red" }, release: "waiting" },
        scene: scene({ rules: tag(rules, "1 flagged", "red"), judge: tag(judge, "3 flagged", "amber"), person: tag(person, "2 wrong, 1 fine", "red") }, ["60 days        wrong", "delivery half  wrong", "“usually”      fine: false alarm"], "after a person reads them", { ask, src, b2j, j2p, r2p }, [{ route: ["j2p"], kind: "bad", rate: 0.5, speed: 60 }]),
      },
      {
        short: "Blocked", chapter: "solution", title: "The release is stopped",
        body: ["The team's rule: every answer that states a policy fact must be right before anything is released. Thirty-eight of forty is a 95% pass rate, and 95% is not enough when the wrong answers promise money back.", "The release gate stays shut. No customer ever reads the 60-day answer."],
        callout: { kind: "warn", text: "Set the pass mark by what a wrong answer costs. A wrong refund promise is paid for in refunds." },
        metrics: { tested: "40", flagged: "3", wrong: "2", release: { v: "blocked at 38 of 40", tone: "red" } },
        scene: scene({ gate: tag(gate, "38 of 40: blocked", "red"), person: tag(person, "2 wrong", "red") }, ["pass rate     95%", "needed        100% on policy facts", "release       blocked"], "the release gate", { ask, src, r2g, j2g, p2g }),
      },
      {
        short: "Fixed", chapter: "solution", title: "Fix it, run again, and keep the test",
        body: ["The fix keeps the warmer tone but pastes the returns policy back into the instructions word for word, and tells the bot to answer every part of a question. The test set runs again: 40 of 40.", "The two questions that went wrong stay in the test set for good, with their right answers. If any later change reintroduces the mistake, the run fails the same way."],
        callout: { kind: "tip", text: "Every wrong answer you find becomes a test case. That is how a mistake stays fixed." },
        changes: ["+ Policy text back in the instructions", "+ 40 of 40 pass", "+ The two mistakes kept as permanent tests"],
        metrics: { tested: "40", flagged: "0", wrong: { v: "0", tone: "green" }, release: { v: "released", tone: "green" } },
        scene: scene({ bot: tag(bot, "says 30 days", "green"), gate: tag(gate, "40 of 40: open", "green") }, ["pass rate       100%", "released        yes", "test set grows  2 kept for good"], "after the fix", { ask, src, t2b, j2g, g2c }, [{ route: ["g2c"], kind: "req", rate: 0.6, speed: 70 }]),
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["<b>Wrong answers look right</b>: reading them does not separate them from right ones.", "A <b>test set</b> of real questions with written answers runs on every change.", "<b>Rules</b> first, free and exact; then a <b>judge model</b> for meaning; then a <b>person</b> for what they flag.", "Set the <b>pass mark</b> by what a wrong answer costs, and stop the release below it.", "Every mistake found becomes a <b>permanent test</b>."],
        callout: { kind: "next", text: "The next tab names the seven kinds of wrong, because each one is caught by a different check." },
        metrics: { tested: "40", flagged: "0", wrong: "0", release: { v: "released", tone: "green" } },
      },
    ],
    page: "aieval", pane: "evstart",
  };
})();
