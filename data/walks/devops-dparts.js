/* Walkthrough on The parts tab: each part of the toolbox arrives the day an accident proves it is needed,
   until one team owns a change from the keyboard to the customer. */
(window.WALKS = window.WALKS || {})["devops-dparts"] = (function () {
  const asha = { type: "person", x: -20, y: 4, label: "Asha", tint: "sand" };
  const ben = { type: "person", x: -13, y: 11, label: "Ben", tint: "sand" };
  const copy = { type: "doc", x: -11, y: 1, lines: 4, label: "The one copy", tint: "paper", s: 1.1 };
  const repo = { type: "db", x: -11, y: 1, label: "Repository", tint: "violet" };
  /* the pipeline: one slot per job it took over (build, test, package) */
  const pipe = { type: "rack", x: -5, y: -5, n: 3, label: "Pipeline", tint: "blue", s: 1.1 };
  const reg = { type: "db", x: 1, y: -11, label: "Registry", tint: "teal" };
  const env = (x, y, label, tint) => ({ type: "rack", x, y, n: 2, label, tint, s: 1.0, lit: ["ok", "ok"] });
  const tryit = env(4, 6, "Try it", "slate");
  const rehearse = env(10, 0, "Rehearsal", "amber");
  const prod = env(16, -6, "Production", "green");
  const customers = { type: "crowd", x: 19, y: -17, label: "Customers", tint: "sand", n: 3 };
  const iac = { type: "doc", x: 1, y: 15, lines: 4, label: "Servers file", tint: "amber", s: 1.1 };
  const secrets = { type: "block", x: 29, y: -7, label: "Secrets store", glyph: "keys", tint: "rose", s: 0.8 };
  const monitor = { type: "device", x: 25, y: 1, label: "Monitoring", screen: "green" };
  /* the toolbox: one block for each part so far, out of the twelve in the table */
  const box = (n) => ({ type: "stack", x: 7, y: -23, n, max: 12, label: "Parts so far", tint: "violet", tags: [{ text: n + " of 12", tone: "violet" }] });
  const L = (from, to, extra) => Object.assign({ from, to, heads: "end" }, extra);
  return {
    title: "Every part is a scar: a toolbox built one accident at a time",
    summary: "Follow a small team as things go wrong, one after another. Each accident adds the part that stops it happening again, from a repository and a pipeline to a key cabinet and alarms. Then the wall between the people who change things and the people who keep them running comes down.",
    plain: "nobody needs the whole toolbox on day one. Each part exists because something went wrong often enough to be worth fixing for good. Two people overwrote each other's work, so the team got a repository. It works on my machine cost a week, so a machine does the build. A bug reached customers twice, so tests run on every change. Read the parts as a list of scars.",
    reallife: "Learning a bakery from its accidents. A recipe was written over, so there is a recipe book with every edit noted. A loaf that only rose in one baker's oven sent the baking to the test kitchen. A salty batch reached the shops twice, so every batch is tasted. Each rule on the wall is a story somebody remembers.",
    startby: "Press Next. Each step starts with an accident, in red, and ends with the part that stops it happening again. Watch the pile of parts grow to twelve. Arrow keys work too.",
    terms: [
      ["repository", "the shared store of the code and every change ever made to it, with who, when and why"],
      ["branch", "a separate line of work on the code, kept apart until it is ready"],
      ["pull request", "a change shown to a colleague for review before it joins the main copy"],
      ["pipeline", "the automatic path a change travels: build, test, package, put on the servers"],
      ["build", "turn the code people write into something a computer can run"],
      ["clean machine", "a computer that starts empty every time, so nothing left on a laptop can make a build pass"],
      ["automated test", "a small program that checks the software still does what it should"],
      ["package", "the sealed, numbered result of a build; what was tested is exactly what is shipped"],
      ["artifact", "what engineers call a package: the one sealed result of a build"],
      ["version", "the number on a package, such as 1.4, so everyone means the same one"],
      ["registry", "the shelf packages are kept on by version, so any server can fetch the right one"],
      ["environment", "one complete copy of the system: a place to try things, a rehearsal copy, or the real one"],
      ["production", "the real system, the one customers use"],
      ["deployment", "putting a chosen package onto an environment's servers, and being able to put the old one back"],
      ["infrastructure as code", "describing servers, networks and databases in files, so a tool builds them the same way every time"],
      ["IaC", "short for infrastructure as code"],
      ["secrets store", "one locked place for passwords and keys, handed to the software when it runs"],
      ["monitoring", "numbers, records and alarms that say how the running software is behaving"],
      ["CI", "continuous integration: everyone's changes are merged into the main copy every day, and a machine builds and tests each one"],
      ["CD", "continuous delivery: every change that passes is packaged and ready to release at the press of a button"],
      ["continuous deployment", "continuous delivery with the button removed: every change that passes goes live by itself"],
      ["developers", "the people who write and change the code"],
      ["operations", "the people who keep the running software stable"],
      ["DevOps", "one team owning a change from the keyboard to the customer, with tools doing the drudgery in between"],
    ],
    metrics: [{ k: "parts", label: "Parts so far" }, { k: "last", label: "Last part added" }],
    legend: [{ kind: "write", label: "a change being saved" }, { kind: "bad", label: "a change that is stopped" }, { kind: "res", label: "a package moving" }, { kind: "req", label: "a customer's request" }, { kind: "msg", label: "a key handed over" }, { kind: "ping", label: "monitoring taking a reading" }],
    goals: [
      { text: "Tie the repository and pull requests to the accidents they prevent", step: 2 },
      { text: "See why a machine builds and tests every change", step: 3 },
      { text: "Follow a package from the shelf onto three copies of the system", step: 5 },
      { text: "Read CI, CD and IaC, and why Dev and Ops became one team", step: 8 },
    ],
    steps: [
      {
        short: "Overwritten", chapter: "problem", title: "Two people, one copy, one lost morning",
        body: ["Asha and Ben look after a small shop's website. Both edit <b>the same copy</b> of the code. Ben saves last, and <b>Asha's morning of work is gone</b>, with no way to bring it back.", "Nobody needs the whole toolbox on day one. Each part exists because something like this went wrong often enough to be worth fixing for good."],
        callout: { kind: "idea", text: "Read every part on this page as a scar: proof that something went wrong, more than once." },
        metrics: { parts: 0, last: null },
        focus: ["asha", "ben", "copy"],
        scene: { ents: { asha: Object.assign({}, asha, { tags: [{ text: "work gone", tone: "red" }] }), ben, copy, box: box(0) }, links: { a: L("asha", "copy", { style: "red" }), b: L("ben", "copy") }, flows: [{ route: ["b"], kind: "write", rate: 0.6 }, { route: ["a"], kind: "bad", rate: 0.4, fail: 0.85 }] },
      },
      {
        short: "Repository", chapter: "solution", title: "A repository, and a second pair of eyes",
        body: ["The team gets a <b>repository</b>. Everyone's changes live in one place, each saved with who, when and why, so any earlier version can be brought back.", "Asha now works on a <b>branch</b>, apart from the main copy. A <b>pull request</b> shows her change to Ben before it joins."],
        pair: [{ title: "Repository", text: "one place for every change, with who, when and why. In the bakery: the recipe book, every edit written down.", tone: "violet" }, { title: "Branch and pull request", text: "a change worked on apart, read by a colleague first. In the bakery: a new recipe on a card, tasted by a second baker.", tone: "blue" }],
        changes: ["+ Repository: every change kept, and any version brought back", "+ Branch and pull request: Ben reads it before it joins"],
        metrics: { parts: { v: 2, tone: "green" }, last: "pull request" },
        focus: ["asha", "ben", "repo"],
        scene: { ents: { asha: Object.assign({}, asha, { tags: [{ text: "on a branch", tone: "blue" }] }), ben: Object.assign({}, ben, { tags: [{ text: "reads it first", tone: "green" }] }), repo: Object.assign({}, repo, { tags: [{ text: "who, when, why", tone: "violet" }] }), box: box(2) }, links: { a: L("asha", "repo", { label: "pull request", labelAt: 0.45, style: "dashed" }), b: L("ben", "repo") }, flows: [{ route: ["a"], kind: "write", rate: 0.45 }, { route: ["b"], kind: "write", rate: 0.3 }] },
      },
      {
        short: "Build, test", chapter: "solution", title: "Two more scars: a machine builds and tests every change",
        body: ["\"It works on my machine\" once cost the team a week. So a <b>pipeline</b> now starts the moment a change is saved, and a machine does the <b>build</b>, on a clean machine, never on somebody's laptop.", "A bug reached customers twice. So <b>automated tests</b> run on every change, in minutes. This change fails a test and goes no further."],
        table: { head: ["Part", "In the bakery"], rows: [["Pipeline", "the test kitchen's routine: mix, bake, taste, box"], ["Build", "baking the loaf from the recipe"], ["Automated tests", "tasting every batch"]] },
        changes: ["+ Pipeline, started by the save itself", "+ Build on a clean machine", "+ Automated tests on every change"],
        metrics: { parts: { v: 5, tone: "green" }, last: "automated tests" },
        focus: ["asha", "repo", "pipe"],
        scene: (s) => { s.ents.asha = asha; s.ents.ben = ben; s.ents.repo = repo; s.ents.pipe = Object.assign({}, pipe, { lit: ["ok", "bad", "off"], tags: [{ text: "test failed", tone: "red" }] }); s.ents.box = box(5); s.links = { a: L("asha", "repo"), b: L("ben", "repo"), p: L("repo", "pipe") }; s.flows = [{ route: ["a"], kind: "write", rate: 0.4 }, { route: ["p"], kind: "bad", rate: 0.5, fail: 0.9 }]; return s; },
      },
      {
        short: "Package", chapter: "solution", title: "One sealed, numbered box, on a shelf",
        body: ["A fixed change passes. The pipeline seals the build into one <b>package</b> and numbers it 1.4. What was tested is exactly what is shipped. Engineers call it an artifact.", "The package goes on the <b>registry</b>, a shelf where packages are kept by version, so any server can fetch exactly the one that passed."],
        pair: [{ title: "Package", text: "one sealed, numbered result of the build. In the bakery: the boxed, numbered loaf.", tone: "amber" }, { title: "Registry", text: "a shelf of packages by version. In the bakery: the storeroom shelf.", tone: "teal" }],
        changes: ["+ Package 1.4, sealed and numbered", "+ Registry: kept by version"],
        metrics: { parts: { v: 7, tone: "green" }, last: "registry" },
        focus: ["repo", "pipe", "reg"],
        scene: (s) => { s.ents.pipe = Object.assign({}, pipe, { lit: ["ok", "ok", "ok"] }); s.ents.reg = Object.assign({}, reg, { tags: [{ text: "1.3 · 1.4", tone: "teal" }] }); s.ents.box = box(7); s.links.r = L("pipe", "reg"); s.flows = [{ route: ["a"], kind: "write", rate: 0.3 }, { route: ["p", "r"], kind: "res", label: "1.4", rate: 0.45 }]; return s; },
      },
      {
        short: "Environments", chapter: "solution", title: "Three copies of the system, and a van between them",
        body: ["<b>Environments</b> are separate copies of the system: one to try things in, one to rehearse in, and the one customers use.", "<b>Deployment</b> puts a chosen package onto an environment's servers, and can put the old one back. Package 1.4 reaches customers only after the rehearsal."],
        pair: [{ title: "Environments", text: "a copy to try, a copy to rehearse, the real one. In the bakery: the test kitchen, a trial counter and the real shops.", tone: "amber" }, { title: "Deployment", text: "a chosen package onto the servers, and back again. In the bakery: the van delivering the box, and taking it back.", tone: "green" }],
        changes: ["+ Three environments: try it, rehearsal, production", "+ Deployment, with the way back kept"],
        metrics: { parts: { v: 9, tone: "green" }, last: "deployment" },
        focus: ["reg", "tryit", "rehearse", "prod"],
        scene: (s) => { s.ents.tryit = tryit; s.ents.rehearse = rehearse; s.ents.prod = prod; s.ents.customers = customers; s.ents.box = box(9); s.links.d1 = L("reg", "tryit", { style: "dashed" }); s.links.d2 = L("reg", "rehearse", { style: "dashed" }); s.links.d3 = L("reg", "prod", { label: "deploy", labelAt: 0.55 }); s.links.c = L("customers", "prod", { heads: "both" }); s.flows = [{ route: ["d1"], kind: "res", label: "1.4", rate: 0.3 }, { route: ["d2"], kind: "res", label: "1.4", rate: 0.3 }, { route: ["d3"], kind: "res", label: "1.4", rate: 0.3, back: "res", backLabel: "1.3" }, { route: ["c"], kind: "req", bounce: true, rate: 0.5 }]; return s; },
      },
      {
        short: "File, keys, alarms", chapter: "solution", title: "Servers from a file, keys in a cabinet, alarms on the till",
        body: ["The servers, networks and databases are described in a file, <b>infrastructure as code</b>, so every copy is built the same way every time.", "Passwords and keys live in a <b>secrets store</b>, handed over when the software runs, never written in the code. <b>Monitoring</b> gives numbers, records and alarms, so problems are seen in minutes."],
        table: { head: ["Part", "In the bakery"], rows: [["Infrastructure as code", "the floor plan every branch is built from"], ["Secrets store", "the key cabinet"], ["Monitoring", "the till, and the complaints book"]] },
        changes: ["+ Servers file builds all three copies", "+ Secrets store hands production its keys", "+ Monitoring watches production"],
        metrics: { parts: { v: 12, tone: "green" }, last: "monitoring" },
        focus: ["iac", "prod", "secrets", "monitor"],
        scene: (s) => { s.ents.iac = iac; s.ents.secrets = secrets; s.ents.monitor = Object.assign({}, monitor, { tags: [{ text: "seen in minutes", tone: "green" }] }); s.ents.box = box(12); s.links.i1 = L("iac", "tryit", { style: "dashed" }); s.links.i2 = L("iac", "rehearse", { style: "dashed" }); s.links.i3 = L("iac", "prod", { style: "dashed" }); s.links.k = L("secrets", "prod", { style: "dashed" }); s.links.m = L("prod", "monitor"); s.flows = [{ route: ["c"], kind: "req", bounce: true, rate: 0.5 }, { route: ["k"], kind: "msg", rate: 0.25 }, { route: ["m"], kind: "ping", rate: 0.6 }, { route: ["i3"], kind: "write", rate: 0.2 }]; return s; },
      },
      {
        short: "CI, CD, IaC", chapter: "concept", title: "Three abbreviations, pinned on the parts",
        body: ["<b>CI</b>, continuous integration: everyone's changes are merged into the main copy every day, and a machine builds and tests each one. <b>IaC</b> is infrastructure as code: the servers come from a file.", "<b>CD</b>, continuous delivery: every change that passes is packaged and ready to release at the press of a button. Continuous deployment goes one step further and removes the button."],
        table: { head: ["Short", "Means", "Pinned on"], rows: [["CI", "continuous integration", "the pipeline"], ["CD", "continuous delivery", "the shelf and the van"], ["IaC", "infrastructure as code", "the servers file"]] },
        metrics: { parts: { v: 12, tone: "green" }, last: null },
        scene: (s) => { s.ents.pipe = Object.assign({}, pipe, { lit: ["ok", "ok", "ok"], tags: [{ text: "CI", tone: "blue" }] }); s.ents.reg = Object.assign({}, reg, { tags: [{ text: "CD", tone: "green" }] }); s.ents.iac = Object.assign({}, iac, { tags: [{ text: "IaC", tone: "amber" }] }); s.ents.monitor = monitor; s.flows = [{ route: ["a"], kind: "write", rate: 0.3 }, { route: ["p", "r"], kind: "res", label: "1.4", rate: 0.35 }, { route: ["d3"], kind: "res", label: "1.4", rate: 0.3 }, { route: ["c"], kind: "req", bounce: true, rate: 0.5 }]; return s; },
      },
      {
        short: "One team", chapter: "insight", title: "Why Dev and Ops: the wall in the middle",
        body: ["<b>Developers</b> were paid to change things. <b>Operations</b> were paid to keep things stable. Each change was thrown over a wall between them, and each side blamed the other when it broke.", "The fix was not a tool. It was <b>one team that owns the change</b> from the keyboard to the customer, with these parts taking the drudgery out of the middle."],
        pair: [{ title: "Before", text: "two teams, a wall between them, and blame when it broke", tone: "red" }, { title: "After", text: "one team owns the change, from the keyboard to the customer", tone: "green" }],
        metrics: { parts: { v: 12, tone: "green" }, last: null },
        scene: (s) => { s.ents.pipe = Object.assign({}, pipe, { lit: ["ok", "ok", "ok"] }); s.ents.reg = reg; s.ents.iac = iac; s.links.wall = { from: [-6.5, 9.5], to: [16.5, -13.5], heads: "none", style: "off", label: "the old wall", labelAt: 0.2 }; s.links.team = { from: "asha", to: "customers", heads: "none", style: "green", via: [[-10, -16]], label: "one team, keyboard to customer", labelAt: 0.5 }; s.flows = [{ route: ["a"], kind: "write", rate: 0.3 }, { route: ["d3"], kind: "res", label: "1.4", rate: 0.3 }, { route: ["c"], kind: "req", bounce: true, rate: 0.5 }]; return s; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A <b>repository</b> and <b>pull requests</b>: no change lost, none joins unread.", "A <b>pipeline</b> builds on a <b>clean machine</b> and runs <b>tests</b> on every change.", "One <b>package</b>, numbered, on the <b>registry</b> shelf, deployed to three <b>environments</b> with the way back kept.", "<b>Infrastructure as code</b>, a <b>secrets store</b> and <b>monitoring</b> close the last three gaps.", "<b>CI</b>, <b>CD</b> and <b>IaC</b> name the habits. <b>One team</b> owns the change from keyboard to customer."],
        callout: { kind: "next", text: "The next tab follows one change through the build and test stages, minute by minute." },
        metrics: { parts: { v: 12, tone: "green" }, last: null },
        frame: "all",
        scene: (s) => { delete s.links.wall; delete s.links.team.label; return s; },
      },
    ],
    page: "devops", pane: "dparts",
  };
})();
