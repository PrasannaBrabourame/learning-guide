/* Walkthrough on the When it is worth it tab: a harbour for one van, then the honest ladder of three rungs (one server
   with Docker, a managed container service, a cluster), what each is good and wrong for, what the three clouds sell,
   and the bill three ways. Bill numbers are the bill simulation's, which it calls illustrative: one app on light
   traffic, then twelve busy apps. */
(window.WALKS = window.WALKS || {})["k8s-kwhen"] = (function () {
  const tag = (e, text, tone, more) => Object.assign({}, e, { tags: [{ text, tone }].concat(more || []) });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const copy = (e, more) => Object.assign({}, e, more);
  /* the ladder: one server, a managed container service, a cluster */
  const you = { type: "person", x: -14, y: 2, label: "You", tint: "sand", s: 1.2 };
  const server = (lit) => ({ type: "rack", x: -6, y: 12, n: 2, label: "One server with Docker", tint: "slate", s: 1.2, lit });
  const managed = { type: "block", x: -4, y: -2, label: "Managed container service", glyph: "image", tint: "teal", s: 1.25 };
  const copies = { type: "stack", x: 2, y: 4, n: 3, max: 3, tint: "teal", label: "Copies", s: 1.0 };
  const zone = { type: "zone", x: 4, y: -17, w: 13, d: 13, label: "Kubernetes cluster", labelAt: "front", tint: "blue" };
  const node = (x, y, lit, more) => Object.assign({ type: "rack", x, y, n: 3, label: "", tint: "blue", s: 0.9, lit }, more);
  const NODES = [[7, -14], [14, -14], [14, -7], [7, -7]];
  const nodes = (lits) => Object.fromEntries(NODES.map(([x, y], i) => ["n" + (i + 1), node(x, y, lits[i])]));
  const ON = ["ok", "ok", "ok"], OFF = ["off", "off", "off"];
  /* the bill: three bars, the apps you run, and the visitors */
  const bar = (x, y, v, max, label, tint) => ({ type: "bar", x, y, v, max, h: 64, ghost: true, label, tint, s: 1.2 });
  const apps = (n) => ({ type: "stack", x: -10, y: 4, n, max: 12, tint: "violet", label: "Apps you run", s: 1.0 });
  const visitors = { type: "crowd", x: -12, y: -6, n: 3, label: "Visitors", tint: "sand" };
  return {
    title: "When a cluster earns its keep, and when it does not",
    summary: "A cluster is a harbour: right for a shipping company, wrong for one van. The honest ladder has three rungs: one server, a managed container service and a cluster. The bill shows the cluster winning only once many busy apps share its fixed floor.",
    plain: "Kubernetes is the right answer for many apps and the wrong one for a single small one. Between one server and a cluster sits a rung most people skip: a managed container service. This walk climbs the ladder one rung at a time, then prices the same work three ways.",
    reallife: "One van of your own, a courier you pay per parcel, and a harbour of your own with a rent. The courier wins at low volume. The harbour wins once many customers keep it busy. The van is cheapest right up until it breaks down.",
    startby: "Press Next to see a cluster with one app in it, then climb the ladder. From step 7, watch the three bars of the monthly bill. Arrow keys work too.",
    terms: [
      ["Kubernetes", "the manager that runs many containers across many computers and keeps the number you asked for running"],
      ["cluster", "the group of computers Kubernetes manages as one"],
      ["node", "one computer in the cluster"],
      ["Docker", "the tool that builds and runs containers on one computer"],
      ["server", "a computer that runs programs for other people over the network"],
      ["container", "an app packed in a box with everything it needs to run"],
      ["image", "the baked, unchanging copy of an app that a container runs"],
      ["managed container service", "a cloud service that takes one image and runs copies of it for you, with scaling and updates, and no cluster to run"],
      ["managed service", "a cloud service that runs your containers for you, with no cluster to look after"],
      ["copy", "one running instance of the app; several share the visitors and cover for each other"],
      ["scaling", "adding or removing copies as the number of visitors changes"],
      ["operations", "the work of keeping software running: upgrades, monitoring, being woken at night"],
      ["deploy", "put a new version of the app live"],
      ["add-on", "an extra piece of software installed into a cluster, such as one for logs or certificates"],
      ["control plane", "the brain of the cluster: it keeps the list of what you asked for and makes the nodes match it"],
      ["prototype", "a rough first version, made to show an idea"],
      ["data centre", "a building full of computers; your own one is called on-premise"],
      ["on-premise", "on computers in your own building rather than a cloud"],
      ["GKE", "Google Kubernetes Engine, the managed cluster on Google Cloud"],
      ["EKS", "Elastic Kubernetes Service, the managed cluster on AWS"],
      ["AKS", "Azure Kubernetes Service, the managed cluster on Azure"],
      ["AWS", "Amazon Web Services, Amazon's cloud"],
      ["Azure", "Microsoft's cloud, where AKS and Container Apps run"],
      ["Cloud Run", "Google Cloud's managed container service"],
      ["Fargate", "the AWS way to run containers with no servers to manage, used with ECS"],
      ["ECS", "Elastic Container Service, AWS's own container service"],
      ["Container Apps", "Azure's managed container service"],
      ["fixed cost", "what you pay every month whether or not anyone uses the app"],
      ["per request", "paying only for the work actually done, so a quiet month is nearly free"],
      ["floor", "the least a cluster costs in a month: the control plane fee plus its nodes"],
      ["control plane fee", "what a cloud charges each month to run a managed cluster's brain, before any nodes"],
    ],
    metrics: [{ k: "apps", label: "Apps you run" }, { k: "cheap", label: "Cheapest a month" }],
    legend: [{ kind: "req", label: "visitors, or an app being run" }, { kind: "res", label: "pages coming back" }, { kind: "bad", label: "a failure" }],
    goals: [
      { text: "The three rungs, and what each leaves you to look after", step: 2 },
      { text: "What each rung is good for, and wrong for", step: 5 },
      { text: "What the three clouds sell", step: 6 },
      { text: "Why a cluster's fixed floor needs many apps to share it", step: 8 },
    ],
    steps: [
      {
        short: "One van", chapter: "problem", title: "A harbour for one van",
        body: ["A cluster is like a <b>harbour</b>. It is the right answer for a shipping company and the wrong answer for one person with one van.", "Here it runs <b>one small app</b>. The nodes, the upgrades and the add-ons all need looking after, for a single box."],
        callout: { kind: "idea", text: "Reaching too high costs money and a team. Reaching too low costs a weekend at 2am. The skill is picking the lowest rung that does the job." },
        metrics: { apps: "1", cheap: null },
        scene: { ents: Object.assign({ you: tag(you, "nobody to run it", "amber"), zone }, nodes([["busy", "off", "off"], OFF, OFF, OFF]), { n1: tag(node(7, -14, ["busy", "off", "off"]), "one small app", "amber") }),
          links: { y: L("you", "n4", { style: "dashed" }) }, flows: [{ route: ["y"], kind: "req", rate: 0.25 }] },
      },
      {
        short: "Three rungs", chapter: "concept", title: "The honest ladder has three rungs",
        body: ["The rung most people skip sits in the middle: a <b>managed container service</b>. You hand the cloud one image, and it runs copies for you with no cluster to look after.", "Climb only as high as the job needs. Each rung up hands the cloud less, and leaves <b>you</b> more to look after."],
        table: { head: ["Rung", "You look after"], rows: [["One server", "all of it, the machine too"], ["Managed", "the image, a few settings"], ["A cluster", "deployments and upgrades"]] },
        metrics: { apps: "1", cheap: null },
        scene: { ents: Object.assign({ server: tag(server(["ok", "ok"]), "rung 1", "muted"), managed: tag(managed, "rung 2", "muted"), zone }, nodes([ON, ON, ON, ON]), { n4: tag(node(7, -7, ON), "rung 3", "muted") }),
          links: {}, flows: [] },
      },
      {
        short: "One server", chapter: "technique", title: "Rung 1: one server, while you can",
        body: ["<b>One server with Docker</b> is cheap and simple. You look after everything: restarts, updates and the machine itself.", "A prototype that three people will see on Friday belongs here. Anything with a learning curve loses to a Friday deadline."],
        pair: [{ title: "Good for", text: "a side project, an internal tool for ten people, the first month of anything", tone: "green" }, { title: "Wrong for", text: "anything that must stay up when the machine does not", tone: "red" }],
        metrics: { apps: "1", cheap: null },
        focus: ["server", "you"],
        scene: (p) => { p.ents.server = tag(server(["ok", "bad"]), "you restart it", "amber"); p.ents.managed = copy(managed); p.ents.n4 = node(7, -7, ON);
          p.ents.you = tag(you, "a prototype for Friday", "green"); p.links = { y: L("you", "server") }; p.flows = [{ route: ["y"], kind: "req", back: "res", bounce: true, rate: 0.3 }]; return p; },
      },
      {
        short: "Managed", chapter: "technique", title: "Rung 2: hand over one image",
        body: ["A <b>managed container service</b> takes one image and runs copies of it, with updates and scaling done for you. Nobody needs to run a cluster.", "A web app that must stay up through deploys, built by three developers with no operations person, belongs here. So does a shop that is quiet all year and swamped in December."],
        pair: [{ title: "Good for", text: "web apps that need copies, updates and scaling, without a team to run them", tone: "green" }, { title: "Wrong for", text: "odd networking, many apps that must talk privately, several clouds", tone: "red" }],
        metrics: { apps: "1", cheap: null },
        focus: ["managed", "copies", "you"],
        scene: (p) => { p.ents.server = server(["ok", "ok"]); p.ents.managed = tag(managed, "copies, updates, scaling", "green"); p.ents.copies = copies;
          p.ents.you = tag(you, "hands over one image", "teal"); p.links = { y: L("you", "managed"), c: L("managed", "copies") };
          p.flows = [{ route: ["y"], kind: "req", label: "image", rate: 0.3 }, { route: ["c"], kind: "req", rate: 0.4 }]; return p; },
      },
      {
        short: "A cluster", chapter: "technique", title: "Rung 3: many apps, fine control, many clouds",
        body: ["A <b>cluster</b> earns its keep when many apps share its machines, or when you need fine control over placement and networking. It also suits running the same thing on more than one cloud.", "Forty internal services from six teams, calling each other privately under strict rules, belong here. Once a cluster is run well, the next app is cheap to add."],
        pair: [{ title: "Good for", text: "many apps on shared machines, fine control, one way of working across clouds", tone: "green" }, { title: "Wrong for", text: "one small app, a team with nobody to run it, a deadline this week", tone: "red" }],
        metrics: { apps: "40", cheap: null },
        focus: ["zone", "n1", "n2", "n3", "n4", "you"],
        scene: (p) => { delete p.ents.copies; p.ents.managed = copy(managed); Object.assign(p.ents, nodes([["busy", "busy", "ok"], ["busy", "ok", "busy"], ["busy", "busy", "busy"], ["ok", "busy", "busy"]]));
          p.ents.n1 = tag(p.ents.n1, "40 services, 6 teams", "blue"); p.ents.you = tag(you, "a team to run it", "green");
          p.links = { y: L("you", "n4") }; p.flows = [{ route: ["y"], kind: "req", rate: 0.3 }]; return p; },
      },
      {
        short: "Three clouds", chapter: "how", title: "What the three clouds sell",
        body: ["Each cloud sells a managed cluster where the <b>control plane</b> is run for you: GKE, EKS and AKS. The nodes, the deployments and the upgrades are still yours.", "Each also sells the simpler <b>managed container service</b>. Start there unless you can name the reason not to."],
        table: { head: ["Cloud", "Cluster", "Container service"], rows: [["Google Cloud", "GKE", "Cloud Run"], ["AWS", "EKS", "Fargate with ECS"], ["Azure", "AKS", "Container Apps"]] },
        metrics: { apps: "40", cheap: null },
        focus: ["zone", "cp", "n1", "n2", "n3", "n4", "managed"],
        scene: (p) => { delete p.ents.you;
          p.ents.cp = tag({ type: "block", x: 1, y: -21, label: "Control plane", glyph: "brain", tint: "orange", s: 0.9 }, "run for you", "green");
          p.ents.zone = copy(zone, { label: "The nodes: still yours" }); p.ents.n1 = node(7, -14, ON); p.ents.managed = tag(managed, "start here", "green");
          p.links = { k: L("cp", "n1", { style: "dashed" }) }; p.flows = [{ route: ["k"], kind: "ping", rate: 0.3 }]; return p; },
      },
      {
        short: "One app", chapter: "problem", title: "The bill: one app, light traffic",
        body: ["Now cost the same app three ways. With one app on light traffic, the <b>managed container service</b> is about $17 a month: a small floor plus a price per request.", "The cluster costs about $295 even when nobody visits. That is its fixed <b>floor</b>: the control plane fee plus nodes. It is paying for a harbour with one box in it."],
        table: { head: ["Option", "A month"], rows: [["One server", "~$60"], ["Managed service", "~$17"], ["Cluster", "~$295"]] },
        callout: { kind: "tip", text: "The bill's numbers are illustrative. The shape is real: a fixed floor against a price per request." },
        metrics: { apps: "1", cheap: { v: "~$17", tone: "green" } },
        scene: { ents: { visitors: tag(visitors, "light traffic", "muted"), apps: apps(1), b1: tag(bar(0, 0, 60, 295, "One server", "slate"), "~$60", "muted"), b2: tag(bar(5, -5, 17, 295, "Managed service", "teal"), "~$17", "green"), b3: tag(bar(10, -10, 295, 295, "Cluster", "blue"), "~$295: the floor", "red") },
          links: { v: L("visitors", "apps") }, flows: [{ route: ["v"], kind: "req", rate: 0.3 }] },
      },
      {
        short: "Twelve apps", chapter: "solution", title: "Twelve busy apps share the floor",
        body: ["Now run <b>twelve apps</b> on busy traffic. A price per request grows with every request, and a server per app adds up.", "The cluster's floor is shared twelve ways and its nodes are kept busy. It comes to about $2,275 a month, the cheapest of the three. This is the shape a cluster is for."],
        table: { head: ["Option", "A month"], rows: [["One server each", "~$2,880"], ["Managed service", "~$3,336"], ["Cluster", "~$2,275"]] },
        callout: { kind: "warn", text: "One busy app on its own? Then a server is cheapest, at about $240, until the night it breaks." },
        changes: ["~ Apps: 1 → 12", "~ Traffic: light → busy"],
        metrics: { apps: { v: "12", tone: "amber" }, cheap: { v: "~$2,275", tone: "green" } },
        scene: (p) => { p.ents.visitors = tag(visitors, "busy traffic", "amber"); p.ents.apps = apps(12);
          p.ents.b1 = tag(bar(0, 0, 2880, 3336, "One server each", "slate"), "~$2,880", "muted"); p.ents.b2 = tag(bar(5, -5, 3336, 3336, "Managed service", "teal"), "~$3,336", "red");
          p.ents.b3 = tag(bar(10, -10, 2275, 3336, "Cluster", "blue"), "~$2,275: shared", "green"); p.flows = [{ route: ["v"], kind: "heavy", rate: 0.6 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A cluster is a <b>harbour</b>: right for many apps, wrong for one small one.", "Three rungs: <b>one server</b> while you can, and a <b>managed container service</b> for copies and updates without an operations team. A <b>cluster</b> is for many apps, fine control or many clouds.", "Managed clusters (GKE, EKS, AKS) run the control plane for you. The nodes and upgrades stay yours.", "A cluster's <b>fixed floor</b> only pays off once many busy apps share it.", "Pick the <b>lowest rung</b> that does the job."],
        callout: { kind: "next", text: "Below, place ten jobs on the lowest rung that does each. Then slide the traffic and the number of apps, and watch the three bills cross." },
        metrics: { apps: "12", cheap: "~$2,275" },
        frame: "all",
      },
    ],
  };
})();
