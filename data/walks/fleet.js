/* Walkthrough: four copies, one router. The layer above a single inference engine. */
(window.WALKS = window.WALKS || {}).fleet = (function () {
  const users = { type: "crowd", x: -10, y: 11, label: "Requests", tint: "sand", n: 4 };
  const router = { type: "block", x: -4, y: 6, label: "The router", glyph: "route", tint: "orange", s: 1.1 };
  /* each copy as a tray of slots, one per request a second it can serve: 3 while it re-reads the
     shared opening, 9 once it remembers it. Filled slots are its load; red ones are more than it can serve. */
  const SPOT = [[-6.5, -11], [0, -4.5], [6.5, 2], [13, 8.5]];
  const copy = (i, cap, load, tags, state, name) => {
    const n = Math.max(cap, load), tint = cap > 3 ? "teal" : "violet";
    const fill = Array.from({ length: n }, (_, k) => (k < Math.min(load, cap) ? tint : k < load ? { t: "red", state: "bad" } : null));
    return { type: "cells", x: SPOT[i - 1][0], y: SPOT[i - 1][1], n, cols: 3, s: 0.9, fill, tint, label: name || "Copy " + i, state,
      tags: tags ? tags.map((t) => Object.assign({ dx: (n > 3 ? 36 : 20) + t.text.length * 2.9, dy: 10 }, t)) : null };
  };
  const L = (from, to, extra) => Object.assign({ from, to, heads: "end" }, extra);
  const links = { u: L("users", "router"), a: L("router", "c1"), b: L("router", "c2"), c: L("router", "c3"), d: L("router", "c4") };
  /* packets: violet requests to copies that re-read, green to copies serving from memory */
  const send = (rates, warmCopies, lost) => [{ route: ["u"], rate: 1.2 }].concat(["a", "b", "c", "d"].map((lid, i) => (rates[i] > 0 ? Object.assign({ route: [lid], rate: rates[i], kind: warmCopies[i] ? "res" : "req" }, lost === i ? { kind: "bad", fail: 0.85 } : {}) : null)).filter(Boolean));
  const hit = { text: "remembers the start", tone: "green" };
  const warm = { text: "warming", tone: "amber" };
  return {
    title: "Four copies, one router",
    summary: "Behind one address sit four copies of the model, and each only remembers what it has read. Route requests evenly, route them by memory, then weigh both; and see what happens when a copy dies.",
    plain: "one inference engine can only serve so many people, so behind one address sit several copies of the model. The rest of this lab calls a copy a replica or a worker, and its title counts twenty. This walk uses four, and the rules are the same at any size. A router decides which copy takes each request. Each copy only remembers what it has already read, and most requests share the same long opening. Send a request to the copy that already read that opening and it skips the re-read. Send everything there and that copy drowns. This walk tries each rule, then kills a copy.",
    reallife: "Four tellers at a bank. One has already got your file open from last time. Send everyone to the shortest queue and your file gets re-fetched. Send everyone to the teller with their file and that teller has a queue out of the door. The good manager weighs both.",
    startby: "Press Next to try each routing rule, then watch a copy die and the fleet recover. Arrow keys work too.",
    terms: [
      ["router", "the piece in front of the copies that decides which one takes each request"],
      ["inference engine", "the program that runs a model for many users at once on one machine"],
      ["replica", "one running copy of the model, also called a worker; a fleet is several behind one address"],
      ["prefix", "the long shared opening of many prompts, such as the system instructions, that a copy can keep in memory"],
      ["cache hit", "a request lands on a copy that already remembers its opening, so that part is not read again"],
      ["round robin", "the simplest routing rule: each request to the next copy in turn"],
      ["autoscaling", "adding copies when the queue grows and removing them when it shrinks"],
      ["health check", "a regular small request to each copy to find out whether it is still alive"],
    ],
    metrics: [{ k: "rule", label: "Routing rule" }, { k: "hits", label: "Cache hits, of 12" }, { k: "load", label: "Load per copy" }],
    legend: [{ kind: "req", label: "a request" }, { kind: "res", label: "served from memory" }, { kind: "bad", label: "a request lost" }],
    goals: [
      { text: "Why one address needs several copies and a router", step: 1 },
      { text: "Round robin: even load, wasted memory", step: 2 },
      { text: "Cache-aware routing: hits, but one copy drowns", step: 3 },
      { text: "Weighing both, and recovering when a copy dies", step: 5 },
    ],
    steps: [
      {
        short: "The fleet", chapter: "problem", title: "One address, four copies",
        body: ["Twelve requests a second arrive at one address. A copy of the model can serve three a second if it must re-read the shared opening of each prompt. If it already remembers that opening, it can serve about nine. So four copies sit behind a router, and the router decides where each request goes.", "Four copies stand in for the twenty in this lab's title. Every copy only remembers what it has read. Right now, copy 3 is the one that has read the long shared opening that every prompt starts with."],
        callout: { kind: "idea", text: "The engine decides what to run next on one chip. The router decides which chip. That is the layer this lab is about." },
        table: { head: ["One copy", "Serves, a second"], rows: [["Re-reading the opening", "3"], ["Remembering the opening", "about 9"], ["Arriving at the address", "12, in total"]] },
        metrics: { rule: "none yet", hits: null, load: null },
        scene: { ents: { users, router, c1: copy(1, 3, 0), c2: copy(2, 3, 0), c3: copy(3, 9, 0, [hit]), c4: copy(4, 3, 0) }, links: Object.assign({}, links), flows: [{ route: ["u"], rate: 1.2 }] },
      },
      {
        short: "Round robin", chapter: "technique", title: "Rule one: each request to the next copy in turn",
        body: ["Round robin: request one to copy 1, request two to copy 2, and so on. The load is perfectly even, three a second each.", "But only the requests that land on copy 3 skip re-reading the shared opening. Three of twelve. The other nine make copies 1, 2 and 4 re-read it, so those three work flat out while copy 3 coasts."],
        changes: ["+ Round robin", "~ Load 3/3/3/3", "~ 3 of 12 hit the memory"],
        metrics: { rule: "round robin", hits: { v: 3, tone: "amber" }, load: { v: "3 / 3 / 3 / 3", tone: "green" } },
        focus: ["c1", "c2", "c3", "c4"],
        scene: (p) => { p.ents.c1 = copy(1, 3, 3, [{ text: "flat out", tone: "amber" }]); p.ents.c2 = copy(2, 3, 3, [{ text: "flat out", tone: "amber" }]);
          p.ents.c3 = copy(3, 9, 3, [{ text: "coasting", tone: "green" }]); p.ents.c4 = copy(4, 3, 3, [{ text: "flat out", tone: "amber" }]);
          p.flows = send([0.3, 0.3, 0.3, 0.3], [0, 0, 1, 0]); return p; },
      },
      {
        short: "By memory", chapter: "technique", title: "Rule two: send everything to the copy that remembers",
        body: ["Route by memory: every request goes to copy 3, because it already holds the shared opening. Twelve hits out of twelve. Nothing is re-read.", "But copy 3 is doing all twelve a second, and even from memory it can serve only nine, while the other three sit idle. Its queue grows and every user waits."],
        callout: { kind: "warn", text: "Every request served from memory while one copy drowns is worse than no memory at all. Hits are not the goal; served requests are." },
        changes: ["~ Route by memory", "~ Load 0/0/12/0", "~ 12 of 12 hit, one copy drowning"],
        metrics: { rule: "by memory only", hits: { v: 12, tone: "green" }, load: { v: "0 / 0 / 12 / 0", tone: "red" } },
        focus: ["c1", "c2", "c3", "c4"],
        scene: (p) => { p.ents.c1 = copy(1, 3, 0, [{ text: "idle", tone: "muted" }]); p.ents.c2 = copy(2, 3, 0, [{ text: "idle", tone: "muted" }]);
          p.ents.c3 = copy(3, 9, 12, [{ text: "remembers, drowning", tone: "red" }], "hot"); p.ents.c4 = copy(4, 3, 0, [{ text: "idle", tone: "muted" }]);
          p.flows = send([0, 0, 1.2, 0], [0, 0, 1, 0]); return p; },
      },
      {
        short: "Weigh both", chapter: "solution", title: "Rule three: prefer the memory, until it costs too much",
        body: ["Weigh both: send a request to the copy that remembers, unless its queue is more than a little longer than the others. Then spill to the next. Copy 3 takes seven of the twelve, inside the nine it can serve from memory, and the rest spread.", "Seven hits instead of three, no copy drowning, and the spilled requests start to warm the other copies' memory for next time."],
        table: { head: ["Rule", "Load per copy", "Hits, of 12"], rows: [["Round robin", "3 / 3 / 3 / 3", "3"], ["By memory only", "0 / 0 / 12 / 0", "12"], ["Weigh both", "2 / 2 / 7 / 1", "7"]] },
        changes: ["~ Weighted rule: memory first, queue length second", "~ Load 2/2/7/1", "~ 7 of 12 hit"],
        metrics: { rule: "weighed", hits: { v: 7, tone: "green" }, load: { v: "2 / 2 / 7 / 1", tone: "green" } },
        focus: ["c1", "c2", "c3", "c4"],
        scene: (p) => { p.ents.c1 = copy(1, 3, 2, [warm]); p.ents.c2 = copy(2, 3, 2, [warm]); p.ents.c3 = copy(3, 9, 7, [hit]); p.ents.c4 = copy(4, 3, 1, [warm]);
          p.flows = send([0.2, 0.2, 0.7, 0.1], [0, 0, 1, 0]); return p; },
      },
      {
        short: "A copy dies", chapter: "problem", title: "Copy 3 dies at 2am",
        body: ["The chip under copy 3 fails. For a few seconds the router keeps sending it requests, and they vanish. Then the health check fails twice and the router stops.", "Copy 3's memory dies with it, and the others had only started to warm, so for now every request re-reads the opening. That is four a second on each of the three left, one more than each can serve. The queues grow, and everyone waits until their memory warms up."],
        changes: ["- Copy 3", "~ Requests lost until the health check failed", "~ Load 4/4/0/4, hits 0, queues growing"],
        metrics: { rule: "weighed", hits: { v: 0, tone: "red" }, load: { v: "4 / 4 / none / 4", tone: "amber" } },
        focus: ["c1", "c2", "c3", "c4"],
        scene: (p) => { p.ents.c1 = copy(1, 3, 4, [{ text: "one too many", tone: "red" }]); p.ents.c2 = copy(2, 3, 4, [{ text: "one too many", tone: "red" }]);
          p.ents.c3 = copy(3, 9, 0, [{ text: "no health check reply", tone: "red" }], "dead"); p.ents.c4 = copy(4, 3, 4, [{ text: "one too many", tone: "red" }]);
          p.flows = send([0.4, 0.4, 0.3, 0.4], [0, 0, 0, 0], 2); return p; },
      },
      {
        short: "Autoscale", chapter: "solution", title: "Add a copy, warm it, carry on",
        body: ["The queues grew, so the fleet starts a fifth copy. Loading the model takes a minute; it joins the router when its health check passes. The router gives it a small share first, and within a few seconds it remembers the shared opening too. Then it takes a full share.", "Every copy now remembers the opening, so an even spread hits every time: 12 of 12. With many different openings, no copy could hold them all. That is why the router keeps weighing memory against queue length as the fleet grows, shrinks and breaks."],
        callout: { kind: "tip", text: "Warm a new copy with real traffic on purpose. A copy that joins cold and gets a full share makes everyone wait." },
        changes: ["+ A new copy, started on the queue growing", "~ Warmed, then given a full share"],
        metrics: { rule: "weighed", hits: { v: 12, tone: "green" }, load: { v: "3 / 3 / 3 / 3", tone: "green" } },
        focus: ["c1", "c2", "c3", "c4"],
        scene: (p) => { p.ents.c1 = copy(1, 9, 3, [hit]); p.ents.c2 = copy(2, 9, 3, [hit]); p.ents.c3 = copy(3, 9, 3, [{ text: "new, warmed", tone: "green" }], null, "Copy 5");
          p.ents.c4 = copy(4, 9, 3, [hit]); p.flows = send([0.3, 0.3, 0.3, 0.3], [1, 1, 1, 1]); return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["One address, several <b>copies</b>, one <b>router</b>.", "<b>Round robin</b>: even load, wasted memory.", "<b>By memory</b> only: every hit, one copy drowning.", "<b>Weigh both</b>: memory first, queue length second.", "A copy will die: <b>health checks</b> stop the loss, <b>autoscaling</b> adds a copy, warm it before it takes a full share."],
        callout: { kind: "next", text: "Next in this lab: discovery, routing by memory, moving memory between copies, and splitting the fleet by job. Then the planner, a worker dying, and what capacity to accept." },
        metrics: { rule: "weighed", hits: { v: 12, tone: "green" }, load: { v: "3 / 3 / 3 / 3", tone: "green" } },
        frame: "all",
      },
    ],
  };
})();
