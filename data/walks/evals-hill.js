/* Walkthrough on the Hill climbing tab: a support agent climbs in fog, three laps. Each lap diagnoses first,
   changes one thing in the right layer, re-runs the same suite and reads every metric on the board, not
   only the one it aimed at. Then the signs that the climb has stalled, and what to automate. */
(window.WALKS = window.WALKS || {})["evals-hill"] = (function () {
  /* place things by where they sit on screen: a = across (left to right), d = down (back to front) */
  const at = (a, d, e) => Object.assign({ x: (a + d) / 2, y: (d - a) / 2 }, e);
  const agent = at(-30, -10, { type: "model", glyph: "AI", label: "Support agent", tint: "violet" });
  const chk = at(-18, -24, { type: "block", glyph: "tool", label: "check_status", tint: "slate", s: 0.8, tags: [{ text: "picked", tone: "red" }] });
  const look = at(-5, -24, { type: "block", glyph: "tool", label: "lookup_resource", tint: "slate", s: 0.8, tags: [{ text: "needed", tone: "green" }] });
  /* the board: the same suite every lap; latency and cost are % of today, lower is better */
  const B = (a, label, v, max, tint, tag, tone, extra) => at(a, 6, Object.assign({ type: "bar", v, max, h: 50, ghost: true, w: 1.5, tint, label, tags: [{ text: tag, tone }] }, extra));
  const board = (q, t, l, c, h) => ({
    qual: B(-14, "Quality", q[0], 100, "green", q[1], q[2]),
    tool: B(-5, "Tool use", t[0], 100, "green", t[1], t[2]),
    lat: B(4, "p99 latency", l[0], 130, "blue", l[1], l[2]),
    cost: B(13, "Cost", c[0], 170, "orange", c[1], c[2]),
    held: B(24, "Held-out set", h[0], 100, "amber", h[1], h[2]),
  });
  const BASE = board([71, "71"], [64, "64"], [100, "100%"], [100, "100%"], [68, "68"]);
  const LAP1 = board([76, "76 (+5)", "green"], [85, "85 (+21)", "green"], [100, "100%"], [100, "100%"], [74, "74 (+6)", "green"]);
  const LAP2 = board([76, "76"], [85, "85"], [59, "59% (−41)", "green"], [108, "108% (+8)", "amber"], [74, "74"]);
  const laps = (tints, more) => at(12, 28, { type: "timeline", unit: 1.4, label: "Laps, same suite each time",
    segs: [{ w: 2, tint: tints[0], text: "Lap 1" }, { w: 2, tint: tints[1], text: "Lap 2" }, { w: 2, tint: tints[2], text: "Lap 3" }].concat(more || []) });
  const fails = at(-26, 24, { type: "cells", n: 22, cols: 11, cell: 7, fill: Array(14).fill("red").concat(Array(8).fill("slate")), label: "22 failing trajectories", tags: [{ text: "14 picked the wrong tool", tone: "red" }] });
  const layers = at(-28, 30, { type: "layers", s: 1.05, label: "Six layers, cheapest first", items: [
    { text: "Prompt: minutes", tint: "green" }, { text: "Tools & skills: hours", tint: "teal" }, { text: "Context & state: hours to days", tint: "blue" },
    { text: "Model: minutes, cost forever", tint: "violet" }, { text: "System & UX: days", tint: "amber" }, { text: "Architecture: weeks", tint: "rose" }] });
  const before = at(-30, 18, { type: "timeline", unit: 1.2, label: "Before: one after another", segs: [{ w: 2, tint: "amber", text: "lookup 1" }, { w: 2, tint: "amber", text: "lookup 2" }, { w: 2, tint: "amber", text: "lookup 3" }] });
  const after = at(-22, 32, { type: "timeline", unit: 1.2, label: "After: side by side", segs: [{ w: 3.5, tint: "green", text: "all three at once" }] });
  const rubric = (tag, tone, tint) => at(-34, 20, { type: "doc", lines: 4, label: "Rubric", tint, tags: [{ text: tag, tone }] });
  const calib = (fill) => at(-20, 26, { type: "cells", n: 9, cols: 9, cell: 7, fill, label: "Calibration sample" });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const SLATE = ["slate", "slate", "slate"];
  return {
    title: "Climbing in fog: one change, measured, kept or undone",
    summary: "A support agent improves over three laps. Each lap reads the failures first, changes one thing in the layer where the problem lives, re-runs the same suite, and checks every number on the board. Then the signs that the climb has stalled, and what to automate.",
    plain: "hill climbing is walking uphill in thick fog. You cannot see the summit, so you take one step, feel whether the ground went up or down, and keep the step or take it back. The discipline is in keeping a change only if it helped, which needs every metric measured, every lap.",
    reallife: "Tuning an old radio by turning one dial at a time and listening. Keep the turn if the station got clearer, turn it back if not. Turn two dials at once and you never learn which one helped.",
    startby: "Press Next and watch the five bars on the board, especially the amber held-out bar, the only honest number. Arrow keys work too.",
    terms: [
      ["hill climbing", "improving step by step: one change, measured, kept only if it helped"],
      ["baseline", "the scores before you change anything"],
      ["diagnose", "look at what actually went wrong before changing anything"],
      ["trajectory", "the steps an agent took on one request"],
      ["lap", "one full cycle of change it, measure it, keep or undo"],
      ["suite", "the fixed set of test cases, scored the same way every lap"],
      ["held-out set", "questions you never tune against, kept aside to stay honest"],
      ["p99", "the slowest 1%: one request in a hundred is worse than this"],
      ["p50", "the typical request: half are faster, half slower"],
      ["latency", "how long the user waits for an answer"],
      ["tool", "an ordinary function the model can choose to call"],
      ["tool call", "the model asking for a tool to be run"],
      ["tool description", "the text the model reads to decide which tool to use"],
      ["layer", "one of the six places a fix can live, from the prompt up to the architecture"],
      ["skill", "a method that tells the agent how to approach a kind of work"],
      ["context", "everything the model can see on this request"],
      ["state", "what the agent remembers between turns"],
      ["UX", "user experience: how the product feels to the person using it"],
      ["architecture", "how the agents and their steps are arranged"],
      ["dynamic tool loading", "showing the model only the tools relevant to each request"],
      ["prompt prefix cache", "reuse of the unchanged start of a prompt, which makes repeat requests cheaper"],
      ["parallelise", "run independent pieces of work at the same time instead of one after another"],
      ["rubric", "a written marking scheme a person or judge follows"],
      ["calibration sample", "cases people have marked, used to check the marking"],
      ["rater", "a person who marks answers"],
      ["regression", "something you were not looking at got worse"],
      ["overfitting", "tuning so closely to the test cases that real quality stops improving"],
      ["local peak", "a spot where every small step makes things worse"],
      ["prompt optimiser", "a program that rewrites the prompt automatically to raise a score"],
      ["production", "the live system that real people use"],
    ],
    legend: [{ kind: "req", label: "a request" }, { kind: "bad", label: "a wrong tool call" }],
    goals: [
      { text: "The eight moves of one lap, and why only keeping what helped matters", step: 1 },
      { text: "Why diagnosis comes before the change", step: 2 },
      { text: "How to match a symptom to the cheapest layer", step: 3 },
      { text: "Why you read every metric, not only the one you aimed at", step: 5 },
      { text: "The signs that the climb has stalled", step: 7 },
    ],
    steps: [
      {
        short: "In fog", chapter: "concept", title: "Uphill in fog: one step, then feel the ground",
        body: ["You cannot see the summit, so you cannot plan a route. You take one step, feel whether the ground went up or down, and <b>keep the step or take it back</b>.", "The board is the same suite every lap. The amber <b>held-out set</b> is never tuned against: the only honest number on it."],
        table: { head: ["Moves", "One lap"], rows: [["1, 2", "choose the metric; measure a baseline"], ["3, 4", "diagnose; pick the layer"], ["5, 6", "change one thing; re-run the same suite"], ["7, 8", "compare all metrics; keep it, or revert"]] },
        focus: ["qual", "tool", "lat", "cost", "held"],
        scene: { ents: Object.assign({ agent, laps: laps(SLATE) }, BASE), links: {}, flows: [] },
      },
      {
        short: "Diagnose", chapter: "technique", title: "Lap 1: read the failures before touching anything",
        body: ["<b>14 of 22</b> failing trajectories called check_status where lookup_resource was needed. Both descriptions open with <i>retrieve information about a resource</i>.", "The reasoning after the wrong call is sound every time. The agent is not confused; <b>the labels are</b>."],
        pair: [{ title: "check_status", text: "retrieve information about a resource…", tone: "red" }, { title: "lookup_resource", text: "retrieve information about a resource…", tone: "green" }],
        changes: ["+ 22 failing trajectories, 14 with the wrong tool", "+ The two tools that look the same"],
        focus: ["agent", "chk", "look", "fails"],
        scene: (p) => { p.ents.chk = chk; p.ents.look = look; p.ents.fails = fails;
          p.links.ac = L("agent", "chk", { style: "red" }); p.links.al = L("agent", "look", { style: "dashed" });
          p.flows = [{ route: ["ac"], kind: "bad", rate: 0.6 }]; return p; },
      },
      {
        short: "Pick layer", chapter: "insight", title: "Find the layer the problem lives in",
        body: ["A fix could live in six places, and they differ wildly in cost. Changing a sentence is free; changing the architecture is a project.", "Wrong tool chosen? Go to the <b>tools and skills</b> layer first: not the prompt, not the model. The model picks from <b>tool descriptions</b>."],
        table: { head: ["Symptom", "Suspect first"], rows: [["ignores a rule, wrong format or tone", "Prompt"], ["picks the wrong tool, bad arguments", "Tools & skills"], ["forgets something from earlier", "Context & state"], ["the agent is right and users still fail", "System & UX"]] },
        changes: ["+ Six layers, cheapest at the top"],
        focus: ["layers"],
        scene: (p) => { delete p.ents.fails; p.ents.layers = layers; return p; },
      },
      {
        short: "Lap 1", chapter: "solution", title: "Rewrite the two descriptions, then read the whole board",
        body: ["One change, aimed at the cause: make each description say what its tool is for, and what it is not for. Re-run the same suite.", "Tool use jumps <b>21 points</b>, quality follows with 5, and the held-out set rises 6. Latency and cost do not move. <b>Keep it.</b>"],
        table: { head: ["Fix tried", "Tool use", "Cost"], rows: [["rewrite descriptions", "+21", "+0%"], ["tools per request", "+16", "+11%"], ["larger model", "+8", "+64%"]] },
        callout: { kind: "warn", text: "A larger model always helps a bit, and costs 64% more and adds 22% latency on every request, forever. It is almost never the right first answer." },
        changes: ["~ Tool use 64 → 85, quality 71 → 76", "~ Held-out set 68 → 74", "~ Lap 1: kept"],
        focus: ["qual", "tool", "lat", "cost", "held"],
        scene: (p) => { delete p.ents.layers; Object.assign(p.ents, LAP1); p.ents.chk = Object.assign({}, chk, { tags: [] }); p.ents.look = Object.assign({}, look, { tags: [] });
          p.links.ac = L("agent", "chk"); p.links.al = L("agent", "look", { style: "green" }); p.flows = [{ route: ["al"], kind: "req", rate: 0.6 }];
          p.ents.laps = laps(["green", "slate", "slate"]); return p; },
      },
      {
        short: "Lap 2", chapter: "solution", title: "Lap 2: the slow tail, three lookups in a queue",
        body: ["Diagnosis: p99 is 14.2 s against a p50 of 3.1 s. Three <b>independent</b> lookups run one after another, each waiting on the last for no reason.", "Run them at once and the wait collapses to the slowest one: p99 latency <b>down 41%</b>. Cost rises 8%, because concurrent calls cost more. Usually worth it."],
        table: { head: ["Lap 2", "Before", "After"], rows: [["p99 latency", "100%", "59%"], ["Cost a request", "100%", "108%"], ["Quality, tool use", "76, 85", "76, 85"]] },
        changes: ["~ Three lookups: one after another → side by side", "~ p99 latency 100% → 59%, cost 100% → 108%", "~ Lap 2: kept"],
        focus: ["before", "after", "lat", "cost"],
        scene: (p) => { delete p.ents.chk; delete p.ents.look; delete p.links.ac; delete p.links.al; p.flows = [];
          Object.assign(p.ents, LAP2); p.ents.before = before; p.ents.after = after; p.ents.laps = laps(["green", "green", "slate"]); return p; },
      },
      {
        short: "Lap 3", chapter: "problem", title: "Lap 3: the ruler itself is wobbling",
        body: ["Re-running the identical suite gives scores <b>9 points apart</b>, and two raters disagree on a third of the cases. The agent has not changed.", "Fix the rubric and re-label the calibration sample. <b>Nothing moves, and that was the right move</b>: it buys numbers you can trust next lap."],
        pair: [{ title: "Before", text: "re-runs 9 points apart; raters split on a third", tone: "red" }, { title: "After", text: "rubric fixed, sample re-labelled; the board can be trusted", tone: "green" }],
        changes: ["~ Rubric: fixed", "~ Calibration sample: re-labelled", "~ Board: nothing moved, on purpose"],
        focus: ["rubric", "calib", "laps"],
        scene: (p) => { delete p.ents.before; delete p.ents.after; p.ents.rubric = rubric("fixed", "green", "green");
          p.ents.calib = calib(Array(9).fill("blue")); p.ents.laps = laps(["green", "green", "blue"]); return p; },
      },
      {
        short: "Stalls", chapter: "insight", title: "Four signs the climb has stalled",
        body: ["The most common stall: <b>noisy numbers</b>. Until the rubric or dataset is fixed, every experiment measures your measurement.", "And a change that lifts quality 4 points while adding 9 seconds of p99 is <b>not an improvement</b>. You only know if you looked at both."],
        table: { head: ["Symptom", "What it means"], rows: [["noisy, contradictory numbers", "fix the rubric or dataset first"], ["eval score rises, production does not", "overfitting: keep a real held-out set"], ["every change makes it slightly worse", "a local peak: make a larger move"], ["one metric improved, so you shipped", "a slow-motion failure: read every metric"]] },
        changes: ["~ Held-out set: the guard against overfitting"],
        focus: ["held", "qual", "laps"],
        scene: (p) => { p.ents.held = Object.assign({}, p.ents.held, { state: "hot", tags: [{ text: "never tuned against", tone: "amber" }] }); return p; },
      },
      {
        short: "Automate", chapter: "tradeoff", title: "Automate the handle, not the judgement",
        body: ["Prompt optimisers and automated search turn the loop far faster than a person, and inherit every weakness above.", "Pointed at a flawed rubric, an optimiser <b>overfits to it</b> with great efficiency. Automate the turning of the handle, <b>not the judgement</b> about what good means."],
        changes: ["+ A prompt optimiser, turning laps fast", "~ Judgement: stays with people"],
        focus: ["opt", "laps", "rubric"],
        scene: (p) => { delete p.ents.calib; p.ents.opt = at(-18, 30, { type: "chip", glyph: "auto", label: "Prompt optimiser", tint: "violet", s: 1.05 });
          p.ents.laps = laps(["green", "green", "blue"], [{ w: 1, tint: "violet" }, { w: 1, tint: "violet" }, { w: 1, tint: "violet" }]);
          p.links.ol = L("opt", "laps", { label: "fast laps", labelAt: 0.5 }); p.links.ro = L("opt", "rubric", { label: "aims at", labelAt: 0.5, style: "dashed" });
          p.flows = [{ route: ["ol"], kind: "req", rate: 1.4, speed: 70 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["One change, measured on the <b>same suite</b>, kept only if it helped. Reverting is a result too.", "<b>Diagnose first</b>: lap 1's failures were two tool descriptions that read the same.", "Match the symptom to the <b>cheapest layer</b>: wrong tool means the tools layer, not the model.", "Read <b>every metric</b>: lap 2 cut p99 by 41% and cost 8% more. Watch the held-out set.", "When numbers wobble, fix the <b>ruler</b> before the agent; automate the handle, not the judgement."],
        frame: "all",
        scene: (p) => { p.ents.held = LAP2.held; return p; },
      },
    ],
  };
})();
