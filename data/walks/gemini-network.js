/* Walkthrough on the Gemini Enterprise lab's Networking tab: an easy question gets through, a hard one
   needs 96 seconds and the firewall hangs up at 30. Raise the timeouts, keep streaming on, then draw a
   perimeter around the services and check every request at the door. */
(window.WALKS = window.WALKS || {})["gemini-network"] = (function () {
  const emp = { type: "person", x: -19, y: 2, s: 1.3, tint: "sand", label: "Employee" };
  const fw = { type: "rack", x: -11, y: 1, s: 1.2, n: 3, tint: "slate", label: "Firewall" };
  const lb = { type: "rack", x: -3, y: 0, s: 1.2, n: 3, tint: "blue", label: "Load balancer" };
  const model = { type: "chip", x: 11, y: -1, s: 1.45, glyph: "Gemini", tint: "violet", label: "Gemini Enterprise" };
  const need = (v, tone) => ({ type: "bar", x: -14, y: -11, v, max: 300, h: 60, w: 1.4, ghost: true, tint: tone === "red" ? "red" : "teal", label: "Answer needs", tags: [{ text: v + " s", tone: tone || "" }] });
  const limit = (v, text, tone) => ({ type: "bar", x: -6, y: -13, v, max: 300, h: 60, w: 1.4, ghost: true, tint: tone === "green" ? "green" : "amber", label: "Timeout allows", tags: [{ text, tone: tone || "amber" }] });
  const logs = { type: "doc", x: -15, y: 11, s: 1.1, pile: 2, lines: 5, label: "App logs" };
  const chunks = (on) => ({ type: "timeline", x: 4, y: 12, s: 1.05, unit: 1.15, label: on ? "The answer, streamed" : "The answer, not streamed",
    segs: on ? [{ w: 1, tint: "green", text: "2 s" }, { w: 1, tint: "green" }, { w: 1, tint: "green" }, { w: 1, tint: "green" }, { w: 1, tint: "green" }, { w: 1, tint: "green" }, { w: 1, tint: "green" }, { w: 1, tint: "green", text: "96 s" }]
      : [{ w: 7, tint: "slate", text: "silence" }, { w: 1, tint: "green", text: "96 s" }] });
  const zone = { type: "zone", x: 5, y: -12, w: 18, d: 19, tint: "violet", label: "VPC Service Controls perimeter", labelAt: "back" };
  const store = { type: "db", x: 13, y: -9, s: 1.0, tint: "teal", label: "Storage" };
  const wh = { type: "db", x: 19, y: 2, s: 1.0, tint: "teal", label: "Warehouse" };
  const gate = { type: "block", x: 4, y: 0, s: 0.95, glyph: "check", tint: "amber", label: "Context-Aware Access" };
  const odd = { type: "device", x: -3, y: 12, s: 0.9, screen: "rose", label: "Jailbroken laptop" };
  const outside = { type: "db", x: 27, y: -14, s: 0.9, tint: "rose", label: "Unapproved network" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const T = (text, tone) => ({ text, tone });
  const path = { a: L("emp", "fw"), b: L("fw", "lb"), c: L("lb", "model") };
  const ok3 = ["ok", "ok", "ok"];
  return {
    title: "Thirty seconds, a hard question, and a fence",
    summary: "An easy question gets through. A hard one needs 96 seconds, and a firewall tuned to 30 hangs up mid-answer. Raise the timeouts, keep streaming on, then put a perimeter around the services and check every request at the door.",
    plain: "office firewalls and load balancers have long assumed that a request taking more than about thirty seconds has gone wrong, and drop it. A model reasoning over long documents routinely takes longer. This walk sends an easy question and a hard one through the network, fixes the cut-off, and then adds the two controls that decide what may leave and who may come in.",
    reallife: "A car park barrier that drops after thirty seconds. Fine for cars driving straight through. A lorry that needs longer gets the barrier on its roof, unless someone holds it open for exactly the vehicles that need it.",
    startby: "Press Next to send the easy question. Watch the two bars at the back: what the answer needs, and what the network allows. Arrow keys work too.",
    terms: [
      ["firewall", "network equipment that decides which traffic may pass, and drops what it thinks is broken"],
      ["load balancer", "network equipment that spreads requests across servers"],
      ["backend timeout", "how long the network equipment waits before assuming something is broken"],
      ["timeout", "the time limit after which a waiting connection is dropped"],
      ["streaming", "sending the answer a piece at a time instead of all at the end"],
      ["chunk", "one piece of a streamed answer"],
      ["rack", "a cabinet of network equipment; its lights show whether each unit is healthy"],
      ["app logs", "the application's own record of what happened; here it shows nothing wrong"],
      ["VPC Service Controls", "a virtual fence drawn around the managed services, so data cannot leave for networks you have not approved"],
      ["perimeter", "the boundary that fence draws"],
      ["managed service", "one the cloud provider runs, patches and gets paged for"],
      ["Context-Aware Access", "a check at the moment of each request: device health, location and other live signals, not just who you are"],
      ["zero trust", "trust nothing by default; check every request"],
      ["jailbroken", "a device whose built-in protections have been removed"],
      ["credential", "a password or key that proves who you are"],
      ["warehouse", "a store for asking questions across huge amounts of history"],
    ],
    metrics: [{ k: "needs", label: "Answer needs" }, { k: "allows", label: "Timeout allows" }, { k: "stream", label: "Streaming" }, { k: "result", label: "Result" }],
    legend: [{ kind: "req", label: "a question" }, { kind: "res", label: "the answer" }, { kind: "bad", label: "dropped or refused" }],
    goals: [
      { text: "Why hard questions fail and easy ones do not", step: 2 },
      { text: "Why the fault is so hard to find", step: 3 },
      { text: "The two fixes: longer timeouts, and streaming kept on", step: 5 },
      { text: "The fence, and the check at the door", step: 7 },
    ],
    steps: [
      {
        short: "Easy", chapter: "concept", title: "An easy question gets through",
        body: ["\"What is our holiday policy?\" The model needs about <b>6 seconds</b>. On its way it passes a <b>firewall</b> and a <b>load balancer</b>, both tuned for years to drop anything slower than about <b>30 seconds</b>.", "Six is well under thirty. The answer arrives, and nobody thinks about the network."],
        metrics: { needs: "6 s", allows: "30 s", stream: { v: "off", tone: "amber" }, result: { v: "delivered", tone: "green" } },
        focus: ["emp", "fw", "lb", "model", "need", "limit"],
        scene: {
          ents: { emp, fw: Object.assign({}, fw, { lit: ok3 }), lb: Object.assign({}, lb, { lit: ok3 }), model, need: need(6), limit: limit(30, "30 s") },
          links: path,
          flows: [{ route: ["a", "b", "c"], kind: "req", label: "holiday policy?", back: "res", backLabel: "answer", bounce: true, rate: 0.25, speed: 70 }],
        },
      },
      {
        short: "Hard", chapter: "problem", title: "A hard question, cut off at thirty seconds",
        body: ["\"Compare the last four supplier contracts and list the differences.\" The model needs about <b>96 seconds</b>. Streaming has been switched off to simplify a proxy, so nothing comes back until the end.", "To the firewall, the line looks silent and broken. At 30 seconds it <b>drops the connection</b>, mid-answer, and the employee sees an error."],
        changes: ["~ Answer needs: 6 s → 96 s", "- The connection, dropped at 30 s"],
        metrics: { needs: { v: "96 s", tone: "red" }, allows: "30 s", stream: { v: "off", tone: "amber" }, result: { v: "error", tone: "red" } },
        focus: ["fw", "lb", "need", "limit", "chunks"],
        scene: (s) => {
          s.ents.need = need(96, "red");
          s.ents.fw = Object.assign({}, fw, { state: "hot", lit: ["bad", "ok", "ok"], tags: [T("drops at 30 s", "red")] });
          s.ents.chunks = Object.assign(chunks(false), { tags: [T("nothing for 96 s", "red")] });
          s.flows = [{ route: ["a"], kind: "req", label: "4 contracts?", fail: 0.8, rate: 0.3, speed: 45 }];
          return s;
        },
      },
      {
        short: "Hard to see", chapter: "insight", title: "Short questions work, so nobody suspects the clock",
        body: ["It fails <b>selectively</b>: short questions work, and the hard ones people loved in the demo fail. So the first guess is always something about hard questions.", "Nothing in the <b>app logs</b> is wrong. The model is fine. A piece of network equipment is behaving <b>exactly as configured</b>."],
        table: { head: ["Question", "Needs", "Through a 30 s timeout"], rows: [["holiday policy", "6 s", "delivered"], ["summarise the board pack", "34 s", "cut off"], ["compare four contracts", "96 s", "cut off"]] },
        metrics: { needs: { v: "96 s", tone: "red" }, allows: "30 s", stream: { v: "off", tone: "amber" }, result: { v: "error", tone: "red" } },
        focus: ["logs", "fw", "emp"],
        scene: (s) => {
          s.ents.logs = Object.assign({}, logs, { tags: [T("nothing wrong here", "green")] });
          s.ents.chunks.tags = [];
          s.ents.fw.tags = [T("working as configured", "amber")];
          s.links.l = L("lb", "logs", { style: "dashed" });
          s.flows = [{ route: ["a"], kind: "req", fail: 0.8, rate: 0.3, speed: 45 }, { route: ["l"], kind: "write", rate: 0.3 }];
          return s;
        },
      },
      {
        short: "Raise it", chapter: "solution", title: "Raise the timeout on every box in the path",
        body: ["The fix is unglamorous: raise the <b>backend timeouts</b> to about <b>three to five minutes</b>, on every load balancer and firewall between the employee and the model.", "Now 96 seconds sits well inside the limit. The hard question gets its answer."],
        callout: { kind: "tip", text: "Every box in the path. One forgotten firewall still hangs up at thirty seconds." },
        changes: ["~ Timeout: 30 s → 3 to 5 minutes, on every box"],
        metrics: { needs: "96 s", allows: { v: "3 to 5 min", tone: "green" }, stream: { v: "off", tone: "amber" }, result: { v: "delivered", tone: "green" } },
        focus: ["need", "limit", "fw", "lb"],
        scene: (s) => {
          delete s.ents.logs; delete s.links.l;
          s.ents.need = need(96);
          s.ents.limit = limit(300, "3 to 5 min", "green");
          s.ents.fw = Object.assign({}, fw, { lit: ok3, tags: [T("5 min", "green")] });
          s.ents.lb = Object.assign({}, lb, { lit: ok3, tags: [T("5 min", "green")] });
          s.flows = [{ route: ["a", "b", "c"], kind: "req", label: "4 contracts?", back: "res", backLabel: "answer", bounce: true, rate: 0.25, speed: 60 }];
          return s;
        },
      },
      {
        short: "Streaming", chapter: "technique", title: "Keep streaming on",
        body: ["Turn <b>streaming</b> back on. The first piece of the answer arrives in about 2 seconds, and more pieces follow as the model writes. Every <b>chunk</b> resets the idle timer in the boxes on the way.", "The employee reads as it arrives, so a forty-second answer feels fine, and the network sees a line that is clearly alive."],
        pair: [{ title: "Streaming off", text: "Silence for the whole answer. Every box sees an idle line." }, { title: "Streaming on", text: "A chunk every few seconds. The line is visibly alive.", tone: "green" }],
        callout: { kind: "warn", text: "Do not switch streaming off to simplify a proxy. You lose the thing that keeps long answers alive." },
        changes: ["~ Streaming: off → on", "+ First chunk after about 2 s"],
        metrics: { needs: "96 s", allows: { v: "3 to 5 min", tone: "green" }, stream: { v: "on", tone: "green" }, result: { v: "delivered as it is written", tone: "green" } },
        focus: ["chunks", "emp", "fw", "lb"],
        scene: (s) => {
          s.ents.fw.tags = []; s.ents.lb.tags = [];
          s.ents.chunks = chunks(true);
          s.links.r1 = L("model", "lb", { heads: "none" }); s.links.r2 = L("lb", "fw", { heads: "none" }); s.links.r3 = L("fw", "emp", { heads: "none" });
          s.flows = [{ route: ["r1", "r2", "r3"], kind: "res", label: "chunk", rate: 0.8, speed: 70, max: 4 }];
          return s;
        },
      },
      {
        short: "The fence", chapter: "concept", title: "A fence around the services",
        body: ["Now the boundary. <b>VPC Service Controls</b> draws a <b>perimeter</b> around the managed services: Gemini Enterprise, and the storage and warehouses it is connected to.", "Data cannot leave the perimeter for a network you have not approved, even when someone uses a valid credential from somewhere they should not be."],
        changes: ["+ A perimeter around the model and the data", "- Data leaving for an unapproved network: stopped"],
        metrics: { needs: "96 s", allows: { v: "3 to 5 min", tone: "green" }, stream: { v: "on", tone: "green" }, result: { v: "data stays inside", tone: "green" } },
        focus: ["zone", "model", "store", "wh", "outside"],
        scene: (s) => {
          delete s.ents.chunks; delete s.ents.need; delete s.ents.limit;
          s.ents.zone = zone; s.ents.store = store; s.ents.wh = wh;
          s.ents.outside = Object.assign({}, outside, { tags: [T("not approved", "red")] });
          s.links.s1 = L("model", "store", { heads: "none" }); s.links.s2 = L("model", "wh", { heads: "none" });
          s.links.x = L("store", "outside", { style: "red" });
          delete s.links.r1; delete s.links.r2; delete s.links.r3;
          s.flows = [{ route: ["x"], kind: "bad", label: "copy out", fail: 0.55, rate: 0.35 }, { route: ["a", "b", "c"], kind: "req", back: "res", bounce: true, rate: 0.25, speed: 70 }];
          return s;
        },
      },
      {
        short: "The door", chapter: "technique", title: "A check at the door, on every request",
        body: ["<b>Context-Aware Access</b> is checked at the moment of each request: device health, location and other live signals, not only who the person is.", "A correct password on a <b>jailbroken laptop</b> in an unexpected country is turned away. The employee on a healthy laptop walks in."],
        table: { head: ["Control", "Stops"], rows: [["VPC Service Controls", "data leaving the perimeter"], ["Context-Aware Access", "a right password on a wrong device or place"], ["Timeouts of 3 to 5 min", "your own network cutting answers off"], ["Streaming", "silence that looks like a fault"]] },
        changes: ["+ Context-Aware Access at the perimeter", "- A jailbroken laptop: refused"],
        metrics: { needs: "96 s", allows: { v: "3 to 5 min", tone: "green" }, stream: { v: "on", tone: "green" }, result: { v: "checked at the door", tone: "green" } },
        focus: ["gate", "odd", "lb", "model"],
        scene: (s) => {
          s.ents.outside.tags = [];
          s.ents.gate = Object.assign({}, gate, { tags: [T("device, place, signals", "amber")] });
          s.ents.odd = Object.assign({}, odd, { tags: [T("right password", "red")] });
          s.links.c = L("lb", "gate"); s.links.g = L("gate", "model");
          s.links.o = L("odd", "gate", { style: "red" });
          s.flows = [{ route: ["o"], kind: "bad", label: "sign in", fail: 0.92, rate: 0.35 }, { route: ["a", "b", "c", "g"], kind: "req", back: "res", bounce: true, rate: 0.25, speed: 70 }];
          return s;
        },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Old <b>30-second timeouts</b> drop answers that take longer, and AI answers routinely do.", "It fails only on hard questions, and the app logs look clean. Suspect the clock.", "Raise <b>backend timeouts</b> to three to five minutes on every load balancer and firewall.", "Keep <b>streaming</b> on: each chunk keeps the line alive and the wait bearable.", "<b>VPC Service Controls</b> keeps data inside; <b>Context-Aware Access</b> checks each request at the door."],
        metrics: { needs: "96 s", allows: { v: "3 to 5 min", tone: "green" }, stream: { v: "on", tone: "green" }, result: { v: "delivered", tone: "green" } },
        frame: "all",
        scene: (s) => { s.ents.gate.tags = []; s.ents.odd.tags = []; s.ents.outside.tags = []; return s; },
      },
    ],
  };
})();
