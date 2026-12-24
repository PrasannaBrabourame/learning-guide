/* Walkthrough on day two's "Identity without secrets" tab: a token pasted into six agents' settings moves into
   the credential vault once, the agent proves who it is with its own identity, rotating the key drops from six
   redeploys to none, and then the fleet is made visible and an over-granted agent is cut down to four roles.
   Drawn by assets/walk.js. */
(window.WALKS = window.WALKS || {})["fde2-gident"] = (function () {
  const put = (e, extra) => Object.assign({}, e, extra);
  const agent = { type: "block", x: 0, y: 0, glyph: "agent", tint: "orange", s: 1.3, label: "Support agent" };
  const copies = { type: "stack", x: -9, y: 9, n: 6, max: 6, tint: "rose", s: 1.2, label: "Copies of the token" };
  const tool = { type: "block", x: 10, y: -10, glyph: "MCP", tint: "blue", s: 1.05, label: "Code-hosting server" };
  const principal = { type: "layers", x: -15, y: -7, s: 0.9, label: "Its identity", items: [{ text: "this deployment", tint: "orange" }, { text: "location", tint: "teal" }, { text: "project", tint: "blue" }, { text: "organisation", tint: "violet" }] };
  const vault = { type: "db", x: 18, y: 8, s: 1.4, tint: "violet", label: "Credential vault" };
  const admin = { type: "person", x: 27, y: 4, tint: "sand", label: "Platform admin" };
  const traces = { type: "doc", x: -13, y: -4, pile: 3, s: 1.3, label: "Traces" };
  const cr = { type: "block", x: 18, y: 8, glyph: "agent", tint: "teal", s: 1.15, label: "Cloud Run agent" };
  const perm = { type: "bar", x: 27, y: 4, v: 95, max: 100, ghost: true, tint: "red", s: 1.1, label: "What it can change" };
  const dash = { type: "device", x: 18, y: 18, screen: "rose", s: 1.05, label: "Posture dashboard" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  return {
    title: "Take the secret out of the agent, then see every agent and what it may touch",
    summary: "A code-hosting token pasted into six agents' settings moves into the credential vault once. Each agent proves who it is with its own identity, rotating the key drops from six redeploys to none, and then the fleet is made visible and an agent with far too much power is cut down to four roles.",
    plain: "an agent should prove who it is, not carry a password. Each deployed agent gets an identity the platform issues and signs. The secret it needs lives once, in a vault, and a permission says which identities may read it. At call time the agent asks the vault as itself and the credential is added to the outgoing request, so your code never holds it. Then two consoles show the fleet, built from traces and discovery, and flag any agent holding far more power than it needs.",
    reallife: "A hotel. Each guest's key card is their identity; the safe in the back office is the vault; the receptionist's book says which card may open which safe. When a safe's combination changes, nobody needs a new key card. And the night manager's screen shows every guest who has a key to too many rooms.",
    startby: "Press Next and watch the pile of token copies on the left shrink to nothing, then the red bar on the right drop as the agent loses power it never needed. Arrow keys work too.",
    terms: [
      ["token", "here, a secret string a system issues to prove that a caller may use it"],
      ["credential", "any secret that proves the right to use a system: a key, a token or a password"],
      ["redeploy", "build and release the agent again so that a change takes effect"],
      ["container", "the sealed package a program runs in"],
      ["identity", "who the agent is, proved by a pass the platform issues and signs, not by a stored secret"],
      ["principal", "the named identity a permission is granted to"],
      ["SPIFFE", "an open standard for naming a program and proving its identity"],
      ["managed runtime", "the platform's service that hosts and runs deployed agents for you"],
      ["Cloud Run", "Google Cloud's service that runs an app for you and gives it a web address"],
      ["service account", "a login used by a program rather than a person"],
      ["credential vault", "the service that stores each credential once and hands it only to identities allowed to read it"],
      ["auth provider", "one stored credential in the vault, with its own permissions"],
      ["IAM", "the cloud's permission system: which identity may do what on which resource"],
      ["agent-identity user", "the one role that lets an identity read a provider in the vault"],
      ["API key", "a fixed secret string a system issues to its callers"],
      ["OAuth", "the standard way to let an app act on your behalf without handing it a password"],
      ["two-legged OAuth", "the app signs in as itself with an id and a secret; no person is involved"],
      ["three-legged OAuth", "a person approves on the system's own sign-in page; the agent never sees their password"],
      ["CRM", "customer relationship management: the system a company keeps its customer records in"],
      ["MCP", "Model Context Protocol: a standard way for an agent to reach tools over the network"],
      ["header provider", "a small function that adds the credential to each request just before it is sent"],
      ["rotate", "replace a credential with a new one"],
      ["topology graph", "the console's map of agents and tools, with lines drawn from their traces"],
      ["posture dashboard", "the console that lists security findings about agents, such as too many permissions"],
      ["trace", "the step-by-step record of one request"],
      ["span", "one recorded step inside a trace, such as one call to the model"],
      ["exporter", "the piece that ships spans to the cloud's tracing service"],
      ["agent card", "the public description of an agent and how to reach it"],
      ["role", "a named bundle of permissions"],
      ["editor role", "a broad role that can change nearly everything in a project"],
      ["Policy Analyzer", "the tool that shows exactly what a grant lets an identity do"],
      ["recommender", "the tool that suggests a smaller role from about 90 days of real use"],
      ["reverse shell", "a hidden channel an attacker uses to drive a machine from outside"],
      ["IAM role", "a named bundle of permissions you grant to somebody"],
      ["OAuth token", "a pass that lets an app act for a person without knowing their password"],
      ["token exchange", "swapping a grant for a fresh, short-lived token for one target"],
      ["tool server", "a program that advertises functions an agent may call"],
    ],
    metrics: [{ k: "copies", label: "Copies of the token" }, { k: "rotate", label: "Redeploys to change it" }, { k: "roles", label: "Cloud Run agent's access" }],
    legend: [{ kind: "req", label: "a call to a tool" }, { kind: "ping", label: "asking as itself" }, { kind: "res", label: "the credential back" }, { kind: "write", label: "a trace or an update" }],
    goals: [
      { text: "Why a pasted token is a liability", step: 1 },
      { text: "An identity of the agent's own", step: 2 },
      { text: "The vault, one role, and the call-time hand-over", step: 4 },
      { text: "Rotating with no redeploy", step: 5 },
      { text: "Seeing the fleet and cutting excess power", step: 8 },
    ],
    steps: [
      {
        short: "Six copies", chapter: "problem", title: "One token, pasted into six agents' settings",
        body: ["Six agents call the same code-hosting tool server, so its token is pasted into each one's <b>settings file</b>. Anyone who can read those settings has a copy.", "A prompt can trick an agent into revealing it, or an attacker inside the container can copy it. And changing it means <b>editing and redeploying</b> all six agents."],
        table: { head: ["How it leaks", "Who gets it"], rows: [["Reading the settings", "anyone with access to them"], ["A tricked prompt", "whoever wrote the prompt"], ["A broken-into container", "the attacker inside"]] },
        metrics: { copies: { v: 6, tone: "red" }, rotate: { v: 6, tone: "red" }, roles: "–" },
        focus: ["agent", "copies", "tool"],
        scene: { ents: { agent, copies: put(copies, { tags: [{ text: "one in each agent", tone: "red" }] }), tool }, links: { t: L("agent", "tool") }, flows: [{ route: ["t"], kind: "req", label: "token", back: "res", bounce: true, rate: 0.35 }] },
      },
      {
        short: "Identity", chapter: "concept", title: "Give the agent an identity of its own",
        body: ["Each deployed agent gets an <b>identity</b> the platform manages. On the managed runtime it is a <b>principal</b> in the SPIFFE format, tied to one deployment. On Cloud Run, the agent acts as its <b>service account</b>.", "The principal reads like an address: organisation, project, location, then this one deployment. It is short-lived and signed, and it cannot be forged or replayed in another project."],
        table: { head: ["Part of the address", "What it pins down"], rows: [["Organisation, project", "whose agent it is"], ["Location", "where it runs"], ["This deployment", "one rollout that never changes"]] },
        callout: { kind: "idea", text: "That identity carries the three A's: who is calling (authentication), what it may do (authorisation), and who did what, in the logs (attribution)." },
        metrics: { copies: { v: 6, tone: "red" }, rotate: { v: 6, tone: "red" }, roles: "–" },
        focus: ["agent", "principal"],
        scene: (p) => { p.ents.principal = principal; p.ents.agent = put(agent, { tags: [{ text: "signed, short-lived", tone: "green" }] }); p.links.id = L("principal", "agent", { style: "dashed" }); return p; },
      },
      {
        short: "The vault", chapter: "technique", title: "Store the secret once, in the vault",
        body: ["Move the token into the <b>credential vault</b>, stored once as an auth provider. <b>IAM</b> decides which identities may read it, through one role: <b>agent-identity user</b>.", "The six settings files now hold only the provider's name. There is nothing left in an agent worth stealing."],
        table: { head: ["Provider", "Stores", "Fits"], rows: [["API key", "the key", "a code-hosting server"], ["Two-legged OAuth", "an app id and secret", "a CRM, no user signed in"], ["Three-legged OAuth", "the user's consent", "a mailbox or a drive"]] },
        callout: { kind: "tip", text: "IAM takes a minute or two. If the first call after a grant fails, wait and retry before changing anything." },
        changes: ["- Six copies of the token", "+ One auth provider in the vault", "+ One role for the agent's identity"],
        metrics: { copies: { v: "1, in the vault", tone: "green" }, rotate: { v: 6, tone: "red" }, roles: "–" },
        focus: ["agent", "vault", "copies"],
        scene: (p) => { p.ents.copies = put(copies, { n: 0, tags: [{ text: "none left", tone: "green" }] }); p.ents.vault = put(vault, { tags: [{ text: "stored once", tone: "green" }] }); p.ents.agent = agent;
          p.links.v = L("agent", "vault", { style: "dashed", label: "agent-identity user", labelAt: 0.5 }); p.flows = [{ route: ["t"], kind: "req", bounce: true, rate: 0.3 }]; return p; },
      },
      {
        short: "Call time", chapter: "how", title: "At call time: ask as itself, then hand it over",
        body: ["When the agent calls the tool, it asks the vault for the credential <b>as its own identity</b>. The vault returns it, and it is <b>injected</b> into the outgoing request.", "Your code never sees the raw secret, and OAuth tokens are refreshed for you. The same vault serves two kinds of tool."],
        pair: [{ title: "A remote tool server (MCP)", text: "A header provider adds the credential to each request just before it is sent." }, { title: "Your own function", text: "The credential arrives as an argument; the function takes the token and calls the system." }],
        callout: { kind: "warn", text: "An empty answer means the hand-over failed before your tool ran. Look in the runtime logs for a token-exchange error." },
        metrics: { copies: { v: "1, in the vault", tone: "green" }, rotate: { v: 6, tone: "red" }, roles: "–" },
        focus: ["agent", "vault", "tool"],
        scene: (p) => { p.ents.vault = vault; delete p.ents.principal; delete p.links.id;
          p.flows = [{ route: ["v"], kind: "ping", label: "I am the agent", back: "res", backLabel: "token", bounce: true, rate: 0.3 }, { route: ["t"], kind: "req", label: "token added", rate: 0.3 }]; return p; },
      },
      {
        short: "Rotate", chapter: "solution", title: "Change the key once, redeploy nothing",
        body: ["Time to replace the key. Before, that meant six settings files, <b>six redeploys</b>, and the old key still working until the last one finished. Now an admin makes <b>one update</b> to the provider.", "The next call from any of the six agents gets the new key. To cut one agent off, remove its single IAM grant."],
        pair: [{ title: "Pasted into each agent", text: "6 files to edit, 6 redeploys, the old key alive until the last.", tone: "red" }, { title: "In the vault", text: "1 update, 0 redeploys, and the next call gets the new key.", tone: "green" }],
        changes: ["~ The key: old → new, in one place", "~ Redeploys to change it: 6 → 0"],
        metrics: { copies: { v: "1, in the vault", tone: "green" }, rotate: { v: 0, tone: "green" }, roles: "–" },
        focus: ["vault", "admin", "agent"],
        scene: (p) => { p.ents.admin = admin; p.ents.vault = put(vault, { tags: [{ text: "new key", tone: "green" }] }); p.links.a = L("admin", "vault");
          p.flows = [{ route: ["a"], kind: "write", label: "new key", rate: 0.3 }, { route: ["v"], kind: "ping", back: "res", backLabel: "new key", bounce: true, rate: 0.3 }]; return p; },
      },
      {
        short: "On the map", chapter: "technique", title: "Make every agent show up on the map",
        body: ["Two consoles show the fleet: the <b>topology graph</b> and the <b>posture dashboard</b>. Both read the same inputs, <b>traces</b> and discovery, and both update in batches, so a full picture can take hours.", "On the managed runtime, discovery and trace permission come built in. This Cloud Run agent must be registered from its agent card, and its service account allowed to write traces. Until then it is missing."],
        table: { head: ["A trace needs", "Without it"], rows: [["The tracing library installed", "no spans are made"], ["An exporter set at start-up", "spans go nowhere"], ["Permission to write traces", "every export is refused"]] },
        callout: { kind: "tip", text: "While the map catches up, search the traces for one model-call span. If it is there, tracing works." },
        metrics: { copies: { v: "1, in the vault", tone: "green" }, rotate: { v: 0, tone: "green" }, roles: "–" },
        focus: ["agent", "traces", "cr", "tool"],
        scene: (p) => { delete p.ents.vault; delete p.ents.admin; delete p.ents.copies; delete p.links.v; delete p.links.a;
          p.ents.traces = traces; p.ents.cr = put(cr, { state: "dim", tags: [{ text: "not on the map yet", tone: "red" }] }); p.links.sp = L("agent", "traces", { style: "dashed" }); p.links.c = L("cr", "tool", { style: "dashed" });
          p.flows = [{ route: ["t"], kind: "req", bounce: true, rate: 0.3 }, { route: ["sp"], kind: "write", label: "span", rate: 0.45 }]; return p; },
      },
      {
        short: "Too much", chapter: "problem", title: "A hurried grant: the editor role",
        body: ["Now registered and traced, the Cloud Run agent shows up, and so does a problem. Its service account was given the broad <b>editor</b> role, the way a hurried team does. The posture dashboard lists it under <b>excessive permissions</b>.", "Policy Analyzer proves the scope at once: that one role can act on nearly every kind of resource in the project. The usage-based recommender needs about 90 days of real use, so a fresh grant gets no suggestion."],
        callout: { kind: "warn", text: "Do not wait three months for a recommendation. You already know which roles the agent needs." },
        metrics: { copies: { v: "1, in the vault", tone: "green" }, rotate: { v: 0, tone: "green" }, roles: { v: "editor", tone: "red" } },
        focus: ["cr", "perm", "dash"],
        scene: (p) => { p.ents.cr = put(cr, { tags: [{ text: "excessive permissions", tone: "red" }] }); p.ents.perm = put(perm, { tags: [{ text: "nearly everything", tone: "red" }] }); p.ents.dash = dash;
          p.links.c = L("cr", "tool"); p.links.d = L("cr", "dash", { style: "red", label: "flagged" });
          p.flows = [{ route: ["sp"], kind: "write", rate: 0.4 }, { route: ["c"], kind: "req", bounce: true, rate: 0.3 }, { route: ["d"], kind: "bad", rate: 0.35 }]; return p; },
      },
      {
        short: "Four roles", chapter: "solution", title: "Cut it down to the four roles it needs",
        body: ["The agent needs <b>four narrow roles</b>. Grant those, remove the editor role, and check that it is gone from the live policy; the analyzer can lag by up to a minute.", "The runtime threat detector covers the other half. Malicious programs, escapes from the container and reverse shells on managed-runtime agents become findings in near real time."],
        pair: [{ title: "Before", text: "Editor: can act on nearly every kind of resource in the project.", tone: "red" }, { title: "After", text: "Platform user, traces writer, log writer and trace agent: nothing more.", tone: "green" }],
        changes: ["- The editor role", "+ Four narrow roles"],
        metrics: { copies: { v: "1, in the vault", tone: "green" }, rotate: { v: 0, tone: "green" }, roles: { v: "4 narrow roles", tone: "green" } },
        focus: ["cr", "perm", "dash"],
        scene: (p) => { p.ents.cr = put(cr, { tags: [{ text: "4 narrow roles", tone: "green" }] }); p.ents.perm = put(perm, { v: 12, tint: "green", tags: [{ text: "only its own work", tone: "green" }] }); p.ents.dash = put(dash, { screen: "green" });
          p.links.d = L("cr", "dash", { style: "dashed" }); p.flows = [{ route: ["sp"], kind: "write", rate: 0.4 }, { route: ["c"], kind: "req", bounce: true, rate: 0.3 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A token pasted into every agent can be read, tricked out or stolen, and changing it means <b>redeploying</b> them all.", "Each agent gets its own <b>identity</b>: a signed, short-lived principal on the managed runtime, its service account on Cloud Run.", "The secret lives once in the <b>vault</b>; one IAM role says who may read it, and it is added to each request at call time.", "Changing the key is <b>one update</b> and no redeploys; cutting an agent off is removing one grant.", "Traces and discovery put every agent on the map; the <b>posture dashboard</b> flags excess power, and you cut it to the roles it needs."],
        metrics: { copies: { v: "1, in the vault", tone: "green" }, rotate: { v: 0, tone: "green" }, roles: { v: "4 narrow roles", tone: "green" } },
        frame: "all",
      },
    ],
  };
})();
