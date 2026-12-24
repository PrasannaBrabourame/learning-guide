/* Walkthrough on the Build and test tab: one morning's changes through a five-stage pipeline on a clean
   machine, each stopped where it breaks, then the test suite turned the right way up. */
(window.WALKS = window.WALKS || {})["devops-dci"] = (function () {
  const you = { type: "person", x: -15, y: -1, label: "You", tint: "sand" };
  const laptop = { type: "device", x: -12, y: -8, label: "Your laptop", screen: "violet" };
  const mate = { type: "person", x: -4, y: -18, label: "Colleague", tint: "sand" };
  const repo = { type: "db", x: -4, y: -8, label: "Repository", tint: "violet" };
  const machine = { type: "zone", x: -3.5, y: -3.5, w: 33, d: 7, label: "Clean machine, every run", tint: "teal", labelAt: "left" };
  /* the five stages, each with how long it takes printed on top */
  const stage = (x, label, glyph) => ({ type: "block", x, y: 0, label, glyph, tint: "blue", s: 0.75 });
  const ST = { check: stage(0, "Check", "20 s"), build: stage(6.5, "Build", "2 min"), test: stage(13, "Test", "4 min"), scan: stage(19.5, "Scan", "1 min"), pack: stage(26, "Package", "40 s") };
  const reg = { type: "db", x: 26, y: -12, label: "Registry", tint: "teal" };
  const file = { type: "doc", x: 6, y: -12, lines: 4, label: "Pipeline file", tint: "amber", s: 1.05 };
  const secrets = { type: "block", x: 25, y: 11, label: "Secrets store", glyph: "keys", tint: "rose", s: 0.75 };
  const prod = { type: "rack", x: 34, y: -4, n: 2, label: "Production", tint: "green", s: 1.0, lit: ["ok", "ok"] };
  /* the test suite: top layer first; an upside-down suite is wide at the top */
  const suite = (items) => ({ type: "layers", x: 12, y: 20, items, size: 56, label: "Test pyramid" });
  /* one run's minutes as a strip, one slice per kind of test, 30 seconds to a unit; it starts at the same place every run */
  const run = (segs, label, tags) => { const len = segs.reduce((a, g) => a + g.w, 0) * 0.35 * 1.4; return { type: "timeline", x: -1.9 + len / 2, y: 14, unit: 0.35, s: 1.4, segs, label, tags }; };
  const L = (from, to, extra) => Object.assign({ from, to, heads: "end" }, extra);
  const LINKS = { push: L("laptop", "repo"), c1: L("repo", "check"), c2: L("check", "build"), c3: L("build", "test"), c4: L("test", "scan"), c5: L("scan", "pack"), c6: L("pack", "reg") };
  const ORDER = ["check", "build", "test", "scan", "pack"];
  /* the floor with every stage; mark: { id: { state, tags } } */
  const floor = (mark, extra) => {
    const ents = { you, laptop, mate, repo, machine, reg };
    for (const id of ORDER) ents[id] = Object.assign({}, ST[id], (mark && mark[id]) || {});
    const s = { ents, links: Object.assign({ m: L("mate", "repo") }, LINKS), flows: [] };
    if (extra) extra(s);
    return s;
  };
  const stop = (text) => ({ state: "hot", tags: [{ text, tone: "red", dx: 30 }] });
  const dim = { state: "dim" };
  return {
    title: "Build and test: a verdict within minutes of every save",
    summary: "Follow one morning's changes through a pipeline that starts on every push. A clean machine checks, builds, tests, scans and packages each change, and stops the bad ones within minutes. Then spend the pipeline's ten minutes on the right tests.",
    plain: "continuous integration, CI for short, is two habits. Everyone merges small changes into the main copy every day. And a machine reacts to every saved change. It fetches the code onto a clean computer, builds it, runs the tests and reports back in minutes. A change that fails goes no further, and its author hears while they still remember writing it.",
    reallife: "A test kitchen tries every changed recipe the moment it is handed in. It reads it, bakes it, tastes it, checks the ingredients against the recall list and boxes it. A recipe with salt where the sugar should be never reaches the box, and the baker hears before lunch.",
    startby: "Press Next and follow each change down the five stages. A red stage is where a change stopped, and the tiles at the top say how soon you knew. Arrow keys work too.",
    terms: [
      ["CI", "continuous integration: small changes merged every day, and a machine that builds and tests each one"],
      ["main copy", "the version of the code everyone shares and releases from"],
      ["push", "send your saved changes from your laptop to the shared repository"],
      ["repository", "the shared store of the code and every change ever made to it"],
      ["pipeline", "the automatic path a change travels: build, test, package, put on the servers"],
      ["clean machine", "a computer that starts empty every run, so nothing left on a laptop can make a build pass"],
      ["stage", "one step of the pipeline; the next one starts only when this one passes"],
      ["check", "the first stage: style, slips and passwords pasted into the code"],
      ["build", "turn the code people write into something a computer can run"],
      ["automated test", "a small program that checks the software still does what it should"],
      ["scan", "compare every library the app uses against a public list of known security holes"],
      ["library", "ready-made code written by somebody else that the app builds on"],
      ["package", "the sealed, numbered result of the build"],
      ["registry", "the shelf packages are kept on by version"],
      ["shop:1.4", "a package name and its version number"],
      ["history", "the repository's record of every change; what goes in stays readable for good"],
      ["secrets store", "the locked place passwords and keys are kept, handed to the pipeline when it runs"],
      ["pipeline file", "the short file in the repository that says what the pipeline does"],
      ["on", "the line that says what starts the pipeline, such as a push"],
      ["job", "a group of steps the pipeline runs on one clean machine"],
      ["step", "one command inside a job"],
      ["needs", "the line that makes one job wait until another has passed"],
      ["secrets", "the line that hands a password to the pipeline when it runs, never written in the file"],
      ["environment", "where a job deploys to, such as production, and who must approve first"],
      ["production", "the real system, the one customers use"],
      ["unit test", "a check on one small piece of code by itself; hundreds run in a minute"],
      ["integration test", "a check that two or three pieces work together, such as the code and its database"],
      ["end-to-end test", "a check that drives the whole system the way a customer would, through a real browser"],
      ["false alarm", "a failed run with no real bug behind it"],
      ["wiring bug", "two pieces that each work alone but do not fit together"],
      ["test pyramid", "the shape to aim for: many fast small tests at the bottom, fewer in the middle, a handful of slow ones on top"],
    ],
    metrics: [{ k: "stop", label: "Stopped at" }, { k: "knew", label: "You knew after" }, { k: "caught", label: "Bugs caught" }, { k: "wolf", label: "Runs failing for no reason" }],
    legend: [{ kind: "write", label: "a small change" }, { kind: "heavy", label: "weeks of changes at once" }, { kind: "req", label: "a change moving through" }, { kind: "bad", label: "a change stopped, or the news coming back" }, { kind: "msg", label: "a password handed over" }, { kind: "slow", label: "a run that crawls" }],
    goals: [
      { text: "Name the two habits of continuous integration", step: 2 },
      { text: "Follow a change through the five stages", step: 3 },
      { text: "See how soon each kind of mistake is caught", step: 5 },
      { text: "Read the six ideas in a pipeline file", step: 6 },
      { text: "Spend ten minutes of tests on the right shape", step: 8 },
    ],
    steps: [
      {
        short: "Apart", chapter: "problem", title: "Weeks apart, then a collision",
        body: ["You and a colleague each work on your own copy for weeks. On merge day the two piles of changes <b>collide</b>, and nobody can tell which line broke the shop.", "Continuous integration, <b>CI</b> for short, is two habits that stop this."],
        metrics: { stop: null, knew: null, caught: null, wolf: null },
        focus: ["laptop", "mate", "repo"],
        scene: { ents: { you, laptop: Object.assign({}, laptop, { tags: [{ text: "weeks of changes", tone: "amber" }] }), mate: Object.assign({}, mate, { tags: [{ text: "weeks of changes", tone: "amber" }] }), repo: Object.assign({}, repo, { state: "hot", tags: [{ text: "collision", tone: "red" }] }) }, links: { push: L("laptop", "repo"), m: L("mate", "repo") }, flows: [{ route: ["push"], kind: "heavy", rate: 0.35 }, { route: ["m"], kind: "heavy", rate: 0.35 }] },
      },
      {
        short: "Two habits", chapter: "concept", title: "Small changes every day, and a machine that answers every save",
        body: ["Habit one: everyone merges <b>small changes</b> into the main copy every day. Habit two: a <b>machine reacts to every saved change</b>. It fetches the code onto a clean computer, builds it, runs the tests and reports back in minutes.", "Why a clean computer? A laptop collects years of installed tools and half-finished experiments. Software that builds there may build nowhere else."],
        pair: [{ title: "Your laptop", text: "years of installed tools and unfinished experiments", tone: "amber" }, { title: "A clean machine", text: "empty at the start of every run, so if it builds there, it builds", tone: "green" }],
        metrics: { stop: null, knew: null, caught: null, wolf: null },
        focus: ["laptop", "repo", "check", "build"],
        scene: floor({ build: dim, test: dim, scan: dim, pack: dim }, (s) => { s.ents.laptop = Object.assign({}, laptop, { tags: [{ text: "years of tools", tone: "amber" }] }); s.flows = [{ route: ["push"], kind: "write", rate: 0.5 }, { route: ["m"], kind: "write", rate: 0.4 }, { route: ["c1"], kind: "req", rate: 0.5 }]; }),
      },
      {
        short: "Eight minutes", chapter: "how", title: "Five stages: a good change is on the shelf in eight minutes",
        body: ["You add a discount code box and push. Each <b>stage</b> starts only when the one before it passes: check, build, test, scan, package.", "Eight minutes after you pressed save, all five have passed and <b>package shop:1.4</b> is on the registry shelf. You did nothing but write the change."],
        table: { head: ["Stage", "Checks", "Takes"], rows: [["Check", "style, slips, pasted passwords", "20 s"], ["Build", "on a clean machine", "2 min"], ["Test", "313 automated tests", "4 min"], ["Scan", "libraries against known holes", "1 min"], ["Package", "seal, number, shelve", "40 s"]] },
        metrics: { stop: { v: "nowhere", tone: "green" }, knew: "8 min", caught: null, wolf: null },
        scene: floor({}, (s) => { s.ents.reg = Object.assign({}, reg, { tags: [{ text: "shop:1.4", tone: "green" }] }); s.flows = [{ route: ["push", "c1", "c2", "c3", "c4", "c5", "c6"], kind: "req", label: "change", rate: 0.3 }, { route: ["m"], kind: "write", rate: 0.25 }]; }),
      },
      {
        short: "A password", chapter: "technique", title: "A pasted password stops at the first stage, in 20 seconds",
        body: ["Next change: a database password pasted into the code. The <b>check</b> stage stops it after 20 seconds, because line 12 looks like a password.", "Move it to the secrets store, and <b>change the password too</b>. It has already left your laptop, and the history keeps it."],
        pair: [{ title: "With the pipeline", text: "you knew 20 seconds after you pushed", tone: "green" }, { title: "With no pipeline", text: "when a stranger found it in the history, or never", tone: "red" }],
        metrics: { stop: { v: "Check", tone: "red" }, knew: { v: "20 s", tone: "green" }, caught: null, wolf: null },
        focus: ["laptop", "repo", "check"],
        scene: floor({ check: stop("looks like a password"), build: dim, test: dim, scan: dim, pack: dim }, (s) => { s.flows = [{ route: ["push", "c1"], kind: "bad", rate: 0.45, fail: 0.96 }, { route: ["push", "c1"], kind: "bad", label: "failed", reverse: true, rate: 0.3 }]; }),
      },
      {
        short: "Three stops", chapter: "technique", title: "Build, test and scan each stop a different mistake",
        body: ["A missing bracket stops at <b>build</b>. It ran on your laptop only because an older copy of the file was still lying there. A discount applied twice stops at <b>test</b>, and a date library with a known hole stops at <b>scan</b>.", "Each author hears within minutes, while they still remember writing the change. With no pipeline, the bracket would have surfaced tomorrow morning, when nothing would start for a colleague."],
        table: { head: ["Change", "Stopped at", "Knew after"], rows: [["A missing bracket", "Build", "2.3 min"], ["Discount applied twice", "Test", "6.3 min"], ["Library with a known hole", "Scan", "7.3 min"]] },
        callout: { kind: "warn", text: "Not every red run is your fault. A good change once failed at Package because the pipeline's own registry key had expired. The pipeline needed a new key." },
        metrics: { stop: { v: "Build, Test, Scan", tone: "red" }, knew: "2.3 to 7.3 min", caught: null, wolf: null },
        focus: ["build", "test", "scan"],
        scene: floor({ build: stop("missing bracket"), test: stop("discount twice"), scan: stop("known hole"), pack: dim }, (s) => { s.flows = [{ route: ["c1", "c2"], kind: "bad", rate: 0.3, fail: 0.97 }, { route: ["c1", "c2", "c3"], kind: "bad", rate: 0.25, fail: 0.98 }, { route: ["c1", "c2", "c3", "c4"], kind: "bad", rate: 0.2, fail: 0.98 }]; }),
      },
      {
        short: "The file", chapter: "technique", title: "The pipeline file: six ideas, spelt a little differently by every tool",
        body: ["The whole pipeline is one short file in the repository. <b>on</b> says what starts it: a push. A <b>job</b> is a group of steps on one clean machine, and a <b>step</b> is one command.", "The <b>needs</b> line says which job must pass first. The <b>secrets</b> line hands over a password without writing it in the file. The <b>environment</b> line names where it deploys, and who must approve."],
        table: { head: ["Line in the file", "Says"], rows: [["on: push", "what starts it"], ["job, step", "one clean machine; one command"], ["needs", "the job to pass first"], ["secrets", "a password kept out of the file"], ["environment", "where it goes; who approves"]] },
        metrics: { stop: null, knew: null, caught: null, wolf: null },
        scene: floor({}, (s) => { s.ents.file = file; s.ents.secrets = secrets; s.ents.prod = Object.assign({}, prod, { tags: [{ text: "a person approves", tone: "amber" }] }); s.ents.reg = Object.assign({}, reg, { tags: [{ text: "shop:1.4", tone: "green" }] }); s.links.f = L("file", "repo", { style: "dashed" }); s.links.c1 = L("repo", "check", { label: "on: push", labelAt: 0.45 }); s.links.c5 = L("scan", "pack", { label: "needs" }); s.links.k = L("secrets", "pack", { style: "dashed", label: "secrets" }); s.links.e = L("reg", "prod", { label: "environment" }); s.flows = [{ route: ["push", "c1", "c2", "c3", "c4", "c5", "c6"], kind: "req", rate: 0.25 }, { route: ["k"], kind: "msg", rate: 0.3 }, { route: ["e"], kind: "req", rate: 0.2 }]; }),
      },
      {
        short: "Drift", chapter: "tradeoff", title: "Three kinds of test, and where the minutes go",
        body: ["A <b>unit test</b> checks one small piece of code in a tenth of a second. An <b>integration test</b> checks that two or three pieces work together, in 2 seconds. An <b>end-to-end test</b> drives the whole system like a customer, in 30 seconds.", "Many teams drift into 100 unit, 10 integration and 30 end-to-end tests. The end-to-end tests eat 15 of the 15.5 minutes: the amber slice of the strip. The run catches 47% of bugs."],
        table: { head: ["Kind", "One takes", "In this suite"], rows: [["Unit", "0.1 s", "100"], ["Integration", "2 s", "10"], ["End-to-end", "30 s", "30"]] },
        callout: { kind: "warn", text: "It cries wolf: 46% of runs fail with no bug behind them. Soon a red run means nothing, and people press retry without reading it." },
        metrics: { stop: null, knew: null, caught: { v: "47%", tone: "red" }, wolf: { v: "46%", tone: "red" } },
        focus: ["run", "test"],
        scene: floor({ check: dim, build: dim, scan: dim, pack: dim }, (s) => { s.ents.run = run([{ w: 1 / 3, tint: "green" }, { w: 2 / 3, tint: "blue" }, { w: 30, tint: "amber", text: "end-to-end" }], "One run: 15.5 minutes", [{ text: "over the 10-minute budget", tone: "red", dy: -20 }]); s.flows = [{ route: ["c1", "c2", "c3"], kind: "slow", rate: 0.2 }]; }),
      },
      {
        short: "Pyramid", chapter: "solution", title: "Turn it the right way up",
        body: ["Drag end-to-end down to 5 and unit up to 1,500: 5.3 minutes, 73% caught. Now <b>wiring bugs</b>, two pieces that do not fit, are the weak spot. In the table, a mix reads unit, integration, end-to-end.", "Raise integration to 50: 6.7 minutes, <b>84% caught</b>, and only 12% of runs fail for no reason. Many fast tests at the bottom, a handful of slow ones on top: a <b>test pyramid</b>."],
        table: { head: ["Mix", "One run", "Caught"], rows: [["100, 10, 30", "15.5 min", "47%"], ["1,500, 10, 5", "5.3 min", "73%"], ["1,500, 50, 5", "6.7 min", "84%"]] },
        metrics: { stop: null, knew: null, caught: { v: "84%", tone: "green" }, wolf: { v: "12%", tone: "green" } },
        focus: ["suite", "run", "test"],
        scene: (s) => { s.ents.suite = suite([{ text: "5 end-to-end", tint: "amber" }, { text: "50 integration", tint: "blue" }, { text: "1,500 unit", tint: "green" }]); s.ents.run = run([{ w: 5, tint: "green" }, { w: 10 / 3, tint: "blue" }, { w: 5, tint: "amber" }], "One run: 6.7 minutes", [{ text: "inside the budget", tone: "green" }]); s.flows = [{ route: ["c1", "c2", "c3"], kind: "req", rate: 0.5 }]; return s; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["CI is two habits: <b>small changes</b> merged every day, and a <b>machine</b> that answers every save.", "The pipeline runs on a <b>clean machine</b>; each <b>stage</b> starts only when the one before passes.", "Each mistake stops at its own stage, <b>within minutes</b>, while its author still remembers it.", "One short <b>pipeline file</b>: on, job, step, needs, secrets, environment.", "Spend the minutes as a <b>pyramid</b>: many unit tests, some integration, a few end-to-end."],
        callout: { kind: "next", text: "The next tab takes the package off the shelf and puts it in front of customers, four different ways." },
        metrics: { stop: null, knew: null, caught: { v: "84%", tone: "green" }, wolf: { v: "12%", tone: "green" } },
        frame: "all",
        scene: (s) => { for (const id of ORDER) s.ents[id] = ST[id]; s.ents.reg = Object.assign({}, reg, { tags: [{ text: "shop:1.4", tone: "green" }] }); s.flows = [{ route: ["push", "c1", "c2", "c3", "c4", "c5", "c6"], kind: "req", rate: 0.3 }, { route: ["m"], kind: "write", rate: 0.3 }]; return s; },
      },
    ],
    page: "devops", pane: "dci",
  };
})();
