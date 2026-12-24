/* Walkthrough on the Using it well tab: the four workers side by side, nine jobs sorted into AI, ordinary software and a
   person, a learner that copies an unfair clerk (30 of 100 approved on the south side, 32 with the postcode hidden, 80 when
   trained on who paid), and the line that decides when the machine answers 1,000 emails alone. The figures are the tab's own. */
(window.WALKS = window.WALKS || {})["ai-aiuse"] = (function () {
  /* the four workers in a row; each one's know-how comes from somewhere behind it */
  const rules = { type: "block", x: -12.5, y: 2.5, s: 1.15, label: "Rules", tint: "amber" };
  const search = { type: "block", x: -7.5, y: -2.5, s: 1.15, label: "Search", tint: "teal" };
  const learn = { type: "model", x: -2.5, y: -7.5, s: 1.15, label: "Learning", tint: "blue" };
  const gen = { type: "model", x: 2.5, y: -12.5, s: 1.15, label: "Generation", tint: "violet" };
  const writes = { type: "person", x: -20.5, y: -5.5, s: 1.1, label: "A person", tint: "sand" };
  const mapDoc = { type: "doc", x: -15.5, y: -10.5, s: 1.0, pile: 1, label: "The map" };
  const examples = { type: "db", x: -10.5, y: -15.5, s: 0.9, label: "Past examples", tint: "blue" };
  const reading = { type: "doc", x: -5.5, y: -20.5, s: 1.0, pile: 4, label: "Reading" };
  const why = (e, text, tone) => Object.assign({}, e, { tags: [{ text, tone }] });
  /* nine jobs, sorted into three trays of three */
  const jobs = { type: "doc", x: -4, y: 4, s: 1.2, pile: 4, label: "Nine jobs", tags: [{ text: "9 jobs", tone: "muted" }] };
  const bin = (x, y, label, tint, tone) => ({ type: "doc", x, y, s: 1.1, pile: 3, label, tint, tags: [{ text: "3 jobs", tone }] });
  const binAI = bin(1, 11, "AI fits", "blue", "blue"), binSW = bin(6, 6, "Ordinary software", "slate", "muted"), binP = bin(11, 1, "A person decides", "amber", "amber");
  /* who gets to pay later: 100 customers on each side of town, 80 of each would pay on time */
  const town = (approved, label, tagText, tone, x, y) => ({ type: "cells", x, y, n: 100, cols: 10, s: 0.5, label, tags: [{ text: tagText, tone, dy: -10 }],
    fill: Array.from({ length: 100 }, (_, i) => (i < approved ? "green" : i < 80 ? "red" : "slate")) });
  const north = (a, t) => town(a, "North side: 100 customers", t || a + " approved", "green", 2.5, -14.5);
  const south = (a, t, tone) => town(a, "South side: 100 customers", t || a + " approved", tone || "red", 12.5, -4.5);
  const clerk = { type: "person", x: -5, y: 0.5, s: 1.2, label: "The old clerk", tint: "rose" };
  const learner = Object.assign({}, learn, { s: 1.35, label: "The learner" });
  const depot = { type: "block", x: 6.5, y: 3.5, s: 0.85, label: "The depot", tint: "slate" };
  /* how sure before it acts alone: 1,000 emails, three numbers that trade against each other */
  const emails = { type: "doc", x: -5, y: 0.5, s: 1.2, pile: 4, label: "1,000 emails", tags: [{ text: "3 minutes each by hand", tone: "muted" }] };
  const bar = (x, y, v, max, tint, label, tag, tone) => ({ type: "bar", x, y, v, max, ghost: true, w: 1.3, tint, label, tags: [{ text: tag, tone }] });
  const alone = (v) => bar(3, -11, v, 1000, "blue", "Answered alone", v.toLocaleString("en-GB") + " emails", "blue");
  const wrong = (v) => bar(9, -11, v, 164, "red", "Wrong replies sent", v + " wrong", "red");
  const hours = (v) => bar(15, -11, v, 50, "amber", "People's time", v + " of 50 hours", "amber");
  const person = { type: "person", x: 11, y: 1, s: 1.25, label: "A person checks", tint: "sand" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const flow = (r, kind, label, rate) => ({ route: [r], kind, label, rate: rate || 0.3, speed: 45, max: 1 });
  const rowA = () => ({ rules, search, learn, gen });
  return {
    title: "Choosing the worker, and staying in charge",
    summary: "“Add AI” was never the task. Put the four workers side by side, sort nine jobs, watch a learner copy an unfair clerk, and set the line at which a machine may answer customers alone.",
    plain: "before taking on any worker, ask who taught it, whether it can say why, and what happens the day it is wrong. This walk compares the four kinds of AI, sorts jobs between AI, ordinary software and a person, shows a learner faithfully copying an unfair clerk, and sets how sure a machine must be before it replies to a customer by itself.",
    reallife: "Hiring for a shop. Before taking anyone on, you ask who trained them, whether they can explain a decision, and who answers for it when they get one wrong. A trainee who copied a careless supervisor copies the carelessness too.",
    startby: "Press Next to line up the four workers, then follow the learner through the pay-later decisions and the customer emails. Arrow keys work too.",
    terms: [
      ["AI", "artificial intelligence: any machine doing a job that would take thinking if a person did it"],
      ["rules", "the worker that follows rules a person wrote down"],
      ["search", "the worker that tries possibilities on a map or in a game"],
      ["learning", "the worker that finds a pattern in past examples"],
      ["generation", "the worker that writes something new, one likely word at a time"],
      ["know-how", "what a worker knows about the job, and where it came from"],
      ["ordinary software", "a program doing exactly the steps it was given; right every time when the job is arithmetic or a fixed check"],
      ["AI fits", "the job needs judgement on messy input, a few mistakes are affordable, and someone checks the results"],
      ["a person decides", "a machine may gather facts or draft, but a named person makes the decision and answers for it"],
      ["VAT", "a sales tax added to the price, worked out as a fixed share of it"],
      ["fraud", "somebody using a bank card that is not theirs"],
      ["pay later", "the customer gets the goods now and the bill a month on"],
      ["approved", "allowed to pay later"],
      ["the learner", "a machine trained on past examples; here, on the old clerk's decisions"],
      ["postcode", "the code at the end of an address that says which part of town it is in"],
      ["depot", "the building whose vans deliver to a customer; it gives away which part of town they live in"],
      ["stand-in", "another column that gives away the hidden one, as the depot gives away the postcode; engineers call it a proxy"],
      ["bias", "a machine treating a group unfairly because the examples it learned from did"],
      ["how sure", "the machine's own score for an answer, from 50 (a coin toss) to 100 (certain); engineers call it confidence"],
      ["the line", "the score above which the machine replies without a person looking"],
      ["wrong replies sent", "answers the machine was sure enough to send that were in fact wrong"],
      ["human in the loop", "a person who sees the doubtful cases before anything reaches the customer"],
    ],
    metrics: [{ k: "south", label: "South side approved" }, { k: "line", label: "The line" }, { k: "wrong", label: "Wrong replies" }],
    legend: [{ kind: "msg", label: "know-how, or a job" }, { kind: "req", label: "an email" }, { kind: "bad", label: "a refusal, or a doubtful case" }],
    goals: [
      { text: "Four questions to ask of any worker, AI or not", step: 2 },
      { text: "Which jobs should not be AI at all", step: 3 },
      { text: "Why a learner copies unfairness, and the fix that works", step: 6 },
      { text: "How to decide when a machine may act alone", step: 8 },
    ],
    steps: [
      {
        short: "Four workers", chapter: "problem", title: "“Add AI” was never the task",
        body: ["The task was four jobs, and four kinds of worker. Ask what you would ask of any new worker. First: <b>who taught it</b> what it knows?", "Rules come from a person, search from a map, learning from <b>past examples</b>, and generation from a very large amount of reading."],
        table: { head: ["Worker", "Where the know-how comes from"], rows: [["Rules", "a person writes it down"], ["Search", "a person gives the map or the rules of the game"], ["Learning", "past examples"], ["Generation", "a very large amount of reading"]] },
        callout: { kind: "tip", text: "The fashionable choice is generation, and it is often not the right one." },
        metrics: { south: null, line: null, wrong: null },
        scene: { ents: Object.assign(rowA(), { writes, mapDoc, examples, reading }),
          links: { k1: L("writes", "rules"), k2: L("mapDoc", "search"), k3: L("examples", "learn"), k4: L("reading", "gen") },
          flows: ["k1", "k2", "k3", "k4"].map((r) => flow(r, "msg", "know-how", 0.22)) },
      },
      {
        short: "Say why", chapter: "concept", title: "Can it say why, and how does it go wrong?",
        body: ["Rules can point to the line that fired. Search can show the route it compared. Learning can show <b>the pattern, not a reason</b>. Generation cannot say why reliably.", "Each also fails in its own way. Ask: what happens the day it is wrong, and <b>who notices</b>?"],
        table: { head: ["Worker", "Can it say why?", "Goes wrong when"], rows: [["Rules", "yes", "a case nobody wrote a rule for"], ["Search", "yes", "the map is too big to try"], ["Learning", "partly", "the world stops looking like the examples"], ["Generation", "not reliably", "the likely thing is not the true thing"]] },
        changes: ["+ How well each can say why"],
        metrics: { south: null, line: null, wrong: null },
        focus: ["rules", "search", "learn", "gen"],
        scene: (p) => { p.ents.rules = why(rules, "yes", "green"); p.ents.search = why(search, "yes", "green"); p.ents.learn = why(learn, "partly", "amber"); p.ents.gen = why(gen, "not reliably", "red"); p.flows = []; return p; },
      },
      {
        short: "AI at all?", chapter: "technique", title: "Should this be AI at all?",
        body: ["Nine jobs somebody wants to hand to AI. Three suit AI: <b>messy input</b>, a few mistakes affordable, someone checking.", "Three are only arithmetic or a fixed check, and <b>ordinary software</b> does them perfectly. Three change a person's life, so <b>a person decides</b> and answers for it."],
        table: { head: ["The job", "Where it belongs"], rows: [["Add VAT to every order total", "ordinary software"], ["Sort customer emails into complaints, returns and questions", "AI fits"], ["Decide who loses their job in the cutbacks", "a person decides"], ["Flag unusual card payments for the fraud team", "AI fits"]] },
        changes: ["+ Nine jobs, three in each tray"],
        metrics: { south: null, line: null, wrong: null },
        focus: ["jobs", "binAI", "binSW", "binP"],
        scene: (p) => { p.ents = Object.assign(rowA(), { jobs, binAI, binSW, binP }); p.links = { j1: L("jobs", "binAI"), j2: L("jobs", "binSW"), j3: L("jobs", "binP") };
          p.flows = [flow("j1", "msg", "job"), flow("j2", "msg", "job"), flow("j3", "msg", "job")]; return p; },
      },
      {
        short: "Copies the clerk", chapter: "problem", title: "The learner copies the clerk, unfairness included",
        body: ["For years a clerk decided who may pay later. The clerk approved 75 in 100 on the north side and <b>30 in 100 on the south</b>. Yet 80 in 100 pay on time in both halves.", "A learner trained on the clerk's decisions does <b>exactly what the clerk did</b>. On the south side, 50 in 100 would have paid on time and are refused."],
        table: { head: ["", "North side", "South side"], rows: [["Would pay on time", "80 in 100", "80 in 100"], ["The learner approves", "75", "30"], ["Good payers refused", "5", "50"]] },
        callout: { kind: "warn", text: "The machine is not being spiteful. It is faithful to its examples." },
        changes: ["+ Green: approved", "+ Red: would have paid, refused anyway"],
        metrics: { south: { v: "30 in 100", tone: "red" }, line: null, wrong: null },
        focus: ["clerk", "learner", "north", "south"],
        scene: () => ({ ents: { clerk, learner, north: north(75), south: south(30) }, links: { c: L("clerk", "learner"), n: L("learner", "north"), s: L("learner", "south") },
          flows: [flow("c", "msg", "the clerk's decisions", 0.25), flow("s", "bad", "refused", 0.35)] }),
      },
      {
        short: "Hide it", chapter: "insight", title: "Hide the postcode: almost nothing changes",
        body: ["The obvious fix is to hide the postcode from the learner. The south side goes from 30 approved to <b>32 in 100</b>.", "The learner still sees which <b>depot</b> delivers to each customer, and the depot matches the postcode 95 times in 100. It rebuilt the hidden column from this <b>stand-in</b>."],
        callout: { kind: "warn", text: "Deleting the sensitive column feels like a fix, and it is not one." },
        changes: ["- The postcode, hidden", "+ The depot gives it away", "~ South side: 30, then 32 approved"],
        metrics: { south: { v: "32 in 100", tone: "red" }, line: null, wrong: null },
        focus: ["learner", "depot", "south"],
        scene: (p) => { p.ents.depot = Object.assign({}, depot, { tags: [{ text: "matches the postcode 95 in 100", tone: "red" }] }); p.ents.south = south(32);
          p.links.d = L("depot", "learner"); p.flows = [flow("d", "msg", "stand-in", 0.3), flow("s", "bad", "refused", 0.35)]; return p; },
      },
      {
        short: "What happened", chapter: "solution", title: "Train it on who actually paid",
        body: ["The fix that works changes <b>what the learner is shown</b>: who actually paid on time, not what the clerk decided.", "Shown that, it finds that the two halves pay equally well. It approves <b>80 in 100 on both sides</b>, and no good payer is refused."],
        callout: { kind: "tip", text: "One catch: the logbook only has an outcome for people who were approved. So the shop first has to approve a fair sample of the south side to find out." },
        changes: ["~ Trained on: the clerk's decisions, then who paid", "~ South side: 32, then 80 approved"],
        metrics: { south: { v: "80 in 100", tone: "green" }, line: null, wrong: null },
        focus: ["learner", "north", "south"],
        scene: (p) => { delete p.ents.depot; delete p.links.d; p.ents.north = north(80); p.ents.south = south(80, "80 approved", "green");
          p.flows = [flow("n", "msg", "approved", 0.3), flow("s", "msg", "approved", 0.3)]; return p; },
      },
      {
        short: "No line", chapter: "how", title: "1,000 emails, and no line: one in six wrong",
        body: ["A learner answers 1,000 customer emails and says <b>how sure</b> it is of each answer. By hand, at three minutes each, they take 50 hours.", "With no line, the machine sends every answer itself, even ones it was barely more sure of than a coin toss. All the saving, and <b>164 wrong replies</b>: one customer in six."],
        changes: ["+ 1,000 emails, all answered alone", "+ 164 wrong replies sent"],
        metrics: { south: null, line: "none: 50 sure", wrong: { v: "164", tone: "red" } },
        focus: ["learner", "alone", "wrong", "hours"],
        scene: () => ({ ents: { emails, learner, alone: alone(1000), wrong: wrong(164), hours: hours(0), person }, links: { e: L("emails", "learner"), h: L("learner", "person") },
          flows: [flow("e", "req", "email", 0.4)] }),
      },
      {
        short: "Line at 90", chapter: "tradeoff", title: "Set the line at 90 sure",
        body: ["Now the machine replies by itself only when it is at least 90 sure. It answers <b>358 emails</b> alone, and only <b>9 are wrong</b>. The rest go to a person.", "People spend 32.1 hours instead of 50, on the emails that needed a person. The wrong replies fell faster than the machine's share of the work."],
        table: { head: ["The line", "Answered alone", "Wrong replies"], rows: [["50 (none)", "1,000", "164"], ["70", "824", "102"], ["80", "617", "46"], ["90", "358", "9"]] },
        callout: { kind: "idea", text: "Where the line goes is not a technical question. It depends on what a wrong reply costs: a late parcel can take more risk than a refund refused." },
        changes: ["~ Answered alone: 1,000, then 358", "~ Wrong replies: 164, then 9", "+ 642 doubtful emails go to a person"],
        metrics: { south: null, line: "90 sure", wrong: { v: "9", tone: "green" } },
        focus: ["learner", "alone", "wrong", "hours", "person"],
        scene: (p) => { p.ents.alone = alone(358); p.ents.wrong = wrong(9); p.ents.hours = hours(32.1); p.ents.person = Object.assign({}, person, { tags: [{ text: "642 doubtful emails", tone: "amber" }] });
          p.flows = [flow("e", "req", "email", 0.4), flow("h", "bad", "doubtful", 0.35)]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Ask of any worker: <b>who taught it</b>, can it say why, and what happens the day it is wrong.", "Arithmetic and fixed checks belong to <b>ordinary software</b>. A decision that changes a person's life keeps <b>a person</b> in charge.", "A learner copies its examples, <b>unfairness included</b>. Hiding a column does not fix it; training on what really happened does.", "Set <b>the line</b> by what a wrong reply costs, and send the doubtful cases to a person.", "A machine cannot be held to account, so <b>a person answers</b> for every decision it makes."],
        callout: { kind: "next", text: "Below, sort the nine jobs, try both fixes on the pay-later learner, and drag the line yourself." },
        metrics: { south: "30, then 80 in 100", line: "90 sure", wrong: "164, then 9" },
        scene: () => ({ ents: Object.assign(rowA(), { boss: Object.assign({}, person, { label: "A person answers for it", x: 4, y: 4, s: 1.35 }) }),
          links: { r1: L("rules", "boss"), r2: L("search", "boss"), r3: L("learn", "boss"), r4: L("gen", "boss") },
          flows: ["r1", "r2", "r3", "r4"].map((r) => flow(r, "msg", "decision", 0.2)) }),
      },
    ],
  };
})();
