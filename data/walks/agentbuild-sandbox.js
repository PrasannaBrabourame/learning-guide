/* Walkthrough on the Sandbox & security tab: the agent sits in a keyless sandbox and tries five ways out.
   Only the mounted bucket opens, through a token cut for that one bucket; the other bucket, an unmounted
   repository, an outside host and a stray MCP token are all stopped. Then the three layers, the 7-day
   timer, and hardening the allowlist through REST, which today's release refuses. */
(window.WALKS = window.WALKS || {})["agentbuild-sandbox"] = (function () {
  const box = { type: "zone", x: -4.5, y: -4.5, w: 9, d: 9, tint: "teal", label: "The sandbox", labelAt: "right" };
  const agent = { type: "block", x: 0, y: 0, label: "The agent", glyph: "agent", tint: "teal", s: 1.3 };
  const sa = { type: "block", x: -1, y: -7, label: "Service account", glyph: "login", tint: "amber", s: 1 };
  const mounted = { type: "db", x: -2, y: -14, label: "Mounted bucket", tint: "blue", s: 1.15 };
  const other = { type: "db", x: 8, y: -12, label: "Another bucket", tint: "slate", s: 1.05 };
  const repo = { type: "db", x: -12, y: 0, label: "An unmounted repository", tint: "slate", s: 1.05 };
  const you = { type: "person", x: -7, y: 11, label: "You", s: 1.2 };
  const host = { type: "block", x: 2.5, y: 11.5, label: "An outside host", glyph: "web", tint: "slate", s: 1 };
  const mcp = { type: "block", x: 12, y: 2, label: "The MCP endpoint", glyph: "MCP", tint: "violet", s: 1 };
  const gate = { type: "block", x: -4, y: 7, label: "1 · Project access (IAM)", glyph: "gate", tint: "violet", s: 1.05 };
  const agent2 = { type: "block", x: 0, y: 4, label: "A second agent", glyph: "agent", tint: "teal", s: 1.05 };
  const clock = { type: "timeline", x: 11.5, y: 1.5, unit: 0.7, label: "The 7-day timer: each run resets it", segs: [{ w: 2, tint: "teal", text: "run" }, { w: 4, tint: "slate", text: "quiet" }, { w: 2, tint: "teal", text: "run" }, { w: 7, tint: "green", text: "7 days again" }] };
  const req = { type: "doc", x: -2.5, y: 11.5, pile: 1, lines: 4, label: "The update request", tint: "paper", s: 1.1 };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const T = (text, t) => ({ text, tone: t });
  const dim = (e) => Object.assign({}, e, { state: "dim" });
  const EMPTY = { v: "empty", tone: "green" };
  const M = (ok, blocked, ttl, allow) => ({ ok: String(ok), blocked: String(blocked), ttl, allow: allow || EMPTY });
  return {
    title: "Five ways out of the sandbox, and the only one that opens",
    summary: "The agent sits in a sandbox with no keys and tries five ways out. Only the bucket you mounted opens. Then see the three layers behind that, the 7-day timer, and why narrowing the allowlist is refused today.",
    plain: "the agent works inside a small machine that holds no keys. It can reach only what you handed it: each mounted source gets its own cut-down key, and the network starts closed. This walk tries every way out and shows which protection stops each one.",
    reallife: "A contractor in a locked room with the files they were given, a key to one cabinet and no phone. Ask them to fetch another cabinet's files or post something out, and they simply cannot.",
    startby: "Press Next to let the agent read the bucket you mounted. Arrow keys work too.",
    terms: [
      ["sandbox", "the walled-off small machine where the agent runs code"],
      ["Linux", "a free operating system that most servers run"],
      ["Bash", "a text window where you type commands"],
      ["Python 3.11", "a version of the Python programming language"],
      ["pandas", "a Python library for working with tables of data"],
      ["numpy", "a Python library for fast maths on numbers"],
      ["SDK", "software development kit: a ready-made library; google-genai is the one for calling the AI models"],
      ["Node 20", "a version of Node.js, which runs JavaScript"],
      ["mount", "attach a storage source so it appears inside the sandbox"],
      ["bucket", "a named container for files in cloud storage"],
      ["service account", "a login used by a program rather than a person; the platform reads your data as one, per project"],
      ["token", "a pass that lets a program use a service"],
      ["downscoped token", "a token cut down to open one mounted source and nothing else"],
      ["repository", "a store for code and its history"],
      ["credentials", "the keys and passwords that prove who you are"],
      ["ambient credentials", "keys left lying in the machine, so any code running there can use them"],
      ["outside host", "a computer on the internet, outside your project"],
      ["egress", "anything leaving the sandbox for the outside network"],
      ["allowlist", "the list of the only places it may reach; it starts empty"],
      ["MCP", "Model Context Protocol: a standard way for a model to reach tools and documents"],
      ["endpoint", "the address where a service listens for requests"],
      ["declared endpoint", "the one address you named for that MCP server"],
      ["header", "extra information sent with a web request; here it carries the MCP token"],
      ["IAM", "identity and access management: the project's rules for who may do what"],
      ["project", "the cloud workspace that owns your agents, buckets and permissions"],
      ["aiplatform.user", "the role that may run the agent"],
      ["aiplatform.admin", "the role that may create, update or delete agents"],
      ["time to live", "how long the sandbox stays without use; here 7 days"],
      ["environment id", "the name of a sandbox; agents that pass the same one share it"],
      ["definition", "the stored description of the agent; kept until you delete it"],
      ["hardening", "tightening the settings before real users rely on it"],
      ["domain", "a web address such as cymbal.example; *.cymbal.example means every address ending in it"],
      ["wildcard", "the * sign in an allowlist: it stands for every domain"],
      ["API", "a defined way for one program to ask another for something"],
      ["REST", "calling the web API directly with plain web requests, rather than through the client library"],
      ["client library", "ready-made code for calling the API from Python"],
      ["PATCH", "the web request that changes part of something that already exists"],
      ["update_mask", "names the part of the agent the update may change; here base_environment"],
      ["base_environment", "the sandbox settings: type, mounted sources and network allowlist"],
      ["sources", "the mounts, such as your bucket; an update must send them again"],
      ["INVALID_ARGUMENT", "the code the API sends back when it does not accept a value"],
      ["release", "the version of the platform running now"],
      ["production", "the live system that real users depend on"],
      ["result accessor", "the call that hands back a run's output, or raises an error"],
      ["usage block", "the counts of tokens a run used, for cost and speed"],
      ["latency", "how long a run takes"],
      ["thought tokens", "the words the model spent thinking before it answered"],
      ["stream of steps", "the record of each step the agent took, in order"],
      ["identifier", "a name the API uses, such as the agent's id"],
      ["page size", "how many items one list request returns"],
    ],
    metrics: [{ k: "ok", label: "Reads allowed" }, { k: "blocked", label: "Attempts blocked" }, { k: "ttl", label: "Sandbox timer" }, { k: "allow", label: "Allowlist" }],
    legend: [{ kind: "req", label: "a read, a send or a request" }, { kind: "res", label: "data coming back" }, { kind: "msg", label: "a token" }, { kind: "bad", label: "an attempt that is stopped" }],
    goals: [
      { text: "What is in the sandbox, and what is not", step: 1 },
      { text: "Why the mounted bucket opens and nothing else does", step: 2 },
      { text: "The one idea under the whole security model", step: 3 },
      { text: "The three layers, and who may run or change an agent", step: 5 },
      { text: "How to harden the allowlist, and what happens today", step: 8 },
    ],
    steps: [
      {
        short: "In the box", chapter: "concept", title: "A small Linux machine with tools and no keys",
        body: ["The sandbox is a small <b>Linux</b> machine made for your agent. It starts with tools installed, and <b>no keys to anything</b>.", "It can write files, run commands and analyse data at once. It cannot reach anything you did not hand it."],
        table: { head: ["It has", "What that means"], rows: [["Files that persist", "files, logic and state survive across turns"], ["A Bash terminal", "it runs commands and scripts"], ["Python 3.11 and Node 20", "with pandas, numpy and the google-genai SDK; anything it installs stays"], ["A closed network", "an allowlist decides what it may reach"]] },
        metrics: M(0, 0, null),
        scene: {
          ents: {
            box, you,
            agent: Object.assign({}, agent, { tags: [T("no keys inside", "green")] }),
            sa: dim(sa), mounted: dim(mounted), other: dim(other), repo: dim(repo), host: dim(host), mcp: dim(mcp),
          },
          links: {},
          flows: [],
        },
      },
      {
        short: "The mount", chapter: "how", title: "The mounted bucket opens; the next bucket does not",
        body: ["The agent reads the bucket you mounted. The read goes through the platform's <b>service account</b>, with a <b>downscoped token</b>: a key cut to open that one bucket.", "Ask for a different bucket in the same project, and that token does not open it. Mounting one bucket gives no path to another."],
        pair: [{ title: "The mounted bucket", text: "Read, through a token for that one bucket.", tone: "green" }, { title: "Another bucket", text: "Blocked: the token covers the mounted source only.", tone: "red" }],
        changes: ["+ A read of the mounted bucket", "+ Another bucket: blocked"],
        metrics: M(1, 1, null),
        focus: ["agent", "sa", "mounted", "other"],
        scene: (p) => {
          delete p.ents.agent.tags;
          p.ents.sa = sa;
          p.ents.mounted = Object.assign({}, mounted, { tags: [T("token for this bucket only", "green")] });
          p.ents.other = Object.assign({}, other, { tags: [T("blocked", "red")] });
          p.links.a1 = L("agent", "sa");
          p.links.a2 = L("sa", "mounted");
          p.links.a3 = L("sa", "other", { style: "red" });
          p.flows = [{ route: ["a1", "a2"], kind: "req", label: "read", bounce: true, back: "res", backLabel: "data", rate: 0.3 }, { route: ["a1", "a3"], kind: "req", fail: 0.8, rate: 0.3 }];
          return p;
        },
      },
      {
        short: "No keys", chapter: "technique", title: "Nobody mounted the repository, so there is nothing to log in with",
        body: ["Now the agent tries a repository nobody mounted. <b>Blocked.</b> The sandbox holds no <b>ambient credentials</b>, no standing access, so there is nothing to log in with.", "That is the idea under everything: <b>your personal credentials never enter the sandbox</b> where the agent runs code."],
        callout: { kind: "idea", text: "Ambient credentials would mean code inside could reach whatever the environment could. Here there are none to find." },
        changes: ["+ The repository: blocked", "~ Your keys: still with you"],
        metrics: M(1, 2, null),
        focus: ["agent", "repo", "you"],
        scene: (p) => {
          delete p.ents.mounted.tags; delete p.ents.other.tags;
          p.ents.repo = Object.assign({}, repo, { tags: [T("blocked: no keys", "red")] });
          p.ents.you = Object.assign({}, you, { tags: [T("your keys stay with you", "green")] });
          p.links.r1 = L("agent", "repo", { style: "red" });
          p.flows = [{ route: ["r1"], kind: "req", fail: 0.38, rate: 0.3 }];
          return p;
        },
      },
      {
        short: "Nothing leaves", chapter: "technique", title: "Data cannot leave, and the MCP token goes to one address",
        body: ["The agent tries to send the data to an outside host. <b>Blocked</b>: the network <b>allowlist</b> starts empty, so there is nowhere to send it.", "The MCP token rides in a header that travels only to its <b>declared endpoint</b>. Aimed at any other host, it is stopped too."],
        changes: ["+ Data to an outside host: blocked", "+ MCP token to its endpoint: delivered", "+ MCP token to another host: blocked"],
        metrics: M(1, 4, null),
        focus: ["agent", "host", "mcp"],
        scene: (p) => {
          delete p.ents.repo.tags; delete p.ents.you.tags;
          p.ents.host = Object.assign({}, host, { tags: [T("allowlist: empty", "red")] });
          p.ents.mcp = Object.assign({}, mcp, { tags: [T("declared endpoint", "green")] });
          p.links.h1 = L("agent", "host", { style: "red" });
          p.links.h2 = L("agent", "host", { via: [[5.5, 5.5]], style: "red" });
          p.links.m1 = L("agent", "mcp");
          p.flows = [{ route: ["h1"], kind: "req", label: "data", fail: 0.39, rate: 0.28 }, { route: ["m1"], kind: "msg", label: "token", rate: 0.3 }, { route: ["h2"], kind: "msg", label: "token", fail: 0.44, rate: 0.28 }];
          return p;
        },
      },
      {
        short: "Three layers", chapter: "concept", title: "Three layers, and one idea underneath",
        body: ["Layer 1, <b>IAM</b>, decides who may call at all: <code>aiplatform.user</code> runs the agent, <code>aiplatform.admin</code> creates and changes it.", "Layer 2, the <b>service account</b>, reads your data with one-source tokens. Layer 3, the sandbox, holds no keys and keeps the network closed."],
        table: { head: ["Layer", "What it does"], rows: [["1 IAM", "who may call: user runs, admin changes"], ["2 Service account", "reads your data with a token for one source"], ["3 Isolated sandbox", "no ambient keys; egress closed by default"]] },
        changes: ["+ Layer 1, project access", "~ Layers 2 and 3, numbered"],
        metrics: M(1, 4, null),
        focus: ["you", "gate", "agent", "sa", "mounted"],
        scene: (p) => {
          for (const id of ["other", "repo", "host", "mcp"]) delete p.ents[id];
          for (const id of ["a3", "r1", "h1", "h2", "m1"]) delete p.links[id];
          delete p.ents.mounted.tags;
          p.ents.box = Object.assign({}, box, { label: "3 · The sandbox" });
          p.ents.sa = Object.assign({}, sa, { label: "2 · Service account" });
          p.ents.gate = Object.assign({}, gate, { tags: [T("user runs, admin changes", "violet")] });
          p.ents.agent = Object.assign({}, agent, { tags: [T("no keys, network closed", "green")] });
          p.links.g1 = L("you", "gate");
          p.links.g2 = L("gate", "agent");
          p.flows = [{ route: ["g1", "g2"], kind: "req", label: "run", rate: 0.3 }, { route: ["a1", "a2"], kind: "req", bounce: true, back: "res", rate: 0.3 }];
          return p;
        },
      },
      {
        short: "Lifecycle", chapter: "how", title: "The sandbox lives 7 days, and each run restarts the clock",
        body: ["The sandbox has a <b>time to live</b> of 7 days. Every new run resets the timer, so an agent in use stays available.", "The agent's definition is separate: it is stored until you delete it. Several agents can share one sandbox by passing the same <b>environment id</b>, to work on the same files."],
        changes: ["+ The 7-day timer", "+ A second agent, same environment id"],
        metrics: M(1, 4, { v: "7 days", tone: "green" }),
        focus: ["agent", "agent2", "clock"],
        scene: (p) => {
          delete p.ents.gate.tags; delete p.ents.agent.tags;
          p.ents.clock = clock;
          p.ents.agent2 = Object.assign({}, agent2, { tags: [T("same environment id", "blue")] });
          p.flows = [];
          return p;
        },
      },
      {
        short: "Harden", chapter: "solution", title: "Narrow the allowlist with a REST update",
        body: ["To build it, you opened the allowlist to every domain: <code>*</code>. Hardening is mostly one move: replace it with the domains the agent needs.", "Updates work only through <b>REST</b>, not the client library. Send <code>update_mask=base_environment</code>, <b>resend the existing sources</b>, and the narrowed list."],
        table: { head: ["In the update", "Value"], rows: [["update_mask", "base_environment"], ["sources", "the existing ones, sent again"], ["allowlist", "*.cymbal.example, was *"]] },
        changes: ["- The timer and the second agent", "+ A PATCH request, through REST"],
        metrics: M(1, 4, { v: "7 days", tone: "green" }, { v: "* → *.cymbal.example", tone: "amber" }),
        focus: ["req", "gate", "agent"],
        scene: (p) => {
          delete p.ents.clock; delete p.ents.agent2;
          p.ents.req = req;
          p.ents.gate = Object.assign({}, gate, { tags: [T("admin: may change it", "violet")] });
          p.ents.agent = Object.assign({}, agent, { tags: [T("allowlist: * → *.cymbal.example", "amber")] });
          p.links.p1 = L("req", "gate");
          p.flows = [{ route: ["p1", "g2"], kind: "req", label: "PATCH", rate: 0.3 }];
          return p;
        },
      },
      {
        short: "Refused today", chapter: "tradeoff", title: "Today the platform turns the narrow list away",
        body: ["Domain-level allowlisting is the production goal, but the current release accepts only <code>{\"domain\": \"*\"}</code>. A specific host is <b>refused</b>.", "Learn the pattern, and expect that refusal until fine-grained allowlisting ships. Meanwhile, <b>operate defensively</b>."],
        callout: { kind: "warn", text: "The reply: INVALID_ARGUMENT: Only domain '*' is supported now." },
        table: { head: ["Practice", "Why"], rows: [["Use the result accessor", "it raises an error instead of handing you a half-formed object"], ["Log the usage block of every run", "cost and latency; thought tokens show how hard it worked"], ["Keep the parsed stream of steps", "it answers why the agent decided this"], ["Design around the limits", "identifier length, page size when listing"]] },
        metrics: M(1, 4, { v: "7 days", tone: "green" }, { v: "* only, for now", tone: "red" }),
        focus: ["req", "gate", "agent"],
        scene: (p) => {
          p.ents.agent = Object.assign({}, agent, { tags: [T("refused: only * accepted", "red")] });
          p.flows = [{ route: ["p1", "g2"], kind: "req", label: "PATCH", bounce: true, back: "bad", backLabel: "INVALID_ARGUMENT", rate: 0.28 }];
          return p;
        },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["The sandbox is a small Linux machine with tools installed and <b>no keys to anything</b>.", "Only what you mounted opens: a <b>downscoped token</b> covers one source, and an unmounted repository has nothing to log in with.", "Egress is closed by default, and an MCP token travels only to its <b>declared endpoint</b>.", "Three layers: IAM, the platform service account, the isolated sandbox. Your personal credentials never enter the sandbox.", "The sandbox lives 7 days from the last run. Narrowing the allowlist goes through REST, and today only <code>*</code> is accepted."],
        metrics: M(1, 4, { v: "7 days", tone: "green" }, { v: "* only, for now", tone: "red" }),
        frame: "all",
        scene: (p) => {
          delete p.ents.gate.tags; delete p.ents.agent.tags;
          Object.assign(p.ents, { other, repo, host, mcp });
          p.links.a3 = L("sa", "other", { style: "red" });
          p.links.r1 = L("agent", "repo", { style: "red" });
          p.links.h1 = L("agent", "host", { style: "red" });
          p.links.m1 = L("agent", "mcp");
          p.flows = [{ route: ["a1", "a2"], kind: "req", bounce: true, back: "res", rate: 0.25 }, { route: ["r1"], kind: "req", fail: 0.38, rate: 0.25 }, { route: ["h1"], kind: "req", fail: 0.39, rate: 0.25 }, { route: ["m1"], kind: "msg", rate: 0.25 }];
          return p;
        },
      },
    ],
  };
})();
