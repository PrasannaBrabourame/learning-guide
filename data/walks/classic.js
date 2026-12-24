/* Walkthrough: the lab's own class, the new kid, and the four little machines, in tab order. */
(window.WALKS = window.WALKS || {}).classic = (function () {
  /* the class on the left, the new kid below it, the machine in the middle, its verdict on the right;
     what each machine counted stands behind the verdict */
  const data = { type: "db", x: -16, y: -8, s: 1.2, label: "Class, labelled", tint: "violet" };
  const unl = { type: "db", x: -16, y: -8, s: 1.2, label: "Class, no labels", tint: "slate" };
  const q = { type: "person", x: -16, y: 9, s: 1.25, label: "The new kid", tint: "sand", tags: [{ text: "22 minutes, comprehension 47", tone: "muted" }] };
  const machine = (label, glyph, tint, tags) => ({ type: "block", x: -2, y: 0.5, s: 1.4, label, glyph, tint, tags });
  const out = (label, tint, tags) => ({ type: "block", x: 12, y: 1, label, glyph: "out", tint, s: 0.95, tags });
  const L = (from, to, extra) => Object.assign({ from, to, heads: "end" }, extra);
  const run = (src, m, o, extra) => ({
    ents: Object.assign({ src, q, machine: m, out: o }, extra),
    links: { d: L("src", "machine", { label: "learn from", labelAt: 0.25 }), n: L("q", "machine", { via: [["q", "machine"]] }), a: L("machine", "out") },
    flows: [{ route: ["d"], rate: 0.4, kind: "write" }, { route: ["n", "a"], rate: 0.4, speed: 70 }],
  });
  const votes = (n, of, x, tint, label, tone) => ({ type: "stack", x, y: -8.5, s: 1.1, n, max: of, tint, label, tags: [{ text: n + (n === 1 ? " vote" : " votes"), tone }] });
  const group = (x, label, tint, tag) => ({ type: "crowd", x, y: -10, s: 0.65, n: 4, tint, label, tags: [{ text: tag, tone: "muted" }] });
  const pick = (x, y, label, glyph, tint) => ({ type: "block", x, y, s: 1, label, glyph, tint });
  return {
    title: "Four little machines, and how to pick one",
    summary: "A new kid joins the class. Ask the nearest neighbours, play twenty questions, park the food trucks or draw the 1958 line: four machines, one picture each, and the question that chooses between them.",
    plain: "long before chatbots, four small learning machines were doing most of the useful work, and they still are. One remembers every learner and asks the nearest ones. One plays twenty questions. One parks food trucks to find groups nobody labelled. One draws a single straight line, the way it was done in 1958. This walk sends the new kid from this lab&rsquo;s class through each, then asks the one question that picks the machine: what do you actually have?",
    reallife: "A new neighbour moves in and you want to guess their favourite sport. You could ask the three nearest houses. You could run through a flowchart of questions. You could notice the street already sorts itself into runners and cyclists without anyone saying so. Or you could draw one line on a chart of age against hours outdoors, runners on one side and cyclists on the other, and shift it each time you guess wrong.",
    startby: "Press Next to send the new kid through each machine and read how it decided. Arrow keys work too.",
    terms: [
      ["label", "the right answer recorded for a past learner: needs support or on track"],
      ["nearest neighbours", "a machine that remembers every past learner and answers for a new one by majority vote of the k most similar"],
      ["decision tree", "a machine that asks one yes-or-no question at a time until it reaches an answer; it can be read like a flowchart"],
      ["clustering", "grouping learners that look alike when nobody has labelled them; the machine finds the groups, you name them"],
      ["perceptron", "the 1958 machine: one straight line between two groups, tilted a little after each mistake"],
      ["k", "how many neighbours get a vote; too few and one odd learner decides, too many and everything blurs into the class majority"],
    ],
    metrics: [{ k: "have", label: "What you have" }, { k: "machine", label: "The machine" }, { k: "answer", label: "Its answer for the new kid" }],
    legend: [{ kind: "write", label: "learning from the class" }, { kind: "req", label: "the new kid" }, { kind: "res", label: "the verdict" }],
    goals: [
      { text: "The new kid: remember everything, ask the nearest", step: 1 },
      { text: "Twenty questions: a decision tree you can read", step: 2 },
      { text: "The food trucks: groups with no labels at all", step: 3 },
      { text: "The 1958 machine: one line, nudged by mistakes", step: 4 },
      { text: "The one question that picks the machine", step: 5 },
    ],
    steps: [
      {
        short: "The new kid", chapter: "technique", title: "Ask the new kid's nearest neighbours",
        body: ["A new kid joins the class: <b>22 minutes</b> of reading a day, a comprehension score of 47. The first machine does not learn at all. It keeps all thirty-one past learners, each marked needs support or on track.", "It finds the <b>five closest</b> to the new kid on the chart. All five needed support. Verdict: <b>needs support</b>."],
        table: { head: ["k, the neighbours asked", "What happens"], rows: [["1", "one wrongly recorded learner decides"], ["5", "five vote, 5 to 0: needs support"], ["31", "the whole class votes: you just get its majority"]] },
        callout: { kind: "idea", text: "The simplest machine is a filing cabinet and a tape measure. It is often good enough, and it is always worth running first." },
        metrics: { have: "31 labelled learners", machine: "nearest neighbours", answer: { v: "needs support (5 of 5)", tone: "red" } },
        scene: run(data, machine("Nearest neighbours", "k=5", "blue", [{ text: "5 nearest learners vote", tone: "blue" }]), out("Needs support", "rose"),
          { sup: votes(5, 5, 15, "red", "Needs support", "red"), ont: votes(0, 5, 19.5, "teal", "On track", "green") }),
      },
      {
        short: "20 questions", chapter: "technique", title: "Play twenty questions",
        body: ["The second machine learns a <b>flowchart</b> from the labelled class, picking each question that best sorts it. Its first question: comprehension under 55? The new kid scores 47: yes. Flag for support.", "A learner scoring 60 would face a second question: fewer than 15 minutes a day? You can <b>read every decision aloud</b>, which is why schools and doctors like it. One unusual learner can also rebuild it from top to bottom."],
        changes: ["~ The same new kid, through a decision tree", "+ One question asked, and answered yes"],
        metrics: { have: "labelled learners", machine: "decision tree", answer: { v: "needs support (1 question)", tone: "red" } },
        focus: ["machine", "flow", "out"],
        scene: run(data, machine("Decision tree", "tree", "green"), out("Needs support", "rose"),
          { flow: { type: "doc", x: 16, y: -8.5, s: 1.3, lines: 5, label: "The questions it asked", tags: [{ text: "a 60 is asked next: under 15 minutes?", tone: "muted" }, { text: "comprehension under 55? 47: yes, flag", tone: "green" }] } }),
      },
      {
        short: "Food trucks", chapter: "technique", title: "Park the food trucks",
        body: ["Now take sixty learners at the start of the year, before any assessment: <b>no labels</b> at all. The third machine parks three food trucks on the chart.", "Every learner walks to the nearest truck, every truck drives to the middle of its crowd, and the two moves repeat until nothing moves. This is <b>clustering</b>. The new kid joins the nearest truck: <b>group 1</b>."],
        table: { head: ["Group it found", "Minutes a day", "Comprehension"], rows: [["1", "11", "low 30s"], ["2", "42", "mid 60s"], ["3", "52", "high 80s"]] },
        callout: { kind: "warn", text: "Clustering always finds groups, even in random noise. Naming the groups is your job, and so is checking they are real." },
        metrics: { have: "60 learners, no labels", machine: "food trucks", answer: { v: "joins group 1 of 3", tone: "violet" } },
        focus: ["machine", "g1", "g2", "g3"],
        scene: run(unl, machine("Food trucks", "trucks", "violet", [{ text: "3 trucks, 2 moves", tone: "violet" }]), out("Joins group 1", "violet"),
          { g1: group(13, "Group 1", "red", "few minutes, low scores"), g2: group(17.5, "Group 2", "amber", "middling"), g3: group(22, "Group 3", "teal", "many minutes, top scores") }),
      },
      {
        short: "1958 machine", chapter: "technique", title: "Draw the 1958 line",
        body: ["Back to labelled learners. The fourth machine, the <b>perceptron</b>, draws one straight line: needs support on one side, on track on the other. It starts with 17 of 24 learners on the wrong side.", "Each mistake tilts it a little away from that learner; a success never moves it. After <b>7 nudges</b> nothing is wrong, and it stops for good. The new kid lands on the support side."],
        table: { head: ["Nudges", "Learners on the wrong side"], rows: [["0", "17 of 24"], ["7", "0: it stops for good"]] },
        callout: { kind: "tip", text: "Today's upgrade shades the chart instead of drawing a hard edge: the further from the line, the surer the verdict." },
        metrics: { have: "24 labelled learners", machine: "the 1958 line", answer: { v: "needs support", tone: "red" } },
        focus: ["machine", "nudges", "wrong"],
        scene: run(data, machine("The 1958 line", "line", "amber", [{ text: "tilts after each mistake", tone: "amber" }]), out("Needs support", "rose"),
          { nudges: { type: "stack", x: 15, y: -8.5, s: 1.1, n: 7, max: 7, tint: "amber", label: "Nudges", tags: [{ text: "7 nudges", tone: "amber" }] },
            wrong: { type: "bar", x: 19.5, y: -8.5, s: 1, v: 0, max: 24, ghost: true, tint: "green", label: "Still wrong", tags: [{ text: "17, then 0", tone: "green" }] } }),
      },
      {
        short: "Which one", chapter: "insight", title: "The question that picks the machine",
        body: ["Before choosing, ask what you <b>have</b>. Learners already marked needs support or on track: the neighbours, the tree or the line. No marks yet: the food trucks.", "Then ask what you <b>need</b>: a verdict, a reason, a confidence, or groups. Each need points to one machine."],
        table: { head: ["You need", "The machine"], rows: [["a verdict today, with no training", "the neighbours"], ["a reason a teacher can read aloud", "the tree"], ["a confidence, fast and cheap", "the line"], ["groups nobody has named yet", "the trucks"]] },
        metrics: { have: "ask first", machine: "depends", answer: "depends" },
        scene: { ents: { data, unl: Object.assign({}, unl, { x: -16, y: 9, label: "No labels" }),
            m1: pick(9, -13, "A verdict today", "k=5", "blue"), m2: pick(9, -6, "A reason to read aloud", "tree", "green"), m3: pick(9, 1, "How sure", "line", "amber"), m4: pick(9, 8, "What groups", "trucks", "violet") },
          links: { a: L("data", "m1"), b: L("data", "m2", { label: "labelled", labelAt: 0.5 }), c: L("data", "m3"), e: L("unl", "m4", { label: "no labels", labelAt: 0.5 }) },
          flows: [{ route: ["a"], rate: 0.3, kind: "write" }, { route: ["b"], rate: 0.3, kind: "write" }, { route: ["c"], rate: 0.3, kind: "write" }, { route: ["e"], rate: 0.3, kind: "write" }] },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["<b>The new kid</b>: nearest neighbours remember everything and let the k closest learners vote.", "<b>Twenty questions</b>: a decision tree you can read out loud.", "<b>The food trucks</b>: clustering finds groups with no labels; check they are real.", "<b>The 1958 machine</b>: one line, nudged by each mistake; today it also says how sure it is.", "Pick by what you <b>have</b> (labels or not) and what you <b>need</b> (a verdict, a reason, a confidence or groups)."],
        callout: { kind: "next", text: "The next four tabs run each machine in detail on the same class. Then comes the lamp-and-shadow trick for data with too many columns to chart, and which machine to reach for." },
        metrics: { have: "ask first", machine: "depends", answer: "depends" },
        frame: "all",
      },
    ],
  };
})();
