/* Walkthrough on The new kid tab: the class stands on its own chart, a new kid arrives, the nearest
   learners vote into two piles, one corrupted record fools k = 1, seven neighbours outvote it, and
   every answer turns out to be a search. */
(window.WALKS = window.WALKS || {})["classic-cknn"] = (function () {
  /* the floor is the tab's chart: x is minutes read a day, and up the chart (toward -y) is comprehension.
     Positions follow the tab's 31 learners, nudged apart so nobody stands on anybody; the votes match it. */
  const SPOTS = [[-4.1, -0.5], [-5.3, 3.1], [-3, 3.5], [-2.7, 1.2], [-9.2, 0.4], [-2.7, 4.8], [-5.4, 4.2], [-4.5, 2.3], [-7.8, -1.5], [-6.2, -0.5], [-3.3, 2.2], [-8.4, -0.5], [-4.1, 3.5], [-6.7, 0.7], [-7.3, -0.3],
    [3.1, -7.2], [8.8, -3.5], [0.2, -4], [2.4, -4.5], [9.2, -2.4], [5.5, -3.1], [4.2, -7.5], [10.1, -8], [5.3, -7.3], [12, -3.4], [2.5, -6.3], [5.2, -6.1], [6.4, -6.1], [7.4, -6.6], [-0.7, -6], [-5.6, 2]];
  const learners = {};
  SPOTS.forEach(([x, y], i) => { learners["l" + i] = { type: "person", x, y, s: 0.85, tint: i < 15 || i === 30 ? "red" : "teal" }; });
  const chart = { type: "zone", x: -10.5, y: -9.5, w: 24, d: 16, label: "The class chart", labelAt: "back", tint: "slate" };
  const axes = {
    mins: { from: [-10.5, 6.5], to: [13.5, 6.5], label: "more minutes a day", labelAt: 0.62, style: "dashed" },
    comp: { from: [-10.5, 6.5], to: [-10.5, -9.5], label: "higher comprehension", labelAt: 0.82, style: "dashed" },
  };
  const AT = [-3.7, 0.6], BESIDE = [-6.6, 2];
  const kid = (spot, tint, tags) => ({ type: "person", x: spot[0], y: spot[1], s: 1.35, tint, label: "The new kid", tags });
  const pile = (x, y, tint, label, n, max, tone) => ({ type: "stack", x, y, s: 0.95, tint, label, n, max, tags: [{ text: n + (n === 1 ? " vote" : " votes"), tone }] });
  /* the k nearest send their vote along a link into the pile of their own colour */
  const vote = (sc, voters) => {
    for (const id in sc.links) if (id.startsWith("v")) delete sc.links[id];
    sc.flows = [];
    let red = 0;
    for (const id of voters) {
      const isRed = sc.ents[id].tint === "red"; if (isRed) red++;
      sc.links["v" + id] = { from: id, to: isRed ? "sup" : "ont", style: "dashed" };
      sc.flows.push({ route: ["v" + id], kind: isRed ? "bad" : "res", rate: 0.4, max: 2, speed: 42 });
    }
    const k = voters.length;
    sc.ents.sup = pile(-1.5, 14.5, "red", "Needs support", red, k, "red");
    sc.ents.ont = pile(4, 9, "teal", "On track", k - red, k, "green");
    return sc;
  };
  const FIVE = ["l3", "l0", "l10", "l7", "l30"];
  const SEVEN = ["l30", "l13", "l1", "l7", "l14", "l6", "l9"];
  return {
    title: "Ask the nearest, and choose how many",
    summary: "A new kid joins the class. The machine keeps all 31 past learners and lets the nearest ones vote. Watch one corrupted record fool it at k = 1, seven neighbours outvote it, and every answer turn out to be a search.",
    plain: "this machine refuses to learn. It keeps every past learner, each marked needs support or on track, and when a new learner arrives it lets the k most similar ones vote. This walk puts a new kid on the class chart, lets five neighbours vote, corrupts one memory so that one neighbour lies, lets seven neighbours outvote it, and shows why every answer is a search.",
    reallife: "Choosing a film by asking friends with similar taste. Ask one friend and their odd taste decides for you. Ask seven and one odd friend is outvoted. Ask everyone you know and you get the most popular film, not the one for you.",
    startby: "Press Next to put the new kid on the chart and watch the nearest learners vote into the two piles. Arrow keys work too.",
    terms: [
      ["comprehension", "how well a learner understands what they read, as a score"],
      ["needs support", "a past learner recorded as needing help: the red ones"],
      ["on track", "a past learner recorded as doing fine: the teal ones"],
      ["nearest", "closest on the chart: the most similar minutes and comprehension"],
      ["k", "how many of the nearest stored learners get a vote"],
      ["vote", "one neighbour's recorded answer, counted toward the verdict"],
      ["verdict", "the answer the machine gives for the new kid: the side with more votes"],
      ["lazy learner", "a machine with no training step: all the work happens when a question arrives"],
      ["corrupted record", "one stored learner whose recorded answer was changed to the wrong one"],
      ["vector database", "a store built to answer \"which saved examples are most like this one\" quickly, even among millions"],
    ],
    metrics: [{ k: "mem", label: "Remembered" }, { k: "k", label: "Neighbours asked (k)" }, { k: "verdict", label: "Verdict for the new kid" }],
    legend: [{ kind: "bad", label: "a vote: needs support" }, { kind: "res", label: "a vote: on track" }],
    goals: [
      { text: "Why this machine has no training step at all", step: 1 },
      { text: "How the k nearest learners vote on a new one", step: 3 },
      { text: "How one corrupted record fools k = 1, and why seven outvote it", step: 5 },
      { text: "Why every answer is a search, and where vector databases come in", step: 6 },
    ],
    steps: [
      {
        short: "Remember", chapter: "concept", title: "It keeps every learner, and learns nothing",
        body: ["The class stands on a chart: <b>minutes read a day</b> one way, <b>comprehension</b> the other. Red learners needed support. Teal learners stayed on track.", "This machine keeps all thirty-one exactly as they are. There is <b>no rule</b> and <b>no training step</b>: just stored learners and a tape measure."],
        callout: { kind: "idea", text: "A lazy learner: all the work waits until a question arrives." },
        metrics: { mem: "31 learners", k: "–", verdict: "–" },
        scene: { ents: Object.assign({ chart }, learners), links: Object.assign({}, axes), flows: [] },
      },
      {
        short: "New kid", chapter: "how", title: "A new kid lands on the chart",
        body: ["A new kid joins: <b>22 minutes</b> of reading a day and a comprehension score of <b>47</b>. That puts them among the red learners.", "<b>Nearest</b> means most similar: the closest minutes and comprehension. The machine will ask the nearest few, not the whole class."],
        changes: ["+ The new kid, at 22 minutes and 47"],
        metrics: { mem: "31 learners", k: "–", verdict: "?" },
        focus: ["kid", "l3", "l0", "l10", "l7", "l30", "l9", "l12", "l2"],
        scene: (p) => { p.ents.kid = kid(AT, "amber", [{ text: "47 comprehension", tone: "muted" }, { text: "22 minutes a day", tone: "muted" }]); return p; },
      },
      {
        short: "Five vote", chapter: "technique", title: "The five nearest vote",
        body: ["Set <b>k</b> to 5. The machine finds the five learners closest to the new kid. Each casts one <b>vote</b>: its own recorded answer.", "All five needed support. Five votes to none, so the verdict is <b>needs support</b>."],
        changes: ["+ k = 5: the five nearest learners are asked", "+ Votes: 5 needs support, 0 on track", "~ Verdict: needs support"],
        callout: { kind: "tip", text: "No rule was learnt. The answer came from five stored learners and a tape measure." },
        metrics: { mem: "31 learners", k: "5", verdict: { v: "needs support", tone: "red" } },
        focus: ["kid", "sup", "ont"].concat(FIVE),
        scene: (p) => { p.ents.kid = kid(AT, "amber", [{ text: "verdict: needs support", tone: "red" }]); return vote(p, FIVE); },
      },
      {
        short: "One lie", chapter: "problem", title: "One corrupted record, and k = 1",
        body: ["Now corrupt one memory. A red learner's record is changed to say <b>on track</b>. It is ringed here.", "Put the new kid right beside it and set k to <b>1</b>. The only voice is the corrupted record, so the verdict is on track. <b>One wrong record</b> just decided a learner's support."],
        callout: { kind: "warn", text: "Ask exactly one neighbour and you inherit their mistakes." },
        changes: ["~ One stored record: needs support → on track", "~ The new kid: moved beside it", "~ k: 5 → 1"],
        metrics: { mem: "31 learners", k: "1", verdict: { v: "on track (wrong)", tone: "amber" } },
        focus: ["kid", "l30", "sup", "ont"],
        scene: (p) => { p.ents.l30 = Object.assign({}, p.ents.l30, { tint: "teal", state: "hot", tags: [{ text: "corrupted", tone: "red" }] });
          p.ents.kid = kid(BESIDE, "amber", [{ text: "verdict: on track", tone: "amber" }]); return vote(p, ["l30"]); },
      },
      {
        short: "Ask seven", chapter: "solution", title: "Ask seven, and the lie is outvoted",
        body: ["Same kid, same corrupted record. Set k to <b>7</b>. The record still votes on track, but six honest neighbours vote needs support.", "<b>Six to one</b>: the verdict rights itself. Small k trusts few voices and draws twitchy borders on the map of verdicts. Big k is calm but <b>blurs</b> real local pockets."],
        table: { head: ["Asked", "Votes", "Verdict"], rows: [["k = 1", "0 support, 1 on track", "on track: wrong"], ["k = 3", "2 support, 1 on track", "needs support"], ["k = 7", "6 support, 1 on track", "needs support"]] },
        callout: { kind: "tip", text: "Ask the whole class and you get the class's average answer, not one for this kid's corner of the chart." },
        metrics: { mem: "31 learners", k: "7", verdict: { v: "needs support", tone: "green" } },
        focus: ["kid", "sup", "ont"].concat(SEVEN),
        scene: (p) => { p.ents.kid = kid(BESIDE, "amber", [{ text: "verdict: needs support", tone: "red" }]); return vote(p, SEVEN); },
      },
      {
        short: "Question time", chapter: "insight", title: "All the work happens at question time",
        body: ["There was never a training step. So every question measures the distance to <b>every stored learner</b>, every time.", "Thirty-one learners is free. Thirty-one million is a <b>search problem</b>, and that is exactly the problem a <b>vector database</b> exists to solve."],
        table: { head: ["Remembered", "Measured for each question"], rows: [["31 learners", "31 distances: free"], ["31 million learners", "31 million distances: a search problem"]] },
        metrics: { mem: { v: "31, or 31 million", tone: "amber" }, k: "7", verdict: "–" },
        scene: (p) => { delete p.ents.sup; delete p.ents.ont; p.flows = [];
          for (const id in p.links) if (id.startsWith("v")) delete p.links[id];
          p.ents.kid = kid(BESIDE, "amber", [{ text: "measures everyone", tone: "amber" }]); delete p.ents.l30.tags;
          for (let i = 0; i < 31; i++) p.links["m" + i] = { from: "kid", to: "l" + i, style: "off", heads: "none" };
          p.ents.vdb = { type: "db", x: -15.5, y: -1, s: 1.3, tint: "violet", label: "Vector database", tags: [{ text: "built for millions", tone: "violet" }] };
          p.links.ask = { from: "kid", to: "vdb" };
          p.flows = [{ route: ["m24"], kind: "ping", rate: 0.5, max: 2 }, { route: ["m22"], kind: "ping", rate: 0.45, max: 2 }, { route: ["m15"], kind: "ping", rate: 0.4, max: 2 }, { route: ["ask"], kind: "req", label: "nearest?", rate: 0.3, back: "res", backLabel: "these 7", bounce: true }];
          return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["<b>No training</b>: the machine just remembers every learner, with a tape measure.", "A new learner gets the verdict of its <b>k nearest</b>, by vote.", "<b>k = 1</b> lets one corrupted record decide; <b>k = 7</b> outvotes it six to one.", "Small k draws twitchy borders; big k <b>blurs</b> real local pockets.", "Every answer measures everything stored: fine for 31, a <b>search problem</b> for millions, which vector databases solve."],
        metrics: { mem: "31 learners", k: "7", verdict: { v: "needs support", tone: "green" } },
        frame: "all",
        scene: (p) => { for (const id in p.links) if (id.startsWith("m")) delete p.links[id];
          p.ents.kid = kid(BESIDE, "amber"); delete p.ents.vdb.tags; return vote(p, SEVEN); },
      },
    ],
  };
})();
