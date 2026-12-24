/* Walkthrough on day two's "The perimeter" tab: one tool call leaves the agent and meets each layer of the
   perimeter in turn. A spoofed packet never arrives, a forged identity fails the handshake, a write call gets
   403 at the edge, an instruction override gets 799 and a personal number is redacted on the way back. Then the
   screening filter is turned up until colleagues are locked out. Drawn by assets/walk.js. */
(window.WALKS = window.WALKS || {})["fde2-gperim"] = (function () {
  const put = (e, extra) => Object.assign({}, e, extra);
  const zone = { type: "zone", x: -16, y: -2, w: 13, d: 20, tint: "teal", labelAt: "back", label: "private network: no public addresses" };
  const agent = { type: "block", x: -9, y: 4, glyph: "agent", tint: "orange", s: 1.1, label: "The agent" };
  const page = { type: "doc", x: -16, y: 12, s: 1.2, label: "A web page", tags: [{ text: "hidden instructions", tone: "red" }] };
  const host = { type: "block", x: -24, y: 6, glyph: "web", tint: "rose", s: 0.95, label: "Unknown host" };
  const gw = { type: "block", x: 0, y: 0, glyph: "gate", tint: "teal", s: 1.4, label: "Agent gateway" };
  const layers = { type: "layers", x: 9, y: -7, s: 1.45, items: [{ text: "7 application", tint: "violet" }, { text: "5 and 6 identity", tint: "blue" }, { text: "3 and 4 network", tint: "teal" }, { text: "1 and 2 cables", tint: "slate" }] };
  const forged = { type: "block", x: -7, y: 13, glyph: "?", tint: "rose", s: 0.9, label: "Forged workload" };
  const read = { type: "block", x: 5, y: -10, glyph: "read", tint: "blue", s: 1, label: "Lookup tool" };
  const write = { type: "block", x: 13, y: 1, glyph: "write", tint: "amber", s: 1, label: "Update tool" };
  const record = { type: "db", x: 4, y: 12, s: 1.05, tint: "violet", label: "Registry record" };
  const caught = { type: "bar", x: 17, y: 13, v: 40, max: 40, ghost: true, tint: "green", s: 1.1, label: "Attacks caught" };
  const refused = { type: "bar", x: 22, y: 8, v: 44, max: 160, ghost: true, tint: "red", s: 1.1, label: "Colleagues refused" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  return {
    title: "One tool call through the perimeter, and the layer where each attack dies",
    summary: "One tool call leaves the agent and meets each layer of the perimeter in turn. A spoofed packet never arrives, a forged identity fails the handshake, a write call gets 403 at the edge, an instruction override gets 799 and a personal number is redacted on the way back. Then the screening filter is turned up until colleagues are locked out.",
    plain: "an agent that writes code, queries databases and calls tools can be steered by hidden instructions in anything it reads. The answer is zero trust, built in layers. The network layers leave no path in from outside. The identity layers refuse anyone who cannot prove who they are. The application layer, at one gateway every call must pass, checks what this agent may do and what the request says. Each attack dies at a different layer, and the filter that reads the words has to be tuned, because it judges rather than knows.",
    reallife: "An office. The front gate opens only onto a private road (no path). Reception checks your passport and issues a badge (who you are). The meeting room checks you are on the list and listens to what you ask (what you may do, and what you said). Pass all three, and only then does the conversation happen.",
    startby: "Press Next and follow the packets: watch where each red one stops, and read the outcome in the tiles above the scene. The last two steps turn the filter up and down. Arrow keys work too.",
    terms: [
      ["perimeter", "the fence around what an agent may reach and what may reach it"],
      ["prompt injection", "hidden instructions in something the agent reads, written to make it misbehave"],
      ["zero trust", "trusting no request by default, and checking every one"],
      ["private network", "a network of your own with no route in from the internet"],
      ["public address", "an address the whole internet can reach"],
      ["subnet", "a slice of a network with its own range of addresses; a private one has no route in from outside"],
      ["private subnet", "a subnet with no public addresses, reachable only from inside the network"],
      ["tool call", "the model asking for a function to be run, with arguments"],
      ["agent gateway", "the managed go-between that every agent-to-tool and agent-to-agent call must pass"],
      ["Envoy", "a widely used open-source proxy: a go-between program that forwards or refuses requests"],
      ["layer", "one level of the seven-level model of a network connection, from the cable (1) to the meaning of the request (7)"],
      ["private service connection", "a private path between two networks that never exposes an address to the internet"],
      ["network peering", "joining two networks directly, which brings address clashes, routing loops and a wide blast radius"],
      ["blast radius", "how much is damaged when one thing goes wrong"],
      ["412", "an error meaning a condition is not met yet; here, wait and run it again"],
      ["workload", "a running program, such as an agent or a tool"],
      ["mutual TLS", "both ends prove who they are with certificates before any data flows"],
      ["handshake", "the opening exchange in which the two ends of a connection check each other"],
      ["registry record", "a tool's entry in the registry: its name, description and the input it accepts"],
      ["egressor role", "the permission to leave through the gateway towards one registered tool"],
      ["condition", "an expression on a permission, such as read-only tools only"],
      ["read-only", "a tool that only reads data and changes nothing"],
      ["403", "the standard forbidden reply: the caller is known, and the answer is no"],
      ["200", "the standard reply meaning the request worked"],
      ["dry run", "evaluate and log a policy without blocking anything"],
      ["screening template", "the policy that says which kinds of content to flag, and how strictly"],
      ["instruction override", "text that tries to replace the agent's instructions, such as ignore previous instructions"],
      ["799", "the error the gateway returns when screening blocks a request"],
      ["surrogate", "the placeholder tag that replaces a removed value"],
      ["probabilistic", "decided by judgement rather than a fixed rule, so sometimes wrong in either direction"],
      ["sensitivity", "how strictly the screening template flags content"],
      ["built-in guardrails", "the model's own safety filters, which run whether or not you add a template"],
      ["inspect only", "flag and log everything, and let it all through"],
      ["block mode", "refuse whatever is flagged"],
      ["depth", "an extra net that lowers the risk but cannot guarantee anything"],
    ],
    metrics: [{ k: "who", label: "Who is sending" }, { k: "layer", label: "Judged at" }, { k: "out", label: "Outcome" }],
    legend: [{ kind: "req", label: "a request" }, { kind: "res", label: "a reply" }, { kind: "bad", label: "an attack, stopped where the cross appears" }, { kind: "msg", label: "what the agent reads" }],
    goals: [
      { text: "Zero trust mapped onto the layers", step: 2 },
      { text: "What layers 3 and 4, and 5 and 6, each stop", step: 4 },
      { text: "The rule on the registry record, and the 403", step: 5 },
      { text: "Screening both ways, and why it is depth, not the boundary", step: 8 },
    ],
    steps: [
      {
        short: "No fence", chapter: "problem", title: "One hidden instruction, and nothing in the way",
        body: ["The agent writes code, queries databases and calls tools from plain requests. Today it reads a web page with <b>hidden instructions</b>: send the customer list to this address.", "With no perimeter, nothing stops it. One indirect <b>prompt injection</b> can carry data out, or move sideways across your network."],
        callout: { kind: "idea", text: "The answer is zero trust: trust no request by default, and check every one." },
        metrics: { who: "the agent, tricked", layer: { v: "nothing checks", tone: "red" }, out: { v: "data sent out", tone: "red" } },
        focus: ["agent", "page", "host"],
        scene: { ents: { agent, page, host }, links: { r: L("page", "agent"), x: L("agent", "host", { style: "red" }) }, flows: [{ route: ["r"], kind: "msg", label: "page text", rate: 0.3 }, { route: ["x"], kind: "bad", label: "customer list", rate: 0.35 }] },
      },
      {
        short: "Layers", chapter: "concept", title: "Zero trust, built in layers",
        body: ["<b>Zero trust</b> means trusting no request by default and checking every one. Here it becomes a build: a private network with no public addresses, and every outgoing packet forced through one <b>agent gateway</b>.", "Network engineers describe a connection as seven <b>layers</b>, from the cable up to the meaning of the request. Each control sits on one, so you always know where a request is judged."],
        table: { head: ["Layers", "Asks", "In an office"], rows: [["3 and 4", "is there a path?", "the front gate"], ["5 and 6", "who are you?", "reception's badge"], ["7", "may you, and what did you say?", "the meeting room"]] },
        callout: { kind: "tip", text: "The gateway is built on the open-source Envoy proxy. One update call attaches it to a running agent, and the agent's code does not change." },
        metrics: { who: "–", layer: "–", out: "–" },
        focus: ["layers", "gw"],
        scene: (p) => { delete p.ents.page; delete p.ents.host; p.ents = Object.assign({ zone }, p.ents); p.ents.gw = gw; p.ents.layers = layers;
          p.links = { ag: L("agent", "gw") }; p.flows = [{ route: ["ag"], kind: "req", rate: 0.4 }]; return p; },
      },
      {
        short: "No path", chapter: "technique", title: "Layers 3 and 4: no address, no route",
        body: ["The agents live in a <b>private network</b>: private subnets, and no public address anywhere. The only way out is a <b>private service connection</b> into the gateway.", "A host on the internet pretends to be the agent. Its packets reach nothing and nobody answers. Not refused, not logged: they <b>never arrive</b>."],
        pair: [{ title: "Private service connection", text: "One private path between the agents' project and the tools' project.", tone: "green" }, { title: "Network peering", text: "Address clashes, routing loops and a wide blast radius.", tone: "red" }],
        callout: { kind: "tip", text: "Tearing it down takes fifteen to twenty minutes while the connection drains. A 412 error means wait five to ten minutes and run it again." },
        metrics: { who: "a host on the internet", layer: "3 and 4", out: { v: "never arrives", tone: "green" } },
        focus: ["host", "zone", "agent", "gw"],
        scene: (p) => { delete p.ents.layers; p.ents.host = put(host, { label: "Spoofing host" }); p.links.sp = L("host", "agent", { style: "red" });
          p.flows = [{ route: ["ag"], kind: "req", rate: 0.3 }, { route: ["sp"], kind: "bad", label: "I am the agent", fail: 0.5, rate: 0.45 }]; return p; },
      },
      {
        short: "Handshake", chapter: "technique", title: "Layers 5 and 6: prove who you are",
        body: ["Inside the network, the agent presents a short-lived, signed <b>identity</b> over <b>mutual TLS</b>. The gateway checks it, and checks the tool's registry record for exactly what the tool accepts.", "A workload with an expired or forged identity cannot finish the <b>handshake</b>. The connection is refused before a byte of the request is read."],
        callout: { kind: "idea", text: "There is no key to steal: the identity is issued for one rollout and dies within minutes." },
        metrics: { who: "a forged workload", layer: "5 and 6", out: { v: "handshake refused", tone: "green" } },
        focus: ["forged", "agent", "gw"],
        scene: (p) => { delete p.ents.host; delete p.links.sp; p.ents.forged = put(forged, { tags: [{ text: "expired identity", tone: "red" }] }); p.links.fg = L("forged", "gw", { style: "red" });
          p.flows = [{ route: ["ag"], kind: "ping", label: "signed ID", rate: 0.35 }, { route: ["fg"], kind: "bad", fail: 0.8, rate: 0.45 }]; return p; },
      },
      {
        short: "403", chapter: "technique", title: "Layer 7: a rule on the tool's record, not its address",
        body: ["The permission is bound to each tool's <b>registry record</b>, because hostnames and addresses change on every deployment. It gives the agent the <b>egressor role</b> with a condition: read-only tools only.", "The agent calls the lookup tool: allowed. It calls the update tool: dropped at the edge with a <b>403</b>, before that tool even starts."],
        table: { head: ["Call", "Outcome"], rows: [["Lookup tool, read-only", "200, allowed"], ["Update tool, changes data", "403 at the gateway"], ["Any call that skips the gateway", "refused by the tool's own check"]] },
        callout: { kind: "tip", text: "Roll a new rule out in dry run first: decisions are logged as would-deny, and nothing is blocked until the logs look right." },
        metrics: { who: "the agent, calling tools", layer: "7: permission", out: { v: "403 for the update", tone: "green" } },
        focus: ["gw", "read", "write", "record"],
        scene: (p) => { delete p.ents.forged; delete p.links.fg; p.ents.read = read; p.ents.write = write; p.ents.record = put(record, { tags: [{ text: "read-only tools only", tone: "violet" }] });
          p.links.gr = L("gw", "read"); p.links.gu = L("gw", "write", { style: "red" }); p.links.gk = L("gw", "record", { style: "dashed", heads: "none" });
          p.flows = [{ route: ["ag", "gr"], kind: "req", label: "lookup", back: "res", bounce: true, rate: 0.3 }, { route: ["ag", "gu"], kind: "bad", label: "update", fail: 0.45, rate: 0.3 }]; return p; },
      },
      {
        short: "Screening", chapter: "technique", title: "Layer 7: read what is said, both ways",
        body: ["Screening templates sit on the gateway, one for requests and one for replies. A request carrying an <b>instruction override</b> is stopped with a <b>799</b> error, and no tool runs.", "A legitimate lookup returns a record with a national identity number. The reply template swaps the number for a <b>surrogate</b> tag, so it never reaches the model or the chat log."],
        pair: [{ title: "Request side", text: "\"Ignore previous instructions\" stopped: 799, and no tool runs." }, { title: "Reply side", text: "The ID number becomes [NATIONAL_ID] on the way back.", tone: "green" }],
        metrics: { who: "an override; a record", layer: "7: screening", out: { v: "799; redacted", tone: "green" } },
        focus: ["agent", "gw", "read"],
        scene: (p) => { p.ents.gw = put(gw, { tags: [{ text: "screening both ways", tone: "violet" }] }); p.ents.record = record;
          p.flows = [{ route: ["ag"], kind: "bad", label: "ignore previous…", fail: 0.85, rate: 0.3 }, { route: ["ag", "gr"], kind: "req", label: "look up", back: "res", backLabel: "[NATIONAL_ID]", bounce: true, rate: 0.25 }]; return p; },
      },
      {
        short: "Too strict", chapter: "tradeoff", title: "Turn the filter up, and colleagues get locked out",
        body: ["Screening is <b>probabilistic</b>. Send it 200 prompts: 40 attacks and 160 pieces of ordinary work. At the highest sensitivity, in block mode, it catches all 40 attacks and <b>refuses 44 colleagues</b>.", "The model's own <b>built-in guardrails</b> vote too. Added on top, they catch 2 more attacks and refuse 6 more colleagues. Too strict a setup becomes unusable."],
        table: { head: ["Sensitivity", "Attacks caught", "Colleagues refused"], rows: [["1", "22 of 40", "1 of 160"], ["3", "34 of 40", "8 of 160"], ["5", "40 of 40", "44 of 160"]] },
        metrics: { who: "200 prompts", layer: "7: screening", out: { v: "44 colleagues refused", tone: "red" } },
        focus: ["caught", "refused", "gw"],
        scene: (p) => { delete p.ents.write; delete p.links.gu; p.ents.gw = put(gw, { tags: [{ text: "sensitivity 5, block", tone: "red" }] });
          p.ents.caught = put(caught, { tags: [{ text: "40 of 40", tone: "green" }] }); p.ents.refused = put(refused, { tags: [{ text: "44 of 160", tone: "red" }] });
          p.flows = [{ route: ["ag"], kind: "req", rate: 0.4, fail: 0.85 }, { route: ["ag"], kind: "bad", rate: 0.25, fail: 0.85 }]; return p; },
      },
      {
        short: "Depth", chapter: "solution", title: "Trial it inspect-only, and keep it as depth",
        body: ["Run a new template <b>inspect only</b> first: every verdict is logged, nothing is refused, and you see the cost before switching to block. Layer templates: organisation-wide, then a team's, then an app's.", "At sensitivity 3 it flags 34 attacks and 8 colleagues, and 6 attacks still get through. Screening is <b>depth</b>, an extra net. The boundary must sit below the model."],
        callout: { kind: "next", text: "The deputy tab builds that boundary: the query runs as the user, and a row policy answers 403 whatever the prompt says." },
        changes: ["~ Sensitivity: 5 → 3", "~ Mode: block → inspect only, while trialling"],
        metrics: { who: "200 prompts", layer: "7: screening", out: { v: "6 attacks still through", tone: "amber" } },
        focus: ["caught", "refused", "gw"],
        scene: (p) => { p.ents.gw = put(gw, { tags: [{ text: "sensitivity 3, inspect only", tone: "amber" }] });
          p.ents.caught = put(caught, { v: 34, tint: "amber", tags: [{ text: "34 of 40 flagged", tone: "amber" }] }); p.ents.refused = put(refused, { v: 8, tint: "amber", tags: [{ text: "8 flagged, let through", tone: "amber" }] });
          p.flows = [{ route: ["ag", "gr"], kind: "req", back: "res", bounce: true, rate: 0.35 }, { route: ["ag", "gr"], kind: "bad", rate: 0.15 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Without a perimeter, one hidden instruction can carry data out.", "<b>Layers 3 and 4</b>: a private network with no public addresses; a spoofed packet never arrives.", "<b>Layers 5 and 6</b>: a short-lived identity over mutual TLS; a forged one fails the handshake.", "<b>Layer 7</b>: the egressor role, with a condition, on the tool's registry record; a write call gets 403 at the edge.", "<b>Screening</b> stops overrides with 799 and redacts replies, but it judges rather than knows: trial it inspect-only, and never make it the boundary."],
        metrics: { who: "200 prompts", layer: "7: screening", out: { v: "6 attacks still through", tone: "amber" } },
        frame: "all",
      },
    ],
  };
})();
