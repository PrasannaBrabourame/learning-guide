/* Walkthrough on The 1958 machine tab: one straight line that moves only when it is wrong, lurching
   across the class chart until it converges; then three perfect lines told apart by their margin, and
   the modern move of shading confidence instead of drawing a hard edge. */
(window.WALKS = window.WALKS || {})["classic-cline"] = (function () {
  /* the floor is the tab's chart (minutes 0 to 60 a day, comprehension 20 to 100). Learners are the
     tab's 24, nudged apart without crossing any line drawn here or changing any line's nearest learner */
  const SPOTS = [[-4.05, 3.18], [-6.61, 1.38], [-5.42, 0.34], [-4.23, 1.38], [-9.11, 0.91], [-8.31, 3.28], [-6.36, 2.61], [-5.42, 1.55], [-2.63, 2.14], [-3.4, 0.51], [-2.65, 3.34], [-4.69, -0.61],
    [9.15, -6.05], [8.25, -2.55], [9.36, -8.11], [3.96, -2.62], [5.21, -3.24], [1.97, -4.28], [7.42, -3.61], [4.86, -5.59], [8.08, -5.39], [3.09, -3.85], [3.74, -7.53], [5.05, -6.78]];
  const X0 = -14, X1 = 14, Y0 = -10.15, Y1 = 6.09;
  const chart = { type: "zone", x: X0, y: Y0, w: X1 - X0, d: Y1 - Y0, label: "The class chart", labelAt: "back", tint: "slate" };
  const axes = {
    mins: { from: [X0, Y1 + 0.6], to: [X1, Y1 + 0.6], label: "more minutes a day", labelAt: 0.75, style: "dashed" },
    comp: { from: [X0 - 0.6, Y1], to: [X0 - 0.6, Y0], label: "higher comprehension", labelAt: 0.8, style: "dashed" },
  };
  /* the lines, as they cross the chart: the first guess, after nudge 2, after nudge 7, and three perfect ones */
  const LN = { start: [[-14, 3.05], [14, -1.02]], n2: [[-14, -2.88], [-5.86, -10.15]], fin: [[0.37, 6.09], [-0.01, -10.15]],
    A: [[-14, -4.25], [14, 5.21]], B: [[8.52, 6.09], [-10.28, -10.15]], C: [[13.42, 6.09], [-5.37, -10.15]] };
  const line = (k, label, at) => ({ from: LN[k][0], to: LN[k][1], heads: "none", label, labelAt: at, labelTone: "violet" });
  /* paint the class: red needed support, teal stayed on track; the wrong ones are ringed */
  const learners = (sc, wrong) => { SPOTS.forEach(([x, y], i) => { sc.ents["l" + i] = { type: "person", x, y, s: 0.85, tint: i < 12 ? "red" : "teal", state: wrong.includes(i) ? "hot" : undefined }; }); return sc; };
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const RED = range(0, 11), TEAL = range(12, 23);
  /* the counters stand behind the chart, where they hide nobody */
  const counters = (sc, nudges, wrong) => {
    sc.ents.nudges = { type: "stack", x: -3, y: -14.5, s: 1.1, n: nudges, max: 7, tint: "amber", label: "Nudges", tags: [{ text: nudges + (nudges === 1 ? " nudge" : " nudges"), tone: "amber" }] };
    sc.ents.wrong = { type: "bar", x: 3, y: -14.5, s: 1, v: wrong, max: 24, ghost: true, tint: wrong ? "red" : "green", label: "Still wrong", tags: [{ text: wrong + " of 24", tone: wrong ? "red" : "green" }] };
    return sc;
  };
  const bar = (x, v, max, tint, label, text, tone) => ({ type: "bar", x, y: -14.5, s: 1, v, max, ghost: true, tint, label, tags: [{ text, tone }] });
  const drop = (sc, ids) => { for (const id of ids) { delete sc.ents[id]; delete sc.links[id]; } return sc; };
  return {
    title: "A line that only learns from mistakes",
    summary: "Twenty-four learners and one straight line. Show it mistakes and watch it lurch until it converges. Then meet three perfect lines, pick one by its margin, and trade the hard edge for confidence.",
    plain: "the oldest learning machine still in service is one straight line. Flag the learners on one side, call the other side on track, and tilt the line a little every time it gets someone wrong. This walk shows it mistakes until it stops, then asks which of three perfect lines to trust, and ends with the modern move: shade how sure you are instead of drawing a hard edge.",
    reallife: "Learning to throw darts. Every miss to the left, you aim a little right; every miss to the right, a little left. You never adjust after a bullseye, so once the darts stop missing, your aim stops improving, even if you only just scraped in.",
    startby: "Press Next to show the line its first mistake, and watch the ringed learners as it lurches. Arrow keys work too.",
    terms: [
      ["comprehension", "how well a learner understands what they read, as a score"],
      ["perceptron", "the 1958 machine: one straight line, nudged by each mistake and never by success"],
      ["flag", "mark a learner as needing support"],
      ["wrong side", "where the line puts a learner with the other group: they are ringed"],
      ["nudge", "one small tilt of the line, away from one learner it got wrong"],
      ["lurch", "a big, clumsy swing of the line after a nudge"],
      ["converged", "no mistakes left to show it, so it stops for good"],
      ["classic proof", "a mathematical argument, decades old, that the nudging must end when a clean split exists"],
      ["perfect", "a line with zero learners on the wrong side"],
      ["margin", "the gap between the line and the nearest learner on either side"],
      ["next term", "new learners the line has never seen"],
      ["classical machine learning", "the methods that came before neural networks, like the ones in this lab"],
      ["hard edge", "a line that says yes or no, with nothing in between"],
      ["confidence", "how far a learner sits from the line, turned into a probability"],
      ["probability", "a chance between 0% and 100%"],
      ["logistic regression", "the line plus confidence: the modern form of this machine"],
    ],
    metrics: [{ k: "nudges", label: "Nudges" }, { k: "wrong", label: "Still wrong" }, { k: "margin", label: "Margin" }],
    legend: [],
    goals: [
      { text: "How the 1958 machine learns only from its mistakes", step: 2 },
      { text: "Why the line lurches, and why it finally stops", step: 4 },
      { text: "Why margin decides between perfect lines", step: 6 },
      { text: "How confidence replaces the hard edge", step: 7 },
    ],
    steps: [
      {
        short: "The line", chapter: "concept", title: "One straight line across the class",
        body: ["Twenty-four learners: red needed support, teal stayed on track. The 1958 machine, the <b>perceptron</b>, is one straight <b>line</b>: flag one side, on track the other.", "This first line is only a guess. <b>17 of 24</b> learners stand on the wrong side. They are ringed."],
        callout: { kind: "idea", text: "The line moves only when it is wrong. It never adjusts after a right answer." },
        metrics: { nudges: "0", wrong: { v: "17 of 24", tone: "red" }, margin: "–" },
        scene: (() => { const sc = learners({ ents: { chart }, links: Object.assign({ ln: line("start", "the line", 0.1) }, axes), flows: [] }, [0, 5, 6, 8, 10].concat(TEAL)); return counters(sc, 0, 17); })(),
      },
      {
        short: "One mistake", chapter: "how", title: "Show it one mistake, and it tilts",
        body: ["Show it <b>one mistake</b>: a red learner on the wrong side. The machine tilts the line away from that learner. That is the entire <b>1958 algorithm</b>.", "This tilt is so big the line <b>lurches</b> clean off the chart. Now it flags everyone, so all 12 teal learners are wrong."],
        changes: ["~ The line: tilted, and off the chart", "~ Still wrong: 17 → 12, every teal learner"],
        metrics: { nudges: "1", wrong: { v: "12 of 24", tone: "red" }, margin: "–" },
        scene: (p) => { drop(p, ["ln"]); learners(p, TEAL);
          p.ents.l0 = Object.assign(p.ents.l0, { state: "lit", tags: [{ text: "the mistake shown", tone: "amber" }] });
          p.links.off = { from: [0, 1], to: [0, 10], style: "dashed", label: "the line lurches off the chart", labelAt: 0.75 };
          return counters(p, 1, 12); },
      },
      {
        short: "Lurch", chapter: "problem", title: "It lurches from side to side",
        body: ["Show it the next mistake, a teal learner, and the line swings back into the far corner. Now it calls everyone on track, so all 12 red learners are wrong.", "For six nudges it <b>lurches</b> from side to side, and <b>12 stay wrong</b> every time. It is crude, but each swing is a reaction to one mistake."],
        changes: ["~ The line: off the chart → the far corner", "~ Wrong: every teal learner → every red learner"],
        metrics: { nudges: "2", wrong: { v: "12 of 24", tone: "red" }, margin: "–" },
        scene: (p) => { drop(p, ["off"]); learners(p, RED); p.links.ln = line("n2", "the line", 0.5); return counters(p, 2, 12); },
      },
      {
        short: "Converged", chapter: "solution", title: "The seventh nudge, and it stops for good",
        body: ["The seventh nudge lands the line <b>between the crowds</b>. Nobody is on the wrong side. It has <b>converged</b>: with no mistakes left to show it, it never moves again.", "When one straight line really can split the two groups, a <b>classic proof</b> says the lurching must stop. Here it took seven nudges."],
        table: { head: ["Nudges", "Still wrong"], rows: [["0", "17"], ["1 to 6", "12 every time, swinging between the crowds"], ["7", "0: converged"]] },
        callout: { kind: "warn", text: "A barely perfect line is as final as a safe one. Nothing in it prefers a safe line to a lucky one." },
        metrics: { nudges: "7", wrong: { v: "0", tone: "green" }, margin: "–" },
        scene: (p) => { learners(p, []); p.links.ln = line("fin", "the line, converged", 0.12); return counters(p, 7, 0); },
      },
      {
        short: "Which line?", chapter: "problem", title: "Three perfect lines: which one?",
        body: ["Here are three more lines, A, B and C. All three are <b>perfect</b>: zero mistakes each. So which one should you trust?", "Measure each line's <b>margin</b>: the gap to the nearest learner on either side. Line B's margin is almost <b>tenfold</b> line C's."],
        table: { head: ["Line", "Mistakes", "Margin"], rows: [["A", "0", "2.2"], ["B", "0", "14.9"], ["C", "0", "1.5"]] },
        metrics: { nudges: "–", wrong: { v: "0", tone: "green" }, margin: "1.5 to 14.9" },
        scene: (p) => { drop(p, ["ln", "nudges", "wrong"]);
          p.links.la = line("A", "line A", 0.08); p.links.lb = line("B", "line B", 0.92); p.links.lc = line("C", "line C", 0.08);
          p.ents.ma = bar(-4, 2.2, 16, "amber", "Line A", "2.2", "amber"); p.ents.mb = bar(1, 14.9, 16, "green", "Line B", "14.9", "green"); p.ents.mc = bar(6, 1.5, 16, "red", "Line C", "1.5", "red");
          return p; },
      },
      {
        short: "Margin", chapter: "insight", title: "The widest margin leaves room to be wrong",
        body: ["Next term's learners will not land exactly on this term's dots. One lands just beside the teal crowd. Line C flags it, wrongly; line B gets it right.", "The <b>widest margin</b> buys the most room to be slightly wrong. Choosing a line by its margin, not just by being <b>perfect</b>, carried <b>classical machine learning</b> for a decade."],
        changes: ["- Line A", "+ Line B's margin, out to the nearest learner on each side", "+ A learner from next term"],
        callout: { kind: "idea", text: "Perfect on this term's learners is not enough. Leave room for next term's." },
        metrics: { nudges: "–", wrong: "–", margin: { v: "14.9 for line B", tone: "green" } },
        scene: (p) => { drop(p, ["la", "ma"]);
          p.links.mg1 = { from: [-14, -8.66], to: [3.07, 6.09], heads: "none", style: "dashed", label: "line B's margin", labelAt: 0.12, labelTone: "green" };
          p.links.mg2 = { from: [13.97, 6.09], to: [-4.83, -10.15], heads: "none", style: "dashed" };
          p.ents.nl = { type: "person", x: 0.93, y: -4.47, s: 1.2, tint: "amber", label: "Next term's learner", tags: [{ text: "line B: on track, right", tone: "green" }, { text: "line C: flag, wrong", tone: "red" }] };
          return p; },
      },
      {
        short: "Confidence", chapter: "technique", title: "Drop the hard edge: shade your confidence",
        body: ["The modern move keeps line B but drops the <b>hard edge</b>. How far a learner sits from the line becomes a probability: <b>confidence</b>.", "A new learner right on the line gets <b>51%</b>: honest doubt. One deep in the teal crowd gets 99%. A hard line would call both simply on track."],
        callout: { kind: "tip", text: "This is logistic regression, and it is still the first model any sensible team tries." },
        metrics: { nudges: "–", wrong: "–", margin: "14.9 for line B" },
        scene: (p) => { drop(p, ["lc", "mc", "mg1", "mg2", "nl", "ma", "mb"]); learners(p, []);
          p.links.lb = line("B", "line B", 0.92);
          p.ents.n51 = { type: "person", x: -0.79, y: -2.03, s: 1.2, tint: "amber", label: "On the line", tags: [{ text: "51% on track", tone: "amber" }] };
          p.ents.n99 = { type: "person", x: 7.47, y: -6.5, s: 1.2, tint: "amber", label: "Deep in the crowd", tags: [{ text: "99% on track", tone: "green" }] };
          p.ents.c51 = bar(-9, 51, 100, "amber", "On the line", "51%", "amber"); p.ents.c99 = bar(-5, 99, 100, "green", "Deep in the crowd", "99%", "green");
          return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["The <b>perceptron</b> is one straight line that moves only when it is wrong.", "Each <b>nudge</b> tilts it away from one mistake; here it lurched six times, then converged at the seventh.", "Once nothing is wrong it <b>never moves again</b>, even if it only just scraped in.", "Between perfect lines, pick the widest <b>margin</b>: B's is almost tenfold C's.", "The modern move shades <b>confidence</b>, 51% or 99%, instead of a hard edge: logistic regression."],
        metrics: { nudges: "7", wrong: { v: "0", tone: "green" }, margin: "14.9 for line B" },
        frame: "all",
      },
    ],
  };
})();
