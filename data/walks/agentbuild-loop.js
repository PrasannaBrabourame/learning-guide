/* Walkthrough on The local loop tab: the expense agent goes from an empty folder to Cloud Run in nine
   commands, and the trace proves a $45 claim never touches the model while a $250 one pauses for a person. */
(window.WALKS = window.WALKS || {})["agentbuild-loop"] = (function () {
  const nine = { type: "cells", x: -14, y: -12, n: 9, cols: 9, fill: 0, tint: "green", s: 1.15, label: "The nine commands" };
  const folder = { type: "doc", x: -13, y: 1, pile: 4, lines: 5, label: "The project folder", tint: "paper", s: 1.3 };
  const agent = { type: "block", x: 0, y: 0, label: "The expense agent", glyph: "app", tint: "teal", s: 1.35 };
  const model = { type: "model", x: 0, y: -12, label: "The model", glyph: "AI", tint: "violet", s: 1.1 };
  const you = { type: "person", x: -2, y: 12, label: "You", tint: "sand", s: 1.2 };
  const trace = { type: "timeline", x: 11, y: 5, unit: 1.5, s: 1.15, label: "The trace", segs: [] };
  const cloud = { type: "block", x: 12, y: -10, label: "Cloud Run", glyph: "run", tint: "blue", s: 1.15 };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const T = (text, tone, dx, dy) => ({ text, tone, dx, dy });
  /* the nine slots: done ones green, the current one lit amber, the rest empty */
  const at = (done, now) => Array.from({ length: 9 }, (_, i) => (now.includes(i + 1) ? { t: "amber", state: "lit" } : i < done ? "green" : null));
  const seg = (w, tint, text) => ({ w, tint, text });
  return {
    title: "Nine commands from an empty folder to a deployed agent",
    summary: "Take the expense agent from an empty folder to Cloud Run with nine commands, and see what each one is for. The trace shows a $45 claim approved with no model call, and a $250 claim pausing for a person.",
    plain: "building an agent on your own laptop is a loop of nine commands: shape the project, install and check it, talk to it while watching what it does, record and grade test runs, then add a deploy target and ship it. Every command has a job, and skipping one causes a specific failure later. Because this agent is woken by events, not chat, the walk also shows how to fake an event and read the trace that proves it took the right path.",
    reallife: "A recipe where step three is \"preheat the oven\". Skip it and everything seems fine until the very end, when the cake is raw in the middle and nothing about it says why.",
    startby: "Press Next to run the first command and watch the tray of nine fill. Arrow keys work too.",
    terms: [
      ["agents-cli", "the command-line tool that runs each step of the loop: scaffold, install, lint, playground, run, eval, deploy"],
      ["CLI", "command-line interface: commands you type rather than buttons you click"],
      ["scaffold", "the generated starting shape of a project: its folders, settings and a placeholder agent"],
      ["dependency", "a code library the project needs; the project writes down exactly which version"],
      ["environment", "the set of installed libraries this project runs with, kept apart from other projects"],
      ["pyproject.toml", "the project's settings file, listing its dependencies"],
      ["uv.lock", "the file that pins the exact version of every dependency"],
      ["commit", "save a file into the project's shared history, so everyone gets the same copy"],
      [".env", "a local file of keys and passwords for your own laptop; it is never shared"],
      ["agent.py", "the file that holds the agent's code"],
      ["lint", "an automatic check for small mistakes, such as a bad import or messy formatting, before anything runs"],
      ["import", "a line that pulls a library into the code; if the library is missing, it fails"],
      ["tool", "a plain function the model can choose to call, such as one that looks up an order"],
      ["docstring", "the short description written at the top of a function; the model reads it to decide when to call the tool"],
      ["app object", "the one object, named exactly app, through which every other tool finds your agent"],
      ["model", "the AI that reads text and decides; here it judges how risky a claim is"],
      ["playground", "a local web page with a chat box on the left and the agent's trace on the right"],
      ["trace", "the recorded steps of one run: every tool call, what went in and what came back"],
      ["hot reload", "save the file and the next message runs the new code, with no restart"],
      ["ambient agent", "an agent woken by events in the background rather than by someone chatting to it"],
      ["event", "a message saying something happened, such as an expense claim arriving"],
      ["message broker", "the service that delivers events to whatever is listening for them"],
      ["trigger endpoint", "the address where the agent listens for events"],
      ["threshold", "the dollar amount that decides the route: under $100 is approved in code, $100 or more goes to the model"],
      ["route", "the path a claim takes through the agent: approve at once, or the model and then a person"],
      ["eval generate", "runs every test case and records the trace of each"],
      ["eval grade", "scores the recorded traces against the rubric; it never runs the agent again"],
      ["rubric", "the written marking guide a judge model scores against"],
      ["judge model", "a model that marks each recorded run against the rubric"],
      ["Google Cloud", "Google's cloud: rented computers and services, where the agent is deployed"],
      ["deploy target", "the place the agent will run once it leaves your laptop, such as Cloud Run"],
      ["container", "the agent packed up with everything it needs to run, so it runs the same anywhere"],
      ["Cloud Run", "Google Cloud's service that runs an app for you and gives it a web address"],
      ["Agent Runtime", "Google Cloud's managed home for running agents, the other deploy target"],
      ["SDK", "software development kit: the tools for working with a platform, here Google Cloud"],
      ["Terraform", "a tool that sets up cloud resources from files you write"],
      ["agents-cli scaffold", "the command that generates the starting project, with every file in its standard place"],
    ],
    metrics: [{ k: "cmd", label: "Command" }, { k: "where", label: "Runs on" }, { k: "model", label: "Model calls for $45" }],
    legend: [{ kind: "req", label: "a message or an event" }, { kind: "res", label: "a reply" }, { kind: "write", label: "files or records written" }, { kind: "msg", label: "read by a model" }, { kind: "heavy", label: "a model call" }],
    goals: [
      { text: "What the first three commands set up, and what skipping each one breaks", step: 2 },
      { text: "The two lines in agent.py that everything else depends on", step: 3 },
      { text: "How to test an agent nobody chats to", step: 5 },
      { text: "What the trace must show for a $45 claim and a $250 claim", step: 6 },
      { text: "How the agent moves off your laptop without losing work", step: 8 },
    ],
    steps: [
      {
        short: "Scaffold", chapter: "how", title: "scaffold create: a project shaped for everything after it",
        body: ["<code>agents-cli scaffold create ambient-expense-agent --prototype --yes</code> makes <b>the project folder</b>, shaped the way the playground, the evaluation and the deploy step expect.", "The starter agent is a placeholder with two sample tools, <b>weather and time</b>. You replace them with the expense logic."],
        table: { head: ["In the folder", "What it holds"], rows: [["app/", "your agent code, where you spend most of your time"], ["tests/", "the tests, from small checks to the evaluation"], ["pyproject.toml", "the dependencies"], ["uv.lock", "the pinned versions; commit this"]] },
        callout: { kind: "warn", text: "Skip it and you hand-roll a layout that the playground, the evaluation and the deploy targets cannot find." },
        metrics: { cmd: "1 of 9: scaffold", where: "your laptop", model: null },
        focus: ["nine", "folder", "agent"],
        scene: {
          ents: { nine: Object.assign({}, nine, { fill: at(0, [1]), tags: [T("1 of 9", "amber")] }), folder, agent: Object.assign({}, agent, { tags: [T("sample tool: time", "amber"), T("sample tool: weather", "amber")] }) },
          links: { f: L("folder", "agent", { style: "dashed" }) },
          flows: [{ route: ["f"], kind: "write", label: "starter files", rate: 0.35 }],
        },
      },
      {
        short: "Install, lint", chapter: "how", title: "install pins the versions; lint catches the boring mistakes",
        body: ["<code>agents-cli install</code> builds the environment with <b>exactly the versions</b> the project pins. Run it again every time you add or remove a dependency.", "<code>agents-cli lint</code> checks for <b>import errors</b> and messy formatting. Cheap and fast, and it runs before you waste a playground session."],
        pair: [{ title: "Skip install", text: "Imports fail when it runs, looking like code problems, not a missing package.", tone: "red" }, { title: "Skip lint", text: "Silent import failures and crashes in the playground that look like agent bugs.", tone: "red" }],
        metrics: { cmd: "2, 3 of 9: install, lint", where: "your laptop", model: null },
        focus: ["nine", "folder"],
        scene: (p) => {
          p.ents.nine = Object.assign({}, nine, { fill: at(1, [2, 3]), tags: [T("2 and 3 of 9", "amber")] });
          p.ents.folder = Object.assign({}, folder, { tags: [T("lint: clean", "green"), T("versions pinned", "green")] });
          p.flows = [];
          return p;
        },
      },
      {
        short: "agent.py", chapter: "technique", title: "The lines in agent.py that everything depends on",
        body: ["Each tool is a plain function with a <b>docstring</b>, and the model reads that docstring to decide when and how to call it. It is the highest-leverage text in the file.", "The <b>app</b> object must stay at the top level of the file, named exactly app. The playground, the eval runner and Agent Runtime all find your agent through it."],
        table: { head: ["Piece", "The detail that bites"], rows: [["Tool docstring", "how specific it is decides how reliably the tool gets used"], ["app", "rename it and every tool in the chain stops finding the agent"], ["Model name", "<code>gemini-flash-latest</code> moves; pin a version, or scores move with it"], [".env", "keys for local work; never commit it"]] },
        metrics: { cmd: "3 of 9 done", where: "your laptop", model: null },
        focus: ["agent", "model", "folder"],
        scene: (p) => {
          delete p.ents.folder.tags;
          p.ents.nine = Object.assign({}, nine, { fill: at(3, []) });
          p.ents.model = model;
          p.ents.agent = Object.assign({}, agent, { tags: [T("named exactly app", "amber"), T("docstring: when to use", "violet")] });
          p.links.m = L("agent", "model", { heads: "both" });
          p.flows = [{ route: ["m"], kind: "msg", label: "docstrings", rate: 0.3 }];
          return p;
        },
      },
      {
        short: "Playground", chapter: "how", title: "playground: watch what it actually did",
        body: ["<code>agents-cli playground</code> opens a local web page: chat on the left, the <b>trace</b> on the right. Every tool call, the arguments, the results and the final answer.", "It <b>reloads on save</b>: edit agent.py, save, and the next message runs the new code. For a quick yes or no, <code>agents-cli run</code> asks one question straight from the terminal."],
        callout: { kind: "warn", text: "Skip the playground and you are guessing at behaviour instead of watching it." },
        metrics: { cmd: "4, 5 of 9: playground, run", where: "your laptop", model: null },
        focus: ["you", "agent", "trace"],
        scene: (p) => {
          p.ents.nine = Object.assign({}, nine, { fill: at(3, [4, 5]), tags: [T("4 and 5 of 9", "amber")] });
          p.ents.agent = Object.assign({}, agent, { tags: [T("reloads on save", "green")] });
          p.ents.you = Object.assign({}, you, { tags: [T("a chat message", "violet")] });
          p.ents.trace = Object.assign({}, trace, { segs: [seg(1.3, "violet", "message"), seg(1, "amber", "tool"), seg(1.1, "teal", "result"), seg(1.2, "green", "answer")] });
          p.links.u = L("you", "agent");
          p.links.tr = L("agent", "trace", { style: "dashed" });
          p.flows = [{ route: ["u"], kind: "req", label: "hello", back: "res", bounce: true, rate: 0.3 }, { route: ["tr"], kind: "write", rate: 0.4 }];
          return p;
        },
      },
      {
        short: "Fake event", chapter: "problem", title: "Nobody chats to this agent, so fake the event",
        body: ["The expense agent is <b>ambient</b>: no one chats to it; an <b>event</b> wakes it when a claim arrives. The chat box cannot test that.", "So post a fake event yourself, to its <b>trigger endpoint</b>, exactly as the message broker would. Then open that run in the playground to read its trace."],
        callout: { kind: "tip", text: "The fake event is one command typed in the terminal, carrying the claim inside, shaped exactly as the message broker would send it." },
        metrics: { cmd: "testing by hand", where: "your laptop", model: null },
        focus: ["you", "agent"],
        scene: (p) => {
          p.ents.nine = Object.assign({}, nine, { fill: at(5, []) });
          p.ents.agent = Object.assign({}, agent, { tags: [T("trigger endpoint", "blue")] });
          p.ents.you = Object.assign({}, you, { tags: [T("acts as the broker", "violet")] });
          p.flows = [{ route: ["u"], kind: "req", label: "fake event", rate: 0.3 }];
          return p;
        },
      },
      {
        short: "Read the trace", chapter: "solution", title: "The trace: $45 skips the model, $250 waits for a person",
        body: ["Send the <b>$45 claim</b> first. The trace shows route, then approve, and <b>no model call at all</b>. That is the whole point of keeping the threshold in code.", "Then send a <b>$250 claim</b>. Route, the model reviews the risk, then the workflow pauses for a person instead of deciding for itself."],
        pair: [{ title: "$45 claim", text: "route, approve. The model is never called.", tone: "green" }, { title: "$250 claim", text: "route, model review, pause for a person.", tone: "green" }],
        metrics: { cmd: "testing by hand", where: "your laptop", model: { v: "0", tone: "green" } },
        focus: ["trace", "agent", "model"],
        scene: (p) => {
          delete p.ents.you.tags;
          p.ents.agent = Object.assign({}, agent);
          p.ents.model = Object.assign({}, model, { tags: [T("only for $250", "violet")] });
          p.ents.trace = Object.assign({}, trace, { segs: [seg(1.1, "blue", "route"), seg(1.4, "green", "approve"), seg(0.7, null), seg(1.1, "blue", "route"), seg(1.2, "violet", "model"), seg(1.3, "amber", "pause")], tags: [T("$45, then $250", "muted")] });
          p.flows = [{ route: ["u"], kind: "req", label: "$45", rate: 0.25 }, { route: ["m"], kind: "heavy", label: "$250", bounce: true, back: "res", rate: 0.2 }, { route: ["tr"], kind: "write", rate: 0.4 }];
          return p;
        },
      },
      {
        short: "Generate, grade", chapter: "how", title: "eval generate records; eval grade scores the records",
        body: ["<code>eval generate</code> runs every test case and <b>records the trace</b> of each. <code>eval grade</code> then scores those records against your rubric, with a model as the judge. It never runs the agent again.", "Expect <b>several laps</b> of build, generate and grade before the scores settle."],
        pair: [{ title: "Skip generate", text: "You grade yesterday's behaviour and judge today's change by it.", tone: "red" }, { title: "Skip grade", text: "Traces nobody scored: the same as no evaluation.", tone: "red" }],
        metrics: { cmd: "6, 7 of 9: generate, grade", where: "your laptop", model: { v: "0", tone: "green" } },
        focus: ["nine", "agent", "trace", "runs"],
        scene: (p) => {
          p.ents.nine = Object.assign({}, nine, { fill: at(5, [6, 7]), tags: [T("6 and 7 of 9", "amber")] });
          delete p.ents.model.tags;
          p.ents.trace.tags = [T("recorded", "green")];
          p.ents.runs = { type: "doc", x: 19, y: -1, pile: 4, lines: 4, label: "Recorded traces", tint: "amber", s: 1.1 };
          p.links.rec = L("trace", "runs", { style: "dashed" });
          p.flows = [{ route: ["tr"], kind: "write", label: "generate", rate: 0.35 }, { route: ["rec"], kind: "msg", label: "grade", rate: 0.3 }];
          return p;
        },
      },
      {
        short: "Enhance, deploy", chapter: "solution", title: "scaffold enhance, then deploy: off the laptop",
        body: ["<code>scaffold enhance</code> adds a <b>deploy target</b>, such as Cloud Run, to the project you already have, <b>without touching</b> agent.py or the tests.", "<code>agents-cli deploy</code> builds the container and puts it on Cloud Run or Agent Runtime. Only this last part needs the Google Cloud SDK and Terraform."],
        pair: [{ title: "Skip enhance", text: "Scaffold again and lose work, or write the deploy settings by hand.", tone: "red" }, { title: "Skip deploy", text: "It runs beautifully on your laptop and nowhere else.", tone: "red" }],
        changes: ["+ A deploy target, agent.py untouched", "~ Runs on: your laptop → Cloud Run"],
        metrics: { cmd: "8, 9 of 9: enhance, deploy", where: { v: "Cloud Run", tone: "green" }, model: { v: "0", tone: "green" } },
        focus: ["nine", "agent", "cloud"],
        scene: (p) => {
          p.ents.nine = Object.assign({}, nine, { fill: at(7, [8, 9]), tags: [T("8 and 9 of 9", "amber")] });
          delete p.ents.trace.tags;
          p.ents.cloud = Object.assign({}, cloud, { tags: [T("live", "green")] });
          p.links.d = L("agent", "cloud");
          p.flows = [{ route: ["d"], kind: "write", label: "container", rate: 0.3 }];
          return p;
        },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["<b>scaffold create</b> shapes the folder everything else expects; <b>install</b> pins the versions; <b>lint</b> catches the boring mistakes.", "The tool <b>docstring</b> decides when a tool is used; the <b>app</b> object must keep its name.", "The <b>playground</b> shows the trace; an ambient agent needs a <b>fake event</b> sent to its trigger endpoint.", "The trace must show <b>$45 with no model call</b>, and <b>$250 pausing for a person</b>.", "<b>generate</b> before <b>grade</b>, for several laps; then <b>enhance</b> and <b>deploy</b>."],
        metrics: { cmd: "9 of 9", where: { v: "Cloud Run", tone: "green" }, model: { v: "0", tone: "green" } },
        frame: "all",
        scene: (p) => { p.ents.nine = Object.assign({}, nine, { fill: 9, tags: [T("9 of 9", "green")] }); p.flows = [{ route: ["u"], kind: "req", rate: 0.25 }, { route: ["d"], kind: "write", rate: 0.25 }]; return p; },
      },
    ],
  };
})();
