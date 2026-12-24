/* Walkthrough on The food trucks tab: sixty unlabelled learners, three trucks parked anywhere, the two
   beats (walk to the nearest truck, drive to the middle) until nothing moves, a parking that traps it,
   and why choosing how many trucks stays a human job. */
(window.WALKS = window.WALKS || {})["classic-ckmeans"] = (function () {
  /* the floor is the tab's chart: x is minutes read a day, up the chart (toward -y) is comprehension.
     The tab's sixty learners, nudged apart; every learner's nearest truck on the floor is the tab's own */
  const SPOTS = [[-11.29, 3.86], [-10.81, 4.61], [-9.6, 2.35], [-9.14, 5.25], [-10.61, 5.48], [-7.96, 5.3], [-9.06, 1.64], [-6.45, 3.09], [-7.07, 5.13], [-6.68, 1.31],
    [-6.84, 4.09], [-8.53, 4.63], [-9.95, 4.88], [-11.35, 2.09], [-10.49, 2.37], [-11.17, 2.97], [-8.23, 1.95], [-6.47, 2.19], [-7.65, 4.46], [-7.33, 1.93],
    [8.04, -1.25], [2.53, -4.11], [4.07, -1.52], [6.63, -3.86], [3.72, -2.35], [5.71, -1.89], [3.14, -3.45], [6.09, -1.1], [7.44, -4.21], [5.93, -4.41],
    [4.16, -4.8], [3.36, -5.21], [4.71, -5.49], [3.4, -4.31], [8.06, -3.57], [4.62, -2.24], [8.31, -2.11], [4.97, -1.42], [5.07, -4.67], [8.68, -2.93],
    [9.73, -5.76], [7.83, -7.21], [11.2, -6.75], [10.38, -6.38], [8.38, -9.42], [11.11, -5.87], [11.62, -7.54], [11.37, -8.4], [12.23, -8.2], [12.66, -7.41],
    [11.47, -9.29], [8.64, -6.5], [10.06, -9.61], [9.19, -9.82], [12.35, -9.09], [9.52, -6.63], [10.65, -8.93], [8.12, -8.06], [8.72, -7.38], [12.01, -6.4]];
  /* where the trucks stand: parked anywhere, settled, trapped, and four of them */
  const START = [[-4.67, 0], [7, -2.03], [9.33, -8.53]];
  const DONE = [[-8.77, 3.35], [5.52, -3.18], [10.29, -7.68]];
  const TRAP = [[-10.02, 3.58], [-7.75, 3.16], [7.9, -5.43]];
  const FOURS = [[-8.77, 3.35], [4.44, -3.53], [10.29, -7.68], [7.13, -2.66]];
  /* which truck each learner ends up with (0 = truck 1), straight from the tab */
  const GOOD = "0".repeat(20) + "1".repeat(20) + "2".repeat(20);
  const TRAPPED = "000001111111000011112222222222222222222222222222222222222222";
  const FOUR = "000000000000000000002112121221111121211233333333333333333333".replace(/[23]/g, (c) => (c === "2" ? "3" : "2"));
  const TINT = ["red", "amber", "teal", "violet"];
  const X0 = -12.3, X1 = 13.6, Y0 = -10.7, Y1 = 6.4;
  const chart = { type: "zone", x: X0, y: Y0, w: X1 - X0, d: Y1 - Y0, label: "The class chart", labelAt: "back", tint: "slate" };
  const axes = {
    mins: { from: [X0, Y1 + 0.6], to: [X1, Y1 + 0.6], label: "more minutes a day", labelAt: 0.7, style: "dashed" },
    comp: { from: [X0 - 0.6, Y1], to: [X0 - 0.6, Y0], label: "higher comprehension", labelAt: 0.8, style: "dashed" },
  };
  /* colour every learner by the truck they walked to; no list means nobody has walked yet */
  const learners = (sc, list) => { SPOTS.forEach(([x, y], i) => { sc.ents["l" + i] = { type: "person", x, y, s: 0.7, tint: list ? TINT[+list[i]] : "slate" }; }); return sc; };
  const trucks = (sc, spots, tags) => {
    for (const id of ["t1", "t2", "t3", "t4"]) delete sc.ents[id];
    spots.forEach(([x, y], i) => { sc.ents["t" + (i + 1)] = { type: "block", x, y, s: 0.75, h: 30, tint: TINT[i], glyph: String(i + 1), label: "Truck " + (i + 1), tags: tags && tags[i] }; });
    return sc;
  };
  const fmt = (v) => v.toLocaleString("en-GB");
  /* the bars stand behind the chart, where they hide nobody */
  const bar = (x, v, tint, label, tone) => ({ type: "bar", x, y: -14.5, v, max: 2800, ghost: true, s: 1, tint, label, tags: [{ text: fmt(v), tone }] });
  const clear = (sc, prefix) => { for (const id in sc.links) if (id.startsWith(prefix)) delete sc.links[id]; for (const id in sc.ents) if (id.startsWith(prefix)) delete sc.ents[id]; return sc; };
  return {
    title: "Walk to the nearest truck, drive to the middle",
    summary: "Sixty learners and no labels. Park three trucks anywhere. Everyone walks to the nearest one, each truck drives to the middle of its crowd, and it repeats until nothing moves. Then watch a bad parking trap it, and see why choosing k is your job.",
    plain: "k-means finds groups that nobody labelled. You choose how many, k, and park that many trucks. Then two moves repeat: every learner walks to the nearest truck, and every truck drives to the middle of its crowd. This walk runs those two moves until nothing changes and re-parks the trucks into a trap. Then it tries two and four trucks, to show why choosing k stays a human job.",
    reallife: "Placing three post boxes in a new town. Put them anywhere, let every house use its nearest box, move each box to the middle of its houses, and repeat. Start two boxes on the same street and that street keeps two, while the far side of town walks for miles.",
    startby: "Press Next to park the trucks, then watch the two beats: crowds walk, trucks drive. Arrow keys work too.",
    terms: [
      ["comprehension", "how well a learner understands what they read, as a score"],
      ["unlabelled", "nobody wrote answers: the groups must come from the data alone"],
      ["crowd", "a bunch of learners standing close together on the chart"],
      ["k-means", "a machine that finds k groups by parking k trucks and moving them until nothing changes"],
      ["k", "how many trucks, so how many groups, you decided to look for"],
      ["truck", "a stand-in for the middle of one group: each learner belongs to the nearest one"],
      ["beat", "one of the two moves that repeat: walk, or drive"],
      ["middle", "the average spot of everyone who walked to a truck"],
      ["total walking distance", "everyone's walk to their truck, added up: the number each beat shrinks"],
      ["settled", "nobody switches truck and no truck moves, so nothing more can change"],
      ["strugglers", "the crowd that reads the fewest minutes and understands the least"],
      ["re-park", "start again with the trucks somewhere else"],
      ["local trap", "a parking the two moves cannot escape, even though a better one exists"],
    ],
    metrics: [{ k: "k", label: "Trucks (k)" }, { k: "beat", label: "Beat" }, { k: "dist", label: "Total walking distance" }],
    legend: [{ kind: "ping", label: "a learner walking to a truck" }],
    goals: [
      { text: "How groups come from the data, with no labels at all", step: 1 },
      { text: "The two beats: walk to the nearest truck, drive to the middle", step: 4 },
      { text: "Why the total only falls, so it always settles", step: 5 },
      { text: "How one bad parking traps it", step: 6 },
      { text: "Why choosing k is your job, not the machine's", step: 7 },
    ],
    steps: [
      {
        short: "No labels", chapter: "concept", title: "Sixty learners, and no labels at all",
        body: ["Sixty learners stand on the chart, all grey. Nobody wrote any answers: they are <b>unlabelled</b>.", "Yet you can see <b>crowds</b>. <b>k-means</b> finds them with food trucks, and you choose k, how many trucks. Here, three."],
        callout: { kind: "idea", text: "The groups must come from the data alone. Nobody will ever say which learner belongs where." },
        metrics: { k: "3", beat: "–", dist: "–" },
        scene: (() => learners({ ents: { chart }, links: Object.assign({}, axes), flows: [] }))(),
      },
      {
        short: "Park", chapter: "how", title: "Park the trucks anywhere",
        body: ["Park three trucks <b>anywhere</b>. Truck 1 lands in empty space, between two crowds.", "Nothing is decided yet. From here, two beats repeat: <b>walk</b>, then <b>drive</b>."],
        changes: ["+ Three trucks, parked anywhere"],
        metrics: { k: "3", beat: "next: walk", dist: "–" },
        focus: ["t1", "t2", "t3"],
        scene: (p) => trucks(p, START),
      },
      {
        short: "Walk", chapter: "how", title: "Beat one: everyone walks to the nearest truck",
        body: ["Every learner walks to their <b>nearest truck</b> and joins its group. The colours show who chose which.", "Add up every walk: the <b>total walking distance</b> is 2,709. The far corner walks a long way to truck 1."],
        changes: ["~ Every learner: grey → the colour of their nearest truck", "+ Total walking distance: 2,709"],
        metrics: { k: "3", beat: "walk", dist: "2,709" },
        scene: (p) => { learners(p, GOOD); p.ents.dist = bar(1, 2709, "amber", "Total walking distance", "amber");
          for (const i of [4, 13, 0]) p.links["w" + i] = { from: "l" + i, to: "t1", style: "dashed" };
          p.links.w4.label = "a long walk";
          p.flows = [4, 13, 0].map((i, n) => ({ route: ["w" + i], kind: "ping", rate: 0.35 + n * 0.05, max: 2, speed: 40 }));
          return p; },
      },
      {
        short: "Drive", chapter: "how", title: "Beat two: every truck drives to the middle",
        body: ["Each truck drives to the <b>middle</b> of its own group: the average spot of everyone who walked to it.", "Truck 1 drives a long way, into the heart of its crowd. Trucks 2 and 3 <b>barely move</b>."],
        changes: ["~ Truck 1: empty space → the middle of its crowd", "~ Trucks 2 and 3: a small shuffle"],
        metrics: { k: "3", beat: "drive", dist: "2,709" },
        focus: ["o1", "t1", "t2", "t3"],
        scene: (p) => { clear(p, "w"); p.flows = []; trucks(p, DONE);
          START.forEach(([x, y], i) => { p.ents["o" + (i + 1)] = { type: "zone", x: x - 0.7, y: y - 0.7, w: 1.4, d: 1.4, tint: TINT[i] };
            p.links["d" + (i + 1)] = { from: "o" + (i + 1), to: "t" + (i + 1), style: "dashed" }; });
          p.links.d1.label = "drives to the middle"; p.links.d1.labelAt = 0.4;
          return p; },
      },
      {
        short: "Settled", chapter: "solution", title: "Repeat until nothing moves",
        body: ["Walk again: nobody switches truck, but the walks are shorter. The total falls to <b>1,268</b>. Drive again: every truck is already in its middle.", "Nothing moves any more: it has <b>settled</b>. The reading groups were <b>found, not taught</b>, and naming them is still your job."],
        table: { head: ["Beat", "Total walking distance"], rows: [["first walk", "2,709"], ["second walk", "1,268"], ["third walk", "1,268: settled"]] },
        callout: { kind: "next", text: "Each beat can only shrink the total, so it always settles. But it settles at the nearest low point, not always the lowest." },
        metrics: { k: "3", beat: "settled", dist: { v: "1,268", tone: "green" } },
        scene: (p) => { clear(p, "o"); clear(p, "d"); p.ents.dist = bar(1, 1268, "green", "Total walking distance", "green");
          p.ents.you = { type: "person", x: -6, y: 12.5, s: 1.3, tint: "sand", label: "You name the groups" }; return p; },
      },
      {
        short: "Trap", chapter: "problem", title: "Two trucks in one corner: a trap",
        body: ["Re-park with two trucks among the <b>strugglers</b>. They split that one crowd between them, and truck 3 serves both other crowds from halfway.", "Step as long as you like. It settles at <b>2,261</b>, 78% worse than the best parking, and never escapes: a <b>local trap</b>."],
        table: { head: ["Parking", "Settles at"], rows: [["three trucks spread out", "1,268"], ["two trucks in one corner", "2,261: 78% worse"]] },
        callout: { kind: "warn", text: "Every single move made sense. The two beats only ever improve, so they cannot climb out of a bad start. Re-park and compare." },
        metrics: { k: "3", beat: "settled", dist: { v: "2,261", tone: "red" } },
        scene: (p) => { delete p.ents.you; learners(p, TRAPPED);
          trucks(p, TRAP, [null, [{ text: "two trucks, one crowd", tone: "red" }], [{ text: "serves two crowds", tone: "amber" }]]);
          p.ents.best = bar(-4, 1268, "green", "Best parking", "green"); p.ents.dist = bar(1, 2261, "red", "This parking", "red"); return p; },
      },
      {
        short: "Choose k", chapter: "tradeoff", title: "Choosing k is your job",
        body: ["Try four trucks. The fourth parks inside a real crowd and <b>splits it in two</b>, yet the total still falls, to <b>1,093</b>.", "More trucks <b>always</b> shrink the walking. So look for the k where one more truck stops buying much, then check the groups with your own eyes."],
        table: { head: ["Trucks (k)", "Total walking distance", "Fell by"], rows: [["2", "2,411", "–"], ["3", "1,268", "1,143"], ["4", "1,093", "only 175"]] },
        callout: { kind: "tip", text: "Two trucks under-serve three crowds. Four split a real crowd. Three is where one more truck stops buying much." },
        metrics: { k: "4", beat: "settled", dist: "1,093" },
        focus: ["t2", "t4", "k2", "k3", "k4"].concat(Array.from({ length: 20 }, (_, i) => "l" + (20 + i))),
        scene: (p) => { delete p.ents.best; delete p.ents.dist; learners(p, FOUR);
          trucks(p, FOURS, [null, null, null, [{ text: "splits a real crowd", tone: "amber" }]]);
          p.ents.k2 = bar(-4, 2411, "amber", "2 trucks", "amber"); p.ents.k3 = bar(1, 1268, "green", "3 trucks", "green"); p.ents.k4 = bar(6, 1093, "violet", "4 trucks", "violet"); return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["With <b>no labels</b>, k-means finds groups: you choose k, how many trucks.", "Two beats repeat: every learner <b>walks</b> to the nearest truck, every truck <b>drives</b> to the middle of its group.", "Each beat only shrinks the <b>total walking distance</b>, so it always settles: here 2,709 fell to 1,268.", "A bad parking can <b>trap</b> it: two trucks in one corner settled 78% worse. Re-park and compare.", "<b>Choosing k</b> and naming the groups stay human jobs, because more trucks always shrink the total."],
        metrics: { k: "3", beat: "settled", dist: { v: "1,268", tone: "green" } },
        frame: "all",
        scene: (p) => { for (const id of ["k2", "k3", "k4"]) delete p.ents[id]; learners(p, GOOD); trucks(p, DONE);
          p.ents.dist = bar(1, 1268, "green", "Total walking distance", "green"); return p; },
      },
    ],
  };
})();
