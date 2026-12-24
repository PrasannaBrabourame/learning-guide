/* Walkthrough on the What people leave out tab: the happy-path payments diagram, then one dependency broken
   at a time (a slow fraud check, a database failover, a queue outage, core banking down for four hours).
   Each break shows what the customer gets, and adds the one annotation the page should have carried.
   Then the seven things most diagrams leave out, in rough order of cost, and how to pick from them. */
(window.WALKS = window.WALKS || {})["design-missing"] = (function () {
  const blk = (x, y, label, tint, extra) => Object.assign({ type: "block", x, y, label, tint }, extra);
  const base = {
    cust: { type: "person", x: -22, y: 0, s: 1.3, label: "Customer", tint: "amber", tags: [{ text: "paid in about 400 ms", tone: "green" }] },
    api: blk(-13, -9, "Payments API", "violet", { s: 1.3 }),
    fraud: blk(-4, -18, "Fraud check", "slate"),
    pdb: { type: "db", x: 10, y: -6, label: "Payments DB", tint: "violet" },
    q: { type: "queue", x: -8, y: 8, n: 4, dir: [1, 0], label: "Event queue", tint: "violet" },
    worker: blk(-1, 23, "Settlement worker", "violet"),
    bank: blk(8, 14, "Core banking", "slate"),
  };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const links = () => ({ a: L("cust", "api"), b: L("api", "fraud"), c: L("api", "pdb"), d: L("api", "q"), e: L("worker", "q"), f: L("worker", "bank") });
  const happy = [{ route: ["a"], kind: "req", back: "res", bounce: true, rate: 0.45 }, { route: ["b"], kind: "req", back: "res", bounce: true, rate: 0.35 },
    { route: ["c"], kind: "write", rate: 0.35 }, { route: ["d"], kind: "msg", rate: 0.35 }, { route: ["e"], kind: "msg", reverse: true, rate: 0.3 }, { route: ["f"], kind: "req", back: "res", bounce: true, rate: 0.25 }];
  const say = (p, text, tone) => { p.ents.cust.tags = [{ text, tone }]; };
  /* put everything back to working, keeping whatever annotations are already on the page */
  const heal = (p) => { for (const id of ["api", "fraud", "pdb", "q", "worker", "bank"]) delete p.ents[id].state; delete p.ents.api.tags; delete p.ents.fraud.tags; delete p.ents.bank.tags; p.flows = happy.slice(); return p; };
  const DIAGRAM = ["cust", "api", "fraud", "pdb", "q", "worker", "bank"];
  const seven = (pick) => ({ type: "layers", x: -22, y: -24, s: 1.1, label: "Most often missing", items: [
    ["1 · Failure behaviour", "red"], ["2 · Sync or not", "orange"], ["3 · Trust boundaries", "amber"], ["4 · Data classification", "amber"], ["5 · Ownership", "sand"], ["6 · Volume and latency", "sand"], ["7 · What is not shown", "paper"]]
    .map(([text, tint], i) => ({ text, tint: pick ? (pick.includes(i) ? "green" : "paper") : tint })) });
  return {
    title: "Break one box at a time",
    summary: "The payments diagram everybody draws shows the system working. Break one dependency at a time, a slow fraud check, a database failover, a queue outage, core banking down for four hours, and read what the customer gets. Each time, one annotation on the page would have answered the question.",
    plain: "most diagrams only show the system when everything works, which is the one picture nobody needs at three in the morning. This walk breaks one part at a time and watches what the customer gets. Each time, a few words on the page would have told the person on call what to expect.",
    reallife: "A car manual that explains every switch on the dashboard and has no page on what each warning light means. That is the page you need, at night, on a motorway.",
    startby: "Press Next to break one part at a time. Watch the customer's tag for what they experience, then look for the words that appear on the diagram. Arrow keys work too.",
    terms: [
      ["happy path", "the route through a system when everything works"],
      ["dependency", "something your system needs in order to work"],
      ["synchronous", "the caller waits for the answer before it carries on; drawn as a solid line"],
      ["asynchronous", "the caller hands the work over and carries on without waiting; drawn as a dashed line"],
      ["timeout", "how long you wait before giving up on something"],
      ["retry", "trying again after a failure"],
      ["fail open", "when a check cannot answer, let the payment through and flag it for a person to review"],
      ["manual review", "a person checks the payment by hand later"],
      ["blast radius", "the most damage something can do if it goes wrong"],
      ["annotation", "a few words written on a line or box, such as a timeout or a limit"],
      ["failover", "switching to the standby copy when the main one fails"],
      ["multi-zone", "kept in more than one data centre in the region, so one can take over from another"],
      ["queue depth", "how many messages are waiting in the queue"],
      ["unprocessed message", "a message in the queue that nothing has picked up yet"],
      ["reconciliation", "the daily check that the money recorded matches the money moved"],
      ["retention", "how long a queue can hold messages before dropping them"],
      ["at peak", "at the busiest time of day"],
      ["API", "a defined way for one system to ask another for something; the payments API is where payment requests arrive"],
      ["DB", "database: the store where an application keeps its records"],
      ["event queue", "a waiting line of messages: one part drops a message in, another picks it up when it can"],
      ["settlement worker", "the program that sends approved payments on to the bank later"],
      ["core banking", "the bank's own main system, where the accounts are kept"],
      ["fraud check", "a service that scores each payment for the risk that it is fraud"],
      ["ms", "milliseconds: thousandths of a second"],
      ["trust boundary", "a line where something has to prove who it is before it may cross"],
      ["data classification", "marking which data is personal or regulated, and so needs extra care"],
      ["hot path", "the busiest route through the system, where speed matters most"],
      ["latency", "the time one request takes"],
      ["compliance", "meeting the rules a regulator or auditor checks"],
      ["ledger", "the record of money in and out that must always add up"],
    ],
    metrics: [{ k: "user", label: "What the customer gets" }, { k: "notes", label: "Annotations on the page" }],
    legend: [{ kind: "req", label: "a request" }, { kind: "res", label: "a reply" }, { kind: "msg", label: "a message" }, { kind: "slow", label: "a stuck request" }],
    goals: [
      { text: "Why the happy path is the diagram nobody needs", step: 1 },
      { text: "What a timeout and a retry on one line tell the reader", step: 2 },
      { text: "The failure the customer never sees", step: 4 },
      { text: "Why every fix is an annotation, not a redrawing", step: 6 },
      { text: "Which of the seven missing things to put on a page", step: 8 },
    ],
    steps: [
      {
        short: "Happy path", chapter: "problem", title: "The diagram everybody draws",
        body: ["A request comes in, goes through the boxes, and the payment is done in <b>about 400 milliseconds</b>. Accurate, and the version already in everyone's head.", "Nobody opens a diagram at three in the morning to see how it works when it works. They open it to find out <b>what happens when a box is not answering</b>."],
        callout: { kind: "warn", text: "This answers a question nobody was asking." },
        metrics: { user: { v: "paid in about 400 ms", tone: "green" }, notes: 0 },
        focus: DIAGRAM,
        scene: { ents: JSON.parse(JSON.stringify(base)), links: links(), flows: happy },
      },
      {
        short: "Fraud slow", chapter: "problem", title: "The fraud check is slow",
        body: ["<b>Every payment hangs for thirty seconds</b> and then fails. Not just the fraudulent ones, all of them, because the call is synchronous and there is no timeout on the page.", "What the page should have said, on that one line: <b>timeout 2s · 1 retry · fail open</b> to manual review. Now the reader knows the blast radius before the incident."],
        callout: { kind: "warn", text: "A synchronous call to a third party with no stated timeout is the commonest way a whole product goes down." },
        changes: ["~ Fraud check: slow", "+ On its line: timeout 2s · 1 retry · fail open"],
        metrics: { user: { v: "hangs 30 s, then fails", tone: "red" }, notes: 1 },
        focus: ["cust", "api", "fraud"],
        scene: (p) => { p.ents.fraud.state = "hot"; p.ents.fraud.tags = [{ text: "slow", tone: "red" }]; p.ents.api.tags = [{ text: "blocked, waiting", tone: "amber" }]; say(p, "hangs 30 s, then fails", "red");
          p.links.b.label = "timeout 2s · 1 retry · fail open"; p.links.b.labelAt = 0.5; p.links.b.labelTone = "green";
          p.flows = [{ route: ["a", "b"], kind: "slow", rate: 0.6, speed: 30, fail: 0.93 }]; return p; },
      },
      {
        short: "DB failover", chapter: "problem", title: "The database fails over",
        body: ["Payments <b>fail for around forty seconds</b>, then recover on their own. Survivable, and only if somebody knew.", "Mark the store <b>multi-zone</b> with its failover window, and mark its line <b>retried</b>. Two words turn a forty-second outage from a surprise into a documented behaviour."],
        changes: ["~ Fraud check: back to normal; its annotation stays", "~ Payments DB: failing over", "+ On the store: multi-zone, and how long failover takes", "+ On its line: retried"],
        metrics: { user: { v: "fails for about 40 s", tone: "amber" }, notes: 3 },
        focus: ["cust", "api", "pdb"],
        scene: (p) => { heal(p); p.ents.pdb.state = "dead"; p.ents.pdb.tags = [{ text: "multi-zone · 40 s failover", tone: "green" }]; p.ents.api.tags = [{ text: "waiting", tone: "amber" }];
          say(p, "fails for about 40 s", "amber"); p.links.c.label = "retried"; p.links.c.labelAt = 0.5; p.links.c.labelTone = "green";
          p.flows = [{ route: ["a"], kind: "req", back: "res", bounce: true, rate: 0.45 }, { route: ["c"], kind: "slow", rate: 0.6, speed: 30, fail: 0.85 }]; return p; },
      },
      {
        short: "Queue down", chapter: "problem", title: "The queue is down, and nobody sees",
        body: ["The customer sees <b>nothing</b>: payments carry on. Settlement stops silently, and nobody finds out until the <b>reconciliation the next morning</b>. Accounting finds it, not monitoring.", "Draw the line <b>dashed</b> so the absorption shows, and tell the worker what to alert on: queue depth, and the age of the oldest unprocessed message."],
        callout: { kind: "idea", text: "Silence is not success. The queue absorbed the failure, which is its job, and in doing so hid it." },
        changes: ["~ Payments DB: back to normal; its annotations stay", "~ Event queue: down; the worker sits idle", "~ The two lines into the queue: dashed", "+ On the worker: what to alert on"],
        metrics: { user: { v: "nothing: pays as normal", tone: "green" }, notes: 5 },
        focus: ["cust", "q", "worker"],
        scene: (p) => { heal(p); p.ents.q.state = "dead"; p.ents.q.tags = [{ text: "down", tone: "red" }]; p.ents.worker.state = "dim"; p.ents.worker.tags = [{ text: "alert: depth + oldest message", tone: "green" }];
          say(p, "pays as normal", "green"); p.links.d.style = "dashed"; p.links.e.style = "dashed";
          p.flows = [{ route: ["a"], kind: "req", back: "res", bounce: true, rate: 0.45 }, { route: ["d"], kind: "bad", rate: 0.4, fail: 0.85 }]; return p; },
      },
      {
        short: "Bank 4 hours", chapter: "problem", title: "Core banking is down for four hours",
        body: ["Payments still work. The queue <b>builds up for four hours</b> and drains afterwards, if it can hold four hours of messages, which nothing on the page says.", "Annotate the queue with its retention: <b>\"Holds 24h at peak\"</b>. An unbounded worry becomes a known limit, and the person on call knows when to escalate."],
        callout: { kind: "warn", text: "A queue that holds less than the outage lasts does not delay the problem. It deletes it." },
        changes: ["~ Event queue: back up, and filling", "~ Core banking: down; the worker cannot deliver", "+ On the queue: holds 24h at peak"],
        metrics: { user: { v: "still paying", tone: "green" }, notes: 6 },
        focus: ["q", "worker", "bank"],
        scene: (p) => { heal(p); p.ents.q.n = 11; p.ents.q.tags = [{ text: "holds 24h at peak", tone: "green" }, { text: "filling up", tone: "amber" }]; p.ents.bank.state = "dead"; p.ents.bank.tags = [{ text: "down 4 hours", tone: "red" }];
          p.ents.worker.state = "hot"; say(p, "still paying", "green");
          p.flows = [{ route: ["a"], kind: "req", back: "res", bounce: true, rate: 0.45 }, { route: ["d"], kind: "msg", rate: 0.7 }, { route: ["f"], kind: "bad", rate: 0.4, fail: 0.8 }]; return p; },
      },
      {
        short: "Annotations", chapter: "insight", title: "Every fix was an annotation",
        body: ["Everything is working again, and the page now says what happens when it is not. <b>Not one box or arrow was redrawn</b>; they were already right.", "What was missing was <b>a handful of words on the lines</b>: timeouts, retention, what happens when the retries run out. That is the difference between a picture and a document somebody can act on."],
        changes: ["~ Core banking and the queue: back to normal", "~ Six annotations stay on the page"],
        metrics: { user: { v: "paid in about 400 ms", tone: "green" }, notes: 6 },
        focus: DIAGRAM,
        scene: (p) => { heal(p); p.ents.q.n = 4; p.ents.q.tags = [{ text: "holds 24h at peak", tone: "green" }]; say(p, "paid in about 400 ms", "green"); return p; },
      },
      {
        short: "Seven things", chapter: "concept", title: "Seven things most diagrams leave out",
        body: ["Failure behaviour is only the first. In rough order of what leaving them out costs: <b>failure behaviour</b>, sync or not, trust boundaries, data classification, ownership, volume and latency on the hot path, and <b>what is deliberately not shown</b>.", "Each has a cheap way onto the page."],
        table: { head: ["Missing", "How to show it"], rows: [["Trust boundaries", "boundaries as containers, crossings marked: the crossings are the security review"], ["Data classification", "one colour, one meaning: the line a compliance reviewer traces with a finger"], ["Ownership", "a team name in the corner of each box: it decides who is paged"], ["What is not shown", "one line at the bottom: saves twenty minutes in every review"]] },
        changes: ["+ The seven, most costly first"],
        metrics: { user: { v: "paid in about 400 ms", tone: "green" }, notes: 6 },
        focus: ["seven", "api", "fraud", "pdb"],
        scene: (p) => { p.ents.seven = seven(null); return p; },
      },
      {
        short: "Pick", chapter: "technique", title: "Pick what serves the question",
        body: ["<b>You do not need all seven on one page.</b> That is how you get back to sixty boxes. Pick the ones that serve the question at the top.", "A page asking <b>\"what happens when the ledger is down?\"</b> needs failure behaviour, and which calls are synchronous and which asynchronous. Data classification can wait for the page about compliance."],
        changes: ["~ Two of the seven chosen for this question; the rest wait for their own page"],
        metrics: { user: { v: "paid in about 400 ms", tone: "green" }, notes: 6 },
        focus: ["seven", "ask", "api", "fraud", "pdb"],
        scene: (p) => { p.ents.seven = seven([0, 1]); p.ents.ask = { type: "panel", x: -22, y: -24, dx: -300, dy: -60, title: "The question at the top", lines: ["What happens when the ledger is down?"] }; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["The happy path is the diagram <b>nobody needed</b>: people open it to learn what happens when a box is not answering.", "A slow synchronous call with no timeout takes <b>every payment</b> down with it.", "A queue can hide a failure: <b>silence is not success</b>, so say what to alert on.", "Say how long a queue holds: <b>retention shorter than the outage deletes the problem</b>.", "Every fix is an annotation. Of the seven things often missing, <b>pick what serves the question</b>."],
        metrics: { user: { v: "paid in about 400 ms", tone: "green" }, notes: 6 },
        focus: DIAGRAM.concat(["seven"]),
        scene: (p) => { delete p.ents.ask; return p; },
      },
    ],
  };
})();
