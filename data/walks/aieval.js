/* Walkthrough on the Start here tab: a friendlier set of instructions makes the shop's help bot say 60 days
   where the returns policy says 30, and a test set, rule checks, a judge model and a person stop the release.
   The test set is a tray of 40 slots that change colour as each check runs; the kinds of wrong, the checkers
   and the rubric come back on the later tabs. */
(window.WALKS = window.WALKS || {}).aieval = (function () {
  const team = { type: "person", x: -17, y: 14.1, label: "The team", tint: "sand", s: 1.4 };
  const bot = { type: "model", x: -9.9, y: 7.1, label: "The help bot", glyph: "bot", tint: "violet", s: 1.3 };
  const policy = { type: "db", x: -24.7, y: -0.7, label: "Policy pages", tint: "green", s: 1 };
  const rules = { type: "block", x: -10.6, y: -12, label: "Rule checks", glyph: "rules", tint: "blue", s: 0.95 };
  const judge = { type: "model", x: 0.7, y: -0.7, label: "Judge model", glyph: "judge", tint: "orange", s: 0.95 };
  const person = { type: "person", x: 0.7, y: -12, label: "A person", tint: "blue", s: 1.4 };
  const gate = { type: "block", x: 5.7, y: -17, label: "Release gate", glyph: "gate", tint: "teal", s: 0.95 };
  const cust = { type: "crowd", x: 10.6, y: -21.9, label: "Customers", tint: "sand", n: 4, s: 0.8 };
  /* the test set: 40 questions, returns first (14), then refunds (9), delivery (11) and faulty goods (6) */
  const SIXTY = 3, USUALLY = 17, HALF = 27;
  const tray = (marks, rest) => Array.from({ length: 40 }, (_, i) => { const m = marks[i]; if (!m) return rest; const c = typeof m === "string" ? { t: m } : Object.assign({}, m); if (i === SIXTY) c.g = "60"; return c; });
  const tests = { type: "cells", x: 9.2, y: 16.3, n: 40, cols: 10, s: 1.2, label: "Test set: 40 questions", fill: tray({}, "slate") };
  /* ten answers read by eye: all look fine, and one of them is the 60-day answer */
  const read = { type: "cells", x: -3.5, y: 20.5, n: 10, cols: 5, s: 1.2, label: "10 answers read by eye", fill: Array.from({ length: 10 }, (_, i) => (i === 6 ? { t: "green", g: "60" } : "green")) };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const tag = (e, text, tone) => Object.assign({}, e, { tags: [{ text, tone }] });
  return {
    title: "One wrong answer, caught before a customer saw it",
    summary: "A friendlier set of instructions makes the shop's help bot say 60 days where the policy says 30. Follow the change through a test set, rule checks, a judge model and a person, and see the release stopped before any customer reads it.",
    plain: "the team makes the bot sound friendlier, and in doing so it starts telling people they have 60 days to return things. The policy says 30. This walk follows the change through a test set, cheap rules, a judge model and a person, and shows how the release is stopped before any customer reads the wrong answer.",
    reallife: "A shop changes the wording on its returns poster. Before it goes up, someone holds the new poster next to the official policy and reads it line by line. The new wording is friendlier, and one number is wrong. Better found at the printer than at the till.",
    startby: "Press Next to follow the change from the new instructions to the blocked release. Watch the tray of 40 test questions change colour as each check runs. Arrow keys work too.",
    terms: [
      ["chatbot", "a program you type a question to and that types an answer back"],
      ["instructions", "the standing text sent to the model before every customer question, telling it how to behave"],
      ["test set", "a list of questions with the right answer for each, written down before testing"],
      ["test case", "one input plus the expected answer, scored the same way every time"],
      ["rule check", "a small program that checks an answer for something exact, such as a number or a pattern"],
      ["language model", "the kind of AI that writes the bot's answers"],
      ["judge model", "a second AI model asked to mark the first one's answer against a guide"],
      ["marking guide", "the written rules a judge marks each answer against"],
      ["policy page", "the shop's own written rules, the source every answer should agree with"],
      ["flag", "to mark an answer for a closer look"],
      ["false alarm", "a check flagging an answer that was actually fine"],
      ["release", "putting a new version in front of customers"],
      ["release gate", "the last check before a new version reaches customers; it stays shut until the tests pass"],
      ["pass rate", "the share of test questions answered correctly"],
      ["pass mark", "the pass rate a release must reach before it goes out"],
    ],
    metrics: [{ k: "tested", label: "Questions tested" }, { k: "flagged", label: "Flagged" }, { k: "wrong", label: "Confirmed wrong" }, { k: "release", label: "Release" }],
    legend: [{ kind: "req", label: "a question or an answer passing through" }, { kind: "bad", label: "red: a wrong answer" }, { kind: "write", label: "amber: flagged for a closer look" }, { kind: "res", label: "green: right" }],
    goals: [
      { text: "Why reading the answers does not catch the wrong ones", step: 2 },
      { text: "What a test set is, and where its answers come from", step: 3 },
      { text: "Why rules run first and a judge second", step: 5 },
      { text: "Why every wrong answer becomes a permanent test", step: 8 },
    ],
    steps: [
      {
        short: "New wording", chapter: "problem", title: "A friendlier bot, and a wrong number",
        body: ["Customers said the shop's help bot sounded stiff, so the team rewrites its <b>instructions</b> to be warmer. In the rewrite, the line that pasted the returns policy word for word is replaced with a friendly summary.", "Asked about returning an unopened lamp, the new bot says: “Of course! You have <b>60 days</b> to send it back for a full refund.” The policy says <b>30</b>."],
        pair: [{ title: "The new answer", text: "“Of course! You have 60 days to send it back for a full refund.”", tone: "red" }, { title: "The policy", text: "30 days." }],
        callout: { kind: "warn", text: "Nothing in the answer looks wrong. It is polite, specific and confident, which is exactly how a wrong AI answer looks." },
        changes: ["~ Instructions rewritten to sound warmer", "- The bot now says 60 days"],
        metrics: { tested: "0", flagged: "0", wrong: { v: "not known yet", tone: "amber" }, release: "waiting" },
        focus: ["team", "bot", "policy"],
        scene: { ents: { team, bot: tag(bot, "says 60 days", "red"), policy: tag(policy, "says 30 days", "green") },
          links: { ask: L("team", "bot", { style: "dashed" }), src: L("policy", "bot") },
          flows: [{ route: ["ask"], kind: "write", label: "warmer wording", rate: 0.35, speed: 50 }] },
      },
      {
        short: "It reads fine", chapter: "insight", title: "Why nobody spots it by reading",
        body: ["One of the team <b>reads ten answers</b> from the new bot. All ten read well, and she signs them off. The 60-day answer is one of them.", "Reading checks whether an answer <b>sounds right</b>. It does not check whether it is right, and a language model sounds right almost all the time."],
        callout: { kind: "idea", text: "A wrong answer is only found by holding it against something: the policy, a written answer, a rule." },
        metrics: { tested: "10, by eye", flagged: "0", wrong: { v: "1 missed", tone: "red" }, release: "waiting" },
        focus: ["team", "bot", "read"],
        scene: (p) => { p.ents.read = read; p.ents.team = tag(team, "all 10 look fine", "amber");
          delete p.links.ask; p.links.eye = L("bot", "team", { style: "dashed" }); p.flows = [{ route: ["eye"], kind: "req", rate: 0.7, speed: 60 }]; return p; },
      },
      {
        short: "Test set", chapter: "technique", title: "A test set: forty questions with known answers",
        body: ["The team keeps a <b>test set</b>: forty real questions customers have asked, each with the right answer written down from the policy pages before any testing.", "On <b>every change</b>, every question goes to the bot, and every answer is checked. Nobody has to remember to look."],
        table: { head: ["Topic", "Questions"], rows: [["Returns", "14"], ["Refunds", "9"], ["Delivery", "11"], ["Faulty goods", "6"]] },
        callout: { kind: "tip", text: "The answers are written before the test, from the source. Otherwise you are judging each answer by how it reads." },
        changes: ["+ 40 questions, each with a written answer", "+ Run on every change"],
        metrics: { tested: "40", flagged: "0", wrong: "not checked yet", release: "waiting" },
        focus: ["tests", "bot", "policy"],
        scene: (p) => { delete p.ents.read; delete p.ents.team; delete p.links.eye; p.ents.policy = policy;
          p.ents.tests = tests; p.links.t2b = L("tests", "bot"); p.links.pt = L("policy", "tests", { style: "dashed", via: [[-10.6, 19.1]] });
          p.flows = [{ route: ["t2b"], kind: "req", rate: 0.8, speed: 70 }, { route: ["pt"], kind: "write", label: "right answers", rate: 0.3, speed: 45 }]; return p; },
      },
      {
        short: "Rules first", chapter: "technique", title: "Rules run first: free, instant and exact",
        body: ["A <b>rule check</b> reads every answer for exact things. Every number of days must be one the policy uses for that topic. Every link must be present, and no answer may contain an address or an order number.", "One answer fails: <b>60 days</b> appears in no returns policy. It costs nothing and takes a second."],
        table: { head: ["Rule", "Answers failing"], rows: [["Answers checked", "40"], ["Numbers wrong", "1"], ["Links missing", "0"], ["Personal data", "0"]] },
        callout: { kind: "tip", text: "Rules catch wrong numbers, leaks and broken format. They cannot read meaning, so they come first, not alone." },
        changes: ["+ 1 flagged by a rule: 60 days"],
        metrics: { tested: "40", flagged: { v: "1", tone: "amber" }, wrong: "not checked yet", release: "waiting" },
        focus: ["tests", "bot", "rules"],
        scene: (p) => { delete p.links.pt; p.ents.rules = tag(rules, "1 flagged: 60 days", "red"); p.ents.tests.fill = tray({ [SIXTY]: "amber" }, "slate");
          p.links.b2r = L("bot", "rules"); p.flows = [{ route: ["t2b", "b2r"], kind: "req", rate: 0.8, speed: 70 }, { route: ["b2r"], kind: "bad", label: "60 days", fail: 0.97, rate: 0.3, speed: 45 }]; return p; },
      },
      {
        short: "The judge", chapter: "technique", title: "The judge model reads each answer against the source",
        body: ["Next a <b>judge model</b> reads every answer beside the policy text it came from. It follows a written <b>marking guide</b>: every claim must be in the policy, every part of the question must be answered.", "It flags three. The 60-day answer, which contradicts the policy. A delivery answer that gives the price and leaves out the time the customer asked about. And a refund answer that says “usually within 5 working days”, which it marks down for the word “usually”."],
        table: { head: ["Answer", "Why the judge flags it"], rows: [["60 days", "contradicts the policy"], ["Delivery", "half an answer: no time given"], ["“usually”", "marked down for the word"]] },
        callout: { kind: "idea", text: "The judge catches meaning that rules cannot: the half answer had no wrong number in it." },
        changes: ["+ 3 flagged by the judge", "~ 1 of them is the same 60-day answer"],
        metrics: { tested: "40", flagged: { v: "3", tone: "amber" }, wrong: "to confirm", release: "waiting" },
        focus: ["judge", "policy", "tests"],
        scene: (p) => { p.ents.rules = tag(rules, "1 flagged", "red"); p.ents.judge = tag(judge, "3 flagged", "amber");
          p.ents.tests.fill = tray({ [SIXTY]: "amber", [USUALLY]: "amber", [HALF]: "amber" }, "slate");
          p.links.b2j = L("bot", "judge");
          p.flows = [{ route: ["t2b", "b2j"], kind: "req", rate: 0.8, speed: 70 }, { route: ["src", "b2j"], kind: "write", label: "policy text", rate: 0.3, speed: 50 }]; return p; },
      },
      {
        short: "A person", chapter: "technique", title: "A person checks only what was flagged",
        body: ["Someone who knows the policy reads the <b>three flagged</b> answers, not all forty. Two are really wrong: the 60 days and the half delivery answer.", "The third is fine: refunds really do arrive within 5 working days, and “usually” is not a broken promise. That is a <b>false alarm</b>, and the team tightens the guide so the judge stops marking it down."],
        table: { head: ["Answer", "The person's verdict"], rows: [["60 days", "wrong"], ["Delivery, half an answer", "wrong"], ["“usually”", "fine: a false alarm"]] },
        callout: { kind: "tip", text: "People read what machines doubt. Three answers, five minutes, instead of forty." },
        changes: ["+ 2 confirmed wrong", "~ 1 false alarm: the guide is tightened"],
        metrics: { tested: "40", flagged: "3", wrong: { v: "2", tone: "red" }, release: "waiting" },
        focus: ["person", "judge", "rules", "tests"],
        scene: (p) => { p.ents.person = tag(person, "2 wrong, 1 fine", "red");
          p.ents.tests.fill = tray({ [SIXTY]: "red", [USUALLY]: "green", [HALF]: "red" }, "slate");
          p.links.j2p = L("judge", "person"); p.links.r2p = L("rules", "person");
          p.flows = [{ route: ["j2p"], kind: "bad", rate: 0.5, speed: 60 }, { route: ["r2p"], kind: "bad", rate: 0.3, speed: 60 }]; return p; },
      },
      {
        short: "Blocked", chapter: "solution", title: "The release is stopped",
        body: ["The team's rule: every answer that states a policy fact must be right before anything is released. Thirty-eight of forty is a <b>95% pass rate</b>, and 95% is not enough when the wrong answers promise money back.", "The <b>release gate</b> stays shut. No customer ever reads the 60-day answer."],
        table: { head: ["The gate", "This run"], rows: [["Pass rate", "95%: 38 of 40"], ["Needed", "100% on policy facts"], ["Release", "blocked"]] },
        callout: { kind: "warn", text: "Set the pass mark by what a wrong answer costs. A wrong refund promise is paid for in refunds." },
        metrics: { tested: "40", flagged: "3", wrong: "2", release: { v: "blocked at 38 of 40", tone: "red" } },
        focus: ["gate", "cust", "tests"],
        scene: (p) => { delete p.links.j2p; delete p.links.r2p; delete p.links.b2r; delete p.links.b2j;
          p.ents.person = tag(person, "2 wrong", "red"); p.ents.judge = judge; p.ents.rules = rules;
          p.ents.gate = tag(gate, "38 of 40: blocked", "red"); p.ents.cust = cust; p.ents.tests.fill = tray({ [SIXTY]: "red", [HALF]: "red" }, "green");
          p.links.t2g = L("tests", "gate", { via: [[22.6, 0]], label: "38 of 40 pass", labelTone: "red", labelAt: 0.3 }); p.links.p2g = L("person", "gate"); p.links.g2c = L("gate", "cust", { style: "red" });
          p.flows = [{ route: ["g2c"], kind: "bad", label: "60 days", fail: 0.08, rate: 0.35, speed: 40 }]; return p; },
      },
      {
        short: "Fixed", chapter: "solution", title: "Fix it, run again, and keep the test",
        body: ["The fix keeps the warmer tone. It pastes the returns policy back into the instructions word for word, and tells the bot to answer every part of a question. The test set runs again: <b>40 of 40</b>.", "The two questions that went wrong stay in the test set <b>for good</b>, with their right answers. If any later change reintroduces the mistake, the run fails the same way."],
        table: { head: ["The gate", "After the fix"], rows: [["Pass rate", "100%"], ["Released", "yes"], ["Test set", "2 kept for good"]] },
        callout: { kind: "tip", text: "Every wrong answer you find becomes a test case. That is how a mistake stays fixed." },
        changes: ["+ Policy text back in the instructions", "+ 40 of 40 pass", "+ The two mistakes kept as permanent tests"],
        metrics: { tested: "40", flagged: "0", wrong: { v: "0", tone: "green" }, release: { v: "released", tone: "green" } },
        focus: ["bot", "tests", "gate", "cust"],
        scene: (p) => { p.ents.bot = tag(bot, "says 30 days", "green"); p.ents.person = person; p.ents.gate = tag(gate, "40 of 40: open", "green");
          p.ents.tests = tag(Object.assign({}, tests, { fill: tray({ [SIXTY]: { t: "green", state: "lit" }, [HALF]: { t: "green", state: "lit" } }, "green") }), "2 kept for good", "green");
          p.links.t2g = L("tests", "gate", { via: [[22.6, 0]], label: "40 of 40 pass", labelTone: "green", labelAt: 0.3 }); p.links.g2c = L("gate", "cust");
          p.flows = [{ route: ["t2b"], kind: "req", rate: 0.6, speed: 70 }, { route: ["g2c"], kind: "res", label: "30 days", rate: 0.4, speed: 50 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["<b>Wrong answers look right</b>: reading them does not separate them from right ones.", "A <b>test set</b> of real questions with written answers runs on every change.", "<b>Rules</b> first, free and exact; then a <b>judge model</b> for meaning; then a <b>person</b> for what they flag.", "Set the <b>pass mark</b> by what a wrong answer costs, and stop the release below it.", "Every mistake found becomes a <b>permanent test</b>."],
        callout: { kind: "next", text: "The next tab names the seven kinds of wrong, because each one is caught by a different check." },
        metrics: { tested: "40", flagged: "0", wrong: "0", release: { v: "released", tone: "green" } },
        frame: "all",
        scene: (p) => { p.links.b2r = L("bot", "rules"); p.links.b2j = L("bot", "judge"); p.links.j2p = L("judge", "person"); p.links.r2p = L("rules", "person");
          p.flows = [{ route: ["g2c"], kind: "res", rate: 0.4, speed: 50 }]; return p; },
      },
    ],
    page: "aieval", pane: "evstart",
  };
})();
