/* Walkthrough on the Surviving the review tab: you present a payments diagram to three reviewers. The first
   minute fills a tray of five things worth saying before anyone asks; then the questions come, and a bar shows
   the room's trust moving: a confident deflection drops it, a specific answer, a named bottleneck and an honest
   "I do not know" keep it. The diagram picks up the answers as they are given. */
(window.WALKS = window.WALKS || {})["design-review"] = (function () {
  const blk = (x, y, label, tint, extra) => Object.assign({ type: "block", x, y, label, tint }, extra);
  const tray = (k) => ({ type: "cells", x: 11, y: 13, n: 5, cols: 5, s: 1.3, label: "Said in the first minute", fill: [0, 1, 2, 3, 4].map((i) => (i < k ? "green" : null)),
    tags: [{ text: k + " of 5", tone: k === 5 ? "green" : "" }] });
  const trust = (v, word, tone) => ({ type: "bar", x: 18, y: -12, v, max: 10, ghost: true, w: 1.5, label: "The room's trust", tint: tone, tags: [{ text: word, tone }] });
  const ask = (p, text, tone) => { p.ents.room.tags = [{ text, tone: tone || "amber" }]; };
  const reply = (p, text, tone) => { p.ents.you.tags = [{ text, tone: tone || "" }]; };
  const base = {
    api: blk(-13, -7, "Payments API", "violet", { s: 1.3 }),
    provider: blk(-3, -17, "Payment provider", "slate"),
    db: { type: "db", x: -15, y: 5, s: 1.1, label: "Payments DB", tint: "violet" },
    you: { type: "person", x: -3, y: 17, s: 1.3, label: "You, presenting", tint: "violet" },
    room: { type: "crowd", x: 15, y: -1, n: 3, s: 1.2, label: "Three reviewers", tint: "amber", tags: [{ text: "cost?", tone: "muted" }, { text: "security?", tone: "muted" }, { text: "scale?", tone: "muted" }] },
    tray: tray(0),
  };
  const links = { p: { from: "api", to: "provider" }, d: { from: "api", to: "db" } };
  const flows = [{ route: ["p"], kind: "req", back: "res", bounce: true, rate: 0.4 }, { route: ["d"], kind: "write", rate: 0.35 }];
  const DIAGRAM = ["api", "provider", "db"];
  return {
    title: "Five things to say first, then the questions",
    summary: "You present a payments diagram to three reviewers. Say five things in the first minute, before anyone asks, then take the questions. A bar shows the room's trust: a confident deflection drops it, while a specific answer, a named bottleneck or an honest \"I do not know\" keeps it.",
    plain: "a design review exists to find the problem you missed while it is still cheap to fix, so somebody finding one is the best outcome. This walk shows five things worth saying in the first minute, then three kinds of answer to a reviewer's question. Watch the room's trust: the answer that hurts is the confident one that answers a different question.",
    reallife: "A building survey before you buy. A surveyor who finds damp has done you a favour while the price can still change. The seller who says “there is no damp” without looking does far more harm than the one who says “there was some, and here is the repair”.",
    startby: "Press Next and watch the tray of five slots fill during your first minute, then the bar at the back: the room's trust, moving with each answer. Arrow keys work too.",
    terms: [
      ["review", "a meeting where people try to find the problem before it is built"],
      ["reviewer", "a person in the review whose job is to look for what you missed"],
      ["constraint", "a limit you were given, such as a recovery time, a budget or where the data may live"],
      ["requirement", "what the system must do or how well, as asked for by the business"],
      ["deflection", "an answer that sounds confident but answers a different question"],
      ["payment provider", "the outside company that actually moves the money for a card payment"],
      ["uptime", "the share of time a service is working, such as 99.99%"],
      ["timeout", "how long you wait before giving up on something"],
      ["retry", "trying again after a failure"],
      ["queue", "a waiting line of work: put it down now, pick it up when you can"],
      ["scales horizontally", "handles more load by adding more copies of a part, rather than a bigger one"],
      ["bottleneck", "the part that limits everything else"],
      ["ceiling", "the most a part can handle before it stops keeping up"],
      ["shard", "split the data across several databases, here one group of merchants per database"],
      ["merchant", "a business that takes card payments"],
      ["load test", "sending lots of fake traffic to find where the system breaks"],
      ["linear", "growing in step: twice the traffic, twice the work, nothing worse"],
      ["serverless", "the cloud runs your code only when a request arrives and bills per use"],
      ["cross-zone traffic", "data sent between two data centres in one region, which is billed"],
      ["CI/CD", "the pipeline that tests every change automatically (CI) and then releases it (CD)"],
      ["canary", "releasing a change to a small slice of traffic first"],
      ["rollback", "going back to the previous version when a change goes wrong"],
      ["error rate", "the share of requests that fail"],
      ["runbook", "written steps for handling a known failure, so whoever is on call can follow them"],
      ["personal data", "anything that identifies a person, such as a name, card number or address"],
      ["boundary", "a line on the diagram where data or a request leaves one area for another"],
      ["API", "a defined way for one system to ask another for something; the payments API is where payment requests arrive"],
      ["DB", "database: the store where an application keeps its records"],
      ["critical path", "the route through the system that matters most, here a payment from start to finish"],
      ["event streaming", "a system that keeps a long log of events so many readers can replay them"],
      ["operational load", "the ongoing human cost of keeping something alive"],
    ],
    metrics: [{ k: "first", label: "First minute" }, { k: "trust", label: "The room's trust" }],
    goals: [
      { text: "Why a review that finds a problem went well", step: 1 },
      { text: "The five things to say in the first minute", step: 4 },
      { text: "Why the confident deflection is the worst answer", step: 5 },
      { text: "What a specific answer sounds like", step: 6 },
      { text: "Why \"I do not know\" is never the worst option", step: 8 },
    ],
    steps: [
      {
        short: "Not an exam", chapter: "problem", title: "Not an exam, and not an ambush",
        body: ["A review is not there to prove your design right. It is there to <b>find what you did not think of</b>, cheaply, while it is still a drawing.", "So the best outcome is <b>somebody finding a problem</b>. Right now the three reviewers are each looking at something different."],
        callout: { kind: "warn", text: "The instinct to defend the design is the instinct that wastes the meeting." },
        metrics: { first: "0 of 5", trust: "steady" },
        focus: ["you", "room", "api", "provider", "db"],
        scene: { ents: Object.assign(JSON.parse(JSON.stringify(base)), { trust: trust(5, "steady", "amber") }), links: JSON.parse(JSON.stringify(links)), flows },
      },
      {
        short: "The question", chapter: "technique", title: "Say the question first",
        body: ["Your first thirty seconds: <b>the question this diagram answers</b>, out loud. Here, what happens to a payment on its way through.", "It tells the room what to look at, and stops <b>three people reviewing three different things</b>."],
        changes: ["~ The reviewers: all three now look at the payment path", "~ 1 of 5 said"],
        metrics: { first: "1 of 5", trust: "steady" },
        focus: ["you", "room", "tray"],
        scene: (p) => { reply(p, "the question, in thirty seconds", "green"); ask(p, "all on the payment path", "green"); p.ents.tray = tray(1); return p; },
      },
      {
        short: "Left out", chapter: "technique", title: "Who set the limits, and what you left out",
        body: ["Next, <b>the constraints you were given and who gave them</b>. Half of all review disagreements are really about the requirement, and naming it sends that argument to the right people.", "Then what you <b>deliberately left out</b>, and why. It is the strongest thing you can say: \"you forgot X\" becomes \"you considered X\"."],
        changes: ["~ A reviewer's \"you forgot monitoring\" becomes \"you considered it\"", "~ 3 of 5 said"],
        metrics: { first: "3 of 5", trust: "steady" },
        focus: ["you", "room", "tray"],
        scene: (p) => { reply(p, "left out: monitoring, on purpose", "green"); p.ents.room.tags = [{ text: "you considered it", tone: "green" }, { text: "you forgot monitoring?", tone: "muted" }]; p.ents.tray = tray(3); return p; },
      },
      {
        short: "Least sure", chapter: "technique", title: "What you doubt, and what you turned down",
        body: ["Say <b>the decision you are least sure about</b> before they find it. You get the room's help on what you need help with, not an hour defending what you are sure of.", "Last, <b>the alternative you rejected</b>, and why. Almost every reviewer brings a favourite; naming it first is worth twenty minutes."],
        callout: { kind: "tip", text: "Walk the critical path yourself, out loud, the day before. You will find two things wrong with it. Better you than the room." },
        changes: ["~ The reviewers' favourite alternative: already named", "~ 5 of 5 said"],
        metrics: { first: { v: "5 of 5", tone: "green" }, trust: "steady" },
        focus: ["you", "room", "tray"],
        scene: (p) => { reply(p, "rejected: event streaming, on operational load", "green"); ask(p, "favourite already named", "green"); p.ents.tray = tray(5); return p; },
      },
      {
        short: "Deflection", chapter: "problem", title: "The confident deflection",
        body: ["\"What happens when the payment provider is down?\" You say: <b>\"It has 99.99% uptime.\"</b>", "True, and an answer to a different question. Their uptime is not <b>your failure behaviour</b>: what does your system do during those minutes? The room's trust drops, on everything you say next."],
        callout: { kind: "warn", text: "Quoting somebody else's number is the classic sign of not having thought about it." },
        changes: ["~ The payment provider: down", "~ The room's trust: falls"],
        metrics: { first: { v: "5 of 5", tone: "green" }, trust: { v: "falls", tone: "red" } },
        focus: ["you", "room", "provider", "api", "trust"],
        scene: (p) => { ask(p, "provider down?"); reply(p, "it has 99.99% uptime", "red"); p.ents.provider.state = "dead"; p.ents.trust = trust(2, "falls", "red");
          p.flows = [{ route: ["p"], kind: "bad", rate: 0.5, fail: 0.85 }]; return p; },
      },
      {
        short: "Specific", chapter: "solution", title: "An answer with the customer in it",
        body: ["Asked again, you say: <b>\"Two-second timeout, one retry, then we queue and tell the user we will confirm by email.\"</b>", "A real answer with a real user experience attached. The next question will be whether <b>the queue path is built</b> or only imagined, so be ready for it."],
        changes: ["+ On the provider's line: 2s timeout · 1 retry", "+ A queue for the payments that wait", "~ The room's trust: rises"],
        metrics: { first: { v: "5 of 5", tone: "green" }, trust: { v: "rises", tone: "green" } },
        focus: ["you", "room", "provider", "api", "queue", "trust"],
        scene: (p) => { reply(p, "2s timeout, 1 retry, then queue", "green"); ask(p, "is the queue built?", "amber"); p.ents.trust = trust(7, "rises", "green");
          p.ents.queue = { type: "queue", x: -2, y: -6, n: 3, dir: [1, 0], label: "Queued: confirm by email", tint: "violet" };
          p.links.p.label = "2s timeout · 1 retry"; p.links.p.labelTone = "green"; p.links.q = { from: "api", to: "queue", style: "dashed" };
          p.flows = [{ route: ["p"], kind: "bad", rate: 0.4, fail: 0.85 }, { route: ["q"], kind: "msg", rate: 0.45 }]; return p; },
      },
      {
        short: "Bottleneck", chapter: "technique", title: "Name your own bottleneck",
        body: ["\"What happens at ten times this volume?\" Not \"it scales horizontally\": almost nothing does, all the way through. Say <b>\"The API scales out; the database is the ceiling at roughly six times, then we shard by merchant.\"</b>", "Naming <b>your own bottleneck</b> is the strongest answer there is. It makes every other claim more believable."],
        table: { head: ["The deflection", "The answer"], rows: [["\"It is serverless, so it scales to zero.\"", "\"About £3,100 a month; the biggest lines are the database and cross-zone traffic.\""], ["\"We have CI/CD.\"", "\"Canary to 5%, automatic rollback on error rate.\""], ["\"The platform team supports the infrastructure.\"", "\"Our team, with a runbook for the three likeliest failures.\""]] },
        changes: ["+ On the database: its ceiling, named", "~ The room's trust: higher"],
        metrics: { first: { v: "5 of 5", tone: "green" }, trust: { v: "higher", tone: "green" } },
        focus: ["you", "room", "db", "api", "trust"],
        scene: (p) => { delete p.ents.provider.state; ask(p, "ten times the volume?"); reply(p, "the database tops out first", "green"); p.ents.trust = trust(8, "higher", "green");
          p.ents.db.tags = [{ text: "ceiling: about 6 times", tone: "red" }]; p.flows = [{ route: ["d"], kind: "heavy", rate: 0.9 }, { route: ["p"], kind: "req", back: "res", bounce: true, rate: 0.4 }]; return p; },
      },
      {
        short: "I don't know", chapter: "insight", title: "\"I do not know\" is never the worst",
        body: ["\"Where does personal data cross a boundary?\" You have not marked them, so you say so: <b>\"I have not marked them. Let me add that and come back.\"</b> Better than getting it wrong out loud.", "The honest \"I do not know\" is never the worst answer. <b>The confident deflection is</b>, because it costs you the reviewers' trust on everything afterwards."],
        callout: { kind: "idea", text: "The bad answer is always true and answers a different question. Reviewers notice, and the substitution is what they remember." },
        changes: ["~ The room's trust: holds"],
        metrics: { first: { v: "5 of 5", tone: "green" }, trust: { v: "holds", tone: "green" } },
        focus: ["you", "room", "trust", "api", "provider"],
        scene: (p) => { ask(p, "personal data crossing?"); reply(p, "not marked yet: I will add it", "amber"); p.ents.trust = trust(8, "holds", "green"); return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A review exists to <b>find the problem cheaply</b>; somebody finding one is the best outcome.", "First minute: the question, the constraints and who set them, <b>what you left out</b>, what you doubt, what you rejected.", "The confident deflection is true and answers a different question: <b>it costs trust on everything after</b>.", "A specific answer has a customer in it; <b>name your own bottleneck</b>.", "\"I do not know, I will find out\" is never the worst answer. Walk the critical path out loud the day before."],
        metrics: { first: { v: "5 of 5", tone: "green" }, trust: { v: "holds", tone: "green" } },
        focus: ["you", "room", "tray", "trust", "api", "provider", "db", "queue"],
      },
    ],
  };
})();
