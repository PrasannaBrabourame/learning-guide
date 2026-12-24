/* Walkthrough on the Private networking tab: an agent in the cloud reaches a claims tool inside your
   network. First the lazy public way, then the private path one piece at a time, then one missing
   piece that fails silently, and the four ways to reach a tool ranked by who is able to try. */
(window.WALKS = window.WALKS || {})["govern-network"] = (function () {
  const cloud = { type: "zone", x: -10, y: 1, w: 7, d: 11, label: "In the cloud", labelAt: "front", tint: "violet" };
  const net = { type: "zone", x: -1, y: -10, w: 13, d: 16.5, label: "Your network", labelAt: "front", tint: "teal" };
  const runtime = { type: "block", x: -7.5, y: 9.5, glyph: "agent", tint: "violet", s: 1.1, label: "Agent runtime" };
  const gw = { type: "block", x: -5.5, y: 3.5, glyph: "GATE", tint: "teal", s: 1.15, label: "Agent Gateway" };
  const dns = { type: "doc", x: -8.5, y: -4.5, s: 1.1, lines: 4, tint: "blue", label: "Private DNS zone" };
  const att = { type: "block", x: 1.5, y: 1.5, glyph: "plug", tint: "amber", s: 1.05, label: "Network attachment" };
  const subnet = { type: "cells", x: 6.5, y: 4.5, n: 8, cols: 4, fill: 3, tint: "amber", s: 1.1, label: "Egress subnet" };
  const ilb = { type: "block", x: 2.5, y: -5.5, glyph: "desk", tint: "blue", s: 1.05, label: "Internal load balancer" };
  const tool = { type: "db", x: 8.5, y: -7.5, tint: "green", s: 1.3, label: "Claims tool" };
  const crowd = { type: "crowd", x: 16.5, y: 0.5, n: 5, tint: "rose", label: "The internet" };
  const pieces = { type: "stack", x: -14, y: 3, n: 0, max: 6, s: 1.3, tint: "amber", label: "Pieces built" };
  const iac = { type: "doc", x: -4, y: -12, pile: 3, lines: 5, s: 1.1, label: "Infrastructure as code" };
  const who = { type: "layers", x: -1, y: 20, s: 0.9, label: "Who is able to try", items: [
    { text: "private link: your network only", tint: "green" }, { text: "agent gateway only: the gateway", tint: "teal" },
    { text: "gateway in front: anyone, filtered", tint: "amber" }, { text: "key only: the whole internet", tint: "rose" }] };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const pc = (n) => Object.assign({}, pieces, { n, tags: [{ text: n + " of 6", tone: n === 6 ? "green" : "amber" }] });
  const call = { route: ["rg", "ga", "al", "lt"], kind: "req", label: "claim lookup", back: "res", bounce: true, rate: 0.28, speed: 60 };
  const look = { route: ["gd"], kind: "ping", label: "where?", back: "res", backLabel: "internal address", bounce: true, rate: 0.3, speed: 40 };
  const base = { ents: { cloud, net, runtime, tool: Object.assign({}, tool, { tags: [{ text: "public URL", tone: "red" }] }), crowd: Object.assign({}, crowd, { tags: [{ text: "anyone can try", tone: "red" }] }), pieces: pc(0) },
    links: { rp: L("runtime", "crowd", { style: "dashed", via: [[8, 14]] }), pub: L("crowd", "tool", { style: "red" }) },
    flows: [{ route: ["rp", "pub"], kind: "req", label: "claim lookup", rate: 0.3, speed: 60 }, { route: ["pub"], kind: "bad", label: "try the password", rate: 0.35 }] };
  return {
    title: "A private path to an internal tool, one piece at a time",
    summary: "An agent in the cloud reaches a claims tool inside your network. First the lazy public way, then the private path one piece at a time, then one missing piece that fails silently, and the four ways to reach a tool ranked by who is able to try.",
    plain: "the agent runs in the cloud and the tool it needs lives inside your own network. Joining them with a public address works, and lets the whole internet try the lock. This walk builds the private path instead, piece by piece, then removes one piece to show which mistakes are loud and which are silent.",
    reallife: "A covered walkway between two buildings of the same hospital, so patients never go out on the street. Lock one door of the walkway and porters quietly use the street instead, and nobody notices until a patient is seen outside.",
    startby: "Press Next to watch the lazy way first. Then each step adds one piece: watch the stack of pieces grow and the call find its way. Arrow keys work too.",
    terms: [
      ["agent", "a program that uses an AI model to decide what to do next, then does it, such as calling a tool"],
      ["tool", "a service the agent calls to get something done, here a claims system inside your own network"],
      ["agent runtime", "the managed place in the cloud where the agent actually runs"],
      ["Agent Gateway", "the managed proxy every agent-to-tool and agent-to-agent call passes through"],
      ["proxy", "a go-between that passes traffic on, and can inspect or stop it on the way"],
      ["managed", "run for you by the cloud provider, so you do not operate the machines"],
      ["public URL", "an address on the internet that anyone can type and try"],
      ["egress", "traffic going out: here, the gateway's calls heading for your tool"],
      ["ingress", "who is allowed to reach a service, and from where"],
      ["network attachment", "a regional resource you create in your own network: the socket the gateway's outbound traffic plugs into"],
      ["egress subnet", "a slice of private addresses kept for the gateway's outbound traffic and nothing else"],
      ["DNS", "the lookup that turns a name into an address, public or private"],
      ["private DNS zone", "your own answer to where a name lives, giving an internal address instead of a public one"],
      ["internal address", "an address that only works from inside your own network"],
      ["load balancer", "the receptionist in front of a service, passing each request to it"],
      ["internal load balancer", "a load balancer that can only be reached from inside your network"],
      ["private ingress", "letting in only internal and load-balanced traffic, which switches the public URL off"],
      ["infrastructure as code", "every piece of the set-up written down in files and applied automatically, the same each time"],
      ["staging", "a copy of the system used for testing before changes reach production"],
      ["production", "the live system that real users and real data depend on"],
      ["credential", "the secret that proves a caller may act as someone, such as a password or a key"],
      ["private link", "a route between two private networks that never touches the internet"],
    ],
    metrics: [{ k: "built", label: "Pieces built" }, { k: "who", label: "Who is able to try" }, { k: "route", label: "Route the call takes" }],
    legend: [{ kind: "req", label: "the agent's call" }, { kind: "res", label: "a reply" }, { kind: "bad", label: "an outsider's attempt" }, { kind: "ping", label: "an address lookup" }],
    goals: [
      { text: "What the network attachment and the egress subnet are for", step: 2 },
      { text: "How a private DNS zone keeps the call inside", step: 3 },
      { text: "Why switching the public URL off is what makes the rest count", step: 5 },
      { text: "Which missing piece fails silently", step: 6 },
      { text: "The four ways to reach a tool, and who is able to try each", step: 8 },
    ],
    steps: [
      {
        short: "Public", chapter: "problem", title: "The lazy way: give the tool a public address",
        body: ["The agent runs in the cloud. The claims tool it needs lives inside <b>your network</b>. The lazy way to join them is to give the tool a <b>public URL</b> and protect it with a password.", "It works. It also means anyone on earth who finds the address can try the password, continuously, forever."],
        callout: { kind: "idea", text: "Do not ask whether it is secure: every option has a lock. Ask who is able to try." },
        metrics: { built: "0 of 6", who: { v: "anyone on the internet", tone: "red" }, route: { v: "the public internet", tone: "red" } },
        focus: ["runtime", "crowd", "tool"],
        scene: base,
      },
      {
        short: "A socket", chapter: "how", title: "A socket in your wall",
        body: ["The proper way starts at the <b>Agent Gateway</b>, the managed proxy every call goes through. To get into your network it needs a socket: a <b>network attachment</b> you create in your own network.", "Behind it sits a <b>dedicated egress subnet</b>: private addresses kept for the gateway's outbound traffic and nothing else, so its traffic stands out in your logs."],
        table: { head: ["Piece", "Leave it out and"], rows: [["Network attachment", "the gateway has no way into your network at all"], ["Egress subnet", "its traffic looks like everything else in your logs"]] },
        changes: ["+ Agent Gateway", "+ Network attachment", "+ Dedicated egress subnet"],
        metrics: { built: "2 of 6", who: { v: "anyone on the internet", tone: "red" }, route: "into your network, then nowhere yet" },
        focus: ["gw", "att", "subnet"],
        scene: (p) => { p.ents.gw = gw; p.ents.att = att; p.ents.subnet = Object.assign({}, subnet, { tags: [{ text: "only the gateway's traffic", tone: "amber" }] }); p.ents.pieces = pc(2);
          p.links.rg = L("runtime", "gw"); p.links.ga = L("gw", "att");
          p.flows = [{ route: ["rg", "ga"], kind: "req", label: "call", rate: 0.3, speed: 55 }]; return p; },
      },
      {
        short: "Private DNS", chapter: "how", title: "Ask your own address book",
        body: ["The gateway asks: where does the claims tool live? Your <b>private DNS zone</b> gives your own answer, an <b>internal address</b>, instead of the public one.", "That answer is what keeps the journey inside. The dashed line is the lookup; the call then turns into your network instead of out to the internet."],
        changes: ["+ Private DNS zone", "~ The tool's name now points to an internal address"],
        metrics: { built: "3 of 6", who: { v: "anyone on the internet", tone: "red" }, route: "towards your network" },
        focus: ["gw", "dns", "att"],
        scene: (p) => { p.ents.dns = Object.assign({}, dns, { tags: [{ text: "claims tool: internal address", tone: "blue" }] }); p.ents.subnet = subnet; p.ents.pieces = pc(3);
          p.links.gd = L("gw", "dns", { style: "dashed", heads: "both" });
          p.flows = [look, { route: ["rg", "ga"], kind: "req", label: "call", rate: 0.3, speed: 55 }]; return p; },
      },
      {
        short: "Load balancer", chapter: "how", title: "A receptionist inside",
        body: ["Inside your network the call needs something to arrive at. The <b>internal load balancer</b> is the receptionist in front of the tool, reachable only from within your network.", "Now the call goes all the way: runtime, gateway, address lookup, attachment, load balancer, tool."],
        changes: ["+ Internal load balancer", "~ The call reaches the tool over private paths"],
        metrics: { built: "4 of 6", who: { v: "anyone on the internet", tone: "red" }, route: { v: "private", tone: "green" } },
        focus: ["att", "ilb", "tool"],
        scene: (p) => { p.ents.dns = dns; p.ents.ilb = ilb; p.ents.pieces = pc(4);
          p.links.al = L("att", "ilb"); p.links.lt = L("ilb", "tool");
          p.flows = [look, call]; return p; },
      },
      {
        short: "No public URL", chapter: "solution", title: "Shut the front door",
        body: ["One piece left. Restrict the tool's ingress to <b>internal and load-balanced traffic only</b>. That switches its <b>public URL off</b> entirely.", "Now there are six hops, none across the public internet, and no address an outsider could reach. A stolen credential has nowhere to be sent."],
        table: { head: ["Hop", "What happens"], rows: [["1 and 2", "the runtime makes the call; the gateway intercepts it"], ["3", "private DNS returns an internal address"], ["4", "the call enters through the network attachment"], ["5 and 6", "the internal load balancer passes it to the tool"]] },
        changes: ["+ Private ingress on the tool", "- The public URL"],
        metrics: { built: "5 of 6", who: { v: "only your own network", tone: "green" }, route: { v: "private", tone: "green" } },
        focus: ["ilb", "tool", "crowd"],
        scene: (p) => { p.ents.tool = Object.assign({}, tool, { tags: [{ text: "no public URL", tone: "green" }] });
          p.ents.crowd = Object.assign({}, crowd, { tags: [{ text: "nothing to reach", tone: "green" }] }); p.ents.pieces = pc(5);
          delete p.links.rp; p.links.pub = L("crowd", "tool", { style: "dashed" });
          p.flows = [call, { route: ["pub"], kind: "bad", label: "stolen key", fail: 0.55, rate: 0.35 }]; return p; },
      },
      {
        short: "No DNS zone", chapter: "problem", title: "The quietest mistake",
        body: ["Now break one piece. Delete the <b>private DNS zone</b> and leave the public URL switched on. The gateway asks where the tool lives and gets the <b>public</b> answer.", "So the call goes out across the internet instead of into your network, and it <b>succeeds</b>. Nothing errors. The only symptom is a private path that is not private."],
        table: { head: ["Leave out", "What you notice"], rows: [["Network attachment", "everything stops at once"], ["Load balancer", "the call arrives and hits a wall"], ["Private DNS zone", "nothing, while the public URL is on"], ["Private ingress", "nothing at all, and the work is undone"]] },
        callout: { kind: "warn", text: "The more dangerous the mistake, the quieter it is." },
        metrics: { built: { v: "4 of 6", tone: "red" }, who: { v: "anyone on the internet", tone: "red" }, route: { v: "the public internet, no error", tone: "red" } },
        focus: ["gw", "dns", "crowd", "tool"],
        scene: (p) => { p.ents.dns = Object.assign({}, dns, { state: "dead", tags: [{ text: "missing", tone: "red" }] });
          p.ents.tool = Object.assign({}, tool, { tags: [{ text: "public URL left on", tone: "red" }] });
          p.ents.crowd = crowd; p.ents.pieces = pc(4);
          p.links.go = L("gw", "crowd", { style: "red", via: [[8, 14]], label: "over the internet", labelAt: 0.45 }); p.links.pub = L("crowd", "tool", { style: "red" });
          p.flows = [{ route: ["gd"], kind: "ping", label: "where?", back: "res", backLabel: "public address", bounce: true, rate: 0.3, speed: 40 }, { route: ["rg", "go", "pub"], kind: "req", label: "claim lookup", back: "res", bounce: true, rate: 0.28, speed: 60 }]; return p; },
      },
      {
        short: "As code", chapter: "technique", title: "Write every piece down",
        body: ["That is six pieces that depend on each other. Set up by hand, they end up different in each environment, and nobody can say what production really looks like.", "So all of it is written down as <b>infrastructure as code</b> and applied automatically. The failure of doing it by hand is not an outage. It is staging that is private, and production that quietly is not."],
        pair: [{ title: "By hand", text: "Nine steps out of ten, at four in the afternoon. Production quietly differs.", tone: "red" }, { title: "As code", text: "The same six pieces, applied the same way, in every environment.", tone: "green" }],
        changes: ["+ Infrastructure as code", "~ The DNS zone and private ingress back in place"],
        metrics: { built: { v: "6 of 6", tone: "green" }, who: { v: "only your own network", tone: "green" }, route: { v: "private", tone: "green" } },
        focus: ["iac", "dns", "ilb", "tool"],
        scene: (p) => { p.ents.dns = dns; p.ents.tool = Object.assign({}, tool, { tags: [{ text: "no public URL", tone: "green" }] });
          p.ents.iac = Object.assign({}, iac, { tags: [{ text: "applied automatically", tone: "green" }] }); p.ents.pieces = pc(6);
          delete p.links.go; p.links.pub = L("crowd", "tool", { style: "dashed" });
          p.flows = [look, call]; return p; },
      },
      {
        short: "Four options", chapter: "tradeoff", title: "Four ways to reach one tool",
        body: ["Every option reaches the tool. They differ in <b>who is able to try</b>, what a <b>stolen credential</b> buys, and what it costs you to build. The building cost is the only one paid once.", "The private path costs six pieces instead of none, and a DNS zone that has to be right. In return, a stolen credential is worthless without a foothold inside."],
        table: { head: ["Option", "Who can try", "To build"], rows: [["Public, key only", "anyone on the internet", "an afternoon"], ["Gateway in front", "anyone, but filtered", "a week, plus rules"], ["Agent gateway only", "only the gateway", "a few days, if it exists"], ["Private link", "only your own network", "two weeks and a network team"]] },
        metrics: { built: { v: "6 of 6", tone: "green" }, who: { v: "only your own network", tone: "green" }, route: { v: "private", tone: "green" } },
        focus: ["who", "pieces"],
        scene: (p) => { delete p.ents.iac; p.ents.who = who; p.ents.pieces = pc(6); p.flows = [call]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A <b>public URL</b> lets everyone on earth try the lock, forever.", "The private path: <b>gateway</b>, <b>private DNS zone</b>, <b>network attachment</b> with its own subnet, <b>internal load balancer</b>.", "<b>Private ingress</b> switches the public URL off, so a stolen credential has nowhere to go.", "A missing <b>DNS zone</b> with the public URL still on fails silently, across the internet.", "Write it all as <b>infrastructure as code</b>, so production matches what you designed."],
        metrics: { built: { v: "6 of 6", tone: "green" }, who: { v: "only your own network", tone: "green" }, route: { v: "private", tone: "green" } },
        frame: "all",
        scene: (p) => { delete p.ents.who; p.ents.iac = iac; p.flows = [look, call, { route: ["pub"], kind: "bad", fail: 0.55, rate: 0.3 }]; return p; },
      },
    ],
  };
})();
