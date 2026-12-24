/* Walkthrough on the cloud lab's Pools, timeouts & MVC tab: one order request handled by a waiter,
   a kitchen and a plate; the database connections it borrows from a pool and how many it needs; the
   scale-out trap; then the idle clock every layer keeps, and three ways two clocks disagree.
   Drawn by assets/walk.js. */
(window.WALKS = window.WALKS || {})["cloud-apptier"] = (function () {
  /* lay things out in screen terms: d runs left to right, s runs back to front */
  const at = (d, s) => ({ x: (d + s) / 2, y: (s - d) / 2 });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const on = (e, extra) => Object.assign({}, e, extra);

  /* the chain every request runs along */
  const client = Object.assign({ type: "device", label: "Browser", screen: "violet", s: 0.85 }, at(-21, -3));
  const alb = Object.assign({ type: "block", label: "Load balancer", glyph: "front", tint: "orange", s: 0.9 }, at(-12, -2));
  const app = Object.assign({ type: "rack", n: 3, label: "App", tint: "blue" }, at(-3, 0));
  const pool = Object.assign({ type: "block", label: "Connection pool", glyph: "pool", tint: "teal", s: 0.85 }, at(6, 2));
  const db = Object.assign({ type: "db", label: "Database", tint: "violet" }, at(15, 4));
  const nat = Object.assign({ type: "block", label: "NAT gateway", glyph: "NAT", tint: "amber", s: 0.85 }, at(3, -14));
  const partner = Object.assign({ type: "crowd", n: 2, label: "Third party" }, at(14, -19));
  const chain = () => ({ client, alb, app, pool, db, nat, partner });
  const links = () => ({ c1: L("client", "alb"), c2: L("alb", "app"), c3: L("app", "pool"), c4: L("pool", "db"), n1: L("app", "nat"), n2: L("nat", "partner") });
  const clocks = () => ({ alb: on(alb, { tags: [{ text: "60 s", tone: "orange" }] }), app: on(app, { tags: [{ text: "75 s", tone: "blue" }] }), pool: on(pool, { tags: [{ text: "1,800 s", tone: "teal" }] }), db: on(db, { tags: [{ text: "3,600 s", tone: "violet" }] }), nat: on(nat, { tags: [{ text: "350 s", tone: "amber" }] }) });

  /* inside the app: the waiter, the kitchen and the plate */
  const ctl = Object.assign({ type: "block", label: "Controller", glyph: "waiter", tint: "blue" }, at(-10, -8));
  const mdl = Object.assign({ type: "block", label: "Model", glyph: "kitchen", tint: "amber" }, at(4, -8));
  const vw = Object.assign({ type: "block", label: "View", glyph: "plate", tint: "green" }, at(2, 6));

  /* the pool and what it holds */
  const slots = (n, cols, fill, label, extra) => Object.assign({ type: "cells", n, cols, fill, label, tint: "amber" }, extra);
  const waiting = Object.assign({ type: "queue", n: 3, label: "Waiting requests", tint: "violet" }, at(-12, -2));
  const bar = (d, s, v, max, tint, label) => Object.assign({ type: "bar", v, max, h: 58, ghost: true, tint, label }, at(d, s));

  /* time, for the two clocks that disagree */
  const quiet = { type: "timeline", x: -15, y: -1, unit: 1.5, label: "A 400-second quiet stretch", segs: [{ w: 7, tint: "green", text: "NAT still holds it" }, { w: 1, tint: "red", text: "" }] };
  const stale = { type: "timeline", x: 13, y: 1, unit: 2, label: "After a quiet spell", segs: [{ w: 1, tint: "green", text: "900 s" }, { w: 3, tint: "red", text: "the pool thinks it is open" }] };

  return {
    title: "One order request: the app, its connections, and five clocks",
    summary: "Follow one order request into the app, where a waiter, a kitchen and a plate each do one job. Watch it borrow a database connection from a pool, work out how many it really needs, and hit the scale-out trap. Then meet the idle clock every layer keeps, and three ways two clocks disagree.",
    plain: "an app does three things with every request: takes it, works out the answer, and presents it. To work out the answer it borrows a database connection from a small pool, because opening a new one each time is slow. Every layer the request passes through, from the load balancer to the database, also closes connections that sit idle, each on its own clock, and none tells the others. This walk follows one order through all of it, then breaks it the three ways that cause the most baffling outages.",
    reallife: "A restaurant. The waiter takes your order and brings the food but never cooks; the kitchen cooks but never talks to you; the plate is how it arrives. The kitchen keeps a few pans hot, not one per diner. And if the waiter clears your table while you have only stepped out, you come back to nothing.",
    startby: "Press Next and follow the request. In the second half, watch the tags: each is how long that layer keeps an idle connection, and the trouble starts where a layer in front outlasts the one behind it. Arrow keys work too.",
    terms: [
      ["GET /orders/12345", "a web request asking for one order"],
      ["MVC", "model, view, controller: a way of splitting an app's code into three jobs"],
      ["controller", "the waiter: takes the request, asks the model, hands back the answer; never cooks"],
      ["model", "the kitchen: owns the data and the rules about it"],
      ["view", "the plate: turns an answer into a page"],
      ["N+1", "a page that runs one query, then one more for every item; invisible until the data grows"],
      ["fat controller", "a controller doing the kitchen's work, so the rules cannot be tested on their own"],
      ["god model", "one model that does everything, too big for anyone to change safely"],
      ["database connection", "an open line from the app to the database, slow to set up"],
      ["handshake", "the back-and-forth two machines do before they can talk"],
      ["connection pool", "a few database connections opened once and lent out to requests"],
      ["min", "how many connections the pool keeps open and ready, even when idle"],
      ["max", "the most connections the pool will ever open"],
      ["queue", "requests waiting their turn"],
      ["Little's Law", "busy connections = requests per second × time each one holds a connection"],
      ["ms", "millisecond: a thousandth of a second"],
      ["instance", "one running copy of the app"],
      ["autoscaling", "adding copies of the app automatically when load rises"],
      ["core", "one processor inside the database server"],
      ["proxy", "a middleman that lets many app connections share a few database ones"],
      ["RDS Proxy", "the AWS managed proxy for databases"],
      ["PgBouncer", "a widely used connection proxy for the Postgres database"],
      ["serverless", "code that runs per request with no server for you to manage"],
      ["idle timeout", "how long a layer keeps an unused connection before closing it"],
      ["load balancer", "the front door that passes each request to a healthy copy of the app"],
      ["keep-alive", "how long the app keeps a connection open for the next request"],
      ["NAT gateway", "the door private machines use to reach the internet"],
      ["third party", "another company's service the app calls"],
      ["max lifetime", "the pool recycles a connection after this long, even if it is healthy"],
      ["502 Bad Gateway", "the error a load balancer returns when the app behind it hung up or broke"],
      ["TCP keep-alive", "small signals on an open connection so that nothing in between thinks it is idle"],
      ["connection reset by peer", "the error when the other end has already closed the connection"],
      ["s", "seconds: 60 s is one minute"],
    ],
    metrics: [{ k: "at", label: "Looking at" }, { k: "num", label: "The number that decides it" }, { k: "see", label: "What you would see" }],
    legend: [{ kind: "req", label: "the request" }, { kind: "res", label: "the answer" }, { kind: "slow", label: "a long, quiet wait" }, { kind: "bad", label: "an error" }, { kind: "fail", label: "where it broke" }],
    goals: [
      { text: "What the controller, model and view each own", step: 1 },
      { text: "How many connections a pool really needs", step: 3 },
      { text: "Why scaling out can break the database", step: 4 },
      { text: "The two rules that keep idle clocks from fighting", step: 8 },
    ],
    steps: [
      {
        short: "Waiter, kitchen", chapter: "how", title: "Inside the app: a waiter, a kitchen and a plate",
        body: ["A request arrives: <code>GET /orders/12345</code>. The <b>controller</b> is the waiter: it takes the order and asks for what is needed, but never cooks.", "The <b>model</b> is the kitchen: it owns the data and the rules about it. The <b>view</b> is the plate: it turns the answer into a page."],
        table: { head: ["If this happens", "You get"], rows: [["The controller cooks", "a fat controller: rules testable only through a web request"], ["The view queries the database", "N+1: one query, then one per item"], ["The model only holds fields", "the same rule written in several places"], ["One model does everything", "a god model: 3,000 lines nobody wants to touch"]] },
        callout: { kind: "idea", text: "Almost every complaint about MVC is one of the three doing another one's job." },
        metrics: { at: "inside the app", num: "one job per layer", see: "the page, in one query" },
        scene: { ents: { client, ctl, mdl, vw, db }, links: { u: L("client", "ctl"), m: L("ctl", "mdl", { label: "asks" }), k: L("mdl", "db"), v: L("ctl", "vw", { label: "hands over", labelAt: 0.62 }), p: L("vw", "client") }, flows: [{ route: ["u", "m", "k"], kind: "req", bounce: true, rate: 0.35, speed: 60 }, { route: ["v", "p"], kind: "res", rate: 0.35, speed: 55 }] },
      },
      {
        short: "The pool", chapter: "problem", title: "The kitchen needs a database connection, and opening one is slow",
        body: ["Opening a database connection takes a handshake, a login and some setup. So the app opens a few up front and lends them out: a <b>connection pool</b>.", "<b>Min</b> is how many it keeps warm when nothing is happening; <b>max</b> is the most it will ever open. A request that cannot get one waits in a queue, and if it waits too long it fails."],
        callout: { kind: "warn", text: "That failure says something like \"connection is not available, request timed out\". It names the pool, not the database, which is why it gets debugged in the wrong place." },
        changes: ["- The inside view", "+ A pool: 10 slots, 2 kept warm", "+ Requests waiting their turn"],
        metrics: { at: "the pool", num: "min 2 warm, max 10", see: "a wait, then a timeout" },
        focus: ["waiting", "app", "slots", "db"],
        scene: { ents: { waiting, app, slots: slots(10, 5, [{ t: "green" }, { t: "green" }, null, null, null, null, null, null, null, null], "Pool: 2 warm of 10", at(6, 2)), db }, links: { w: L("waiting", "app"), a: L("app", "slots"), b: L("slots", "db") }, flows: [{ route: ["w", "a", "b"], kind: "req", bounce: true, rate: 0.4, speed: 55 }] },
      },
      {
        short: "How many", chapter: "concept", title: "How many connections? Requests a second times query time",
        body: ["<b>Little's Law</b> is the whole calculation: 400 requests a second, each holding a connection for 25 ms, keeps about <b>10</b> busy. Not 100.", "Four instances with a pool of 10 can open 40, well under the database's 200. Eight stay open even when nothing happens: the warm minimum."],
        table: { head: ["Number", "Value"], rows: [["Needed: 400/s × 25 ms", "about 10"], ["Can open: 4 × 10", "40"], ["Open while idle: 4 × 2", "8"], ["The database allows", "200"]] },
        callout: { kind: "tip", text: "A bigger pool does not make the database faster. Past its core count, connections fight over the same processors and throughput falls." },
        changes: ["~ Four instances, 10 slots each", "+ The 10 the work actually uses"],
        metrics: { at: "pool size", num: "400/s × 25 ms ≈ 10", see: { v: "10 of 40 in use", tone: "green" } },
        focus: ["slots", "dbBar", "db"],
        scene: { ents: { slots: slots(40, 10, 10, "4 instances × 10 slots: 10 in use", at(-2, 1)), db, dbBar: bar(10, -6, 40, 200, "green", "Opened: 40 of 200") }, links: { b: L("slots", "db") }, flows: [{ route: ["b"], kind: "req", bounce: true, rate: 0.5, speed: 55 }] },
      },
      {
        short: "Scale-out trap", chapter: "problem", title: "The scale-out trap: every new instance brings its own pool",
        body: ["Under load the app scales out to <b>20 instances</b>, each with a pool of 20. Each is within its own limit; together they open <b>400</b> connections, and the database allows 200.", "So scaling out to survive load is exactly what breaks the database."],
        callout: { kind: "tip", text: "Put a proxy in front, such as RDS Proxy or PgBouncer, so many app connections share a few database ones. Serverless needs it most: every function can hold its own pool." },
        changes: ["~ 4 instances → 20, each with a pool of 20", "~ Connections at the database: 40 → 400"],
        metrics: { at: "the database", num: { v: "400 of 200", tone: "red" }, see: { v: "new connections refused", tone: "red" } },
        focus: ["fleet", "opened", "allowed", "db"],
        scene: { ents: { fleet: slots(20, 10, 20, "20 instances", Object.assign({ tint: "blue" }, at(-6, 1))), db: on(db, { tags: [{ text: "refusing new connections", tone: "red" }] }), opened: bar(1, -11, 400, 400, "red", "Opened: 400"), allowed: bar(9, -13, 200, 400, "green", "Allowed: 200") }, links: { b: L("fleet", "db") }, flows: [{ route: ["b"], kind: "req", fail: 0.9, rate: 0.8, speed: 60 }] },
      },
      {
        short: "Five clocks", chapter: "concept", title: "Every layer closes idle connections on its own clock",
        body: ["A connection nobody is using gets closed. The <b>load balancer</b>, the app, the NAT gateway, the pool and the database all do it, each on its own clock, and none tells the others.", "The healthy shape: each layer further back is <b>more patient</b> than the one in front of it."],
        table: { head: ["Layer", "Closes idle after"], rows: [["Load balancer", "60 s"], ["App keep-alive", "75 s"], ["NAT gateway", "350 s, silently"], ["Pool max lifetime", "1,800 s"], ["Database", "3,600 s"]] },
        changes: ["+ The whole path, each layer tagged with its clock"],
        metrics: { at: "five idle clocks", num: "60, 75, 350, 1,800, 3,600 s", see: { v: "nothing: each more patient", tone: "green" } },
        scene: { ents: Object.assign(chain(), clocks()), links: links(), flows: [{ route: ["c1", "c2", "c3", "c4"], kind: "req", bounce: true, rate: 0.35, speed: 70 }] },
      },
      {
        short: "502", chapter: "problem", title: "The classic 502: the app hangs up first",
        body: ["Set the app's keep-alive to <b>50 s</b>, under the balancer's 60. Now there is a moment when the balancer sends a request down a connection the app is closing.", "The result is a small, steady trickle of <b>502 Bad Gateway</b>. It looks as if the app crashed. It did not."],
        callout: { kind: "idea", text: "The app's keep-alive must be longer than the load balancer's idle timeout, with a margin." },
        changes: ["~ App keep-alive: 75 s → 50 s"],
        metrics: { at: "balancer and app", num: { v: "app 50 s < balancer 60 s", tone: "red" }, see: { v: "502 Bad Gateway", tone: "red" } },
        focus: ["client", "alb", "app"],
        scene: (s) => { s.ents.app = on(app, { tags: [{ text: "50 s", tone: "red" }] }); s.flows = [{ route: ["c1", "c2"], kind: "req", bounce: true, back: "bad", backLabel: "502", rate: 0.35, speed: 55 }]; return s; },
      },
      {
        short: "Silent drop", chapter: "problem", title: "The silent NAT drop: gone, and nobody says so",
        body: ["A long job waits on a third party, with a <b>400-second</b> quiet stretch. The NAT gateway drops idle flows at <b>350 s</b>, and sends nothing back: no reset, no error.", "The app keeps waiting on a connection that no longer exists, until its own timeout fires minutes later."],
        callout: { kind: "tip", text: "Turn on TCP keep-alive on the connection, set below 350 s, so the flow never looks idle." },
        changes: ["~ App keep-alive back to 75 s", "+ A long call out to a third party"],
        metrics: { at: "the NAT gateway", num: { v: "400 s quiet > 350 s", tone: "red" }, see: { v: "a hang, and no error at all", tone: "red" } },
        focus: ["app", "nat", "partner", "quiet"],
        scene: (s) => { s.ents.app = on(app, { tags: [{ text: "75 s", tone: "blue" }] }); s.ents.nat = on(nat, { tags: [{ text: "350 s: drops it", tone: "red" }] }); s.ents.quiet = quiet; s.flows = [{ route: ["n1", "n2"], kind: "slow", fail: 0.45, rate: 0.25, speed: 30 }]; return s; },
      },
      {
        short: "Stale", chapter: "problem", title: "A stale pooled connection: the first request after a quiet spell",
        body: ["The pool recycles connections every <b>3,600 s</b>, but the database closes idle ones at <b>900 s</b>. After a quiet spell the pool still believes it holds healthy connections.", "The next request is handed a dead one: <b>connection reset by peer</b>. It is almost always the first request after a lull, so it looks random."],
        callout: { kind: "idea", text: "The pool's max lifetime must be shorter than every idle timeout beneath it: the database's, a firewall's, a NAT gateway's." },
        changes: ["- The NAT story", "~ Pool lifetime 3,600 s, database idle 900 s"],
        metrics: { at: "pool and database", num: { v: "pool 3,600 s > database 900 s", tone: "red" }, see: { v: "connection reset by peer", tone: "red" } },
        focus: ["pool", "db", "stale", "app"],
        scene: (s) => { delete s.ents.quiet; s.ents.nat = on(nat, { tags: [{ text: "350 s", tone: "amber" }] }); s.ents.pool = on(pool, { tags: [{ text: "3,600 s", tone: "red" }] }); s.ents.db = on(db, { tags: [{ text: "900 s", tone: "violet" }] }); s.ents.stale = stale; s.flows = [{ route: ["c3", "c4"], kind: "req", label: "first request", fail: 0.85, rate: 0.3, speed: 50 }]; return s; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["MVC: the <b>controller</b> takes the order, the <b>model</b> cooks, the <b>view</b> plates. Trouble is one doing another's job.", "Size a pool with <b>Little's Law</b>: requests a second × query time. 400/s at 25 ms needs about 10.", "Total connections are <b>instances × max</b>. Scaling out can break the database; a proxy fixes it.", "Every layer closes idle connections on its own <b>clock</b>. Each layer further back must be more patient.", "The pool's lifetime must be <b>shorter</b> than every idle timeout beneath it."],
        callout: { kind: "next", text: "The cards below let you size the pool with your own numbers, try five idle-clock scenarios, and let logic drift between the waiter, the kitchen and the plate." },
        metrics: { at: "the whole path", num: "Little's Law, and patient-behind", see: { v: "an order, on time", tone: "green" } },
        frame: "all",
        scene: { ents: Object.assign(chain(), clocks()), links: links(), flows: [{ route: ["c1", "c2", "c3", "c4"], kind: "req", bounce: true, rate: 0.35, speed: 70 }, { route: ["n1", "n2"], kind: "req", bounce: true, rate: 0.2, speed: 55 }] },
      },
    ],
  };
})();
