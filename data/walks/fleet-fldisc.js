/* Walkthrough on the fleet lab's Discovery tab: a written list of workers goes stale, so workers sign
   themselves into a registry on a lease kept alive by heartbeats. Worker 2 dies without a word and the
   router keeps sending it requests until the lease runs out; worker 5 signs in before it is ready;
   worker 3 drains politely before it goes. */
(window.WALKS = window.WALKS || {})["fleet-fldisc"] = (function () {
  const router = { type: "block", x: -3.5, y: 9, glyph: "route", tint: "orange", s: 1.2, label: "The router" };
  const rack = (i, x, y) => ({ type: "rack", x, y, n: 2, s: 1.1, tint: "violet", label: "Worker " + i, lit: ["ok", "ok"] });
  const w1 = rack(1, -3, -11.5), w2 = rack(2, 3.5, -5), w3 = rack(3, 10, 1.5), w4 = rack(4, 16, 8);
  const w5 = Object.assign(rack(5, 3.5, -5), { tint: "teal" });
  const cfg = { type: "doc", x: 4, y: -17, s: 1.4, lines: 4, label: "Config file", tags: [{ text: "written Monday", tone: "muted" }] };
  /* the registry: one slot per worker, filled while its lease is alive */
  const slot = (t, g) => ({ t, g });
  const reg = (fill) => ({ type: "cells", x: 4, y: -17, n: 5, cols: 5, s: 1.2, glyphs: ["1", "2", "3", "4", "5"], fill, label: "The registry" });
  const g4 = [slot("green", "1"), slot("green", "2"), slot("green", "3"), slot("green", "4"), null];
  const beat = { w: 1, tint: "green", text: "beat" };
  const miss = { w: 1, tint: "red", text: "missed" };
  const lease = (segs, tags) => ({ type: "timeline", x: 12, y: -9, unit: 1.15, segs, label: "Worker 2's lease", tags });
  const weights = (v, tint, tags) => ({ type: "bar", x: 17, y: -5.5, v, max: 40, ghost: true, w: 1.4, h: 36, tint, label: "Worker 5's weights, GB", tags });
  const SIDE = 50; /* tags on the column sit beside a rack, clear of the name above it */
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const links = {
    in: L([-8.5, 15.5], "router"),
    r1: L("router", "w1"), r2: L("router", "w2"), r3: L("router", "w3"), r4: L("router", "w4"),
  };
  const send = (k, extra) => Object.assign({ route: [k], kind: "req", back: "res", bounce: true, rate: 0.45 }, extra);
  const arrive = { route: ["in"], kind: "req", label: "request", rate: 0.6 };
  const heart = (k, label) => ({ route: [k], kind: "ping", label, rate: 0.5, speed: 50 });
  return {
    title: "A list of workers that keeps itself true",
    summary: "Four workers sign themselves into a registry and keep their entries alive with heartbeats. Worker 2 dies without a word while the router keeps sending it requests, until its lease runs out. A new worker signs in before it is ready, and worker 3 drains politely before it goes.",
    plain: "the router can only send requests to workers it knows about. A file listing their addresses goes stale, because workers move, restart and vanish. So each worker writes itself into a shared list, the registry, and keeps renewing its entry, called a lease, or the entry runs out. This walk follows four workers: one dies without a word, a new one signs in while it is still loading, and one leaves politely.",
    reallife: "A waiters' board at a busy restaurant. Each waiter taps in every few minutes. A waiter who walks out without a word stays on the board until their tap is overdue, and the host keeps seating tables for them. A new waiter still changing into uniform is on the board but cannot take a table yet. One who tells the host they are going home gets no new tables and finishes the ones they have.",
    startby: "Press Next to see the written list fail. Then watch the registry's slots, the lights on the workers and the strip of heartbeats when worker 2 dies. Arrow keys work too.",
    terms: [
      ["worker", "one machine running one copy of the model's engine; the fleet has many"],
      ["router", "the piece in front of the workers that decides which one gets each request"],
      ["config file", "a file written by hand, here listing the workers' addresses"],
      ["rescheduled", "moved by the system that runs the machines onto a different machine, with a new address"],
      ["out of memory", "a crash when a program needs more memory than the machine has; the worker restarts"],
      ["registry", "a shared list each worker writes itself into: which model, which role, which address"],
      ["lease", "an entry in the registry that runs out unless the worker renews it in time"],
      ["heartbeat", "the small regular message that renews a lease and says: still here"],
      ["tick", "one beat of the clock in this example; here a lease runs out after three missed ticks"],
      ["health check", "a small request asking a worker whether it is alive"],
      ["KV cache", "a worker's stored memory of what it has already read, kept on its GPU (graphics chip)"],
      ["prefill", "the model reading the whole prompt before it writes anything"],
      ["weights", "the model's learned numbers, which a worker loads into memory before it can answer anyone"],
      ["GB", "gigabyte, a billion bytes; forty of them take minutes to load"],
      ["ready", "loaded, warm and able to serve, not merely running"],
      ["draining", "taking no new requests while finishing the ones already in hand, then leaving"],
      ["pre-emptible machine", "a cheaper machine the cloud provider can take back at short notice, without a goodbye"],
    ],
    metrics: [{ k: "alive", label: "Workers able to serve" }, { k: "sent", label: "Router sends to" }, { k: "fail", label: "Requests failing" }],
    legend: [{ kind: "req", label: "a request" }, { kind: "res", label: "an answer" }, { kind: "ping", label: "a heartbeat" }, { kind: "write", label: "signing in or out" }],
    goals: [
      { text: "Why a written list of workers goes stale", step: 1 },
      { text: "How a lease and heartbeats keep the registry true", step: 3 },
      { text: "Why a dead worker still gets requests for a while, and what checking more often costs", step: 5 },
      { text: "Ready is not the same as alive, and how draining leaves without failures", step: 7 },
    ],
    steps: [
      {
        short: "Stale list", chapter: "problem", title: "A list written down is already out of date",
        body: ["The router reads a <b>config file</b> that lists four workers and their addresses. It was right on Monday.", "Workers do not stay put. Worker 2 has been <b>rescheduled</b> onto another machine, so every request sent to its old address times out."],
        table: { head: ["Why a worker moves", "What happens"], rows: [["Rescheduled", "it starts again on another machine"], ["Out of memory", "it crashes and restarts"], ["Starting up", "it loads forty gigabytes of weights, slowly"], ["Machine taken out of service", "it disappears"]] },
        callout: { kind: "warn", text: "Any file of addresses is a snapshot of a moment that has already passed." },
        metrics: { alive: "3", sent: { v: "4, from the file", tone: "amber" }, fail: { v: "1 in 4", tone: "red" } },
        focus: ["cfg", "router", "w2"],
        scene: { ents: { cfg, router, w1, w2: Object.assign({}, w2, { lit: ["off", "off"], state: "dead", tags: [{ text: "moved to another machine", tone: "red", dx: SIDE, dy: 26 }] }), w3, w4 },
          links: Object.assign({ cf: L("cfg", "router", { via: [[-10, -15.5]], style: "dashed", label: "reads", labelAt: 0.12 }) }, links),
          flows: [arrive, send("r1"), send("r2", { back: null, bounce: false, fail: 0.85, kind: "req" }), send("r3"), send("r4")] },
      },
      {
        short: "Sign in", chapter: "concept", title: "Workers sign themselves in",
        body: ["Throw the file away. Each worker writes itself into a shared <b>registry</b> when it starts: which model it runs, which role it has and which address it answers on.", "Worker 2 signs in from its new machine. The router now reads the registry, so the workers it sends to are the ones that are alive <b>now</b>."],
        changes: ["- The config file", "+ The registry: one slot per worker", "~ Worker 2 signs in at its new address"],
        metrics: { alive: "4", sent: { v: "4, from the registry", tone: "green" }, fail: { v: "none", tone: "green" } },
        focus: ["reg", "w1", "w2", "w3", "w4"],
        scene: (p) => { delete p.ents.cfg; delete p.links.cf;
          p.ents.reg = reg(g4); p.ents.w2 = w2;
          p.links.rr = L("reg", "router", { via: [[-10, -15.5]], style: "dashed", label: "reads", labelAt: 0.12 });
          p.links.h1 = L("w1", "reg", { style: "dashed" }); p.links.h2 = L("w2", "reg", { style: "dashed" }); p.links.h3 = L("w3", "reg", { style: "dashed" }); p.links.h4 = L("w4", "reg", { style: "dashed" });
          p.flows = [arrive, send("r1"), send("r2"), send("r3"), send("r4"), { route: ["h2"], kind: "write", label: "sign in", rate: 0.4 }, { route: ["h1"], kind: "write", rate: 0.3 }, { route: ["h3"], kind: "write", rate: 0.3 }, { route: ["h4"], kind: "write", rate: 0.3 }]; return p; },
      },
      {
        short: "Heartbeats", chapter: "how", title: "Each entry is a lease, kept alive by heartbeats",
        body: ["An entry does not last for ever. It is a <b>lease</b>, and it runs out unless the worker renews it. Each renewal is a <b>heartbeat</b>: a small message every tick that says, still here.", "In this example a lease runs out after <b>three missed ticks</b>. The strip shows worker 2's last four ticks: a heartbeat on every one."],
        callout: { kind: "idea", text: "Stop renewing and the entry expires on its own. Nobody has to remember to take a dead worker off the list." },
        metrics: { alive: "4", sent: { v: "4", tone: "green" }, fail: { v: "none", tone: "green" } },
        focus: ["reg", "lease", "w2"],
        scene: (p) => { p.ents.lease = lease([beat, beat, beat, beat]);
          p.flows = [arrive, send("r1"), send("r3"), send("r4"), send("r2"), heart("h2", "heartbeat"), heart("h1"), heart("h3"), heart("h4")]; return p; },
      },
      {
        short: "Dies quietly", chapter: "problem", title: "Worker 2 dies without a word",
        body: ["Worker 2's machine fails. It sends no goodbye, and its entry stays in the registry until the lease runs out.", "For those ticks the router is <b>confidently wrong</b>. It believes worker 2 is healthy, keeps sending it requests, and each one times out."],
        callout: { kind: "warn", text: "Worse for inference than for a web page: the worker's KV cache dies too, so the retry reads the whole prompt again on another machine." },
        changes: ["- Worker 2, with no goodbye", "~ Its slot: still listed, lease running out", "+ Requests to worker 2 time out"],
        metrics: { alive: "3", sent: { v: "4", tone: "red" }, fail: { v: "1 in 4", tone: "red" } },
        focus: ["router", "w2", "reg", "lease"],
        scene: (p) => { p.ents.w2 = Object.assign({}, w2, { lit: ["bad", "off"], state: "dead", tags: [{ text: "no heartbeat", tone: "red", dx: SIDE, dy: 26 }] });
          p.ents.reg = reg([slot("green", "1"), { t: "amber", g: "2", state: "bad" }, slot("green", "3"), slot("green", "4"), null]);
          p.ents.lease = lease([beat, beat, miss, miss], [{ text: "1 tick left", tone: "red" }]);
          p.links.h2 = L("w2", "reg", { style: "off" });
          p.flows = [arrive, send("r1"), send("r3"), send("r4"), { route: ["r2"], kind: "req", label: "timed out", fail: 0.86, rate: 0.5 }, heart("h1"), heart("h3"), heart("h4")]; return p; },
      },
      {
        short: "Expires", chapter: "tradeoff", title: "The lease runs out, and the gap has a price",
        body: ["After the third missed tick the entry <b>expires</b>. The router stops sending to worker 2, and the list is honest again.", "That gap is the trade. Check more often and fewer requests fail, but every <b>check</b> is work, even when nothing is wrong. The figures are for twenty workers, 2,000 requests a second, and one leaving every five minutes."],
        table: { head: ["Check every", "Sent to a worker that is gone", "Checks"], rows: [["1 second", "0.17%, 3 a second", "20 a second"], ["10 seconds", "1.67%, 33 a second", "2 a second"], ["30 seconds", "5%, 100 a second", "20 every 30 seconds"]] },
        callout: { kind: "idea", text: "The window is a trade, not a bug. Shorten it and you pay in registry traffic." },
        changes: ["- Worker 2's slot: lease expired", "~ The router sends to three workers"],
        metrics: { alive: "3", sent: { v: "3", tone: "green" }, fail: { v: "none", tone: "green" } },
        focus: ["reg", "lease", "router"],
        scene: (p) => { delete p.ents.w2.tags; delete p.links.h2;
          p.ents.reg = reg([slot("green", "1"), null, slot("green", "3"), slot("green", "4"), null]);
          p.ents.lease = lease([beat, beat, miss, miss, miss], [{ text: "expired", tone: "red" }]);
          p.links.r2 = L("router", "w2", { style: "off" });
          p.flows = [arrive, send("r1"), send("r3"), send("r4"), heart("h1"), heart("h3"), heart("h4")]; return p; },
      },
      {
        short: "Not ready", chapter: "problem", title: "Signed in is not the same as ready",
        body: ["A new worker 5 starts and signs in at once. But it is still loading <b>forty gigabytes of weights</b>. Send it a request now and the request sits in a queue behind the load.", "So an entry needs a second word, <b>ready</b>. Until worker 5 says it can serve, the router gives it nothing. Health is not one yes-or-no answer."],
        table: { head: ["Worker's state", "Send it new work?"], rows: [["Signed in, loading weights", "No"], ["Ready", "Yes"], ["Alive, KV cache full", "No"], ["Draining", "No"]] },
        changes: ["+ Worker 5 signs in, loading", "~ Its slot says: not ready"],
        metrics: { alive: "3, and 1 loading", sent: "3", fail: { v: "none", tone: "green" } },
        focus: ["w5", "weights", "reg"],
        scene: (p) => { delete p.ents.lease; delete p.ents.w2; delete p.links.r2;
          p.ents.w5 = Object.assign({}, w5, { lit: ["busy", "busy"], tags: [{ text: "signed in, not ready", tone: "amber", dx: SIDE, dy: 26 }] });
          p.ents.weights = weights(12, "amber", [{ text: "12 of 40", tone: "amber" }]);
          p.ents.reg = reg([slot("green", "1"), null, slot("green", "3"), slot("green", "4"), { t: "amber", g: "5" }]);
          p.links.h5 = L("w5", "reg", { style: "dashed" }); p.links.r5 = L("router", "w5", { style: "off" });
          p.flows = [arrive, send("r1"), send("r3"), send("r4"), heart("h1"), heart("h3"), heart("h4"), heart("h5", "loading")]; return p; },
      },
      {
        short: "Drain", chapter: "solution", title: "Worker 5 is ready; worker 3 leaves politely",
        body: ["Worker 5 finishes loading, says <b>ready</b>, and the router starts sending it requests.", "Worker 3 is due for a routine update. It <b>drains</b>: it tells the registry it is leaving, takes no new requests, finishes the ones it holds, then goes. Nothing fails and no answer is cut off mid-sentence."],
        pair: [{ title: "Dies without warning", text: "Requests fail until the lease runs out." }, { title: "Drains first", text: "Nothing fails. Nobody notices it leave.", tone: "green" }],
        callout: { kind: "tip", text: "Draining beats any check interval. Checks still matter for machines that die without warning, such as pre-emptible machines." },
        changes: ["~ Worker 5: ready, gets requests", "~ Worker 3: draining, no new requests"],
        metrics: { alive: "4", sent: { v: "3", tone: "green" }, fail: { v: "none", tone: "green" } },
        focus: ["w3", "w5", "reg", "router"],
        scene: (p) => { p.ents.w5 = Object.assign({}, w5, { tags: [{ text: "ready", tone: "green", dx: SIDE, dy: 26 }] });
          p.ents.weights = weights(40, "green", [{ text: "40 of 40", tone: "green" }]);
          p.ents.w3 = Object.assign({}, w3, { lit: ["busy", "off"], tags: [{ text: "draining", tone: "amber", dx: SIDE, dy: 26 }] });
          p.ents.reg = reg([slot("green", "1"), null, { t: "slate", g: "3" }, slot("green", "4"), slot("green", "5")]);
          p.links.r5 = L("router", "w5"); p.links.r3 = L("router", "w3", { style: "off" });
          p.flows = [arrive, send("r1"), send("r4"), send("r5"), { route: ["r3"], kind: "res", label: "last answer", reverse: true, rate: 0.3 }, { route: ["h3"], kind: "write", label: "leaving", rate: 0.35 }, heart("h1"), heart("h4"), heart("h5")]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A written list of workers is <b>stale</b> the moment it is saved: workers move, restart and vanish.", "Workers sign into a <b>registry</b>; each entry is a <b>lease</b> kept alive by <b>heartbeats</b>.", "A worker that dies without a word is still sent requests until its lease runs out. Checking more often shrinks that gap and costs checks.", "<b>Ready</b> is not <b>alive</b>: a worker loading weights, or with a full KV cache, gets no new work.", "<b>Draining</b> leaves with nothing failed; checks are for machines that die without warning."],
        metrics: { alive: "4", sent: { v: "3", tone: "green" }, fail: { v: "none", tone: "green" } },
        frame: "all",
      },
    ],
  };
})();
