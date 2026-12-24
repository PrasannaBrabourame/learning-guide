/* Walkthrough on The discovery engine tab: a coding agent that searches instead of assisting. You write the objective,
   the evaluator and the bounds; the engine proposes and scores candidates. The landscape is the retailer's order
   quantity as eight bars of cost (lower is better): a smooth bowl a greedy climber solves, then a rugged one where it
   sticks in a dip, and a population with a map of elites that finds the real bottom. */
(window.WALKS = window.WALKS || {})["fde1-fevolve"] = (function () {
  const you = { type: "person", x: -7.1, y: 12.7, label: "You", tint: "teal" };
  const evaluator = { type: "block", x: 3.5, y: 16.3, glyph: "score", label: "Evaluator", tint: "amber", s: 0.95 };
  const engine = { type: "chip", x: 8.5, y: 7.1, glyph: "AI", label: "Discovery engine", tint: "violet", s: 1.3 };
  const SMOOTH = [4.6, 1.4, 1.3, 2.0, 3.5, 5.5, 7.7, 10];
  const RUGGED = [7.5, 3.2, 3.3, 3.6, 0.8, 1.2, 3.1, 10];
  /* the bars stand in one row across the screen: 50 units on the left, 3,000 on the right */
  const BX = (i) => -11.31 + 1.803 * i, BY = (i) => -1.803 * i, SX = (i) => -8 + 2.55 * i;
  const bars = (vals, low) => { const o = {}; vals.forEach((v, i) => { o["b" + i] = { type: "bar", x: BX(i), y: BY(i), v, max: 10, h: 60, w: 1.3, tint: i === low ? "green" : "blue" }; }); return o; };
  const climber = (i, tags) => ({ type: "person", x: 0.707 * SX(i), y: -0.707 * SX(i), label: "Greedy climber", tint: "orange", tags });
  const crowd = (tags) => ({ type: "crowd", x: 3.2, y: -1.8, n: 5, label: "Population", tint: "violet", tags });
  const elites = (fill) => ({ type: "cells", x: 17, y: 2.8, n: 8, cols: 8, fill, s: 1.4, label: "Map of elites: best in each region" });
  const FULL = ["amber", "amber", "amber", "amber", "green", "amber", "amber", "amber"];
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const tag = (text, tone) => ({ text, tone });
  const loop = (rate) => ({ route: ["ev"], kind: "req", label: "candidate", back: "res", backLabel: "score", bounce: true, rate, speed: 40 });
  return {
    title: "The discovery engine: search for the answer instead of writing it",
    summary: "A coding assistant writes code once. A discovery engine keeps proposing, scoring and improving candidates for hours or weeks. Set the problem as a retailer choosing how many units to order at a time, watch one greedy climber solve a smooth bowl and stick in a rugged dip, then let a population with a map of elites find the real bottom.",
    plain: "you give the engine a problem it can score. You write the objective, the evaluator that scores each candidate, and the bounds of the search. The engine, backed by a team of models, proposes variations, scores them, keeps the best one in each region and keeps changing them. It is for a problem that is really a search: too large for a person, with a cost you can compute.",
    reallife: "A bake-off judged from a score sheet. You write the sheet and the rules. The bakers try variations, the best cake in each style stays on the table, and the next round starts from those. Nobody needs the winning recipe in advance, only a way to score one.",
    startby: "Press Next to set the problem, then watch one greedy climber on a smooth landscape and on a rugged one. Then add the population and watch the map of elites fill. Arrow keys work too.",
    terms: [
      ["discovery engine", "a coding agent that keeps proposing, scoring and improving code for a problem you can score"],
      ["coding assistant", "a tool that takes an instruction and writes code once"],
      ["AI", "here, the team of models behind the engine"],
      ["objective", "what to make as small or as large as possible; here, total cost for a year"],
      ["evaluator", "the scorer: tests that return a score for a candidate"],
      ["bounds", "the smallest and largest value the search may try"],
      ["candidate", "one proposed answer"],
      ["score", "the number the evaluator gives a candidate; here, lower cost is better"],
      ["order size", "how many units the retailer orders at a time"],
      ["ordering cost", "a fixed cost paid every time an order is placed"],
      ["holding cost", "the cost of keeping one unit in stock for a year"],
      ["landscape", "the cost of every possible answer, laid out side by side"],
      ["region", "one of eight slices of the order sizes from 50 to 3,000 units"],
      ["greedy climber", "change the candidate a little and keep it only if it scored better"],
      ["discount tier", "a supplier price that drops once you order at least a set number of units"],
      ["warehouse limit", "the most stock the warehouse can hold; going over costs a lot"],
      ["ripple", "small ups and downs along the cost curve"],
      ["local minimum", "a dip lower than its surroundings but not the lowest point overall"],
      ["true minimum", "the lowest point of the whole landscape: the real bottom"],
      ["population", "many candidates searching at once"],
      ["generation", "one round of proposing and scoring candidates"],
      ["mutation step", "how far a candidate may jump in one generation"],
      ["elite", "the best candidate found so far in one region"],
      ["map of elites", "the best candidate found so far in each region of the space"],
      ["optimisation", "searching for the best value of something you can measure"],
      ["parameter", "one setting the search may change"],
      ["operations research", "planning stock, routes and staff with maths"],
      ["kernel", "a small piece of code that runs billions of times"],
      ["schedule", "a plan of what runs where and when"],
      ["matrix multiplication", "the core sum inside AI models: multiplying large grids of numbers"],
      ["domain expert", "the person who knows the business the problem comes from"],
      ["optimiser", "any method that searches for the best answer by trying, scoring and adjusting"],
    ],
    metrics: [{ k: "best", label: "Best found vs the true minimum" }, { k: "el", label: "Regions with an elite" }, { k: "who", label: "Searching" }],
    legend: [{ kind: "req", label: "a candidate" }, { kind: "res", label: "its score" }, { kind: "write", label: "the problem you set" }],
    goals: [
      { text: "How a discovery engine differs from a coding assistant", step: 1 },
      { text: "The three things you write: objective, evaluator, bounds", step: 2 },
      { text: "Why a greedy climber sticks in a local minimum", step: 5 },
      { text: "How a population and a map of elites escape it", step: 7 },
      { text: "Which problems are worth a discovery engine", step: 8 },
    ],
    steps: [
      {
        short: "Assist or discover", chapter: "concept", title: "Assist once, or discover for weeks",
        body: ["A coding assistant takes an instruction and writes code <b>once</b>. A <b>discovery engine</b> takes a problem you can score.", "It keeps proposing candidates, running your evaluator on each, and improving the best. It can go on for hours or weeks, backed by a team of models."],
        pair: [{ title: "Coding assistant", text: "an instruction in, code out, once" }, { title: "Discovery engine", text: "a score to beat, round after round", tone: "green" }],
        metrics: { best: "nothing yet", el: "0 of 8", who: "nobody yet" },
        focus: ["you", "engine", "evaluator"],
        scene: { ents: { you, evaluator, engine }, links: { h: L("you", "engine"), e: L("you", "evaluator"), ev: L("engine", "evaluator") }, flows: [loop(0.35)] },
      },
      {
        short: "Your three jobs", chapter: "how", title: "You stay the decision maker: three things to write",
        body: ["A retailer must choose how many units to order at a time. Order often and you pay an <b>ordering cost</b> each time. Order rarely and you pay to <b>hold stock</b>.", "You write the problem: the <b>objective</b>, the <b>evaluator</b> and the <b>bounds</b>. The engine does the rest."],
        table: { head: ["You write", "Here"], rows: [["the objective", "total cost for a year, as low as possible"], ["the evaluator", "tests that return that cost for one order size"], ["the bounds", "order 50 to 3,000 units at a time"]] },
        metrics: { best: "nothing yet", el: "0 of 8", who: "nobody yet" },
        focus: ["you", "engine", "evaluator"],
        scene: (s) => { s.ents.evaluator = Object.assign({}, evaluator, { tags: [tag("tests that return a score", "amber")] }); s.links.h = L("you", "engine", { label: "objective and bounds", labelAt: 0.65 });
          s.flows = [{ route: ["h"], kind: "write", label: "the problem", rate: 0.3, speed: 35 }, { route: ["e"], kind: "write", label: "the tests", rate: 0.3, speed: 35 }]; return s; },
      },
      {
        short: "Smooth", chapter: "concept", title: "A smooth landscape: one bowl, one bottom",
        body: ["Each bar is the <b>cost</b> of the best order size in one region, from 50 units on the left to 3,000 on the right. Lower is better.", "With only ordering and holding costs, the curve is one bowl. A <b>greedy climber</b> moves in steps of 20 and keeps a step only if it is cheaper. Stepping downhill is enough to find the bottom."],
        changes: ["+ The landscape: eight regions of order size", "+ One greedy climber"],
        metrics: { best: { v: "found it", tone: "green" }, el: "0 of 8", who: "one greedy climber" },
        scene: (s) => { s.ents.evaluator = evaluator; s.links.h = L("you", "engine"); Object.assign(s.ents, bars(SMOOTH, 2));
          s.ents.b0 = Object.assign({}, s.ents.b0, { tags: [tag("50 units", "muted")] }); s.ents.b7 = Object.assign({}, s.ents.b7, { tags: [tag("3,000 units", "muted")] });
          s.ents.climber = climber(2, [tag("found the bottom", "green")]); s.flows = [loop(0.3)]; return s; },
      },
      {
        short: "Rugged", chapter: "problem", title: "A rugged landscape: steps, a cliff and ripples",
        body: ["Real costs are not a bowl. Supplier <b>discount tiers</b> cut the cost in steps, a <b>warehouse limit</b> adds a cliff, and the curve ripples.", "A greedy climber starts again near the left, among the small orders."],
        table: { head: ["What changed", "Effect on the cost"], rows: [["a discount tier at 700 units", "a step down"], ["a second tier at 1,600 units", "another step down"], ["a warehouse limit above 2,200", "a cliff: cost climbs fast"], ["ripples", "small dips everywhere"]] },
        metrics: { best: "searching", el: "0 of 8", who: "one greedy climber" },
        scene: (s) => { Object.assign(s.ents, bars(RUGGED, -1)); s.ents.b7 = Object.assign({}, s.ents.b7, { tint: "red", tags: [tag("warehouse limit", "red")] }); s.ents.climber = climber(1); return s; },
      },
      {
        short: "Stuck", chapter: "problem", title: "The greedy climber sticks in the first dip",
        body: ["The climber steps downhill into the first dip, then stops. Every step of 20, either way, is <b>uphill</b>.", "That dip is a <b>local minimum</b>: lower than its surroundings, not the lowest point. Nothing in the greedy rule can cross the climb to the next discount tier."],
        callout: { kind: "warn", text: "A local minimum looks like the bottom until something jumps out of it. Every optimiser knows this trap." },
        metrics: { best: { v: "stuck above it", tone: "red" }, el: "0 of 8", who: "one greedy climber" },
        scene: (s) => { s.ents.b7 = Object.assign({}, s.ents.b7, { tags: [] }); s.ents.b4 = Object.assign({}, s.ents.b4, { tint: "green", tags: [tag("the real bottom", "green")] });
          s.ents.climber = climber(1, [tag("stuck: every step is uphill", "red")]); return s; },
      },
      {
        short: "Population", chapter: "technique", title: "Search with a population, and keep an elite in every region",
        body: ["Instead of one climber, the engine runs a <b>population</b> of candidates at once, spread across the whole range.", "It keeps the best candidate found in each of eight regions: the <b>map of elites</b>. Each generation, most new candidates start from an elite and jump as far as the <b>mutation step</b> allows."],
        changes: ["+ A population of 12 candidates", "+ A map of elites: one slot per region", "~ Mutation step: 120 units"],
        metrics: { best: "searching", el: "8 of 8", who: "a population of 12" },
        scene: (s) => { s.ents.climber = climber(1); s.ents.b4 = Object.assign({}, s.ents.b4, { tags: [] }); s.ents.crowd = crowd([tag("spread across the range", "violet")]); s.ents.elites = elites(FULL);
          s.links.em = L("engine", "elites", { style: "dashed" }); s.flows = [loop(0.6), { route: ["em"], kind: "write", label: "elite", rate: 0.3, speed: 30 }]; return s; },
      },
      {
        short: "One percent", chapter: "solution", title: "The elite pulls the population over the hill",
        body: ["The elite kept in the region of the answer gives the population a place to restart from. Jumps from it cross the climb that stopped the climber, and the search lands <b>within one percent</b> of the true minimum.", "The map of elites is what stops a search forgetting a promising region."],
        callout: { kind: "tip", text: "If the search stalls, raise the mutation step: small jumps cannot leave a dip." },
        metrics: { best: { v: "within one percent", tone: "green" }, el: "8 of 8", who: "a population of 12" },
        focus: ["crowd", "b4", "elites"],
        scene: (s) => { s.ents.crowd = crowd([tag("within one percent", "green")]); s.ents.b4 = Object.assign({}, s.ents.b4, { tags: [tag("the real bottom", "green")] }); s.flows = [loop(0.5)]; return s; },
      },
      {
        short: "When to use it", chapter: "insight", title: "Use it for an optimisation in disguise",
        body: ["It is not for everyday development. Use it when the problem is really a search: too large for a person, hundreds of parameters, and a cost you can compute.", "The method: find a real search problem. Bring the <b>domain expert</b>, because turning the business into an objective with bounds is the hard part. Write the evaluator. Then let the engine experiment."],
        table: { head: ["Good fit", "Examples"], rows: [["operations research", "planning stock, routes and staff"], ["kernels", "small code that runs billions of times"], ["schedules", "what runs where, and when"], ["already shortened", "data-centre scheduling, chip layout, matrix multiplication, model training time"]] },
        metrics: { best: { v: "within one percent", tone: "green" }, el: "8 of 8", who: "a population of 12" },
        focus: ["you", "evaluator", "engine"],
        scene: (s) => { s.ents.crowd = crowd(); s.ents.b4 = Object.assign({}, s.ents.b4, { tags: [] }); s.ents.you = Object.assign({}, you, { tags: [tag("with the domain expert", "muted")] }); s.flows = [loop(0.4)]; return s; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A coding assistant writes code once; a <b>discovery engine</b> keeps proposing and scoring candidates.", "You stay the decision maker: write the <b>objective</b>, the <b>evaluator</b> and the <b>bounds</b>.", "A <b>greedy climber</b> finds the bottom of a smooth bowl but sticks in a <b>local minimum</b> on rugged ground.", "A <b>population</b> with a <b>map of elites</b> keeps every promising region and jumps over the hills.", "Worth it for an optimisation in disguise: too large for a person, with a cost you can compute."],
        metrics: { best: { v: "within one percent", tone: "green" }, el: "8 of 8", who: "a population of 12" },
        frame: "all",
        scene: (s) => { s.ents.you = you; s.flows = [loop(0.4)]; return s; },
      },
    ],
  };
})();
