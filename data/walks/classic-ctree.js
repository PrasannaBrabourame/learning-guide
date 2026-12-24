/* Walkthrough on the Twenty questions tab: the class on its chart, four first questions scored by the
   purity they buy, the best one splitting the chart, greed growing the rest, a deep tree memorising,
   one learner moving house, and the sentence a teacher can read aloud. */
(window.WALKS = window.WALKS || {})["classic-ctree"] = (function () {
  /* the floor is the tab's chart: x is minutes read a day, up the chart (toward -y) is comprehension.
     30 studied learners and 12 held out, nudged apart but never across any line the tree could draw */
  const STUDIED = [[-3.7, 3.47], [-4.94, 0.31], [-3.76, 1.29], [-8.26, 2.49], [-8.68, -1.22], [-5.54, -0.72], [-4.9, 1.46], [-10, -0.32], [-3.37, 0.21], [-5.95, 1.93], [-8.49, 1.36], [-2.57, 3.67], [-7.9, 0.35],
    [1.05, -6.67], [9.57, -6.19], [10.61, -1.81], [11.02, -2.89], [0.84, -8.11], [0.7, -4.16], [9.57, -4.16], [2.05, -7.47], [4.43, -2.13], [6.74, -8.05], [2.1, -6.19], [4.9, -7.22], [5.88, -1.32],
    [0.23, -1.62], [9.96, -8.42], [-6.77, 2.9], [-3.73, -1.12]];
  const RED = (i) => i < 13 || i === 26 || i === 27;
  const HELD = [[-6.37, -1.55], [-5.43, 2.96], [-6.77, 1.12], [-3.36, 2.37], [-9.85, -1.46], [-9.05, 0.34], [3.38, -2.59], [8.81, -8.33], [10.38, -4.97], [7.84, -7.71], [3.75, -3.68], [9.98, -7.27]];
  const MOVED = [-1.87, -1.62];
  const studied = {};
  STUDIED.forEach(([x, y], i) => { studied["s" + i] = { type: "person", x, y, s: 0.85, tint: RED(i) ? "red" : "teal" }; });
  /* the tree's regions at each depth, as floor rectangles [x, y, w, d, 0 = flag | 1 = on track], straight from the tab's tree */
  const D1 = [[-12.13, -1.02, 25.2, 6.29, 0], [-12.13, -9.34, 25.2, 8.32, 1]];
  const D2 = [[-12.13, 2.03, 25.2, 3.25, 0], [-12.13, -1.02, 25.2, 3.05, 0], [-12.13, -9.34, 5.13, 8.32, 0], [-7, -9.34, 20.07, 8.32, 1]];
  const D5 = [[-12.13, 2.03, 5.13, 3.25, 0], [-7, 2.03, 2.33, 3.25, 1], [-4.67, 2.03, 17.73, 3.25, 0], [-12.13, -1.02, 25.2, 3.05, 0], [-12.13, -9.34, 5.13, 8.32, 0], [-7, -2.03, 4.67, 1.02, 1],
    [-2.33, -2.03, 4.67, 1.02, 0], [2.33, -2.03, 10.73, 1.02, 1], [-7, -9.34, 14, 7.31, 1], [7, -7.11, 6.07, 5.08, 1], [7, -9.34, 6.07, 2.23, 0]];
  const M2 = [[-12.13, -1.02, 12.13, 6.29, 0], [-12.13, -9.34, 12.13, 8.32, 0], [0, -9.34, 7, 14.62, 1], [7, -9.34, 6.07, 14.62, 1]];
  const X0 = -12.13, X1 = 13.07, Y0 = -9.34, Y1 = 5.28;
  const chart = { type: "zone", x: X0, y: Y0, w: X1 - X0, d: Y1 - Y0, label: "The class chart", labelAt: "back", tint: "slate" };
  const axes = {
    mins: { from: [X0, Y1 + 0.6], to: [X1, Y1 + 0.6], label: "more minutes a day", labelAt: 0.7, style: "dashed" },
    comp: { from: [X0 - 0.6, Y1], to: [X0 - 0.6, Y0], label: "higher comprehension", labelAt: 0.8, style: "dashed" },
  };
  /* swap the regions on the floor: old ones fade, new ones arrive */
  const regions = (sc, list, tag) => {
    for (const id in sc.ents) if (id.startsWith("z")) delete sc.ents[id];
    delete sc.ents.chart;
    list.forEach(([x, y, w, d, c], i) => { sc.ents["z" + tag + i] = { type: "zone", x, y, w, d, tint: c ? "teal" : "red" }; });
    return sc;
  };
  const cut = (from, to, label, at) => ({ from, to, label, labelAt: at, heads: "none", labelTone: "violet" });
  const held = (wrong) => { const o = {}; HELD.forEach(([x, y], i) => { o["h" + i] = { type: "person", x, y, s: 0.8, tint: i < 6 ? "red" : "teal", state: wrong.includes(i) ? "hot" : "lit" }; }); return o; };
  const bar = (x, v, tint, label) => ({ type: "bar", x, y: 10, v, max: 0.5, ghost: true, s: 1.15, tint, label, tags: [{ text: v.toFixed(2), tone: tint === "green" ? "green" : tint === "rose" ? "red" : "amber" }] });
  return {
    title: "Twenty questions, asked greedily",
    summary: "Thirty learners on the chart. Score four first questions by the purity they buy, let the best one split the chart, grow the tree greedily until it memorises, move one learner and watch the map redraw, then read the tree aloud.",
    plain: "a decision tree is twenty questions played against data. Each yes-or-no question splits the class in two, and a good question leaves each half purer than the mix it started from. This walk scores four first questions and lets the best one split the chart. It grows the tree one greedy question at a time until it memorises the class, then moves a single learner to show how fragile it is. It ends with the reason people forgive all of this: you can read a tree aloud.",
    reallife: "A game of twenty questions about an animal. \"Does it live in water?\" is a good first question: either answer narrows things a lot. \"Is its name longer than five letters?\" splits the animals and narrows nothing. A player who needs forty questions to pin down one odd animal has memorised that game, not learnt animals.",
    startby: "Press Next to score the first questions, then watch the chart split into coloured regions as the tree grows. Arrow keys work too.",
    terms: [
      ["comprehension", "how well a learner understands what they read, as a score"],
      ["decision tree", "a machine that asks one yes-or-no question at a time until it reaches an answer; it reads like a flowchart"],
      ["split", "one yes-or-no question that divides the learners in two"],
      ["purity", "how one-sided a group is: all red or all teal is pure, half and half is not"],
      ["purity bought", "how much purer the two halves are than the mix, from 0 (decides nothing) to 0.50 (sorts the whole room)"],
      ["region", "one patch of the chart where the tree gives the same answer"],
      ["flag", "mark a learner as needing support"],
      ["greedy", "always taking the best next question, never looking two questions ahead"],
      ["questions deep", "how many questions in a row the tree may ask: its depth"],
      ["held-out learners", "twelve kept aside to test the tree on people it never saw"],
      ["memorise", "fit the studied learners perfectly, odd ones included, and do worse on new ones"],
      ["U-curve", "results on new learners first get better, then worse, as a machine is allowed to memorise more"],
      ["unstable", "a small change in the data rebuilding the whole tree"],
      ["forest", "many trees, each voting, so no single fragile tree decides"],
    ],
    metrics: [{ k: "deep", label: "Questions deep" }, { k: "reg", label: "Regions" }, { k: "seen", label: "Right on studied" }, { k: "unseen", label: "Right on held-out" }],
    legend: [],
    goals: [
      { text: "How a question is scored by the purity it buys", step: 2 },
      { text: "Why the tree grows greedily, one question at a time", step: 4 },
      { text: "How a deep tree memorises, and how held-out learners catch it", step: 6 },
      { text: "Why one learner moving can redraw the whole tree", step: 7 },
      { text: "Why a tree you can read aloud is often worth it", step: 8 },
    ],
    steps: [
      {
        short: "The class", chapter: "concept", title: "A tree plays twenty questions with the class",
        body: ["Thirty learners stand on the chart: red if they needed support, teal if they stayed on track. A <b>decision tree</b> sorts them by asking yes-or-no questions, one at a time.", "Each question is a <b>split</b>: it divides the class in two. A good question leaves each half <b>purer</b> than the mix it started from."],
        callout: { kind: "tip", text: "A nurse asks \"fever above 38?\" first because each answer is more decided than the waiting room was. \"Born on a Tuesday?\" splits the room and decides nothing." },
        metrics: { deep: "0", reg: "1", seen: "–", unseen: "–" },
        scene: { ents: Object.assign({ chart }, studied), links: Object.assign({}, axes), flows: [] },
      },
      {
        short: "Score them", chapter: "how", title: "Score every first question",
        body: ["Four first questions are on offer. Each is scored by the <b>purity it buys</b>: 0 means it decides nothing, 0.50 means one question sorts the whole room.", "<b>Comprehension under 54?</b> buys 0.27. Comprehension under 74? buys only 0.10. The best is worth <b>roughly triple</b> the worst."],
        table: { head: ["First question", "Purity bought"], rows: [["comprehension under 54?", "0.27"], ["reads fewer than 24 minutes?", "0.22"], ["reads fewer than 36 minutes?", "0.13"], ["comprehension under 74?", "0.10"]] },
        callout: { kind: "idea", text: "That comparison, applied over and over, is the whole algorithm." },
        metrics: { deep: "0", reg: "1", seen: "–", unseen: "–" },
        focus: ["q24", "q36", "q54", "q74"],
        scene: (p) => { p.ents.q24 = bar(-9, 0.22, "amber", "under 24 minutes?"); p.ents.q36 = bar(-3, 0.13, "amber", "under 36 minutes?");
          p.ents.q54 = bar(3, 0.27, "green", "comprehension under 54?"); p.ents.q74 = bar(9, 0.10, "rose", "comprehension under 74?"); return p; },
      },
      {
        short: "First split", chapter: "technique", title: "The best question splits the chart in two",
        body: ["Left to itself, the machine tries many cut-offs and keeps the best: <b>comprehension under 55?</b> Below the line, flag. Above it, on track.", "Now there are <b>two regions</b>. Already 87% of the studied learners stand in the region of their own colour."],
        changes: ["+ Question 1: comprehension under 55?", "+ 2 regions: flag below, on track above"],
        metrics: { deep: "1", reg: "2", seen: "87%", unseen: "–" },
        scene: (p) => { for (const q of ["q24", "q36", "q54", "q74"]) delete p.ents[q]; regions(p, D1, "a");
          p.links.c55 = cut([X0, -1.02], [X1, -1.02], "comprehension under 55?", 0.3); return p; },
      },
      {
        short: "Greedy", chapter: "technique", title: "Then the next question, greedily",
        body: ["On the on-track side comes a second question: <b>fewer than 15 minutes a day?</b> Yes means flag. The chart now has four regions.", "Every question after the first is chosen <b>greedily</b>: the best split now, with no looking ahead. That is why trees are fast, and why a bad early question can never be fixed later."],
        changes: ["+ Question 2: fewer than 15 minutes a day?", "~ Regions: 2 → 4", "~ Right on studied: 87% → 90%"],
        metrics: { deep: "2", reg: "4", seen: "90%", unseen: "–" },
        scene: (p) => { regions(p, D2, "b"); p.links.m15 = cut([-7, -1.02], [-7, Y0], "fewer than 15 minutes?", 0.55); return p; },
      },
      {
        short: "Too deep", chapter: "problem", title: "Grow it deep, and it memorises",
        body: ["Let it go <b>five questions deep</b>. It carves <b>11 rectangles</b>, several existing just to capture one unusual learner, like the teal learner ringed here.", "Every studied learner now stands in a region of its own colour: <b>100% right</b> on the class it studied. That sounds like success."],
        changes: ["~ Questions deep: 2 → 5", "~ Regions: 4 → 11", "~ Right on studied: 90% → 100%"],
        metrics: { deep: { v: "5", tone: "amber" }, reg: { v: "11", tone: "amber" }, seen: { v: "100%", tone: "amber" }, unseen: "–" },
        scene: (p) => { regions(p, D5, "c"); delete p.links.c55; delete p.links.m15;
          p.ents.s28 = Object.assign({}, p.ents.s28, { state: "lit", tags: [{ text: "a rectangle just for one", tone: "amber" }] }); return p; },
      },
      {
        short: "Held out", chapter: "problem", title: "Test it on twelve it never saw",
        body: ["Twelve <b>held-out learners</b> were kept aside, never shown to the tree. They stand out here; the studied class fades back.", "The deep tree gets only <b>58%</b> of them right. The ringed ones land in a region of the wrong colour: perfect in rehearsal, worse on new people."],
        table: { head: ["Questions deep", "Studied", "Held-out"], rows: [["1", "87%", "83%"], ["2", "90%", "92%"], ["4", "93%", "92%"], ["5", "100%", "58%"]] },
        callout: { kind: "warn", text: "The deeper it grows, the more it can memorise: the same rise and fall the training lab calls the U-curve." },
        metrics: { deep: { v: "5", tone: "amber" }, reg: { v: "11", tone: "amber" }, seen: { v: "100%", tone: "amber" }, unseen: { v: "58%", tone: "red" } },
        scene: (p) => { for (const id in p.ents) if (id.startsWith("s")) p.ents[id] = Object.assign({}, studied[id], { state: "dim" });
          Object.assign(p.ents, held([0, 1, 7, 9, 11])); p.ents.h7.tags = [{ text: "held out, got wrong", tone: "red" }]; return p; },
      },
      {
        short: "Moves house", chapter: "problem", title: "One learner moves house, and the map redraws",
        body: ["Back to two questions deep. One borderline red learner now reads <b>four minutes a day less</b>.", "The best first question flips to <b>fewer than 30 minutes?</b>, and the boundaries shift across the whole chart. One different early choice cascades into every choice after it: the tree is <b>unstable</b>."],
        callout: { kind: "idea", text: "This is why forests of many trees, each voting, beat any single tree." },
        changes: ["~ One learner: 30 → 26 minutes a day", "~ Question 1: comprehension under 55? → fewer than 30 minutes?"],
        metrics: { deep: "2", reg: "4", seen: "90%", unseen: "100%" },
        scene: (p) => { regions(p, M2, "d"); Object.assign(p.ents, studied, held([]));
          p.ents.s26 = Object.assign({}, studied.s26, { x: MOVED[0], y: MOVED[1], state: "hot", tags: [{ text: "4 minutes less", tone: "red" }] });
          p.links.m30 = cut([0, Y1], [0, Y0], "fewer than 30 minutes?", 0.15); return p; },
      },
      {
        short: "Read aloud", chapter: "insight", title: "Why anyone forgives all this",
        body: ["Put the learner back. Two questions deep, the tree is a sentence: <b>comprehension under 55, or fewer than 15 minutes a day, so flag</b>.", "It is the one machine here a teacher can <b>read aloud</b>. When a decision must be explained to a person, that sentence is worth several points of accuracy."],
        callout: { kind: "tip", text: "Right on 90% of the studied learners and 92% of the held-out twelve, and every verdict comes with its reason." },
        metrics: { deep: "2", reg: "4", seen: "90%", unseen: "92%" },
        focus: ["rule", "teacher"],
        scene: (p) => { regions(p, D2, "e"); delete p.links.m30; Object.assign(p.ents, held([0]));
          p.ents.s26 = Object.assign({}, studied.s26);
          p.links.c55 = cut([X0, -1.02], [X1, -1.02], "comprehension under 55?", 0.3); p.links.m15 = cut([-7, -1.02], [-7, Y0], "fewer than 15 minutes?", 0.55);
          p.ents.rule = { type: "doc", x: -4, y: 11.5, s: 1.5, lines: 5, label: "The rule", tags: [{ text: "otherwise: on track", tone: "green" }, { text: "fewer than 15 minutes: flag", tone: "red" }, { text: "comprehension under 55: flag", tone: "red" }] };
          p.ents.teacher = { type: "person", x: -8.5, y: 15, s: 1.4, tint: "sand", label: "A teacher reads it" }; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A <b>decision tree</b> plays twenty questions: each split divides the class in two.", "A question is scored by the <b>purity it buys</b>, from 0 to 0.50; the best here buys roughly triple the worst.", "It grows <b>greedily</b>: best split now, never looking ahead, so a bad early question stays.", "Grown deep it <b>memorises</b>: 100% on the studied class, 58% on the held-out twelve.", "One learner moving can redraw it all, which is why <b>forests</b> vote; and a short tree can be <b>read aloud</b>."],
        metrics: { deep: "2", reg: "4", seen: "90%", unseen: "92%" },
        frame: "all",
      },
    ],
  };
})();
