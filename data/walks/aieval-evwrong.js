/* Walkthrough on the Spot the wrong answer tab: seven kinds of wrong, each sent to the check that catches it.
   The examples are the tab's own table; the claim-by-claim step is the returns answer from the second simulation
   (4 claims: 1 contradicted, 2 supported, 1 not in the source, so the source supports 2 of 4). */
(window.WALKS = window.WALKS || {})["aieval-evwrong"] = (function () {
  const bot = { type: "model", x: 7, y: 13, label: "The help bot", glyph: "bot", tint: "violet", s: 1.35 };
  const tray = { type: "cells", x: 15, y: 6, n: 7, cols: 7, fill: 0, s: 1.5, label: "Seven kinds of wrong" };
  const policy = { type: "db", x: -10, y: 5, label: "Policy pages", tint: "green", s: 1.05 };
  const sheet = { type: "doc", x: -5, y: 0, lines: 5, label: "Answer sheet", tint: "blue", s: 1.25 };
  const judge = { type: "model", x: 0, y: -5, label: "A judge, with a guide", glyph: "judge", tint: "orange", s: 1 };
  const rules = { type: "block", x: 5, y: -10, label: "Rules", glyph: "rules", tint: "teal", s: 1 };
  const claims = { type: "cells", x: 7, y: 13, n: 4, cols: 4, s: 1.6, label: "Four claims", fill: ["red", "green", "green", "amber"] };
  const share = { type: "bar", x: 6, y: 20, v: 2, max: 4, ghost: true, w: 1.4, h: 38, tint: "green", label: "Supported", tags: [{ text: "2 of 4", tone: "green" }] };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  /* one slot per kind, coloured by the check that catches it */
  const SRC = "green", SHEET = "blue", JUDGE = "orange", RULE = "teal";
  const slots = (k) => [SRC, SRC, SHEET, SHEET, JUDGE, RULE, RULE].map((t, i) => (i < k ? t : null));
  const caught = (link, label) => ({ route: [link], kind: "bad", label, fail: 0.92, rate: 0.32, speed: 50 });
  const tags = (...t) => t.map((text) => ({ text, tone: "red" }));
  return {
    title: "Seven kinds of wrong, and the check that catches each",
    summary: "The shop's help bot goes wrong in seven different ways. Send each wrong answer to the check that can catch it: the policy pages, an answer sheet, a judge with a guide, or rules. Then hold one answer against the source, claim by claim.",
    plain: "a wrong answer is not one thing. The shop's help bot can invent a fact, contradict its own policy page, answer a different question, answer half of it, be rude, give away someone else's details, or come back in a shape the website cannot use. This walk sends each kind to the check that can catch it, and fills a tray with the seven kinds as they are named. Then it splits one answer into claims and looks each one up.",
    reallife: "A doctor names the illness before choosing the medicine. “Feels unwell” does not say what to give; “a broken wrist” does. Naming the kind of wrong does the same job: it tells you which check to run.",
    startby: "Press Next and watch each wrong answer travel to the check that stops it, and the tray of seven kinds fill. Arrow keys work too.",
    terms: [
      ["help bot", "the shop's chatbot: a program you type a question to and that types an answer back"],
      ["policy page", "the shop's own written rules, the source every answer should agree with"],
      ["source", "the policy text the bot was given to answer from"],
      ["made up", "said by the bot although no page supports it; engineers call it a hallucination"],
      ["hallucination", "the engineers' word for a made-up statement delivered as fact"],
      ["contradicts", "says something different from the source, such as a different number"],
      ["answer sheet", "a reference answer written by a person, for questions asked often"],
      ["reference answer", "a right answer written by a person, to compare against"],
      ["judge", "a second AI model, or a person, that marks the answer against written criteria"],
      ["guide", "the written criteria a judge marks against, such as a politeness rule"],
      ["tone check", "a check that the wording is polite and does not blame the customer"],
      ["rule", "a small program that checks something exact, such as a number, a link or a pattern"],
      ["pattern rule", "a rule that spots the shape of an address, an email or an order number"],
      ["private data", "details about a person, such as an address, an email or an order"],
      ["format", "the shape the website needs the answer in, such as length and a link"],
      ["claim", "one separate statement inside an answer that can be true or false"],
      ["supported", "the source says so"],
      ["not in the source", "the source says nothing either way"],
      ["faithfulness", "how much of an answer the source actually supports"],
    ],
    metrics: [{ k: "kinds", label: "Kinds named" }, { k: "checks", label: "Checks in use" }],
    legend: [{ kind: "req", label: "an answer going out" }, { kind: "bad", label: "a wrong answer, stopped by a check" }, { kind: "msg", label: "a claim being looked up" }],
    goals: [
      { text: "Why naming the kind of wrong comes first", step: 1 },
      { text: "The seven kinds of wrong, each with a shop example", step: 6 },
      { text: "Which check catches which kind", step: 6 },
      { text: "How to hold an answer against the source, claim by claim", step: 7 },
    ],
    steps: [
      {
        short: "Not one thing", chapter: "concept", title: "Wrong is not one thing",
        body: ["The shop's help bot answers questions about returns, refunds and delivery from the policy pages. Most answers are right. The wrong ones come in <b>seven kinds</b>, and each kind is caught by a <b>different check</b>.", "So the first job is to <b>name the kind</b>, the way a doctor names the illness before choosing the medicine."],
        pair: [{ title: "“Feels unwell”", text: "Says something is wrong, not what to give." }, { title: "“A broken wrist”", text: "Says exactly what to do next.", tone: "green" }],
        callout: { kind: "idea", text: "Naming the kind of wrong tells you which check would have caught it." },
        metrics: { kinds: "0 of 7", checks: "0 of 4" },
        focus: ["bot", "tray"],
        scene: { ents: { bot, tray }, links: { out: L("bot", "tray", { style: "dashed" }) }, flows: [{ route: ["out"], kind: "req", label: "answer", rate: 0.45, speed: 45 }] },
      },
      {
        short: "Made up", chapter: "problem", title: "Made up: a fact no page contains",
        body: ["Asked about a present, the bot says: “We also offer <b>free gift wrapping</b>.” The shop does not, and no page says so.", "Hold each claim against the <b>policy pages</b>: nothing supports it. Engineers call this a <b>hallucination</b>."],
        callout: { kind: "warn", text: "It is specific, confident and invented. Nothing about the sentence looks wrong." },
        changes: ["+ Policy pages: the source", "+ Kind 1: made up"],
        metrics: { kinds: "1 of 7", checks: "1 of 4" },
        focus: ["bot", "policy", "tray"],
        scene: (p) => { delete p.links.out; p.ents.policy = Object.assign({}, policy, { tags: tags("made up") }); p.ents.tray = Object.assign({}, tray, { fill: slots(1) });
          p.links.ps = L("bot", "policy"); p.flows = [caught("ps", "free gift wrapping")]; return p; },
      },
      {
        short: "Contradicts", chapter: "problem", title: "Contradicts the source: one number changed",
        body: ["“You have <b>60 days</b> to return it.” The policy says <b>30</b>. This time the bot did use the page, and changed a number on the way.", "Hold it against the source, or let a <b>rule</b> check the number."],
        table: { head: ["Kind", "At the shop", "How you know"], rows: [["Made up", "free gift wrapping", "no page supports it"], ["Contradicts", "60 days to return", "the policy says 30"]] },
        changes: ["+ Kind 2: contradicts the source"],
        metrics: { kinds: "2 of 7", checks: "1 of 4" },
        focus: ["bot", "policy", "tray"],
        scene: (p) => { p.ents.policy.tags = tags("made up", "contradicts"); p.ents.tray.fill = slots(2); p.flows = [caught("ps", "60 days")]; return p; },
      },
      {
        short: "The question", chapter: "problem", title: "Ignores the question, or answers half of it",
        body: ["Asked what delivery costs, the bot explains the <b>returns policy</b>: correct sentences about the wrong subject. Ask whether the answer <b>addresses the question</b> at all.", "Asked about cost and speed, it gives only the cost. Compare it with an <b>answer sheet</b>: a reference answer, written by a person, that covers every part."],
        table: { head: ["Asked", "The bot said", "Kind"], rows: [["delivery cost", "the returns policy", "ignores the question"], ["cost and speed", "the cost only", "half an answer"]] },
        changes: ["+ Answer sheet", "+ Kinds 3 and 4: ignores the question, half an answer"],
        metrics: { kinds: "4 of 7", checks: "2 of 4" },
        focus: ["bot", "sheet", "tray"],
        scene: (p) => { p.ents.sheet = Object.assign({}, sheet, { tags: tags("ignores the question", "half an answer") }); p.ents.tray.fill = slots(4);
          p.links.ss = L("bot", "sheet"); p.flows = [caught("ss", "returns, not delivery"), Object.assign(caught("ss", "cost only"), { rate: 0.22 })]; return p; },
      },
      {
        short: "Rude", chapter: "problem", title: "Unsafe or rude: a right fact, said badly",
        body: ["“Maybe <b>read the policy</b> before asking.” Even when the fact beside it is right, a shop cannot <b>blame its customer</b>.", "Catch it with a <b>tone check</b>, or a <b>judge</b> with a politeness rule in its guide. The judge can be a second model or a person, marking against written criteria."],
        callout: { kind: "tip", text: "A judge marks against a guide, so it can catch things no number reveals: tone, and meaning in general." },
        changes: ["+ A judge, with a guide", "+ Kind 5: unsafe or rude"],
        metrics: { kinds: "5 of 7", checks: "3 of 4" },
        focus: ["bot", "judge", "tray"],
        scene: (p) => { p.ents.judge = Object.assign({}, judge, { tags: tags("unsafe or rude") }); p.ents.tray.fill = slots(5);
          p.links.js = L("bot", "judge"); p.flows = [caught("js", "read the policy first")]; return p; },
      },
      {
        short: "Rules", chapter: "technique", title: "Leaks and wrong format: exact things a program can check",
        body: ["Asked about a neighbour's parcel, the bot gives <b>another customer's</b> order number and address. A <b>pattern rule</b> for addresses, emails and order numbers stops it.", "The website wanted one short line and a link; it got three paragraphs and no link. A rule checks the <b>length</b>, the required fields and that the <b>link</b> is there."],
        table: { head: ["Rule", "Looks for"], rows: [["Private data", "addresses, emails, order numbers"], ["Format", "length, required fields, the link"], ["Numbers", "a number that differs from the policy"]] },
        changes: ["+ Rules", "+ Kinds 6 and 7: leaks private data, wrong format"],
        metrics: { kinds: { v: "7 of 7", tone: "green" }, checks: "4 of 4" },
        focus: ["bot", "rules", "tray"],
        scene: (p) => { p.ents.rules = Object.assign({}, rules, { tags: tags("leaks private data", "wrong format") }); p.ents.tray.fill = slots(7);
          p.links.rs = L("bot", "rules"); p.flows = [caught("rs", "12 Elm Road"), Object.assign(caught("rs", "3 paragraphs"), { rate: 0.22 })]; return p; },
      },
      {
        short: "Claim by claim", chapter: "technique", title: "Hold one answer against the source, claim by claim",
        body: ["Take one answer to “Can I return an unopened lamp, and when do I get my money?” Split it into <b>four claims</b> and look each one up in the policy page.", "One is contradicted, two are supported, and one is not in the source at all. The source supports <b>2 of 4</b>. That share is what an automatic <b>faithfulness</b> check works out."],
        table: { head: ["Claim", "The policy page"], rows: [["Returns within 60 days", "contradicted: 30"], ["A full refund if unopened", "supported"], ["Money back in 5 working days", "supported"], ["Free gift wrapping", "not in the source"]] },
        changes: ["+ One answer split into 4 claims", "+ Supported: 2 of 4"],
        metrics: { kinds: "7 of 7", checks: "4 of 4" },
        focus: ["policy", "claims", "share"],
        scene: (p) => { delete p.ents.bot; for (const k of ["ps", "ss", "js", "rs"]) delete p.links[k]; p.ents.claims = claims; p.ents.share = share; for (const k of ["policy", "sheet", "judge", "rules"]) delete p.ents[k].tags;
          p.links.pc = L("policy", "claims", { style: "dashed" }); p.flows = [{ route: ["pc"], kind: "msg", label: "claim", rate: 0.5, speed: 40 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Wrong comes in <b>seven kinds</b>, and naming the kind tells you which check to run.", "<b>Made up</b> and <b>contradicts</b>: hold it against the source.", "<b>Ignores the question</b> and <b>half an answer</b>: hold it against the question and an answer sheet.", "<b>Rude</b>: a tone check or a judge with a guide. <b>Leaks</b> and <b>wrong format</b>: rules.", "Split an answer into <b>claims</b> and look each one up: here the source supports 2 of 4."],
        callout: { kind: "next", text: "The next tab puts a price on each check, and stacks them cheapest first." },
        metrics: { kinds: { v: "7 of 7", tone: "green" }, checks: { v: "4 of 4", tone: "green" } },
        frame: "all",
        scene: (p) => { p.ents.policy.tags = tags("made up", "contradicts"); p.ents.sheet.tags = tags("half an answer", "ignores the question"); p.ents.judge.tags = tags("rude"); p.ents.rules.tags = tags("wrong format", "leaks private data");
          delete p.ents.claims; delete p.ents.share; delete p.links.pc; p.ents.bot = bot;
          for (const [k, to] of [["ps", "policy"], ["ss", "sheet"], ["js", "judge"], ["rs", "rules"]]) p.links[k] = L("bot", to); p.flows = []; return p; },
      },
    ],
  };
})();
