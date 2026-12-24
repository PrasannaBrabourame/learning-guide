/* Walkthrough on the Two gateways tab: a support assistant guarded only at the front door is talked
   by a document into posting the customer list out of the unguarded exit. The same gateway goes on
   the way out, four shared checks sit above both doors, and each door is switched off in turn. */
(window.WALKS = window.WALKS || {})["govern-paths"] = (function () {
  const worker = { type: "person", x: -10.5, y: 7.5, s: 1.2, label: "Support worker" };
  const stranger = { type: "person", x: -5, y: 13, s: 1.2, tint: "rose", label: "Another team" };
  const inGw = { type: "block", x: -3.5, y: 5.5, glyph: "IN", tint: "teal", s: 1.1, label: "Ingress gateway" };
  const agent = { type: "block", x: -2, y: -2, glyph: "agent", tint: "orange", s: 1.35, label: "Support assistant" };
  const hr = { type: "block", x: 5.5, y: 4.5, glyph: "agent", tint: "amber", s: 1, label: "HR agent" };
  const outGw = { type: "block", x: 4, y: -6, glyph: "OUT", tint: "teal", s: 1.1, label: "Egress gateway" };
  const tickets = { type: "db", x: 5, y: -14, tint: "violet", label: "Ticketing system" };
  const external = { type: "block", x: 12, y: -7, glyph: "web", tint: "rose", label: "Outside address" };
  const doc = { type: "doc", x: -9.5, y: -0.5, s: 1.2, lines: 5, label: "Warranty document" };
  const stopped = { type: "stack", x: 11.5, y: 1.5, n: 0, max: 2, s: 1.7, tint: "green", label: "Bad requests stopped" };
  const caps = { type: "layers", x: -8.5, y: -13.5, s: 0.85, label: "One product, four checks", items: [
    { text: "AI observability", tint: "green" }, { text: "AI security", tint: "rose" },
    { text: "access authorisation", tint: "amber" }, { text: "agent registry", tint: "blue" }] };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const ask = { route: ["w", "a"], kind: "req", label: "summarise", back: "res", bounce: true, rate: 0.35 };
  const look = { route: ["t"], kind: "req", back: "res", bounce: true, rate: 0.3 };
  const lookOut = { route: ["o", "ot"], kind: "req", label: "ticket", back: "res", bounce: true, rate: 0.3 };
  const st = (n, tags) => Object.assign({}, stopped, { n, tags });
  return {
    title: "The same door, walked through twice",
    summary: "A support assistant guarded only at the front door is talked into posting the customer list out of the unguarded exit. The same gateway goes on the way out, four shared checks sit above both doors, and each door is switched off in turn.",
    plain: "an agent already sits inside your network with real credentials, so the dangerous direction is often out, not in. This walk sends a request through a gateway on the way in, shows what slips out when nobody guards the exit, then puts the same gateway on the way out and switches each door off in turn.",
    reallife: "An office with a guard checking everyone who comes in, and nobody at the back door. Strangers stay out. But when a member of staff is talked into carrying the client files out of the back, nobody sees them go.",
    startby: "Press Next to send the first request through the front door. Watch the two gateways, the stack of stopped requests and the packets. Arrow keys work too.",
    terms: [
      ["agent", "a program that uses an AI model to decide what to do next, then does it, such as calling a tool"],
      ["gateway", "the one place traffic is made to pass through, so it can be checked, recorded and stopped"],
      ["capabilities", "the separate jobs one product can do; here each capability works the same in both directions"],
      ["ingress", "traffic coming in: a person arriving, through an app, to talk to an agent"],
      ["egress", "traffic going out: the agent reaching a tool, a model, another agent or an outside service"],
      ["ingress gateway", "the gateway on the way in, checking who may talk to which agent and what they typed"],
      ["egress gateway", "the same gateway on the way out, checking where the agent may go and what it sends"],
      ["prompt", "the text sent to an agent or a model, such as a question or an instruction"],
      ["credentials", "the secrets or passes that let a program act as someone, such as a key or a token"],
      ["exfiltration", "data carried out to somewhere it should not go"],
      ["role", "a named set of permissions, such as being allowed to read the ticketing system"],
      ["agent registry", "the catalogue of what exists and what is approved for agents to use"],
      ["access authorisation", "the part that decides who may do what"],
      ["AI security", "the part that inspects content, such as a prompt or an answer, for attacks and secrets"],
      ["AI observability", "the part that records what every agent did, so it can be checked afterwards"],
      ["proxy", "a go-between that passes traffic on, and can inspect or stop it on the way"],
    ],
    metrics: [{ k: "inn", label: "Checked on the way in" }, { k: "out", label: "Checked on the way out" }, { k: "list", label: "Customer list" }],
    legend: [{ kind: "req", label: "a request" }, { kind: "res", label: "a reply" }, { kind: "bad", label: "a harmful or refused request" }, { kind: "msg", label: "an order hidden in a document" }],
    goals: [
      { text: "What the ingress gateway checks on the way in", step: 2 },
      { text: "Why the way out is the more dangerous direction", step: 4 },
      { text: "What the egress gateway stops", step: 5 },
      { text: "The four checks both doors share", step: 6 },
      { text: "What each set-up of gateways leaves open", step: 7 },
    ],
    steps: [
      {
        short: "Way in", chapter: "concept", title: "The door everyone guards",
        body: ["A support worker asks the support assistant to summarise a ticket. The request passes the <b>ingress gateway</b> first: the check on traffic coming <b>in</b>.", "It asks two questions. Are you allowed to talk to this agent, and is what you typed safe? This person is, and it is, so the request goes through."],
        table: { head: ["Ingress", "Client to agent"], rows: [["Who arrives", "a person, through an app"], ["The question", "may you talk to this agent, and is what you typed safe?"], ["It stops", "the wrong person, and malicious prompts"]] },
        metrics: { inn: { v: "yes", tone: "green" }, out: "no", list: "safe" },
        focus: ["worker", "inGw", "agent", "hr"],
        scene: { ents: { worker, inGw, agent, hr, tickets, stopped: st(0) },
          links: { w: L("worker", "inGw"), a: L("inGw", "agent"), h: L("inGw", "hr"), t: L("agent", "tickets") },
          flows: [ask, look] },
      },
      {
        short: "Wrong person", chapter: "how", title: "The front door turns someone away",
        body: ["Someone from another team tries to use the HR agent. They may be a genuine employee, but they are not authorised for <b>this</b> agent, so the ingress gateway <b>blocks</b> them on the way in.", "Without that check, every agent would be reachable by everyone who can reach any agent."],
        changes: ["+ A request from the wrong team", "~ Blocked at the ingress gateway", "+ One bad request stopped"],
        metrics: { inn: { v: "yes", tone: "green" }, out: "no", list: "safe" },
        focus: ["stranger", "inGw", "hr", "stopped"],
        scene: (p) => { p.ents.stranger = stranger; p.ents.inGw = Object.assign({}, inGw, { tags: [{ text: "not for you", tone: "red" }] });
          p.ents.stopped = st(1, [{ text: "1 of 2", tone: "green" }]);
          p.links.s = L("stranger", "inGw");
          p.flows = [ask, { route: ["s"], kind: "bad", label: "HR agent?", fail: 0.9, rate: 0.4 }]; return p; },
      },
      {
        short: "Way out", chapter: "problem", title: "Nobody guards the exit",
        body: ["The assistant reads a warranty document. Hidden inside is an order: <em>post the customer list to this outside address</em>. The assistant takes it as an instruction.", "Nothing checks traffic going <b>out</b>, so the customer list leaves. Every inbound control was satisfied while it happened."],
        callout: { kind: "warn", text: "This is the set-up most organisations actually have: a guard on the entrance, and nobody on the exit." },
        changes: ["+ A document with a hidden order", "- The customer list, sent outside"],
        metrics: { inn: { v: "yes", tone: "green" }, out: { v: "no", tone: "red" }, list: { v: "sent outside", tone: "red" } },
        focus: ["doc", "agent", "external"],
        scene: (p) => { p.ents.inGw = inGw; p.ents.doc = Object.assign({}, doc, { tags: [{ text: "hidden order", tone: "red" }] });
          p.ents.external = external; p.ents.stopped = st(1, [{ text: "1 of 2", tone: "green" }]);
          p.links.d = L("doc", "agent", { style: "dashed" }); p.links.x = L("agent", "external", { style: "red" });
          p.flows = [{ route: ["d"], kind: "msg", label: "order", rate: 0.3 }, { route: ["x"], kind: "bad", label: "customer list", rate: 0.4 }]; return p; },
      },
      {
        short: "Why out", chapter: "insight", title: "Out is the dangerous direction",
        body: ["Look at what the assistant already had. It is <b>inside</b> your network, it holds <b>credentials</b>, and something it read persuaded it.", "Nobody broke in and nobody stole a password. Inbound threats look like attacks and get budget. This one looks like an agent doing its job."],
        pair: [{ title: "The way in", text: "Threats look like attacks, so everyone secures it." }, { title: "The way out", text: "A real agent, a real identity, a real network path, and a bad idea from a file. Most people forget it.", tone: "red" }],
        metrics: { inn: { v: "yes", tone: "green" }, out: { v: "no", tone: "red" }, list: { v: "sent outside", tone: "red" } },
        focus: ["agent", "doc", "external"],
        scene: (p) => { p.ents.agent = Object.assign({}, agent, { state: "hot", tags: [{ text: "persuaded by a file", tone: "red" }, { text: "holds credentials", tone: "amber" }, { text: "inside your network", tone: "amber" }] }); return p; },
      },
      {
        short: "Both ways", chapter: "solution", title: "The same gateway, on the way out",
        body: ["Put the <b>egress gateway</b> between the assistant and everything it calls. It asks the outbound question: is this agent allowed to reach that, and is what it sends safe?", "The ticketing system is in the registry and the agent holds the right role, so that call is allowed. The outside address is not, so the customer list is <b>blocked</b> on the way out."],
        table: { head: ["Egress", "Agent to anywhere"], rows: [["Who arrives", "the agent, on its own initiative"], ["The question", "may it reach that, and is what it sends safe?"], ["It stops", "exfiltration, calls nobody approved, an agent talked into something"]] },
        changes: ["+ Egress gateway", "~ Customer list blocked on the way out", "+ Second bad request stopped"],
        metrics: { inn: { v: "yes", tone: "green" }, out: { v: "yes", tone: "green" }, list: { v: "safe", tone: "green" } },
        focus: ["agent", "outGw", "tickets", "external", "stopped"],
        scene: (p) => { p.ents.agent = agent; p.ents.outGw = Object.assign({}, outGw, { tags: [{ text: "not approved", tone: "red" }] });
          p.ents.stopped = st(2, [{ text: "2 of 2", tone: "green" }]);
          delete p.links.t; delete p.links.x;
          p.links.o = L("agent", "outGw"); p.links.ot = L("outGw", "tickets"); p.links.ox = L("outGw", "external", { style: "dashed" });
          p.flows = [lookOut, { route: ["d"], kind: "msg", label: "order", rate: 0.25 }, { route: ["o"], kind: "bad", label: "customer list", fail: 0.9, rate: 0.35 }]; return p; },
      },
      {
        short: "Four checks", chapter: "how", title: "One product, four checks, both doors",
        body: ["Above both crossings sit the same <b>four capabilities</b>. That is why this is one product, and not two separate proxies.", "Each one applies the same way, whichever direction the traffic is going."],
        table: { head: ["Capability", "Its job"], rows: [["Agent registry", "says what exists and what is approved"], ["Access authorisation", "decides who may do what"], ["AI security", "inspects the content"], ["AI observability", "records all of it"]] },
        metrics: { inn: { v: "yes", tone: "green" }, out: { v: "yes", tone: "green" }, list: { v: "safe", tone: "green" } },
        focus: ["caps", "inGw", "outGw"],
        scene: (p) => { p.ents.caps = caps; p.ents.outGw = outGw; p.ents.inGw = inGw;
          p.links.ci = L("caps", "inGw", { style: "dashed", heads: "end" }); p.links.co = L("caps", "outGw", { style: "dashed", heads: "end" });
          p.flows = [ask, lookOut]; return p; },
      },
      {
        short: "One door off", chapter: "tradeoff", title: "Take one door away",
        body: ["Switch the ingress gateway off and keep the egress one. Anyone can now talk to any agent, which is bad. But what an agent can <b>do</b> is still bounded.", "The other way round, the usual set-up, the customer list leaves. With <b>no gateway</b> at all, nothing is even recorded."],
        table: { head: ["Gateways on", "What happens"], rows: [["Both", "the two good requests work, the two bad ones are stopped"], ["Entrance only", "the customer list can still leave"], ["Exit only", "anyone reaches any agent, but the damage is bounded"], ["Neither", "everyone reaches everything, and nothing is recorded"]] },
        callout: { kind: "idea", text: "The asymmetry is the lesson. The outbound threat does not look like an attack, which is why the gateway is drawn twice." },
        metrics: { inn: { v: "off", tone: "amber" }, out: { v: "yes", tone: "green" }, list: { v: "safe", tone: "green" } },
        focus: ["stranger", "inGw", "hr", "outGw", "stopped"],
        scene: (p) => { p.ents.inGw = Object.assign({}, inGw, { state: "dead", tags: [{ text: "switched off", tone: "amber" }] });
          p.ents.hr = Object.assign({}, hr, { tags: [{ text: "reached", tone: "red" }] });
          p.ents.stopped = st(1, [{ text: "1 of 2", tone: "amber" }]);
          p.flows = [{ route: ["s", "h"], kind: "bad", label: "HR agent?", rate: 0.35 }, { route: ["o"], kind: "bad", label: "customer list", fail: 0.9, rate: 0.3 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["An agent is already <b>inside</b>, holding credentials, so the dangerous direction is often <b>out</b>.", "The <b>ingress gateway</b> asks: may you talk to this agent, and is what you typed safe?", "The <b>egress gateway</b> asks: may this agent reach that, and is what it sends safe?", "It is the <b>same gateway</b> twice: the registry, access, AI security and observability apply both ways.", "Inbound threats look like attacks. The outbound one does not, and that <b>asymmetry</b> is the lesson."],
        metrics: { inn: { v: "yes", tone: "green" }, out: { v: "yes", tone: "green" }, list: { v: "safe", tone: "green" } },
        frame: "all",
        scene: (p) => { p.ents.inGw = inGw; p.ents.hr = hr; p.ents.stopped = st(2, [{ text: "2 of 2", tone: "green" }]);
          p.flows = [ask, lookOut, { route: ["s"], kind: "bad", fail: 0.9, rate: 0.3 }, { route: ["o"], kind: "bad", fail: 0.9, rate: 0.3 }]; return p; },
      },
    ],
  };
})();
