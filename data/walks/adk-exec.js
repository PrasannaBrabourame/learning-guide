/* Walkthrough on the Code execution tab: the model writes code to sum a sales file and draw a chart.
   Two rooms on the floor: the trusted Agent Runtime, where your agent lives, and the isolated Agent
   Sandbox, a disposable machine for the model's code. Step by step the sandbox remembers, refuses
   the network, hands back a file, gets wrecked, and outlives its welcome. */
(window.WALKS = window.WALKS || {})["adk-exec"] = (function () {
  const runtime = { type: "zone", x: -13, y: -3, w: 11, d: 13, label: "Agent Runtime: trusted", labelAt: "back", tint: "teal" };
  const sandbox = { type: "zone", x: 2, y: -11, w: 11, d: 13, label: "Agent Sandbox: isolated", labelAt: "back", tint: "amber" };
  const agent = { type: "block", x: -7, y: 3, label: "Your agent", tint: "orange", s: 1.2 };
  const model = { type: "chip", x: -16, y: -4, label: "The model", glyph: "AI", tint: "violet", s: 1 };
  const code = { type: "doc", x: -4, y: -6, label: "Model-written code", lines: 5 };
  const rack = { type: "rack", x: 8, y: -6, n: 4, lit: 4, label: "The sandbox", s: 1 };
  const internet = { type: "block", x: -12, y: -14, label: "The internet", tint: "slate", s: 0.9 };
  const artifacts = { type: "db", x: -11, y: 8, label: "Artifact service", tint: "blue" };
  const user = { type: "person", x: 0, y: 14, label: "The user", tint: "sand" };
  const fresh = { type: "rack", x: 11, y: -9, n: 4, lit: 4, label: "A new sandbox", s: 1 };
  const ttl = { type: "timeline", x: 8, y: 6, unit: 0.6, segs: Array.from({ length: 14 }, () => ({ w: 1, tint: "green" })), label: "Time to live" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const T = (text, tone) => ({ text, tone: tone || "muted" });
  const W = (b, extra) => Object.assign({}, b, extra);
  const call = (id, label, back, backLabel, extra) => Object.assign({ route: [id], kind: "req", label, bounce: true, back: back || "res", backLabel, rate: 0.3, speed: 40 }, extra);
  return {
    title: "Two rooms: the model's code never runs where your keys live",
    summary: "The model writes code to sum a sales file and draw a chart. That code runs in a sandbox: a disposable machine with no keys and no way out. Watch it remember, refuse the network, hand back a real file, get wrecked, and outlive its welcome.",
    plain: "the moment an agent can write code, someone must decide where that code runs. Your agent holds credentials, network access and other customers' sessions, so model-written code must never run there. It runs in a sandbox instead: its own machine, nothing worth stealing, nowhere to send it. This walk runs the tab's cells one by one and shows what the sandbox allows, what it blocks, and what you must clean up yourself.",
    reallife: "A visiting builder works in the garden shed, not the house. They get the tools they need, but the house keys, the post and the family’s bank cards stay indoors, so a mistake in the shed costs a shed.",
    startby: "Press Next and watch the two rooms: teal for your trusted agent, amber for the sandbox. Arrow keys work too.",
    terms: [
      ["agent", "a program that uses an AI model to decide what to do next, and then does it"],
      ["model", "the AI model that writes the code"],
      ["code execution", "letting the agent run code, here code the model wrote"],
      ["Agent Runtime", "the trusted room: it runs the code you wrote, and your agent lives there"],
      ["Agent Sandbox", "the isolated room: a separate machine that runs code the model wrote"],
      ["sandbox", "an isolated machine that runs code the model wrote"],
      ["trusted", "running code you wrote and reviewed yourself"],
      ["isolated", "cut off: no credentials, no network, nothing shared with other users"],
      ["credentials", "the passwords and keys your agent uses to reach your systems"],
      ["session", "one conversation between a user and the agent"],
      ["prompt injection", "hostile instructions hidden in the input, aimed at the model"],
      ["execute_code", "the call that runs a piece of code in the sandbox"],
      ["stateful", "it keeps what earlier calls left behind, such as data already loaded"],
      ["pandas", "a popular library for tables of data"],
      ["package", "a ready-made library of code, installed before you use it"],
      ["df", "the name the code gives the loaded table of sales"],
      ["dataframe", "a table of data held in memory"],
      ["NameError", "the error Python gives when a name has not been set yet"],
      ["API", "a defined way for one system to ask another for something; an API call is one such request"],
      ["ConnectionError", "the error you get when there is no network to reach"],
      ["pip install", "the command that downloads and installs a package"],
      ["package index", "the online store pip downloads packages from"],
      ["Chunk", "the piece of output a file comes back in"],
      ["mime_type", "a label that says what kind of file it is, such as image/png"],
      ["image/png", "the label for a PNG picture"],
      ["metadata", "data about data: here, the file's name"],
      ["artifact", "a file the code produced, kept so the user can download it"],
      ["artifact service", "the service that stores files the code made"],
      ["Runner", "the part of ADK that runs the agent and holds its services"],
      ["ADK", "the Agent Development Kit: the Python framework the agent is built with"],
      ["memory service", "the service that keeps what should outlast one session"],
      ["InMemoryMemoryService", "the development memory service: everything vanishes on restart"],
      ["VertexAiMemoryBankService", "the production memory service that survives a restart"],
      ["blast radius", "the most damage something can do if it goes wrong"],
      ["containment", "generated code cannot reach your agent, your keys or the internet"],
      ["tenant isolation", "each user or session gets its own sandbox"],
      ["predictability", "a fixed set of packages, so the same code gives the same result"],
      ["time to live", "how long the sandbox lives before it is cleaned up automatically"],
      ["TTL", "time to live: how long it lives before being cleaned up automatically"],
      ["force=True", "the setting that deletes a sandbox along with everything inside"],
      ["try and finally", "code that runs the clean-up step even if the work crashes"],
      ["orphaned", "forgotten: still running, but nobody is looking after it"],
      ["vCPU", "a virtual processor: one share of a real machine's computing power"],
      ["GB", "gigabyte: a measure of memory"],
      ["GiB", "a measure of memory a little bigger than a gigabyte"],
      ["MACHINE_CONFIG_VCPU4_RAM4GIB", "the larger sandbox size: 4 vCPU and 4 GiB of memory"],
      ["us-central1", "the one Google Cloud region where Agent Sandbox runs"],
      ["region", "the part of the world where the machines that run it sit"],
      ["executor", "the part of ADK that decides where model-written code runs"],
      ["AgentEngineSandboxCodeExecutor", "the executor that runs code in the managed Agent Sandbox"],
      ["BuiltInCodeExecutor", "the executor that uses the model provider's own code runner"],
      ["prototype", "a quick first version, built to try an idea"],
      ["audit trail", "a record that shows afterwards what ran, where and when"],
    ],
    legend: [{ kind: "req", label: "code sent to run" }, { kind: "res", label: "a result" }, { kind: "bad", label: "blocked" }, { kind: "write", label: "a file" }],
    goals: [
      { text: "Why model-written code needs a room of its own", step: 2 },
      { text: "What stateful means for a run of separate calls", step: 3 },
      { text: "Why no network and no installs is the point", step: 4 },
      { text: "Why the sandbox never cleans itself up for an active user", step: 7 },
      { text: "How to size it, and which executor to pick", step: 8 },
    ],
    steps: [
      {
        short: "Where?", chapter: "problem", title: "The model writes code. Where does it run?",
        body: ["The agent can now <b>write code</b>. The model writes a few lines to sum a sales file, and someone has to decide where they run.", "Your agent holds <b>credentials</b>, network access and other customers' sessions. Model-written code must <b>never run there</b>."],
        callout: { kind: "warn", text: "A prompt injection, hostile instructions hidden in the input, can talk the model into writing something malicious." },
        focus: ["agent", "model", "code"],
        scene: {
          ents: { runtime, agent: W(agent, { tags: [T("credentials", "amber"), T("network", "amber"), T("other sessions", "amber")] }), model, code: W(code, { state: "hot" }) },
          links: { mc: L("model", "code"), ca: L("code", "agent", { style: "red", label: "never here" }), am: L("agent", "model", { heads: "both" }) },
          flows: [call("am", "", "res", "some code"), { route: ["mc"], kind: "write", label: "code", rate: 0.3, speed: 35 }],
        },
      },
      {
        short: "Two rooms", chapter: "concept", title: "Two rooms, on purpose",
        body: ["So there are <b>two rooms</b>. The Agent Runtime is trusted: it runs the code you wrote. The <b>Agent Sandbox</b> is isolated: it runs the code the model wrote.", "The sandbox is its own machine with its own files. It has <b>no credentials and no network</b>, and each user or session gets one."],
        pair: [{ title: "Agent Runtime", text: "Your code, reviewed by you. Holds the keys and the network.", tone: "green" }, { title: "Agent Sandbox", text: "Code the model just invented. Nothing worth stealing, nowhere to send it.", tone: "red" }],
        changes: ["+ The Agent Sandbox: its own machine", "~ Model-written code: runs in the sandbox"],
        focus: ["agent", "rack", "code"],
        scene: (s) => { delete s.links.ca; s.ents.sandbox = sandbox; s.ents.rack = rack; s.ents.code = W(code, { x: 5, y: -1 }); s.ents.agent = W(agent, { tags: [T("credentials", "amber"), T("network", "amber")] });
          s.links.run = L("agent", "rack", { label: "execute_code" });
          s.flows = [call("am", "", "res", "some code"), { route: ["mc"], kind: "write", label: "code", rate: 0.3, speed: 35 }, call("run", "code", "res", "result")]; return s; },
      },
      {
        short: "It remembers", chapter: "how", title: "A notebook that remembers between calls",
        body: ["The first cell loads sales.csv with pandas, one of <b>125+ packages</b> already installed. It prints <b>4213 rows</b>.", "A second, separate execute_code call still finds that table, df, and sums the revenue: <b>288910.44</b>. The sandbox is <b>stateful</b>."],
        table: { head: ["Cell", "Result"], rows: [["load the data", "4213 rows"], ["sum the revenue", "288910.44"], ["sum, before loading", "NameError: no df"]] },
        callout: { kind: "tip", text: "Without state, every step would have to load the data again and send it again." },
        focus: ["agent", "rack", "code"],
        scene: (s) => { delete s.links.run.label; s.ents.agent = W(agent); s.ents.rack = W(rack, { lit: ["ok", "busy", "ok", "ok"], tags: [T("df: 4213 rows", "green")] });
          s.flows = [call("run", "load", "res", "4213 rows"), call("run", "sum", "res", "288910.44", { rate: 0.2 })]; return s; },
      },
      {
        short: "No way out", chapter: "insight", title: "No network, no installs, by design",
        body: ["Now the code tries to <b>call an outside API</b>: ConnectionError, the network is unreachable. Then <b>pip install</b>: it cannot reach the package index.", "Both fail <b>by design</b>. Generated code cannot send your data out or pull anything in. The package set stays fixed, so the same code gives the same result next quarter."],
        callout: { kind: "tip", text: "Need outside data? Your own tool fetches it in the trusted runtime, where you reviewed the code, and passes it in." },
        changes: ["+ The internet, out of the sandbox's reach", "~ Outside data: fetched by your tool, passed in"],
        focus: ["rack", "internet", "agent"],
        scene: (s) => { s.ents.internet = internet; s.ents.rack = W(rack, { tags: [T("ConnectionError", "red"), T("no package index", "red")] });
          s.links.out = L("rack", "internet", { style: "red" }); s.links.fetch = L("agent", "internet", { style: "green" });
          s.flows = [{ route: ["out"], kind: "bad", label: "API call", fail: 0.45, rate: 0.3, speed: 40 }, call("fetch", "your tool", "res", "outside data", { rate: 0.2 }), call("run", "data passed in", "res", "result", { rate: 0.2 })]; return s; },
      },
      {
        short: "A real file", chapter: "technique", title: "A chart comes back as a real download",
        body: ["The code draws a chart and saves <b>breakdown.png</b>. It comes back as a Chunk, with mime_type image/png and the filename in its metadata.", "The <b>Runner</b> holds three services: session, artifact and memory. Route the file to the <b>artifact service</b> and the user gets a real download, not a picture described in words."],
        callout: { kind: "warn", text: "In development the memory service is InMemoryMemoryService: everything vanishes on restart. The one-line production swap is VertexAiMemoryBankService." },
        changes: ["+ breakdown.png, kept by the artifact service", "+ The user: a real download"],
        focus: ["rack", "png", "artifacts", "user"],
        scene: (s) => { delete s.links.out; delete s.links.fetch; s.ents.internet = W(internet, { state: "dim" }); s.ents.rack = W(rack, { tags: [T("df: 4213 rows", "green")] });
          s.ents.png = { type: "doc", x: 2, y: 5, label: "breakdown.png", lines: 3, tags: [T("image/png", "muted")] }; s.ents.artifacts = artifacts; s.ents.user = user;
          s.links.p1 = L("rack", "png"); s.links.p2 = L("png", "artifacts"); s.links.p3 = L("artifacts", "user");
          s.flows = [{ route: ["p1", "p2"], kind: "write", label: "breakdown.png", rate: 0.25, speed: 35 }, { route: ["p3"], kind: "res", label: "download", rate: 0.25, speed: 35 }]; return s; },
      },
      {
        short: "Wreck it", chapter: "insight", title: "Wreck the sandbox, and lose nothing",
        body: ["Now the worst case: code that <b>deletes everything</b> on the machine. The sandbox is ruined.", "The <b>blast radius</b> is one disposable machine belonging to one session. Delete it, create another in <b>under a second</b>, and nothing of yours was ever in reach."],
        table: { head: ["Property", "In practice"], rows: [["Containment", "it can break only itself"], ["Tenant isolation", "a sandbox per session"], ["Predictability", "same result every run"]] },
        changes: ["- The sandbox: wrecked", "+ A new sandbox, in under a second"],
        focus: ["rack", "fresh", "agent"],
        scene: (s) => { for (const k of ["png", "user"]) delete s.ents[k]; for (const k of ["p1", "p2", "p3"]) delete s.links[k]; s.ents.artifacts = W(artifacts, { state: "dim" });
          s.ents.rack = W(rack, { lit: ["bad", "bad", "bad", "bad"], state: "dead", tags: [T("wrecked", "red")] }); s.ents.fresh = W(fresh, { tags: [T("new, under a second", "green")] });
          s.links.run = L("agent", "fresh"); s.flows = [call("run", "code", "res", "result")]; return s; },
      },
      {
        short: "Clean up", chapter: "tradeoff", title: "It does not tidy itself up",
        body: ["Every execute_code call resets a <b>time to live</b> of up to <b>14 days</b>. An agent used every morning keeps its sandbox alive for ever; the timer only collects abandoned ones.", "So <b>delete explicitly</b>: force=True removes it and everything inside. Wrap the work in try and finally, so a crash still cleans up."],
        callout: { kind: "warn", text: "Forgot to delete the wrecked one? An orphaned sandbox is still billed, and invisible." },
        changes: ["+ A 14-day timer, reset by every call", "~ The wrecked sandbox: never deleted"],
        focus: ["fresh", "ttl", "rack"],
        scene: (s) => { s.ents.ttl = W(ttl, { tags: [T("14 days, reset by every call", "green")] }); s.ents.rack = W(rack, { lit: ["bad", "bad", "bad", "bad"], state: "dim", label: "The wrecked sandbox", tags: [T("orphaned: still billed", "red")] });
          s.ents.fresh = W(fresh, { tags: [] }); s.links.t = L("fresh", "ttl", { style: "dashed" });
          s.flows = [call("run", "code", "res", "result"), { route: ["t"], kind: "ping", label: "reset", rate: 0.3, speed: 35 }]; return s; },
      },
      {
        short: "Size it", chapter: "tradeoff", title: "The right size, the one region, the right executor",
        body: ["Each sandbox gets <b>2 vCPU and 1.5 GB</b> by default. A large dataframe exhausts it, and the failure looks like the code being wrong. MACHINE_CONFIG_VCPU4_RAM4GIB is the heavier size.", "It runs in <b>us-central1 only</b>, so a rule that data stays in one region decides the design first. Then pick an executor: <b>AgentEngineSandboxCodeExecutor</b> or <b>BuiltInCodeExecutor</b>."],
        pair: [{ title: "Agent Sandbox executor", text: "Stateful, sized and isolated. For real data, many steps and an audit trail." }, { title: "Built-in executor", text: "The model provider's own. Nothing to set up. For a quick sum or a prototype." }],
        changes: ["- The wrecked sandbox: deleted", "+ Memory: 1.5 GB, full"],
        focus: ["fresh", "mem"],
        scene: (s) => { delete s.ents.rack; delete s.ents.ttl; delete s.links.t; s.ents.mem = { type: "bar", x: 8, y: -6, v: 1.5, max: 4, ghost: true, h: 40, tint: "red", label: "Memory", tags: [T("1.5 GB: full", "red"), T("4 GiB if sized up", "muted")] };
          s.links.mm = L("fresh", "mem", { style: "dashed" }); s.ents.fresh = W(fresh, { label: "The sandbox", tags: [T("2 vCPU, us-central1", "muted")] });
          s.flows = [call("run", "big dataframe", "bad", "out of memory")]; return s; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Model-written code runs in the <b>Agent Sandbox</b>, never where your credentials live.", "The sandbox is <b>stateful</b>: later calls find what earlier ones loaded.", "<b>No network and no installs</b>, by design; your own tool fetches outside data.", "Files come back through the <b>artifact service</b> as real downloads.", "Wreck one and make another in under a second, but <b>delete explicitly</b>: the 14-day timer only catches the abandoned.", "2 vCPU and 1.5 GB by default, <b>us-central1</b> only; pick the executor to match the control you need."],
        frame: "all",
        scene: {
          ents: { runtime, sandbox, agent, model, code: W(code, { x: 5, y: -1 }), rack: W(fresh, { x: 8, y: -6, label: "The sandbox" }), internet, artifacts, user },
          links: { am: L("agent", "model", { heads: "both" }), run: L("agent", "rack"), out: L("rack", "internet", { style: "red" }), fetch: L("agent", "internet", { style: "green" }), p3: L("artifacts", "user") },
          flows: [call("am"), call("run", "code"), { route: ["out"], kind: "bad", fail: 0.45, rate: 0.25 }, call("fetch"), { route: ["p3"], kind: "res", rate: 0.2 }],
        },
      },
    ],
  };
})();
