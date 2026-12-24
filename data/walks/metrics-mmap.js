/* Walkthrough on the What just happened tab: seven moments from one week at the North centre, each routed to the
   first check to run. Prompt reworded: golden-set diff. Model swap next month: paired run, judge pinned. A teacher
   bounced Kai's report: code the rejection reason. A quiet week: drift check against the baseline. Passages re-split
   and the index rebuilt: Recall@k, then groundedness. A new output field: enum validity and required fields. The batch
   reaches parents tomorrow: the four deterministic gates. Re-running overall accuracy is never first: on an imbalanced
   class it mostly measures how many learners are typical. */
(window.WALKS = window.WALKS || {})["metrics-mmap"] = (function () {
  const CHECKS = ["golden-set diff", "paired run", "code the reason", "drift check", "Recall@k first", "enum checks", "the four gates"];
  /* the board of first checks: the moments handled so far stay green, the one in hand is blue */
  const board = (k) => ({ type: "layers", x: 1, y: -3, s: 1, size: 40, h: 6, taper: 1, label: "First checks",
    items: CHECKS.map((text, i) => (i < k - 1 ? { text, tint: "green", tone: "green" } : i === k - 1 ? { text, tint: "blue", tone: "blue" } : { text, tint: "slate", tone: "muted" })) });
  /* the instrument that sounds safest and is never the first move */
  const acc = { type: "block", x: 9.5, y: -7.5, s: 0.9, glyph: "%", tint: "slate", state: "dim", label: "Overall accuracy", tags: [{ text: "never first", tone: "red" }] };
  const week = (k) => ({ type: "timeline", x: -12, y: -6, s: 1, unit: 1.5, label: "This week",
    segs: [1, 2, 3, 4, 5, 6, 7].map((n) => ({ w: 1, text: String(n), tint: n < k ? "green" : n === k ? "blue" : "slate" })) });
  const AT = { x: -5, y: 3 };
  const thing = (type, label, tag, extra) => Object.assign({ type, x: AT.x, y: AT.y, label, tags: [tag] }, extra);
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  /* each moment swaps the thing that changed, lights its check, and moves the week on */
  const moment = (k, id, ent, more) => (p) => {
    for (const old of ["prompt", "model", "report", "teacher", "cohort", "index", "format", "parents"]) delete p.ents[old];
    delete p.links.first; delete p.links.tk;
    p.ents.board = board(k); p.ents.week = week(k); p.ents.acc = acc; p.ents[id] = ent;
    p.links.first = L(id, "board", { label: "first check" });
    p.flows = [{ route: ["first"], kind: "req", rate: 0.8, speed: 45 }];
    if (more) more(p);
    return p;
  };
  const M = (k) => ({ m: { v: k + " of 7", tone: "blue" } });
  return {
    title: "Something happened: what do you look at first?",
    summary: "One week at the North centre brings seven moments, from a reworded prompt to a batch of reports going to parents. Each one has a first check. One instrument on the board is never first.",
    plain: "the question is never which metric is best. It is what just happened, and what you look at first. Each kind of event has its own first check, the way a clinic's triage chart says what to check for each symptom. Re-running the overall accuracy feels safe and answers none of them.",
    reallife: "A car's dashboard. A warning light comes on, a tyre goes soft, a strange noise starts: each one sends you to a different place first. Nobody answers any of them by checking the total miles driven.",
    startby: "Press Next to step through the week. Watch the thing that changed on the left, and which drawer on the board lights up as its first check. Arrow keys work too.",
    terms: [
      ["first check", "the one check to run before any other, given what just happened"],
      ["first checks", "the board of checks, one drawer per kind of moment: blue is the one in hand, green the ones done"],
      ["golden set", "a fixed set of cases you re-run so two versions can be compared line by line; a golden-set diff compares the new scores with the last version's"],
      ["prompt", "the written instructions the screener's model follows"],
      ["paired run", "the same inputs through both candidates, scored by one judge"],
      ["judge", "a model asked to score another model's output"],
      ["pinned", "held at a fixed version so it cannot move during a comparison"],
      ["code the reason", "sort the reason a teacher gave for sending a report back into a fixed list, and count it"],
      ["drift check", "comparing this week's inputs with a frozen snapshot of what they used to look like"],
      ["baseline", "that frozen snapshot"],
      ["cohort", "the group of learners coming through this term"],
      ["search index", "the catalogue the search looks things up in"],
      ["Recall@k", "was the right passage anywhere in the top k results?"],
      ["groundedness", "how far the report's claims are backed by the evidence it was given"],
      ["enum", "a field only allowed to hold values from a fixed list, such as low, med or high"],
      ["enum checks", "enum validity and required fields: every fixed-list field holds an allowed value, and no required part is missing"],
      ["required fields", "the parts of the output that must never be missing"],
      ["deterministic gates", "plain rules that give the same verdict every time and hold a report back when they trip"],
      ["overall accuracy", "the share of learners the screener got right; when most learners are typical, it mostly counts them"],
      ["imbalanced class", "a group where one kind of learner far outnumbers the other"],
    ],
    metrics: [{ k: "m", label: "Moment" }],
    legend: [{ kind: "req", label: "routing a moment to its first check" }],
    goals: [
      { text: "Why the question is what happened, not which metric", step: 1 },
      { text: "Which first check answers a change you made", step: 2 },
      { text: "Which first check answers a signal from outside", step: 4 },
      { text: "Why overall accuracy is never first", step: 8 },
    ],
    steps: [
      {
        short: "Prompt", chapter: "concept", title: "Moment 1: someone reworded the prompt",
        body: ["Seven moments happen at the North centre this week. For each, pick the <b>first check</b>: not the best metric, the first thing to look at.", "Last night someone reworded the screener's prompt. First check: a <b>golden-set diff</b>. Compare the scores on a fixed set, not the wording."],
        callout: { kind: "warn", text: "One instrument is never first: overall accuracy. On an imbalanced class it mostly measures how many learners are typical." },
        metrics: M(1),
        focus: ["prompt", "board", "week", "acc"],
        scene: moment(1, "prompt", thing("doc", "The prompt", { text: "reworded", tone: "amber" }, { s: 1.3, lines: 4, tint: "paper" })),
      },
      {
        short: "Model swap", chapter: "how", title: "Moment 2: the model is swapped next month",
        body: ["The model underneath is being swapped next month. First check: a <b>paired run</b>, the same inputs through both models, scored by one judge.", "Keep that judge <b>pinned</b>. If the judge changes along with the model, you changed two things and can blame neither."],
        pair: [{ title: "Tempting", text: "Re-run overall accuracy on the new model." }, { title: "First", text: "A paired run: one thing varied, one judge held still.", tone: "green" }],
        metrics: M(2),
        focus: ["model", "board", "week"],
        scene: moment(2, "model", thing("chip", "The model", { text: "swap next month", tone: "amber" }, { glyph: "AI", tint: "violet" })),
      },
      {
        short: "Bounced", chapter: "insight", title: "Moment 3: a teacher bounces Kai's report",
        body: ["A teacher sends Kai's report back with a note. A qualified educator just marked an output unfit, in writing, <b>for free</b>.", "First check: <b>code the reason</b> and count it. It is the single most valuable signal you have."],
        callout: { kind: "idea", text: "Nobody had to pay for that label. Sort every reason into a fixed list, and the counts tell you what to fix." },
        metrics: M(3),
        focus: ["report", "teacher", "board"],
        scene: moment(3, "report", thing("doc", "Kai's report", { text: "sent back", tone: "red" }, { s: 1.3, lines: 4, tint: "paper" }), (p) => {
          p.ents.teacher = { type: "person", x: -4, y: 7, s: 1.2, label: "Teacher" };
          p.links.tk = L("teacher", "report", { label: "a note", style: "dashed" });
        }),
      },
      {
        short: "Quiet week", chapter: "problem", title: "Moment 4: a quiet week",
        body: ["Nothing changed on your side this week. That does not mean <b>nothing changed</b>.", "The learners coming in, the model underneath, or the evidence can all move without you. First check: a <b>drift check</b> against the baseline."],
        pair: [{ title: "Tempting", text: "Nothing to check: we changed nothing." }, { title: "First", text: "Compare this week's inputs with the baseline.", tone: "green" }],
        metrics: M(4),
        focus: ["cohort", "board", "week"],
        scene: moment(4, "cohort", thing("crowd", "This week's learners", { text: "quiet week?", tone: "amber" }, { n: 4 })),
      },
      {
        short: "Index", chapter: "technique", title: "Moment 5: the passages are re-cut and the index rebuilt",
        body: ["The curriculum passages were split differently and the search index rebuilt. Check <b>retrieval first</b>: Recall@k.", "If the right passage stops coming back, every later score is grounded in the wrong evidence. <b>Then</b> check groundedness."],
        callout: { kind: "tip", text: "A report can only be as good as the passages it was handed." },
        metrics: M(5),
        focus: ["index", "board", "week"],
        scene: moment(5, "index", thing("db", "Search index", { text: "rebuilt", tone: "amber" }, { tint: "blue" })),
      },
      {
        short: "New field", chapter: "solution", title: "Moment 6: a new field in the output",
        body: ["A new field was added to the report's output format. First check: <b>enum validity and required fields</b>.", "Deterministic, blocking and cheap. A broken format is caught in <b>milliseconds</b>, or found later by a teacher staring at a blank section."],
        pair: [{ title: "Caught by the check", text: "Milliseconds, before anyone reads it.", tone: "green" }, { title: "Caught by a teacher", text: "A blank section, in a report already sent." }],
        metrics: M(6),
        focus: ["format", "board", "week"],
        scene: moment(6, "format", thing("doc", "Output format", { text: "+1 field", tone: "amber" }, { s: 1.3, lines: 5, tint: "paper" })),
      },
      {
        short: "Parents", chapter: "tradeoff", title: "Moment 7: tomorrow the batch reaches parents",
        body: ["Tomorrow morning this batch of reports reaches parents: the one audience with <b>no professional filter</b> in between.", "First check: the <b>four deterministic gates</b>, on every report, every time."],
        callout: { kind: "warn", text: "A teacher can catch a bad report. A parent just reads it." },
        metrics: M(7),
        focus: ["parents", "board", "week"],
        scene: moment(7, "parents", thing("crowd", "Parents", { text: "tomorrow", tone: "red" }, { n: 3 })),
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["The question is never which metric is best. It is <b>what happened</b>, and what you look at first.", "For changes you make: a reworded prompt gets a <b>golden-set diff</b>, and a model swap a paired run with the judge pinned. A rebuilt index gets Recall@k first, and a new field the enum checks.", "Signals from outside: a bounced report is a free label, so <b>code the reason</b>. A quiet week still gets a drift check.", "Before parents, the <b>four gates</b>. Overall accuracy is never first."],
        metrics: { m: { v: "7 of 7", tone: "green" } },
        frame: "all",
        scene: (p) => { p.ents.board = board(8); p.ents.week = week(8); return p; },
      },
    ],
  };
})();
