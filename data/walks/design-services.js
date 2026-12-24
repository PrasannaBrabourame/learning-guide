/* Walkthrough on the What goes in the boxes tab: a proposal with four boxes, each filled with the interesting
   choice, and all four pagers ringing our own team. Three boxes swap to the boring managed default, one question
   each; the fourth keeps its departure and gets a written reason; then the five questions and the owners. */
(window.WALKS = window.WALKS || {})["design-services"] = (function () {
  /* the four boxes sit in a diamond inside the proposal: web at the back, data right, queue left, search front */
  const shiny = {
    web: { type: "rack", x: -6, y: -6, n: 4, lit: ["ok", "busy", "ok", "ok"], s: 1.3, label: "Own cluster + mesh", tint: "orange", tags: [{ text: "self-run", tone: "amber" }] },
    data: { type: "db", x: 6, y: -6, s: 1.2, label: "Distributed SQL", tint: "orange", tags: [{ text: "self-run", tone: "amber" }] },
    q: { type: "rack", x: -6, y: 6, n: 3, lit: ["ok", "busy", "ok"], s: 1.2, label: "Own streaming platform", tint: "orange", tags: [{ text: "self-run", tone: "amber" }] },
    search: { type: "db", x: 6, y: 6, s: 1.2, label: "Vector DB + own pipeline", tint: "orange", tags: [{ text: "self-run", tone: "amber" }] },
  };
  const boring = {
    web: { type: "block", x: -6, y: -6, s: 1.3, label: "Managed containers", tint: "teal", tags: [{ text: "managed", tone: "green" }] },
    data: { type: "db", x: 6, y: -6, s: 1.2, label: "Managed PostgreSQL", tint: "teal", tags: [{ text: "managed", tone: "green" }] },
    q: { type: "queue", x: -6, y: 6, n: 4, dir: [1, 0], s: 1.2, label: "Managed queue", tint: "teal", tags: [{ text: "managed", tone: "green" }] },
  };
  const ORDER = ["web", "data", "q", "search"];
  /* one slot per box: red while our own team is paged for it, green once the provider is */
  const pager = (ours) => ({ type: "cells", x: 21, y: 13, n: 4, cols: 4, s: 1.4, label: "Boxes that page us", fill: ORDER.map((id) => (ours.includes(id) ? "red" : "green")),
    tags: [{ text: ours.length + " of 4", tone: ours.length > 1 ? "red" : "amber" }] });
  const base = () => ({
    ents: Object.assign({ page: { type: "zone", x: -12, y: -12, w: 24, d: 24, label: "The proposal", labelAt: "left", tint: "slate" } }, JSON.parse(JSON.stringify(shiny)),
      { oncall: { type: "person", x: 12, y: 22, s: 1.3, label: "Our on-call", tint: "amber", tags: [{ text: "3am", tone: "red" }] }, pager: pager(ORDER) }),
    links: {}, flows: [],
  });
  const swap = (p, id, ours) => { p.ents[id] = JSON.parse(JSON.stringify(boring[id])); p.ents.pager = pager(ours); return p; };
  const BOXES = ["web", "data", "q", "search"];
  return {
    title: "Four boxes, and who gets paged for each",
    summary: "A proposal fills its four boxes with the interesting choice every time, and our own team carries the pager for all four. Swap three for the boring managed default, one question each, keep the one departure that has a written reason, then ask the five questions that pick a service.",
    plain: "every box on a diagram is something a team will run at three in the morning for years. This walk takes four boxes filled with exciting choices and asks, box by box, whether the requirement really needs them. Watch the slots that page our own team turn over to the cloud provider, until only the one with a written reason is left.",
    reallife: "Choosing a home boiler. The common model any plumber can fix on a Sunday, against an unusual one only its maker can service. The unusual one is fine, as long as someone has written down why the house needs it and who comes when it breaks.",
    startby: "Press Next and watch the four slots at the front: red while our own team is paged for that box, green once the provider is. Arrow keys work too.",
    terms: [
      ["proposal", "a design put forward for agreement; nothing in it is built yet"],
      ["on-call", "the person whose phone rings when something breaks, day or night"],
      ["paged", "woken or called by an automatic alert because something is broken"],
      ["managed service", "one the cloud provider runs, patches, scales and gets paged for"],
      ["self-run", "one you install, patch, scale and back up yourself, and carry the pager for"],
      ["operational load", "the ongoing human cost of keeping something alive"],
      ["operational capacity", "how much running of systems your people actually have time and skill for"],
      ["cluster", "a group of machines run together as one place to run software; your own one needs looking after"],
      ["mesh", "short for service mesh: an extra layer that manages how services talk to each other inside a cluster"],
      ["containers", "a way to package a program with everything it needs, so it runs the same anywhere"],
      ["distributed SQL", "a database spread across places that still answers in SQL, built for writes in several regions at once"],
      ["SQL", "the standard language for asking a database to read or write records"],
      ["PostgreSQL", "a widely used, free relational database; every big cloud offers a managed one"],
      ["transactional data", "records that must be right every time, such as payments and orders"],
      ["region", "one geographic area where a cloud provider has its data centres"],
      ["streaming platform", "a system that keeps a long log of events so many readers can replay them in order"],
      ["queue", "a waiting line of messages: one part drops work in, another picks it up later"],
      ["DB", "database: the store where an application keeps its records"],
      ["vector DB", "a database that finds things by closeness of meaning rather than exact words"],
      ["pipeline", "here, the steps that turn your documents into the numbers a vector database searches"],
      ["keyword search", "search that matches the words typed, with filters such as price or date"],
      ["patching", "installing the fixes a supplier releases, especially for security holes"],
      ["upgrade path", "the work needed to move to each new version as the old one stops being supported"],
      ["failure mode", "one particular way a thing can break"],
      ["incident", "a live problem that is hurting users and has people working on it"],
      ["departure", "a choice that is not the boring default; it needs a written reason"],
      ["AWS", "Amazon Web Services, Amazon's cloud, where companies rent computers, storage and managed services"],
      ["Azure", "Microsoft's cloud, where companies rent computers, storage and managed services"],
      ["Google Cloud", "Google's cloud, where companies rent computers, storage and managed services"],
      ["RDS", "Amazon's managed relational database service; Aurora is its own faster version"],
      ["AlloyDB", "Google Cloud's managed database that speaks PostgreSQL"],
      ["Cloud SQL", "Google Cloud's managed relational database service"],
      ["SQS", "Amazon's managed message queue"],
      ["Service Bus", "Microsoft Azure's managed message queue; Storage Queues is its simpler cousin"],
      ["Pub/Sub", "Google Cloud's managed messaging service"],
      ["connection string", "the one line of settings that tells a program where its database is"],
      ["rota", "the schedule saying who is on call when"],
    ],
    metrics: [{ k: "paged", label: "Boxes that page us" }, { k: "reasons", label: "Reasons written down" }],
    goals: [
      { text: "What one more technology costs the people who run it", step: 2 },
      { text: "Managed against self-run, and which is the default", step: 3 },
      { text: "The one question that decides each box", step: 4 },
      { text: "Why a departure needs a written sentence", step: 6 },
      { text: "The five questions that pick a service", step: 7 },
    ],
    steps: [
      {
        short: "Four picks", chapter: "problem", title: "Four boxes, four interesting picks",
        body: ["A diagram is a proposal. <b>Every box</b> is something a team will operate at three in the morning for the next <b>four years</b>.", "This draft fills each box with the interesting choice: its own cluster, a distributed database, a streaming platform and a vector database. All four page <b>our own team</b>."],
        callout: { kind: "warn", text: "The bar for putting something interesting on the page should be high." },
        metrics: { paged: { v: "4 of 4", tone: "red" }, reasons: 0 },
        focus: BOXES.concat(["oncall", "pager"]),
        scene: base(),
      },
      {
        short: "The bill", chapter: "concept", title: "What one more technology costs",
        body: ["Every extra distinct technology costs <b>a body of expertise</b>, an upgrade path, failure modes nobody has seen yet, and <b>one more thing to check</b> during an incident.", "So the honest default is <b>the most boring managed service</b> that meets the requirement, run by the fewest people, doing one job."],
        callout: { kind: "idea", text: "This is not caution for its own sake. It is the bill each box sends to the people who carry it." },
        changes: ["+ The bill for each extra technology, beside the on-call"],
        metrics: { paged: { v: "4 of 4", tone: "red" }, reasons: 0 },
        focus: ["oncall", "bill", "pager", "q", "search"],
        scene: (p) => { p.ents.bill = { type: "panel", x: 12, y: 22, dx: -250, dy: -40, title: "Each one costs", lines: ["a body of expertise", "an upgrade path", "failure modes nobody has seen", "one more thing to check at 3am"] }; return p; },
      },
      {
        short: "Managed", chapter: "concept", title: "Managed: somebody else is paged",
        body: ["The cluster becomes <b>managed containers</b>. Somebody else patches it, scales it and gets paged for it at four in the morning.", "The question that decided it: is more than one team deploying more than a handful of services? If not, <b>a cluster is a full-time job</b> you have handed somebody without telling them."],
        pair: [{ title: "Managed: the default", text: "The trade: less control, a pricing model you did not design, and a limit you will one day discover." }, { title: "Self-run: needs a reason", text: "You own patching, scaling, backups, upgrades and the pager. The page names the requirement that forced it." }],
        changes: ["- The bill, now that it has been read", "~ Own cluster + mesh → managed containers", "~ One slot turns green: the provider is paged"],
        metrics: { paged: "3 of 4", reasons: 0 },
        focus: ["web", "pager", "oncall"],
        scene: (p) => { delete p.ents.bill; return swap(p, "web", ["data", "q", "search"]); },
      },
      {
        short: "One question", chapter: "technique", title: "One question decides the database",
        body: ["Distributed SQL or managed PostgreSQL? Ask: do we need <b>writes in more than one region at once</b>?", "Almost nobody does, and the ones who do know it. The requirement is loud, not subtle. So the <b>boring default</b> goes in the box."],
        table: { head: ["Cloud", "Boring default for transactional data"], rows: [["AWS", "RDS or Aurora PostgreSQL"], ["Azure", "Azure Database for PostgreSQL"], ["Google Cloud", "Cloud SQL or AlloyDB"]] },
        changes: ["~ Distributed SQL → managed PostgreSQL", "~ A second slot turns green"],
        metrics: { paged: "2 of 4", reasons: 0 },
        focus: ["data", "pager", "web"],
        scene: (p) => swap(p, "data", ["q", "search"]),
      },
      {
        short: "A tenth", chapter: "technique", title: "A queue is a tenth of the weight",
        body: ["A streaming platform or a managed queue? Ask: do we need <b>replay, ordering</b> and several independent readers of the same stream?", "Here the job is really \"do this later\". For that, <b>a queue is a tenth</b> of the operational weight."],
        callout: { kind: "tip", text: "The boring default: SQS on AWS, Service Bus or Storage Queues on Azure, Pub/Sub on Google Cloud." },
        changes: ["~ Own streaming platform → managed queue", "+ The weight to run it: a tenth of what it was", "~ A third slot turns green"],
        metrics: { paged: { v: "1 of 4", tone: "amber" }, reasons: 0 },
        focus: ["q", "weight", "pager"],
        scene: (p) => { swap(p, "q", ["search"]); p.ents.weight = { type: "bar", x: -14, y: 12, v: 1, max: 10, ghost: true, w: 1.5, label: "Weight to run", tint: "green", tags: [{ text: "a tenth", tone: "green" }] }; return p; },
      },
      {
        short: "A sentence", chapter: "solution", title: "A departure costs a sentence",
        body: ["Search keeps its <b>vector database</b>. Here keyword search with filters was tried first, a week of work, and was not enough. So the reason goes on the page.", "The alternative is not wrong. <b>Defaults should be free; departures should cost a sentence</b>, written where the diagram lives, not in a chat message."],
        callout: { kind: "tip", text: "In eighteen months, the person asking \"why on earth did we choose this?\" will be you." },
        changes: ["+ The reason, written beside the box", "~ One departure left, and it has its sentence"],
        metrics: { paged: { v: "1 of 4", tone: "amber" }, reasons: { v: 1, tone: "green" } },
        focus: ["search", "why", "pager"],
        scene: (p) => { p.ents.search.tags = [{ text: "self-run, with a reason", tone: "amber" }];
          p.ents.why = { type: "doc", x: 19, y: 3, s: 1.2, label: "Why, in writing", tint: "paper", tags: [{ text: "keyword search was not enough", tone: "green" }] }; return p; },
      },
      {
        short: "Five questions", chapter: "technique", title: "Five questions pick the service",
        body: ["The first, <b>does the team already run one?</b>, is the strongest argument in the room and the one most often left out. A slightly worse technology your people understand beats a slightly better one they do not.", "Only one of the five is about the technology. Most arguments over services are about <b>operational capacity</b>."],
        pair: [{ title: "\"Rewrite six services\"", text: "How you would get off it, and a big bet.", tone: "red" }, { title: "\"Change a connection string\"", text: "How you would get off it, and a small bet.", tone: "green" }],
        changes: ["+ The five questions, beside the proposal"],
        metrics: { paged: { v: "1 of 4", tone: "amber" }, reasons: { v: 1, tone: "green" } },
        focus: ["five", "web", "data", "q"],
        scene: (p) => { p.ents.five = { type: "panel", x: -12, y: -12, dx: -125, dy: -125, title: "Five questions", lines: ["=1 Does the team already run one?", "2 What does its failure look like?", "3 What does ten times the volume cost?", "4 How would we get off it?", "5 Who gets paged, and do they know?"] }; return p; },
      },
      {
        short: "Owners", chapter: "insight", title: "A box is a rota entry",
        body: ["The fifth question, <b>who gets paged, and do they know?</b> A box on a diagram is a future entry on somebody's on-call rota.", "Three boxes have a team that agreed to own them. The vector database has nobody yet. <b>Without an owner, it is not a design, it is a wish.</b>"],
        changes: ["+ An owner on every box", "~ The vector database: no owner yet, so a wish"],
        metrics: { paged: { v: "1 of 4", tone: "amber" }, reasons: { v: 1, tone: "green" } },
        focus: BOXES.concat(["oncall"]),
        scene: (p) => { for (const id of ["web", "data", "q"]) p.ents[id].tags = [{ text: "payments team", tone: "green" }];
          p.ents.search.tags = [{ text: "no owner yet", tone: "red" }]; p.ents.search.state = "hot"; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Every box is something a team runs at three in the morning for years: <b>the bar for interesting is high</b>.", "Each extra technology costs expertise, an upgrade path, unseen failures and one more check in an incident.", "<b>Managed is the default</b>: somebody else patches, scales and is paged.", "One question decides each box; <b>departures cost a written sentence</b>.", "Five questions pick a service, and only one is about the technology. <b>An unowned box is a wish.</b>"],
        metrics: { paged: { v: "1 of 4", tone: "amber" }, reasons: { v: 1, tone: "green" } },
        focus: BOXES.concat(["oncall", "pager", "why", "five", "weight"]),
      },
    ],
  };
})();
