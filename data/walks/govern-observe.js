/* Walkthrough on the Seeing it all tab: one user question becomes a chain of decisions, and a trace records
   it as nested spans whose parent chain explains why the agent called anything. Then a refusal that looks
   the same to the agent turns out to live in three places and three logs, which one dashboard puts side by
   side. A new deny policy runs a fortnight in dry-run first, and two more pieces complete the picture. */
(window.WALKS = window.WALKS || {})["govern-observe"] = (function () {
  /* the trace as a flame graph: one row per level of nesting, each span under the span it ran inside */
  const gap = (w) => ({ w, tint: null });
  const levels = [
    [{ w: 20, tint: "violet", text: "1 · the user's prompt", n: 1 }],
    [gap(1), { w: 18, tint: "blue", text: "2 · agent reasoning", n: 2 }, gap(1)],
    [gap(2), { w: 11, tint: "red", text: "3 · gateway proxy", n: 3 }, { w: 6, tint: "amber", text: "6 · tool runs", n: 6 }, gap(1)],
    [gap(3), { w: 5, tint: "green", text: "4 · identity", n: 4 }, { w: 5, tint: "green", text: "5 · content", n: 5 }, gap(7)],
  ];
  const trace = (chain) => {
    const o = {};
    levels.forEach((segs, i) => {
      const out = segs.map((g) => {
        if (!g.tint) return g;
        const c = { w: g.w, tint: g.tint, text: g.text };
        if (chain) { if (chain.includes(g.n)) c.state = "lit"; else c.tint = "slate"; }
        return c;
      });
      o["t" + (i + 1)] = Object.assign({ type: "timeline", x: 4, y: 6 + 3 * i, unit: 0.6, s: 1.2, segs: out }, i === 3 ? { label: "The trace: one request, nested spans" } : {});
    });
    return o;
  };
  const user = { type: "person", x: -14, y: 10, s: 1.2, tint: "blue", label: "User" };
  const runtime = { type: "block", x: -10, y: 2, s: 1.3, tint: "violet", label: "Agent runtime" };
  const gateway = { type: "block", x: -6, y: -6, s: 1.2, tint: "red", glyph: "proxy", label: "Gateway proxy" };
  const tool = { type: "db", x: 3, y: -11, s: 1.1, tint: "amber", label: "Tool server" };
  const cloud = { type: "block", x: -8, y: -18, s: 1.1, tint: "sand", label: "Cloud service" };
  const gwlog = { type: "doc", x: 0, y: 2, s: 1, lines: 5, tint: "red", label: "Gateway proxy logs" };
  const acclog = { type: "doc", x: 11, y: -7, s: 1, lines: 5, tint: "amber", label: "Access audit logs" };
  const cloudlog = { type: "doc", x: 2, y: -22, s: 1, lines: 5, tint: "sand", label: "Cloud audit logs" };
  const dash = { type: "device", x: 11, y: 3, s: 1.2, label: "Authorisation dashboard" };
  const rollout = { type: "timeline", x: 3, y: 11, unit: 0.6, s: 1.2, label: "Rolling out a new deny policy",
    segs: [{ w: 14, tint: "amber", text: "a fortnight in dry-run" }, { w: 6, tint: "green", text: "enforcing" }] };
  const found = { type: "stack", x: -7, y: 15, n: 3, s: 1.2, tint: "amber", label: "Integrations nobody documented" };
  const threat = { type: "block", x: 6, y: 12, s: 1.1, tint: "rose", label: "Threat detection" };
  const transparency = { type: "block", x: 19, y: -3, s: 1.1, tint: "teal", label: "Access transparency" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const T = (e, tags) => Object.assign({}, e, { tags });
  const rr = (route, extra) => Object.assign({ route, kind: "req", back: "res", bounce: true, rate: 0.25 }, extra);
  const refusals = [
    { route: ["rg", "gx"], kind: "bad", label: "unknown host", fail: 0.47, rate: 0.22 },
    { route: ["rg", "gt"], kind: "bad", label: "403", fail: 0.92, rate: 0.22 },
    { route: ["rg", "gc"], kind: "bad", label: "IAM denial", fail: 0.92, rate: 0.22 },
  ];
  const m = (spansV, sources, foundV) => ({ spans: spansV, sources, found: foundV });
  const traced = { v: "6", tone: "green" }, three = { v: "3", tone: "green" };
  return {
    title: "One request, one trace, and the dashboard that says why",
    summary: "One user question becomes a chain of decisions, and a trace records it as nested spans whose parent chain explains why the agent called anything. A refusal that looks the same to the agent turns out to live in three places and three logs, which one dashboard puts side by side. A new deny policy runs a fortnight in dry-run first, and two more pieces complete the picture.",
    plain: "when something goes wrong, the question is what actually happened. With an agent, one question becomes a chain of decisions across several systems. This walk records that chain as a trace, then follows a refusal to the three places it could come from, and shows how to switch on a new rule without causing an outage.",
    reallife: "A parcel that never arrived. It could have been an address missing from the driver's list, a gate that would not let him in, or the depot turning it away. To the person waiting, all three look the same; only the three different logbooks tell them apart.",
    startby: "Press Next to send one question through the agent. Then watch the trace build up row by row, and see which log each refusal lands in. Arrow keys work too.",
    terms: [
      ["agent", "a program that uses an AI model to decide what to do next, then does it"],
      ["agent runtime", "where the agent's reasoning runs"],
      ["reasoning", "the agent working out what to do next"],
      ["tool", "something the agent can call to act on the world, such as a ticket lookup"],
      ["tool server", "a program that advertises functions an agent may call"],
      ["gateway proxy", "the gateway that intercepts the agent's outbound traffic, so it can be checked"],
      ["policy check", "a rule the gateway applies to each request before it goes on"],
      ["identity check", "the check that asks whether this agent may make this call"],
      ["content check", "the check that scans what is being sent"],
      ["trace", "one record for a whole request, with a nested entry for every step inside it"],
      ["span", "one timed step of a request, which names the step it ran inside"],
      ["parent", "the step another step ran inside"],
      ["parent chain", "a step's parent, that parent's parent, and so on up to the user's prompt"],
      ["flat log", "a plain list of events, with no parent recorded for each"],
      ["registry", "the catalogue of approved destinations and where they live"],
      ["unregistered host", "a destination that is not in the registry"],
      ["403", "the standard code meaning you are not allowed to do that"],
      ["role", "a named set of permissions, such as being allowed to use one tool server"],
      ["IAM", "the permissions system: who and what may do which things"],
      ["IAM denial", "the cloud platform itself refusing the identity, past the gateway"],
      ["cloud service", "a service the cloud platform runs, reached through the gateway"],
      ["binding", "the link that gives an identity a role on a service"],
      ["audit log", "an automatic record of who did what, kept for later"],
      ["log source", "a system that writes its own record of events"],
      ["dashboard", "a screen of live counts and charts, each fed by a log"],
      ["enforcement mode", "whether a rule is actually stopping anything yet"],
      ["dry-run", "a policy that records what it would have blocked, without blocking it"],
      ["deny policy", "a rule that refuses certain requests"],
      ["integration", "a connection between the agent and another system"],
      ["production", "the live system that real users rely on"],
      ["outage", "a time when a service stops working for its users"],
      ["roll back", "undo a change by returning to the previous version"],
      ["end-to-end tracing", "a trace that covers every hop of a request, from prompt to tool"],
      ["threat detection", "a service that surfaces signs of attack from all your agents in one place"],
      ["estate", "everything you run, taken together"],
      ["access transparency", "a record of whether anyone at the cloud provider accessed your data, and why"],
      ["provider", "the company that runs the cloud you use"],
      ["auditor", "a person who checks, for a regulator or the board, that the rules were followed"],
      ["audit logs", "the record of who did what and when, which a security reviewer reads"],
      ["Cloud Audit Logs", "Google Cloud’s records of who did what, and when"],
    ],
    metrics: [{ k: "spans", label: "Spans in the trace" }, { k: "sources", label: "Log sources on the dashboard" }, { k: "found", label: "Integrations found in dry-run" }],
    legend: [{ kind: "req", label: "a request" }, { kind: "res", label: "a reply" }, { kind: "bad", label: "a refused call" }, { kind: "write", label: "a log entry" }],
    goals: [
      { text: "What a trace records that a flat log does not", step: 3 },
      { text: "Why one refusal can come from three places", step: 4 },
      { text: "Which log and which fix go with each widget", step: 6 },
      { text: "Why a new deny policy starts in dry-run", step: 7 },
      { text: "The four pieces of the accountability picture", step: 8 },
    ],
    steps: [
      {
        short: "What happened?", chapter: "problem", title: "One question becomes a chain of decisions",
        body: ["When something goes wrong, the question is always <b>what actually happened?</b> With an agent, that is genuinely hard.", "One user question turns into a <b>chain of decisions</b> across several systems: the agent's reasoning, the gateway proxy, two policy checks, then the tool."],
        metrics: m("0", "0", "0"),
        focus: ["user", "runtime", "gateway", "tool"],
        scene: {
          ents: { user, runtime, gateway: T(gateway, [{ text: "identity check, content check", tone: "muted" }]), tool },
          links: { ur: L("user", "runtime"), rg: L("runtime", "gateway"), gt: L("gateway", "tool") },
          flows: [rr(["ur", "rg", "gt"], { label: "one question" })],
        },
      },
      {
        short: "A trace", chapter: "concept", title: "One trace for the request, one span per step",
        body: ["The answer is a <b>trace</b>: one record for the whole request, with a nested entry for every step inside it, including each policy check.", "Each entry is a <b>span</b>: one timed step that names its parent. The tool runs only after the gateway proxy and both checks have passed."],
        changes: ["+ A trace: six spans, each drawn under the span it ran inside"],
        metrics: m(traced, "0", "0"),
        focus: ["t1", "t2", "t3", "t4"],
        scene: (p) => {
          p.ents.gateway = gateway;
          Object.assign(p.ents, trace());
          p.flows = [rr(["ur", "rg", "gt"])];
          return p;
        },
      },
      {
        short: "Parents", chapter: "insight", title: "Why the nesting matters more than the list",
        body: ["A flat log tells you five things happened. A trace tells you the content check was a child of the gateway proxy, a child of the reasoning, a child of this prompt.", "So when someone asks <b>why did the agent call that system?</b>, the <b>parent chain</b> is the answer."],
        pair: [{ title: "Flat log", text: "Five lines. Things happened, in some order." }, { title: "Trace", text: "Every step names its parent, so the chain explains itself.", tone: "green" }],
        changes: ["~ The parent chain of the content check lights up"],
        metrics: m(traced, "0", "0"),
        focus: ["t1", "t2", "t3", "t4"],
        scene: (p) => {
          Object.assign(p.ents, trace([1, 2, 3, 5]));
          p.ents.t4.tags = [{ text: "5 is a child of 3, of 2, of 1", tone: "green" }];
          return p;
        },
      },
      {
        short: "Same symptom", chapter: "problem", title: "Refused: one event, three possible places",
        body: ["Now the agent is refused. To the agent it is <b>one event</b>: it wanted to do something, and could not. The cause can sit in three different places.", "The gateway refused an unregistered host. The tool server said <b>403</b>. Or the cloud platform itself declined the identity, past the gateway."],
        changes: ["- The trace", "+ A cloud service behind the gateway", "+ Three refusals, from three places"],
        metrics: m(traced, "0", "0"),
        focus: ["runtime", "gateway", "tool", "cloud", "link:gx"],
        scene: (p) => {
          for (let i = 1; i <= 4; i++) delete p.ents["t" + i];
          p.ents.runtime = T(runtime, [{ text: "one event: could not do it", tone: "amber" }]);
          p.ents.cloud = cloud;
          p.links.gc = L("gateway", "cloud"); p.links.gx = L("gateway", [-16, -10], { style: "red", label: "unregistered host", labelAt: 0.7 });
          p.flows = refusals.slice();
          return p;
        },
      },
      {
        short: "Three logs", chapter: "how", title: "Three log sources, one dashboard",
        body: ["Each refusal lands in a different log: <b>gateway proxy logs</b>, <b>access audit logs</b> and cloud audit logs. Each is fixed by a different team.", "An authorisation <b>dashboard</b> puts them side by side, so the agent is broken becomes a question with an address on it."],
        table: { head: ["Widget", "Fed by", "Means"], rows: [["Unregistered outbound blocks", "gateway proxy logs", "a destination not in the registry"], ["403 denials", "access audit logs", "the identity lacks the role"], ["Enforcement mode", "access audit logs", "which policies only observe"], ["Cloud IAM denials", "cloud audit logs", "the platform declined the identity"]] },
        changes: ["- The user", "+ Three log sources", "+ An authorisation dashboard reading all three"],
        metrics: m(traced, three, "0"),
        focus: ["gwlog", "acclog", "cloudlog", "dash"],
        scene: (p) => {
          delete p.ents.user; delete p.links.ur;
          p.ents.runtime = runtime;
          Object.assign(p.ents, { gwlog, acclog, cloudlog, dash });
          p.links.gl = L("gateway", "gwlog", { style: "dashed" }); p.links.tl = L("tool", "acclog", { style: "dashed" }); p.links.cl = L("cloud", "cloudlog", { style: "dashed" });
          p.links.d1 = L("gwlog", "dash"); p.links.d2 = L("acclog", "dash"); p.links.d3 = L("cloudlog", "dash");
          p.flows = refusals.map((f) => Object.assign({}, f, { label: undefined })).concat(
            [["gl", "d1"], ["tl", "d2"], ["cl", "d3"]].map((r) => ({ route: r, kind: "write", rate: 0.3 })));
          return p;
        },
      },
      {
        short: "Opposite fixes", chapter: "insight", title: "Same symptom, opposite fixes",
        body: ["An unregistered host means <b>nobody approved this place</b>: check the destination first. A 403 means <b>this agent may not use an approved place</b>: grant the role.", "A cloud IAM denial is past the gateway entirely. Look at the identity's bindings on the target service."],
        callout: { kind: "tip", text: "An unregistered host that nobody recognises is the most useful early signal on the dashboard." },
        changes: ["+ A fix beside each place a refusal comes from"],
        metrics: m(traced, three, "0"),
        focus: ["gateway", "tool", "cloud", "link:gx"],
        scene: (p) => {
          p.ents.gateway = T(gateway, [{ text: "check the destination", tone: "green" }]);
          p.ents.tool = T(tool, [{ text: "grant the role", tone: "green" }]);
          p.ents.cloud = T(cloud, [{ text: "fix the bindings", tone: "green" }]);
          p.flows = refusals.slice();
          return p;
        },
      },
      {
        short: "Dry-run", chapter: "technique", title: "Dry-run first, for a fortnight",
        body: ["A policy in <b>dry-run</b> records what it would have blocked, without blocking it. When a control seems not to work, check its enforcement mode first.", "Roll out a new deny policy this way. After a fortnight, read what would have been refused, and you find the <b>three legitimate integrations</b> nobody documented. Fix them, then enforce."],
        pair: [{ title: "Straight to enforcing", text: "An outage in production. The control is rolled back and never tried again.", tone: "red" }, { title: "Dry-run first", text: "Three integrations fixed, then enforcing, with no outage.", tone: "green" }],
        changes: ["- The cloud service and its log", "+ A rollout: a fortnight in dry-run, then enforcing", "+ Three undocumented integrations found"],
        metrics: m(traced, three, { v: "3", tone: "green" }),
        focus: ["gateway", "rollout", "found"],
        scene: (p) => {
          for (const k of ["cloud", "cloudlog"]) delete p.ents[k];
          for (const k of ["gc", "gx", "cl", "d3"]) delete p.links[k];
          p.ents.tool = tool;
          p.ents.gateway = T(gateway, [{ text: "dry-run: recording only", tone: "amber" }]);
          p.ents.rollout = rollout; p.ents.found = found;
          p.flows = [rr(["rg", "gt"], { label: "would be blocked" }), { route: ["tl", "d2"], kind: "write", rate: 0.3 }];
          return p;
        },
      },
      {
        short: "Full picture", chapter: "solution", title: "The rest of the accountability picture",
        body: ["Tracing and the dashboard are two of four pieces. <b>Threat detection</b> surfaces agent findings centrally, across the whole estate.", "<b>Access transparency</b> answers whether anyone at the provider accessed your data, and why: the question an auditor asks."],
        table: { head: ["Piece", "The question it answers"], rows: [["End-to-end tracing", "what happened in this one request, in order"], ["Threat detection", "does anything across the estate look like an attack?"], ["Access transparency", "did anyone at the provider access our data, and why?"], ["Authorisation dashboard", "why is this agent refused, and by what?"]] },
        changes: ["- The rollout", "+ Threat detection and access transparency"],
        metrics: m(traced, three, { v: "3", tone: "green" }),
        focus: ["threat", "transparency", "dash"],
        scene: (p) => {
          delete p.ents.rollout; delete p.ents.found;
          p.ents.gateway = gateway;
          p.ents.threat = threat; p.ents.transparency = transparency;
          p.links.td = L("threat", "dash", { style: "dashed" }); p.links.xd = L("transparency", "dash", { style: "dashed" });
          p.flows = [rr(["rg", "gt"]), { route: ["gl", "d1"], kind: "write", rate: 0.3 }, { route: ["tl", "d2"], kind: "write", rate: 0.3 }];
          return p;
        },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: [
          "A <b>trace</b> records one request as nested spans, including every policy check.",
          "The <b>parent chain</b> answers why the agent called a system.",
          "One refusal can come from the gateway, the tool server or the cloud platform, logged in <b>three places</b>.",
          "Start a new deny policy in <b>dry-run</b>, fix what it would have blocked, then enforce.",
          "Threat detection and <b>access transparency</b> complete the picture.",
        ],
        metrics: m(traced, three, { v: "3", tone: "green" }),
        frame: "all",
        scene: (p) => p,
      },
    ],
  };
})();
