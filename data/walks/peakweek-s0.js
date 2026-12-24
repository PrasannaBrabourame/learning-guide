/* Walkthrough on the S0 tab: twelve minutes before the build, five things go on the bench, the
   two data files meet on leg_id, and every skipped habit comes back later as rework, larger. */
(window.WALKS = window.WALKS || {})["peakweek-s0"] = (function () {
  const you = { type: "person", x: -6, y: 7, s: 1.3, label: "You" };
  const console0 = { type: "device", x: -11, y: -1, screen: "slate", label: "The cloud console" };
  const coder = { type: "block", x: 0, y: 0, s: 1.3, glyph: "code", tint: "orange", label: "The coding agent" };
  const docs = { type: "doc", x: -2, y: -10, pile: 3, lines: 5, label: "Current docs" };
  const plan = { type: "doc", x: -1, y: 11, lines: 6, tint: "amber", s: 1.15, label: "plan.md" };
  const cli = { type: "rack", x: 10, y: -3, n: 4, s: 1.15, tint: "slate", label: "agents-cli", lit: ["off", "off", "off", "off"] };
  const netplan = { type: "doc", x: 14, y: 3, pile: 3, lines: 5, tint: "blue", s: 1.15, label: "Network plan", tags: [{ text: "what should happen", tone: "blue" }] };
  const feed = { type: "db", x: 8, y: 10, tint: "rose", s: 1.1, label: "Depot-status feed", tags: [{ text: "what is happening", tone: "red" }] };
  /* the seven runs the join looks at tonight, in time order: 20:45 runs, two cancelled, four late */
  const runs = { type: "cells", x: 21, y: 12, n: 7, cols: 7, s: 1.35, label: "Tonight's runs, matched on leg_id",
    fill: ["green", "red", "red", "amber", "amber", "amber", "amber"], glyphs: ["ok", "x", "x", "45", "30", "15", "15"],
    tags: [{ text: "20:45: no row, running", tone: "green", dx: -58, dy: -26 }] };
  const g = (w, tint, text) => ({ w, tint, text });
  const blue = () => g(1, "blue", "");
  const strip = { x: 6, y: 17, type: "timeline", unit: 0.62 };
  const build = Object.assign({}, strip, { label: "The build, ten minutes a slice",
    segs: [blue(), blue(), blue(), blue(), blue(), blue(), blue(), blue(), blue(), g(2.2, "red", "+22"), g(2, "red", "+20"), g(2.5, "red", "+25"), g(1.4, "red", "+14"), g(1.6, "red", "+16")],
    tags: [{ text: "90 minutes becomes 187", tone: "red" }] });
  const onPlan = Object.assign({}, strip, { label: "S0, then the build, ten minutes a slice",
    segs: [g(1.2, "green", "S0"), blue(), blue(), blue(), blue(), blue(), blue(), blue(), blue(), blue()], tags: [{ text: "on plan", tone: "green" }] });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const base = { ents: { you, console0, coder }, links: { ask: L("you", "coder", { heads: "end" }) }, flows: [] };
  return {
    title: "Twelve minutes of groundwork, before anything is built",
    summary: "Nothing gets built in S0. In twelve minutes five things go on the bench: current docs for the coding agent, plan.md, the tools checked, the data and a before shot of the empty console. Then the two data files meet on leg_id, and each skipped habit comes back later, larger.",
    plain: "S0 builds nothing. In twelve minutes it puts five things in place. The coding agent can read current documentation, and a shared checklist called plan.md exists. The tools are installed and checked, the data is downloaded, and there is a screenshot of the empty console. Each one stops a specific failure later. Skip any of them and it comes back as rework, larger than the minutes it saved.",
    reallife: "Laying out the bench before building flat-pack furniture. The instructions open at page one, the right screwdriver to hand, every bag of screws counted, and a photo of the empty room. It feels like not building. Skipping it is how you find the missing screw with the wardrobe half up.",
    startby: "Press Next to put the five things on the bench one at a time. Watch the coding agent's links, the four lights on the agents-cli rack and, near the end, the strip of time. Arrow keys work too.",
    terms: [
      ["groundwork", "the setup done before any building: tools checked, data downloaded, a checklist written"],
      ["coding agent", "an AI program that writes and runs the code for you, one prompt at a time"],
      ["prompt", "an instruction you type to the coding agent in plain English"],
      ["console", "the cloud's website, where you see and manage what you have built"],
      ["docs", "short for documentation: the official written guide to a product's commands"],
      ["Developer Knowledge MCP", "an MCP server, a standard plug-in that lets the coding agent read Google Cloud's actual documentation"],
      ["MCP", "Model Context Protocol, a standard way to plug extra sources and tools into an AI program"],
      ["API", "a defined way for one program to ask another for something; the cloud's commands are one"],
      ["training data", "the text a model learnt from, which stops at a date and goes out of date"],
      ["plan.md", "a plain text file holding the build plan as a checklist, each step tagged as the coding agent's or yours"],
      ["(agy) and (user)", "the tags in plan.md: (agy) marks a step for the coding agent, (user) marks one for you"],
      ["Cloud Shell", "the cloud's command line in a browser tab; it drops after about 20 idle minutes"],
      ["agents-cli", "the command-line tool this lab builds with; its setup installs four skills"],
      ["skill", "a packaged set of instructions the coding agent can use for one job"],
      ["scaffold", "generate the starting project, with every file in its standard place"],
      ["deploy", "put the agent on a cloud service so it runs without your laptop"],
      ["eval", "short for evaluation: scoring the agent's answers against test cases"],
      ["publish", "list the agent in the company chat app so colleagues can find it"],
      ["network plan", "the routing plan files: every depot, leg and route that should run tonight"],
      ["depot-status feed", "the live file of failures: which runs are cancelled or delayed, and why"],
      ["mirror", "a second copy of the data to download if the live feed is down"],
      ["leg_id", "the identifier for one scheduled run, or leg, shared by both data files"],
      ["join", "matching rows from two files by a shared key, here leg_id"],
      ["failure window", "the hours the broken sorter affects tonight: 22:00 to 02:30"],
      ["false positive", "flagging a problem that is not there, such as calling a running service cancelled"],
      ["credentials", "the secret that proves you may use something"],
      ["rework", "building it twice because the first version was built on a wrong assumption"],
      ["cloud console", "the provider’s web page for configuring cloud projects and services"],
    ],
    metrics: [{ k: "done", label: "In place" }, { k: "build", label: "The build" }],
    legend: [{ kind: "req", label: "a prompt you send" }, { kind: "write", label: "a tick in plan.md" }, { kind: "ping", label: "a leg_id matched" }, { kind: "bad", label: "a cancelled run" }],
    goals: [
      { text: "Why the coding agent needs current docs before it writes anything", step: 2 },
      { text: "How plan.md turns a keen agent into one step at a time", step: 3 },
      { text: "The five things S0 puts in place, and the failure each one prevents", step: 5 },
      { text: "Why the join on leg_id needs a case where nothing is wrong", step: 6 },
      { text: "What each skipped habit costs later", step: 7 },
    ],
    steps: [
      {
        short: "The bench", chapter: "concept", title: "Twelve minutes, and nothing gets built",
        body: ["S0 is the <b>groundwork</b>: twelve minutes before a ninety-minute build. You, a <b>coding agent</b> that will write the code, and a cloud console with nothing in it yet.", "Five things go on the bench. Each one exists to stop a <b>specific failure</b> later."],
        table: { head: ["S0 puts in place", "The failure it prevents"], rows: [["Current docs for the coding agent", "guessed commands, trial and error"], ["plan.md, every step tagged", "the agent running ahead"], ["agents-cli, checked", "a missing tool halfway through S2"], ["The data", "an agent with tools and nothing to read"], ["A before shot of the console", "nothing technical: finishing means something"]] },
        metrics: { done: "0 of 5", build: "90 minutes planned" },
        focus: ["you", "coder", "console0"],
        scene: base,
      },
      {
        short: "Docs", chapter: "technique", title: "1 · Give the coding agent the current docs",
        body: ["Plug in the <b>Developer Knowledge MCP</b>: a standard plug-in that lets the coding agent read Google Cloud's actual documentation before it writes a command.", "It looks the most skippable and is not. Without it the agent writes <b>plausible</b> commands from its training data, and this cloud is new enough that plausible and correct have drifted apart."],
        pair: [{ title: "Without it", text: "The agent remembers an API. Plausible commands, then trial-and-error spirals in later stages.", tone: "red" }, { title: "With it", text: "The agent knows the API. It reads the current page first.", tone: "green" }],
        changes: ["+ A plug-in to the current docs"],
        metrics: { done: "1 of 5", build: "90 minutes planned" },
        focus: ["coder", "docs"],
        scene: (s) => { s.ents.docs = docs; s.links.mcp = L("docs", "coder", { label: "MCP", labelAt: 0.5 }); s.flows = [{ route: ["mcp"], kind: "msg", label: "docs", rate: 0.45 }]; return s; },
      },
      {
        short: "plan.md", chapter: "technique", title: "2 · The brief, and plan.md as a gate",
        body: ["Give the coding agent the scenario as context, plus <b>plan.md</b>: a checklist of every module and step, each tagged <code>(agy)</code> for the agent or <code>(user)</code> for you.", "The rule that matters: do one step only when a prompt starts <code>Stage 1 Step 1:</code>, and <b>tick the file before replying</b>. When Cloud Shell drops after about 20 idle minutes, plan.md is still on disk and the agent knows where it was."],
        pair: [{ title: "No tags, no gate", text: "It builds, deploys untested and writes evals unasked: 2 wasted deploys, about 20 minutes lost, state unknown.", tone: "red" }, { title: "plan.md as a gate", text: "1 deploy, no rework, and the state is on disk.", tone: "green" }],
        callout: { kind: "idea", text: "A plan the agent writes and ignores is decoration. A plan it must edit before answering is a gate." },
        changes: ["+ plan.md, every step tagged (agy) or (user)"],
        metrics: { done: "2 of 5", build: "90 minutes planned" },
        focus: ["you", "coder", "plan"],
        scene: (s) => { delete s.links.mcp.label; s.ents.plan = Object.assign({}, plan, { tags: [{ text: "(agy) or (user)", tone: "amber" }] }); s.links.tick = L("coder", "plan", { heads: "end" });
          s.flows = [{ route: ["ask"], kind: "req", label: "Stage 1 Step 1", rate: 0.3, speed: 40 }, { route: ["tick"], kind: "write", label: "tick", rate: 0.3, speed: 40 }]; return s; },
      },
      {
        short: "Cockpit", chapter: "technique", title: "3 · Check the cockpit: four skills, installed",
        body: ["<code>agents-cli setup</code> installs <b>four skills</b> the coding agent will use later: scaffold, deploy, eval and publish. Each light on the rack is one skill.", "Checking now is cheap. Finding out halfway through S2 that the tool you are about to use is <b>not installed</b> is not."],
        table: { head: ["Skill", "Its job"], rows: [["scaffold", "start the project in its standard shape"], ["deploy", "put the agent in the cloud"], ["eval", "score the agent's answers"], ["publish", "list it in the company chat app"]] },
        changes: ["+ agents-cli: 4 skills, all lit"],
        metrics: { done: "3 of 5", build: "90 minutes planned" },
        focus: ["coder", "cli"],
        scene: (s) => { delete s.ents.plan.tags; s.ents.cli = Object.assign({}, cli, { lit: ["ok", "ok", "ok", "ok"], tags: [{ text: "4 skills", tone: "green" }] }); s.links.setup = L("coder", "cli", { label: "setup" });
          s.flows = [{ route: ["setup"], kind: "msg", rate: 0.5 }]; return s; },
      },
      {
        short: "Data", chapter: "technique", title: "4 and 5 · Download the data, then take the before shot",
        body: ["Two files. The <b>network plan</b>, a bundle of routing plan files, says what should happen tonight. The <b>depot-status feed</b> says what is happening: every cancelled or delayed run. If the live feed is down, there is a mirror to download instead.", "Without them you have an agent with tools and nothing to read. Last, the before shot: two browser tabs on the <b>empty console</b>, left open, so finishing means something."],
        changes: ["+ The network plan", "+ The depot-status feed, with a mirror", "+ Two tabs on the empty console, left open"],
        metrics: { done: "5 of 5", build: "90 minutes planned" },
        focus: ["netplan", "feed"],
        scene: (s) => { delete s.ents.cli.tags; delete s.links.setup; s.ents.netplan = netplan; s.ents.feed = feed;
          s.ents.console0 = Object.assign({}, console0, { tags: [{ text: "before", tone: "amber" }] }); s.flows = []; return s; },
      },
      {
        short: "The join", chapter: "how", title: "Why the data comes first: the join on leg_id",
        body: ["The two files only mean something together. Match them row by row on <b>leg_id</b>, the identifier of one run. Where the plan says a run goes and the feed says it does not, there is something to tell the customer.", "Then look at the run that is <b>not</b> in the feed. The 20:45 to Bristol leaves before the failure window opens, so it is running normally."],
        table: { head: ["Run", "The feed says", "So the answer is"], rows: [["23:05 to Bristol", "cancelled", "find a way round"], ["23:40 to Bristol", "delayed 45 min", "new cutoff about 00:25"], ["20:45 to Bristol", "no row", "running normally"]] },
        callout: { kind: "warn", text: "Always include a case where nothing is wrong. Saying the 20:45 is affected because Coventry is disrupted is a false positive, and it holds back a parcel that would have gone." },
        metrics: { done: "5 of 5", build: "90 minutes planned" },
        focus: ["netplan", "feed", "runs"],
        scene: (s) => { delete s.ents.console0.tags; s.ents.feed = Object.assign({}, feed); s.ents.runs = runs;
          s.links.j1 = L("netplan", "runs", { label: "join on leg_id", labelAt: 0.45 }); s.links.j2 = L("feed", "runs");
          s.flows = [{ route: ["j1"], kind: "ping", label: "L-4425", rate: 0.3, speed: 30 }, { route: ["j2"], kind: "bad", label: "cancelled", rate: 0.3, speed: 30 }]; return s; },
      },
      {
        short: "Skip it?", chapter: "tradeoff", title: "Every skipped minute comes back larger",
        body: ["Price the groundwork. Each habit below costs two to four minutes now; skipped, it comes back as <b>rework</b> later. Skip all five and the ninety-minute build takes <b>187</b>.", "Four minutes reading the data buys back twenty-two, because a wrong guess about the data is not a bug. It is a <b>different design</b>."],
        table: { head: ["Habit", "Now", "Later, if skipped"], rows: [["Get the data in front of you", "4 min", "+22 min"], ["Check the credentials work", "2 min", "+20 min"], ["Write down what you are not doing", "2 min", "+25 min"], ["Decide the answer's shape", "2 min", "+14 min"], ["Prove the empty agent runs", "2 min", "+16 min"]] },
        callout: { kind: "tip", text: "The one people always cut is proving the empty agent runs. It decides whether your first real failure takes two minutes or twenty." },
        changes: ["- 12 minutes of groundwork saved", "+ 97 minutes of rework, found late"],
        metrics: { done: "skipped", build: { v: "187 minutes", tone: "red" } },
        focus: ["build"],
        scene: (s) => { s.ents.build = build; s.flows = []; return s; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["<b>S0 builds nothing</b>: twelve minutes that decide whether the next ninety work.", "The coding agent reads <b>current docs</b> through an MCP plug-in, so it knows the commands instead of remembering them.", "<b>plan.md</b> tags every step and gates it: one step per prompt, ticked before the reply.", "<b>agents-cli</b> is checked, the two data files are down, and the empty console is on screen.", "The files meet on <b>leg_id</b>, including the run that is fine. Skipped groundwork comes back as rework, larger."],
        metrics: { done: "5 of 5", build: { v: "90 minutes planned", tone: "green" } },
        frame: "all",
        scene: (s) => { delete s.ents.build; s.ents.onPlan = onPlan; for (const k of ["netplan", "feed", "runs"]) delete s.ents[k].tags; delete s.links.j1.label; s.flows = []; return s; },
      },
    ],
  };
})();
