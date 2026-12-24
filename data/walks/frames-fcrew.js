/* Walkthrough on The cast you hired tab: one brief, the same three specialists, two processes. Passed down
   the line it takes three turns and 2,800 tokens and nobody checks anybody; under a manager it takes eight
   turns and 4,370 tokens, 1,220 of them the manager's, and the gap gets caught. Then Flows: fixed steps
   in code, the crew fenced into the fuzzy middle. */
(window.WALKS = window.WALKS || {})["frames-fcrew"] = (function () {
  /* the crew stands in one row across the screen; the manager stands behind it */
  const who = (x, y, label, tint, tags) => ({ type: "person", x, y, label, tint, s: 1.7, tags });
  const res = who(-8, 2, "Researcher", "blue");
  const ana = who(-3, -3, "Analyst", "teal");
  const wri = who(2, -8, "Writer", "violet");
  const mgr = { type: "person", x: -9, y: -9, label: "Manager", tint: "amber", s: 2 };
  const brief = { type: "doc", x: -12.5, y: 6.5, lines: 3, label: "The brief", tint: "paper", s: 1.2 };
  const rec = { type: "doc", x: 6.5, y: -12.5, lines: 5, label: "Recommendation", tint: "paper", s: 1.2 };
  /* who spoke, in order: one slice per turn, as long as the tokens it used */
  const sl = (w, tint, text) => ({ w, tint, text });
  const R = (w, t) => sl(w, "blue", t), A = (w, t) => sl(w, "teal", t), Wr = (w, t) => sl(w, "violet", t), M = (w, t) => sl(w, "amber", t);
  const seqSegs = [R(12, "1,200"), A(9, "900"), Wr(7, "700")];
  const hierSegs = [M(4.2, "420"), R(12, "1,200"), M(2.8, "280"), R(3.5, "350"), A(9, "900"), M(2.2, "220"), Wr(7, "700"), M(3, "300")];
  const seq = { type: "timeline", x: 0.6, y: 15, unit: 0.35, s: 1.15, segs: seqSegs, label: "Sequential: who spoke, in order" };
  const hier = { type: "timeline", x: 3.8, y: 4.5, unit: 0.35, s: 1.15, segs: hierSegs.slice(0, 1), label: "Hierarchical: who spoke, in order" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const line = { b: L("brief", "res"), ra: L("res", "ana"), aw: L("ana", "wri"), wr: L("wri", "rec") };
  const passDown = [{ route: ["b"], kind: "msg", label: "brief", rate: 0.3 }, { route: ["ra"], kind: "msg", label: "findings", rate: 0.3 }, { route: ["aw"], kind: "msg", label: "analysis", rate: 0.3 }, { route: ["wr"], kind: "msg", label: "one page", rate: 0.3 }];
  const boss = { mr: L("mgr", "res", { heads: "both" }), ma: L("mgr", "ana", { heads: "both" }), mw: L("mgr", "wri", { heads: "both" }) };
  return {
    title: "Three specialists, one brief, and the price of a manager",
    summary: "The same brief goes to the same three specialists twice: once passed down the line, once under a manager. Watch who speaks, in what order, and what the supervision adds to the bill. Then fence the crew into the fuzzy middle with Flows.",
    plain: "in this frame you design roles, not arrows. Each specialist has a job description in plain words, and you choose how they work together: in a fixed order, or under a manager who plans, hands out the work and checks it. This walk runs one brief, should we switch payment provider, both ways, and counts the turns and the tokens. The numbers are a toy example; the shape of the difference is the lesson.",
    reallife: "Three freelancers on a small job. Passed from one to the next, the job is quick and cheap, and nobody checks anybody's work. Hire a project manager and mistakes get caught, but meetings appear between every hand-over and the invoice grows a line called coordination.",
    startby: "Press Next to pass the brief down the line, then hire the manager. Watch the strips of who spoke grow one slice per turn, and compare their lengths. Arrow keys work too.",
    terms: [
      ["CrewAI", "the crew-first framework: you describe roles and tasks in plain words, and it runs the meeting between them"],
      ["crew", "a team of AI agents, each given a role, working on one brief together"],
      ["role", "one agent's job description, written in plain words; it is the interface people read"],
      ["task", "the piece of work a role owns, with the output expected from it"],
      ["brief", "the question the crew is given, here: should we switch payment provider?"],
      ["payment provider", "the company that takes card payments for a business"],
      ["uptime", "how much of the time a service is working; a provider's uptime history is its record of outages"],
      ["process", "how the crew runs: in a fixed order, or under a manager"],
      ["sequential", "each task's output feeds the next, in the order you listed them"],
      ["hierarchical", "a manager agent plans, hands tasks to the crew and reviews the results"],
      ["manager", "the extra agent the hierarchical process adds; it is one more model, with its own opinions and costs"],
      ["delegate", "the manager handing a task to a crew member"],
      ["token", "a small piece of text a model reads or writes; every turn is billed in tokens"],
      ["hand-off", "the moment work passes from one agent to another; each one adds waiting time"],
      ["Flows", "CrewAI's fixed layer: the steps you already know, written as ordinary code, with the crew used only for the fuzzy part"],
      ["deterministic", "the same input always takes the same path, because code decides it, not a model"],
    ],
    metrics: [{ k: "steps", label: "Turns taken" }, { k: "tok", label: "Tokens" }, { k: "mgr", label: "The manager's tokens" }, { k: "order", label: "Who sets the order" }],
    legend: [{ kind: "msg", label: "work handed along" }, { kind: "write", label: "the manager planning or reviewing" }, { kind: "bad", label: "a gap sent back" }],
    goals: [
      { text: "A crew is roles written in plain words, not arrows", step: 1 },
      { text: "Sequential: three turns, and nobody checks anybody", step: 2 },
      { text: "What a manager catches, and what it adds to the bill", step: 6 },
      { text: "Flows: code for the fixed steps, the crew for the fuzzy middle", step: 7 },
    ],
    steps: [
      {
        short: "The roles", chapter: "concept", title: "You hire roles, you do not draw arrows",
        body: ["The brief: <em>should we switch payment provider?</em> You hire three specialists and describe each <b>role</b> in plain words. Each holds one <b>task</b>.", "Anyone can read that description, engineers or not. That readable job list is the whole interface of a <b>crew</b>."],
        table: { head: ["Role", "Its task, in plain words"], rows: [["Researcher", "digs: pricing, uptime history, guides to moving over"], ["Analyst", "weighs: fees against volume, the cost of switching over two years"], ["Writer", "lands it: one page, with the three numbers that matter"]] },
        metrics: { steps: "0", tok: "0", mgr: "0", order: "not run yet" },
        focus: ["brief", "res", "ana", "wri"],
        scene: { ents: { brief, res: Object.assign({}, res, { tags: [{ text: "digs", tone: "blue" }] }), ana: Object.assign({}, ana, { tags: [{ text: "weighs", tone: "blue" }] }), wri: Object.assign({}, wri, { tags: [{ text: "lands it", tone: "blue" }] }) }, links: {}, flows: [] },
      },
      {
        short: "Down the line", chapter: "how", title: "Sequential: pass the folder down the line",
        body: ["The <b>sequential</b> process runs the tasks in the order you listed them. Each output feeds the next: findings, then the analysis, then one page.", "Three turns and <b>2,800 tokens</b>, all of it work. But nobody noticed the uptime data for provider B was missing, because nobody's job was to check anybody."],
        table: { head: ["Turn", "Who", "Tokens"], rows: [["1", "Researcher", "1,200"], ["2", "Analyst", "900"], ["3", "Writer", "700"]] },
        callout: { kind: "warn", text: "Predictable and cheap, and the gap goes straight through to the recommendation." },
        metrics: { steps: "3", tok: "2,800", mgr: "0", order: "you" },
        focus: ["res", "ana", "wri", "rec", "seq"],
        scene: (p) => { p.ents.rec = Object.assign({}, rec, { tags: [{ text: "no uptime data for provider B", tone: "red" }] }); p.ents.seq = seq;
          Object.assign(p.links, line); p.flows = passDown; return p; },
      },
      {
        short: "A manager", chapter: "how", title: "Hierarchical: hire a manager to run the meeting",
        body: ["The <b>hierarchical</b> process adds a <b>manager</b>: one more agent, which plans the work, hands it out and reviews what comes back.", "Its first turn costs <b>420 tokens</b> before anyone has done any work: it splits the brief into three assignments, one per role."],
        changes: ["+ A manager, which is one more model", "+ Turn 1: the manager plans, 420 tokens"],
        metrics: { steps: "1", tok: "420", mgr: { v: "420", tone: "amber" }, order: { v: "the manager", tone: "amber" } },
        focus: ["mgr", "res", "ana", "wri"],
        scene: (p) => { delete p.ents.rec.tags; for (const k of ["res", "ana", "wri"]) delete p.ents[k].tags;
          p.ents.mgr = Object.assign({}, mgr, { state: "lit", tags: [{ text: "plans", tone: "amber" }] }); p.ents.hier = hier;
          for (const k in line) delete p.links[k]; Object.assign(p.links, boss);
          p.flows = [{ route: ["mr"], kind: "write", label: "assign", rate: 0.35 }, { route: ["ma"], kind: "write", label: "assign", rate: 0.35 }, { route: ["mw"], kind: "write", label: "assign", rate: 0.35 }]; return p; },
      },
      {
        short: "Sent back", chapter: "how", title: "The manager reviews, and sends a gap back",
        body: ["The researcher digs, 1,200 tokens. The manager <b>reviews</b> it, 280 tokens, and spots what the line missed: <em>no uptime data for provider B</em>.", "It sends the gap back. The researcher fills it, 350 tokens more. A real catch, and three extra turns."],
        table: { head: ["Turn", "Who", "Tokens"], rows: [["2", "Researcher digs", "1,200"], ["3", "Manager reviews, sends a gap back", "280"], ["4", "Researcher fills the gap", "350"]] },
        metrics: { steps: "4", tok: "2,250", mgr: { v: "700", tone: "amber" }, order: { v: "the manager", tone: "amber" } },
        focus: ["mgr", "res", "hier"],
        scene: (p) => { p.ents.mgr.tags = [{ text: "reviews", tone: "amber" }]; p.ents.res.state = "lit"; p.ents.res.tags = [{ text: "fills the gap", tone: "blue" }];
          p.ents.hier = Object.assign({}, hier, { segs: hierSegs.slice(0, 4) });
          p.flows = [{ route: ["mr"], kind: "bad", label: "gap: B uptime", back: "res", backLabel: "filled", bounce: true, rate: 0.3, speed: 40 }]; return p; },
      },
      {
        short: "Sign-off", chapter: "how", title: "Hand out, accept, sign off",
        body: ["The analyst weighs, 900 tokens; the manager accepts, 220. The writer lands it, 700; the manager's final review <b>signs the answer off</b>, 300.", "Eight turns in all. Every hand-off went through the manager, and the order was <b>the manager's choice</b>, not yours."],
        changes: ["+ Turns 5 to 8: analyst, accept, writer, final review", "~ Recommendation: signed off, with provider B's uptime"],
        metrics: { steps: "8", tok: "4,370", mgr: { v: "1,220", tone: "amber" }, order: { v: "the manager", tone: "amber" } },
        focus: ["mgr", "ana", "wri", "hier"],
        scene: (p) => { delete p.ents.res.state; delete p.ents.res.tags; p.ents.mgr.tags = [{ text: "signs off", tone: "amber" }];
          p.ents.ana.state = "lit"; p.ents.wri.state = "lit"; p.ents.rec.tags = [{ text: "signed off", tone: "green" }];
          p.ents.hier = Object.assign({}, hier, { segs: hierSegs }); p.links.wr = L("wri", "rec");
          p.flows = [{ route: ["ma"], kind: "write", label: "accept", rate: 0.3 }, { route: ["mw"], kind: "write", label: "review", rate: 0.3 }, { route: ["wr"], kind: "msg", label: "one page", rate: 0.3 }]; return p; },
      },
      {
        short: "The bill", chapter: "tradeoff", title: "Lay the two strips side by side",
        body: ["Same three specialists, same work. Supervision took the run from <b>3 turns to 8</b>, and from <b>2,800 tokens to 4,370</b>. The manager's own talking was 1,220 of them.", "It also added waiting at every hand-off, and the run order stopped being yours. That trade is the whole hierarchical decision."],
        table: { head: ["Process", "Turns", "Tokens", "Manager"], rows: [["Sequential", "3", "2,800", "0"], ["Hierarchical", "8", "4,370", "1,220, about 28%"]] },
        callout: { kind: "tip", text: "These are a toy crew's numbers. The shape of the difference is the real lesson: supervision catches gaps, and you pay for it in tokens, time and control." },
        metrics: { steps: "8 against 3", tok: "4,370 against 2,800", mgr: { v: "1,220", tone: "amber" }, order: { v: "the manager", tone: "amber" } },
        focus: ["seq", "hier", "mgr"],
        scene: (p) => { delete p.ents.ana.state; delete p.ents.wri.state; p.ents.mgr.tags = [{ text: "1,220 tokens", tone: "amber" }];
          p.ents.seq.label = "Sequential: 3 turns, 2,800 tokens"; p.ents.hier.label = "Hierarchical: 8 turns, 4,370 tokens"; p.flows = []; return p; },
      },
      {
        short: "Flows", chapter: "solution", title: "Flows: rails in code, the crew in the fuzzy middle",
        body: ["The frame's own answer when most of the process is fixed: write the fixed steps as <b>ordinary code</b>, called <b>Flows</b>, and fence the crew into the genuinely fuzzy middle.", "Give that middle its <b>own budget</b>. Code runs the same way every time; the crew is used only where judgement is needed."],
        callout: { kind: "idea", text: "Determinism where you have it, agents where you need them." },
        changes: ["- The manager", "+ Fixed steps written in code, before and after", "+ The crew fenced in, with its own budget"],
        metrics: { steps: "you decide", tok: "a set budget", mgr: "0", order: { v: "your code", tone: "green" } },
        focus: ["fence", "codeA", "codeB", "res", "wri"],
        scene: (p) => { delete p.ents.mgr; for (const k in boss) delete p.links[k]; delete p.ents.rec.tags;
          p.ents.fence = { type: "zone", x: -10.5, y: -10.5, w: 14.5, d: 14.5, label: "The fuzzy middle: the crew, with its own budget", labelAt: "back", tint: "rose" };
          p.ents.codeA = { type: "block", x: -12.5, y: 6.5, glyph: "code", label: "Fixed steps, in code", tint: "green", s: 1 };
          p.ents.codeB = { type: "block", x: 6.5, y: -12.5, glyph: "code", label: "Fixed steps, in code", tint: "green", s: 1 };
          delete p.ents.brief; delete p.ents.rec;
          p.links = { ca: L("codeA", "res"), ra: L("res", "ana"), aw: L("ana", "wri"), wb: L("wri", "codeB") };
          p.flows = [{ route: ["ca"], kind: "req", label: "brief", rate: 0.3 }, { route: ["ra"], kind: "msg", rate: 0.4 }, { route: ["aw"], kind: "msg", rate: 0.4 }, { route: ["wb"], kind: "res", label: "one page", rate: 0.3 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A crew is designed as <b>roles</b> and <b>tasks</b> in plain words, which people who never open the code can read.", "<b>Sequential</b> passes work down the line: 3 turns, 2,800 tokens, and nobody checks anybody.", "<b>Hierarchical</b> adds a <b>manager</b>, one more model: it caught the gap, and took 8 turns and 4,370 tokens, 1,220 of them its own.", "The meeting between agents is the part you control least. When most steps are fixed, <b>Flows</b> put them in code and fence the crew into the fuzzy middle."],
        metrics: { steps: "3 or 8", tok: "2,800 or 4,370", mgr: "0 or 1,220", order: "you, the manager, or your code" },
        frame: "all",
      },
    ],
  };
})();
