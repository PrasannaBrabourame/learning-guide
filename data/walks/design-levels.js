/* Walkthrough on the One diagram, one level tab: the payments system drawn once per zoom level, each on its
   own page, then all at once; the count of kinds of thing on a page is what gives the mixed page away. */
(window.WALKS = window.WALKS || {})["design-levels"] = (function () {
  /* the zoom ladder: four levels, top first; the lit one is the level on the page */
  const NAMES = ["1 · Context", "2 · Container", "3 · Component", "4 · Code"];
  const ladder = (tints, texts) => ({ type: "layers", x: -17, y: -15, s: 1.05, h: 7, label: "Zoom levels",
    items: NAMES.map((t, i) => ({ text: (texts && texts[i]) || t, tint: tints[i] || "slate" })) });
  const page = (label) => ({ type: "zone", x: -12, y: -10, w: 32, d: 24, label, labelAt: "left", tint: "slate" });
  const kinds = (v) => ({ type: "bar", x: 23, y: -8, v, max: 6, ghost: true, w: 1.5, label: "Kinds mixed", tint: v > 3 ? "red" : "green", tags: [{ text: v + " kinds", tone: v > 3 ? "red" : "green" }] });
  const blk = (x, y, label, tint, extra) => Object.assign({ type: "block", x, y, label, tint }, extra);
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  /* one page per level: the same page, different things on it; a colour is a kind of thing */
  const LEVELS = {
    context: {
      ents: { cust: { type: "person", x: -6, y: -5, s: 1.3, label: "Customer" }, plat: blk(4, 2, "Payments platform", "violet", { s: 1.4 }),
        fraud: blk(-6, 9, "Fraud service", "slate"), card: blk(15, -6, "Card network", "slate"), bank: blk(14, 10, "Core banking", "slate") },
      links: { a: L("cust", "plat"), b: L("plat", "fraud"), c: L("plat", "card"), d: L("plat", "bank") },
      flows: [{ route: ["a"], kind: "req", back: "res", bounce: true, rate: 0.4 }, { route: ["c"], kind: "req", back: "res", bounce: true, rate: 0.3 }],
    },
    container: {
      ents: { web: blk(-6, -5, "Web app", "violet"), api: blk(4, 2, "Payments API", "violet", { s: 1.3 }), pdb: { type: "db", x: -6, y: 9, label: "Payments database", tint: "teal" },
        q: { type: "queue", x: 12, y: 5, n: 4, dir: [0, 1], label: "Event queue", tint: "teal" }, worker: blk(16, 12, "Settlement worker", "violet"), card: blk(15, -6, "Card network", "slate") },
      links: { a: L("web", "api"), b: L("api", "pdb"), c: L("api", "q", { style: "dashed" }), d: L("q", "worker", { style: "dashed" }), e: L("api", "card") },
      flows: [{ route: ["a", "b"], kind: "req", back: "res", bounce: true, rate: 0.4 }, { route: ["c", "d"], kind: "msg", rate: 0.35 }],
    },
    component: {
      ents: { auth: blk(-6, -5, "Auth filter", "violet"), ctrl: blk(4, 2, "Payment controller", "violet", { s: 1.3 }),
        idem: { type: "db", x: -6, y: 9, label: "Idempotency store", tint: "teal", s: 1.2, tags: [{ text: "the hard part", tone: "amber" }] },
        ledger: blk(14, 10, "Ledger client", "violet"), cardc: blk(15, -6, "Card network client", "violet") },
      links: { a: L("auth", "ctrl"), b: L("ctrl", "idem"), c: L("ctrl", "ledger"), d: L("ctrl", "cardc") },
      flows: [{ route: ["a", "b"], kind: "req", back: "res", bounce: true, rate: 0.45 }],
    },
    deployment: {
      ents: { lb: blk(-8, -8, "Global load balancer", "amber"), run: { type: "rack", x: 4, y: 2, n: 3, s: 1.3, lit: ["ok", "ok", "ok"], label: "Managed containers, 3 zones", tint: "amber" },
        pe: blk(-6, 3, "Private endpoint", "amber", { s: 0.8 }), pg: { type: "db", x: -10, y: 13, label: "Managed Postgres", tint: "amber", tags: ["across zones"] },
        mq: { type: "queue", x: 12, y: 5, n: 4, dir: [0, 1], label: "Managed queue", tint: "amber" }, card: blk(15, -6, "Card network", "slate", { tags: ["over private link"] }) },
      links: { a: L("lb", "run"), b: L("run", "pe"), c: L("pe", "pg"), d: L("run", "mq", { style: "dashed" }), e: L("run", "card") },
      flows: [{ route: ["a"], kind: "req", back: "res", bounce: true, rate: 0.4 }, { route: ["b", "c"], kind: "req", back: "res", bounce: true, rate: 0.3 }],
    },
    mess: {
      ents: { m1: { type: "person", x: -8, y: -6, s: 1.2, label: "Customer" }, m2: blk(0, -6, "React SPA", "violet"), m3: blk(8, -6, "Global load balancer", "amber"), m4: blk(16, -6, "Fraud service", "slate"),
        m5: blk(-8, 2, "Payments API", "violet"), m6: { type: "chip", x: 0, y: 2, label: "OrderRepository class", tint: "red", glyph: "class" },
        m7: { type: "db", x: 8, y: 2, label: "Postgres db.r6g.xlarge", tint: "amber" }, m8: blk(16, 2, "Card network", "slate"),
        m9: blk(-8, 10, "Auth filter", "violet"), m10: { type: "db", x: 0, y: 10, label: "Redis", tint: "teal" }, m11: blk(8, 10, "Settlement worker", "violet"),
        m12: { type: "queue", x: 16, y: 10, n: 4, dir: [0, 1], label: "Kafka topic payments.v2", tint: "teal" } },
      links: { a: L("m1", "m2"), b: L("m2", "m3"), c: L("m3", "m7"), d: L("m5", "m6"), e: L("m6", "m7"), f: L("m5", "m9"), g: L("m7", "m10"), h: L("m3", "m4"), i: L("m7", "m8"), j: L("m11", "m12", { style: "dashed" }), k: L("m10", "m11") },
      flows: [],
    },
  };
  const PAGE_IDS = new Set([].concat(...Object.values(LEVELS).map((l) => Object.keys(l.ents))));
  const clear = (p) => { for (const id of Object.keys(p.ents)) if (PAGE_IDS.has(id)) delete p.ents[id]; p.links = {}; p.flows = []; return p; };
  const show = (p, key, label) => {
    clear(p); const lv = LEVELS[key]; Object.assign(p.ents, JSON.parse(JSON.stringify(lv.ents)));
    p.ents.page = page(label); p.links = JSON.parse(JSON.stringify(lv.links)); p.flows = JSON.parse(JSON.stringify(lv.flows)); return p;
  };
  const tints = (i, tone) => NAMES.map((_, j) => (j === i ? tone || "violet" : "slate"));
  const ids = (key) => Object.keys(LEVELS[key].ents);
  const DRAW = ["1 · Context: always", "2 · Container: always", "3 · Component: sometimes", "4 · Code: almost never"];
  const bar5 = (x, y, label, v) => ({ type: "bar", x, y, v, max: 6, ghost: true, w: 1.5, label, tint: v > 3 ? "red" : "green", tags: [{ text: v + " kinds", tone: v > 3 ? "red" : "green" }] });
  return {
    title: "One page, one zoom level",
    summary: "The payments system drawn once per zoom level: context, container, component and the deployment view, each on its own page. Then all of them at once, and the count of kinds of thing that gives a mixed page away.",
    plain: "a diagram has a zoom level, like a map. A world map, a road atlas and a street plan show the same planet, and nobody puts all three on one page. This walk draws one payments system at each level of zoom, each on its own page, then piles them onto one page to show why that fails, and how to spot it by counting the kinds of thing on the page.",
    reallife: "Maps. Planning a road trip you want the road atlas; finding a friend's front door you want the street plan. A page showing continents, motorway junctions and front doors at once would help with neither.",
    startby: "Press Next and watch the bar on the right: how many kinds of thing the page mixes, one colour per kind. The lit step on the zoom ladder is the level being drawn. Arrow keys work too.",
    terms: [
      ["zoom level", "how close in a diagram looks: the whole system as one box, or the parts inside one box"],
      ["context", "level 1: your whole system as one box, with the people and outside systems around it"],
      ["container", "level 2: each separately deployable thing, such as a web app, an API, a worker, a database or a queue"],
      ["component", "level 3: the parts inside one container"],
      ["code", "level 4: the classes and functions inside a component"],
      ["deployment view", "a separate drawing of where the containers actually run: regions, zones, networks and cloud services"],
      ["deployable", "able to be released on its own, without releasing the rest"],
      ["scope", "what is inside the system being built, and what is not"],
      ["API", "a defined way for one system to ask another for something; the payments API is where payment requests arrive"],
      ["card network", "the outside network that carries card payments between shops and banks"],
      ["core banking", "the bank's own main system, where the accounts are kept"],
      ["settlement worker", "the program that sends approved payments on to the bank later"],
      ["event queue", "a waiting line of messages: one part drops a message in, another picks it up when it can"],
      ["auth filter", "the part that checks who is calling before anything else runs"],
      ["controller", "the part that receives a request and decides what happens to it"],
      ["idempotency store", "a record of payments already seen, so a payment sent twice is only charged once"],
      ["ledger", "the record of money in and out that must always add up"],
      ["client", "the part of a program that calls another system on its behalf"],
      ["load balancer", "the receptionist in front of a service, deciding which server takes this request"],
      ["managed", "run, patched and scaled by the cloud provider rather than by your team"],
      ["zone", "one of several separate data centres inside a cloud region; spreading across three survives losing one"],
      ["Postgres", "a widely used open-source database"],
      ["private endpoint", "a private door to a cloud service, so traffic never goes via the internet"],
      ["private link", "a private connection to one outside service, instead of joining two networks"],
      ["React SPA", "a web app built with the React library that runs in the browser as a single page"],
      ["class", "a unit of code that groups data with the functions that work on it, such as OrderRepository"],
      ["db.r6g.xlarge", "the name of one database server size on one cloud: an instance size"],
      ["Redis", "a small, very fast store kept in memory, often used as a cache"],
      ["Kafka topic", "a named stream of messages in Kafka, a widely used messaging system"],
      ["vendor icon", "a cloud provider's own picture for one of its services"],
    ],
    metrics: [{ k: "zoom", label: "On this page" }, { k: "boxes", label: "Boxes" }, { k: "kinds", label: "Kinds of thing mixed" }],
    legend: [{ kind: "req", label: "a request" }, { kind: "res", label: "a reply" }, { kind: "msg", label: "a message" }],
    goals: [
      { text: "Why a page gets one zoom level, like a map", step: 2 },
      { text: "The four levels, and which ones are worth drawing", step: 5 },
      { text: "Where cloud service names belong", step: 6 },
      { text: "The count that gives a mixed page away", step: 7 },
    ],
    steps: [
      {
        short: "The mess", chapter: "problem", title: "Twelve boxes and four zoom levels on one page",
        body: ["This is what most real diagrams look like: a customer, a <b>class name</b>, a load balancer, an outside company and a message topic, all on <b>one page</b>.", "Nobody drew it on purpose. It grew one box at a time, and each box was reasonable on the day it was added."],
        callout: { kind: "warn", text: "There is no zoom at which all of this is the right amount of detail, so every reader is overwhelmed and missing something at the same time." },
        metrics: { zoom: { v: "all four at once", tone: "red" }, boxes: { v: 12, tone: "red" }, kinds: { v: 6, tone: "red" } },
        focus: ids("mess").concat(["kinds"]),
        scene: (p) => { show(p, "mess", "One page"); p.ents.kinds = kinds(6); return p; },
      },
      {
        short: "Zoom", chapter: "concept", title: "Zoom is a setting, and a page gets one",
        body: ["A world map, a road atlas and a street plan describe the same planet. Nobody puts continents, motorway junctions and front doors on one page, and nobody has to be told.", "Diagrams have four <b>zoom levels</b>: context, container, component and code. The rule has no exceptions: <b>one diagram, one level</b>. A box a level deeper goes on another page, which is usually five minutes' work."],
        pair: [{ title: "A map", text: "World map, road atlas, street plan: one scale per page." }, { title: "A diagram", text: "Context, container, component, code: one zoom level per page." }],
        changes: ["- The twelve boxes come off the page", "+ The zoom ladder: four levels, top to bottom"],
        metrics: { zoom: "empty, for now", boxes: 0, kinds: 0 },
        focus: ["ladder"],
        scene: (p) => { clear(p); p.ents.page = page("One page");
          p.ents.ladder = ladder(["violet", "blue", "teal", "slate"]); p.ents.kinds = kinds(0); return p; },
      },
      {
        short: "Context", chapter: "technique", title: "Level 1, context: your whole system is one box",
        body: ["The payments platform is <b>one box</b>. Everything else on the page is somebody it talks to: the customer, the card network, core banking and the fraud service.", "Anyone can read it, including people who do not work in technology. It settles <b>what is in scope</b> before anything is built."],
        callout: { kind: "tip", text: "Always draw it. It takes about ten minutes, and it is the only diagram most stakeholders ever need." },
        changes: ["+ The platform as one box", "+ The four it talks to around it"],
        metrics: { zoom: "1 · context", boxes: 5, kinds: { v: 3, tone: "green" } },
        focus: ids("context").concat(["kinds", "ladder"]),
        scene: (p) => { show(p, "context", "Page 1"); p.ents.ladder = ladder(tints(0), [DRAW[0]]); p.ents.kinds = kinds(3); return p; },
      },
      {
        short: "Container", chapter: "technique", title: "Level 2, container: each thing you deploy",
        body: ["Open the platform. Each <b>separately deployable</b> thing gets a box: the web app, the payments API, the settlement worker, the payments database and the event queue. The card network stays outside.", "This is <b>the workhorse</b>, the one people mean by \"the architecture diagram\". Notice what is missing: no cloud services, no instance sizes, no classes."],
        callout: { kind: "tip", text: "Always draw it. Keeping vendor names off this page is what keeps it readable." },
        changes: ["~ The platform opened into its containers", "- Customer, core banking and fraud service: other pages"],
        metrics: { zoom: "2 · container", boxes: 6, kinds: { v: 3, tone: "green" } },
        focus: ids("container").concat(["kinds", "ladder"]),
        scene: (p) => { show(p, "container", "Page 2"); p.ents.ladder = ladder(tints(1), DRAW.slice(0, 2)); p.ents.kinds = kinds(3); return p; },
      },
      {
        short: "Component", chapter: "technique", title: "Level 3, component: inside one container only",
        body: ["Zoom into the payments API, and nothing else: an auth filter, the payment controller, an <b>idempotency store</b>, a ledger client and a card network client.", "It earns a page because idempotency, charging a payment sent twice only once, is the hard part of payments. Draw this level only for the <b>one or two</b> containers that are genuinely complicated."],
        table: { head: ["Level", "Draw it?", "Why"], rows: [["3 · Component", "Sometimes", "only for the hard containers"], ["4 · Code", "Almost never", "out of date the day after; the code is right there"]] },
        callout: { kind: "warn", text: "Drawing components for all six containers is how a set of diagrams becomes a burden, and then a lie." },
        metrics: { zoom: "3 · component", boxes: 5, kinds: { v: 2, tone: "green" } },
        focus: ids("component").concat(["kinds", "ladder"]),
        scene: (p) => { show(p, "component", "Page 3"); p.ents.ladder = ladder(tints(2), DRAW); p.ents.kinds = kinds(2); return p; },
      },
      {
        short: "Deployment", chapter: "technique", title: "Deployment: a separate view, not a fifth level",
        body: ["Where it all actually runs: a global load balancer, <b>managed containers in three zones</b>, managed Postgres across zones, a managed queue, a private endpoint, and the card network over a private link.", "This is the page <b>cloud service names</b> belong on. It changes most often, and keeping it apart keeps level 2 free of vendor icons."],
        pair: [{ title: "The container page says", text: "The API talks to the order database." }, { title: "The deployment page says", text: "The API runs on managed containers in three zones and reaches managed Postgres through a private endpoint." }],
        callout: { kind: "idea", text: "Both are true and both are useful. On one page they make a diagram nobody can read and nobody will update." },
        metrics: { zoom: "deployment view", boxes: 6, kinds: { v: 2, tone: "green" } },
        focus: ids("deployment").concat(["kinds"]),
        scene: (p) => { show(p, "deployment", "Its own page"); p.ents.ladder = ladder(tints(-1), DRAW); p.ents.kinds = kinds(2); return p; },
      },
      {
        short: "The tell", chapter: "insight", title: "Count the kinds of thing on the page",
        body: ["A page at one level mixes <b>two or three kinds</b> of thing: people, your own parts, outside systems, stores. The page with everything on it mixes six.", "Once a page mixes five, nobody can hold it in their head. The fix is never to redraw it more neatly. It is to <b>split it</b>."],
        table: { head: ["Page", "Boxes", "Kinds mixed"], rows: [["Context", "5", "3"], ["Container", "6", "3"], ["Component", "5", "2"], ["Deployment", "6", "2"], ["All at once", "12", "6"]] },
        metrics: { zoom: "one per page", boxes: "5 or 6", kinds: { v: "2 or 3", tone: "green" } },
        focus: ["b1", "b2", "b3", "b4", "b5"],
        scene: (p) => { clear(p); delete p.ents.page; delete p.ents.kinds;
          Object.assign(p.ents, { b1: bar5(-7, 13, "Context", 3), b2: bar5(-2, 8, "Container", 3), b3: bar5(3, 3, "Component", 2), b4: bar5(8, -2, "Deployment", 2), b5: Object.assign(bar5(13, -7, "All at once", 6), { state: "hot" }) }); return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["<b>Zoom is a setting</b>, and a page gets one, like a map.", "<b>Context</b> and <b>container</b>: always. <b>Component</b>: sometimes, for the hard containers. <b>Code</b>: almost never.", "The <b>deployment view</b> is a separate page, and the place for cloud service names.", "Count the <b>kinds of thing</b>: two or three means one level; five or more means split the page."],
        metrics: { zoom: "one per page", boxes: "5 or 6", kinds: { v: "2 or 3", tone: "green" } },
        frame: "all",
        scene: (p) => { p.ents.ladder = ladder(["violet", "blue", "teal", "slate"], DRAW); return p; },
      },
    ],
  };
})();
