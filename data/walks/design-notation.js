/* Walkthrough on the Lines & boxes tab: the same seven boxes and six lines throughout. Four conventions go on
   one at a time (direction, solid against dashed, labels, numbers) and a tray of four slots fills with what a
   reader can now work out; then the legend and the remaining conventions. Not one box changes. */
(window.WALKS = window.WALKS || {})["design-notation"] = (function () {
  const blk = (x, y, label, tint, extra) => Object.assign({ type: "block", x, y, label, tint }, extra);
  const base = {
    web: blk(-22, 0, "Web app", "violet"),
    api: blk(-13, -9, "Payments API", "violet", { s: 1.3 }),
    fraud: blk(-4, -18, "Fraud check", "violet"),
    pdb: { type: "db", x: 4, y: -4, label: "Payments DB", tint: "violet" },
    q: { type: "queue", x: -8, y: 8, n: 4, dir: [1, 0], label: "Event queue", tint: "violet" },
    worker: blk(-1, 23, "Settlement worker", "violet"),
    bank: blk(8, 14, "Core banking", "violet"),
  };
  const tray = (k) => ({ type: "cells", x: 16, y: 4, n: 4, cols: 4, s: 1.4, label: "A reader can work out", fill: [0, 1, 2, 3].map((i) => (i < k ? "green" : null)), tags: [{ text: k + " of 4", tone: k === 4 ? "green" : "" }] });
  /* the six lines, as the tab lists them: who, to whom, waits or not, what it carries, its number */
  const E = [["a", "web", "api", true, "HTTPS · payment intent"], ["b", "api", "fraud", true, "gRPC · card + amount"], ["c", "api", "pdb", true, "SQL · write intent"],
    ["d", "api", "q", false, "publish · payment.authorised"], ["e", "worker", "q", false, "subscribe"], ["f", "worker", "bank", true, "SFTP · settlement file"]];
  const AT = { a: 0.5, b: 0.5, c: 0.65, d: 0.65, e: 0.35, f: 0.5 };
  const lines = (o) => { const out = {}; for (const [id, from, to, sync, label] of E) out[id] = Object.assign({ from, to, heads: o.dir ? "end" : "none", style: o.sync && !sync ? "dashed" : "solid" }, o.label ? { label, labelAt: AT[id], labelTone: "muted" } : {}); return out; };
  const steady = [{ route: ["a"], kind: "req", back: "res", bounce: true, rate: 0.45 }, { route: ["c"], kind: "req", back: "res", bounce: true, rate: 0.35 }, { route: ["d"], kind: "msg", rate: 0.4 }, { route: ["f"], kind: "req", back: "res", bounce: true, rate: 0.3 }];
  const scene = (o, k) => ({ ents: Object.assign(JSON.parse(JSON.stringify(base)), { tray: tray(k) }), links: lines(o), flows: o.flows || (o.dir ? steady : []) });
  const ALL = ["web", "api", "fraud", "pdb", "q", "worker", "bank"];
  return {
    title: "Same boxes, four conventions, a story",
    summary: "Seven boxes and six lines that only say these things are connected. Add four conventions, one at a time: arrows point the way the request goes, solid waits and dashed does not, every line labelled, the main route numbered. Not one box changes, and the page becomes a story somebody can act on.",
    plain: "an arrow on a diagram can mean four or five different things, and readers pick one without saying. This walk keeps the same seven boxes and six lines of a payments system and adds one agreed meaning at a time. Watch what a reader can work out grow from nothing to the whole story, without a single box moving.",
    reallife: "Road markings. The same junction with no markings, then with arrows, then with lane directions and destinations. Nothing about the road changed, and everything about your ability to use it did.",
    startby: "Press Next and watch the tray of four slots below the drawing fill, one for each thing a reader can now work out. The boxes never move. Arrow keys work too.",
    terms: [
      ["convention", "an agreed meaning for a symbol on the page, such as what a dashed line means"],
      ["arrow direction", "here, which way the request goes: from the side that starts the conversation"],
      ["synchronous", "the caller waits for the answer before it carries on; drawn as a solid line"],
      ["asynchronous", "the caller hands the work over and carries on without waiting; drawn as a dashed line"],
      ["dependency", "something that has to be there for this to work"],
      ["edge", "a line between two boxes"],
      ["protocol", "the agreed way two things talk: HTTPS for web requests, gRPC for fast calls between services, SQL for databases, SFTP for sending files"],
      ["HTTPS", "the secure protocol web browsers and services use to ask for and send data"],
      ["gRPC", "a fast way for one service to call another directly"],
      ["SQL", "the standard language for asking a database to read or write records"],
      ["SFTP", "a secure way to send whole files from one computer to another"],
      ["payload", "the content carried inside a request or message, such as a payment intent"],
      ["payment intent", "the request to take a payment, before it has been taken"],
      ["publish", "put a message onto a queue for whoever is listening"],
      ["subscribe", "ask a queue for each new message as it arrives"],
      ["payment.authorised", "the name of the message that says a payment was approved"],
      ["API", "a defined way for one system to ask another for something; the payments API is where payment requests arrive"],
      ["DB", "database: the store where an application keeps its records"],
      ["event queue", "a waiting line of messages: one part drops a message in, another picks it up when it can"],
      ["settlement worker", "the program that sends approved payments on to the bank later"],
      ["core banking", "the bank's own main system, where the accounts are kept"],
      ["coupling", "how much one thing has to know about, or wait for, another"],
      ["critical path", "the route through the system that matters most, here a payment from the web app to the bank"],
      ["legend", "the key saying what a line, a colour and a box shape mean on this page"],
      ["vendor icon", "a cloud provider's own picture for one of its services"],
      ["runtime", "while the system is running and serving customers"],
      ["pipeline", "the automatic steps that build, test and release a change"],
    ],
    metrics: [{ k: "read", label: "A reader can work out" }, { k: "boxes", label: "Boxes changed" }],
    legend: [{ kind: "req", label: "a request" }, { kind: "res", label: "a reply" }, { kind: "msg", label: "a message" }, { kind: "slow", label: "a stuck request" }],
    goals: [
      { text: "Why a bare arrow can mean five different things", step: 2 },
      { text: "The one convention to adopt first, and why", step: 4 },
      { text: "What a label and a number add", step: 6 },
      { text: "Why every convention belongs in the legend", step: 7 },
    ],
    steps: [
      {
        short: "Bare lines", chapter: "problem", title: "Six lines between seven boxes",
        body: ["A web app, the payments API, a fraud check, the payments database, an event queue, the settlement worker and core banking, joined by <b>six plain lines</b>.", "A reader can tell that these things are <b>connected</b>, and nothing else: not who starts each conversation, not what waits, not what travels, not the order."],
        callout: { kind: "warn", text: "This is a picture of the fact that things are connected, which almost nobody needed telling." },
        metrics: { read: { v: "nothing yet", tone: "red" }, boxes: 0 },
        scene: scene({}, 0),
      },
      {
        short: "Five meanings", chapter: "concept", title: "One arrow, five meanings",
        body: ["Put a head on a line and you have said something, but nobody agrees what. It might mean a <b>call</b>, a <b>dependency</b>, <b>data flowing</b>, or a deployment. Those are different, and sometimes opposite.", "A database read is a call from the API to the database and a flow of data back. <b>Same two boxes, opposite arrows</b>, both correct."],
        table: { head: ["The arrow means", "When the far end has a bad day"], rows: [["a call that waits", "the caller is slow or down too"], ["a message", "nobody notices; the work piles up"], ["a build or deploy need", "it fails in the pipeline, not at runtime"], ["data flowing", "it depends who pulls and who pushes"], ["ownership or trust", "nothing fails: it is about people"]] },
        callout: { kind: "idea", text: "Identical boxes, identical lines, five incompatible systems. Only the legend tells them apart." },
        metrics: { read: { v: "nothing yet", tone: "red" }, boxes: 0 },
        focus: ["api", "pdb", "web", "q"],
        scene: (p) => { p.links.c = { from: "api", to: "pdb", heads: "end", label: "a call", labelAt: 0.5 }; p.links.c2 = { from: "pdb", to: "api", via: [[-6, -11]], heads: "end", style: "green", label: "the data", labelAt: 0.45 };
          p.flows = [{ route: ["c"], kind: "req", rate: 0.45 }, { route: ["c2"], kind: "res", rate: 0.45 }]; return p; },
      },
      {
        short: "Direction", chapter: "technique", title: "The arrow points the way the request goes",
        body: ["Pick one meaning and write it down. The most useful: <b>the arrow points the way the request goes</b>. Now every line says which side <b>starts the conversation</b>.", "The settlement worker's arrow points at the queue, because the worker asks the queue for work. Which way the data flows will come from the label."],
        changes: ["+ A head on each of the six lines", "~ 1 of 4: who starts each conversation"],
        metrics: { read: "who starts each conversation", boxes: 0 },
        focus: ALL.concat(["tray"]),
        scene: scene({ dir: true }, 1),
      },
      {
        short: "Solid, dashed", chapter: "technique", title: "Solid waits, dashed does not",
        body: ["Draw a call that waits for its answer <b>solid</b>, and a message handed over <b>dashed</b>. The two lines into the queue go dashed.", "Now the failure story shows. A <b>slow fraud check stalls every payment</b>, because each step waits. A slow settlement worker stalls nothing, because a queue sits in between."],
        pair: [{ title: "Solid: calls and waits", text: "Availability multiplies. Three in a row at 99.9% each give 99.7%." }, { title: "Dashed: sends and forgets", text: "The queue absorbs a slow worker. The customer may be told \"done\" before it is." }],
        callout: { kind: "idea", text: "Adopt this one first. It answers \"what happens when this is slow?\", the question behind most incidents." },
        changes: ["~ API → queue and worker → queue: dashed", "~ 2 of 4: what waits, and what a queue absorbs"],
        metrics: { read: "who starts, what waits", boxes: 0 },
        focus: ["web", "api", "fraud", "q", "worker", "tray"],
        scene: (p) => { const s = scene({ dir: true, sync: true }, 2); s.ents.fraud.tags = [{ text: "slow", tone: "red" }]; s.ents.fraud.state = "hot"; s.ents.worker.tags = [{ text: "slow", tone: "amber" }];
          s.flows = [{ route: ["a", "b"], kind: "slow", rate: 0.5, speed: 30, fail: 0.92 }, { route: ["d"], kind: "msg", rate: 0.5 }, { route: ["e"], kind: "req", rate: 0.15, speed: 20 }]; return s; },
      },
      {
        short: "Labels", chapter: "technique", title: "Label every line: what carries it, what is on it",
        body: ["Write on each line <b>the protocol and the payload</b>: \"HTTPS · payment intent\". One label says how it travels, what travels, and roughly how tightly the two boxes are tied.", "With a direction and a label, the database write needs no second arrow: the API starts it, and \"SQL · write intent\" says what goes along it."],
        changes: ["+ A label on each of the six lines", "~ 3 of 4: what travels on each line"],
        metrics: { read: "who starts, what waits, what travels", boxes: 0 },
        focus: ALL.concat(["tray"]),
        scene: scene({ dir: true, sync: true, label: true }, 3),
      },
      {
        short: "Numbers", chapter: "technique", title: "Number the route that matters",
        body: ["Number the steps along the critical path, 1 to 6. The reader follows <b>one, two, three</b> instead of choosing their own way through your lines.", "Four conventions, and the page went from \"these things are connected\" to <b>a story somebody can act on</b>. Not one box changed."],
        changes: ["+ Step numbers 1 to 6 along the payment's route", "~ 4 of 4: the order things happen in"],
        metrics: { read: { v: "the whole story", tone: "green" }, boxes: 0 },
        focus: ALL.concat(["tray"]),
        scene: (p) => { const s = scene({ dir: true, sync: true }, 4); const n = { api: "1", fraud: "2", pdb: "3", q: "4", worker: "5", bank: "6" };
          for (const id in n) s.ents[id].tags = [{ text: "step " + n[id], tone: "violet" }];
          s.flows = [{ route: ["a"], kind: "req", label: "1", rate: 0.3 }, { route: ["b"], kind: "req", label: "2", rate: 0.3 }, { route: ["c"], kind: "req", label: "3", rate: 0.3 }, { route: ["d"], kind: "msg", label: "4", rate: 0.3 }, { route: ["e"], kind: "req", label: "5", rate: 0.3 }, { route: ["f"], kind: "req", label: "6", rate: 0.3 }]; return s; },
      },
      {
        short: "Legend", chapter: "insight", title: "Write it in the legend, then four more",
        body: ["None of this is a standard. There is <b>no universal meaning for a dashed line</b>, so the page says what its lines mean, in a <b>legend</b> in one corner.", "Four more conventions earn their ink. Here the two things we do not build, the fraud check and core banking, take a <b>different shape</b>, and colour now means one thing only: ours or not."],
        table: { head: ["Convention", "What it buys"], rows: [["Bought things, a different shape", "you see what you control"], ["Boundaries as boxes, not colours", "nesting is clear, even printed in grey"], ["Colour for one thing only", "a colour with two meanings has none"], ["Vendor icons as decoration only", "the label is the information"]] },
        changes: ["+ The legend, in a corner", "~ Fraud check and core banking: a different shape"],
        metrics: { read: { v: "the whole story", tone: "green" }, boxes: "0, two reshaped" },
        focus: ["legend", "fraud", "bank", "api", "worker"],
        scene: (p) => { const s = scene({ dir: true, sync: true }, 4);
          s.ents.fraud = { type: "rack", x: -4, y: -18, n: 2, lit: ["ok", "ok"], label: "Fraud check", tint: "slate", tags: [{ text: "bought", tone: "muted" }] };
          s.ents.bank = { type: "rack", x: 8, y: 14, n: 2, lit: ["ok", "ok"], label: "Core banking", tint: "slate", tags: [{ text: "not ours", tone: "muted" }] };
          s.ents.legend = { type: "panel", x: -4, y: -18, dx: -95, dy: -160, title: "Legend", lines: ["arrow: the way the request goes", "solid: calls and waits", "dashed: sends and forgets", "violet: ours", "grey: not ours"] }; return s; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A bare arrow means <b>five different things</b>, and every reader picks one without saying.", "<b>Direction</b>: the arrow points the way the request goes.", "<b>Solid waits, dashed does not</b>: adopt this one first; it shows the failure story.", "<b>Label</b> each line with protocol and payload, and <b>number</b> the main route.", "Say it all in the <b>legend</b>: there is no standard to fall back on."],
        metrics: { read: { v: "the whole story", tone: "green" }, boxes: "0, two reshaped" },
        focus: ALL.concat(["legend", "tray"]),
      },
    ],
  };
})();
