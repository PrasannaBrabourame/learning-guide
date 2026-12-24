/* Walkthrough on the cloud lab's Network simulator tab: send traffic at one small network and two
   regions, and watch where each packet is stopped and by what: no route, a one-way NAT, a silent
   security group, a road nobody built, and a bucket policy that still says no. Drawn by assets/walk.js. */
(window.WALKS = window.WALKS || {})["cloud-netsim"] = (function () {
  /* lay things out in screen terms: d runs left to right, s runs back to front */
  const at = (d, s) => ({ x: (d + s) / 2, y: (s - d) / 2 });
  const zoneAt = (d, s, a, extra) => { const c = at(d, s); return Object.assign({ type: "zone", x: c.x - a / 2, y: c.y - a / 2, w: a, d: a }, extra); };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);

  /* the one network: the internet at the back, a gateway, a public subnet and a private one */
  const net = Object.assign({ type: "crowd", n: 3, label: "Internet" }, at(7, -22));
  const igw = Object.assign({ type: "block", label: "Internet gateway", glyph: "door", tint: "teal", s: 0.9 }, at(0, -12));
  const pub = zoneAt(-10, -1, 10, { label: "Public subnet 10.0.1.0/24", tint: "teal" });
  const priv = zoneAt(10, 9, 10, { label: "Private subnet 10.0.2.0/24", tint: "violet" });
  const web = Object.assign({ type: "rack", n: 3, label: "Web server", tint: "blue" }, at(-13, -1));
  const db = Object.assign({ type: "db", label: "Database", tint: "violet" }, at(10, 9));
  const nat = Object.assign({ type: "block", label: "NAT gateway", glyph: "NAT", tint: "amber", s: 0.85 }, at(-6, 2));
  const sg = Object.assign({ type: "block", label: "Security group", glyph: "rules", tint: "orange", s: 0.8 }, at(-7, -6));
  const admin = Object.assign({ type: "person", label: "Admin", tint: "sand" }, at(-10, -21));
  const vpc = () => ({ net, igw, pub, priv, web, db });
  /* named: the step about routes labels both roads; later steps keep only what they need */
  const roads = (named, quiet) => ({
    a: L("net", "igw"),
    b: L("igw", "web", named ? { label: "route to the gateway", labelTone: "green" } : {}),
    c: L("igw", "db", quiet ? { style: "off" } : { style: "off", label: "no route", labelTone: "red", labelAt: 0.45 }),
  });
  const natRoads = () => ({ o1: L("db", "nat", { label: "0.0.0.0/0 → NAT", labelTone: "green", labelAt: 0.55 }), o2: L("nat", "igw"), o3: L("igw", "net") });

  /* two regions, laid along one line so one fence can hold both */
  const gvpc = { type: "zone", x: -17, y: -8, w: 30, d: 12, label: "GCP: one global VPC", tint: "blue" };
  const tok = { type: "zone", x: -15, y: -6, w: 8, d: 8, label: "Tokyo VPC", tint: "teal", labelAt: "back" };
  const fra = { type: "zone", x: 3, y: -6, w: 8, d: 8, label: "Frankfurt VPC", tint: "violet" };
  const app = { type: "rack", x: -11, y: -2, n: 3, label: "App 10.0.1.20", tint: "blue" };
  const fdb = { type: "db", x: 7, y: -2, label: "Database 10.0.2.30", tint: "violet" };
  const rule = { type: "doc", x: -2, y: 2, label: "Firewall rule", tags: [{ text: "one rule, both regions", tone: "blue" }] };
  const peer = { type: "block", x: -2, y: -2, label: "Peering", glyph: "peer", tint: "amber", s: 0.8 };
  const syd = { type: "zone", x: 3.5, y: -17.5, w: 7, d: 7, label: "Sydney VPC", tint: "slate", labelAt: "back" };
  const sapp = { type: "rack", x: 7, y: -14, n: 2, label: "Sydney app", tint: "slate" };
  const peer2 = { type: "block", x: 7, y: -8, label: "Peering", glyph: "peer", tint: "amber", s: 0.7 };
  const built = (n) => ({ type: "stack", x: -3, y: 8, n, max: 4, tint: n ? "green" : "slate", label: "Built: " + n + " of 4" });

  /* reaching another VPC's service through an endpoint in your own subnet */
  const vpcA = { type: "zone", x: -17, y: -7, w: 12, d: 10, label: "Your VPC", tint: "teal", labelAt: "back" };
  const vpcB = { type: "zone", x: 3, y: -6, w: 8, d: 8, label: "Partner's VPC", tint: "violet" };
  const papp = { type: "rack", x: -14, y: -4, n: 3, label: "App", tint: "blue" };
  const ep = { type: "block", x: -7, y: 1, label: "VPC endpoint", glyph: "link", tint: "teal", s: 0.8 };
  const svc = { type: "block", x: 7, y: -2, label: "Partner service", glyph: "API", tint: "violet" };
  const s3 = { type: "db", x: -1, y: 11, label: "S3 bucket", glyph: "S3", tint: "amber" };

  return {
    title: "Send traffic, and watch what stops it",
    summary: "One small network and two cloud regions. Send traffic at each part and see exactly where it is stopped, and by what. Meet a missing route, a one-way door, a silent security group, a road nobody built, and a bucket that still says no.",
    plain: "traffic in the cloud can be stopped in several different places, and each one stops it in its own way. A route table decides whether there is a path at all. A NAT gateway lets machines out but never lets strangers in. A security group drops anything not on its list without a word, so the caller waits and then gives up. Two regions on AWS or Azure cannot talk until you build the road between them. And arriving is not the same as being allowed in. This walk sends traffic at each one and shows where it stops.",
    reallife: "A gated estate. Houses with a path to the gate get visitors; houses with no path simply cannot be reached, and nobody had to say no. Residents can take a taxi out and come home in it, but no stranger can ride that taxi in. And the guard at a door that is not on his list never answers, so you stand there until you give up.",
    startby: "Press Next and watch each packet: it either arrives, or stops with a cross at the exact place it was stopped. The tiles above keep score. Arrow keys work too.",
    terms: [
      ["VPC", "virtual private cloud: your own fenced-off network inside a cloud provider"],
      ["subnet", "a slice of a VPC with its own block of addresses"],
      ["10.0.1.0/24", "a block of addresses written as a start and a size: here, every address that begins 10.0.1."],
      ["route table", "a subnet's list of roads: for each block of addresses, which gateway to send traffic through"],
      ["route", "one line in a route table"],
      ["internet gateway", "the door between a VPC and the internet"],
      ["0.0.0.0/0", "a block meaning every address there is: in a route table, the road for anything not listed"],
      ["public subnet", "a subnet whose route table has a road to the internet gateway"],
      ["private subnet", "a subnet with no road to the internet gateway, so nothing outside can reach in"],
      ["firewall", "a filter that lets some traffic through and stops the rest"],
      ["NAT gateway", "network address translation: a door that lets private machines reach out by swapping their address for its own public one"],
      ["public address", "an address the whole internet can reach"],
      ["load balancer", "the receptionist in front of a service, passing each request to a healthy server"],
      ["security group", "a list of which ports on a server are open, and to whom; anything not listed is dropped"],
      ["port", "a numbered door on a machine; HTTPS uses 443 and SSH uses 22"],
      ["HTTPS", "the encrypted way web pages travel"],
      ["SSH", "secure shell: how an admin logs in to a server's command line"],
      ["admin", "the person who looks after the servers"],
      ["stateful", "remembers a connection it let in, so the reply goes out without a rule of its own"],
      ["NACL", "network access control list: a firewall on a whole subnet that checks each direction separately"],
      ["stateless", "remembers nothing, so each direction needs its own rule"],
      ["times out", "gives up after waiting for an answer that never comes"],
      ["region", "a cloud provider's data centres in one part of the world, such as Tokyo or Frankfurt"],
      ["GCP", "Google Cloud Platform"],
      ["AWS", "Amazon Web Services"],
      ["Azure", "Microsoft's cloud, the third of the big three providers"],
      ["API", "a defined way for one program to ask another for something"],
      ["GET", "the kind of web request that asks a server to send something back, such as a page"],
      ["firewall rule", "a line saying which traffic may reach which machines"],
      ["peering", "a private link between two VPCs, so their addresses can reach each other"],
      ["transitive", "passed along: if A reaches B and B reaches C, then A reaches C; peering does not work that way"],
      ["Transit Gateway", "an AWS hub that many VPCs connect to, so each reaches the others through it"],
      ["Virtual WAN", "the Azure hub for joining many networks"],
      ["PrivateLink", "a way to reach another VPC's service through an endpoint in your own subnet, without joining the two networks"],
      ["VPC endpoint", "the door PrivateLink puts inside your subnet; traffic through it never touches the internet"],
      ["backbone", "the cloud provider's own private network between its data centres"],
      ["routable", "reachable by address, because a route exists"],
      ["S3 bucket", "a container for files in Amazon's storage service"],
      ["bucket policy", "the bucket's own list of who may use it"],
      ["connectivity", "whether there is a path for the traffic at all"],
      ["authorisation", "whether you are allowed in, once you have arrived"],
    ],
    metrics: [{ k: "ok", label: "Arrived" }, { k: "no", label: "Stopped" }, { k: "by", label: "Stopped by" }],
    legend: [{ kind: "req", label: "traffic sent" }, { kind: "res", label: "a reply" }, { kind: "fail", label: "where it was stopped" }],
    goals: [
      { text: "Why a private subnet is private: no route, not a firewall", step: 1 },
      { text: "Why a NAT gateway is a one-way door", step: 2 },
      { text: "Why a blocked port times out instead of refusing", step: 3 },
      { text: "What joining two regions takes, and why peering is not transitive", step: 7 },
      { text: "Why arriving is not the same as being allowed in", step: 8 },
    ],
    steps: [
      {
        short: "No route", chapter: "problem", title: "Same network, two servers: one is reachable, one is not",
        body: ["The internet sends traffic to the <b>web server</b> and to the <b>database</b>. The first arrives and gets a reply. The second is dropped at the internet gateway.", "No firewall stopped it. Each subnet has a <b>route table</b>, and only the public one has a route to the gateway. The private subnet has no path in at all."],
        table: { head: ["Subnet", "Its route table", "From the internet"], rows: [["Public", "0.0.0.0/0 → gateway", "arrives"], ["Private", "no route to the gateway", "dropped"]] },
        callout: { kind: "idea", text: "A private subnet is not private because of a firewall. It is private because its route table has no path to the internet gateway." },
        metrics: { ok: { v: "internet → web server", tone: "green" }, no: { v: "internet → database", tone: "red" }, by: { v: "no route", tone: "amber" } },
        scene: { ents: vpc(), links: roads(true), flows: [{ route: ["a", "b"], kind: "req", bounce: true, rate: 0.4, speed: 60 }, { route: ["a", "c"], kind: "req", fail: 0.33, rate: 0.4, speed: 60 }] },
      },
      {
        short: "NAT", chapter: "how", title: "A NAT gateway: a one-way door out",
        body: ["The database needs updates, so its route table gets one line: 0.0.0.0/0 → the <b>NAT gateway</b>. The NAT swaps the database's address for <b>its own public address</b>, and the replies come back through it.", "Now try the other way. A new connection from the internet to the NAT is <b>dropped</b>. A NAT only translates traffic that started inside."],
        pair: [{ title: "Out, and the reply back", text: "Allowed. Replies return through the same translation.", tone: "green" }, { title: "A new connection in", text: "Dropped. For that you need a load balancer or a server with a public address." }],
        changes: ["+ NAT gateway, in the public subnet", "~ Private route table: 0.0.0.0/0 → NAT"],
        metrics: { ok: { v: "database → internet, and back", tone: "green" }, no: { v: "internet → NAT", tone: "red" }, by: { v: "NAT: outbound only", tone: "amber" } },
        focus: ["nat", "db", "igw", "net"],
        scene: (s) => { s.ents.nat = nat; s.links = Object.assign(roads(false), natRoads(), { n: L("igw", "nat") }); s.flows = [{ route: ["o1", "o2", "o3"], kind: "req", bounce: true, rate: 0.4, speed: 60 }, { route: ["a", "n"], kind: "req", fail: 0.95, rate: 0.35, speed: 60 }]; return s; },
      },
      {
        short: "Silent drop", chapter: "technique", title: "A security group drops what is not on its list, without a word",
        body: ["A <b>security group</b> is a list of allowed ports: deny by default. HTTPS on port 443 is on the list, so it gets in, and the reply goes out automatically: the group is <b>stateful</b>.", "SSH on port 22 has no rule, so it is <b>dropped silently</b>. That is why it times out instead of being refused: a refusal would confirm the server exists."],
        pair: [{ title: "Security group", text: "On the server. Stateful: let it in and the reply goes out." }, { title: "NACL", text: "On the subnet. Stateless: both directions written by hand." }],
        changes: ["+ Security group in front of the web server", "+ An admin trying SSH from the office"],
        metrics: { ok: { v: "HTTPS, port 443", tone: "green" }, no: { v: "SSH, port 22: timed out", tone: "red" }, by: { v: "no rule for port 22", tone: "amber" } },
        focus: ["sg", "web", "admin", "igw"],
        scene: (s) => { s.ents.sg = Object.assign({}, sg, { tags: [{ text: "443: allowed", tone: "green" }, { text: "22: no rule", tone: "red" }] }); s.ents.admin = admin; delete s.links.b; delete s.links.n; s.links.c = roads(false, true).c; Object.assign(s.links, { b1: L("igw", "sg"), b2: L("sg", "web"), ad: L("admin", "igw") }); s.flows = [{ route: ["a", "b1", "b2"], kind: "req", label: "443", bounce: true, rate: 0.35, speed: 55 }, { route: ["ad", "b1"], kind: "req", label: "22", fail: 0.95, rate: 0.3, speed: 55 }]; return s; },
      },
      {
        short: "One network", chapter: "concept", title: "GCP: one global network, so Tokyo can already reach Frankfurt",
        body: ["Now two regions: an app in <b>Tokyo</b> and its database in <b>Frankfurt</b>. On GCP the company has <b>one global VPC</b>, with a subnet in each region.", "Tokyo sends to 10.0.2.30 and it arrives. Nothing was built: no peering, no gateway, no route entries. One firewall rule covers both regions."],
        callout: { kind: "warn", text: "Global does not mean free or instant. Traffic between regions is still billed, Tokyo to Frankfurt still takes a quarter of a second, and one wrong firewall rule reaches every region at once." },
        changes: ["- The single network from before", "+ Two regions inside one global VPC", "+ One firewall rule for both"],
        metrics: { ok: { v: "Tokyo → Frankfurt", tone: "green" }, no: "nothing", by: "nothing: one network" },
        scene: { ents: { gvpc, app, fdb, rule }, links: { t: L("app", "fdb") }, flows: [{ route: ["t"], kind: "req", bounce: true, rate: 0.4, speed: 60 }] },
      },
      {
        short: "Two networks", chapter: "problem", title: "AWS or Azure: one VPC per region, and no road between them",
        body: ["On AWS or Azure each region gets <b>its own VPC</b>, a separate network. Tokyo's route table has no entry for 10.0.2.0/24, so there is <b>no path</b> to look up.", "Nothing denied the traffic. You simply have not built the road yet."],
        pair: [{ title: "GCP", text: "One global VPC. Every region is on it from day one." }, { title: "AWS and Azure", text: "One VPC per region. Nothing joins them until you build it." }],
        changes: ["- One global VPC, and its one rule", "+ A Tokyo VPC and a Frankfurt VPC: separate networks"],
        metrics: { ok: "nothing", no: { v: "Tokyo → Frankfurt", tone: "red" }, by: { v: "no route: not built yet", tone: "amber" } },
        scene: (s) => { delete s.ents.gvpc; delete s.ents.rule; Object.assign(s.ents, { tok, fra, built: built(0) }); s.links.t = L("app", "fdb", { style: "off", label: "no route", labelTone: "red" }); s.flows = [{ route: ["t"], kind: "req", fail: 0.2, rate: 0.4, speed: 60 }]; return s; },
      },
      {
        short: "Build it", chapter: "solution", title: "Build the road: four things, for every pair of regions",
        body: ["Create a <b>peering</b> and accept it in both regions. Add a <b>route on both sides</b>: a one-sided route is the usual reason it still fails. Then let Frankfurt's security group allow 10.0.1.0/24.", "Now Tokyo reaches Frankfurt. That is four things to build and keep, for every pair of regions."],
        table: { head: ["Built", "Where"], rows: [["Peering, accepted", "both regions"], ["Route to 10.0.2.0/24", "Tokyo"], ["Route to 10.0.1.0/24", "Frankfurt"], ["Allow 10.0.1.0/24", "Frankfurt's security group"]] },
        changes: ["+ Peering", "+ A route on each side", "+ A security group rule in Frankfurt"],
        metrics: { ok: { v: "Tokyo → Frankfurt", tone: "green" }, no: "nothing", by: "nothing: four things built" },
        focus: ["peer", "app", "fdb", "built"],
        scene: (s) => { s.ents.peer = peer; s.ents.app = Object.assign({}, app, { tags: [{ text: "route to 10.0.2.0/24", tone: "green" }] }); s.ents.fdb = Object.assign({}, fdb, { tags: [{ text: "allow 10.0.1.0/24", tone: "green" }, { text: "route to 10.0.1.0/24", tone: "green" }] }); s.ents.built = built(4); delete s.links.t; Object.assign(s.links, { t1: L("app", "peer"), t2: L("peer", "fdb") }); s.flows = [{ route: ["t1", "t2"], kind: "req", bounce: true, rate: 0.4, speed: 60 }]; return s; },
      },
      {
        short: "Not transitive", chapter: "tradeoff", title: "Peering does not pass traffic on, and overlapping ranges are refused",
        body: ["Add <b>Sydney</b>, peered to Frankfurt only. Tokyo to Sydney through Frankfurt fails: peering is <b>not transitive</b>, so traffic will not hop through the middle VPC.", "You need a peering for every pair, or a <b>Transit Gateway</b> or Virtual WAN as a hub."],
        callout: { kind: "warn", text: "If Frankfurt had also been built as 10.0.1.0/24, the peering would be refused outright: the addresses are ambiguous. That is why address planning happens before anything is built." },
        changes: ["+ Sydney VPC, peered to Frankfurt only"],
        metrics: { ok: "Tokyo → Frankfurt", no: { v: "Tokyo → Sydney", tone: "red" }, by: { v: "peering is not transitive", tone: "amber" } },
        focus: ["app", "peer", "fdb", "peer2", "sapp"],
        scene: (s) => { delete s.ents.built; s.ents.app = app; s.ents.fdb = fdb; Object.assign(s.ents, { syd, sapp, peer2 }); Object.assign(s.links, { t3: L("fdb", "peer2"), t4: L("peer2", "sapp") }); s.flows = [{ route: ["t1", "t2", "t3", "t4"], kind: "req", label: "to Sydney", fail: 0.6, rate: 0.35, speed: 60 }]; return s; },
      },
      {
        short: "Allowed?", chapter: "insight", title: "Arriving is not the same as being allowed in",
        body: ["<b>PrivateLink</b> puts an endpoint inside your own subnet. Traffic to a partner's service stays on the provider's backbone: no peering, no NAT, no public address. The two VPCs never become routable to each other.", "Now reach an S3 bucket the same way. The packet arrives, but the <b>bucket policy</b> only lets in endpoints it lists, and this one is not listed."],
        callout: { kind: "idea", text: "Connectivity and authorisation are different problems. The network got you to the door; the bucket's own policy still decides." },
        changes: ["+ A VPC endpoint inside your own subnet", "+ A bucket whose policy lists other endpoints"],
        metrics: { ok: { v: "app → partner service", tone: "green" }, no: { v: "app → bucket: denied", tone: "red" }, by: { v: "the bucket policy", tone: "amber" } },
        focus: ["papp", "ep", "svc", "s3"],
        scene: { ents: { vpcA, vpcB, papp, ep, svc, s3: Object.assign({}, s3, { tags: [{ text: "policy: not this endpoint", tone: "red" }] }) }, links: { p1: L("papp", "ep"), p2: L("ep", "svc", { label: "on the backbone" }), p3: L("ep", "s3") }, flows: [{ route: ["p1", "p2"], kind: "req", bounce: true, rate: 0.4, speed: 60 }, { route: ["p1", "p3"], kind: "req", fail: 0.97, rate: 0.35, speed: 60 }] },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A subnet is public only if its <b>route table</b> has a road to the internet gateway. No route means no way in, and no firewall was needed.", "A <b>NAT gateway</b> lets the private side out and its replies back, never a new connection in.", "A <b>security group</b> drops what is not on its list without a word, so the caller times out. It is stateful; a NACL is not.", "GCP has <b>one global VPC</b>. On AWS and Azure you build a peering, two routes and a rule for every pair, and peering is not transitive.", "Arriving is not being <b>allowed in</b>: the target's own policy still decides."],
        callout: { kind: "next", text: "Pick a picture in the row below and press the buttons under Send traffic: the same packets, with a log of what stopped each one. The calculator at the bottom shows why a few addresses in every block are always missing." },
        metrics: { ok: "what has a road and a yes", no: "everything else", by: "route, NAT, list, road or policy" },
        frame: "all",
        scene: { ents: Object.assign(vpc(), { nat, sg, admin }), links: (() => { const k = Object.assign(roads(false), natRoads(), { b1: L("igw", "sg"), b2: L("sg", "web"), ad: L("admin", "igw") }); delete k.b; return k; })(), flows: [{ route: ["a", "b1", "b2"], kind: "req", label: "443", bounce: true, rate: 0.3, speed: 55 }, { route: ["a", "c"], kind: "req", fail: 0.33, rate: 0.3, speed: 55 }, { route: ["o1", "o2", "o3"], kind: "req", bounce: true, rate: 0.3, speed: 55 }, { route: ["ad", "b1"], kind: "req", label: "22", fail: 0.95, rate: 0.25, speed: 55 }] },
      },
    ],
  };
})();
