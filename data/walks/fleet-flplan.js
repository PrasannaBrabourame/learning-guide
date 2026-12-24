/* Walkthrough on the fleet lab's Planner & autoscaling tab: a planner sizes the fleet through a day
   of 24 ticks with a lunchtime rush, and new machines take 4 ticks to serve. Set to react hard it
   over-orders and swings; at the top of moderate it settles; on GPU utilisation it keeps growing.
   Every figure is the tab's own simulation. */
(window.WALKS = window.WALKS || {})["fleet-flplan"] = (function () {
  /* the tab's day, tick by tick, as first-token colours: G under 200 ms, A under 400, R over */
  const DAY = { agg: "GGGGAARRRRRGGGGRAAAGGGGG", mod: "GGGGAARRRRRRGGGGGAAGGGGG", gpu: "GGGGGGGARRRAGGGGGGGGGGGG" };
  const TINT = { G: "green", A: "amber", R: "red" };
  const strip = (day, tick) => ({ type: "timeline", x: 3, y: 10, unit: 0.55, label: "First token, tick by tick",
    segs: Array.from({ length: 24 }, (_, i) => ({ w: 1, tint: i < tick ? TINT[DAY[day][i]] : null })) });
  const users = (n) => ({ type: "crowd", x: -13, y: 3, n, label: "Users" });
  const queue = (n) => (n ? { type: "queue", x: -6.5, y: 3, n, dir: [1, 0], s: 0.8, tint: "violet", label: "Waiting requests" }
    : { type: "queue", x: -6.5, y: 3, n: 1, dir: [1, 0], s: 0.8, tint: "violet", state: "dim", label: "Waiting requests" });
  /* one slot per machine: teal busy, red needed but missing, amber running but idle */
  const fleet = (tick, run, need, tag) => {
    const busy = Math.min(run, need), fill = [];
    for (let i = 0; i < 24; i++) fill.push(i < busy ? "teal" : i < need ? { t: "red", state: "bad" } : i < run ? "amber" : null);
    return { type: "cells", x: 2.5, y: 3, n: 24, cols: 6, s: 1.0, fill, label: "The fleet at tick " + tick, tags: tag ? [Object.assign({ dx: 64, dy: 16 }, tag)] : null };
  };
  const planner = (tag) => ({ type: "block", x: -6, y: -8.5, glyph: "±", tint: "orange", s: 0.8, label: "The planner", tags: tag ? [{ text: tag, tone: "muted" }] : null });
  const orders = (pile, text, tone) => ({ type: "doc", x: 2.5, y: -9.5, s: 0.95, pile, lines: 3, label: "On order", tags: [{ text, tone }] });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const sigQ = L("queue", "planner", { label: "queue depth", labelAt: 0.5, style: "dashed" });
  const base = { in: L("users", "queue"), serve: L("queue", "fleet"), sig: sigQ };
  const ordering = { ord: L("planner", "orders", { label: "orders" }), arr: L("orders", "fleet", { label: "serve 4 ticks later", labelAt: 0.5, style: "dashed" }) };
  const reqs = (r) => ({ route: ["in", "serve"], kind: "req", rate: r });
  const reading = { route: ["sig"], kind: "ping", rate: 0.35 };
  return {
    title: "A loop that chases the lunch rush",
    summary: "A planner adds and removes machines through a day with a lunchtime rush. New machines take 4 ticks to serve, so a loop that reacts hard over-orders and swings. Tune it down, measure what users feel, and keep headroom for the spikes.",
    plain: "a fleet needs something that adds machines when traffic rises and removes them when it falls. That something is a control loop, and it has one awkward property. A new machine takes minutes to start serving, because it has to load the model first. So the loop always acts on old news. This walk follows one day with a lunchtime rush and watches the loop chase it, swing, settle, and then go wrong on the wrong signal.",
    reallife: "A café orders bread from a bakery that delivers four hours later. Order more every time the shelf looks bare, and you are buried in loaves by teatime. Cancel it all, and the shelf is bare again by dinner. The calm café bakes extra before the lunch rush it knows is coming.",
    startby: "Press Next to meet the planner, then watch the tray of machines and the strip of first-token times as the day goes on. Arrow keys work too.",
    terms: [
      ["planner", "the piece that decides how many machines the fleet should have"],
      ["autoscaling", "adding and removing machines automatically as the load changes"],
      ["control loop", "measure a signal, compare it with a target, act, wait, repeat"],
      ["signal", "the number the loop measures"],
      ["queue depth", "how many requests are waiting for a machine"],
      ["tick", "one beat of the planner's clock; the day here has 24"],
      ["lag", "the delay between deciding to add capacity and it serving traffic"],
      ["worker", "one machine running one copy of the model"],
      ["weights", "the model's learned numbers, tens of gigabytes, loaded before a worker can serve"],
      ["first token", "time to first token: how long until the answer starts to appear"],
      ["ms", "millisecond, a thousandth of a second"],
      ["target", "the goal the loop steers for; here the first token within 400 ms"],
      ["reaction strength", "how big a change the loop makes for a given miss; gentle, moderate or aggressive"],
      ["oscillation", "repeatedly over-correcting, so the fleet swings up and down"],
      ["direction change", "the fleet switching from growing to shrinking, or back"],
      ["cooldown", "a minimum wait before acting again"],
      ["GPU", "the graphics chip a model runs on"],
      ["GPU utilisation", "how busy the chip looks; it reads high whenever any work is loaded on it"],
      ["decode", "the model writing its answer, one token at a time"],
      ["memory-bound", "held back by how fast the chip reads its memory, not by its arithmetic"],
      ["machine-ticks", "one machine running for one tick; the day's bill"],
      ["headroom", "spare machines kept running for surprises"],
      ["pre-warm", "start machines and load their weights before a peak you know is coming"],
    ],
    metrics: [{ k: "tick", label: "Tick" }, { k: "run", label: "Machines running" }, { k: "ttft", label: "First token" }, { k: "over", label: "Ticks over 400 ms" }],
    legend: [{ kind: "req", label: "a request" }, { kind: "ping", label: "a reading of the signal" }, { kind: "msg", label: "an order for machines" }],
    goals: [
      { text: "What a control loop does, and why the lag matters", step: 2 },
      { text: "How reacting hard turns into oscillation", step: 4 },
      { text: "How reaction strength and cooldown calm it", step: 5 },
      { text: "Why the signal matters more than the tuning", step: 6 },
      { text: "Why fleets keep headroom for spikes", step: 7 },
    ],
    steps: [
      {
        short: "The loop", chapter: "concept", title: "A loop that sizes the fleet",
        body: ["Something has to decide the fleet is too small and add to it. That something is a <b>control loop</b>: measure a signal, compare it with a target, change capacity, wait, measure again.", "This <b>planner</b> measures the <b>queue</b> of waiting requests. At tick 2 it is empty, and 2 machines carry the quiet morning."],
        table: { head: ["Loop step", "This planner"], rows: [["Measure", "how many requests wait"], ["Compare", "with its target"], ["Act", "order or remove machines"], ["Wait", "then measure again"]] },
        metrics: { tick: "2 of 24", run: "2", ttft: { v: "90 ms", tone: "green" }, over: "0" },
        focus: ["users", "queue", "fleet", "planner"],
        scene: { ents: { users: users(2), queue: queue(0), fleet: fleet(2, 2, 2), planner: planner() }, links: Object.assign({}, base), flows: [reqs(0.3), reading] },
      },
      {
        short: "The rush", chapter: "problem", title: "Lunch begins, and new machines are 4 ticks away",
        body: ["At tick 7 the lunch rush starts. The load needs <b>5 machines</b> and 2 are running, so requests queue and the first token takes 407 ms.", "The planner, set to react hard, orders 6 more. A new worker needs a machine, its software and tens of gigabytes of weights, so they serve from <b>tick 11</b>. That delay is the <b>lag</b>."],
        changes: ["+ A queue of waiting requests", "+ An order: 6 machines, serving at tick 11", "+ A strip of first-token times, tick by tick"],
        metrics: { tick: "7 of 24", run: "2", ttft: { v: "407 ms", tone: "red" }, over: "1" },
        focus: ["queue", "fleet", "orders", "planner", "strip"],
        scene: (p) => { p.ents.users = users(4); p.ents.queue = queue(3); p.ents.fleet = fleet(7, 2, 5, { text: "3 short", tone: "red" });
          p.ents.planner = planner("order 6"); p.ents.orders = orders(1, "6, serving at tick 11", "amber"); p.ents.strip = strip("agg", 7);
          Object.assign(p.links, ordering); p.flows = [reqs(0.6), reading, { route: ["ord"], kind: "msg", label: "+6", rate: 0.4 }]; return p; },
      },
      {
        short: "Old news", chapter: "problem", title: "Acting on old news",
        body: ["Ticks 8, 9 and 10 look just as bad, because nothing ordered has arrived. So the loop orders 6 more each tick: <b>24 machines</b> on order, 2 serving.", "The loop is acting on information that is <b>already old</b>, and its actions land 4 ticks later. The first token now takes 1,331 ms."],
        changes: ["~ On order: 6 → 24 machines", "~ Queue: longer", "~ First token: 407 → 1,331 ms"],
        metrics: { tick: "10 of 24", run: "2", ttft: { v: "1,331 ms", tone: "red" }, over: "4" },
        focus: ["queue", "fleet", "orders", "planner", "strip"],
        scene: (p) => { p.ents.users = users(5); p.ents.queue = queue(8); p.ents.fleet = fleet(10, 2, 14, { text: "12 short", tone: "red" });
          p.ents.orders = orders(4, "24 on order", "red"); p.ents.strip = strip("agg", 10);
          p.flows = [reqs(0.9), reading, { route: ["ord"], kind: "msg", label: "+6", rate: 0.7 }]; return p; },
      },
      {
        short: "Swings", chapter: "problem", title: "Over-correct, then over-correct back",
        body: ["From tick 11 the orders land and the queue empties, so the loop removes machines just as hard. At tick 16 it is down to 2 while the load needs 5, and the first token is <b>over 400 ms</b> again.", "It orders 6 more, which arrive at tick 20, when the load needs 2.5. Four direction changes in a day is <b>oscillation</b>."],
        callout: { kind: "warn", text: "The signal is already stale and the lag is 4 ticks, so every correction lands after the thing it was correcting." },
        changes: ["- The orders: all landed", "~ Fleet: 8 running, 5 of them idle", "~ Strip: a second red tick, at 16"],
        metrics: { tick: "20 of 24", run: "8", ttft: { v: "90 ms", tone: "green" }, over: "6" },
        focus: ["fleet", "strip", "planner"],
        scene: (p) => { delete p.ents.orders; delete p.links.ord; delete p.links.arr; p.ents.users = users(2); p.ents.queue = queue(0);
          p.ents.fleet = fleet(20, 8, 3, { text: "5 idle", tone: "amber" }); p.ents.planner = planner("4 direction changes"); p.ents.strip = strip("agg", 20);
          p.flows = [reqs(0.3), reading]; return p; },
      },
      {
        short: "Calmer", chapter: "solution", title: "React less, and the swing goes",
        body: ["Turn the reaction down to the top of <b>moderate</b>. The fleet reaches 14 at tick 13 and steps down without swinging back: 2 direction changes, 6 ticks over 400 ms.", "Too gentle is close to having no loop at all. A <b>cooldown</b>, a minimum wait before acting again, also stops the swing."],
        table: { head: ["Setting", "Direction changes", "Ticks over 400 ms"], rows: [["Gentle, all the way down", "2", "7 of 24"], ["Moderate, at its top", "2", "6 of 24"], ["Aggressive, all the way up", "4", "6 of 24"], ["Aggressive, cooldown 3 ticks", "2", "7 of 24"]] },
        metrics: { tick: "13 of 24", run: "14", ttft: { v: "90 ms", tone: "green" }, over: "6" },
        focus: ["fleet", "strip", "planner"],
        scene: (p) => { p.ents.users = users(4); p.ents.fleet = fleet(13, 14, 12, { text: "2 idle", tone: "amber" }); p.ents.planner = planner("moderate");
          p.ents.strip = strip("mod", 13); p.flows = [reqs(0.7), reading]; return p; },
      },
      {
        short: "Wrong signal", chapter: "problem", title: "Scale on GPU utilisation, and the fleet keeps growing",
        body: ["Keep the default reaction but measure <b>GPU utilisation</b>. It reads high whenever any work is on the chip, even while a memory-bound decode does little useful work.", "It saturates early and does not fall when the queue drains. At tick 17 the fleet is <b>21 machines</b> for a load that 5 could carry. The day buys 291 machine-ticks against 82 on queue depth."],
        pair: [{ title: "Queue depth", text: "Falls when the queue drains; tracks what users feel.", tone: "green" }, { title: "GPU utilisation", text: "Noisy, saturates early, stays high after the spike." }],
        changes: ["~ Signal: queue depth → GPU utilisation", "~ Fleet: 21 running, 16 of them idle"],
        metrics: { tick: "17 of 24", run: { v: "21", tone: "red" }, ttft: { v: "90 ms", tone: "green" }, over: "3" },
        focus: ["fleet", "planner", "strip"],
        scene: (p) => { p.links.sig = L("fleet", "planner", { label: "GPU utilisation", labelAt: 0.5, style: "dashed" }); p.ents.users = users(3);
          p.ents.fleet = fleet(17, 21, 5, { text: "16 idle", tone: "red" }); p.ents.planner = planner("still adding"); p.ents.strip = strip("gpu", 17);
          p.flows = [reqs(0.5), reading]; return p; },
      },
      {
        short: "Headroom", chapter: "insight", title: "The lag cannot be tuned away",
        body: ["Loading weights takes minutes, and no setting changes that. So fleets keep <b>headroom</b> and <b>pre-warm</b> machines ahead of peaks they know are coming, like lunch.", "Back on queue depth, the loop handles slow drift through the day. It is <b>not for spikes</b>."],
        pair: [{ title: "The loop", text: "Follows slow drift, on a signal users feel.", tone: "green" }, { title: "Headroom and pre-warming", text: "Catch the spikes you can see coming.", tone: "green" }],
        changes: ["~ Signal: back to queue depth", "+ Machines warmed before the rush", "- The day's strip"],
        metrics: { tick: "7 of 24", run: null, ttft: null, over: null },
        focus: ["fleet", "planner", "queue", "users"],
        scene: (p) => { delete p.ents.strip; p.links.sig = sigQ; p.ents.users = users(4); p.ents.queue = queue(0);
          p.ents.fleet = fleet(7, 9, 5, { text: "headroom", tone: "amber" }); p.ents.planner = planner("pre-warm before lunch");
          p.flows = [reqs(0.6), reading]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A planner is a <b>control loop</b>: measure, compare with a target, act, wait, repeat.", "New machines take <b>4 ticks</b> to serve, so the loop always acts on old news.", "React too hard and it <b>oscillates</b>; too gently and it is close to no loop at all.", "Scale on <b>queue depth</b> or first-token time, things users feel, not GPU utilisation.", "The lag cannot be tuned away: keep <b>headroom</b> and pre-warm for known peaks."],
        metrics: { tick: "24 of 24", run: "2", ttft: { v: "90 ms", tone: "green" }, over: "6" },
        frame: "all",
        scene: (p) => { p.ents.users = users(2); p.ents.fleet = fleet(24, 2, 2); p.ents.planner = planner("moderate"); p.ents.strip = strip("mod", 24);
          p.flows = [reqs(0.3), reading]; return p; },
      },
    ],
  };
})();
