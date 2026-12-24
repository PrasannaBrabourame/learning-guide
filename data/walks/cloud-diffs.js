/* Walkthrough on the cloud lab's Cloud differences tab: one design, an app in Tokyo and Frankfurt with
   three zones each, drawn on AWS, Google Cloud and Azure in turn. Count the networks, subnets and joins;
   then three differences that change a design or a bill: where a packet is stopped, how traffic reaches
   the nearest region, and how many requests one serverless instance takes.
   Drawn by assets/walk.js. */
(window.WALKS = window.WALKS || {})["cloud-diffs"] = (function () {
  /* lay things out in screen terms: d runs left to right, s runs back to front */
  const at = (d, s) => ({ x: (d + s) / 2, y: (s - d) / 2 });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const put = (type, d, s, extra) => Object.assign({ type }, at(d, s), extra);
  /* a square zone centred on a point given in grid units */
  const sq = (gx, gy, a, extra) => Object.assign({ type: "zone", x: gx - a / 2, y: gy - a / 2, w: a, d: a }, extra);

  /* the two regions sit at these grid centres; each has three zones along grid x */
  const T = [-8, -1], F = [8, 1];
  const racks = (c, p, tint) => { const o = {}; [-3.6, 0, 3.6].forEach((dx, i) => { o[p + i] = { type: "rack", n: 2, s: 0.8, x: c[0] + dx, y: c[1], tint, lit: ["busy", "ok"] }; }); return o; };
  const azs = (c, p, tint) => { const o = {}; [-3.6, 0, 3.6].forEach((dx, i) => { o[p + i] = sq(c[0] + dx, c[1], 3.2, { tint }); }); return o; };
  const servers = () => Object.assign(racks(T, "t", "blue"), racks(F, "f", "violet"));

  return {
    title: "One design, three clouds: count the networks",
    summary: "Draw the same app on AWS, Google Cloud and Azure: servers in Tokyo and Frankfurt, three zones in each. Count the networks, the subnets and the joins you must build, and see the two differences that change a design before anything else is decided. Then three more that change a design or a bill.",
    plain: "the three clouds sell mostly the same things under different names, and names are only vocabulary. A few differences are structural: they change how many networks and subnets a design needs, how a packet is checked, or what a quiet workload costs. This walk draws one design on all three clouds and counts what changes.",
    reallife: "Three cars from three makers. Most differences are where the buttons are. One of them is front or rear wheel drive, and that one changes how you drive.",
    startby: "Press Next and count the fenced areas in each picture: the big ones are networks, the small ones are subnets. Arrow keys work too.",
    terms: [
      ["AWS", "Amazon Web Services, Amazon's cloud"],
      ["GCP", "Google Cloud Platform, Google's cloud"],
      ["region", "a part of the world with several data centres, such as Tokyo"],
      ["zone", "one data centre within a region; one failure domain"],
      ["VPC", "virtual private cloud: your own private network inside a cloud"],
      ["VNet", "Azure's name for the same thing: a virtual network"],
      ["subnet", "a fenced slice of a network, with its own range of addresses"],
      ["global", "one thing that spans every region"],
      ["regional", "lives in one region only"],
      ["Transit Gateway", "an AWS hub that joins many networks together"],
      ["peering", "a private link joining two networks"],
      ["Virtual WAN", "Azure's managed hub for joining networks across regions"],
      ["firewall policy", "the list of rules deciding which traffic may pass"],
      ["security group", "AWS's firewall on each machine's network card; it remembers what it let in"],
      ["network ACL", "AWS's second firewall, on the whole subnet; it remembers nothing"],
      ["NACL", "network ACL: AWS's firewall on a whole subnet"],
      ["ACL", "access control list: a list of allow and deny rules"],
      ["stateful", "remembers that it let a request in, so the reply is allowed back out"],
      ["stateless", "remembers nothing, so the reply needs its own rule"],
      ["443", "the port number for secure web traffic"],
      ["port", "a numbered door on a machine, one per kind of traffic"],
      ["return range", "the high-numbered ports that replies come back on"],
      ["network tag", "a label on a machine that firewall rules can match"],
      ["service account", "an identity a machine runs as, which rules can match instead of an address"],
      ["NSG", "network security group: Azure's firewall rules"],
      ["NIC", "network interface card: a machine's connection to the network"],
      ["load balancer", "spreads users across healthy servers"],
      ["anycast", "one address answered by the nearest of many places"],
      ["IP", "an address on the network"],
      ["Route 53", "Amazon's DNS service, which can send users to the nearest region"],
      ["DNS", "the internet's address book"],
      ["ALB", "application load balancer: AWS's load balancer for one region"],
      ["CloudFront", "Amazon's network of nearby copies of your content"],
      ["Global Accelerator", "Amazon's fast private road to your regions, with fixed addresses"],
      ["Front Door", "Azure's global front door: one entrance that sends users to the nearest region"],
      ["serverless", "code that runs per request, with no server for you to manage"],
      ["Lambda", "Amazon's serverless functions"],
      ["Cloud Run", "Google's serverless containers"],
      ["instance", "one running copy of the code"],
      ["concurrent", "at the same time"],
      ["global variable", "a value shared by everything running inside one instance"],
      ["Azure Container Apps", "Azure’s service that runs containers without you managing servers"],
      ["Container Apps", "Azure’s managed container service"],
    ],
    metrics: [{ k: "cloud", label: "Cloud" }, { k: "count", label: "The count" }, { k: "means", label: "What it means for a design" }],
    legend: [{ kind: "req", label: "a request" }, { kind: "res", label: "a reply" }, { kind: "slow", label: "waiting on the database" }, { kind: "fail", label: "where it is dropped" }],
    goals: [
      { text: "Why a global network needs no joins", step: 3 },
      { text: "Why AWS needs a subnet per zone and the others do not", step: 4 },
      { text: "How a reply can vanish on AWS and not elsewhere", step: 5 },
      { text: "Why one serverless model is cheaper for waiting work", step: 7 },
    ],
    steps: [
      {
        short: "The design", chapter: "problem", title: "One design: servers in Tokyo and Frankfurt, three zones each",
        body: ["The app runs in <b>two regions</b>, Tokyo and Frankfurt. Each region has <b>three zones</b>: separate data centres that fail separately.", "Now draw it on three clouds. Count three things: the networks, the subnets, and the joins you must build yourself."],
        callout: { kind: "idea", text: "Most differences between the clouds are names. Two change these counts, and they decide the design before anything else." },
        metrics: { cloud: "any", count: "2 regions × 3 zones", means: "the same servers on every cloud" },
        scene: { ents: Object.assign({ tr: sq(T[0], T[1], 10, { label: "Tokyo: 3 zones", tint: "slate", labelAt: "back" }), fr: sq(F[0], F[1], 10, { label: "Frankfurt: 3 zones", tint: "slate", labelAt: "front" }) }, azs(T, "tz", "slate"), azs(F, "fz", "slate"), servers()), links: {}, flows: [] },
      },
      {
        short: "AWS", chapter: "concept", title: "AWS: a network per region, a subnet per zone",
        body: ["On AWS a <b>VPC</b> lives in one region, and each subnet lives in <b>one zone</b>. So each region needs its own network, with three subnets in it.", "To join Tokyo to Frankfurt, you build it yourself: <b>Transit Gateway</b> peering, cross-region routes, DNS work."],
        changes: ["+ Two VPCs, one per region", "+ Three subnets in each", "+ A join you build yourself"],
        metrics: { cloud: "AWS", count: "2 networks, 6 subnets, 1 join", means: "you build the global network yourself" },
        scene: (s) => {
          s.ents = Object.assign({ tr: sq(T[0], T[1], 10, { label: "Tokyo VPC: 3 subnets", tint: "blue", labelAt: "back" }), fr: sq(F[0], F[1], 10, { label: "Frankfurt VPC: 3 subnets", tint: "violet", labelAt: "front" }) }, azs(T, "tz", "blue"), azs(F, "fz", "violet"), servers(), { tgw: put("block", 0, 0, { label: "Transit Gateway", glyph: "join", tint: "amber", s: 0.8 }) });
          s.links = { j1: L("t1", "tgw"), j2: L("tgw", "f1") };
          s.flows = [{ route: ["j1", "j2"], kind: "req", bounce: true, rate: 0.35, speed: 60 }];
          return s;
        },
      },
      {
        short: "Google Cloud", chapter: "concept", title: "Google Cloud: one network for the whole world",
        body: ["On Google Cloud the VPC is <b>global</b>, and a subnet covers a whole region. One subnet per region; the zone is chosen per machine.", "A server in Tokyo and one in Frankfurt already share <b>one network</b> and one firewall policy, with no extra plumbing."],
        callout: { kind: "tip", text: "On AWS and Azure, going multi-region multiplies the networks. Here it multiplies subnets instead." },
        changes: ["- Two VPCs and the join", "+ One global VPC", "~ 6 subnets → 2, one per region"],
        metrics: { cloud: "Google Cloud", count: "1 network, 2 subnets, 0 joins", means: "no joins to build" },
        scene: (s) => {
          s.ents = Object.assign({ g: { type: "zone", x: -15, y: -9, w: 30, d: 18, label: "One global VPC", tint: "teal", labelAt: "back" }, tr: sq(T[0], T[1], 10, { label: "Tokyo subnet", tint: "blue", labelAt: "back" }), fr: sq(F[0], F[1], 10, { label: "Frankfurt subnet", tint: "violet", labelAt: "front" }) }, servers());
          s.links = { d: L("t1", "f1", { label: "same network", labelAt: 0.5 }) };
          s.flows = [{ route: ["d"], kind: "req", bounce: true, rate: 0.35, speed: 60 }];
          return s;
        },
      },
      {
        short: "Azure", chapter: "insight", title: "Azure: regional networks, region-wide subnets",
        body: ["Azure sits in between. A <b>VNet</b> is regional, like AWS, so you still join the two with peering or Virtual WAN.", "But a subnet spans the <b>whole region</b>, like Google Cloud. One subnet per region; the zone belongs to each machine."],
        table: { head: ["Cloud", "Networks", "Subnets", "Joins"], rows: [["AWS", "2", "6", "1"], ["Google Cloud", "1", "2", "0"], ["Azure", "2", "2", "1"]] },
        callout: { kind: "warn", text: "An AWS diagram with three subnets per tier does not translate. On the other two it is one subnet and a placement policy." },
        changes: ["~ One global VPC → two regional VNets", "+ A join again: peering"],
        metrics: { cloud: "Azure", count: "2 networks, 2 subnets, 1 join", means: "a join, but fewer subnets" },
        scene: (s) => {
          s.ents = Object.assign({ tv: sq(T[0], T[1], 11.5, { label: "Tokyo VNet: 1 subnet", tint: "blue", labelAt: "back" }), fv: sq(F[0], F[1], 11.5, { label: "Frankfurt VNet: 1 subnet", tint: "violet", labelAt: "front" }), tr: sq(T[0], T[1], 9.6, { tint: "blue" }), fr: sq(F[0], F[1], 9.6, { tint: "violet" }) }, servers(), { peer: put("block", 0, 0, { label: "VNet peering", glyph: "join", tint: "amber", s: 0.8 }) });
          s.links = { j1: L("t1", "peer"), j2: L("peer", "f1") };
          s.flows = [{ route: ["j1", "j2"], kind: "req", bounce: true, rate: 0.35, speed: 60 }];
          return s;
        },
      },
      {
        short: "Two locks", chapter: "problem", title: "Where a packet is stopped: AWS has two locks",
        body: ["AWS checks a packet twice: a <b>network ACL</b> on the subnet's gate, then a <b>security group</b> on the machine's door. The door remembers what it let in; the gate remembers nothing.", "So allow <b>443</b> in at the gate, forget the return range, and the replies silently vanish."],
        table: { head: ["Cloud", "Locks", "Matched by"], rows: [["AWS", "2: gate and door", "addresses or groups"], ["Google Cloud", "1", "network tag or service account"], ["Azure", "1, on subnet or NIC", "if both, both must allow"]] },
        callout: { kind: "tip", text: "Matching by identity beats matching by address in every cloud that offers it: such rules survive a rebuild." },
        changes: ["- The regions", "+ One packet, one gate, one door"],
        metrics: { cloud: "AWS", count: { v: "2 layers: 1 forgets", tone: "red" }, means: { v: "replies vanish, no error", tone: "red" } },
        scene: {
          ents: {
            sub: sq(4, -1, 12, { label: "Subnet", tint: "blue", labelAt: "back" }),
            user: put("device", -20, -2, { label: "User", screen: "violet", s: 0.85 }),
            acl: put("block", -8, -2, { label: "Network ACL: the gate", glyph: "gate", tint: "amber", s: 0.85, tags: [{ text: "443 in: allowed", tone: "green" }, { text: "return range: not allowed", tone: "red" }] }),
            sg: put("block", 2, 0, { label: "Security group: the door", glyph: "door", tint: "teal", s: 0.85, tags: [{ text: "remembers", tone: "green" }] }),
            srv: put("rack", 11, 2, { n: 2, label: "Web server", tint: "blue" }),
          },
          links: { a: L("user", "acl"), b: L("acl", "sg"), c: L("sg", "srv"), r: L("srv", "acl", { via: [[at(2, 9).x, at(2, 9).y]], style: "dashed" }) },
          flows: [{ route: ["a", "b", "c"], kind: "req", label: "443", rate: 0.35, speed: 55 }, { route: ["r"], kind: "res", label: "reply", fail: 0.93, rate: 0.35, speed: 50 }],
        },
      },
      {
        short: "Nearest region", chapter: "concept", title: "Sending each user to the nearest region: 1 service or 4",
        body: ["To serve the world from the nearest healthy region, Google Cloud gives you <b>one global load balancer</b> with a single address that works everywhere.", "On AWS the same design takes <b>3 or 4 services</b>: a load balancer per region, plus CloudFront or Global Accelerator, plus Route 53. On Azure, Front Door is the global entrance."],
        callout: { kind: "idea", text: "In return, AWS gives more control inside each region, and more kinds of load balancer." },
        changes: ["- The packet locks", "+ Users in two places, both regions", "+ A count of services to build it"],
        metrics: { cloud: "Google Cloud and AWS", count: "1 service against 3 or 4", means: "one address worldwide" },
        scene: {
          ents: {
            asia: put("crowd", -18, -10, { n: 3, label: "Users in Asia" }),
            eu: put("crowd", -18, 8, { n: 3, label: "Users in Europe" }),
            glb: put("block", -6, -1, { label: "One global load balancer", glyph: "1 IP", tint: "teal", s: 0.9, tags: [{ text: "anycast", tone: "teal" }] }),
            tok: put("rack", 7, -10, { n: 2, label: "Tokyo", tint: "blue" }),
            fra: put("rack", 7, 8, { n: 2, label: "Frankfurt", tint: "violet" }),
            nAws: put("stack", 17, -2, { n: 4, max: 4, label: "AWS: 3 or 4 services", tint: "amber" }),
            nGcp: put("stack", 21, 6, { n: 1, max: 4, label: "Google Cloud: 1", tint: "teal" }),
          },
          links: { a1: L("asia", "glb"), e1: L("eu", "glb"), a2: L("glb", "tok"), e2: L("glb", "fra") },
          flows: [{ route: ["a1", "a2"], kind: "req", bounce: true, rate: 0.35, speed: 65 }, { route: ["e1", "e2"], kind: "req", bounce: true, rate: 0.35, speed: 65 }],
        },
      },
      {
        short: "Serverless", chapter: "tradeoff", title: "Serverless: one request per instance, or many",
        body: ["<b>Lambda</b> gives each request its own instance and stops it when the request ends. Four requests, four instances, each billed while it waits.", "<b>Cloud Run</b> lets one instance serve <b>many requests at once</b>. If the work is mostly waiting on a database, that is far cheaper."],
        pair: [{ title: "One per instance", text: "Lambda, and Azure Functions. Cost tracks requests exactly.", tone: "neutral" }, { title: "Many per instance", text: "Cloud Run, and Azure Container Apps. Cheaper for waiting work.", tone: "good" }],
        callout: { kind: "warn", text: "It changes the code too. With one request per instance you can keep per-request data in a global variable; with many you cannot." },
        changes: ["- The load balancer", "+ Four requests on each model", "+ The database they wait on"],
        metrics: { cloud: "AWS and Google Cloud", count: "4 instances against 1", means: "an order of magnitude on waiting work" },
        scene: {
          ents: {
            q1: put("crowd", -18, -8, { n: 4, label: "4 requests" }),
            lam: put("cells", -5, -8, { n: 4, cols: 4, fill: 4, tint: "amber", label: "Lambda: 4 instances" }),
            q2: put("crowd", -18, 9, { n: 4, label: "4 requests" }),
            run: put("block", -5, 9, { label: "Cloud Run: 1 instance", glyph: "×4", tint: "teal", tags: [{ text: "serves all 4 at once", tone: "teal" }] }),
            db: put("db", 11, 1, { label: "Database", tint: "violet" }),
          },
          links: { l1: L("q1", "lam"), l2: L("lam", "db"), r1: L("q2", "run"), r2: L("run", "db") },
          flows: [{ route: ["l1"], kind: "req", rate: 0.6, speed: 60 }, { route: ["l2"], kind: "slow", bounce: true, rate: 0.5, speed: 22 }, { route: ["r1"], kind: "req", rate: 0.6, speed: 60 }, { route: ["r2"], kind: "slow", bounce: true, rate: 0.5, speed: 22 }],
        },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap: two differences decide the design",
        recap: ["The two that matter most: a <b>global</b> network or regional ones, and <b>zone-bound</b> subnets or region-wide ones.", "AWS: 2 networks, 6 subnets, 1 join. Google Cloud: 1, 2, 0. Azure: 2, 2, 1.", "AWS checks a packet <b>twice</b>; its subnet gate forgets, so replies need their own rule.", "Nearest-region traffic: one global load balancer, or 3 or 4 AWS services.", "Serverless: <b>one</b> request per instance, or many. Waiting work is far cheaper with many."],
        callout: { kind: "next", text: "Try the ten behaviours below and name the cloud each one describes. Then read the cards for the rest, which are mostly vocabulary." },
        metrics: { cloud: "all three", count: "networks, subnets, joins", means: "decided before anything else" },
        frame: "all",
        scene: (s) => {
          s.ents = Object.assign({ g: { type: "zone", x: -15, y: -9, w: 30, d: 18, label: "Google Cloud: one global VPC", tint: "teal", labelAt: "back" }, tr: sq(T[0], T[1], 10, { label: "Tokyo subnet", tint: "blue", labelAt: "back" }), fr: sq(F[0], F[1], 10, { label: "Frankfurt subnet", tint: "violet", labelAt: "front" }) }, servers());
          s.links = { d: L("t1", "f1") };
          s.flows = [{ route: ["d"], kind: "req", bounce: true, rate: 0.35, speed: 60 }];
          return s;
        },
      },
    ],
  };
})();
