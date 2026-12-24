/* Walkthrough on the AgentCore lab's Gateway & tools tab: ten agents and thirty tools wired by hand is
   300 integrations; one gateway makes it 40. Follow a call through the door: one protocol in, four
   kinds of target out, four checks, a search instead of 360 tool descriptions, rules outside the
   model, and the job each primitive is really for. */
(window.WALKS = window.WALKS || {})["agentcore-gateway"] = (function () {
  const agents = { type: "stack", x: -8, y: 8, n: 10, s: 1, tint: "orange", label: "10 agents" };
  const tools = { type: "cells", x: 7, y: -7, n: 30, cols: 6, s: 1.1, tint: "amber", label: "30 tools" };
  const wires = { type: "bar", x: 2.5, y: 10.5, v: 300, max: 300, ghost: true, w: 1.6, tint: "red", label: "Integrations to build", tags: [{ text: "10 × 30 = 300", tone: "red" }] };
  const gate = { type: "block", x: -1, y: 1, glyph: "GATE", tint: "teal", s: 1.4, label: "Gateway" };
  const fn = { type: "block", x: -3, y: -15, glyph: "fn", tint: "amber", s: 0.9, label: "Lambda functions" };
  const api = { type: "block", x: 5.5, y: -11.5, glyph: "API", tint: "amber", s: 0.9, label: "An OpenAPI service" };
  const srv = { type: "block", x: 12.5, y: -4.5, glyph: "MCP", tint: "amber", s: 0.9, label: "An MCP server" };
  const kb = { type: "db", x: 16, y: 4, s: 0.9, tint: "violet", label: "Knowledge Base" };
  const idsvc = { type: "block", x: -10, y: -8, glyph: "ID", tint: "blue", s: 0.9, label: "Identity" };
  const model = { type: "chip", x: -0.5, y: 12.5, glyph: "model", s: 1.1, label: "The model" };
  const desc = { type: "bar", x: 11, y: 11, v: 360, max: 360, ghost: true, w: 1.6, tint: "red", label: "Tools shown to the model", tags: [{ text: "all 360", tone: "red" }] };
  const icpt = { type: "block", x: 5.5, y: -3.5, glyph: "rules", tint: "rose", s: 0.85, label: "Interceptor and policy" };
  const browser = { type: "device", x: -3, y: -15, s: 0.9, screen: "blue", label: "Browser" };
  const code = { type: "block", x: 12.5, y: -4.5, glyph: "RUN", tint: "rose", s: 0.9, label: "Code Interpreter" };
  const mem = { type: "db", x: 16, y: 4, s: 0.9, tint: "green", label: "Memory" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const tangle = {
    w1: L("agents", "tools", { via: [[-11, -5]] }), w2: L("agents", "tools", { via: [[-4, -4]] }), w3: L("agents", "tools"),
    w4: L("agents", "tools", { via: [[0, -4]] }), w5: L("agents", "tools", { via: [[1, 3]] }),
  };
  const targets = { fn, api, srv, kb };
  const toTargets = { t1: L("gate", "fn"), t2: L("gate", "api"), t3: L("gate", "srv"), t4: L("gate", "kb") };
  const call = (label, back) => ({ route: ["in", "t2"], kind: "req", label, back: "res", backLabel: back, bounce: true, rate: 0.3 });
  return {
    title: "One door to every tool",
    summary: "Ten agents need thirty tools: wired by hand that is 300 integrations, through one gateway it is 40. Follow a tool call through the door: one protocol in, four kinds of target behind it, four checks, a search instead of 360 tool descriptions, rules the model cannot argue with, and the job each building block is really for.",
    plain: "a gateway is one front door between your agents and your tools. Agents speak one protocol to it, MCP; it turns whatever is behind it into tools, checks every call, swaps the passes so no agent ever holds a password, and searches the tool list so the model only sees what it needs. This walk counts what the door saves, follows one call through it, then sorts eight jobs between Gateway, Browser, Code Interpreter and Memory.",
    reallife: "A hotel concierge. Guests ask one desk for taxis, theatre tickets and tables, the concierge holds the account with each supplier, and no guest ever sees a supplier’s password. Ask for a table and you are shown restaurants, not the whole city directory.",
    startby: "Press Next to see the tangle of wires, then watch the red bar fall when the gateway arrives. Watch the passes the packets carry. Arrow keys work too.",
    terms: [
      ["tool call", "the model asking for a tool to be run, with the details it needs"],
      ["agent", "an AI program that does tasks by calling tools"],
      ["tool", "an ordinary function the model can choose to call, such as looking up a claim"],
      ["integration", "one wired-up connection between an agent and a tool, with its own sign-in and its own way of failing"],
      ["Gateway", "one front door that turns existing systems into tools and checks every call to them"],
      ["MCP", "Model Context Protocol: a standard way for agents to reach tools; an MCP server is a tool server that speaks it"],
      ["protocol", "the agreed way two programs talk to each other"],
      ["framework", "a toolkit for building agents; LangGraph, CrewAI and Strands are three"],
      ["credential", "the secret needed to use a tool, such as a password or an API key"],
      ["API", "a defined way for one system to ask another for something"],
      ["API key", "a fixed secret string that lets a program use an API; whoever copies it can use it too"],
      ["Lambda", "Amazon's service that runs one small function each time it is called, with no server to manage"],
      ["OpenAPI", "a standard file describing a web API, so a gateway can turn each of its operations into a tool; Smithy is Amazon's version"],
      ["Knowledge Base", "your documents, stored so an agent can search them and answer from them"],
      ["target", "one system behind the gateway: a set of Lambdas, an API, an MCP server or a knowledge base"],
      ["JWT", "a signed digital pass that says who the user is"],
      ["OAuth", "the standard sign-in handshake that issues passes like these"],
      ["workload identity", "the agent's own registered identity"],
      ["workload access token", "a short-lived pass naming the agent and the user it acts for"],
      ["outbound token", "the pass the target system itself accepts, made from the workload token"],
      ["IAM", "AWS's own permission system, one way the gateway signs in to a target"],
      ["tool description", "the short text telling the model what a tool does and how to call it"],
      ["context", "everything sent to the model with a request; the more it holds, the slower and dearer it gets"],
      ["tool search", "the gateway finding the few tools that fit this task, instead of listing them all"],
      ["interceptor", "a check the gateway runs on every call, outside the model's reach"],
      ["policy", "a rulebook checked before a tool runs: allow or deny, decided in milliseconds"],
      ["tenant", "one customer organisation sharing a tool with others"],
      ["prompt", "the text sent to the model"],
      ["Browser", "a real cloud browser the agent can click, type into and read"],
      ["Code Interpreter", "a sandbox where the agent runs code it wrote"],
      ["sandbox", "an isolated space where code cannot reach anything else"],
      ["Memory", "what the agent still knows in a later conversation"],
      ["primitive", "one of the managed building blocks: Gateway, Browser, Code Interpreter, Memory and the rest"],
      ["tenant isolation", "keeping each customer’s data and work walled off from every other customer’s"],
    ],
    metrics: [{ k: "wires", label: "Integrations to build" }, { k: "keys", label: "Passwords held by agents" }, { k: "desc", label: "Tool descriptions per request" }],
    legend: [{ kind: "req", label: "a tool call" }, { kind: "res", label: "a reply" }, { kind: "bad", label: "a call refused" }, { kind: "msg", label: "tools shown to the model" }],
    goals: [
      { text: "Why one door turns agents times tools into agents plus tools", step: 2 },
      { text: "What can sit behind the gateway", step: 3 },
      { text: "The four checks on every call, and why no agent holds a password", step: 4 },
      { text: "Why the model should see a handful of tools, not 360", step: 6 },
      { text: "Which job needs Gateway, Browser, Code Interpreter or Memory", step: 8 },
    ],
    steps: [
      {
        short: "By hand", chapter: "problem", title: "Every agent wired to every tool",
        body: ["Ten agents each need the same thirty tools. Wired by hand, every agent gets its own connection to every tool: <b>10 × 30 = 300 integrations</b>.", "Each one has its own sign-in, its own password and its own way of breaking. Nobody designed this; it grew one reasonable afternoon at a time."],
        table: { head: ["", "Count"], rows: [["Agents", "10"], ["Tools they need", "30"], ["Wired by hand: agents times tools", "300"]] },
        callout: { kind: "warn", text: "The count is agents times tools, so it does not grow gently. Two more agents and five more tools is not seven more integrations." },
        metrics: { wires: { v: "300", tone: "red" }, keys: { v: "one per wire", tone: "red" } },
        focus: ["agents", "tools", "wires"],
        scene: { ents: { agents, tools, wires }, links: tangle,
          flows: [{ route: ["w1"], kind: "req", rate: 0.4 }, { route: ["w2"], kind: "req", rate: 0.35 }, { route: ["w3"], kind: "req", rate: 0.3 }, { route: ["w4"], kind: "req", rate: 0.35 }, { route: ["w5"], kind: "req", rate: 0.3 }] },
      },
      {
        short: "One door", chapter: "solution", title: "One gateway: agents plus tools",
        body: ["Put one <b>gateway</b> between them. Each agent connects once, to the gateway. Each tool is registered once, behind it.", "The count becomes <b>10 + 30 = 40</b>, not 300. And there is now one place to see what every agent reaches, one place to switch it off, and one place where the passwords live."],
        table: { head: ["Wiring", "Integrations"], rows: [["Every agent to every tool", "10 × 30 = 300"], ["Through one gateway", "10 + 30 = 40"], ["Saved", "260"]] },
        changes: ["+ Gateway", "- 260 integrations", "~ Passwords move from the agents to the gateway"],
        metrics: { wires: { v: "40", tone: "green" }, keys: { v: "none", tone: "green" } },
        focus: ["agents", "gate", "tools", "wires"],
        scene: (p) => { p.links = { in: L("agents", "gate"), out: L("gate", "tools") }; p.ents.gate = gate;
          p.ents.wires = Object.assign({}, wires, { v: 40, tint: "green", tags: [{ text: "10 + 30 = 40", tone: "green" }] });
          p.flows = [{ route: ["in", "out"], kind: "req", back: "res", bounce: true, rate: 0.5 }]; return p; },
      },
      {
        short: "Behind it", chapter: "how", title: "One protocol in, four kinds of target out",
        body: ["The agents may be built with different frameworks, such as LangGraph, CrewAI or Strands. They all speak one protocol to the gateway: <b>MCP</b>. The gateway converts each call for whatever sits behind it.", "Behind it can sit four kinds of <b>target</b>: Lambda functions, an existing API described by an OpenAPI file, an MCP server someone already wrote, or a Knowledge Base."],
        table: { head: ["Target", "What it is"], rows: [["Lambda", "small functions Amazon runs on demand"], ["OpenAPI or Smithy", "an existing web API, from its description file"], ["MCP server", "a tool server that already exists"], ["Knowledge Base", "your documents, made answerable"]] },
        callout: { kind: "tip", text: "If you wrote the MCP server yourself, run it on Runtime. If the API already exists, use Gateway and write no server at all. Both together is normal: Gateway in front, Runtime behind." },
        metrics: { wires: { v: "40", tone: "green" }, keys: { v: "none", tone: "green" } },
        focus: ["agents", "gate", "fn", "api", "srv", "kb"],
        scene: (p) => { delete p.ents.tools; delete p.links.out; delete p.ents.wires; Object.assign(p.ents, targets); Object.assign(p.links, toTargets);
          p.links.in = L("agents", "gate", { label: "MCP", labelAt: 0.5 });
          p.flows = [{ route: ["in", "t1"], kind: "req", back: "res", bounce: true, rate: 0.3 }, { route: ["in", "t3"], kind: "req", back: "res", bounce: true, rate: 0.25 }, { route: ["t2"], kind: "req", back: "res", bounce: true, rate: 0.3 }, { route: ["t4"], kind: "req", back: "res", bounce: true, rate: 0.25 }]; return p; },
      },
      {
        short: "Four checks", chapter: "how", title: "Four checks, and no password in the agent",
        body: ["A user's request reaches an agent, which calls a tool. The call carries the user's sign-in pass, a <b>JWT</b>. The gateway checks it, then swaps passes twice with Identity.", "Out of the far side comes the <b>outbound token</b> the target accepts. The agent never held the target's password, so however it is tricked, it cannot leak one."],
        table: { head: ["#", "What the gateway does"], rows: [["1", "fetches the calling agent's own identity"], ["2", "checks the user's sign-in pass (OAuth)"], ["3", "swaps both for a workload access token"], ["4", "swaps that for the token the target accepts"]] },
        callout: { kind: "idea", text: "On the way out the gateway can use OAuth, an API key or IAM. Whichever it is, the key stays with the gateway." },
        metrics: { wires: { v: "40", tone: "green" }, keys: { v: "none", tone: "green" } },
        focus: ["agents", "gate", "idsvc", "api"],
        scene: (p) => { p.ents.idsvc = Object.assign({}, idsvc, { tags: [{ text: "swaps the passes", tone: "blue" }] }); p.links.in = L("agents", "gate");
          p.links.id = L("gate", "idsvc", { style: "dashed" });
          p.flows = [{ route: ["in"], kind: "req", label: "user's JWT", rate: 0.3 }, { route: ["id"], kind: "ping", bounce: true, rate: 0.4 }, { route: ["t2"], kind: "req", label: "outbound token", back: "res", bounce: true, rate: 0.3 }]; return p; },
      },
      {
        short: "360 tools", chapter: "problem", title: "360 tool descriptions on every request",
        body: ["Three of the targets hold 250, 100 and 10 tools. A plain tool list hands the model all <b>360 descriptions</b> on every single request.", "That is context spent before the user's question is even read. It is slower and dearer, and the model picks the wrong tool more often as the list grows."],
        table: { head: ["Target", "Tools"], rows: [["An OpenAPI service", "250"], ["Lambda functions", "100"], ["An MCP server", "10"], ["Sent to the model each time", "360"]] },
        metrics: { wires: { v: "40", tone: "green" }, keys: { v: "none", tone: "green" }, desc: { v: "360", tone: "red" } },
        focus: ["gate", "model", "desc", "api", "fn", "srv"],
        scene: (p) => { delete p.ents.idsvc; delete p.links.id;
          p.ents.api = Object.assign({}, api, { tags: [{ text: "250 tools", tone: "amber" }] }); p.ents.fn = Object.assign({}, fn, { tags: [{ text: "100 tools", tone: "amber" }] }); p.ents.srv = Object.assign({}, srv, { tags: [{ text: "10 tools", tone: "amber" }] });
          p.ents.model = model; p.ents.desc = desc;
          p.links.m = L("gate", "model", { label: "all 360", labelTone: "red", labelAt: 0.45 });
          p.flows = [{ route: ["m"], kind: "heavy", rate: 1.1, speed: 70 }, { route: ["t2"], kind: "req", back: "res", bounce: true, rate: 0.25 }]; return p; },
      },
      {
        short: "Search", chapter: "solution", title: "Search the tools, send a handful",
        body: ["The gateway indexes every tool by itself. With <b>tool search</b> on, it finds the top handful that fit this task and sends only those.", "Better accuracy, less context, lower cost. The search is itself a tool the agent calls, named <code>x-amz-bedrock-agentcore-search</code>."],
        pair: [{ title: "Without search", text: "All 360 descriptions, every request. Slower, dearer, more wrong picks." }, { title: "With search", text: "The top handful for this task. Better picks, less context, lower cost.", tone: "green" }],
        metrics: { wires: { v: "40", tone: "green" }, keys: { v: "none", tone: "green" }, desc: { v: "a handful", tone: "green" } },
        focus: ["gate", "model", "desc"],
        scene: (p) => { p.ents.desc = Object.assign({}, desc, { v: 10, tint: "green", tags: [{ text: "the top handful", tone: "green" }] });
          p.links.m = L("gate", "model", { label: "a handful", labelTone: "green", labelAt: 0.45 });
          p.flows = [{ route: ["m"], kind: "msg", rate: 0.35 }, { route: ["t2"], kind: "req", back: "res", bounce: true, rate: 0.25 }]; return p; },
      },
      {
        short: "Rules", chapter: "technique", title: "Rules the model cannot argue with",
        body: ["Some requirements do not belong in the agent at all. An <b>interceptor</b> runs on every call through the gateway: read is allowed, write is not; a customer and an admin get different tools.", "<b>Policy</b> is a rulebook checked before a tool runs, allow or deny, in milliseconds. A line in the prompt only asks nicely; policy decides."],
        table: { head: ["Interceptors handle", "For example"], rows: [["Per-tool permission", "read allowed, write refused"], ["Who sees which tools", "a customer and an admin, different tools"], ["Tenant isolation", "one shared tool, each customer kept apart"], ["Cleaning the data", "strip what must never reach a prompt"]] },
        changes: ["+ Interceptor and policy, on every call", "- A write call, refused before it ran"],
        metrics: { wires: { v: "40", tone: "green" }, keys: { v: "none", tone: "green" }, desc: { v: "a handful", tone: "green" } },
        focus: ["agents", "gate", "icpt", "kb", "srv"],
        scene: (p) => { delete p.ents.model; delete p.ents.desc; delete p.links.m;
          p.ents.api = api; p.ents.fn = fn; p.ents.srv = srv;
          p.ents.icpt = Object.assign({}, icpt, { tags: [{ text: "write: refused", tone: "red" }, { text: "read: allowed", tone: "green" }] });
          p.links.t3 = L("gate", "icpt"); p.links.t5 = L("icpt", "srv"); p.links.t4 = L("gate", "kb");
          p.flows = [{ route: ["in", "t3", "t5"], kind: "req", label: "read", back: "res", bounce: true, rate: 0.3 }, { route: ["t3"], kind: "bad", label: "write", fail: 0.9, rate: 0.25 }, { route: ["t4"], kind: "req", back: "res", bounce: true, rate: 0.2 }]; return p; },
      },
      {
        short: "Which one?", chapter: "insight", title: "Gateway, Browser, Code Interpreter or Memory?",
        body: ["Ask what the job needs, not what it resembles. Already has an interface? <b>Gateway</b>. Only a page a person was meant to read? <b>Browser</b>.", "Must be worked out, not recalled? <b>Code Interpreter</b>. Must still be true next week? <b>Memory</b>."],
        table: { head: ["The job", "Needs"], rows: [["Call the existing claims system", "Gateway"], ["Submit a form on a portal with no API", "Browser"], ["Check that four totals add up", "Code Interpreter"], ["Remember she prefers email to phone", "Memory"]] },
        callout: { kind: "warn", text: "Every wrong pick makes a working demo. It fails later: on a page that changes, a password that rotates, or a customer tired of repeating themselves." },
        metrics: { wires: { v: "40", tone: "green" }, keys: { v: "none", tone: "green" }, desc: { v: "a handful", tone: "green" } },
        focus: ["agents", "gate", "browser", "code", "mem", "api"],
        scene: (p) => { delete p.ents.icpt; delete p.links.t5; delete p.ents.fn; delete p.ents.srv; delete p.ents.kb; delete p.links.t1; delete p.links.t3; delete p.links.t4;
          p.ents.browser = browser; p.ents.code = code; p.ents.mem = mem;
          p.links.b = L("agents", "browser", { via: [[-13, -7]] }); p.links.c = L("agents", "code", { via: [[5, 9]] }); p.links.k = L("agents", "mem", { via: [[6, 14]] });
          p.flows = [{ route: ["in", "t2"], kind: "req", label: "claims", back: "res", bounce: true, rate: 0.25 }, { route: ["b"], kind: "req", label: "a form", rate: 0.2 }, { route: ["c"], kind: "req", label: "add up", rate: 0.2 }, { route: ["k"], kind: "write", label: "prefers email", rate: 0.2 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Wired by hand, the work is <b>agents times tools</b>; through one gateway it is <b>agents plus tools</b>: 300 became 40.", "Agents speak <b>MCP</b>; behind the door sit Lambdas, existing APIs, MCP servers and knowledge bases.", "Four checks swap the user's pass for the target's token, so <b>no agent holds a password</b>.", "<b>Tool search</b> sends the model a handful of tools, not all 360.", "Interceptors and <b>policy</b> enforce rules outside the model; pick Browser, Code Interpreter or Memory by what the job needs."],
        metrics: { wires: { v: "40", tone: "green" }, keys: { v: "none", tone: "green" }, desc: { v: "a handful", tone: "green" } },
        frame: "all",
      },
    ],
  };
})();
