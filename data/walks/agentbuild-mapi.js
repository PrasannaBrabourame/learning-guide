/* Walkthrough on the Managed API tab: a sales analyst agent is defined once on the control plane (create
   returns an operation to poll and check), then run on the data plane, where the sandbox is built at the
   first run, the agent reaches only what its definition lists, and an ungranted service account makes a
   mounted bucket fail as file not found. */
(window.WALKS = window.WALKS || {})["agentbuild-mapi"] = (function () {
  const zC = { type: "zone", x: -11.5, y: -11.5, w: 10, d: 10, tint: "violet", label: "Agents API: control plane", labelAt: "back" };
  const zD = { type: "zone", x: 1.5, y: 1.5, w: 10, d: 10, tint: "teal", label: "Interactions API: data plane", labelAt: "front" };
  const you = { type: "person", x: -7.5, y: 7.5, label: "You", s: 1.2 };
  const seg = (text, tint) => ({ w: 2, tint, text });
  const op = { type: "timeline", x: -8, y: -3, unit: 1.2, label: "The operation" };
  const def = { type: "doc", x: -5, y: -8, pile: 1, lines: 6, label: "The definition", tint: "paper", s: 1.3 };
  const runs = { type: "cells", x: 4, y: 10, n: 6, cols: 3, fill: [], tint: "teal", glyphs: ["1", "2", "3", "4", "5", "6"], s: 1.2, label: "The runs" };
  const box = { type: "block", x: 8, y: 3, label: "The sandbox", glyph: "agent", tint: "slate", s: 1.25 };
  const sa = { type: "block", x: 6, y: -3, label: "Service account", glyph: "login", tint: "amber", s: 1 };
  const bucket = { type: "db", x: 5.5, y: -8.5, label: "Your bucket, mounted", tint: "blue", s: 1.15 };
  const web = { type: "block", x: 12, y: -9, label: "The public web", glyph: "web", tint: "slate", s: 1 };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const T = (text, t) => ({ text, tone: t });
  const M = (defs, n, box, read) => ({ defs: String(defs), runs: String(n), box: box ? { v: "built", tone: "green" } : "not built", read });
  const poll = (back) => ({ route: ["k1"], kind: "ping", label: "done yet?", bounce: true, back: "res", backLabel: back, rate: 0.32 });
  const BAD = { t: "rose", state: "bad" };
  return {
    title: "Define the agent once, then run it as often as you like",
    summary: "Define a sales analyst agent once on the control plane, wait for the operation, then run it on the data plane. See the one field you can never change, when the sandbox is built, and the missing permission that shows up as file not found.",
    plain: "the platform keeps an agent in two parts. The definition says what the agent is, and stays until you delete it. A run is one job, and is thrown away after. This walk defines an analyst, runs it, and finds the one permission people forget.",
    reallife: "A recipe card and the meals cooked from it. You write the card once and keep it in the drawer. Each meal is cooked for one evening and gone, and the card never changes because of it.",
    startby: "Press Next to call create and see what comes back. Arrow keys work too.",
    terms: [
      ["API", "a defined way for one program to ask another for something"],
      ["Agents API", "the control plane: where you create, read, list, update and delete agent definitions"],
      ["Interactions API", "the data plane: where you run an agent; each call starts one run"],
      ["control plane", "the side that defines and keeps things; here, agent definitions"],
      ["data plane", "the side that does the work; here, the runs"],
      ["definition", "the stored description of the agent: its name, instructions, tools and what it may reach"],
      ["run", "one use of the agent for one task; the platform calls it an interaction, and it is disposable"],
      ["interaction", "the platform's word for one run"],
      ["virtual machine", "a computer simulated in software that you rent in the cloud; it stays until you delete it"],
      ["storage bucket", "a named container for files in cloud storage"],
      ["long-running operation", "what create returns instead of the agent: a handle to work happening in the background"],
      ["handle", "a ticket you keep, so you can check on that background work later"],
      ["poll", "ask again and again whether the work is finished"],
      ["SDK", "software development kit: the ready-made client library; it polls for you"],
      ["REST", "calling the web API directly with plain web requests; then you poll yourself"],
      ["id", "the agent's name, here cymbal-merch-analyst; it becomes the resource name and can never change"],
      ["resource name", "the name the platform stores the agent under"],
      ["cymbal-merch-analyst", "the example agent: an analyst for merchandise sales that have dropped"],
      ["base_agent", "the platform foundation agent your instructions run on"],
      ["system_instruction", "the persona and rules that shape the agent's judgement"],
      ["tools", "actions offered to the model; the model decides which to use, with which arguments, in what order"],
      ["base_environment", "the sandbox settings: its type, the mounted sources and the network allowlist"],
      ["sandbox", "the walled-off workspace where the agent runs code and reads files"],
      ["source", "storage attached to the sandbox; only two kinds exist, a bucket and a skill"],
      ["mount", "attach a storage folder so it appears inside the sandbox at a path"],
      ["/.agent/data", "the path where a mounted bucket appears inside the sandbox"],
      ["/.agent/skills", "the path where a mounted skill appears inside the sandbox"],
      ["skill", "a packaged set of instructions from the registry, mounted into the sandbox"],
      ["pin", "use one fixed version instead of tracking the latest, so an update cannot change behaviour silently"],
      ["file system", "the always-on tool for reading and writing files in the sandbox"],
      ["web search", "an opt-in tool; it needs egress to reach anything"],
      ["egress", "requests or data leaving the sandbox for the outside network"],
      ["allowlist", "the list of outside addresses the sandbox may reach; it starts empty"],
      ["MCP", "Model Context Protocol: a standard way for a model to reach outside tools and systems"],
      ["token", "a short-lived pass that lets a program use a service; it expires, so it is supplied with each run"],
      ["service account", "a login used by a program rather than a person; the platform reads your bucket as one"],
      ["per-project", "one for each cloud project"],
      ["file not found", "the message the run gets when the read fails; here the real cause is a missing permission"],
      ["production", "the live system that real users depend on"],
    ],
    metrics: [{ k: "defs", label: "Definitions" }, { k: "runs", label: "Runs" }, { k: "box", label: "Sandbox" }, { k: "read", label: "Bucket read" }],
    legend: [{ kind: "ping", label: "polling: done yet?" }, { kind: "res", label: "an answer coming back" }, { kind: "write", label: "the definition being built" }, { kind: "req", label: "a call, a task or a read" }, { kind: "msg", label: "a run naming its agent" }, { kind: "bad", label: "a request that is refused" }],
    goals: [
      { text: "Why an agent is split into a definition and its runs", step: 1 },
      { text: "What create hands back, and the check people skip", step: 3 },
      { text: "The field you can never change, and when the sandbox is built", step: 4 },
      { text: "Why the agent reaches only what you listed", step: 6 },
      { text: "The missing permission that shows up as file not found", step: 7 },
    ],
    steps: [
      {
        short: "Two planes", chapter: "concept", title: "One API defines the agent; the other runs it",
        body: ["The <b>Agents API</b> is the control plane. You write down what the agent is: its name, personality, tools and workspace. That definition stays, like a virtual machine or a storage bucket, until you delete it.", "The <b>Interactions API</b> is the data plane. Each run there names the agent and does one task. <b>One definition, many runs.</b>"],
        pair: [{ title: "Agents API: control plane", text: "Define once and keep it: create, read, list, update, delete." }, { title: "Interactions API: data plane", text: "Run it as often as you like. Each run is for one task, then thrown away." }],
        metrics: M(0, 0, false, null),
        scene: {
          ents: {
            zC, zD, you,
            def: Object.assign({}, def, { state: "dim", tags: [T("what the agent is", "violet")] }),
            runs: Object.assign({}, runs, { tags: [T("each run: one task", "blue")] }),
          },
          links: { n1: L("runs", "def", { label: "by name", style: "dashed" }) },
          flows: [],
        },
      },
      {
        short: "Create", chapter: "how", title: "Create hands back an operation, not the agent",
        body: ["You call <code>agents.create</code> with the id <code>cymbal-merch-analyst</code>, a base agent and instructions. You do not get the agent back.", "You get a <b>long-running operation</b>: a handle to work happening in the background. You <b>poll</b> it, asking again and again, until it reports done."],
        changes: ["+ An operation, still running", "~ The definition: being built"],
        metrics: M(0, 0, false, null),
        focus: ["you", "op", "def"],
        scene: (p) => {
          p.ents.op = Object.assign({}, op, { segs: [seg("running", "amber"), seg("running", "amber"), { w: 2, tint: null }] });
          p.ents.def = Object.assign({}, def, { state: "dim", tags: [T("being built", "amber")] });
          p.links.k1 = L("you", "op");
          p.links.k2 = L("op", "def");
          p.flows = [poll("not yet"), { route: ["k2"], kind: "write", rate: 0.4 }];
          return p;
        },
      },
      {
        short: "Check it", chapter: "technique", title: "Done is not the same as worked",
        body: ["The operation reports <b>done</b>, and the definition exists. Check it anyway: an operation can report done and still carry an error rather than an agent.", "The <b>SDK</b> runs this polling loop for you and returns the finished agent. Call the web API directly, through REST, and you poll and check yourself."],
        pair: [{ title: "With the SDK", text: "It polls for you and hands back the finished agent." }, { title: "With REST", text: "You poll until done, then check for an error yourself." }],
        changes: ["~ The operation: done", "+ The definition, checked"],
        metrics: M(1, 0, false, null),
        focus: ["you", "op", "def"],
        scene: (p) => {
          p.ents.op = Object.assign({}, op, { segs: [seg("running", "amber"), seg("running", "amber"), seg("done", "green")] });
          p.ents.you = Object.assign({}, you, { tags: [T("check: an error, or the agent?", "amber")] });
          p.ents.def = Object.assign({}, def, { tags: [T("no error: ready", "green")] });
          p.flows = [poll("done")];
          return p;
        },
      },
      {
        short: "Fields", chapter: "concept", title: "Six fields, and the id is fixed forever",
        body: ["The definition is a short form. The <b>id</b> is the one field you can never change: it becomes the resource name. A description tells people what the agent is for.", "<b>base_environment</b> describes the sandbox, but nothing is built yet. It is built when the first run starts, so defining an agent is cheap."],
        table: { head: ["Field", "What it does"], rows: [["id", "names the agent; can never change"], ["base_agent", "the engine under your instructions"], ["system_instruction", "persona and rules"], ["tools", "offered actions; the model picks which, and in what order"], ["base_environment", "the sandbox: type, sources, allowlist"]] },
        changes: ["- The operation, finished", "+ The sandbox, described but not built"],
        metrics: M(1, 0, false, null),
        focus: ["def", "box"],
        scene: (p) => {
          delete p.ents.op; delete p.links.k1; delete p.links.k2; delete p.ents.you.tags;
          p.ents.def = Object.assign({}, def, { tags: [T("id: never changes", "amber")] });
          p.ents.box = Object.assign({}, box, { state: "dim", tags: [T("not built yet", "muted")] });
          p.flows = [];
          return p;
        },
      },
      {
        short: "First run", chapter: "how", title: "A run names the agent, and only now is the sandbox built",
        body: ["On the data plane, <code>interactions.create</code> names the agent and hands it a task: Umbrella sales dropped 18%.", "This first <b>run</b> is when the <b>sandbox</b> gets built. The run exists for this one task; the definition stays."],
        changes: ["+ Run 1", "+ The sandbox, built now"],
        metrics: M(1, 1, true, null),
        focus: ["you", "runs", "box", "def"],
        scene: (p) => {
          delete p.ents.def.tags;
          p.ents.runs = Object.assign({}, runs, { fill: [{ t: "teal", state: "lit" }], tags: [T("Umbrella sales dropped 18%", "blue")] });
          p.ents.box = Object.assign({}, box, { tags: [T("built at run 1", "green")] });
          p.links.t1 = L("you", "runs");
          p.links.s1 = L("runs", "box");
          p.flows = [{ route: ["t1"], kind: "req", label: "task", rate: 0.3 }, { route: ["n1"], kind: "msg", rate: 0.35 }, { route: ["s1"], kind: "req", rate: 0.35 }];
          return p;
        },
      },
      {
        short: "Reach", chapter: "technique", title: "It can reach only what the definition lists",
        body: ["What the agent can touch is a <b>list you wrote</b>, not a result of where it runs. Sources come in two kinds: a bucket at <code>/.agent/data</code> and a skill at <code>/.agent/skills</code>.", "Running code and the file system are always on. Web search is opt-in, and the network <b>allowlist</b> starts empty, so the web stays out of reach."],
        table: { head: ["What", "Can it reach it?"], rows: [["Your bucket", "if mounted, and read is granted"], ["A skill", "if mounted; pin the version for production"], ["The public web", "only with search offered and egress open"], ["An outside system over MCP", "with a fresh token on each run"], ["Any other bucket or host", "never"]] },
        callout: { kind: "tip", text: "Opening the allowlist to every address is right while you build. Narrow it before production." },
        changes: ["+ Your bucket, mounted", "+ The public web, blocked"],
        metrics: M(1, 1, true, { v: "not tried", tone: "amber" }),
        focus: ["box", "bucket", "web"],
        scene: (p) => {
          delete p.ents.runs.tags;
          p.ents.box = Object.assign({}, box, { tags: [T("code, files: always on", "green")] });
          p.ents.bucket = bucket;
          p.ents.web = Object.assign({}, web, { tags: [T("allowlist: empty", "red")] });
          p.links.m1 = L("box", "bucket", { style: "dashed" });
          p.links.w1 = L("box", "web", { style: "red" });
          p.flows = [{ route: ["w1"], kind: "req", fail: 0.55, rate: 0.3 }];
          return p;
        },
      },
      {
        short: "The trap", chapter: "problem", title: "The mount appears, then the read says file not found",
        body: ["The sandbox does not read your bucket as <b>you</b>. The platform reads it as a per-project <b>service account</b>, and nobody granted that account read access.", "Creating the agent still worked and the mount still appears. The read fails at run time, inside the run, as <b>file not found</b>. That points at everything except the cause."],
        changes: ["+ The service account, with no read access", "~ Run 1: file not found"],
        metrics: M(1, 1, true, { v: "fails: file not found", tone: "red" }),
        focus: ["runs", "box", "sa", "bucket"],
        scene: (p) => {
          delete p.ents.box.tags; delete p.links.m1;
          p.ents.sa = Object.assign({}, sa, { tags: [T("no read access", "red")] });
          p.ents.runs = Object.assign({}, runs, { fill: [BAD], tags: [T("file not found", "red")] });
          p.links.a1 = L("box", "sa");
          p.links.a2 = L("sa", "bucket");
          p.flows = [{ route: ["a1", "a2"], kind: "req", label: "read", fail: 0.8, rate: 0.32 }];
          return p;
        },
      },
      {
        short: "Grant, rerun", chapter: "solution", title: "Grant the service account read access, and the runs work",
        body: ["Give that <b>service account</b> read access on the bucket. Now the read inside each run succeeds.", "Run it again, and again: <b>one definition, many runs</b>. Each run is disposable; the definition stays until you delete it."],
        callout: { kind: "idea", text: "What can it touch? The answer is a list you can read, not a property of where it happens to run." },
        changes: ["~ Service account: read granted", "+ Runs 2, 3 and 4"],
        metrics: M(1, 4, true, { v: "works", tone: "green" }),
        focus: ["runs", "box", "sa", "bucket", "def"],
        scene: (p) => {
          p.ents.sa = Object.assign({}, sa, { tags: [T("read granted", "green")] });
          p.ents.runs = Object.assign({}, runs, { fill: [BAD, "teal", "teal", { t: "teal", state: "lit" }], tags: [T("4 runs, 1 definition", "blue")] });
          p.flows = [{ route: ["a1", "a2"], kind: "req", label: "read", bounce: true, back: "res", backLabel: "data", rate: 0.3 }, { route: ["n1"], kind: "msg", rate: 0.4 }, { route: ["t1"], kind: "req", label: "task", rate: 0.3 }];
          return p;
        },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["The <b>Agents API</b> defines the agent once and keeps it; the <b>Interactions API</b> runs it, one disposable run per task.", "Create returns a <b>long-running operation</b>: poll until done, then check for an error.", "The <b>id</b> can never change, and the sandbox is built at the <b>first run</b>, so defining is cheap.", "The agent reaches only what the definition lists, and the allowlist starts empty.", "Grant the <b>service account</b> read on your bucket, or the read fails as file not found."],
        metrics: M(1, 4, true, { v: "works", tone: "green" }),
        frame: "all",
        scene: (p) => { delete p.ents.web.tags; p.flows = [{ route: ["a1", "a2"], kind: "req", bounce: true, back: "res", rate: 0.25 }, { route: ["n1"], kind: "msg", rate: 0.35 }]; return p; },
      },
    ],
  };
})();
