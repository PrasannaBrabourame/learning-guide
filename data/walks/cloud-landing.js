/* Walkthrough on the cloud lab's Landing zone tab: lay out one company's estate before any app
   arrives. Which layers are real walls, four networks joined at a hub, the two questions that place
   a workload, the one way out, the address plan you cannot take back, and the road and the key.
   Drawn by assets/walk.js. */
(window.WALKS = window.WALKS || {})["cloud-landing"] = (function () {
  /* lay things out in screen terms: d runs left to right, s runs back to front */
  const at = (d, s) => ({ x: (d + s) / 2, y: (s - d) / 2 });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);

  /* the five layers, foundation at the bottom */
  const NAMES = ["Resource", "Subnet", "VPC", "Account, subscription or project", "Organisation"];
  const TINTS = ["blue", "amber", "teal", "violet", "violet"];
  const tower = (paint) => ({ type: "layers", x: 0, y: 0, s: 1.3, size: 62, label: "One company's estate", items: NAMES.map((t, i) => Object.assign({ text: t, tint: TINTS[i] }, paint ? paint[i] : {})) });

  /* the estate: four kinds of network, joined at the perimeter */
  const internet = Object.assign({ type: "crowd", n: 3, label: "Internet" }, at(-21, -21));
  const office = Object.assign({ type: "crowd", n: 2, label: "Head office" }, at(21, -21));
  const inet = Object.assign({ type: "block", label: "Internet-facing VPC", glyph: "shop", tint: "rose" }, at(-13, -7));
  const hub = Object.assign({ type: "block", label: "Perimeter VPC", glyph: "gate", tint: "violet", s: 1.2 }, at(0, 0));
  const intra = Object.assign({ type: "block", label: "Intranet VPC", glyph: "office", tint: "teal" }, at(13, -7));
  const spokeA = Object.assign({ type: "block", label: "Spoke: shop app", glyph: "app", tint: "amber" }, at(-11, 11));
  const spokeB = Object.assign({ type: "block", label: "Spoke: batch worker", glyph: "batch", tint: "amber" }, at(11, 11));
  const estate = () => ({ internet, office, inet, hub, intra, spokeA, spokeB });
  const roads = () => ({
    in: L("internet", "inet"), p1: L("inet", "hub"), ho: L("office", "intra"), p4: L("intra", "hub"),
    a: L("hub", "spokeA"), b: L("hub", "spokeB"),
  });
  const bar = (d, v, tint, label) => Object.assign({ type: "bar", v, max: 45, h: 60, ghost: true, tint, label }, at(d, -13));

  /* the address plan: two regions that both took the easy range */
  const r1 = Object.assign({ type: "block", label: "Region 1 VPC", glyph: "VPC", tint: "teal", tags: [{ text: "10.0.0.0/16", tone: "red" }] }, at(-12, -10));
  const r2 = Object.assign({ type: "block", label: "Region 2 VPC", glyph: "VPC", tint: "teal", tags: [{ text: "10.0.0.0/16", tone: "red" }] }, at(12, -10));
  const days = { type: "timeline", x: 4, y: 4, unit: 1.2, s: 1, label: "The days that follow", segs: [
    { w: 3, tint: "green", text: "day one" }, { w: 3, tint: "red", text: "peering" }, { w: 3, tint: "red", text: "hub" },
    { w: 3, tint: "red", text: "head office" }, { w: 3, tint: "amber", text: "renumber" }] };

  /* one request, two kinds of gate */
  const app = Object.assign({ type: "rack", n: 3, label: "App", tint: "blue", s: 1.1 }, at(-14, -5));
  const road = Object.assign({ type: "block", label: "Can it get there?", glyph: "road", tint: "teal", s: 1.1, tags: [{ text: "route, security group, ACL", tone: "teal" }] }, at(-5, -2));
  const key = Object.assign({ type: "block", label: "Is it allowed to?", glyph: "key", tint: "violet", s: 1.1, tags: [{ text: "role, policy", tone: "violet" }] }, at(5, 2));
  const bucket = Object.assign({ type: "db", label: "Bucket", glyph: "data", tint: "amber", s: 1.1 }, at(14, 5));

  return {
    title: "A landing zone: the estate you build before anything lands",
    summary: "Lay out one company's cloud estate before the first app arrives. Find which layers are real walls and split the estate into four networks joined at a hub. Then place a workload with two questions, send it out the one way out, and see why the address plan and the two kinds of gate matter.",
    plain: "before the first application arrives, somebody has to decide the accounts, the networks, the address plan, the doors in and out, and the rules about which may talk to which. That groundwork is the landing zone, and every app that lands afterwards inherits it. This walk lays one out a piece at a time, and at each piece shows what it actually stops and what it costs to get wrong later.",
    reallife: "A business park before its first tenant. Somebody has already decided where the fence runs, where the security gate is, which roads are public, where head office connects, and what the postcodes are. Nobody notices any of it when it is right; everybody notices when two buildings have the same address.",
    startby: "Press Next and watch the estate build up: the walls first, then the networks, then the traffic. The tiles above say what stops traffic at each step and what it costs to get wrong. Arrow keys work too.",
    terms: [
      ["landing zone", "the groundwork of a cloud estate: accounts, networks, the address plan, the doors in and out, and the rules between them"],
      ["estate", "everything one company runs in the cloud, taken together"],
      ["organisation", "the whole company as the cloud sees it: one bill, and the place for rules nobody below can break"],
      ["account, subscription or project", "what AWS, Azure and GCP call a container with its own identity, bill and limits"],
      ["AWS", "Amazon Web Services"],
      ["Azure", "Microsoft's cloud, the third of the big three providers"],
      ["GET", "the kind of web request that asks a server to send something back, such as a page"],
      ["GCP", "Google Cloud Platform"],
      ["VPC", "virtual private cloud: one private network, with nothing going in or out until you build a way"],
      ["subnet", "a slice of a VPC's addresses with its own route table"],
      ["resource", "the actual thing: a server, a database, a load balancer"],
      ["security group", "the rule on the door of one resource, saying who may knock"],
      ["guardrail", "a rule set at the top that nobody further down can override"],
      ["hard wall", "a boundary a single mistake cannot cross"],
      ["internet-facing VPC", "the shopfront: the only network with a door onto the public internet"],
      ["perimeter VPC", "the security gate: firewalls, the outbound proxy and the hub that joins the estate"],
      ["intranet VPC", "the link back to head office, and the shared tools everything depends on"],
      ["spoke", "a network where one application lives, joined to the hub and to nothing else"],
      ["hub", "the one place every spoke connects through"],
      ["hub and spoke", "a shape where networks talk only through a central hub, never directly"],
      ["east-west traffic", "traffic between your own networks, rather than in from the internet"],
      ["peering", "a direct link between two networks, so their addresses can reach each other"],
      ["meshed", "every network peered directly to every other"],
      ["batch worker", "a program that runs jobs in the background, such as downloading files overnight"],
      ["partner API", "a partner company's service that programs call over the internet"],
      ["public subnet", "a subnet with a route to the internet gateway, so the internet can reach it"],
      ["private subnet", "a subnet with no route in from the internet"],
      ["internet gateway", "the door between a VPC and the internet"],
      ["forward proxy", "the post room for traffic going out: checks each destination against an allow-list and logs it"],
      ["allow-list", "the list of places you are allowed to reach; anything not on it is refused"],
      ["NAT", "network address translation: swaps a private address for a public one so a machine can reach out; it does not care where to"],
      ["firewall", "a filter that lets some traffic through and stops the rest"],
      ["10.0.0.0/16", "a block of addresses written as a start and a size: here, every address that begins 10.0."],
      ["region", "a cloud provider's data centres in one part of the world"],
      ["renumber", "give every machine on one side new addresses, which means downtime for each system"],
      ["route", "whether there is a path there at all"],
      ["ACL", "network access control list: a coarse filter on a whole subnet"],
      ["role", "the identity a program runs as, and what it may do"],
      ["policy", "a written rule saying who may do what to this thing"],
      ["AccessDenied", "a fast, explicit refusal from a permission check"],
      ["times out", "gives up after waiting for an answer that never comes"],
      ["explicit deny", "a rule that says no outright; it beats every allow"],
      ["bucket", "a container for files in a cloud storage service"],
    ],
    metrics: [{ k: "look", label: "Looking at" }, { k: "stops", label: "What stops traffic here" }, { k: "cost", label: "Cost of getting it wrong" }],
    legend: [{ kind: "req", label: "traffic" }, { kind: "res", label: "a reply" }, { kind: "bad", label: "a refusal" }, { kind: "fail", label: "where it was stopped" }],
    goals: [
      { text: "Which layers are real walls, and why a subnet is not one", step: 2 },
      { text: "Why an estate becomes four networks joined at a hub", step: 4 },
      { text: "The two questions that place any workload", step: 5 },
      { text: "Why NAT is not a firewall, and the address plan cannot be undone", step: 7 },
      { text: "How a network block and a permission block feel different", step: 8 },
    ],
    steps: [
      {
        short: "Groundwork", chapter: "concept", title: "Before the first app: the groundwork everyone inherits",
        body: ["A <b>landing zone</b> is the groundwork for a cloud estate: the accounts, the networks, the address plan, the doors in and out, and the rules about which may talk to which.", "You lay it out <b>once</b>, and every app that arrives afterwards inherits it. Each layer sits inside the one below it, from the whole organisation down to one server."],
        callout: { kind: "idea", text: "Getting it roughly right is cheap. Changing it two years and four hundred workloads later is the most expensive kind of work there is." },
        metrics: { look: "the whole estate", stops: "not decided yet", cost: { v: "cheap, today", tone: "green" } },
        focus: ["tower"],
        scene: { ents: { tower: tower() }, links: {}, flows: [] },
      },
      {
        short: "Real walls", chapter: "insight", title: "Five layers that look like walls. Only two of them are",
        body: ["An <b>account</b> and a <b>VPC</b> are hard walls: nothing crosses unless somebody builds a bridge. The organisation sets rules, not traffic.", "A <b>subnet</b>, by itself, stops nothing: two subnets in one VPC talk freely. The real lock is the security group on each resource."],
        table: { head: ["Layer", "Is it a wall?"], rows: [["Organisation", "rules nobody below can raise"], ["Account", "hard: the strongest wall"], ["VPC", "hard: nothing in or out until built"], ["Subnet", "soft: stops nothing by itself"], ["Resource", "its security group is the lock"]] },
        changes: ["~ Account and VPC: hard walls", "~ Subnet: a routing choice, not a wall"],
        metrics: { look: "five layers", stops: { v: "account and VPC walls", tone: "green" }, cost: { v: "a subnet treated as a wall", tone: "red" } },
        focus: ["tower"],
        scene: (s) => { s.ents.tower = tower([
          { tint: "amber", tone: "amber", text: "Resource: the real lock" },
          { tint: "red", tone: "red", text: "Subnet: stops nothing by itself" },
          { tint: "green", tone: "green", text: "VPC: a hard wall" },
          { tint: "green", tone: "green", text: "Account: the strongest wall" },
          { tint: "violet", tone: "violet", text: "Organisation: rules, not traffic" }]); return s; },
      },
      {
        short: "Four networks", chapter: "how", title: "Split by who the traffic talks to, not by team",
        body: ["One big network works until something in it is broken into. Then the attacker stands next to everything. So estates split into <b>four kinds of network</b>.", "The shopfront faces the internet. The <b>perimeter</b> is the security gate everything drives through. The intranet links to head office. <b>Spokes</b> hold the apps."],
        table: { head: ["Network", "In plain terms"], rows: [["Internet-facing", "the shopfront: the only door to the internet"], ["Perimeter", "the gate: firewalls, the outbound proxy, the hub"], ["Intranet", "the link to head office"], ["Spokes", "where the apps live"]] },
        changes: ["+ Four kinds of network, joined at the perimeter"],
        metrics: { look: "four networks", stops: "the gate between them", cost: "one room for everything" },
        scene: { ents: estate(), links: roads(), flows: [{ route: ["in", "p1", "a"], kind: "req", bounce: true, rate: 0.35, speed: 60 }, { route: ["ho", "p4", "b"], kind: "req", bounce: true, rate: 0.25, speed: 60 }] },
      },
      {
        short: "Hub", chapter: "technique", title: "Spokes talk through the hub, never straight to each other",
        body: ["This shape is <b>hub and spoke</b>. Traffic between spokes goes through the hub, so there is exactly one place where <b>east-west traffic</b> can be seen and stopped.", "Peering every network to every other is faster, and grows fast: ten networks meshed need forty-five links; through a hub, ten."],
        table: { head: ["Networks", "Meshed", "Through a hub"], rows: [["10", "45 links", "10"], ["40", "780 links", "40"]] },
        callout: { kind: "tip", text: "The saving is not the money. Ten paths can be reasoned about; forty-five cannot." },
        changes: ["+ East-west traffic, seen at the hub", "+ The meshed alternative, for comparison"],
        metrics: { look: "the hub", stops: { v: "one place for east-west", tone: "green" }, cost: { v: "45 paths nobody watches", tone: "red" } },
        focus: ["hub", "spokeA", "spokeB", "mesh", "via"],
        scene: (s) => { s.ents.hub = Object.assign({}, hub, { tags: [{ text: "seen and logged", tone: "green" }] }); s.ents.mesh = bar(-6, 45, "red", "Ten meshed: 45"); s.ents.via = bar(6, 10, "green", "Ten via a hub: 10"); delete s.links.a; s.links.a2 = L("spokeA", "hub"); s.links.m = L("spokeA", "spokeB", { style: "red", heads: "both", label: "direct: nobody watching", labelTone: "red" }); s.flows = [{ route: ["a2", "b"], kind: "req", bounce: true, rate: 0.4, speed: 55 }]; return s; },
      },
      {
        short: "Two questions", chapter: "how", title: "Two questions place anything: in, and out",
        body: ["Where does a workload go? Ask two things. Does the internet need to <b>reach in</b> to it? Does it need to <b>reach out</b>?", "The batch worker downloads files from a partner API. It must reach out, but nothing needs to reach it. So it goes in a <b>private subnet</b>, with a way out."],
        pair: [{ title: "Public subnet: the trap", text: "\"It needs internet access\" read as \"it needs a public subnet\". Now the internet can reach it too." }, { title: "Private, with a way out", text: "Out through the forward proxy, then NAT. Nothing can reach in.", tone: "green" }],
        changes: ["~ The batch worker, asked the two questions"],
        metrics: { look: "one workload", stops: "no route in", cost: { v: "a public batch worker", tone: "red" } },
        focus: ["spokeB", "hub"],
        scene: (s) => { s.ents.hub = hub; delete s.ents.mesh; delete s.ents.via; delete s.links.m; delete s.links.a2; s.links.a = L("hub", "spokeA"); s.ents.spokeB = Object.assign({}, spokeB, { tags: [{ text: "reaches out: yes", tone: "green" }, { text: "internet reaches in: no", tone: "red" }] }); s.flows = []; return s; },
      },
      {
        short: "Way out", chapter: "technique", title: "The way out: the post room first, then NAT",
        body: ["The worker's traffic goes to the hub, through the firewall, to the <b>forward proxy</b>. The proxy checks the destination against an <b>allow-list</b> and logs it. The partner is on the list.", "Then <b>NAT</b> swaps the private address for a public one. A request for anywhere else is stopped at the proxy."],
        pair: [{ title: "NAT", text: "Hides who is asking. Lets anything out to anywhere. Not a firewall." }, { title: "Forward proxy", text: "Asks where you are going, and whether you may. Writes it down.", tone: "green" }],
        changes: ["+ The way out: hub, firewall, proxy, then NAT"],
        metrics: { look: "the way out", stops: { v: "the forward proxy", tone: "green" }, cost: { v: "NAT alone: anywhere, unlogged", tone: "red" } },
        focus: ["spokeB", "hub", "inet", "internet"],
        scene: (s) => { s.ents.spokeB = spokeB; s.ents.hub = Object.assign({}, hub, { tags: [{ text: "proxy: allow-list", tone: "green" }] }); s.ents.inet = Object.assign({}, inet, { tags: [{ text: "NAT: hides who asks", tone: "amber" }] }); Object.assign(s.links, { e1: L("spokeB", "hub"), e2: L("hub", "inet"), e3: L("inet", "internet") }); s.flows = [{ route: ["e1", "e2", "e3"], kind: "req", label: "partner API", bounce: true, rate: 0.3, speed: 55 }, { route: ["e1", "e2", "e3"], kind: "req", label: "anywhere", fail: 0.34, rate: 0.25, speed: 55 }]; return s; },
      },
      {
        short: "Addresses", chapter: "problem", title: "The address plan: the one decision you cannot take back",
        body: ["Every region just uses <b>10.0.0.0/16</b>. On day one nothing at all goes wrong, which is why the shortcut survives.", "Then you peer them, and the peering is refused. You attach both to a hub, and half the requests land in the wrong region. Head office connects, and traffic vanishes. The fix is to <b>renumber</b>."],
        table: { head: ["The day", "What happens"], rows: [["Day one", "nothing: each region works alone"], ["Peering", "refused: the ranges overlap"], ["Hub", "routes clash; half go astray"], ["Head office", "traffic lost, nothing logged"], ["The fix", "renumber one side: downtime"]] },
        callout: { kind: "tip", text: "Plan top down before anyone builds, never overlap with anything you might connect, and leave blocks unused on purpose. A subnet cannot be resized while anything is in it." },
        changes: ["- The estate, for now", "+ Two regions that both took 10.0.0.0/16"],
        metrics: { look: "the address plan", stops: "nothing: it is a plan", cost: { v: "renumbering: downtime", tone: "red" } },
        focus: ["r1", "r2", "days"],
        scene: { ents: { r1, r2, days }, links: { x: L("r1", "r2", { style: "red", heads: "none", label: "peering refused", labelTone: "red" }) }, flows: [] },
      },
      {
        short: "Road and key", chapter: "insight", title: "A road and a key: two kinds of no, and they feel different",
        body: ["Every request needs a <b>road</b> (a route, a security group, an ACL) and a <b>key</b> (the role it runs as, the policy on the thing it wants). Both must say yes.", "A shut road makes the request hang, then time out. A missing key answers at once: <b>AccessDenied</b>."],
        table: { head: ["What said no", "What you see"], rows: [["Route, security group, ACL", "it hangs, then times out"], ["Role or resource policy", "AccessDenied, at once"], ["An explicit deny anywhere", "it wins over every allow"]] },
        callout: { kind: "idea", text: "Permissions never hang. They answer at once. So a timeout points at the network, and a fast refusal points at a policy." },
        changes: ["+ One request, two kinds of gate"],
        metrics: { look: "one request", stops: "a road AND a key", cost: "reading the wrong symptom" },
        focus: ["app", "road", "key", "bucket"],
        scene: { ents: { app, road, key, bucket }, links: { g1: L("app", "road"), g2: L("road", "key"), g3: L("key", "bucket") }, flows: [{ route: ["g1", "g2", "g3"], kind: "req", label: "times out", fail: 0.3, rate: 0.22, speed: 18 }, { route: ["g1", "g2"], kind: "req", bounce: true, back: "bad", backLabel: "AccessDenied", rate: 0.3, speed: 70 }] },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A landing zone is the <b>groundwork</b>: laid once, inherited by every app.", "Accounts and VPCs are <b>hard walls</b>; a subnet stops nothing by itself.", "Four networks join at a <b>hub</b>, so east-west traffic has one place to be seen.", "Place anything with <b>two questions</b>: does the internet reach in, does it reach out? Out goes through the proxy, then NAT.", "Plan <b>addresses</b> before building. A shut road hangs; a missing key answers at once."],
        callout: { kind: "next", text: "The cards below let you click down the same ladder, open each box of the estate, place eight workloads, close one gate at a time, and price the same traffic four ways." },
        metrics: { look: "the whole estate", stops: "walls, the hub, the proxy, the key", cost: "cheap now, dear later" },
        frame: "all",
        scene: { ents: estate(), links: Object.assign(roads(), { e1: L("spokeB", "hub"), e2: L("hub", "inet"), e3: L("inet", "internet") }), flows: [{ route: ["in", "p1", "a"], kind: "req", bounce: true, rate: 0.3, speed: 60 }, { route: ["e1", "e2", "e3"], kind: "req", label: "partner API", bounce: true, rate: 0.25, speed: 55 }, { route: ["ho", "p4", "b"], kind: "req", bounce: true, rate: 0.2, speed: 60 }] },
      },
    ],
  };
})();
