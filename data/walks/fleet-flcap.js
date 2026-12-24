/* Walkthrough on the fleet lab's Capacity acceptance tab: size a fleet for a peak of 160 requests a
   second with a 600 ms first-token promise and machines measured at 14 a second. Eighteen machines
   carry the peak until one fails; 25% headroom (23 machines) survives that; the promise moves the
   ceiling; a benchmark's figure buys half the fleet. Every figure is the tab's own sum. */
(window.WALKS = window.WALKS || {})["fleet-flcap"] = (function () {
  const users = { type: "crowd", x: -12, y: 3, n: 5, label: "Users", tags: [{ text: "160 a second at peak", tone: "violet" }] };
  const promise = (ms, tone) => ({ type: "doc", x: -8, y: -6, s: 1.0, lines: 3, label: "The promise", tags: [{ text: "first token in " + ms + " ms", tone: tone || "violet" }] });
  const machine = { type: "rack", x: -2, y: -12, n: 2, s: 1.1, tint: "teal", label: "One machine", lit: ["busy", "ok"], tags: [{ text: "14 a second, measured", tone: "green" }] };
  /* one slot per machine: red down, teal carrying the peak, green spare, red outline for machines a plan is short of */
  const fleet = (down, run, spare, shortN, label, tag) => {
    const fill = [];
    for (let i = 0; i < 30; i++) fill.push(i < down ? { t: "red", state: "bad" } : i < down + run ? "teal" : i < down + run + spare ? "green" : i < down + run + spare + shortN ? { t: "rose", state: "bad" } : null);
    return { type: "cells", x: 2, y: 4, n: 30, cols: 6, s: 1.0, fill, label, tags: tag ? [Object.assign({ dx: 58, dy: 12 }, tag)] : null };
  };
  const ceiling = (v) => ({ type: "bar", x: 11, y: 3, v, max: 100, ghost: true, w: 1.4, h: 44, tint: "violet", label: "The ceiling", tags: [{ text: v + "%", tone: "violet" }] });
  const busy = (v, label) => ({ type: "bar", x: 16, y: -2, v, max: 100, ghost: true, w: 1.4, h: 44, tint: v > 64 ? "red" : v > 55 ? "amber" : "green", label, tags: [{ text: v + "%", tone: v > 64 ? "red" : v > 55 ? "amber" : "green" }] });
  const links = { in: { from: "users", to: "fleet" } };
  const reqs = (r) => [{ route: ["in"], kind: "req", rate: r }];
  return {
    title: "How many machines, really?",
    summary: "Size a fleet for a peak of 160 requests a second with a 600 ms promise. Eighteen machines carry it until one fails; 23 survive that. A tighter promise costs more machines, and a benchmark's capacity figure buys about half the fleet you need.",
    plain: "someone has to say how many machines the fleet needs. The sum is simple; the inputs are where it goes wrong. You need the peak traffic, the latency you promised, some spare for bad days, and what one machine really does on your traffic. This walk sizes a fleet for one busy peak, then breaks it twice: by losing a machine, and by trusting a benchmark.",
    reallife: "Staffing a hospital ward for winter. You plan for the worst week, not an average one, and you keep a nurse spare, because someone will be off sick. A ward that only works at full strength stops working the first day somebody is not there.",
    startby: "Press Next to meet the four numbers. Then watch the tray of machines and the two bars as headroom, the promise and the capacity figure change. Arrow keys work too.",
    terms: [
      ["peak", "the busiest period you must serve, not the average"],
      ["requests a second", "how many new requests arrive each second"],
      ["latency", "how long a user waits"],
      ["first token", "time to first token: how long until the answer starts to appear"],
      ["ms", "millisecond, a thousandth of a second"],
      ["promise", "the latency you have told users to expect; the target"],
      ["headroom", "spare capacity above peak, deliberately unused"],
      ["utilisation", "how busy the machines are, as a share of what they can do"],
      ["ceiling", "the highest utilisation the latency promise allows"],
      ["queueing delay", "time a request waits before a machine starts on it"],
      ["drained", "taken out of service gently, for maintenance"],
      ["deploy", "putting new software on the machines, usually a few at a time"],
      ["incident", "a failure users notice; here, a broken latency promise"],
      ["N+1", "enough spare that losing one machine changes nothing"],
      ["measured capacity", "how many requests a second one machine handles on your own traffic"],
      ["benchmark", "a published speed test, run in ideal conditions"],
      ["prompt", "the text sent to the model"],
      ["cancellation", "a user giving up on a request before it finishes"],
      ["cache pressure", "the memory of past work filling up, so stored work is pushed out"],
    ],
    metrics: [{ k: "fleet", label: "Machines" }, { k: "util", label: "Busy at peak" }, { k: "down", label: "One machine down" }, { k: "ceil", label: "Ceiling" }],
    legend: [{ kind: "req", label: "requests at peak" }],
    goals: [
      { text: "The four numbers a fleet's size depends on", step: 1 },
      { text: "How the latency promise caps how busy machines may run", step: 2 },
      { text: "Why a fleet must survive losing one machine", step: 4 },
      { text: "Why measured capacity beats a benchmark's", step: 7 },
    ],
    steps: [
      {
        short: "Four numbers", chapter: "concept", title: "How many machines? Four numbers",
        body: ["Somebody asks how much hardware the lunchtime peak needs. The honest answer takes <b>four numbers</b>.", "First, the traffic at peak and the latency you promised. Then the <b>headroom</b> you keep for load that has not arrived. Last, what one machine can <b>actually do</b> on your traffic."],
        table: { head: ["Number", "This fleet"], rows: [["Traffic at peak", "160 requests a second"], ["Latency promised", "first token in 600 ms"], ["Headroom", "to be decided"], ["One machine, measured", "14 requests a second"]] },
        metrics: { fleet: null, util: null, down: null, ceil: null },
        focus: ["users", "promise", "machine", "fleet"],
        scene: { ents: { users, promise: promise(600), machine, fleet: fleet(0, 0, 0, 0, "The fleet: how many?") }, links: Object.assign({}, links), flows: reqs(0.5) },
      },
      {
        short: "Ceiling", chapter: "how", title: "The promise sets a ceiling",
        body: ["Queueing delay climbs as machines fill up; past roughly 90% busy it grows faster than the load. So a latency promise caps how busy a machine may run.", "For a first token in 600 ms, this fleet's <b>ceiling</b> is 64%. Utilisation is not something you choose. Your <b>latency promise</b> chooses it for you."],
        changes: ["+ The ceiling: 64% busy, set by the 600 ms promise"],
        metrics: { fleet: null, util: null, down: null, ceil: "64%" },
        focus: ["promise", "ceiling", "machine"],
        scene: (p) => { p.ents.ceiling = ceiling(64); return p; },
      },
      {
        short: "Peak only", chapter: "how", title: "Enough for the peak: 18 machines",
        body: ["Each machine may carry 64% of its 14 requests a second. Divide the peak by that and round up: <b>18 machines</b>.", "At the peak they run at 63%, just under the ceiling. That is a fleet sized for the day <b>nothing goes wrong</b>."],
        changes: ["+ 18 machines in the fleet", "+ Busy at peak: 63%"],
        metrics: { fleet: "18", util: "63%", down: null, ceil: "64%" },
        focus: ["fleet", "busy", "ceiling"],
        scene: (p) => { p.ents.fleet = fleet(0, 18, 0, 0, "The fleet: 18 machines"); p.ents.busy = busy(63, "Busy at peak"); p.flows = reqs(0.9); return p; },
      },
      {
        short: "One down", chapter: "problem", title: "Lose one machine, and the promise breaks",
        body: ["Machines fail, get drained for maintenance, and get replaced during deploys. Each of those is the same sum as a failure.", "With one of the 18 down, the other 17 must run at <b>67%</b>, past the 64% ceiling. A routine failure becomes a <b>latency incident</b>."],
        callout: { kind: "warn", text: "Sizing for peak is sizing for the day nothing goes wrong. A fleet that cannot lose one machine has an incident on an ordinary Tuesday." },
        changes: ["~ One machine down", "~ Busy: 63% → 67%, over the ceiling"],
        metrics: { fleet: "17 of 18", util: "63%", down: { v: "67%", tone: "red" }, ceil: "64%" },
        focus: ["fleet", "busy", "ceiling"],
        scene: (p) => { p.ents.fleet = fleet(1, 17, 0, 0, "The fleet: 18 machines", { text: "1 down", tone: "red" }); p.ents.busy = busy(67, "Busy, one down"); return p; },
      },
      {
        short: "Headroom", chapter: "solution", title: "Keep headroom, and one failure is invisible",
        body: ["Add <b>25% headroom</b>: 23 machines. At the peak they run at 50%.", "Lose one, and the other 22 run at 52%, still inside the ceiling. A single failure is invisible to users. That is <b>N+1</b>: enough spare that losing one changes nothing."],
        table: { head: ["Headroom", "Machines", "One machine down"], rows: [["None", "18", "67%, past the ceiling"], ["25%", "23", "52%, inside it"], ["50%", "27", "44%, inside it"]] },
        metrics: { fleet: "23", util: "50%", down: { v: "52%", tone: "green" }, ceil: "64%" },
        focus: ["fleet", "busy", "ceiling"],
        scene: (p) => { p.ents.fleet = fleet(1, 17, 5, 0, "The fleet: 23 machines", { text: "5 spare", tone: "green" }); p.ents.busy = busy(52, "Busy, one down"); return p; },
      },
      {
        short: "The promise", chapter: "tradeoff", title: "A tighter promise buys more machines",
        body: ["Tighten the promise to a first token in <b>200 ms</b>, and the ceiling drops to 55%: 27 machines with the same headroom.", "Loosen it to 2,000 ms and the ceiling rises to 95%: 17 machines. A generous target lets you drive machines harder and <b>buy fewer</b>."],
        table: { head: ["First token within", "Ceiling", "Machines, 25% headroom"], rows: [["200 ms", "55%", "27"], ["600 ms", "64%", "23"], ["2,000 ms", "95%", "17"]] },
        changes: ["~ Promise: 600 ms → 200 ms", "~ Ceiling: 64% → 55%", "~ Fleet: 23 → 27 machines"],
        metrics: { fleet: "27", util: "42%", down: { v: "44%", tone: "green" }, ceil: "55%" },
        focus: ["promise", "fleet", "ceiling", "busy"],
        scene: (p) => { p.ents.promise = promise(200, "amber"); p.ents.ceiling = ceiling(55); p.ents.fleet = fleet(0, 21, 6, 0, "The fleet: 27 machines", { text: "6 spare", tone: "green" });
          p.ents.busy = busy(42, "Busy at peak"); return p; },
      },
      {
        short: "Benchmark", chapter: "problem", title: "The number to distrust: one machine's capacity",
        body: ["Capacity per machine is the only input that comes from <b>measurement</b>, not a decision. A published <b>benchmark</b> is run in conditions your traffic never has.", "Plan on a benchmark's 28 a second and the sum says 12 machines, about half the 23 your own 14 needs. The arithmetic looks just as confident."],
        table: { head: ["Measured with", "A benchmark", "Your traffic"], rows: [["Prompt length", "fixed", "varies"], ["Cancellations", "none", "some"], ["Cache pressure", "none", "real"], ["Machine kept full", "always", "not always"]] },
        changes: ["+ A benchmark sheet: 28 a second", "~ Fleet: 12 machines, 11 short"],
        metrics: { fleet: { v: "12", tone: "amber" }, util: { v: "48% on paper", tone: "amber" }, down: { v: "52% on paper", tone: "amber" }, ceil: "64%" },
        focus: ["bench", "machine", "fleet"],
        scene: (p) => { delete p.ents.busy; p.ents.promise = promise(600); p.ents.ceiling = ceiling(64);
          p.ents.bench = { type: "doc", x: 4, y: -16, s: 1.0, lines: 4, label: "A benchmark", tags: [{ text: "28 a second", tone: "amber" }] };
          p.ents.fleet = fleet(0, 12, 0, 11, "The fleet on paper: 12 machines", { text: "11 short", tone: "red" }); return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A fleet's size needs <b>four numbers</b>: peak traffic, the latency promised, headroom, and one machine's real capacity.", "The latency promise sets a <b>ceiling</b> on how busy machines may run; 600 ms allows 64% here.", "Sized only for peak, <b>one machine down</b> breaks the promise.", "<b>Headroom</b> turns a failure into a non-event: 23 machines, 52% with one down.", "Distrust a <b>benchmark</b>'s capacity; measure on your own traffic."],
        metrics: { fleet: "23", util: "50%", down: { v: "52%", tone: "green" }, ceil: "64%" },
        frame: "all",
        scene: (p) => { delete p.ents.bench; p.ents.fleet = fleet(0, 18, 5, 0, "The fleet: 23 machines", { text: "5 spare", tone: "green" }); p.ents.busy = busy(50, "Busy at peak"); return p; },
      },
    ],
  };
})();
