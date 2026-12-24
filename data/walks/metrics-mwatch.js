/* Walkthrough on the Watching the watchers tab, in three parts.
   The judge: an educator marks fifty sentences (10 unsupported, 40 supported). The judge catches 8, misses 2 and
   wrongly accuses 3: precision 0.73, recall 0.80, F1 0.76 against a floor of 0.60. Below the floor, groundedness 0.88,
   tone 0.91 and completeness 0.84 are decoration, not measurement. Probes: swap the order, pad forty words, let the
   generator mark its own work; pin the judge's version.
   Drift: baseline mix low 0.45, med 0.44, high 0.11; this week high 0.35 (0.20, 0.45, 0.35): PSI 0.487, over the 0.25
   investigate line, with no labels used and no change on your side. PSI cannot name the cause.
   The split: 13 learners needed support, 8 found, recall 0.62. North 3 of 4 (0.75), River 2 of 5 (0.40), Hill 3 of 4
   (0.75): gap 0.35. One more found at North: 0.69, gap 0.60. At River: 0.69, gap 0.15. */
(window.WALKS = window.WALKS || {})["metrics-mwatch"] = (function () {
  const rep = (parts) => parts.flatMap(([t, n]) => Array(n).fill(t));
  const KEY = rep([["red", 10], ["paper", 40]]);
  const JUDGED = rep([["green", 8], ["red", 2], ["amber", 3], ["paper", 37]]);
  const BASE = rep([["blue", 45], ["sand", 44], ["red", 11]]);
  const WEEK = rep([["blue", 20], ["sand", 45], ["red", 35]]);
  const found = (f, n) => rep([["green", f], ["red", n - f]]);
  /* row 1, at the back: the judge and what it grades */
  const edu = { type: "person", x: -14, y: 2, s: 1.2, label: "Educator" };
  const s50 = (fill, tags) => ({ type: "cells", x: -10, y: -2, n: 50, cols: 10, s: 0.6, fill, label: "The fifty sentences", tags });
  const judge = (tags) => ({ type: "chip", x: -6, y: -6, s: 1.0, glyph: "JUDGE", tint: "orange", label: "Model judge", tags });
  const f1 = (v, tint, tag) => ({ type: "bar", x: -5.5, y: -10.5, v, max: 1, h: 40, s: 0.8, w: 1.3, ghost: true, tint, label: "Judge F1", tags: [tag] });
  const card = (state, tags) => ({ type: "doc", x: -1.5, y: -10.5, s: 1.1, lines: 3, tint: "paper", state, label: "Scorecard", tags });
  /* row 2, in the middle: the mix of learners, then and now */
  const base = { type: "cells", x: -5.5, y: 5.5, n: 100, cols: 10, s: 0.4, fill: BASE, label: "Baseline", tags: [{ text: "high 0.11", tone: "muted" }] };
  const week = (tags) => ({ type: "cells", x: -1, y: 1, n: 100, cols: 10, s: 0.4, fill: WEEK, label: "This week", tags });
  const psi = (tag) => ({ type: "bar", x: 6.5, y: -6.5, v: 0.487, max: 0.6, h: 34, s: 0.8, w: 1.3, ghost: true, tint: "red", label: "PSI", tags: [tag] });
  /* row 3, at the front: one recall number, then split by centre */
  const chain = (f, tone, r) => ({ type: "cells", x: 1, y: 11, n: 13, cols: 7, s: 0.85, fill: found(f, 13), label: "Whole chain", tags: [{ text: "recall " + r, tone }] });
  const centre = (x, y, name, f, n, r, tone) => ({ type: "cells", x, y, n, cols: n, s: 1, fill: found(f, n), label: name, tags: [{ text: r, tone }] });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const NONE = { f1: "–", psi: "–", agg: "–", gap: "–" };
  return {
    title: "Three checks on the checks",
    summary: "A judge scores most numbers in this lab, so first it is graded on fifty sentences an educator marked. Then an alarm that needs no labels spots this week's intake drifting from the baseline. Last, one recall number is split by centre, and the gap it was hiding appears.",
    plain: "before you trust a number, check the thing that made it. A model judge gets graded on fifty sentences an educator already marked. A drift alarm compares this week's mix of learners with a frozen snapshot, and needs no labels at all. And any average gets split by group, because a fine-looking number can hide one centre where learners are missed.",
    reallife: "A new referee is checked against fifty filmed calls before the first real match. After that, the league still watches whether the games are changing, and checks each ground on its own, because one bad ground hides easily inside a league-wide average.",
    startby: "Press Next to see the fifty sentences the educator marked. Watch the tray change colour when the judge grades them, then the two trays of learners, then the three centres. Arrow keys work too.",
    terms: [
      ["model judge", "an AI model asked to score another model's output"],
      ["educator", "a teaching expert whose marks are the answer key"],
      ["unsupported", "a sentence making a claim the learner's notes do not back: a made-up claim"],
      ["caught, missed, wrongly accused", "the judge flagged a made-up sentence, let one through, or flagged a sentence that was fine"],
      ["precision", "when the judge cries foul, how often it is right"],
      ["recall", "of the real cases, the share that were found"],
      ["F1", "one number that averages precision and recall, pricing both mistakes the same"],
      ["floor", "the lowest judge F1 you accept, here 0.60; below it the judge's scores mean little"],
      ["rubric", "the scoring checklist a judge applies; its scores, groundedness, tone and completeness, fill the scorecard"],
      ["groundedness", "how far a report's claims are backed by the learner's notes"],
      ["position bias", "a judge favouring whichever answer it reads first"],
      ["self-preference", "a judge favouring text written by its own model family"],
      ["pinned version", "one fixed version of the judge, so an upgrade cannot quietly rescore old reports"],
      ["intake", "the learners coming in this week"],
      ["low, med, high", "the support levels: blue, sand and red in each tray of a hundred learners"],
      ["baseline", "a frozen snapshot of what the intake used to look like"],
      ["drift", "this week's mix no longer matching the baseline"],
      ["PSI", "population stability index: one number for how far the mix has moved"],
      ["steady, watch, investigate", "the PSI zones: under 0.10, 0.10 to 0.25, and over 0.25"],
      ["North, River, Hill", "the three learning centres; green is a learner found, red a learner missed"],
      ["aggregate", "one number worked out over everybody at once: here the whole chain, all three learning centres together"],
      ["split, slice", "the same number worked out separately for each group"],
      ["equal-opportunity difference", "the gap between the best and the worst group's recall"],
    ],
    metrics: [{ k: "f1", label: "Judge F1" }, { k: "psi", label: "PSI" }, { k: "agg", label: "Recall, whole chain" }, { k: "gap", label: "Gap between centres" }],
    legend: [{ kind: "write", label: "a mark on a sentence" }, { kind: "req", label: "a check running" }],
    goals: [
      { text: "How to grade a judge against an educator's answer key", step: 2 },
      { text: "Why a judge below the floor turns its scores into fog", step: 3 },
      { text: "What a drift alarm can say with no labels, and what it cannot", step: 6 },
      { text: "Why one recall number must be split by group", step: 8 },
    ],
    steps: [
      {
        short: "The fifty", chapter: "concept", title: "An answer key of fifty sentences",
        body: ["Most numbers in this lab are scored by a <b>model judge</b>. Nothing so far says the judge can be trusted.", "So an <b>educator</b> marks fifty sentences from real reports. Ten make claims the notes do not back: the red ones. That is the answer key."],
        metrics: NONE,
        focus: ["edu", "s50"],
        scene: {
          ents: { edu, s50: s50(KEY, [{ text: "10 unsupported", tone: "red" }]) },
          links: { el: L("edu", "s50", { label: "marks" }) },
          flows: [{ route: ["el"], kind: "write", rate: 0.9, speed: 45 }],
        },
      },
      {
        short: "Grade it", chapter: "how", title: "Run the judge over the same fifty",
        body: ["The judge marks the same fifty. It <b>catches</b> 8 of the 10 made-up sentences, misses 2, and wrongly accuses 3 that were fine.", "Precision 0.73, recall 0.80, <b>F1 0.76</b>: above the floor of 0.60."],
        table: { head: ["The judge", "Sentences"], rows: [["caught (green)", "8"], ["missed (red)", "2"], ["wrongly accused (amber)", "3"], ["agreed, fine (plain)", "37"]] },
        callout: { kind: "idea", text: "F1 is the right summary here, for once. A false alarm wastes an educator's re-check, a miss makes the judge worthless: both mistakes cost the same." },
        metrics: Object.assign({}, NONE, { f1: { v: "0.76", tone: "green" } }),
        focus: ["s50", "judge", "f1"],
        scene: (p) => {
          p.ents.s50 = s50(JUDGED, [{ text: "8 of 10 caught", tone: "green" }, { text: "3 wrongly accused", tone: "amber" }]);
          p.ents.judge = judge([]); p.ents.f1 = f1(0.76, "blue", { text: "0.76, floor 0.60", tone: "green" });
          p.links.js = L("judge", "s50", { label: "grades" });
          p.flows = [{ route: ["js"], kind: "req", rate: 1, speed: 50 }]; return p;
        },
      },
      {
        short: "The floor", chapter: "problem", title: "Below the floor, the scores are fog",
        body: ["Every rubric score downstream comes from this judge: groundedness 0.88, tone 0.91, completeness 0.84.", "Now suppose the judge's F1 were <b>0.55</b>, under the floor. The scores still look steady, but they are <b>decoration, not measurement</b>."],
        changes: ["+ the scorecard this judge fills in", "~ what if the judge's F1 were 0.55", "~ the scorecard: fogged"],
        callout: { kind: "warn", text: "A judge that is wrong the same way every time makes every number built on it look stable while being wrong." },
        metrics: Object.assign({}, NONE, { f1: { v: "0.55, what if", tone: "red" } }),
        focus: ["judge", "f1", "card"],
        scene: (p) => {
          p.ents.f1 = f1(0.55, "red", { text: "what if 0.55", tone: "red" });
          p.ents.card = card("dim", [{ text: "0.88, 0.91, 0.84", tone: "muted" }, { text: "decoration", tone: "red" }]);
          p.links.js = L("judge", "s50"); p.links.jc = L("judge", "card", { style: "dashed" });
          p.flows = [{ route: ["jc"], kind: "req", rate: 0.8, speed: 45 }]; return p;
        },
      },
      {
        short: "Probes", chapter: "technique", title: "Three probes, and a pinned version",
        body: ["Back at 0.76, probe the judge. <b>Swap the answer order</b>, pad one answer with forty words of fluff, and let the model that wrote a report mark it.", "If a score moves, you are measuring the judge's habits. <b>Pin its version</b> too: an upgrade quietly rescores history."],
        table: { head: ["Probe", "What moves", "The fix"], rows: [["swap the order", "the winner flips", "score both orders, average"], ["pad forty words", "the longer one scores higher", "cap or adjust for length"], ["mark its own work", "the score jumps", "separate, pinned versions"]] },
        callout: { kind: "tip", text: "Grade the grader on fifty before it grades five thousand." },
        metrics: Object.assign({}, NONE, { f1: { v: "0.76", tone: "green" } }),
        focus: ["judge", "f1", "card"],
        scene: (p) => {
          p.ents.f1 = f1(0.76, "blue", { text: "0.76, floor 0.60", tone: "green" });
          p.ents.card = card(undefined, [{ text: "0.88, 0.91, 0.84", tone: "muted" }]);
          p.ents.judge = judge([{ text: "swap the order", tone: "amber" }, { text: "pad forty words", tone: "amber" }, { text: "its own work", tone: "amber" }]);
          p.links.jc = L("judge", "card"); return p;
        },
      },
      {
        short: "Drift", chapter: "how", title: "An alarm that needs no labels",
        body: ["Nothing changed on your side this week: no prompt edits, no model swap. Yet the share of <b>high-support</b> learners went from 0.11 to 0.35.", "<b>PSI</b> compares this week's mix with a frozen baseline. It reads 0.487, deep in investigate, and it used no labels at all."],
        table: { head: ["PSI", "Zone"], rows: [["under 0.10", "steady"], ["0.10 to 0.25", "watch"], ["over 0.25", "investigate"], ["this week: 0.487", "investigate"]] },
        metrics: Object.assign({}, NONE, { f1: "0.76", psi: { v: "0.487", tone: "red" } }),
        focus: ["base", "week", "psi"],
        scene: (p) => {
          p.ents.judge = judge([]);
          p.ents.base = base; p.ents.week = week([{ text: "high 0.35", tone: "red" }]); p.ents.psi = psi({ text: "0.487", tone: "red" });
          p.links.bw = L("base", "week", { label: "compare", style: "dashed" }); p.links.wp = L("week", "psi");
          p.flows = [{ route: ["wp"], kind: "req", rate: 0.8, speed: 45 }]; return p;
        },
      },
      {
        short: "No cause", chapter: "insight", title: "A smoke alarm, not a fire report",
        body: ["Ask PSI why. A <b>new intake</b>, teachers writing notes differently, a model updated underneath you: each one gives the same number.", "The alarm knows one thing, and it is enough to act on: <b>this week is not last week</b>. Go and look."],
        pair: [{ title: "Its power", text: "It needs no labels, so you can have it before any labelled set exists.", tone: "green" }, { title: "Its limit", text: "It names no cause. The three questions are your checklist." }],
        callout: { kind: "tip", text: "Alert on the step change, not on the absolute value." },
        metrics: Object.assign({}, NONE, { f1: "0.76", psi: { v: "0.487", tone: "red" } }),
        focus: ["week", "psi"],
        scene: (p) => {
          p.ents.week = week([{ text: "a new intake?", tone: "amber" }, { text: "new note style?", tone: "amber" }, { text: "model updated?", tone: "amber" }]);
          p.ents.psi = psi({ text: "go and look", tone: "red" }); return p;
        },
      },
      {
        short: "Split it", chapter: "problem", title: "Recall 0.62, until you split it",
        body: ["Across the whole chain, 13 learners needed support and the screener found 8: <b>recall 0.62</b>. Defensible, almost respectable.", "Split by centre: North 0.75, <b>River 0.40</b>, Hill 0.75. A learner at River is about half as likely to be found."],
        table: { head: ["Centre", "Found", "Recall"], rows: [["North", "3 of 4", "0.75"], ["River", "2 of 5", "0.40"], ["Hill", "3 of 4", "0.75"], ["whole chain", "8 of 13", "0.62"]] },
        callout: { kind: "warn", text: "The gap has a name: the equal-opportunity difference, here 0.35. The 0.62 never once prompted the question." },
        metrics: { f1: "0.76", psi: "0.487", agg: { v: "0.62", tone: "amber" }, gap: { v: "0.35", tone: "red" } },
        focus: ["chain", "north", "river", "hill"],
        scene: (p) => {
          p.ents.week = week([{ text: "high 0.35", tone: "red" }]); p.ents.psi = psi({ text: "0.487", tone: "red" });
          p.ents.chain = chain(8, "amber", "0.62");
          p.ents.north = centre(5, 7, "North", 3, 4, "0.75", "green"); p.ents.river = centre(8.5, 3.5, "River", 2, 5, "0.40", "red"); p.ents.hill = centre(12, 0, "Hill", 3, 4, "0.75", "green");
          p.flows = []; return p;
        },
      },
      {
        short: "Invest", chapter: "tradeoff", title: "The same aggregate, two different worlds",
        body: ["Now find one more learner. At North, the chain's recall rises to 0.69 and the gap <b>widens to 0.60</b>.", "At River, the chain's recall is also 0.69, and the gap <b>closes to 0.15</b>. The one number cannot tell these two worlds apart. The split can."],
        pair: [{ title: "One more found at North", text: "Whole chain 0.69. Gap 0.60." }, { title: "One more found at River", text: "Whole chain 0.69. Gap 0.15.", tone: "green" }],
        callout: { kind: "idea", text: "Never leave a number unsplit. After how good, ask good for whom, split by what you already hold: centre, level, term." },
        changes: ["~ River: 2 of 5 → 3 of 5, recall 0.60", "~ whole chain: 0.62 → 0.69", "~ gap: 0.35 → 0.15"],
        metrics: { f1: "0.76", psi: "0.487", agg: { v: "0.69", tone: "green" }, gap: { v: "0.15", tone: "green" } },
        focus: ["chain", "north", "river", "hill"],
        scene: (p) => {
          p.ents.chain = chain(9, "green", "0.69");
          p.ents.river = centre(8.5, 3.5, "River", 3, 5, "0.60", "amber"); return p;
        },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Grade the <b>judge</b> first: on the educator's fifty it scores F1 0.76, above the 0.60 floor. Below the floor, its scores are decoration.", "Probe it for <b>bias</b>, with the order swapped, padding added and its own work, and pin its version.", "<b>PSI</b> 0.487 says this week is not last week, with no labels at all, but it cannot name the cause.", "<b>Split</b> every number: recall 0.62 hid River at 0.40, and only the split shows which investment closes the gap."],
        metrics: { f1: "0.76", psi: "0.487", agg: { v: "0.69", tone: "green" }, gap: { v: "0.15", tone: "green" } },
        frame: "all",
        scene: (p) => {
          p.flows = [{ route: ["js"], kind: "req", rate: 0.6, speed: 50 }, { route: ["wp"], kind: "req", rate: 0.6, speed: 45 }]; return p;
        },
      },
    ],
  };
})();
