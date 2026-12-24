/* Walkthrough on the cloud lab's DR simulator tab: one app in us-east-1, a spare region in eu-west-1,
   and the four ways to be ready for the main region going down, from backups only to both regions serving.
   The bars at the front are the trade: time to recover, data lost, and what the standby costs.
   Drawn by assets/walk.js. */
(window.WALKS = window.WALKS || {})["cloud-dr"] = (function () {
  /* lay things out in screen terms: d runs left to right, s runs back to front */
  const at = (d, s) => ({ x: (d + s) / 2, y: (s - d) / 2 });
  const zoneAt = (d, s, a, extra) => { const c = at(d, s); return Object.assign({ type: "zone", x: c.x - a / 2, y: c.y - a / 2, w: a, d: a }, extra); };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const put = (type, d, s, extra) => Object.assign({ type }, at(d, s), extra);
  const tag = (text, tone) => [{ text, tone }];

  /* the two regions, Route 53 and the people */
  const pz = zoneAt(-12, -8, 10, { label: "Main region: us-east-1", tint: "green", labelAt: "back" });
  const rz = zoneAt(12, 8, 10, { label: "Spare region: eu-west-1", tint: "blue", labelAt: "front" });
  const users = put("crowd", 19, -17, { n: 3, label: "Users" });
  const r53 = put("block", 7, -13, { label: "Route 53", glyph: "DNS", tint: "violet", s: 0.85, tags: tag("health checks", "violet") });
  const papp = put("rack", -17, -11, { n: 3, label: "App: 6 servers", tint: "green", lit: ["busy", "busy", "busy"] });
  const pdb = put("db", -7, -5, { label: "Aurora writer", tint: "violet" });
  const rdb = (label, extra) => put("db", 7, 5, Object.assign({ label, tint: "violet" }, extra));
  const rapp = (label, lit, extra) => put("rack", 17, 11, Object.assign({ n: 3, label, tint: "blue", lit }, extra));
  const backups = put("doc", 7, 5, { label: "Backups only", lines: 3, pile: 3, tint: "slate" });

  /* the trade, at the front: three bars that move with each strategy */
  const bars = (rto, rpo, cost) => ({
    rto: put("bar", -15, 15, { v: rto[0], max: 100, h: 36, ghost: true, tint: rto[0] > 60 ? "red" : rto[0] > 30 ? "amber" : "green", label: "Time to recover", tags: tag(rto[1], rto[0] > 60 ? "red" : rto[0] > 30 ? "amber" : "green") }),
    rpo: put("bar", -7, 18, { v: rpo[0], max: 100, h: 36, ghost: true, tint: rpo[0] > 60 ? "red" : rpo[0] > 15 ? "amber" : "green", label: "Data lost", tags: tag(rpo[1], rpo[0] > 60 ? "red" : rpo[0] > 15 ? "amber" : "green") }),
    cost: put("bar", 1, 21, { v: cost[0], max: 100, h: 36, ghost: true, tint: cost[0] > 70 ? "red" : cost[0] > 40 ? "amber" : "green", label: "Standby cost", tags: tag(cost[1], cost[0] > 70 ? "red" : cost[0] > 40 ? "amber" : "green") }),
  });
  const base = () => ({ pz, rz, users, r53, papp, pdb });
  const roads = () => ({ u: L("users", "r53"), a: L("r53", "papp") });
  const serve = { route: ["u", "a"], kind: "req", bounce: true, rate: 0.4, speed: 70 };

  return {
    title: "When a whole region goes down: four ways to be ready",
    summary: "One app serves everyone from us-east-1, with a spare region in eu-west-1. Watch four ways of keeping that spare ready, from backups only to both regions serving at once. See what each one buys: how fast you recover, how much data you lose, and what the standby costs.",
    plain: "disaster recovery is how you keep serving customers when a whole cloud region goes down. You decide how much of a spare you keep running in another region. A cheaper spare means a longer outage and more lost data; a full spare costs as much as the main one. This walk sets up the four standard strategies one after another, breaks the main region once, and lines up the bill.",
    reallife: "Insurance for your home. You can keep only the policy and the plans to rebuild, or keep a pilot flame lit in a cold spare house. You can rent a small furnished flat in another city, or live in two houses at once. Each is faster to move into than the last, and each costs more every month.",
    startby: "Press Next and watch the spare region on the right and the three bars at the front: the bars are the trade. Arrow keys work too.",
    terms: [
      ["DR", "disaster recovery: staying in business when a whole region goes down"],
      ["region", "a cluster of data centres in one part of the world"],
      ["us-east-1", "Amazon's region in Virginia, the main one here"],
      ["eu-west-1", "Amazon's region in Ireland, the spare here"],
      ["Route 53", "Amazon's DNS: it sends each user to the region that is answering"],
      ["DNS", "the internet's address book: turns a name into the address of a server"],
      ["health checks", "Route 53 asking each region, again and again, whether it is still answering"],
      ["failover", "switching to the spare when the main one fails"],
      ["failback", "the planned trip back to the main region once it has recovered"],
      ["RTO", "how long you can be down: the time to recover"],
      ["RPO", "how much recent data you can lose"],
      ["standby", "what you keep ready in the spare region"],
      ["Aurora", "Amazon's managed relational database"],
      ["writer", "the one copy of the database that accepts changes"],
      ["replica", "a copy of the database that follows the writer"],
      ["promote", "turn a replica into the writer"],
      ["replication", "copying data to the other region as it changes"],
      ["snapshot", "a saved copy of a disk or database at one moment"],
      ["machine image", "a saved copy of a whole server, ready to start again"],
      ["CloudFormation", "Amazon's service that builds infrastructure from templates kept as code"],
      ["template", "a written description of the servers and network, so they can be built again"],
      ["scale up", "add servers until there are enough"],
      ["time-to-live", "how long phones and browsers may remember an address before asking again"],
      ["DynamoDB global tables", "a database that accepts writes in several regions at once"],
      ["write forwarding", "an Aurora option that passes writes from a spare region to the writer"],
      ["game day", "a planned day when you break things on purpose to test recovery"],
      ["h", "hours: 24 h is one day"],
      ["warm standby", "a spare copy switched on but idle, ready to take over after a short wait"],
    ],
    metrics: [{ k: "plan", label: "Strategy" }, { k: "rto", label: "Time to recover (RTO)" }, { k: "rpo", label: "Data lost (RPO)" }, { k: "cost", label: "Standby cost" }],
    legend: [{ kind: "req", label: "users' requests" }, { kind: "write", label: "data copied across" }, { kind: "bad", label: "a failed check" }, { kind: "fail", label: "where it stops" }],
    goals: [
      { text: "What RTO and RPO measure", step: 1 },
      { text: "How the four strategies differ in what keeps running", step: 6 },
      { text: "What actually happens during a failover", step: 4 },
      { text: "Why a cheaper spare means a longer outage", step: 8 },
    ],
    steps: [
      {
        short: "One region", chapter: "problem", title: "Everything runs in one region. What if the whole region goes?",
        body: ["Users reach the app through <b>Route 53</b>, which keeps checking that the region is answering. The main region runs <b>6 app servers</b> and the Aurora database that takes every write.", "The spare region is empty. Two numbers decide how much to keep there."],
        table: { head: ["Number", "Asks"], rows: [["RTO", "how long can we be down?"], ["RPO", "how much recent data can we lose?"], ["Cost", "what does the spare cost while nothing is wrong?"]] },
        callout: { kind: "idea", text: "Cheaper standby means a longer outage and more loss. Every strategy is a point on that trade." },
        metrics: { plan: "none yet", rto: "?", rpo: "?", cost: "nothing" },
        scene: { ents: base(), links: roads(), flows: [serve] },
      },
      {
        short: "Backups", chapter: "concept", title: "Backup and restore: the insurance policy and the blueprints",
        body: ["Nothing runs in the spare region. It holds only <b>backups</b>: copied files, disk snapshots and saved machine images.", "If disaster strikes, you <b>rebuild</b> everything from templates and restore the data. Anything since the last backup is gone."],
        callout: { kind: "warn", text: "Automate the restore with CloudFormation, or hours become days." },
        changes: ["+ Backups copied to the spare region", "+ The three bars: the trade"],
        metrics: { plan: "Backup and restore", rto: { v: "hours (4 to 24 h)", tone: "red" }, rpo: { v: "hours: the last backup", tone: "red" }, cost: { v: "very low", tone: "green" } },
        scene: (s) => { Object.assign(s.ents, { backups }, bars([95, "4 to 24 h"], [85, "hours"], [12, "very low"])); s.links.c = L("pdb", "backups", { style: "dashed", label: "copied backups", labelAt: 0.5 }); s.flows = [serve, { route: ["c"], kind: "write", rate: 0.12, speed: 30 }]; return s; },
      },
      {
        short: "Pilot light", chapter: "concept", title: "Pilot light: the flame never goes out, the rooms stay cold",
        body: ["The <b>database</b> copies itself to the spare region all the time, like a pilot flame that never goes out.", "The app servers exist only as saved images, in a group set to <b>zero</b>. You pay for the flame, not the rooms."],
        callout: { kind: "tip", text: "The sign of a pilot light: data is copied continuously, but no app server is running." },
        changes: ["- Backups only", "+ An Aurora replica, kept up to date", "+ App servers: saved, set to 0"],
        metrics: { plan: "Pilot light", rto: { v: "tens of minutes", tone: "amber" }, rpo: { v: "minutes", tone: "amber" }, cost: { v: "low", tone: "green" } },
        scene: (s) => { delete s.ents.backups; Object.assign(s.ents, { rdb: rdb("Aurora replica", { state: "dim" }), rapp: rapp("App: 0 running", ["off", "off", "off"], { state: "dim", tags: tag("saved images only", "blue") }) }, bars([55, "10s of minutes"], [25, "minutes"], [28, "low"])); delete s.links.c; s.links.rep = L("pdb", "rdb", { label: "copied all the time", labelAt: 0.5 }); s.flows = [serve, { route: ["rep"], kind: "write", rate: 0.6, speed: 45 }]; return s; },
      },
      {
        short: "Break it", chapter: "how", title: "Break us-east-1: what the failover actually does",
        body: ["The main region fails. <b>Health checks</b> fail, and Route 53 flips users to the spare region.", "Then the replica is <b>promoted</b> to writer, and the app group scales from <b>0 to 6</b>. Only then is the app back."],
        table: { head: ["In order", "What happens"], rows: [["1", "health checks fail"], ["2", "Route 53 flips to eu-west-1"], ["3", "the replica is promoted to writer"], ["4", "app servers scale 0 → 6"]] },
        callout: { kind: "warn", text: "Keep the address's time-to-live low, or phones keep using the dead region's address for a while." },
        changes: ["~ us-east-1: down", "~ Replica → writer", "~ App servers: 0 → 6"],
        metrics: { plan: "Pilot light, failing over", rto: { v: "tens of minutes", tone: "amber" }, rpo: { v: "minutes", tone: "amber" }, cost: { v: "low", tone: "green" } },
        focus: ["r53", "rdb", "rapp", "steps", "papp"],
        scene: (s) => {
          s.ents.pz = Object.assign({}, pz, { tint: "red", label: "us-east-1: down" });
          s.ents.papp = Object.assign({}, papp, { state: "dead", lit: ["bad", "bad", "bad"] });
          s.ents.pdb = Object.assign({}, pdb, { state: "dead" });
          s.ents.r53 = Object.assign({}, r53, { tags: tag("flipped to eu-west-1", "red") });
          s.ents.rdb = rdb("Promoted: now the writer");
          s.ents.rapp = rapp("App: 0 → 6", ["busy", "busy", "ok"]);
          s.ents.steps = { type: "timeline", ...at(-5, 9), unit: 1.4, segs: [{ w: 2, tint: "red", text: "checks fail" }, { w: 2, tint: "violet", text: "DNS flips" }, { w: 2, tint: "amber", text: "promote" }, { w: 3, tint: "blue", text: "scale 0 → 6" }] };
          s.links.a = L("r53", "papp", { style: "red" });
          s.links.b = L("r53", "rapp");
          s.links.rep = L("pdb", "rdb", { style: "off" });
          s.flows = [{ route: ["a"], kind: "bad", fail: 0.85, rate: 0.3, speed: 50 }, { route: ["u", "b"], kind: "req", bounce: true, rate: 0.4, speed: 70 }];
          return s;
        },
      },
      {
        short: "Warm standby", chapter: "concept", title: "Warm standby: a small furnished flat in another city",
        body: ["The main region is back. Now the spare runs a <b>full but shrunken</b> copy: 2 small servers instead of 6, with the database copied all the time.", "On failover you only <b>scale up</b> and shift traffic. It can even take a trickle of live traffic, to prove it works."],
        callout: { kind: "tip", text: "Unlike a pilot light, here the app servers are already running." },
        changes: ["~ us-east-1: healthy again", "~ Spare app: 2 small servers running", "+ A trickle of real traffic to the spare"],
        metrics: { plan: "Warm standby", rto: { v: "minutes", tone: "green" }, rpo: { v: "seconds to minutes", tone: "green" }, cost: { v: "medium", tone: "amber" } },
        scene: (s) => {
          Object.assign(s.ents, base(), { rdb: rdb("Aurora replica"), rapp: rapp("App: 2 small servers", ["ok", "ok", "off"]) }, bars([22, "minutes"], [12, "seconds to minutes"], [55, "medium"]));
          delete s.ents.steps;
          s.links = Object.assign(roads(), { b: L("r53", "rapp", { style: "dashed", label: "a trickle", labelAt: 0.6 }), rep: L("pdb", "rdb", { label: "copied all the time", labelAt: 0.5 }) });
          s.flows = [serve, { route: ["u", "b"], kind: "req", bounce: true, rate: 0.08, speed: 70 }, { route: ["rep"], kind: "write", rate: 0.6, speed: 45 }];
          return s;
        },
      },
      {
        short: "Both serve", chapter: "concept", title: "Active/active: you already live in both houses",
        body: ["Both regions serve users <b>all the time</b>, each with 6 servers. The data layer must take writes in both regions: DynamoDB <b>global tables</b>, or Aurora with write forwarding.", "If one region floods, you simply <b>stop sending traffic there</b>. Nothing to promote, nothing to launch."],
        callout: { kind: "warn", text: "Nothing to set up and almost nothing lost, but you pay two full rents for ever." },
        changes: ["~ Spare app: 6 servers, serving", "~ Both databases take writes", "~ Users split between the regions"],
        metrics: { plan: "Active/active", rto: { v: "seconds", tone: "green" }, rpo: { v: "about zero", tone: "green" }, cost: { v: "highest", tone: "red" } },
        scene: (s) => {
          Object.assign(s.ents, { rdb: rdb("Global tables: writer"), rapp: rapp("App: 6 servers", ["busy", "busy", "busy"]) }, bars([5, "seconds"], [4, "about zero"], [95, "highest"]));
          s.links.b = L("r53", "rapp");
          s.links.rep = L("pdb", "rdb", { heads: "both", label: "both ways", labelAt: 0.5 });
          s.flows = [serve, { route: ["u", "b"], kind: "req", bounce: true, rate: 0.4, speed: 70 }, { route: ["rep"], kind: "write", rate: 0.5, speed: 45 }, { route: ["rep"], kind: "write", reverse: true, rate: 0.5, speed: 45 }];
          return s;
        },
      },
      {
        short: "Practise", chapter: "technique", title: "The boring part: plan the way back, and practise every quarter",
        body: ["After a failover you still need a way back. Write the <b>failback</b> plan: how you return to the main region once it recovers.", "Then hold a <b>game day</b> every quarter: break the main region on purpose and watch the recovery happen."],
        callout: { kind: "idea", text: "The simulator below is a game day in miniature: pick a strategy, break the region, watch what happens." },
        changes: ["+ A year with a game day every quarter", "~ Back to the pilot light set-up", "- The bars, for now"],
        metrics: { plan: "any of the four", rto: "tested, not hoped", rpo: "tested, not hoped", cost: "unchanged" },
        focus: ["year", "papp", "pdb", "rdb", "r53"],
        scene: (s) => {
          Object.assign(s.ents, { rdb: rdb("Aurora replica", { state: "dim" }), rapp: rapp("App: 0 running", ["off", "off", "off"], { state: "dim" }) });
          delete s.ents.rto; delete s.ents.rpo; delete s.ents.cost;
          const q = []; for (let i = 0; i < 4; i++) q.push({ w: 3, tint: "slate", text: "Q" + (i + 1) }, { w: 1.2, tint: "amber", text: "test" });
          s.ents.year = { type: "timeline", ...at(-6, 15), unit: 0.8, label: "One year: a game day every quarter", segs: q };
          delete s.links.b;
          s.links.a = L("r53", "papp", { label: "failback: back home", labelAt: 0.5 });
          s.links.rep = L("pdb", "rdb");
          s.flows = [serve, { route: ["rep"], kind: "write", rate: 0.5, speed: 45 }];
          return s;
        },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap: four strategies, one trade",
        table: { head: ["Strategy", "Recover in", "Lose", "Cost"], rows: [["Backup and restore", "hours", "hours", "very low"], ["Pilot light", "10s of minutes", "minutes", "low"], ["Warm standby", "minutes", "seconds to minutes", "medium"], ["Active/active", "seconds", "about zero", "highest"]] },
        recap: ["<b>RTO</b> is how long you can be down; <b>RPO</b> is how much data you can lose.", "<b>Backups</b> only: rebuild from templates. <b>Pilot light</b>: data copied, no app running.", "<b>Warm standby</b>: a small running copy. <b>Active/active</b>: both regions serve.", "Failover: health checks fail, Route 53 flips, the replica is <b>promoted</b>, servers scale up.", "Plan the failback and hold a <b>game day</b> every quarter."],
        callout: { kind: "next", text: "In the simulator below, pick a strategy, press the failure button, and watch the log, the gauges and both regions." },
        metrics: { plan: "pick by RTO and RPO", rto: "seconds to a day", rpo: "zero to hours", cost: "very low to highest" },
        frame: "all",
        scene: (s) => {
          delete s.ents.year;
          Object.assign(s.ents, { rdb: rdb("Spare database"), rapp: rapp("Spare app", ["ok", "ok", "off"]) }, bars([22, "minutes"], [12, "seconds to minutes"], [55, "medium"]));
          s.links.b = L("r53", "rapp", { style: "dashed" });
          s.links.rep = L("pdb", "rdb", { label: "copied all the time", labelAt: 0.5 });
          s.flows = [serve, { route: ["rep"], kind: "write", rate: 0.5, speed: 45 }];
          return s;
        },
      },
    ],
  };
})();
