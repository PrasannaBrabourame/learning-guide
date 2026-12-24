/* Walkthrough on The build tab: the incident researcher built in the day's order, from the most ready-made specialist
   to the most hand-made, on three runtimes. Tested locally it works; deployed, the root calls as its service account
   and meets a 403 until the roles are granted; then a CRM specialist with long-term memory is added. */
(window.WALKS = window.WALKS || {})["fde1-fbuild"] = (function () {
  const root = { type: "block", x: -1.9, y: 1.9, glyph: "root", label: "Root agent", tint: "orange", s: 1.35 };
  const hb = { type: "db", x: 0.6, y: 13.4, label: "Handbook datastore", tint: "amber", s: 0.95 };
  const app = { type: "device", x: -15.4, y: 1.4, screen: "blue", label: "Enterprise app" };
  const sp = (x, y, label, tint) => ({ type: "block", x, y, glyph: "agent", label, tint, s: 0.95 });
  const gh = sp(-7, -18, "GitHub", "slate");
  const qa = sp(3, -11, "Q&A site", "blue");
  const crm = sp(12.5, -4, "CRM documents", "teal");
  const bug = sp(18.5, 7, "Bug database", "violet");
  const mem = { type: "db", x: 22, y: -5, label: "Long-term memory", tint: "rose", s: 0.85 };
  const spec = { type: "doc", x: 18.5, y: 15.5, lines: 5, label: "Written spec" };
  const zManaged = { type: "zone", x: -11, y: -22, w: 8, d: 8, label: "managed runtime", labelAt: "right", tint: "teal" };
  const zRun = { type: "zone", x: -0.5, y: -15, w: 16.5, d: 14, label: "Cloud Run", labelAt: "right", tint: "blue" };
  const zKube = { type: "zone", x: 14.5, y: 3, w: 8, d: 8, label: "Kubernetes", labelAt: "right", tint: "violet" };
  const ghost = (e) => Object.assign({}, e, { state: "dim" });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const ok = (route, label) => ({ route: [route], kind: "req", label, back: "res", bounce: true, rate: 0.3, speed: 45 });
  const tag = (text, tone) => ({ text, tone });
  return {
    title: "The build: five specialists, three runtimes, one answer",
    summary: "Build the incident researcher in the day's order, from the most ready-made specialist to the most hand-made, on three runtimes. Test it locally, deploy it, meet the 403 every deployed root meets, fix it with a grant, then add a CRM specialist that remembers.",
    plain: "the system built in this lab is an internal assistant that researches a production error for an engineer. It is mixed on purpose: its specialists are written in different frameworks and run in different places, and they still work as one system because each is just an agent card at a web address. This walk builds it in the order of the day, from a one-command deploy to a specialist a coding agent wrote, then deploys the root and meets the permission error that costs people the most time.",
    reallife: "A new hire who tested every door in the building with your pass. On their first day alone, with their own pass, the doors know exactly who they are and still say no, until someone adds them to the list. Nothing about the doors changed; the pass did.",
    startby: "Press Next to add the specialists one at a time, each in the place it runs. Watch the links turn red when the deployed root meets its first 403, and green once the roles are granted. Arrow keys work too.",
    terms: [
      ["production error", "a fault in the live system that real users rely on"],
      ["root agent", "the top agent: it fans out to the specialists, joins what they find and writes the answer"],
      ["fan out", "send the same question to several helpers at once"],
      ["specialist", "an agent with one narrow job, such as searching the bug database"],
      ["cited answer", "an answer that says where each fact came from"],
      ["framework", "a ready-made kit of code you build an agent on"],
      ["agent card", "the public file that says who an agent is, what it can do and how to reach it"],
      ["runtime", "the place an agent runs, which starts it, keeps it running and gives it an address"],
      ["managed runtime", "the platform's own service for running agents; every call to it must carry a token"],
      ["Cloud Run", "a cloud service that runs an app for you and gives it a web address"],
      ["Kubernetes", "the manager that runs many containers across many computers and keeps the number you asked for running"],
      ["load balancer", "the public front door that spreads incoming calls across the copies of a service"],
      ["development kit", "the software kit for building agents that the lab uses"],
      ["the kit", "short for the development kit"],
      ["tool server", "a program that offers functions an agent may call"],
      ["tool filter", "a list of the tools an agent may use from a tool server, so it gets only what it needs"],
      ["OAuth", "a common standard for handing apps short-lived passes, called tokens"],
      ["token", "a pass that proves who is calling"],
      ["access token", "the short-lived OAuth pass the managed runtime asks for, proving which identity is calling"],
      ["credential", "anything that proves who you are, such as a token"],
      ["default credentials", "the identity a program picks up on its own: you on your machine, the service account once deployed"],
      ["IAM", "the cloud's permission system: who may do what to which resource"],
      ["role", "a named bundle of permissions"],
      ["grant", "an entry in IAM that gives an identity a role, such as permission to call a service"],
      ["LangGraph", "another framework for building agents, from a different company"],
      ["protocol server", "a small wrapper that lets an agent answer calls in the agent-to-agent protocol"],
      ["deterministic", "giving the same result every time for the same question"],
      ["1.0 and 0.3", "two versions of the agent-to-agent protocol; the root's client speaks 0.3, so a card must offer it too"],
      ["Q&A site", "a public question-and-answer website for programmers"],
      ["coding agent", "an AI program that reads a description, writes the code and runs the tests, going round until the tests pass"],
      ["specification", "a written description of what the code must do; spec for short"],
      ["vector", "a list of numbers that stands for the meaning of a piece of text"],
      ["vector search", "finding records by meaning: close vectors mean similar meaning"],
      ["embedding model", "the model that turns text into a vector"],
      ["workload identity", "a running program's own identity, granted only the roles its job needs"],
      ["data roles", "permissions to read a table or run queries on it"],
      ["local tool", "a function that runs inside the agent itself, not as a separate service"],
      ["datastore", "the searchable store of handbook pages that the handbook tool searches"],
      ["skill", "a packaged set of instructions the agent loads only when it needs it"],
      ["registry", "a shared catalogue where skills are kept for agents to load"],
      ["graph", "agents wired together as steps, so the root can fan out to all of them and join the results"],
      ["playground", "the local test page where you chat with the agent on your own machine"],
      ["virtual environment", "the project's private copy of Python and its libraries, in a folder"],
      ["packager", "the tool that bundles the code to send it to the managed runtime"],
      ["service account", "an identity for a program rather than a person; the deployed root calls as one"],
      ["status code", "the number a service sends back to say how a call went"],
      ["200", "the status code for success: the call worked"],
      ["401", "unauthenticated: no usable credential, so nobody knows who you are"],
      ["403", "forbidden: the caller is known but has no permission"],
      ["search-viewer and platform-user roles", "the two roles the root's service account needs to search the datastore and call the managed runtime"],
      ["enterprise app", "the company-wide assistant where agents are registered so staff can use them"],
      ["console", "the cloud's website, where you click instead of typing commands"],
      ["API", "a defined way for one program to ask another for something"],
      ["CRM", "customer relationship management: the system a company keeps its customer records in"],
      ["two-legged OAuth", "an app signs in as itself with its own id and secret; no person is involved"],
      ["long-term memory", "what an agent remembers about a person across conversations, kept apart from the current chat"],
      ["regional endpoint", "an address for a service in one region; memory is served only there"],
      ["user id", "the id of the person asking, passed along so the specialist knows whose memory to use"],
      ["public-access binding", "the setting that lets anyone call a Cloud Run service; a redeploy resets it"],
      ["GitHub", "a website where people store and share code"],
    ],
    metrics: [{ k: "live", label: "Specialists built" }, { k: "as", label: "The root calls as" }, { k: "code", label: "Status code back" }],
    view: { pad: 60 },
    legend: [{ kind: "req", label: "a call" }, { kind: "res", label: "a reply" }, { kind: "bad", label: "a refused call" }, { kind: "write", label: "a spec or a memory written" }],
    goals: [
      { text: "Why every specialist is just an agent card at a URL", step: 1 },
      { text: "The order of the build, most ready-made first", step: 4 },
      { text: "Why a deployed root gets 403, and what 401 means instead", step: 6 },
      { text: "The grant that fixes it, and where to create the enterprise app", step: 7 },
      { text: "What long-term memory needs to work", step: 8 },
    ],
    steps: [
      {
        short: "The plan", chapter: "concept", title: "One researcher, five specialists, three runtimes",
        body: ["The system you build is an internal assistant that researches a production error for an engineer. The <b>root agent</b> fans out to five specialists at once, joins what they find and writes one cited answer.", "It is mixed on purpose: different frameworks, different runtimes. It still works as one system because every specialist is just an <b>agent card at a URL</b>. The faded blocks are the plan. You build them from the most ready-made to the most hand-made."],
        table: { head: ["Specialist", "Built with", "Runs on"], rows: [["GitHub", "the kit and a hosted tool server", "the managed runtime"], ["Q&A site", "LangGraph, with no model", "Cloud Run"], ["Bug database", "written by a coding agent", "Kubernetes"], ["Handbook", "a local tool", "inside the root"], ["CRM documents", "the kit, with memory", "Cloud Run"]] },
        metrics: { live: 0, as: "not deployed yet", code: "not tested yet" },
        scene: { ents: { zManaged, zRun, zKube, root, gh: ghost(gh), qa: ghost(qa), crm: ghost(crm), bug: ghost(bug), hb: ghost(hb) }, links: {}, flows: [] },
      },
      {
        short: "One command", chapter: "how", title: "First, the most ready-made: one command",
        body: ["Start with the GitHub specialist. It is built with the development kit and a hosted tool server, with a <b>tool filter</b> so it gets only the tools it needs. It goes to the managed runtime with <b>one command</b>.", "The managed runtime is always locked. To call it, the root needs an OAuth <b>access token</b> from its default credentials, plus an IAM grant."],
        changes: ["+ GitHub specialist, on the managed runtime"],
        metrics: { live: 1, as: "not deployed yet", code: "not tested yet" },
        focus: ["root", "gh", "zManaged"],
        scene: (s) => { s.ents.gh = Object.assign({}, gh, { tags: [tag("kit + hosted tool server", "muted")] }); s.links.g = L("root", "gh", { label: "access token + grant", labelAt: 0.5 }); s.flows = [ok("g")]; return s; },
      },
      {
        short: "Any framework", chapter: "how", title: "Any framework works: LangGraph on Cloud Run",
        body: ["Next, prove the framework does not matter. The Q&A specialist is a LangGraph agent wrapped in a small protocol server. It has <b>no model at all</b>: its search is deterministic, the same every time.", "It runs on Cloud Run as a <b>public</b> service, so the root needs no token to call it. Its card advertises both the 1.0 and the 0.3 interface."],
        changes: ["+ Q&A specialist, public, on Cloud Run"],
        metrics: { live: 2, as: "not deployed yet", code: "not tested yet" },
        focus: ["root", "qa", "zRun"],
        scene: (s) => { s.ents.gh = gh; s.links.g = L("root", "gh"); s.ents.qa = Object.assign({}, qa, { label: "Q&A site: LangGraph, no model" }); s.links.q = L("root", "qa", { label: "no token", labelAt: 0.5 }); s.flows = [ok("q")]; return s; },
      },
      {
        short: "From a spec", chapter: "how", title: "Hand-made: a coding agent writes the specialist",
        body: ["The bug-database specialist is written by a <b>coding agent</b> from a written specification: a vector search that finds past incidents by meaning. It runs on Kubernetes behind a public load balancer, so calls need no token, but its own <b>workload identity</b> needs two read-only data roles.", "One trap: the table holds 768-number vectors made by one embedding model. Turn the question into numbers with the <b>same model</b>."],
        callout: { kind: "warn", text: "A question embedded with a different model lives in a different space, so every distance it produces is meaningless." },
        changes: ["+ Bug-database specialist, on Kubernetes", "+ Its workload identity: two read-only data roles"],
        metrics: { live: 3, as: "not deployed yet", code: "not tested yet" },
        focus: ["root", "bug", "spec", "zKube"],
        scene: (s) => { s.ents.qa = qa; s.links.q = L("root", "qa"); s.ents.spec = spec; s.ents.bug = Object.assign({}, bug, { tags: [tag("two read-only data roles", "violet")] });
          s.links.sp = L("spec", "bug", { style: "dashed" }); s.links.b = L("root", "bug", { label: "no token", labelAt: 0.5 });
          s.flows = [{ route: ["sp"], kind: "write", label: "spec", rate: 0.3, speed: 35 }, ok("b")]; return s; },
      },
      {
        short: "Test locally", chapter: "how", title: "Compose the graph and test it locally",
        body: ["The handbook is not a separate service. It is a <b>local tool</b> inside the root: an enterprise search datastore, plus a skill loaded on demand from a registry.", "Compose everything as a graph and test it in the playground. Every call succeeds, because locally every call runs <b>as you</b>, with your own credentials and your own permissions."],
        changes: ["+ Handbook: a local tool inside the root", "~ The whole graph tested in the playground"],
        metrics: { live: 4, as: "you, in the playground", code: { v: "200 OK", tone: "green" } },
        scene: (s) => { delete s.ents.spec; delete s.links.sp; s.ents.bug = bug; s.links.b = L("root", "bug"); s.ents.hb = hb; s.links.h = L("root", "hb");
          s.ents.root = Object.assign({}, root, { tags: [tag("playground: runs as you", "green")] });
          s.flows = [ok("g"), ok("q"), ok("b"), ok("h")]; return s; },
      },
      {
        short: "403", chapter: "problem", title: "Deployed, the root meets a 403",
        body: ["Deploy the root to the managed runtime. First delete the local <b>virtual environment</b>: its interpreter is a link to a file outside the project, and the packager rejects it. The server rebuilds the libraries anyway.", "Now the root calls as its <b>service account</b>, not as you. The GitHub specialist and the datastore know exactly who is calling, and say no: <b>403</b>."],
        table: { head: ["Code", "Means"], rows: [["401", "nobody knows who you are: no usable credential"], ["403", "they know exactly who you are, and the answer is no"]] },
        callout: { kind: "warn", text: "200 in the playground and 403 once deployed means the credential changed, not the code." },
        metrics: { live: 4, as: { v: "its service account", tone: "amber" }, code: { v: "403", tone: "red" } },
        focus: ["root", "gh", "hb"],
        scene: (s) => { s.ents.root = Object.assign({}, root, { tags: [tag("deployed: calls as its service account", "amber")] });
          s.links.g = L("root", "gh", { style: "red", label: "403", labelTone: "red", labelAt: 0.5 }); s.links.h = L("root", "hb", { style: "red", label: "403", labelTone: "red", labelAt: 0.5 });
          s.flows = [{ route: ["g"], kind: "bad", fail: 0.9, rate: 0.35, speed: 45 }, { route: ["h"], kind: "bad", fail: 0.85, rate: 0.35, speed: 45 }, ok("q"), ok("b")]; return s; },
      },
      {
        short: "Grant", chapter: "solution", title: "Grant the roles, then register the root",
        body: ["The fix is a grant, not new code. Give the root's service account the search-viewer and platform-user roles, and allow a minute or two for the change to spread. Both calls now return 200.", "Then register the root in the <b>enterprise app</b>. Create that app in the <b>console</b>: creating it through the API skips a setup step, and the later publish fails."],
        table: { head: ["Who", "Needs"], rows: [["The root's service account", "search-viewer and platform-user roles"], ["The bug-database specialist", "two read-only data roles"], ["Any caller of the managed runtime", "an access token and an IAM grant"]] },
        metrics: { live: 4, as: "its service account", code: { v: "200 OK", tone: "green" } },
        focus: ["root", "gh", "hb", "app"],
        scene: (s) => { s.ents.root = Object.assign({}, root, { tags: [tag("roles granted", "green")] }); s.links.g = L("root", "gh", { label: "200", labelTone: "green", labelAt: 0.5 }); s.links.h = L("root", "hb", { label: "200", labelTone: "green", labelAt: 0.5 });
          s.ents.app = app; s.links.a = L("app", "root", { label: "registered", labelAt: 0.45 });
          s.flows = [ok("g"), ok("h"), { route: ["a"], kind: "req", label: "a question", back: "res", bounce: true, rate: 0.3, speed: 40 }]; return s; },
      },
      {
        short: "Memory", chapter: "how", title: "Extend it: a CRM specialist that remembers",
        body: ["Last, a CRM specialist: built with the kit, it signs in to the CRM with <b>two-legged OAuth</b> and runs on public Cloud Run. Give it <b>long-term memory</b>.", "The root must forward the real user id, or the specialist falls back to a per-conversation id and forgets the user. And every redeploy resets the public-access binding, so add it back each time."],
        table: { head: ["Long-term memory is", "So"], rows: [["regional", "point it at a regional endpoint"], ["kept per user", "forward the real user id"], ["facts, written in the background", "state a fact, then wait a short while"]] },
        changes: ["+ CRM specialist, public, on Cloud Run", "+ Long-term memory, per user"],
        metrics: { live: 5, as: "its service account", code: { v: "200 OK", tone: "green" } },
        focus: ["root", "crm", "mem", "zRun"],
        scene: (s) => { delete s.ents.root.tags; s.links.g = L("root", "gh"); s.links.h = L("root", "hb"); s.links.a = L("app", "root");
          s.ents.crm = crm; s.ents.mem = mem;
          s.links.c = L("root", "crm", { label: "real user id", labelAt: 0.55 }); s.links.m = L("crm", "mem", { style: "dashed" });
          s.flows = [{ route: ["c"], kind: "req", label: "user id", back: "res", bounce: true, rate: 0.3, speed: 45 }, { route: ["m"], kind: "write", label: "a fact", rate: 0.3, speed: 35 }]; return s; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Build from the most <b>ready-made</b> to the most <b>hand-made</b>: a one-command deploy, any framework, then a specialist a coding agent wrote.", "Every specialist is just an <b>agent card at a URL</b>, whatever framework or runtime is behind it.", "Locally the root runs <b>as you</b>; deployed, it runs as its <b>service account</b>.", "<b>401</b>: nobody knows who you are. <b>403</b>: known, and refused until you grant the role.", "<b>Long-term memory</b> is regional, per user, and stores facts; forward the real user id."],
        metrics: { live: 5, as: "its service account", code: { v: "200 OK", tone: "green" } },
        frame: "all",
        scene: (s) => { s.ents.crm = crm; s.links.c = L("root", "crm");
          s.flows = ["g", "q", "c", "b", "h"].map((r) => ({ route: [r], kind: "req", back: "res", bounce: true, rate: 0.25, speed: 45 })); return s; },
      },
    ],
  };
})();
