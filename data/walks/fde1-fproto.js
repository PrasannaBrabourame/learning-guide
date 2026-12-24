/* Walkthrough on the Two protocols tab: the incident researcher's orchestrator reaches a tool server over MCP and a
   specialist another team owns over A2A, reads the specialist's agent card, fixes the version mismatch that stops two
   0.3 callers using it, and follows one task from submitted to completed. */
(window.WALKS = window.WALKS || {})["fde1-fproto"] = (function () {
  const orch = { type: "block", x: -5, y: 5, glyph: "agent", label: "Orchestrator", tint: "orange", s: 1.3 };
  const tools = { type: "block", x: -16, y: 5, glyph: "tools", label: "Tool server", tint: "blue", s: 1.0 };
  const qa = { type: "block", x: -1.5, y: -12.5, glyph: "agent", label: "Q&A specialist", tint: "teal", s: 1.1 };
  const card = { type: "doc", x: 11.5, y: -8.5, lines: 5, label: "Agent card", s: 1.2 };
  const app = { type: "device", x: 18.5, y: 7, screen: "blue", label: "Enterprise app" };
  const hook = { type: "block", x: -17, y: -8.5, glyph: "hook", label: "Webhook", tint: "slate", s: 0.8 };
  const seg = (w, tint, text) => ({ w, tint, text });
  const life = [seg(2, "slate", "submitted"), seg(2, "blue", "working"), seg(3, "amber", "input required"), seg(2, "blue", "working"), seg(2.5, "green", "completed")];
  const later = [seg(2, "none", ""), seg(2.5, "none", "")];
  const task = { type: "timeline", x: 9, y: 13.5, unit: 1.0, s: 1.3, label: "The task, start to finish", segs: life.slice(0, 3).concat(later) };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const glue = { style: "dashed", label: "custom glue", labelTone: "red", labelAt: 0.5 };
  return {
    title: "Two protocols: a tool edge and an agent edge",
    summary: "The incident researcher reaches a tool server and a specialist another team owns. Swap the glue for two open protocols, read the specialist's agent card, fix the version mismatch that stops it being used, and follow one task through its life.",
    plain: "agents are built everywhere at once, by different teams, in different frameworks, on different clouds, and by default each one is an island joined to the others with custom glue. Two open protocols replace the glue. MCP connects an agent to a tool or a data source. A2A connects an agent to another agent that thinks for itself and belongs to someone else. This walk wires the incident researcher with both, reads the public card that describes a specialist, and follows one piece of work from start to finish.",
    reallife: "Plugging a printer into your laptop, versus phoning a colleague in another department. The printer does exactly what it is told. The colleague thinks, may ask you a question back, and works for someone else. You find them in the staff directory, which says what they do and how to reach them.",
    startby: "Press Next to swap the glue for the two protocols. Watch the links change name, the card appear beside the specialist, and the strip of time slices record the task's life. Arrow keys work too.",
    terms: [
      ["protocol", "an agreed way for two programs to talk, so either side can be swapped without new code"],
      ["custom glue", "code written for one connection between two systems, which breaks when either side changes"],
      ["MCP", "Model Context Protocol: the standard way for an agent to reach a tool or a data source"],
      ["A2A", "the agent-to-agent protocol: the standard way for one agent to reach another agent"],
      ["orchestrator", "the incident researcher's top agent, which calls the tools and the specialists"],
      ["specialist", "an agent with one narrow job, here searching a public Q&A site"],
      ["tool server", "a program that offers functions an agent may call"],
      ["host", "the app an MCP client lives in, here the orchestrator"],
      ["client", "the part of the host that talks to one tool server; one client for each server"],
      ["resources and prompts", "besides tools, the two other things an MCP server can offer: data to read, and ready-made instructions"],
      ["JSON-RPC", "a simple request-and-reply format that MCP and A2A messages are written in"],
      ["transport", "the way messages travel between the two sides"],
      ["subprocess", "a program started and run by another program on the same machine"],
      ["streamable HTTP", "MCP messages sent over the web, for production"],
      ["untrusted input", "anything that comes from outside your control and could have been written by an attacker"],
      ["agent card", "the public file that says who an agent is, what it can do and how to reach it"],
      ["JSON", "a plain-text format for structured data, in braces and quotes, that people and programs can both read"],
      ["well-known path", "the fixed address on a server where every client knows to look for the card"],
      ["skill", "one job an agent offers, listed on its card with tags"],
      ["interface", "one way to call the agent: an address, a transport and a protocol version"],
      ["bearer token", "a pass that works for whoever holds it, sent in a header"],
      ["header", "a labelled line sent alongside a message, outside its body, where credentials travel"],
      ["SDK", "software development kit: the libraries for building against a platform"],
      ["compatibility layer", "code in the newer SDK that also serves the older 0.3 version"],
      ["enterprise app", "the company-wide assistant where agents are registered so staff can use them"],
      ["register", "add an agent to the enterprise app so people can find and call it"],
      ["localhost", "an address that means this computer, so only you can reach it"],
      ["API key", "a long-lived secret string that lets a caller in; whoever holds a copy can use it"],
      ["signed card", "a card carrying a signature, so a consumer can tell it has not been tampered with"],
      ["agent gateway", "the central checkpoint where policy is enforced on calls between agents"],
      ["custom-agent flow", "the console's way of adding an agent to the enterprise app by hand"],
      ["task", "a unit of work with an id and a status, which the other agent tracks until it ends"],
      ["terminal state", "completed, failed, cancelled or rejected: the task has ended for good"],
      ["input required, auth required", "the two states that pause a task until the caller sends an answer or a credential"],
      ["poll, stream, push", "three ways to hear about changes: keep asking, keep a connection open, or be called back"],
      ["webhook", "an address of yours that another service calls when something happens"],
    ],
    metrics: [{ k: "tool", label: "Tool edge" }, { k: "agent", label: "Agent edge" }, { k: "callers", label: "0.3 callers that can use it" }, { k: "task", label: "The task" }],
    legend: [{ kind: "req", label: "a request" }, { kind: "res", label: "a reply" }, { kind: "msg", label: "a message to an agent" }, { kind: "bad", label: "a call that fails" }],
    goals: [
      { text: "When to use MCP and when to use A2A", step: 2 },
      { text: "MCP's three roles, and its one trust rule", step: 3 },
      { text: "What an agent card says, and what never goes on it", step: 4 },
      { text: "Why a version mismatch breaks agents, and the fix", step: 6 },
      { text: "A task's life, and three ways to hear about it", step: 8 },
    ],
    steps: [
      {
        short: "Islands", chapter: "problem", title: "Islands joined by glue",
        body: ["The incident researcher's orchestrator needs a tool server that searches code, and a Q&A specialist that another team built, in another framework, on another cloud.", "By default each pair is joined with <b>custom glue</b>: code written for that one connection, which breaks when either side changes. The industry fixed the same problem for documents with one protocol everyone speaks. For agents there are <b>two</b>."],
        metrics: { tool: { v: "custom glue", tone: "red" }, agent: { v: "custom glue", tone: "red" }, callers: "–", task: "–" },
        scene: { ents: { orch, tools, qa }, links: { m: L("orch", "tools", glue), a: L("orch", "qa", glue) }, flows: [{ route: ["m"], kind: "req", bounce: true, rate: 0.25, speed: 30 }, { route: ["a"], kind: "req", bounce: true, rate: 0.25, speed: 30 }] },
      },
      {
        short: "Two edges", chapter: "concept", title: "Two edges: MCP inside, A2A between",
        body: ["<b>MCP</b>, the Model Context Protocol, connects an agent to a tool or a data source: functions, files, records. Like a printer, the tool does exactly what it is told.", "<b>A2A</b>, the agent-to-agent protocol, connects an agent to another agent with its own reasoning, owner and cloud. The rule: MCP inside agents, A2A between agents."],
        pair: [{ title: "MCP: give a capability", text: "Read a row, search issues, post a message. The agent owns what happens next." }, { title: "A2A: delegate", text: "Hand the question to an agent that reasons for itself and belongs to someone else." }],
        callout: { kind: "tip", text: "A \"database agent\" that only runs the queries you give it is a tool wearing a name tag. Ask whether it reasons about the goal and belongs to someone else, not whether a model is inside." },
        metrics: { tool: { v: "MCP", tone: "green" }, agent: { v: "A2A", tone: "green" }, callers: "–", task: "–" },
        scene: (s) => { s.links = { m: L("orch", "tools", { label: "MCP", labelAt: 0.5 }), a: L("orch", "qa", { label: "A2A", labelAt: 0.5 }) };
          s.flows = [{ route: ["m"], kind: "req", label: "search", back: "res", bounce: true, rate: 0.3, speed: 40 }, { route: ["a"], kind: "msg", label: "a question", back: "res", bounce: true, rate: 0.25, speed: 40 }]; return s; },
      },
      {
        short: "MCP", chapter: "how", title: "MCP: host, client, server, and one trust rule",
        body: ["MCP has three roles. The orchestrator is the <b>host</b>. Inside it sits one <b>client</b> for each server. The <b>server</b> offers tools, resources and prompts, and the two talk in JSON-RPC, a simple request-and-reply format.", "One rule matters most: a tool server is an <b>external boundary</b>. Its results, and even the tool descriptions it advertises, are untrusted input that goes back into the model's reasoning."],
        table: { head: ["Transport", "Used for"], rows: [["A local subprocess", "development"], ["Streamable HTTP", "production"], ["The older event stream", "being retired"]] },
        metrics: { tool: { v: "MCP", tone: "green" }, agent: { v: "A2A", tone: "green" }, callers: "–", task: "–" },
        focus: ["orch", "tools"],
        scene: (s) => { s.links.a = L("orch", "qa"); s.ents.orch = Object.assign({}, orch, { tags: [{ text: "host: one client per server", tone: "muted" }] });
          s.ents.tools = Object.assign({}, tools, { tags: [{ text: "results are untrusted input", tone: "amber" }, { text: "tools, resources, prompts", tone: "blue" }] });
          s.flows = [{ route: ["m"], kind: "req", label: "JSON-RPC", back: "res", backLabel: "result", bounce: true, rate: 0.3, speed: 40 }]; return s; },
      },
      {
        short: "The card", chapter: "how", title: "The agent card: read it and you know how to call it",
        body: ["How does the orchestrator know how to talk to the specialist? It reads its <b>agent card</b>: a small JSON file served at a well-known path that every client knows to look at.", "The card says who the agent is, what it can do, what it supports and how to reach it. Two things never go on it: <b>identity</b>, which rides in the transport headers, and any <b>secret</b>, because the card is public."],
        table: { head: ["The card says", "For this specialist"], rows: [["Who", "qa-site-specialist, version 1.4.0"], ["What it can do", "one skill, search, tagged errors and fixes"], ["What it supports", "streaming yes, push notifications no"], ["How to reach it", "interfaces: a transport and a protocol version each"], ["Security", "the scheme it accepts: a bearer token"]] },
        metrics: { tool: { v: "MCP", tone: "green" }, agent: { v: "A2A", tone: "green" }, callers: "–", task: "–" },
        focus: ["orch", "qa", "card"],
        scene: (s) => { s.links.m = L("orch", "tools"); s.ents.orch = orch; s.ents.tools = tools; s.ents.card = Object.assign({}, card, { tags: [{ text: "at a well-known path", tone: "muted" }] });
          s.links.pub = L("qa", "card", { style: "dashed", heads: "none" }); s.links.rd = L("orch", "card", { label: "reads the card", labelAt: 0.62 });
          s.flows = [{ route: ["rd"], kind: "req", label: "fetch", back: "res", backLabel: "card", bounce: true, rate: 0.3, speed: 45 }]; return s; },
      },
      {
        short: "Mismatch", chapter: "problem", title: "Version mismatch: a 1.0 card, 0.3 callers",
        body: ["The protocol reached a stable 1.0, but much deployed enterprise tooling still speaks 0.3. The specialist runs the newer SDK, so its card lists only a <b>1.0 interface</b>.", "The orchestrator's client is pinned to 0.3. It expects a single url, finds a list, and <b>cannot parse</b> the card. The enterprise app consumes 0.3 too, so the agent <b>will not register</b>. A version mismatch is the most common reason two agents fail to work together."],
        table: { head: ["Caller", "Speaks", "Result"], rows: [["Orchestrator", "0.3", "cannot parse the card"], ["Enterprise app", "0.3", "will not register it"], ["A 1.0 client", "1.0", "fine"]] },
        metrics: { tool: { v: "MCP", tone: "green" }, agent: { v: "A2A", tone: "green" }, callers: { v: "0 of 2", tone: "red" }, task: "–" },
        focus: ["orch", "card", "app", "qa"],
        scene: (s) => { s.ents.app = app; s.ents.card = Object.assign({}, card, { tags: [{ text: "interfaces: 1.0 only", tone: "red" }] });
          s.links.rd = L("orch", "card", { style: "red", label: "cannot parse", labelTone: "red", labelAt: 0.62 }); s.links.ap = L("app", "card", { style: "red", label: "will not register", labelTone: "red", labelAt: 0.5 });
          s.flows = [{ route: ["rd"], kind: "bad", fail: 0.85, rate: 0.35, speed: 45 }, { route: ["ap"], kind: "bad", fail: 0.85, rate: 0.35, speed: 45 }]; return s; },
      },
      {
        short: "Both", chapter: "solution", title: "Advertise both versions, from a public address",
        body: ["A card carries a protocol version <b>per interface</b>, so one agent can advertise both. Add a 0.3 interface beside the 1.0 one; the SDK's compatibility layer serves it. Now the orchestrator parses the card and the enterprise app registers the agent.", "Before shipping, three more checks: a <b>public address</b>, not localhost; no API key on the card; and <b>sign</b> it, so a consumer can spot tampering."],
        table: { head: ["Change to the card", "What it fixes"], rows: [["Add a 0.3 interface", "the orchestrator parses it, the app registers it"], ["A public url, not localhost", "other services can reach it"], ["No API key", "readers of the card get nothing secret"], ["A signature", "a tampered copy is detected"]] },
        callout: { kind: "warn", text: "An agent added through the console's custom-agent flow does not pass through the agent gateway, where policy is enforced. Plan the deployment so it does." },
        metrics: { tool: { v: "MCP", tone: "green" }, agent: { v: "A2A", tone: "green" }, callers: { v: "2 of 2", tone: "green" }, task: "–" },
        focus: ["orch", "card", "app", "qa"],
        scene: (s) => { s.ents.card = Object.assign({}, card, { tags: [{ text: "1.0 and 0.3, signed", tone: "green" }] });
          s.links.rd = L("orch", "card", { label: "parses the 0.3 interface", labelTone: "green", labelAt: 0.62 }); s.links.ap = L("app", "card", { label: "registers", labelTone: "green", labelAt: 0.5 });
          s.flows = [{ route: ["rd"], kind: "req", back: "res", bounce: true, rate: 0.3, speed: 45 }, { route: ["ap"], kind: "req", back: "res", bounce: true, rate: 0.3, speed: 45 }, { route: ["a"], kind: "msg", rate: 0.3, speed: 40 }]; return s; },
      },
      {
        short: "A task", chapter: "how", title: "A message comes back as a task, and the task pauses",
        body: ["The orchestrator sends a twenty-minute research job. Instead of a plain reply it gets back a <b>task</b>: work with an id and a status that moves through set states.", "Two states <b>pause</b> it until the caller resumes it. Input required: the specialist needs something only the caller can give. Auth required: a tool needs a credential, which the caller fetches and sends in a header, never in the message."],
        table: { head: ["States", "What they mean"], rows: [["submitted, working", "in progress"], ["input required, auth required", "paused until the caller resumes it"], ["completed, failed, cancelled, rejected", "ended for good"]] },
        metrics: { tool: { v: "MCP", tone: "green" }, agent: { v: "A2A", tone: "green" }, callers: { v: "2 of 2", tone: "green" }, task: { v: "input required", tone: "amber" } },
        focus: ["orch", "qa", "task"],
        scene: (s) => { delete s.links.rd; delete s.links.ap; s.ents.card = Object.assign({}, card); s.ents.task = Object.assign({}, task, { label: "Task: paused, input required" });
          s.links.a = L("orch", "qa", { label: "A2A", labelAt: 0.5 });
          s.flows = [{ route: ["a"], kind: "msg", label: "research job", back: "res", backLabel: "task id", bounce: true, rate: 0.25, speed: 40 }]; return s; },
      },
      {
        short: "Done", chapter: "tradeoff", title: "Completed: how does the caller find out?",
        body: ["The orchestrator answers, the task resumes and finishes: <b>completed</b>, one of four end states with failed, cancelled and rejected. Nothing changes after that.", "A caller can hear about changes three ways. Here it chose <b>push</b>: it registered a webhook and disconnected, and the specialist called back when the task finished."],
        table: { head: ["Way", "How", "Watch for"], rows: [["Poll", "ask for the task by id every few seconds", "slow to notice, wastes requests"], ["Stream", "keep a connection open for updates", "subscribe again after a drop"], ["Push", "register a webhook, then disconnect", "secure the webhook and check the sender"]] },
        metrics: { tool: { v: "MCP", tone: "green" }, agent: { v: "A2A", tone: "green" }, callers: { v: "2 of 2", tone: "green" }, task: { v: "completed", tone: "green" } },
        focus: ["orch", "qa", "task", "hook"],
        scene: (s) => { s.ents.task = Object.assign({}, task, { segs: life, label: "Task: completed, ended for good" }); s.ents.hook = hook;
          s.links.h = L("qa", "hook", { style: "dashed", label: "called back", labelAt: 0.5 });
          s.flows = [{ route: ["h"], kind: "msg", label: "completed", rate: 0.3, speed: 45 }]; return s; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["<b>MCP</b> connects an agent to its tools and data. <b>A2A</b> connects it to other agents. MCP inside agents, A2A between them.", "A tool server is an external boundary: its results and descriptions are <b>untrusted input</b>.", "The <b>agent card</b> says who the agent is, what it can do and how to reach it; never identity, never a secret.", "Advertise <b>1.0 and 0.3</b> interfaces from a public address, and sign the card.", "A <b>task</b> moves through set states, can pause for input or a credential, and the caller hears by poll, stream or push."],
        metrics: { tool: { v: "MCP", tone: "green" }, agent: { v: "A2A", tone: "green" }, callers: { v: "2 of 2", tone: "green" }, task: { v: "completed", tone: "green" } },
        frame: "all",
        scene: (s) => { s.links.m = L("orch", "tools", { label: "MCP", labelAt: 0.5 }); delete s.links.h; s.ents.task.label = task.label;
          s.flows = [{ route: ["m"], kind: "req", back: "res", bounce: true, rate: 0.25, speed: 40 }, { route: ["a"], kind: "msg", back: "res", bounce: true, rate: 0.25, speed: 40 }]; return s; },
      },
    ],
  };
})();
