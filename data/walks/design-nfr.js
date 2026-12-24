/* Walkthrough on The questions behind it tab: a payments service drawn before anyone asked how well it has to
   work. The product owner answers the questions one at a time, the expensive answers put things on the page
   (a second region, synchronous replication), residency takes a box off, and a bar shows how much the
   architecture now has to do (the tab's weights, out of 28). The budget then contradicts the rest, the two
   dearest answers go back to the owner, and what was agreed is written down next to the diagram. */
(window.WALKS = window.WALKS || {})["design-nfr"] = (function () {
  const blk = (x, y, label, tint, extra) => Object.assign({ type: "block", x, y, label, tint }, extra);
  const must = (v, extra) => Object.assign({ type: "bar", x: 21, y: -3, v, max: 28, ghost: true, w: 1.6, label: "What it must do", tint: v > 14 ? "red" : v > 6 ? "amber" : "green",
    tags: [{ text: v + " of 28", tone: v > 14 ? "red" : v > 6 ? "amber" : "green" }] }, extra);
  const regionA = (label) => ({ type: "zone", x: -24, y: -4, w: 18, d: 18, label, tint: "blue" });
  const regionB = (label) => ({ type: "zone", x: -4, y: -24, w: 14, d: 18, label, tint: "blue" });
  const say = (p, text, tone) => { p.ents.owner.tags = [{ text, tone: tone || "" }]; };
  const REG = ["appA", "dbA", "appB", "dbB", "steer"];
  return {
    title: "Eight questions, and what each answer costs",
    summary: "A payments service drawn before anyone asked how well it has to work. The product owner answers the questions one at a time: five minutes to recover puts a second region on the page, zero data loss makes every write wait, residency takes a box off. A bar shows how much the architecture now has to do, until the budget contradicts it.",
    plain: "every box on an architecture diagram is an answer to a question about how well the system must work: how fast, how available, how much data it can lose, where it may live, what it may cost. This walk asks those questions one at a time and watches each expensive answer change the drawing. The difference between cheap and expensive is usually one sentence from somebody in the business.",
    reallife: "Booking a wedding venue. How many guests is a quick answer. Whether the party must go ahead if the power fails, and whether it may be held abroad, are the answers that change the price.",
    startby: "Press Next and watch the bar at the front: how much the architecture has to do, out of 28. It turns amber past 6 and red past 14. Arrow keys work too.",
    terms: [
      ["product owner", "the person in the business who decides what the product must do"],
      ["recovery time", "how long the system can be down before it really hurts; often called RTO, the recovery time objective"],
      ["RTO", "recovery time objective: the agreed answer to how long it can be down"],
      ["data loss", "how much recent data you can afford to lose; often called RPO, the recovery point objective"],
      ["RPO", "recovery point objective: the agreed answer to how much recent data you can lose"],
      ["region", "one geographic area where a cloud provider has its data centres"],
      ["running hot", "already switched on and serving, so it can take over at once"],
      ["warm standby", "a spare copy switched on but idle, ready to take over after a short wait"],
      ["snapshot", "a copy of the data taken at a moment, on a schedule"],
      ["replication", "copying every change to a second database as it happens"],
      ["synchronous replication", "each write waits until the second copy has it too, so nothing is lost"],
      ["traffic steering", "the part that sends each user to a region, and moves everyone when one fails"],
      ["residency", "rules about which country the data may live in"],
      ["in-country", "inside the country the data must not leave"],
      ["managed service", "one the cloud provider runs, patches and gets paged for"],
      ["p99", "the slowest 1%: one request in a hundred is worse than this"],
      ["latency", "the time one request takes"],
      ["budget", "here, how long a request may take, split between the parts it passes through"],
      ["autoscaling", "adding and removing capacity as demand moves"],
      ["tokenisation", "swapping card numbers for stand-in codes, so the real numbers sit in one locked place"],
      ["compliance scope", "the parts of the system an auditor will check because they touch regulated data"],
      ["runbook", "written steps for handling a known failure, so whoever is on call can follow them"],
      ["on call", "the people whose phones ring when something breaks, day or night"],
      ["DB", "database: the store where an application keeps its records"],
      ["app", "the application: the program that serves the customers"],
      ["standby copy", "a second copy of the database, kept up to date, ready to take over"],
    ],
    metrics: [{ k: "must", label: "What it must do" }],
    goals: [
      { text: "Why every box answers a question somebody should ask", step: 1 },
      { text: "The two answers that move the design most", step: 4 },
      { text: "Why residency and on-call cover are asked first", step: 6 },
      { text: "What to do when the budget contradicts the rest", step: 7 },
      { text: "Where the answers belong, and how to record them", step: 8 },
    ],
    steps: [
      {
        short: "Drawn first", chapter: "problem", title: "Drawn before anyone asked",
        body: ["An app, a database and a managed search service, in one region. It looks finished, but every box is <b>an answer to a question</b> nobody asked: how fast, how available, how much data it may lose, where it may live, what it may cost.", "Draw first and you have <b>guessed</b>, and the guesses are invisible in the picture."],
        callout: { kind: "warn", text: "Guess the expensive answer and you build twice what was needed. Guess the cheap one and you find out during an incident." },
        metrics: { must: "not asked" },
        focus: ["appA", "dbA", "search", "owner"],
        scene: { ents: { regA: regionA("One region"), appA: blk(-20, -2, "App", "violet", { s: 1.3 }), dbA: { type: "db", x: -8, y: 2, s: 1.2, label: "Payments DB", tint: "violet" },
          search: blk(-17, 13, "Managed search", "teal"), owner: { type: "person", x: -36, y: 0, s: 1.3, label: "Product owner", tint: "amber", tags: [{ text: "never asked", tone: "muted" }] } },
          links: { a: { from: "appA", to: "dbA" }, s: { from: "appA", to: "search" } }, flows: [{ route: ["a"], kind: "req", back: "res", bounce: true, rate: 0.4 }] },
      },
      {
        short: "Two answers", chapter: "concept", title: "Every question has a cheap and a dear answer",
        body: ["Ask first. Most questions have a <b>cheap answer and an expensive one</b>, and the difference is usually one sentence from somebody in the business.", "Eight questions, in the order a reviewer asks them. The bar will show <b>how much the architecture has to do</b> as the answers come in."],
        table: { head: ["Question", "Cheap", "Dear"], rows: [["How long can it be down?", "4 hours", "5 minutes"], ["How much data can it lose?", "1 hour", "zero"], ["Peak load?", "200 a second, steady", "12,000 at peak, doubling yearly"], ["Where may the data live?", "anywhere", "not outside the country"]] },
        callout: { kind: "tip", text: "If every answer comes back cheap, the architecture stays small. That is legitimate: most systems are like this." },
        changes: ["+ The bar: how much the architecture has to do, out of 28"],
        metrics: { must: { v: "0 of 28", tone: "green" } },
        focus: ["owner", "must", "appA", "dbA"],
        scene: (p) => { say(p, "asked at last", "green"); p.ents.must = must(0); return p; },
      },
      {
        short: "Five minutes", chapter: "technique", title: "Five minutes forces a second region",
        body: ["\"How long can it be down?\" <b>Five minutes.</b> That forces a second region running hot, data copied across continuously, and traffic steering to move users over.", "Roughly <b>double the infrastructure</b>, and a steering mechanism somebody has to test regularly. This one number decides more of the diagram than any technology on it."],
        changes: ["+ Region B: a second app and database, running hot", "+ Traffic steering in front of both", "~ The bar: 5 of 28"],
        metrics: { must: { v: "5 of 28", tone: "green" } },
        focus: REG.concat(["must", "owner"]),
        scene: (p) => { say(p, "five minutes", "red"); p.ents.must = must(5); p.ents.regB = regionB("Region B"); p.ents.regA.label = "Region A";
          p.ents.appB = blk(-2, -20, "App, region B", "violet", { s: 1.3 }); p.ents.dbB = { type: "db", x: 2, y: -8, s: 1.2, label: "DB copy, region B", tint: "violet" };
          p.ents.steer = blk(-20, -20, "Traffic steering", "amber");
          Object.assign(p.links, { b: { from: "appB", to: "dbB" }, r: { from: "dbA", to: "dbB", style: "dashed", label: "copied continuously", labelAt: 0.5 }, sa: { from: "steer", to: "appA" }, sb: { from: "steer", to: "appB" } });
          p.flows = [{ route: ["sa"], kind: "req", rate: 0.4 }, { route: ["sb"], kind: "req", rate: 0.4 }, { route: ["a"], kind: "req", back: "res", bounce: true, rate: 0.35 }, { route: ["b"], kind: "req", back: "res", bounce: true, rate: 0.35 }, { route: ["r"], kind: "msg", rate: 0.5 }]; return p; },
      },
      {
        short: "Zero loss", chapter: "tradeoff", title: "Zero loss: every write now waits",
        body: ["\"How much recent data can it lose?\" <b>Zero.</b> That means synchronous replication: no write is finished until the other region has it.", "So <b>every single write pays the distance</b> between the two copies. That is not a line on the bill; it changes how the application behaves."],
        callout: { kind: "warn", text: "Five minutes and zero together are the most expensive pair on the page. Check that somebody actually asked for both." },
        changes: ["~ The copy between regions: synchronous, every write waits", "~ The bar: 9 of 28, amber"],
        metrics: { must: { v: "9 of 28", tone: "amber" } },
        focus: ["dbA", "dbB", "appA", "must"],
        scene: (p) => { say(p, "zero", "red"); p.ents.must = must(9); p.links.r = { from: "dbA", to: "dbB", style: "red", label: "every write waits", labelAt: 0.5, heads: "both" };
          p.flows = p.flows.filter((f) => f.route[0] !== "r").concat([{ route: ["r"], kind: "write", back: "res", bounce: true, rate: 0.6 }]); return p; },
      },
      {
        short: "Residency", chapter: "technique", title: "Residency: ask it first, not last",
        body: ["\"Where may the data live?\" <b>It must not leave the country.</b> Both regions must be in-country, with regional backups, and every managed service gets checked.", "The managed search is <b>not offered in that country</b>, so a box you had already drawn quietly comes off."],
        callout: { kind: "idea", text: "Residency arrives late and invalidates work. Ask it first, not last." },
        changes: ["~ Both regions: in-country", "~ Managed search: not offered here, so it comes off", "~ The bar: 13 of 28"],
        metrics: { must: { v: "13 of 28", tone: "amber" } },
        focus: ["search", "appA", "dbA", "must", "owner"],
        scene: (p) => { say(p, "not outside the country", "red"); p.ents.must = must(13); p.ents.regA.label = "Region A, in-country"; p.ents.regB.label = "Region B, in-country";
          p.ents.search.state = "dead"; p.ents.search.tags = [{ text: "not offered here", tone: "red" }]; p.links.s.style = "off"; return p; },
      },
      {
        short: "Two people", chapter: "technique", title: "Two people, around the clock",
        body: ["\"Who runs it, and when?\" <b>Two people, 24 hours.</b> That is a design constraint, not a staffing detail.", "It means ruthlessly managed everything, automated recovery, and <b>far fewer distinct technologies</b>. Every distinct thing on the page is something both of them must know at four in the morning."],
        changes: ["- Managed search, now off the page", "+ On call: two people, 24 hours", "~ The bar: 16 of 28, red"],
        metrics: { must: { v: "16 of 28", tone: "red" } },
        focus: ["oncall", "appA", "dbA", "appB", "dbB", "must"],
        scene: (p) => { delete p.ents.search; delete p.links.s; say(p, "two people, 24 hours", "red"); p.ents.must = must(16);
          p.ents.oncall = { type: "crowd", x: -13, y: 21, n: 2, s: 1.2, label: "On call", tint: "amber", tags: [{ text: "two people, 24 hours", tone: "red" }] }; return p; },
      },
      {
        short: "Budget", chapter: "tradeoff", title: "A budget that contradicts the rest",
        body: ["\"What may it cost?\" <b>Under £4,000 a month</b> at current volume. With everything above, that is a contradiction, and better found here than in month five.", "Something has to give. Take <b>the two most expensive answers</b>, five minutes and zero, back to whoever gave them, and ask which one they actually meant."],
        changes: ["~ The bar: 18 of 28", "~ Region B and the waiting copy: the two dearest answers, going back to the owner"],
        metrics: { must: { v: "18 of 28", tone: "red" } },
        focus: ["owner", "appB", "dbB", "dbA", "must"],
        scene: (p) => { say(p, "under £4,000 a month", "amber"); p.ents.owner.tags.push({ text: "five minutes, or zero?", tone: "red" }); p.ents.must = must(18);
          p.ents.appB.state = "hot"; p.ents.dbB.state = "hot"; return p; },
      },
      {
        short: "Write it down", chapter: "solution", title: "Write down what you were told",
        body: ["The owner meant zero loss; <b>four hours to recover is fine</b>. Region B and the steering come off, and the waiting copy stays as a standby inside the one region.", "Write the answers in <b>a short table next to the diagram</b>, in the same file, as you were told them. Only the two or three that shape the drawing go on it."],
        callout: { kind: "tip", text: "\"Four hours, agreed with the payments product owner, March\" survives being questioned in eighteen months. \"Four hours\" does not." },
        changes: ["- Region B and traffic steering", "~ The zero-loss copy: a standby in region A, labelled with why it is there", "+ The answers table, beside the diagram", "~ The bar: 13 of 28"],
        metrics: { must: { v: "13 of 28", tone: "amber" } },
        focus: ["appA", "dbA", "dbB", "answers", "must"],
        scene: (p) => { for (const id of ["appB", "steer", "regB"]) delete p.ents[id]; for (const id of ["b", "sa", "sb"]) delete p.links[id];
          p.ents.regA = { type: "zone", x: -24, y: -4, w: 26, d: 18, label: "One region, in-country", tint: "blue" };
          p.ents.dbB = { type: "db", x: 0, y: 2, s: 1.2, label: "Standby copy", tint: "violet", tags: [{ text: "here for: zero data loss", tone: "green" }] };
          p.links.r = { from: "dbA", to: "dbB", style: "red", heads: "both" }; say(p, "agreed, and written down", "green"); p.ents.must = must(13);
          p.ents.answers = { type: "panel", x: -11, y: -21, dx: 0, dy: 0, title: "The answers, next to the diagram", lines: ["=recovery   4 hours, owner, March", "=data loss  zero, owner, March", "data in    this country only", "on call    2 people, 24 hours", "cost       under £4,000 a month"] };
          p.flows = [{ route: ["a"], kind: "req", back: "res", bounce: true, rate: 0.4 }, { route: ["r"], kind: "write", back: "res", bounce: true, rate: 0.5 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Every box is <b>an answer to a question</b>; draw first and you have guessed.", "Each question has a cheap answer and a dear one, and <b>the difference is one sentence</b> from the business.", "Five minutes forces a second region; <b>zero loss makes every write wait</b>. Check anyone asked for both.", "Ask residency and on-call cover first: they take boxes off.", "When the budget contradicts, take the two dearest answers back. <b>Write down what you were told</b>, next to the diagram."],
        metrics: { must: { v: "13 of 28", tone: "amber" } },
        focus: ["regA", "appA", "dbA", "dbB", "owner", "oncall", "answers", "must"],
      },
    ],
  };
})();
