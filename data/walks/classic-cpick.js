/* Walkthrough on the Which machine tab: six requests from the learning centres, each carrying its awkward
   constraint to the one machine on the shelf that fits, and a tally that ends five to one against the
   neural network. */
(window.WALKS = window.WALKS || {})["classic-cpick"] = (function () {
  /* the shelf, in the tab's order */
  const SHELF = [
    ["nn", "Nearest neighbours", "near", "teal"], ["tree", "A decision tree", "tree", "green"], ["km", "k-means", "k", "amber"],
    ["log", "The confidence line", "0 to 1", "blue"], ["pca", "A shadow first (PCA)", "PCA", "rose"], ["net", "A neural network", "net", "violet"],
  ];
  const at = (i) => -12.5 + i * 5;
  const machines = {};
  SHELF.forEach(([id, label, glyph, tint], i) => {
    machines[id] = id === "net" ? { type: "chip", x: at(i), y: -5, s: 1.05, glyph, tint, label } : { type: "block", x: at(i), y: -5, s: 0.95, glyph, tint, label };
  });
  const shelf = { type: "zone", x: -15.5, y: -8, w: 31, d: 6, label: "The shelf", labelAt: "back", tint: "slate" };
  const pile = (n) => ({ type: "doc", x: -12, y: 6, s: 1.1, lines: 4, pile: Math.max(1, Math.min(4, n)), label: "Requests waiting", tags: [{ text: n + " to go", tone: "muted" }] });
  const tally = (older, net) => ({
    older: { type: "stack", x: 2, y: 10, s: 1.1, n: older, max: 6, tint: "teal", label: "Won by older machines", tags: [{ text: String(older), tone: "green" }] },
    neural: { type: "stack", x: 6, y: 10, s: 1.1, n: net, max: 6, tint: "violet", label: "Won by the network", tags: [{ text: String(net), tone: "violet" }] },
  });
  /* route one job: its request sits at the front, its constraint rides to the machine, and the machine lights */
  const route = (sc, k, machine, request, constraint, older, net) => {
    for (const id in sc.ents) if (sc.ents[id].state === "lit") delete sc.ents[id].state;
    if (k > 1) { const prev = sc.ents.job; sc.ents["won" + (k - 1)] = { type: "doc", x: prev.won[0], y: prev.won[1], s: 0.7, lines: 3 }; }
    const m = sc.ents[machine];
    sc.ents.job = { type: "doc", x: -5, y: 7, s: 1.3, lines: 5, label: "Job " + k + " of 6", tags: [{ text: request, tone: "violet" }], won: [m.x + 1.2, m.y - 3.4] };
    m.state = "lit";
    sc.links.go = { from: "job", to: machine, style: "dashed" };
    sc.flows = [{ route: ["go"], kind: "req", label: constraint, rate: 0.3, max: 1, speed: 30 }];
    sc.ents.requests = pile(6 - k);
    Object.assign(sc.ents, tally(older, net));
    return sc;
  };
  return {
    title: "Six jobs, six awkward constraints",
    summary: "Six requests arrive from the learning centres and the shelf holds every machine in this lab, plus a neural network. Each request carries its awkward constraint to the one machine that fits, and the tally ends five to one.",
    plain: "there is no best machine, only the best machine for this job. Every machine in this lab sits on a shelf, plus the neural network from the training lab. Six requests arrive one at a time; for each, find the awkward constraint first, and it points to exactly one machine.",
    reallife: "A cook choosing a knife. A tomato wants a serrated blade, bones want a cleaver, a garnish wants a paring knife. Nobody asks which knife is best; they ask what this food is awkward about.",
    startby: "Press Next to send the first request to the shelf, and watch its constraint ride to the machine that fits. Arrow keys work too.",
    terms: [
      ["machine", "one of this lab's four machines or the shadow trick, plus the neural network from the training lab"],
      ["the shelf", "every machine on offer for the six jobs"],
      ["request", "one job from the learning centres"],
      ["awkward constraint", "the one demand in a job that rules most machines out"],
      ["explainable", "a person can read the rule aloud and defend it"],
      ["flag", "mark a learner as needing support"],
      ["labels", "answers written down for past learners, such as needs support or on track"],
      ["unsupervised", "learning from data with no answers written down"],
      ["column", "one number recorded for every learner, like minutes read"],
      ["clusters", "bunches of learners that sit close together"],
      ["outliers", "learners far away from all the others, sometimes just bad data"],
      ["pockets of need", "small groups of struggling learners in odd places on the chart"],
      ["probability", "a confidence between 0 and 1, not just a yes or no"],
      ["microsecond", "a millionth of a second"],
      ["retrain", "rebuild the machine on fresh data"],
      ["confidence line", "the 1958 line with its upgrade: distance from the line turned into a confidence between 0 and 1"],
      ["PCA", "short for principal component analysis: the lamp-and-shadow trick, flattening many columns into a few"],
      ["neural network", "a machine that learns its own columns from raw data, from the training lab"],
    ],
    metrics: [{ k: "routed", label: "Jobs routed" }, { k: "older", label: "Won by older machines" }, { k: "net", label: "Won by the network" }],
    legend: [{ kind: "req", label: "a job, carrying its awkward constraint" }],
    goals: [
      { text: "Why you start from the job's awkward constraint, not the tool", step: 1 },
      { text: "When a tree, k-means or a shadow is the right call", step: 4 },
      { text: "When nearest neighbours or the confidence line wins", step: 6 },
      { text: "The one job a neural network wins, and why", step: 7 },
      { text: "Why the older machines win most jobs", step: 8 },
    ],
    steps: [
      {
        short: "The shelf", chapter: "concept", title: "Six machines on the shelf, six jobs waiting",
        body: ["The shelf holds every machine in this lab, plus the <b>neural network</b> from the training lab. Six requests wait at the front.", "Each job has one best machine, and every wrong choice is the right answer to a different job. So read the job for its <b>awkward constraint</b> before touching the shelf."],
        callout: { kind: "idea", text: "Never ask which machine is best. Ask what this job is awkward about." },
        metrics: { routed: "0 of 6", older: "0", net: "0" },
        scene: { ents: Object.assign({ shelf, requests: pile(6) }, machines, tally(0, 0)), links: {}, flows: [] },
      },
      {
        short: "Read aloud", chapter: "how", title: "Job 1: a flag a teacher can defend",
        body: ["The board wants every flag <b>explainable</b>: one sentence a teacher can read aloud and defend.", "Only <b>a decision tree</b> turns into a sentence: comprehension under 55, or fewer than 15 minutes a day, so flag. The tree is its own explanation."],
        metrics: { routed: "1 of 6", older: "1", net: "0" },
        focus: ["job", "tree", "older"],
        scene: (p) => route(p, 1, "tree", "every flag explained in one sentence", "explainable", 1, 0),
      },
      {
        short: "No labels", chapter: "how", title: "Job 2: groups, with no labels yet",
        body: ["No assessments have run yet, so <b>no labels</b> exist. The job: find the natural reading groups so staffing can be planned.", "That is <b>k-means</b>, the one purely unsupervised job here. It is exactly the two-move truck dance."],
        metrics: { routed: "2 of 6", older: "2", net: "0" },
        focus: ["job", "km", "older"],
        scene: (p) => route(p, 2, "km", "find the reading groups", "no labels yet", 2, 0),
      },
      {
        short: "Forty columns", chapter: "how", title: "Job 3: see forty columns",
        body: ["Forty columns per learner, and nobody can chart it. The job is to <b>see the shape</b> of the data before any modelling.", "Take <b>a shadow first</b>: flatten, then look. The shadow shows clusters, outliers and nonsense before a model is chosen, as long as you colour it and check."],
        metrics: { routed: "3 of 6", older: "3", net: "0" },
        focus: ["job", "pca", "older"],
        scene: (p) => route(p, 3, "pca", "chart forty columns", "see forty columns", 3, 0),
      },
      {
        short: "Today", chapter: "how", title: "Job 4: thirty learners, a decision today",
        body: ["Thirty learners, oddly shaped <b>pockets of need</b>, and a decision required today, with no time to train anything.", "<b>Nearest neighbours</b>: store the thirty, measure distance, let the neighbours vote. There is no training step, and odd pockets are exactly what local voting handles."],
        metrics: { routed: "4 of 6", older: "4", net: "0" },
        focus: ["job", "nn", "older"],
        scene: (p) => route(p, 4, "nn", "decide today, thirty learners", "no time to train", 4, 0),
      },
      {
        short: "Microseconds", chapter: "how", title: "Job 5: a probability in microseconds",
        body: ["A <b>probability</b> for every learner, scored in microseconds on cheap hardware and <b>retrained</b> every night without drama.", "The confidence line multiplies each column by its own number, adds them up, and squashes the total into 0 to 1. When it says 70%, about 70 in 100 turn out that way."],
        callout: { kind: "tip", text: "Trivially fast, and retraining it is a solved problem: the boring choice, deliberately." },
        metrics: { routed: "5 of 6", older: "5", net: "0" },
        focus: ["job", "log", "older"],
        scene: (p) => route(p, 5, "log", "a probability, fast and cheap", "microseconds", 5, 0),
      },
      {
        short: "Raw audio", chapter: "how", title: "Job 6: struggling, heard from the sound alone",
        body: ["Raw audio of learners reading aloud. Flag who is struggling from the <b>sound alone</b>.", "Every other machine needs someone to hand it <b>columns</b>. When the columns must be learned from raw sound, that is the neural network's one unfair advantage."],
        metrics: { routed: "6 of 6", older: "5", net: "1" },
        focus: ["job", "net", "neural"],
        scene: (p) => route(p, 6, "net", "flag struggling readers by ear", "raw audio, no columns", 5, 1),
      },
      {
        short: "One of six", chapter: "insight", title: "The network won one job of six",
        body: ["The <b>neural network</b> won exactly <b>one</b> of six jobs: the one where nobody could write the columns down.", "Everything else went to a machine that is smaller, faster, cheaper to run, and easier to <b>defend</b> in a meeting. That ratio is roughly honest about the industry."],
        table: { head: ["The job's columns", "Jobs", "Won by"], rows: [["can be written down", "5", "smaller, older machines"], ["must be learned from raw sound", "1", "the neural network"]] },
        metrics: { routed: "6 of 6", older: { v: "5", tone: "green" }, net: { v: "1", tone: "violet" } },
        focus: ["older", "neural"],
        scene: (p) => { const prev = p.ents.job; p.ents.won6 = { type: "doc", x: prev.won[0], y: prev.won[1], s: 0.7, lines: 3 };
          delete p.ents.job; delete p.ents.requests; delete p.links.go; p.flows = []; delete p.ents.net.state;
          p.ents.older.tags = [{ text: "5 of 6", tone: "green" }]; p.ents.neural.tags = [{ text: "1 of 6", tone: "violet" }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Start from the job's <b>awkward constraint</b>, never from the tool.", "Explainable flags went to <b>a decision tree</b>; groups with no labels to <b>k-means</b>; forty columns to a shadow first.", "Thirty learners and no time went to <b>nearest neighbours</b>; a fast, trusted probability to the confidence line.", "Raw audio, with no columns to hand, was the <b>neural network</b>'s one win.", "Five of six went to machines that are smaller, faster, cheaper and easier to <b>defend</b>."],
        metrics: { routed: "6 of 6", older: { v: "5", tone: "green" }, net: { v: "1", tone: "violet" } },
        frame: "all",
      },
    ],
  };
})();
