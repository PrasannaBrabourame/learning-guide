/* Walkthrough on the Every service tab: before starting new work on Azure, read its whole shelf.
   Counts and entries are the tab's own (data/services.json catalogue, as of 2026-12-03): AWS 306,
   Google Cloud 256, Azure 240 (191 GA, 6 preview, 19 retiring, 24 retired; 160 with twins, 80 own). */
(window.WALKS = window.WALKS || {})["atlas-aevery"] = (function () {
  const at = (X, Z) => ({ x: (Z + X) / 2, y: (Z - X) / 2 }); /* X runs left to right on screen, Z back to front */
  const N = 240, rep = (n, v) => Array(n).fill(v);
  const BY_STATUS = [].concat(rep(191, "green"), rep(6, "amber"), rep(19, "red"), rep(24, "paper"));
  const BY_TWIN = [].concat(rep(160, "blue"), rep(80, "sand"));
  const RETIRING = BY_STATUS.map((t) => (t === "red" ? "red" : null));
  const bar = (X, label, v, tint) => Object.assign({ type: "bar", v, max: 306, h: 60, w: 1.6, tint, label, tags: [{ text: String(v), tone: "muted" }] }, at(X, -12));
  const bAws = bar(-27, "AWS", 306, "orange"), bGcp = bar(-20, "Google Cloud", 256, "blue"), bAz = bar(-13, "Azure", 240, "teal");
  const shelf = Object.assign({ type: "cells", n: N, cols: 16, s: 0.6, tint: "teal", label: "Azure's shelf: 240 services" }, at(3, -8));
  const redis = Object.assign({ type: "block", label: "Azure Cache for Redis", glyph: "Azure", tint: "teal", s: 1.2 }, at(2, 13));
  const ec = Object.assign({ type: "block", label: "Amazon ElastiCache", glyph: "AWS", tint: "orange", s: 0.9 }, at(-12, 21));
  const mem = Object.assign({ type: "block", label: "Memorystore for Valkey", glyph: "Google", tint: "blue", s: 0.9 }, at(16, 21));
  const managed = Object.assign({ type: "block", label: "Azure Managed Redis", glyph: "Azure", tint: "teal", s: 0.9 }, at(2, 34));
  const spring = Object.assign({ type: "block", label: "Azure Spring Apps", glyph: "Azure", tint: "teal", s: 1.2 }, at(2, 13));
  const aca = Object.assign({ type: "block", label: "Azure Container Apps", glyph: "Azure", tint: "teal", s: 0.9 }, at(-12, 22));
  const aks = Object.assign({ type: "block", label: "AKS", glyph: "Azure", tint: "teal", s: 0.9 }, at(16, 22));
  const foundry = Object.assign({ type: "block", label: "Microsoft Foundry", glyph: "Azure", tint: "teal", s: 1.2 }, at(6, 15));
  const old = Object.assign({ type: "doc", lines: 4, pile: 2, label: "An old diagram", s: 1.1 }, at(-12, 22));
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const tag = (e, list) => Object.assign({}, e, { tags: list });
  const drop = (p, ents, links) => { for (const k of ents) delete p.ents[k]; for (const k of links || []) delete p.links[k]; p.flows = []; return p; };
  return {
    title: "Read one cloud's whole shelf before you build on it",
    summary: "Pick Azure, read its 240 services by the sticker each one wears, see which have twins in the other clouds, filter to retiring, and read three entries: one with twins, one of Azure's own, and one with a former name.",
    plain: "the atlas tab compares the three clouds; this tab is the inventory of one. Every service the provider lists sits on its shelf with a sticker: sold and supported, new and not promised, being discontinued, or gone. This walk reads Azure's shelf before starting new work on it, and stops at the stickers that should change a plan.",
    reallife: "Walking one shop's aisles before a big order. Most tins say in stock. A few say new line, try at your own risk. Some carry a red sticker: discontinued, while stocks last. You check the stickers before you write the order, not after.",
    startby: "Press Next to pick Azure and watch its shelf of 240 services recolour: by sticker, by twins, then filtered down to the 19 that are retiring. Arrow keys work too.",
    terms: [
      ["AWS, Google Cloud, Azure", "the three big clouds: Amazon Web Services, Google's cloud and Microsoft's cloud"],
      ["catalogue", "the provider's own list of everything it sells, as of this atlas's date"],
      ["service", "one thing a cloud sells as a unit, such as a database or a queue"],
      ["family", "one of 14 groups used across this lab, such as Storage or Databases, so the three catalogues line up"],
      ["sticker", "the status chip beside each name: GA, preview, retiring or retired"],
      ["GA", "generally available: sold and supported, not a preview"],
      ["preview", "usable now, but not yet promised; features and prices can change"],
      ["retiring", "closed to new customers or given an end date; do not start new work on it"],
      ["retired", "no longer offered"],
      ["twins", "the services in the other two clouds that do the same job"],
      ["this cloud's own", "a service with no twin row: nothing in the other two clouds is mapped to it"],
      ["was", "the line under a renamed service that gives its previous name"],
      ["tier", "one of the price-and-feature levels a service is sold in"],
      ["Redis", "a popular in-memory data store used as a cache"],
      ["in-memory cache", "a store that keeps data in memory, so answers come back fast"],
      ["Azure Cache for Redis", "Azure's older managed Redis, now retiring"],
      ["Azure Managed Redis", "Azure's current managed Redis, and Azure's name on the In-memory cache row"],
      ["Amazon ElastiCache", "AWS's managed in-memory cache"],
      ["Memorystore for Valkey", "Google Cloud's managed Valkey store"],
      ["Valkey", "the open-source copy of Redis, started after Redis changed its licence"],
      ["Azure Spring Apps", "Azure's managed hosting for Spring Boot, a framework for Java programs; retiring"],
      ["Azure Container Apps", "Azure's service that runs containers without you managing servers"],
      ["AKS", "Azure Kubernetes Service, Azure's managed Kubernetes"],
      ["container", "a sealed box holding one program and everything it needs, so it runs the same anywhere"],
      ["Kubernetes", "the standard open-source system for running fleets of containers"],
      ["Microsoft Foundry", "Azure's platform for building, running and governing AI apps and agents"],
      ["AI", "artificial intelligence: software that does tasks that seem to need human thinking"],
      ["agent", "an AI program that plans steps and uses tools to finish a task"],
    ],
    metrics: [{ k: "prov", label: "Catalogue" }, { k: "show", label: "Services showing" }, { k: "filter", label: "Filter" }],
    legend: [{ kind: "msg", label: "a name typed into the filter" }],
    goals: [
      { text: "How big each provider's catalogue is", step: 1 },
      { text: "What the four stickers mean", step: 2 },
      { text: "Twins, and a cloud's own services", step: 3 },
      { text: "The list of things not to start new work on", step: 4 },
      { text: "How to read one entry: sticker, twins, former name", step: 7 },
    ],
    steps: [
      {
        short: "Three shelves", chapter: "concept", title: "Three shops, three inventories",
        body: ["The atlas tab compares. This tab is the <b>inventory</b>: one provider's complete <b>catalogue</b>, family by family, with a sticker on every item.", "The three shelves are not the same size. AWS lists 306 services, Google Cloud 256, Azure 240."],
        table: { head: ["Cloud", "Services listed"], rows: [["AWS", "306"], ["Google Cloud", "256"], ["Azure", "240"]] },
        metrics: { prov: "pick one", show: "–", filter: "all" },
        focus: ["bAws", "bGcp", "bAz"],
        scene: { ents: { bAws, bGcp, bAz }, links: {}, flows: [] },
      },
      {
        short: "Stickers", chapter: "how", title: "Pick Azure: 240 services, four stickers",
        body: ["Pick <b>Azure</b>. Its 240 services fill the shelf, and each wears a <b>sticker</b>.", "GA means sold and supported. Preview means usable, not promised. Retiring means closed to new customers, or given an end date. Retired means gone. Most of the shelf is green. Not all of it."],
        table: { head: ["Azure sticker", "Services"], rows: [["GA", "191"], ["preview", "6"], ["retiring", "19"], ["retired", "24"]] },
        metrics: { prov: { v: "Azure", tone: "violet" }, show: "240", filter: "all" },
        focus: ["shelf", "bAz"],
        scene: (p) => { p.ents.bAz = Object.assign({}, bAz, { state: "lit" }); p.ents.shelf = Object.assign({}, shelf, { fill: BY_STATUS }); return p; },
      },
      {
        short: "Twins", chapter: "concept", title: "Twins, or this cloud's own",
        body: ["Each entry also names its <b>twins</b>: the services in the other two clouds that do the same job. Click a twin and its row opens in the atlas.", "160 of Azure's 240 have twins. The other 80 are <b>this cloud's own</b>, with no row to compare against."],
        table: { head: ["Cloud", "Twins", "Own"], rows: [["AWS", "200", "106"], ["Google Cloud", "176", "80"], ["Azure", "160", "80"]] },
        changes: ["~ The same 240, coloured by twins"],
        metrics: { prov: { v: "Azure", tone: "violet" }, show: "240", filter: "all" },
        focus: ["shelf"],
        scene: (p) => { p.ents.shelf = Object.assign({}, shelf, { fill: BY_TWIN, tags: [{ text: "160 with twins", tone: "blue" }, { text: "80 this cloud's own", tone: "muted" }] }); return p; },
      },
      {
        short: "Retiring", chapter: "technique", title: "Filter to retiring: what not to start on",
        body: ["Now filter to <b>retiring</b>. 19 of the 240 stay standing. That is the list of things <b>not to start new work on</b>.", "The same filter leaves 31 on the AWS shelf and 9 on Google Cloud's."],
        table: { head: ["Cloud", "Retiring"], rows: [["AWS", "31"], ["Google Cloud", "9"], ["Azure", "19"]] },
        changes: ["~ Services showing: 240 → 19"],
        metrics: { prov: { v: "Azure", tone: "violet" }, show: { v: "19", tone: "red" }, filter: { v: "retiring", tone: "red" } },
        focus: ["shelf"],
        scene: (p) => { p.ents.shelf = Object.assign({}, shelf, { fill: RETIRING, tags: [{ text: "retiring: 19 of 240", tone: "red" }] }); return p; },
      },
      {
        short: "With twins", chapter: "how", title: "One entry with twins: Azure Cache for Redis",
        body: ["<b>Azure Cache for Redis</b> is on the list. Its Enterprise tiers retire in March 2027, its other tiers in September 2028.", "Its entry names its <b>twins</b>, Amazon ElastiCache and Memorystore for Valkey, and links to the <b>In-memory cache</b> row. There, Azure's column names Azure Managed Redis, which is GA."],
        table: { head: ["Azure Cache for Redis", ""], rows: [["sticker", "retiring"], ["Enterprise tiers retire", "March 2027"], ["other tiers retire", "September 2028"], ["its atlas row says", "Azure Managed Redis, GA"]] },
        metrics: { prov: { v: "Azure", tone: "violet" }, show: { v: "19", tone: "red" }, filter: { v: "retiring", tone: "red" } },
        focus: ["redis", "ec", "mem", "managed"],
        scene: (p) => { p.ents.shelf = Object.assign({}, shelf, { fill: RETIRING });
          p.ents.redis = tag(redis, [{ text: "retiring", tone: "red" }]); p.ents.ec = ec; p.ents.mem = mem; p.ents.managed = tag(managed, [{ text: "GA", tone: "green" }]);
          p.links.t1 = L("redis", "ec", { style: "dashed", heads: "both", label: "twin" }); p.links.t2 = L("redis", "mem", { style: "dashed", heads: "both", label: "twin" });
          p.links.o = L("redis", "managed", { heads: "end", label: "its atlas row", labelAt: 0.6 });
          p.flows = [{ route: ["o"], kind: "msg", rate: 0.5, speed: 40 }]; return p; },
      },
      {
        short: "Its own", chapter: "how", title: "One of Azure's own: Azure Spring Apps",
        body: ["<b>Azure Spring Apps</b> is retiring too, on 31 March 2028. It has <b>no twin row</b>: nothing in the other two clouds is mapped to it.", "Its own line names where to go instead: Container Apps and AKS."],
        pair: [{ title: "Azure Cache for Redis", text: "has twins; its atlas row compares all three", tone: "green" }, { title: "Azure Spring Apps", text: "this cloud's own; its own line names the way forward" }],
        changes: ["- Azure Cache for Redis and its twins", "+ Azure Spring Apps, in favour of Container Apps and AKS"],
        metrics: { prov: { v: "Azure", tone: "violet" }, show: { v: "19", tone: "red" }, filter: { v: "retiring", tone: "red" } },
        focus: ["spring", "aca", "aks"],
        scene: (p) => { drop(p, ["redis", "ec", "mem", "managed"], ["t1", "t2", "o"]);
          p.ents.spring = tag(spring, [{ text: "retires 31 March 2028", tone: "red" }, { text: "this cloud's own", tone: "muted" }]); p.ents.aca = aca; p.ents.aks = aks;
          p.links.f1 = L("spring", "aca", { style: "dashed", heads: "end", label: "in favour of" }); p.links.f2 = L("spring", "aks", { style: "dashed", heads: "end" });
          p.flows = [{ route: ["f1"], kind: "msg", rate: 0.4, speed: 40 }, { route: ["f2"], kind: "msg", rate: 0.4, speed: 40 }]; return p; },
      },
      {
        short: "Was", chapter: "how", title: "The second line: was",
        body: ["Clear the filter. Some entries carry a second line, <b>was</b>: the name before a rename. <b>Microsoft Foundry</b> was Azure AI Foundry, and earlier Azure AI Studio.", "So an old diagram still helps. Type its old name into the filter, and the renamed entry appears."],
        changes: ["- Azure Spring Apps", "~ Filter: retiring → all", "+ Microsoft Foundry, found by its old name"],
        metrics: { prov: { v: "Azure", tone: "violet" }, show: "1", filter: "typed: azure ai studio" },
        focus: ["foundry", "old"],
        scene: (p) => { drop(p, ["spring", "aca", "aks"], ["f1", "f2"]); p.ents.shelf = Object.assign({}, shelf, { fill: BY_STATUS });
          p.ents.foundry = tag(foundry, [{ text: "GA", tone: "green" }, { text: "was Azure AI Foundry, earlier Azure AI Studio", tone: "muted" }]); p.ents.old = old;
          p.links.n = L("old", "foundry", { style: "dashed", heads: "end" }); p.flows = [{ route: ["n"], kind: "msg", label: "Azure AI Studio", rate: 0.35, speed: 36 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["This tab is the <b>inventory</b>: one provider's whole catalogue. AWS lists 306, Google Cloud 256, Azure 240.", "Every item wears a <b>sticker</b>: GA, preview, retiring or retired.", "An entry names its <b>twins</b> and opens their atlas row; a cloud's <b>own</b> services have no row.", "Filter to <b>retiring</b> for the list of things not to start new work on: 19 on Azure.", "A <b>was</b> line keeps an old name findable."],
        callout: { kind: "next", text: "The catalogue is just below: pick Azure, filter to retiring, and count how many you have seen in a diagram this year." },
        metrics: { prov: { v: "Azure", tone: "violet" }, show: "240", filter: "all" },
        frame: "all",
        scene: (p) => { delete p.ents.foundry.tags; p.flows = []; return p; },
      },
    ],
  };
})();
