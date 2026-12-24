/* Walkthrough on the Registry & discovery tab: six agents carry a tool's address in their code, the tool
   moves, and the change becomes six releases with one agent missed. An Agent Registry between them turns
   the next move into one entry. The same catalogue lets the outbound gateway refuse unlisted addresses
   and lets agents discover new tools, but being listed is not permission: the identity check decides. */
(window.WALKS = window.WALKS || {})["govern-registry"] = (function () {
  const six = (fn) => Array.from({ length: 6 }, (_, i) => fn(i + 1));
  const plain6 = six((n) => ({ t: "violet", g: String(n) }));
  const missed = six((n) => (n === 6 ? { t: "red", g: "6", state: "bad" } : { t: "green", g: String(n), state: "good" }));
  const persuaded = six((n) => (n === 3 ? { t: "red", g: "3", state: "bad" } : { t: "violet", g: String(n) }));
  const agents = { type: "cells", x: -9, y: 9, n: 6, cols: 3, s: 1.3, tint: "slate", fill: plain6, label: "Six agents" };
  const A = { x: 0, y: -12 }, B = { x: 11, y: -3 }, C = { x: 9, y: -13 };
  const tool = Object.assign({ type: "db", s: 1.2, tint: "blue", label: "Claims tool" }, A);
  const old = Object.assign({ type: "block", s: 1, tint: "slate", state: "dead", label: "Old address" }, A);
  const registry = { type: "doc", x: -2, y: 0, s: 1.2, lines: 6, pile: 2, tint: "teal", label: "Agent Registry" };
  const gateway = { type: "block", x: 5, y: 9, s: 1.1, tint: "teal", glyph: "out", label: "Outbound gateway" };
  const unlisted = { type: "block", x: 17, y: 5, s: 1.05, tint: "rose", label: "Unlisted address" };
  const newtool = { type: "db", x: -9, y: -17, s: 1.1, tint: "amber", label: "Refund tool" };
  const idcheck = { type: "block", x: -10, y: -6, s: 1, tint: "green", glyph: "role?", label: "Identity check" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const T = (e, tags) => Object.assign({}, e, { tags });
  const rr = (route, extra) => Object.assign({ route, kind: "req", back: "res", bounce: true, rate: 0.25 }, extra);
  const fast = { changes: { v: "0", tone: "green" }, deploys: { v: "0", tone: "green" }, time: { v: "~10 minutes", tone: "green" }, outages: { v: "0", tone: "green" } };
  return {
    title: "A tool moves: six releases, or one catalogue entry",
    summary: "Six agents carry a tool's address in their code. The tool moves, and the change becomes six releases with one agent missed. An Agent Registry between them turns the next move into one entry. The same catalogue lets the outbound gateway refuse unlisted addresses and lets agents discover new tools, but being listed is not permission.",
    plain: "writing a tool's address into each agent works on day one, then every move means editing every agent. A registry is one catalogue of approved services and where they live, looked up while the agents run. This walk moves a tool both ways, then shows the catalogue's second job: anything not in it is not approved.",
    reallife: "A school’s list of approved coach companies. Teachers book from the list, so when a company moves depot the list changes once. And a coach company that is not on the list does not get booked at all.",
    startby: "Press Next and watch the six agents' line to the tool. Follow the tool as it moves, and keep an eye on the four numbers above. Arrow keys work too.",
    terms: [
      ["agent", "a program that uses an AI model to decide what to do next, then does it"],
      ["tool", "a service the agent calls to get something done; it lives at an address that can change"],
      ["address", "where a service can be reached on the network"],
      ["hard-coded", "written directly into the software, so changing it means a code change"],
      ["environment", "a separate copy of your systems, such as one for testing"],
      ["region", "a part of the world where a cloud provider runs its data centres"],
      ["deployment", "releasing a changed piece of software"],
      ["review", "a teammate checking a code change before it ships"],
      ["cut-over", "the moment traffic switches from the old address to the new one"],
      ["production", "the live system that real customers use"],
      ["registry", "a central catalogue of what exists and where it currently lives"],
      ["Agent Registry", "the central catalogue of approved services, and where each one lives now"],
      ["runtime", "while the agent is running, rather than when it was written"],
      ["decoupled", "no longer tied together, so one can change without the other"],
      ["infrastructure", "the servers, networks and addresses the software runs on"],
      ["outbound gateway", "the checkpoint every call leaving the agent passes through"],
      ["runtime discovery", "looking the address up when you need it, rather than knowing it in advance"],
      ["capabilities", "the things an agent can do, often through a tool"],
      ["identity check", "the check that asks whether this agent may use this tool"],
      ["role", "a named set of permissions, such as being allowed to use the refund tool"],
      ["permission", "something an identity is allowed to do"],
      ["registry entry", "the agent’s record in the Agent Registry: what it is, its tools and its identity"],
    ],
    metrics: [{ k: "changes", label: "Code changes" }, { k: "deploys", label: "Deployments" }, { k: "time", label: "Time taken" }, { k: "outages", label: "Outages" }],
    legend: [{ kind: "req", label: "a request" }, { kind: "res", label: "a reply" }, { kind: "bad", label: "a failing or refused call" }],
    goals: [
      { text: "What a hard-coded address costs when a tool moves", step: 3 },
      { text: "How a registry decouples agents from where tools live", step: 5 },
      { text: "Why an unlisted destination is refused", step: 6 },
      { text: "Why being listed is not the same as being allowed", step: 8 },
    ],
    steps: [
      {
        short: "Baked in", chapter: "problem", title: "Six agents, one address written into each",
        body: ["The naive way to let an agent use a tool: write the tool's <b>address</b> into the agent's code. Six agents do exactly that.", "It works on the first day. The address is <b>hard-coded</b>, so changing it means changing code."],
        metrics: { changes: "0", deploys: "0", time: "day one", outages: "0" },
        focus: ["agents", "tool"],
        scene: {
          ents: { agents: T(agents, [{ text: "the address is in the code", tone: "amber" }]), tool },
          links: { at: L("agents", "tool") },
          flows: [rr(["at"])],
        },
      },
      {
        short: "It moves", chapter: "problem", title: "The tool moves to a new address",
        body: ["The tool team migrates the service: a new environment, or a version in another region. It now lives at a <b>new address</b>.", "Every agent that refers to it must be edited, tested and redeployed, by whoever owns each one. The team gives <b>two weeks' notice</b>."],
        changes: ["~ The tool moves to a new address", "+ The old address, soon to be empty"],
        metrics: { changes: { v: "6 needed", tone: "amber" }, deploys: { v: "6 needed", tone: "amber" }, time: "two weeks' notice", outages: "0" },
        focus: ["agents", "tool", "old"],
        scene: (p) => {
          p.ents.tool = Object.assign({}, tool, B, { tags: [{ text: "new address", tone: "green" }] });
          p.ents.old = old;
          p.ents.agents = T(agents, [{ text: "six owners to find", tone: "amber" }]);
          p.links.at = L("agents", "old", { style: "dashed" });
          p.flows = [rr(["at"])];
          return p;
        },
      },
      {
        short: "Six releases", chapter: "problem", title: "Six code changes, six deploys, one straggler",
        body: ["Six owners have to be found, and two sit in a team that has reorganised. Then come six code changes, six reviews and six deploys.", "One agent is <b>missed</b>. It still points at the old address and fails on cut-over day, in production, with its owner on leave."],
        callout: { kind: "warn", text: "An infrastructure change became six software releases." },
        changes: ["~ Five agents now point at the new address", "~ Agent 6 still points at the old one, and fails"],
        metrics: { changes: { v: "6", tone: "red" }, deploys: { v: "6", tone: "red" }, time: { v: "~2 weeks", tone: "red" }, outages: { v: "1", tone: "red" } },
        focus: ["agents", "tool", "old"],
        scene: (p) => {
          p.ents.tool = Object.assign({}, tool, B);
          p.ents.agents = Object.assign({}, agents, { fill: missed, tags: [{ text: "5 updated, 1 missed", tone: "red" }] });
          p.links.at = L("agents", "tool"); p.links.ao = L("agents", "old", { style: "red" });
          p.flows = [rr(["at"]), { route: ["ao"], kind: "bad", label: "agent 6", fail: 0.9, rate: 0.3 }];
          return p;
        },
      },
      {
        short: "A registry", chapter: "solution", title: "Look the tool up while running",
        body: ["The <b>Agent Registry</b> is a central catalogue of the services that are approved, and where each one lives now.", "Agents look the tool up while they run, and connect to whatever address it gives. Their code is <b>decoupled</b> from the infrastructure: it no longer cares where things live."],
        changes: ["+ The Agent Registry, between the agents and the tool", "- The address in each agent's code", "- The old address"],
        metrics: { changes: "0", deploys: "0", time: "no move yet", outages: "0" },
        focus: ["agents", "registry", "tool"],
        scene: (p) => {
          delete p.ents.old; delete p.links.ao;
          p.ents.agents = T(agents, [{ text: "no address in the code", tone: "green" }]);
          p.ents.registry = T(registry, [{ text: "claims tool: here", tone: "green" }]);
          p.links.ar = L("agents", "registry", { label: "look up" }); p.links.rt = L("registry", "tool", { style: "dashed" });
          p.flows = [rr(["ar"]), rr(["at"])];
          return p;
        },
      },
      {
        short: "Move again", chapter: "solution", title: "Move it again: one entry changes",
        body: ["The tool moves again. This time <b>one registry entry</b> is updated.", "Every agent picks up the new address on its next call. No code was edited, and there is <b>nothing to miss</b>."],
        table: { head: ["", "Hard-coded", "Registry"], rows: [["Code changes", "6", "0"], ["Deployments", "6", "0"], ["Time taken", "~2 weeks", "~10 minutes"], ["Outages", "1", "0"]] },
        changes: ["~ The tool moves to a third address", "~ One registry entry updated"],
        metrics: fast,
        focus: ["agents", "registry", "tool"],
        scene: (p) => {
          p.ents.agents = agents;
          p.ents.tool = Object.assign({}, tool, C);
          p.ents.registry = T(registry, [{ text: "one entry updated", tone: "green" }]);
          p.flows = [rr(["ar"]), rr(["at"])];
          return p;
        },
      },
      {
        short: "Not listed", chapter: "technique", title: "Not in the catalogue means not approved",
        body: ["The registry does a second job. Because it lists what is <b>approved</b>, it also answers: is this destination allowed?", "Say agent 3 is talked into calling an address nobody listed. The <b>outbound gateway</b> checks the catalogue and refuses. That call is exactly what a persuaded agent looks like."],
        changes: ["+ An outbound gateway that checks the catalogue", "+ An unlisted address, refused"],
        metrics: fast,
        focus: ["agents", "gateway", "unlisted", "registry"],
        scene: (p) => {
          p.ents.registry = registry;
          p.ents.agents = Object.assign({}, agents, { fill: persuaded, tags: [{ text: "agent 3, persuaded", tone: "red" }] });
          p.ents.gateway = T(gateway, [{ text: "not in the registry: refused", tone: "green" }]);
          p.ents.unlisted = unlisted;
          p.links.ag = L("agents", "gateway"); p.links.gu = L("gateway", "unlisted", { style: "red" }); p.links.gr = L("gateway", "registry", { style: "dashed" });
          p.flows = [{ route: ["ag", "gu"], kind: "bad", label: "unlisted call", fail: 0.5, rate: 0.3 }, rr(["gr"])];
          return p;
        },
      },
      {
        short: "Discover", chapter: "concept", title: "Finding tools added after the agent was written",
        body: ["<b>Runtime discovery</b>: an agent can ask the registry what tools exist, and find capabilities added after it was written.", "So the registry answers three questions: where a tool lives, whether a destination is approved, and what exists. It does <b>not</b> answer the fourth."],
        table: { head: ["Question", "The registry?"], rows: [["Where does it live now?", "yes"], ["Is the destination approved?", "yes"], ["What tools exist?", "yes"], ["May this agent use it?", "no: the identity check decides"]] },
        changes: ["+ A new refund tool, listed in the registry", "~ The agents discover it while running"],
        metrics: fast,
        focus: ["agents", "registry", "newtool"],
        scene: (p) => {
          delete p.ents.unlisted; delete p.links.gu; delete p.links.gr;
          p.ents.gateway = gateway; p.ents.agents = agents;
          p.ents.newtool = newtool;
          p.ents.registry = T(registry, [{ text: "now lists: refund tool", tone: "green" }]);
          p.links.rn = L("registry", "newtool", { style: "dashed" });
          p.flows = [rr(["ar"], { label: "what tools exist?", backLabel: "refund tool" })];
          return p;
        },
      },
      {
        short: "Not allowed", chapter: "tradeoff", title: "In the catalogue is not the same as allowed",
        body: ["Being in the catalogue is not permission. It is <b>existence</b>. The registry says what exists; permissions say <b>who may</b>.", "So an agent without the role is refused at the identity check, listed tool or not. Conflate the two, and publishing a tool quietly grants everyone access."],
        changes: ["+ An identity check in front of the refund tool", "~ An agent without the role is refused"],
        metrics: fast,
        focus: ["agents", "idcheck", "newtool"],
        scene: (p) => {
          p.ents.registry = registry;
          p.ents.idcheck = T(idcheck, [{ text: "no role: refused", tone: "green" }]);
          p.links.ai = L("agents", "idcheck"); p.links.in = L("idcheck", "newtool");
          p.flows = [{ route: ["ai", "in"], kind: "bad", label: "no role", fail: 0.5, rate: 0.3 }, rr(["ai", "in"], { rate: 0.2 })];
          return p;
        },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: [
          "A <b>hard-coded</b> address turns one move into six releases, and a straggler.",
          "The <b>Agent Registry</b> lists approved services and where they live. Agents look them up while running.",
          "Move a tool, and you change <b>one entry</b>.",
          "Not listed means not approved: the <b>outbound gateway</b> refuses it.",
          "Listed is not allowed: the <b>identity check</b> still decides who may use it.",
        ],
        metrics: fast,
        frame: "all",
        scene: (p) => {
          p.ents.idcheck = idcheck;
          p.flows = [rr(["ar"]), rr(["at"]), rr(["ai", "in"])];
          return p;
        },
      },
    ],
  };
})();
