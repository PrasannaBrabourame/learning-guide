/* Walkthrough on the cloud lab's OSI layers tab: one request is wrapped three times on the way down,
   crosses a hop where only the outer label changes, and is unwrapped on the server; then a firewall
   rule read as layers, and a fault found by climbing the stack. Drawn by assets/walk.js. */
(window.WALKS = window.WALKS || {})["cloud-osi"] = (function () {
  const laptop = { type: "device", x: -9, y: 9, label: "Your laptop", screen: "violet" };
  const router = { type: "block", x: 0, y: 0, label: "Your router", glyph: "hop", tint: "amber", s: 0.9 };
  const server = { type: "rack", x: 9, y: -9, n: 3, lit: ["ok", "ok", "ok"], label: "Server 203.0.113.7", tint: "blue", s: 1.15 };
  /* the request sits just in front of whichever machine holds it */
  const spot = { laptop: { x: -5, y: 17 }, router: { x: 4, y: 8 }, server: { x: 13, y: -1 } };
  const REQ = { text: "GET / HTTP/1.1", tint: "violet", tone: "violet" };
  const TCP = { text: "TCP: port 80", tint: "amber" };
  const IP = { text: "IP: to 203.0.113.7", tint: "blue" };
  const ETH = { text: "Ethernet: to your router", tint: "teal" };
  /* each label is a wider ring under the one before, so the request on top never changes size */
  const parcel = (where, items) => { const size = 12 + 8 * items.length; return Object.assign({ type: "layers", label: "Your request", s: 1.15, size, taper: 20 / size, items }, spot[where]); };
  const LAYERS = ["7 Application", "6 Presentation", "5 Session", "4 Transport", "3 Network", "2 Data link", "1 Physical"];
  const TINT = ["violet", "violet", "violet", "amber", "blue", "teal", "slate"];
  const seven = (paint) => ({ type: "layers", x: 0, y: 0, s: 1.3, size: 60, label: "The seven layers", items: LAYERS.map((t, i) => Object.assign({ text: t, tint: TINT[i] }, paint ? paint(i) : {})) });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const links = () => ({ a: L("laptop", "router"), b: L("router", "server") });
  const machines = () => ({ laptop, router, server });
  return {
    title: "Seven layers, one request: wrapped, carried and unwrapped",
    summary: "Type one command and follow the request down your laptop's layers, each wrapping it in its own label; across a router that reads only the outside; and up the server's layers, each stripping its own. Then read a firewall rule as layers, and find a fault by climbing them.",
    plain: "a network splits its work into seven layers, from the cable at the bottom to the app at the top. Going down, each layer wraps what it was handed in its own label and never opens the inside. A router in the middle reads only the address and rewrites the label for the next leg. Going up on the server, each layer strips its own label, so the web server sees only the request. This walk sends one request through all of that, then uses the same layers to read a firewall rule and to find a fault at 3am.",
    reallife: "Posting a birthday card abroad. You write the message, put it in an envelope, write the address, and the post office bags it for the next leg. The sack label changes at every sorting office; the address on the envelope never does, and nobody in the middle opens it.",
    startby: "Press Next and watch the request on the right grow a new layer at each step down, lose one at each step up, and keep its address all the way. Arrow keys work too.",
    terms: [
      ["OSI", "open systems interconnection: the standard way of splitting what a network does into seven layers, from the cable to the app"],
      ["layer", "one level of that stack, with one job and its own label on the outside of the message"],
      ["curl", "a command that fetches a web page from the terminal"],
      ["HTTP", "the protocol web browsers and services use to ask for and send pages; GET asks for a page"],
      ["TCP", "the layer 4 rule-set that delivers data between two machines reliably and in order"],
      ["port", "the number saying which program on the machine should get the message; plain web traffic uses 80"],
      ["IP address", "a machine's number on the network, such as 203.0.113.7; routers read it to choose the next leg"],
      ["Ethernet", "the layer 2 standard for moving data between two devices that are directly connected"],
      ["MAC address", "the name of one network card, used for a single hop"],
      ["router", "a device that reads the address on a packet and sends it on towards the next hop"],
      ["hop", "one leg of the journey, between two neighbours"],
      ["segment, packet, frame", "what the message is called at layers 4, 3 and 2"],
      ["bits", "ones and zeros sent as voltage on copper, light in fibre or radio: layer 1"],
      ["encapsulation", "wrapping something in an outer layer that hides what is inside"],
      ["Apache", "a widely used web server program; here it is the program listening on port 80"],
      ["firewall rule", "a line saying which traffic may reach which machines, written in addresses and ports"],
      ["0.0.0.0/0", "an address range meaning every address there is"],
      ["ping", "a command that checks whether a machine's address can be reached at all"],
      ["nc", "netcat: a command that checks whether a port on a machine accepts a connection"],
      ["TCP/IP", "the set of rules real networks run; it merges the top three OSI layers into one"],
      ["DNS", "the phone book that turns a name into an address"],
      ["error 500", "the reply a web server sends when its own code has failed"],
    ],
    metrics: [{ k: "wraps", label: "Labels around the request" }, { k: "where", label: "Where it is" }, { k: "reads", label: "Who reads it, and how deep" }],
    legend: [{ kind: "req", label: "the request on the move" }, { kind: "res", label: "the reply" }],
    goals: [
      { text: "Why the layers are seven conversations, not seven steps", step: 1 },
      { text: "What TCP, IP and Ethernet each wrap around a request", step: 4 },
      { text: "Why the address never changes and the outer label changes at every hop", step: 5 },
      { text: "How to read a firewall rule, and find a fault, by layer", step: 8 },
    ],
    steps: [
      {
        short: "Seven layers", chapter: "concept", title: "Seven layers, seven conversations at once",
        body: ["OSI splits what a network does into <b>seven layers</b>, from the cable at the bottom to the app at the top.", "They are not seven steps. They are seven <b>separate conversations</b> happening at once: each layer talks only to the same layer on the other machine, and treats whatever it is handed from above as sealed cargo it must never open."],
        callout: { kind: "tip", text: "Two memory aids. Top down, 7 to 1: All People Seem To Need Data Processing. Bottom up, 1 to 7: Please Do Not Throw Sausage Pizza Away." },
        metrics: { wraps: "none yet", where: "not sent yet", reads: "nobody" },
        focus: ["osi"],
        scene: { ents: { osi: seven() }, links: {}, flows: [] },
      },
      {
        short: "The request", chapter: "how", title: "The cargo: one line you could type by hand",
        body: ["You type <code>curl http://203.0.113.7/</code>. At layer 7 the request is readable text: <b>GET / HTTP/1.1</b>. Nothing has been cut up, wrapped or put on a wire yet.", "This is the cargo. Everything added from here on is <b>packaging</b>, and every piece of it is taken off again at the other end."],
        changes: ["+ The request, at layer 7"],
        metrics: { wraps: { v: "0", tone: "violet" }, where: "your laptop", reads: "curl, at layer 7" },
        focus: ["laptop", "parcel"],
        scene: (s) => { delete s.ents.osi; Object.assign(s.ents, machines()); s.links = links(); s.ents.parcel = parcel("laptop", [REQ]); return s; },
      },
      {
        short: "Port, address", chapter: "how", title: "Going down: TCP adds a port, IP adds an address",
        body: ["Layer 4, <b>TCP</b>, wraps the request and stamps <b>port 80</b>: which program on the far machine it is for. It numbers the pieces, so the far end can put them back in order and notice one missing.", "Layer 3, <b>IP</b>, wraps all of that and stamps the <b>address</b> 203.0.113.7. Every router between here and there reads this label, and only this one."],
        table: { head: ["Layer", "Label it adds", "Now called"], rows: [["4", "TCP: port 80, numbered pieces", "a segment"], ["3", "IP: to 203.0.113.7", "a packet"]] },
        changes: ["+ TCP label: port 80", "+ IP label: address 203.0.113.7"],
        metrics: { wraps: { v: "2", tone: "amber" }, where: "your laptop", reads: "nobody yet" },
        focus: ["laptop", "parcel"],
        scene: (s) => { s.ents.parcel = parcel("laptop", [REQ, TCP, IP]); return s; },
      },
      {
        short: "Next hop", chapter: "how", title: "Layer 2 names the next hop only, then it becomes bits",
        body: ["Layer 2, <b>Ethernet</b>, wraps the packet once more with the <b>MAC address</b> of the next hop: your own router, not the server. Now it is a frame.", "Layer 1 turns the frame into <b>bits</b>: voltage on copper, light in fibre, or radio. No meaning is left, only movement. Three labels now, and the request inside has not changed by one character."],
        changes: ["+ Ethernet label: to your router", "~ Frame sent as bits on the wire"],
        metrics: { wraps: { v: "3", tone: "amber" }, where: "on the wire", reads: "nobody: it is only signal" },
        focus: ["laptop", "parcel", "router"],
        scene: (s) => { s.ents.parcel = parcel("laptop", [REQ, TCP, IP, ETH]); s.flows = [{ route: ["a"], kind: "req", label: "bits", rate: 0.5, speed: 50 }]; return s; },
      },
      {
        short: "The hop", chapter: "technique", title: "The router reads the address, swaps the outer label, opens nothing",
        body: ["Your router strips the old Ethernet label, reads the <b>IP address</b> to choose the next leg, and writes a <b>new label</b> for that leg. It never opens the TCP label, let alone the request.", "This is the step worth slowing down on: the layer 2 label is rewritten at every hop; the layer 3 address is written once and never touched."],
        pair: [{ title: "Layer 2: the sack label", text: "Names the next machine along. Rewritten at every hop." }, { title: "Layer 3: the address", text: "Names the machine you are trying to reach. Never changes.", tone: "green" }],
        changes: ["~ Ethernet label: your router → the next hop", "~ IP address: unchanged"],
        metrics: { wraps: { v: "3, one rewritten", tone: "amber" }, where: "your router", reads: { v: "the router, down to layer 3", tone: "amber" } },
        focus: ["router", "parcel"],
        scene: (s) => { s.ents.parcel = parcel("router", [REQ, TCP, Object.assign({}, IP, { tone: "green" }), Object.assign({}, ETH, { text: "Ethernet: to the next hop", tone: "amber" })]); s.ents.router = Object.assign({}, router, { state: "lit" }); s.flows = [{ route: ["b"], kind: "req", label: "bits", rate: 0.5, speed: 50 }]; return s; },
      },
      {
        short: "Unwrap", chapter: "how", title: "Coming up: each layer strips its own label",
        body: ["On the server it runs in reverse. Bits become a frame. <b>Ethernet</b> sees its own card's address and strips its label. <b>IP</b> sees its own address and strips its label. <b>TCP</b> sees port 80, which is Apache, checks every piece arrived, and strips the last one.", "Apache sees only <b>GET / HTTP/1.1</b>. It has no idea which cables, routers or MAC addresses carried it."],
        callout: { kind: "idea", text: "That is encapsulation, and it is the whole point of the model: each layer reads only the label meant for it and passes the rest along unopened." },
        changes: ["- Ethernet, IP and TCP labels, stripped in that order"],
        metrics: { wraps: { v: "0", tone: "green" }, where: "Apache, on the server", reads: { v: "Apache, at layer 7", tone: "green" } },
        focus: ["server", "parcel"],
        scene: (s) => { s.ents.router = router; s.ents.parcel = parcel("server", [Object.assign({}, REQ, { tone: "green" })]); s.ents.server = Object.assign({}, server, { tags: [{ text: "Apache on port 80", tone: "green" }] }); s.flows = [{ route: ["a", "b"], kind: "req", bounce: true, backLabel: "reply", rate: 0.35, speed: 55 }]; return s; },
      },
      {
        short: "The rule", chapter: "insight", title: "Why a firewall rule reads the way it does",
        body: ["A cloud firewall rule is layer 3 and layer 4 written on one line: <code>--allow=tcp:80 --source-ranges=0.0.0.0/0</code>. <b>tcp:80</b> is layer 4, the protocol and the port. <b>0.0.0.0/0</b> is layer 3, which addresses may send at all.", "Notice what it cannot say: nothing about pages, methods or headers. Those live at <b>layer 7</b>, and a rule like this never opens the envelope."],
        table: { head: ["Part of the rule", "Layer", "Decides"], rows: [["tcp:80", "4", "which protocol and which port"], ["0.0.0.0/0", "3", "which source addresses may send"], ["--target-tags", "none", "which machines the rule covers"]] },
        metrics: { wraps: "0", where: "Apache, on the server", reads: "the rule: layers 3 and 4 only" },
        focus: ["rule", "server"],
        scene: (s) => { delete s.ents.parcel; s.flows = []; s.ents.server = server; s.ents.rule = { type: "doc", x: 15, y: 3, s: 1.3, lines: 4, label: "Firewall rule", tags: [{ text: "0.0.0.0/0: layer 3", tone: "blue" }, { text: "tcp:80: layer 4", tone: "amber" }] }; s.links.r = L("rule", "server", { style: "dashed", heads: "end" }); s.flows = [{ route: ["a", "b"], kind: "req", label: "tcp:80", rate: 0.35, speed: 55 }]; return s; },
      },
      {
        short: "Climb", chapter: "solution", title: "At 3am: climb the stack from the bottom",
        body: ["The payoff is not the names. It is cutting the search in half with one command. <b>Ping</b> works, so layers 1 to 3 are fine: the address and the routing are good. <b>nc -vz host 443</b> is refused, so the fault is at <b>layer 4</b>.", "Each test that passes rules out every floor below it, so working up from the bottom beats guessing at the top. Real networks run TCP/IP and merge layers 5 to 7, but saying \"a layer 3 problem\" still instantly means routing."],
        table: { head: ["What you see", "Where the fault is"], rows: [["Cannot ping the address at all", "layer 3"], ["Ping works, the port is refused", "layer 4"], ["Port open, but an error 500", "layer 7"], ["Works by address, fails by name", "layer 7, DNS"]] },
        callout: { kind: "tip", text: "Refused means you reached the machine and nothing was listening. Timed out means a firewall dropped you and never replied." },
        metrics: { wraps: "0", where: "a fault somewhere", reads: { v: "you, layer by layer", tone: "violet" } },
        focus: ["osi"],
        scene: (s) => { s.ents = {}; s.links = {}; s.flows = []; s.ents.osi = seven((i) => (i >= 4 ? { tint: "green", tone: "green", text: LAYERS[i] + (i === 4 ? ": ping works" : "") } : i === 3 ? { tint: "red", tone: "red", text: "4 Transport: port refused" } : { tint: "slate" })); return s; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["OSI is <b>seven layers</b>: seven conversations at once, each with its counterpart on the other machine.", "Going down, each layer <b>wraps</b> the one above: TCP adds a port, IP an address, Ethernet the next hop.", "A router reads down to <b>layer 3</b>. The address never changes; the layer 2 label is rewritten at every hop.", "Going up, each layer strips <b>its own</b> label, so Apache sees only the request.", "A firewall rule is <b>layers 3 and 4</b>. At 3am, <b>climb</b> from the bottom."],
        callout: { kind: "next", text: "The cards below walk the same postcard and the same request at your own pace, then break the stack seven ways." },
        metrics: { wraps: "3 down, 0 up", where: "back on your laptop", reads: "each layer, its own label" },
        frame: "all",
        scene: (s) => { delete s.ents.osi; Object.assign(s.ents, machines()); s.links = links(); s.ents.parcel = parcel("router", [REQ, TCP, IP, ETH]); s.flows = [{ route: ["a", "b"], kind: "req", rate: 0.4, speed: 55, bounce: true }]; return s; },
      },
    ],
  };
})();
