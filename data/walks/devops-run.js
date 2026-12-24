/* Walkthrough on the Run and watch tab: version 1.6 goes live, the numbers notice before the customers
   complain, the last good version goes back first, and what was learnt becomes the next small change. */
(window.WALKS = window.WALKS || {})["devops-run"] = (function () {
  const people = { type: "crowd", x: -15, y: 7, label: "Customers", n: 3 };
  const door = { type: "rack", x: -5, y: 3, n: 3, label: "Front door", tint: "blue", s: 1.25 };
  const shop = { type: "rack", x: 1, y: -4, n: 3, label: "Shop", tint: "teal", s: 1.25 };
  const pay = { type: "rack", x: 11, y: 2, n: 3, label: "Payments", tint: "amber", s: 1.25 };
  const db = { type: "db", x: 9, y: 11, label: "Orders", tint: "violet", s: 0.9 };
  const live = { type: "zone", x: -9, y: -9, w: 24, d: 24, label: "The shop, live", labelAt: "back", tint: "slate" };
  const fails = { type: "bar", x: 20, y: -9, v: 0.5, max: 5, ghost: true, w: 1.5, tint: "green", label: "Failed in 100", tags: [{ text: "0.5", tone: "green" }] };
  const slow = { type: "bar", x: 24, y: -4, v: 0.3, max: 3, ghost: true, w: 1.5, tint: "blue", label: "Seconds a page", tags: [{ text: "0.3 s" }] };
  const g = (n) => ({ w: 1, tint: "green", text: n });
  const hour = { type: "timeline", x: 22, y: 8, unit: 1.2, segs: [g(""), g(""), g(""), g(""), g(""), g("")], label: "Last 30 minutes, 5 a slice" };
  const logs = { type: "doc", x: -10, y: -14, pile: 3, label: "Logs" };
  const oncall = { type: "person", x: 27, y: 17, label: "On call", tint: "rose" };
  const phone = { type: "phone", x: 23, y: 19, s: 0.9, screen: "green" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const links = {
    in: L("people", "door"), a: L("door", "shop"), b: L("shop", "pay"), c: L("pay", "db"),
  };
  const browsing = { route: ["in", "a"], kind: "req", label: "page", back: "res", bounce: true, rate: 0.55 };
  const ok3 = ["ok", "ok", "ok"];
  const base = { ents: { live, people, door, shop, pay, db }, links, flows: [browsing] };
  const withDash = (sc) => { sc.ents.fails = fails; sc.ents.slow = slow; sc.ents.hour = hour; return sc; };
  return {
    title: "Live, watched, and put right in two minutes",
    summary: "Version 1.6 of the shop goes live with a slow payment step. Watch metrics, logs and a trace find it, an alert phone the person on call, the last good version go back first, and the lesson become the next small change.",
    plain: "shipping is not the end. This walk follows version 1.6 of the online shop after it goes live. Three racks of servers carry the traffic, and three kinds of evidence watch them: numbers measured every few seconds, a diary line for everything that happens, and one request followed through every stop. When a number crosses its line an alert phones the person on call, the last good version goes back first, and the team writes down what would have caught it sooner.",
    reallife: "A restaurant on a busy night. The pass shows how many plates go out and how many come back (the numbers). The order book has a line for every ticket (the diary). One table's order is followed from the door to the kitchen and back (the trace). When plates start coming back, the head chef takes the new dish off the menu first and asks why afterwards.",
    startby: "Press Next to go live with version 1.6. Watch the bars, the lights on the racks and the strip of time slices. Arrow keys work too.",
    terms: [
      ["monitoring", "watching a live system with numbers, a diary and traces, so problems are seen before customers report them"],
      ["metric", "a number measured every few seconds and drawn as a chart, such as how many requests failed"],
      ["log", "the software's diary: one line for each thing that happened, with the time"],
      ["trace", "one request followed through every part of the system it touched, with the time spent in each"],
      ["request", "one thing a customer's browser asks the system to do, such as load a page or pay"],
      ["error rate", "the share of requests that fail, such as 2 in every 100"],
      ["alert", "a rule on a metric that phones somebody when a line is crossed"],
      ["on call", "being the person who is phoned when the system breaks out of hours"],
      ["roll back", "put the last good version back in place of the new one"],
      ["rack", "a cabinet of servers; here each light shows whether one server is healthy"],
      ["review without blame", "a write-up of what happened and what would have caught it sooner, with nobody punished"],
      ["DORA metrics", "four measures of a software team: how often it ships, how long a change takes, how often a release goes wrong, how fast it recovers"],
      ["DevOps", "one team owning a change from the keyboard to the customer, with tools doing the drudgery in between"],
    ],
    metrics: [{ k: "fail", label: "Failed in every 100" }, { k: "ver", label: "Live version" }, { k: "who", label: "Who knows" }, { k: "back", label: "Time to put right" }],
    legend: [{ kind: "req", label: "a customer's request" }, { kind: "res", label: "a reply" }, { kind: "bad", label: "a failed request" }, { kind: "write", label: "a log line or an alert" }],
    goals: [
      { text: "The three kinds of evidence, and what each one answers", step: 4 },
      { text: "How an alert turns a number into a phone call", step: 5 },
      { text: "Why the last good version goes back before anyone investigates", step: 6 },
      { text: "The four numbers that measure a team", step: 7 },
    ],
    steps: [
      {
        short: "Live", chapter: "concept", title: "It is live. Is it behaving?",
        body: ["Version 1.5 of the shop runs on three racks: the front door takes each customer's request, the shop builds the page, payments takes the money.", "Shipping was not the end of the job. From now on the question is simply: is it behaving? Three kinds of evidence answer it."],
        table: { head: ["Evidence", "What it is"], rows: [["Metrics", "numbers measured every few seconds"], ["Logs", "one diary line per thing that happened"], ["Traces", "one request followed through every stop"]] },
        metrics: { fail: "0.5", ver: "1.5", who: "nobody needs to", back: "–" },
        scene: { ents: Object.assign({}, base.ents, { door: Object.assign({}, door, { lit: ok3 }), shop: Object.assign({}, shop, { lit: ok3 }), pay: Object.assign({}, pay, { lit: ok3 }) }), links, flows: [browsing] },
      },
      {
        short: "Metrics", chapter: "how", title: "Metrics: a few numbers, every few seconds",
        body: ["Every few seconds each rack reports a handful of numbers: how many requests arrived, how many failed, how long a page took. Drawn as bars and a strip of time slices, they answer <b>is something wrong right now?</b> at a glance.", "Each slice of the strip is five minutes. Green means under 1 request in 100 failed."],
        callout: { kind: "tip", text: "Metrics are cheap and fast, so they are what you watch. Logs and traces are what you open once a number says where to look." },
        metrics: { fail: { v: "0.5", tone: "green" }, ver: "1.5", who: "the bars", back: "–" },
        focus: ["fails", "slow", "hour"],
        scene: (p) => withDash(p),
      },
      {
        short: "Logs", chapter: "how", title: "Logs: the software's diary",
        body: ["Every rack also writes a line for each thing that happens, with the time: <code>14:02:07 payment 4417 accepted</code>. Millions of lines a day.", "Logs answer <b>what exactly happened, and when?</b> They are where you go once a number has told you which rack and which minute to read."],
        pair: [{ title: "A metric says", text: "0.5 requests in 100 failed between 14:00 and 14:05." }, { title: "A log line says", text: "14:02:07 payment 4417 refused: card expired." }],
        metrics: { fail: { v: "0.5", tone: "green" }, ver: "1.5", who: "the bars", back: "–" },
        focus: ["logs", "door", "shop", "pay"],
        scene: (p) => { p.ents.logs = logs; p.links.l1 = L("door", "logs", { style: "dashed", heads: "end" }); p.links.l2 = L("shop", "logs", { style: "dashed" }); p.flows = [browsing, { route: ["l1"], kind: "write", label: "line", rate: 0.5 }, { route: ["l2"], kind: "write", rate: 0.7 }]; return p; },
      },
      {
        short: "A trace", chapter: "how", title: "A trace: one request, every stop, every millisecond",
        body: ["Follow one customer paying for order 77 through every rack it touches, timing each stop. The trace shows the whole journey as one line with the time spent at each part.", "It answers <b>where does the time go?</b>, a question neither a number nor a diary answers on its own."],
        table: { head: ["Stop", "Time spent"], rows: [["Front door", "12 ms"], ["Shop", "40 ms"], ["Payments", "180 ms"], ["Orders database", "25 ms"]] },
        metrics: { fail: { v: "0.5", tone: "green" }, ver: "1.5", who: "the bars", back: "–" },
        focus: ["people", "door", "shop", "pay", "db"],
        scene: (p) => { delete p.ents.logs; delete p.links.l1; delete p.links.l2; p.flows = [{ route: ["in", "a", "b", "c"], kind: "msg", label: "order 77", rate: 0.25, speed: 48 }];
          p.ents.door.tags = [{ text: "12 ms", tone: "muted" }]; p.ents.shop.tags = [{ text: "40 ms", tone: "muted" }]; p.ents.pay.tags = [{ text: "180 ms", tone: "amber" }]; p.ents.db.tags = [{ text: "25 ms", tone: "muted" }]; return p; },
      },
      {
        short: "1.6 breaks", chapter: "problem", title: "Version 1.6 goes live, and a line is crossed",
        body: ["The pipeline puts version 1.6 on the payments rack. Its new fraud check calls an outside service that is slow, so payments start timing out. Within five minutes the failed bar is at 4 in every 100 and the latest slice of the strip turns red.", "The alert rule says: more than 2 in 100 for five minutes, phone the person on call. Nobody had to be watching. The number crossed the line and the phone rang."],
        callout: { kind: "warn", text: "The customers noticed too, but the alert got there first. Without it the first report would have been an angry email an hour later." },
        changes: ["~ Payments rack: version 1.5 → 1.6", "+ Failed requests: 0.5 → 4 in every 100", "+ Alert sent to the person on call"],
        metrics: { fail: { v: "4", tone: "red" }, ver: { v: "1.6", tone: "amber" }, who: { v: "on call, phoned", tone: "amber" }, back: "–" },
        focus: ["pay", "fails", "slow", "hour", "oncall", "phone"],
        scene: (p) => { for (const k of ["door", "shop", "pay", "db"]) delete p.ents[k].tags;
          p.ents.pay.lit = ["bad", "busy", "bad"]; p.ents.pay.tags = [{ text: "version 1.6", tone: "amber" }]; p.ents.pay.state = "hot";
          p.ents.fails = Object.assign({}, fails, { v: 4, tint: "red", tags: [{ text: "4", tone: "red" }] }); p.ents.slow = Object.assign({}, slow, { v: 2.4, tint: "rose", tags: [{ text: "2.4 s", tone: "red" }] });
          p.ents.hour = Object.assign({}, hour, { segs: [g(""), g(""), g(""), g(""), g(""), { w: 1, tint: "red", text: "" }] });
          p.ents.oncall = oncall; p.ents.phone = Object.assign({}, phone, { screen: "rose" });
          p.links.al = L("fails", "phone", { style: "red", label: "over 2 in 100", labelTone: "red", labelAt: 0.45 });
          p.flows = [{ route: ["in", "a", "b"], kind: "req", label: "pay", fail: 0.95, rate: 0.6 }, { route: ["in", "a"], kind: "req", back: "res", bounce: true, rate: 0.4 }, { route: ["al"], kind: "bad", label: "alert", rate: 0.35 }]; return p; },
      },
      {
        short: "Back first", chapter: "solution", title: "Put the last good version back first",
        body: ["The person on call does not start by reading code. They press the button that puts version 1.5 back on the payments rack: the same sealed package that ran fine this morning. Two minutes later the failed bar is back under 1 and the strip turns green.", "Only then does anyone ask why. Investigating with customers still failing is the expensive order to do things in."],
        pair: [{ title: "First: undo", text: "1.5 back on the rack. Two minutes, because the pipeline made it a button.", tone: "green" }, { title: "Then: investigate", text: "Read the logs and the trace for 14:00 to 14:10, calmly, with customers paying again." }],
        changes: ["~ Payments rack: version 1.6 → 1.5", "~ Failed requests: 4 → 0.5 in every 100"],
        metrics: { fail: { v: "0.5", tone: "green" }, ver: { v: "1.5", tone: "green" }, who: "on call", back: { v: "2 minutes", tone: "green" } },
        focus: ["pay", "fails", "slow", "hour", "oncall", "phone"],
        scene: (p) => { p.ents.pay.lit = ["ok", "ok", "ok"]; p.ents.pay.tags = [{ text: "back to 1.5", tone: "green" }]; delete p.ents.pay.state;
          p.ents.fails = Object.assign({}, fails); p.ents.slow = Object.assign({}, slow);
          p.ents.hour = Object.assign({}, hour, { segs: [g(""), g(""), g(""), g(""), { w: 1, tint: "red", text: "" }, g("")] });
          p.ents.phone = Object.assign({}, phone); delete p.links.al; p.flows = [browsing, { route: ["b"], kind: "req", back: "res", bounce: true, rate: 0.4 }]; return p; },
      },
      {
        short: "Learn", chapter: "insight", title: "Write it down, without blame, and measure the team",
        body: ["The next morning the team writes what happened and what would have caught it sooner: a test that times the fraud check, and an alert on slow payments, not only on failed ones. Nobody is named as the cause. People who are punished for mistakes hide them, and hidden mistakes are the expensive kind.", "Both fixes ship as small changes through the same pipeline. That is why DevOps is drawn as a loop and not a line. Four numbers say how well the loop runs."],
        table: { head: ["Number", "Measures", "Here"], rows: [["How often you ship", "speed", "daily"], ["Saved to live", "speed", "under an hour"], ["Releases that go wrong", "stability", "1 in 20"], ["Time to restore", "stability", "2 minutes"]] },
        callout: { kind: "idea", text: "The surprise in the research: good teams are better at all four at once. Speed and stability are not a trade." },
        metrics: { fail: { v: "0.5", tone: "green" }, ver: "1.5", who: "the whole team", back: { v: "2 minutes", tone: "green" } },
        focus: ["review", "oncall", "phone", "fails", "slow", "hour"],
        scene: (p) => { p.ents.review = { type: "doc", x: 17, y: 16, lines: 5, label: "What happened", tint: "amber" }; delete p.ents.pay.tags; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["<b>Shipping is half the loop.</b> The other half is watching it run and putting it right.", "<b>Metrics</b> say something is wrong now, <b>logs</b> say exactly what happened, a <b>trace</b> says where the time went.", "An <b>alert</b> is a line on a metric that phones a person, so nobody has to stare at charts.", "<b>Back first, investigate second.</b> The pipeline makes the way back a two-minute button.", "A <b>review without blame</b> turns the lesson into the next small change; four numbers measure the loop."],
        metrics: { fail: { v: "0.5", tone: "green" }, ver: "1.5", who: "the whole team", back: { v: "2 minutes", tone: "green" } },
        frame: "all",
      },
    ],
  };
})();
