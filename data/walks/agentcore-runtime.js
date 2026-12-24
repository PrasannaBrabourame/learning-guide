/* Walkthrough on the AgentCore lab's Runtime tab: two customers each get a sealed microVM; follow
   session A through the contract its container keeps, the four ways it can be called, the network
   it may reach, what survives it, the bill for one turn, and the timer that deletes it. */
(window.WALKS = window.WALKS || {})["agentcore-runtime"] = (function () {
  const rt = { type: "zone", x: -6, y: -13, w: 18, d: 19, label: "Runtime: Amazon runs the machines", labelAt: "back", tint: "teal" };
  const vmA = { type: "rack", x: 0, y: 0, n: 2, s: 1.4, tint: "teal", label: "Session A's microVM", lit: ["busy", "busy"] };
  const vmB = { type: "rack", x: 6, y: -8, n: 2, s: 1.4, tint: "blue", label: "Session B's microVM", lit: ["busy", "busy"] };
  const custA = { type: "person", x: -3, y: 10, s: 1.3, label: "Customer A" };
  const custB = { type: "person", x: 14, y: -4, s: 1.3, label: "Customer B" };
  const box = { type: "doc", x: -9, y: 4, pile: 2, lines: 5, label: "The agent's container", tint: "paper", tags: [{ text: "built for arm64", tone: "blue" }, { text: "listens on port 8080", tone: "blue" }] };
  const chip = { type: "chip", x: -11, y: -5, glyph: "ARM", s: 0.9, label: "ARM chips, not x86" };
  const a2a = { type: "block", x: -11, y: -4, glyph: "A2A", tint: "violet", s: 0.85, label: "Another team's agent" };
  const mcp = { type: "block", x: -10, y: 5, glyph: "MCP", tint: "amber", s: 0.85, label: "An agent using your tools" };
  const screen = { type: "device", x: 9, y: 6, s: 0.8, screen: "teal", label: "The user's screen" };
  const inet = { type: "block", x: -11, y: -4, glyph: "web", tint: "rose", s: 0.9, label: "The internet" };
  const vpc = { type: "zone", x: 2, y: 7, w: 13, d: 10, label: "Your VPC", labelAt: "front", tint: "violet" };
  const eni = { type: "block", x: 4, y: 9, glyph: "ENI", tint: "violet", s: 0.7, label: "Network card" };
  const pdb = { type: "db", x: 11, y: 11, tint: "violet", label: "Private database" };
  const own = { type: "db", x: -9, y: -2, s: 0.9, tint: "teal", label: "A's own files" };
  const shared = { type: "db", x: 11, y: 11, tint: "amber", label: "Shared files: S3 or EFS" };
  const model = { type: "chip", x: -10, y: -9, glyph: "model", s: 1.1, label: "The model" };
  const cpu = { type: "bar", x: 9, y: 6, v: 15, max: 60, ghost: true, w: 1.5, tint: "green", label: "CPU billed", tags: [{ text: "15 of 60 s", tone: "green" }] };
  const mem = { type: "bar", x: 14, y: 1, v: 60, max: 60, ghost: true, w: 1.5, tint: "amber", label: "Memory billed", tags: [{ text: "all 60 s", tone: "amber" }] };
  const seg = (w, tint, text) => ({ w, tint, text });
  const life = { type: "timeline", x: 8, y: 12, unit: 2.1, label: "Session A: working, idle, then deleted",
    segs: [seg(1, "green", ""), seg(1, "amber", ""), seg(1, "green", ""), seg(3, "amber", "15 min quiet"), seg(1, "red", "")] };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const chatA = { route: ["a"], kind: "req", label: "question", back: "res", backLabel: "answer", bounce: true, rate: 0.35 };
  const chatB = { route: ["b"], kind: "req", back: "res", bounce: true, rate: 0.4 };
  const withAB = (extra) => Object.assign({ rt, vmA, vmB, custA, custB }, extra || {});
  return {
    title: "A sealed box for every conversation, and the bill for it",
    summary: "Two customers chat with one support agent and each gets a microVM of their own. Follow session A through the promises its container keeps, the four ways it can be called, the network it may reach, what survives it, the bill for one turn and the timer that deletes it.",
    plain: "Runtime is where the agent runs. Amazon runs the machines, and each conversation (a session) gets its own microVM: a tiny sealed virtual machine, deleted when the session ends. You never pick a server size. You pick how callers talk to the agent, what it may reach, what survives it and how long it may sit there. This walk follows one session from its first message to the timer that deletes it, and shows the bill.",
    reallife: "A hotel. Every guest gets a room of their own, and the room is cleared out when they leave, so the next guest finds nothing. The room is charged for every hour you hold it; room service only when you order it. If you simply wander off, housekeeping clears the room after a set quiet time.",
    startby: "Press Next to start two chats and watch a sealed box appear for each. Watch the lights on the boxes, the two bars and the strip of time slices. Arrow keys work too.",
    terms: [
      ["Runtime", "the managed place an agent runs: Amazon runs the machines, and you never pick a server size"],
      ["session", "one conversation with one customer, from first message to last"],
      ["microVM", "a tiny sealed virtual machine (a computer made in software); each session gets its own, deleted when the session ends"],
      ["container", "the agent's code packed with everything it needs to run, as one sealed package"],
      ["port", "a numbered door on a machine that a program listens at, such as 8080"],
      ["arm64", "the ARM family of processor chips, which Runtime's machines use"],
      ["x86", "the Intel family of processor chips most laptops have; a container built for it will not run here"],
      ["/invocations", "the address inside the container where each request arrives and your logic runs"],
      ["/ping", "the address that says whether the agent is alive, and whether it is busy"],
      ["protocol", "the agreed way two programs talk to each other"],
      ["HTTP", "the protocol web browsers and services use to ask for and send data"],
      ["MCP", "Model Context Protocol: a standard way for agents to reach tools; an MCP server is a tool server that speaks it"],
      ["A2A", "agent-to-agent: one agent calling another, even one built with a different toolkit"],
      ["AG-UI", "agent-to-user: built around the screen the user is watching, so words appear as they are written and tool calls show live"],
      ["tool", "an ordinary function the model can choose to call, such as looking up an order"],
      ["token", "a short-lived pass that proves who is calling"],
      ["VPC", "your own private network in the cloud"],
      ["network card (ENI)", "the connection that lets the agent reach into your VPC"],
      ["egress", "traffic going out of the agent's box"],
      ["EC2", "Amazon's virtual servers; data leaving through the network card is billed at their normal rates"],
      ["S3", "Amazon's shared file store"],
      ["EFS", "Amazon's shared file system that behaves like an ordinary disk"],
      ["the model", "the AI model the agent asks to think; while it does, the agent's box just waits"],
      ["CPU", "the computer's processor, the part that does the work"],
      ["memory", "here, the working memory the session's box holds while it is alive, not the agent's Memory service"],
      ["idle timeout", "how long a box may sit with nobody talking to it before it is deleted"],
      ["max lifetime", "the longest any one session may exist, however busy it is"],
      ["session ID", "the name that identifies one conversation"],
    ],
    metrics: [{ k: "boxes", label: "MicroVMs running" }, { k: "state", label: "Session A's box" }, { k: "cpu", label: "CPU billed, 60 s turn" }],
    legend: [{ kind: "req", label: "a request" }, { kind: "res", label: "a reply" }, { kind: "write", label: "files saved" }, { kind: "msg", label: "a question to the model" }],
    goals: [
      { text: "Why every session gets its own sealed box", step: 1 },
      { text: "The promises the agent's container must keep", step: 2 },
      { text: "How to choose the protocol, the network and the storage", step: 5 },
      { text: "What you pay for while the agent waits on the model", step: 6 },
      { text: "The two timers that delete a box", step: 7 },
    ],
    steps: [
      {
        short: "Two chats", chapter: "concept", title: "Two customers, two sealed boxes",
        body: ["Customer A and customer B open a chat with the same support agent at the same moment. Runtime gives each <b>session</b> its own <b>microVM</b>: a tiny, sealed virtual machine.", "A's box cannot see B's. When a session ends, its box is deleted, so the next customer finds nothing left behind."],
        pair: [{ title: "You never pick", text: "A server size. Amazon runs the machines." }, { title: "You do pick", text: "How callers talk to it, what it can reach, what survives it, and how long it may sit there.", tone: "green" }],
        metrics: { boxes: "2", state: { v: "working", tone: "green" } },
        focus: ["rt", "custA", "custB", "vmA", "vmB"],
        scene: { ents: withAB({ vmA: Object.assign({}, vmA, { tags: [{ text: "A's chat only", tone: "green" }] }), vmB: Object.assign({}, vmB, { tags: [{ text: "B's chat only", tone: "blue" }] }) }), links: { a: L("custA", "vmA"), b: L("custB", "vmB") }, flows: [chatA, chatB] },
      },
      {
        short: "Contract", chapter: "how", title: "The promises the container keeps",
        body: ["The agent ships as a <b>container</b>: its code packed with everything it needs. Runtime starts it inside the box and expects a few promises.", "It listens on <b>port 8080</b> and is built for <b>ARM chips</b>. Each message arrives at <code>/invocations</code>; <code>/ping</code> says whether it is alive and busy."],
        table: { head: ["Promise", "What Runtime expects"], rows: [["Port", "listens on 8080"], ["Chips", "linux/arm64: ARM, not Intel x86"], ["/invocations", "receives the request and runs your logic"], ["/ping", "alive or not, busy or not"], ["Package", "a zip up to 250 MB, or a container up to 2 GB"]] },
        callout: { kind: "warn", text: "A container built for Intel x86 chips is a common first failure. Build it for arm64." },
        metrics: { boxes: "2", state: { v: "working", tone: "green" } },
        focus: ["box", "chip", "vmA", "custA"],
        scene: (p) => { p.ents.vmA = vmA; p.ents.vmB = vmB; p.ents.box = box; p.ents.chip = chip; p.links.c = L("box", "vmA", { style: "dashed", label: "runs inside", labelAt: 0.45 });
          p.flows = [Object.assign({}, chatA, { label: "/invocations", backLabel: "answer" }), chatB]; return p; },
      },
      {
        short: "Callers", chapter: "technique", title: "Four ways to be called",
        body: ["The <b>protocol</b> is how callers talk to the agent. Customer A's app uses plain <b>HTTP</b>: ask, then wait for the answer. That is the default.", "Another team's agent can call yours over <b>A2A</b>. Agents reach a tool server you wrote over <b>MCP</b>. <b>AG-UI</b> streams to the user's screen as the agent works."],
        table: { head: ["Protocol and port", "Who calls"], rows: [["HTTP, 8080", "an app or a user, waiting for the answer"], ["MCP, 8000", "agents using a tool server you wrote"], ["A2A, 9000", "another team's agent, built another way"], ["AG-UI, 8080", "the user's screen, live as the agent works"]] },
        callout: { kind: "tip", text: "Runtime passes MCP messages through without reading them, so a tool server you already wrote runs unchanged." },
        metrics: { boxes: "2", state: { v: "working", tone: "green" } },
        focus: ["vmA", "custA", "a2a", "mcp", "screen"],
        scene: (p) => { delete p.ents.box; delete p.ents.chip; delete p.links.c;
          p.ents.a2a = a2a; p.ents.mcp = mcp; p.ents.screen = screen;
          p.links.a = L("custA", "vmA", { label: "HTTP 8080", labelAt: 0.45 });
          p.links.p2 = L("a2a", "vmA", { label: "A2A 9000", labelAt: 0.68 });
          p.links.p3 = L("mcp", "vmA", { label: "MCP 8000", labelAt: 0.4 });
          p.links.p4 = L("screen", "vmA", { label: "AG-UI 8080", labelAt: 0.4 });
          p.flows = [chatA, chatB, { route: ["p2"], kind: "req", back: "res", bounce: true, rate: 0.3 }, { route: ["p3"], kind: "req", back: "res", bounce: true, rate: 0.25 }, { route: ["p4"], kind: "res", label: "words", reverse: true, rate: 0.6 }]; return p; },
      },
      {
        short: "Network", chapter: "technique", title: "Who may call in, and what it may reach",
        body: ["By default the box is <b>public</b>: callers come in from the internet with a sign-in token, and the agent can reach the internet on the way out.", "This agent must also read a <b>private database</b> in your VPC. <b>VPC-connected egress</b> keeps the public address and adds a network card into your VPC."],
        table: { head: ["Posture", "Calls come in", "Reaches"], rows: [["Public, the default", "from the internet, with a token", "the internet"], ["VPC-connected egress", "the same way", "your VPC and the internet"], ["Fully private", "only from inside your VPC", "your VPC only"]] },
        callout: { kind: "warn", text: "Data leaving through that network card is billed at normal EC2 rates, an easy line to forget. Fully private suits regulated work, such as banks and hospitals." },
        metrics: { boxes: "2", state: { v: "working", tone: "green" } },
        focus: ["inet", "vmA", "vpc", "eni", "pdb"],
        scene: (p) => { for (const k of ["a2a", "mcp", "screen"]) delete p.ents[k]; for (const k of ["p2", "p3", "p4"]) delete p.links[k];
          p.links.a = L("custA", "vmA");
          p.ents.inet = inet; p.ents.vpc = vpc; p.ents.eni = eni; p.ents.pdb = pdb;
          p.links.i = L("inet", "vmA");
          p.links.e1 = L("vmA", "eni"); p.links.e2 = L("eni", "pdb");
          p.flows = [chatA, chatB, { route: ["i"], kind: "req", label: "token", back: "res", bounce: true, rate: 0.3 }, { route: ["e1", "e2"], kind: "req", label: "read", back: "res", backLabel: "rows", bounce: true, rate: 0.3 }]; return p; },
      },
      {
        short: "Files", chapter: "technique", title: "What survives when the box is deleted",
        body: ["By default nothing does: the box's files die with the session. That suits an agent that answers and forgets.", "<b>Managed session storage</b> keeps one session's files through a stop and a resume. <b>S3 files</b> or <b>EFS</b> are shared by many sessions, and need a VPC."],
        table: { head: ["Choice", "What survives", "Needs a VPC"], rows: [["Nothing (default)", "no files: they die with the session", "no"], ["Managed session storage", "this session's files, until 14 idle days", "no"], ["S3 files", "files shared across sessions, synced both ways", "yes"], ["Amazon EFS", "a shared disk many agents write at once", "yes"]] },
        metrics: { boxes: "2", state: { v: "working", tone: "green" } },
        focus: ["vmA", "vmB", "own", "vpc", "shared"],
        scene: (p) => { delete p.ents.inet; delete p.ents.eni; delete p.ents.pdb; delete p.links.i; delete p.links.e1; delete p.links.e2;
          p.ents.own = own; p.ents.shared = shared;
          p.links.o = L("vmA", "own"); p.links.s1 = L("vmA", "shared"); p.links.s2 = L("vmB", "shared");
          p.flows = [chatA, chatB, { route: ["o"], kind: "write", rate: 0.5 }, { route: ["s1"], kind: "write", rate: 0.4 }, { route: ["s2"], kind: "write", rate: 0.35 }]; return p; },
      },
      {
        short: "A turn", chapter: "how", title: "Working, then waiting on the model",
        body: ["Customer A asks a question. For 15 seconds the agent's own code works. For the other 45 seconds it waits for <b>the model</b> to answer.", "You pay for <b>CPU</b> only while the agent works. <b>Memory</b> is billed for all 60 seconds, at the most the session used."],
        table: { head: ["One 60-second turn", "Seconds", "Billed"], rows: [["The agent working", "15", "CPU and memory"], ["Waiting on the model", "45", "memory only"], ["CPU billed in all", "15 of 60", "25%"]] },
        callout: { kind: "tip", text: "The smallest memory you are ever billed for is 128 MB." },
        metrics: { boxes: "2", state: { v: "working, then waiting", tone: "amber" }, cpu: { v: "15 s (25%)", tone: "green" } },
        focus: ["vmA", "model", "cpu", "mem"],
        scene: (p) => { for (const k of ["vpc", "own", "shared"]) delete p.ents[k]; for (const k of ["o", "s1", "s2"]) delete p.links[k];
          p.ents.model = model; p.ents.cpu = cpu; p.ents.mem = mem;
          p.ents.vmA = Object.assign({}, vmA, { lit: ["busy", "ok"] });
          p.links.m = L("vmA", "model", { label: "waiting 45 s", labelAt: 0.38 });
          p.flows = [chatA, chatB, { route: ["m"], kind: "msg", label: "question", back: "res", backLabel: "answer", bounce: true, rate: 0.25, speed: 30 }]; return p; },
      },
      {
        short: "Timers", chapter: "how", title: "Idle, then deleted by a timer",
        body: ["Between turns the box is <b>idle</b>: memory is still billed, CPU is not. Customer A goes quiet, and after 15 minutes the <b>idle timeout</b> deletes A's box.", "A second timer, the <b>max lifetime</b>, ends any session after 8 hours, however busy. Whichever fires first wins. When A comes back with the same session ID, a fresh, empty box starts."],
        table: { head: ["What ends a session", "Set here to"], rows: [["Idle timeout", "900 s: 15 quiet minutes"], ["Max lifetime", "28,800 s: 8 hours in all"], ["StopRuntimeSession", "now, when your code asks"], ["Shutting down", "takes up to 15 seconds"]] },
        callout: { kind: "idea", text: "The session ID stays valid. Reusing it gets a fresh, empty box, never the old one." },
        changes: ["- Session A's box, after 15 quiet minutes", "+ A fresh, empty box for the same session ID", "~ Session B keeps working"],
        metrics: { boxes: "2", state: { v: "deleted, then fresh", tone: "red" }, cpu: { v: "15 s (25%)", tone: "green" } },
        focus: ["vmA", "vmA2", "life", "custA"],
        scene: (p) => { delete p.ents.cpu; delete p.ents.mem; delete p.ents.model; delete p.links.m;
          p.ents.vmA = Object.assign({}, vmA, { lit: ["off", "off"], state: "dead", label: "A's old box", tags: [{ text: "deleted", tone: "red" }] });
          p.ents.vmA2 = { type: "rack", x: -8, y: 4, n: 2, s: 1.4, tint: "teal", label: "A's fresh box", lit: ["busy", "busy"], tags: [{ text: "same session ID, empty", tone: "green" }] };
          p.ents.life = life;
          p.links.a = L("custA", "vmA2");
          p.flows = [chatA, chatB]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Every <b>session</b> gets its own <b>microVM</b>. Nobody shares a box, and Amazon runs the machines.", "The <b>container</b> listens on port 8080, is built for <b>ARM</b>, and answers <code>/invocations</code> and <code>/ping</code>.", "Pick the <b>protocol</b> by who calls: HTTP, MCP, A2A or AG-UI. Pick the <b>network</b> by what it must reach, and the <b>storage</b> by what must survive.", "<b>CPU</b> is billed only while the agent works; <b>memory</b> while the session lives.", "Two <b>timers</b> end a session, whichever fires first: 15 quiet minutes or 8 hours in all."],
        metrics: { boxes: "2", state: { v: "fresh", tone: "green" }, cpu: { v: "15 s (25%)", tone: "green" } },
        frame: "all",
      },
    ],
  };
})();
