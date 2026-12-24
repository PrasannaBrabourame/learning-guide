/* Walkthrough on A real network tab: one point goes in as x and y, a hidden neuron draws one straight
   line, a committee of them votes, a second layer votes on the votes, two scores decide. Then the
   committee trains on the two spiral arms, and a committee of two shows what too few dials looks like.
   The tile maps come from the tab's own seeded runs on the spiral (14 by 14 tiles over the plane, each
   tile coloured by the majority of the training points inside it): the untrained 16-neuron network,
   the same network after 960 steps, the 2-neuron network after 960 steps (85% right, inside the tab's
   wobble of about 75 to 90%), and four of the trained network's first-layer neurons, 8 by 8 tiles each. */
(window.WALKS = window.WALKS || {})["train-tnet"] = (function () {
  const P = (u, v) => [(u + v) * 0.7071, (v - u) * 0.7071];   /* u: right across the screen, v: toward you */
  /* a wrong answer is an amber tile, whichever colour the network said */
  const FILL = { 0: null, 1: "red", 2: "teal", 3: { t: "amber", state: "bad" }, 4: { t: "amber", state: "bad" } };
  const tiles = (s) => s.split("").map((c) => FILL[c]);
  const TRUTH = "0000000000000000002022000000002222022200000200000002000002000111002000000010110020000001002110200000010021002000000100200220100001000220001000001000000100000011100110000000001110000000000000000000";
  const BORN = "0000000000000000003033000000003333032200000300000002000003000111002000000010140020000001003440200000010034002000000100300220400001000220004000001000000400000011400440000000004440000000000000000000";
  const TWO = "0000000000000000002022000000002222022200000300000002000003000111002000000010110020000001002410200000010024002000000100200220400001000220004000001000000400000011100110000000001110000000000000000000";
  const VIEWS = ["2222222222222222222222222222222211111112111111111111111111111111", "2222222222222222222222221122222211111122111111111111111111111111",
    "2222222222222222112222221112222211111222111111121111111111111111", "2111111122111111222111112222111122222111222221112222221122222221"];
  const [ix, iy] = P(-11, -7), [l1x, l1y] = P(-5, -7), [l2x, l2y] = P(1.5, -7), [rx, ry] = P(6.6, -7), [tx, ty] = P(8.6, -7);
  const [trx, try_] = P(-6.2, 3.6), [ax, ay] = P(5, 3.6), [kx, ky] = P(11.8, 3.2);
  const layer = (x, y, n, tint, label) => ({ type: "cells", x, y, n, cols: n > 8 ? 4 : n > 2 ? 3 : n, tint, label, fill: n });
  const ents = {
    input: { type: "cells", x: ix, y: iy, n: 2, cols: 2, tint: "sand", glyphs: ["x", "y"], label: "One point: x, y" },
    truth: { type: "cells", x: trx, y: try_, n: 196, cols: 14, s: 0.45, fill: tiles(TRUTH), label: "The truth: two spiral arms" },
  };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const SC = P(7.6, -7);
  const links = { feed: L("truth", "input", { style: "dashed", label: "one point", labelAt: 0.55 }) };
  const accBar = (v, tint, text, tone) => ({ type: "bar", x: kx, y: ky, v, max: 100, h: 52, w: 1.2, ghost: true, tint, label: "Points right", tags: [{ text, tone }] });
  const answers = (fill) => ({ type: "cells", x: ax, y: ay, n: 196, cols: 14, s: 0.45, fill: tiles(fill), label: "Its answers" });
  const views = (sc) => { const spots = [[-9.4, 1.6], [-5.2, 1.6], [-9.4, 5.8], [-5.2, 5.8]];
    VIEWS.forEach((f, i) => { const [x, y] = P(spots[i][0], spots[i][1]); sc.ents["n" + i] = { type: "cells", x, y, n: 64, cols: 8, s: 0.42, fill: tiles(f) }; });
    sc.ents.n0.label = "Neuron 1 sees"; sc.ents.n3.label = "Neuron 8 sees"; return sc; };
  /* the network: layers of n neurons, two score bars, and the arrows between them */
  const net = (sc, n) => {
    sc.ents.l1 = layer(l1x, l1y, n, "blue", "Hidden layer");
    sc.ents.l2 = layer(l2x, l2y, n, "violet", "Hidden layer 2");
    sc.ents.sR = { type: "bar", x: rx, y: ry, v: 1, max: 3, h: 34, tint: "red", tags: [{ text: "red" }], label: "2 scores" };
    sc.ents.sT = { type: "bar", x: tx, y: ty, v: 2.4, max: 3, h: 34, tint: "teal", tags: [{ text: "teal" }] };
    sc.links.w1 = L("input", "l1", { label: "weighed", labelAt: 0.5 });
    sc.links.w2 = L("l1", "l2", { label: "votes" });
    sc.links.w3 = L("l2", SC, { label: "votes on votes", labelAt: 0.45 });
    return sc;
  };
  return {
    title: "Straight lines, voted into a spiral",
    summary: "A point goes in as two numbers. Each hidden neuron weighs them, adds them up and squashes the total into a yes or no about one straight line. A committee of them votes, a second layer votes on the votes, and training turns that into two spiral arms. Two neurons are not enough.",
    plain: "each hidden neuron multiplies a point's two numbers by its own weights and adds them up. It squashes the total into a soft yes or no about one straight line across the plane. Alone, that can only split the plane in two. A committee of neurons, with a second layer weighing their votes, combines straight lines into curves. This walk trains one on two spiral arms, then shows what a committee of two cannot do.",
    reallife: "A quiz team. Each member answers by one crude rule of their own, and alone each is often wrong. A captain who has learned whose answer to trust on which kind of question gets far more right, and a bigger team can handle stranger questions. Nobody wrote the captain's rules down: being marked right or wrong taught them.",
    startby: "Press Next to send one point into the network. Watch the tray of answers on the right: amber tiles are points it gets wrong. Arrow keys work too.",
    terms: [
      ["plane", "a flat map; every point on it has two numbers, x across and y up"],
      ["spiral arms", "two curved bands of points that wind round each other, one red and one teal: the classic hard test"],
      ["hidden neuron", "one committee member: it weighs the point's two numbers, adds them up and squashes the total into a soft yes or no"],
      ["weights", "all the dials: each one says how much a number counts; set only by training, never by hand"],
      ["weighed", "multiplied by a weight, so some numbers count more than others"],
      ["squash", "turn any total into a number between minus 1 and plus 1: a soft yes or no"],
      ["vote", "one neuron's soft yes or no, passed on to the next layer"],
      ["layer", "a row of neurons that all look at the same inputs"],
      ["hidden layer", "a layer between the point going in and the answer coming out"],
      ["score", "the network's final number for each colour; the bigger one is its answer"],
      ["decision boundary", "the line where the network's answer flips from red to teal"],
      ["step", "one loop of guess, measure, nudge on a small batch of points"],
      ["batch", "the small group of points one step learns from: 24 here"],
      ["accuracy", "the share of training points currently on the right side"],
      ["capacity", "how bendy the boundary can get; here it is set by the size of the committee"],
      ["under-parameterised", "too few dials for the shape it has to learn"],
      ["committee", "a layer of neurons, each with its own straight line, whose votes get combined"],
      ["depth", "how many layers sit between the point going in and the answer coming out"],
      ["loss", "one number for how wrong the network is right now; training pushes it down"],
      ["tile", "one square of the map, coloured by the answer the network gives for points there"],
    ],
    metrics: [{ k: "n", label: "Neurons per layer" }, { k: "right", label: "Points right" }, { k: "state", label: "Training" }],
    legend: [{ kind: "req", label: "a point going in" }, { kind: "write", label: "a nudge to the weights" }],
    goals: [
      { text: "What one neuron does: weigh, add up, squash", step: 2 },
      { text: "How a second layer turns straight lines into curves", step: 3 },
      { text: "What training looks like, step by step", step: 5 },
      { text: "What capacity is, and what too little of it looks like", step: 6 },
    ],
    steps: [
      {
        short: "The job", chapter: "concept", title: "Red or teal, for every point",
        body: ["The job: say whether any point on a plane is <b>red or teal</b>. The truth here is <b>two spiral arms</b> that wind round each other, the classic stress test.", "A point arrives as just two numbers: how far across, <b>x</b>, and how far up, <b>y</b>. Everything the network will ever know about it is in those two numbers."],
        metrics: { n: "none yet", right: "not yet", state: "not built" },
        focus: ["truth", "input"],
        scene: { ents: Object.assign({}, ents), links: { feed: links.feed }, flows: [{ route: ["feed"], kind: "req", label: "x, y", rate: 0.4, speed: 40 }] },
      },
      {
        short: "One neuron", chapter: "how", title: "One neuron: weigh, add up, squash",
        body: ["A <b>hidden neuron</b> multiplies x and y by its own two <b>weights</b> and adds them up. Then it <b>squashes</b> the total to between minus 1 and plus 1: a soft yes or no.", "That yes or no is about one <b>straight line</b> across the plane: one side yes, the other side no. Alone, a neuron can only split the plane in two."],
        table: { head: ["Inside one neuron", "Does"], rows: [["weigh", "x times one weight, y times another"], ["add up", "one total"], ["squash", "a soft yes or no, minus 1 to plus 1"]] },
        metrics: { n: "1", right: "not yet", state: "not trained" },
        focus: ["input", "l1", "n0"],
        scene: (p) => { p.ents.l1 = layer(l1x, l1y, 1, "blue", "One neuron"); p.links.w1 = L("input", "l1", { label: "weighed", labelAt: 0.5 });
          const [x, y] = P(4.2, 2.6); p.ents.n0 = { type: "cells", x, y, n: 64, cols: 8, s: 0.42, fill: tiles(VIEWS[0]), label: "What it sees: one straight line" };
          p.links.see = L("l1", "n0", { style: "dashed" });
          p.flows = [{ route: ["w1"], kind: "req", label: "x, y", rate: 0.45, speed: 40 }]; return p; },
      },
      {
        short: "Committee", chapter: "how", title: "A committee, then votes about votes",
        body: ["Put <b>sixteen</b> neurons side by side: a committee, each member with its own straight line. A second layer of sixteen weighs the committee's votes: <b>votes about votes</b>.", "Two scores come out, one for red and one for teal, and the bigger one is the answer. Nothing else is added. Depth is just votes about votes."],
        callout: { kind: "idea", text: "Every arrow is a bundle of weights, and training touches all of them on every step." },
        metrics: { n: "16", right: "not yet", state: "not trained" },
        focus: ["input", "l1", "l2", "sR", "sT"],
        scene: (p) => { delete p.ents.n0; delete p.links.see; net(p, 16);
          p.flows = [{ route: ["w1", "w2", "w3"], kind: "req", label: "x, y", rate: 0.35, speed: 55 }]; return p; },
      },
      {
        short: "Born random", chapter: "problem", title: "Born with a random opinion",
        body: ["Before any training, every weight is <b>random</b>. So the answers are the random opinion the weights were born with.", "Lay its answers out where the points are, beside the truth. About <b>half</b> come out wrong: every <b>amber</b> tile is a place where it says the wrong colour."],
        metrics: { n: "16", right: { v: "about half", tone: "red" }, state: "untrained" },
        focus: ["truth", "ans", "acc"],
        scene: (p) => { p.ents.ans = answers(BORN); p.ents.acc = accBar(52, "red", "about half", "red");
          p.links.out = L(SC, "ans", { label: "its answer", labelAt: 0.7 });
          p.flows = [{ route: ["feed", "w1", "w2", "w3", "out"], kind: "req", label: "x, y", rate: 0.3, speed: 70 }]; return p; },
      },
      {
        short: "Train", chapter: "how", title: "Train it, live",
        body: ["Press train. The page runs the same <b>guess, measure, nudge</b> loop as the first tab, thirty steps per frame, each one on a <b>batch of 24</b> points. Every weight in every arrow is nudged on every step.", "The loss falls fastest exactly while the boundary is visibly moving. Soon <b>every training point</b> is on the right side: the answers match the truth, tile for tile."],
        changes: ["~ Weights: random to trained", "~ Wrong tiles: about half to none"],
        metrics: { n: "16", right: { v: "all of them", tone: "green" }, state: { v: "30 steps a frame", tone: "green" } },
        focus: ["truth", "ans", "acc", "l1", "l2"],
        scene: (p) => { p.ents.ans = answers(TRUTH); p.ents.acc = accBar(100, "green", "all of them", "green");
          p.flows = [{ route: ["feed", "w1", "w2", "w3"], kind: "req", label: "24 points", rate: 0.5, speed: 75 }, { route: ["w3", "w2", "w1"], reverse: true, kind: "write", label: "nudge", rate: 0.5, speed: 75 }]; return p; },
      },
      {
        short: "Only two", chapter: "problem", title: "A committee of two cannot do it",
        body: ["Now shrink the committee to <b>2 neurons</b> per layer and train again. Two members have almost nothing to vote with: the network never traces the arms.", "Its accuracy wobbles between about <b>75% and 90%</b> and never settles. Doing its best with too few dials is what an <b>under-parameterised</b> model looks like."],
        callout: { kind: "warn", text: "It never settles, however long it trains. The fix is a bigger committee, not more steps." },
        changes: ["~ Neurons per layer: 16 to 2", "+ A band of wrong tiles that never goes away"],
        metrics: { n: { v: "2", tone: "amber" }, right: { v: "75 to 90%, wobbling", tone: "amber" }, state: "never settles" },
        focus: ["l1", "l2", "truth", "ans", "acc"],
        scene: (p) => { net(p, 2); p.ents.ans = answers(TWO); p.ents.acc = accBar(85, "amber", "75 to 90%, wobbling", "amber");
          p.flows = [{ route: ["feed", "w1", "w2", "w3"], kind: "req", label: "24 points", rate: 0.5, speed: 75 }, { route: ["w3", "w2", "w1"], reverse: true, kind: "write", label: "nudge", rate: 0.5, speed: 75 }]; return p; },
      },
      {
        short: "Straight edges", chapter: "insight", title: "Every neuron still draws a straight edge",
        body: ["Back to sixteen, trained. Open <b>what each hidden neuron sees</b>: every first-layer neuron's opinion is a <b>straight edge</b>, because one weighted sum can only draw a straight edge.", "The spiral of right answers is those edges <b>voted together</b>. A bigger committee can bend further, and that is what <b>capacity</b> means."],
        metrics: { n: "16", right: { v: "all of them", tone: "green" }, state: "trained" },
        focus: ["n0", "n1", "n2", "n3", "ans"],
        scene: (p) => { net(p, 16); delete p.ents.truth; delete p.links.feed; views(p); p.ents.ans = answers(TRUTH); p.ents.acc = accBar(100, "green", "all of them", "green");
          p.flows = [{ route: ["w1", "w2", "w3", "out"], kind: "req", label: "x, y", rate: 0.3, speed: 70 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A <b>neuron</b> weighs two numbers, adds them up and squashes the total: one straight line.", "A <b>committee</b> of neurons, and a second layer voting on their votes, bends straight lines into curves.", "<b>Training</b> nudges every weight on every step; the boundary moves while the loss falls fastest.", "<b>Capacity</b> is how bendy it can get: 2 neurons wobble at 75 to 90%, 16 trace the spiral."],
        metrics: { n: "16", right: { v: "all of them", tone: "green" }, state: "trained" },
        frame: "all",
      },
    ],
  };
})();
