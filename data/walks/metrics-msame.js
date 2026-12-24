/* Walkthrough on the Same words twice tab: two questions that sound alike and are opposites. The re-run (Mira,
   generated twice from the same notes) should match: exact match 0.00, shared phrases 0.31, meaning 0.94. Two
   different learners (Mira and Kai) must not match: exact 0.00, shared phrases 0.97, meaning 0.98. Below about
   0.85 on meaning a single run cannot be trusted. Sentences and scores are the tab's. */
(window.WALKS = window.WALKS || {})["metrics-msame"] = (function () {
  const doc = (x, y, label) => ({ type: "doc", x, y, s: 1.55, lines: 4, tint: "paper", label });
  const m1 = doc(-2, 12, "Mira, run 1"), m2 = doc(1, 9, "Mira, run 2");
  const mira = doc(9, 1, "Mira's report"), kai = doc(12, -2, "Kai's report");
  const bar = (x, y, label, v, tint, tags) => ({ type: "bar", x, y, v, max: 1, ghost: true, w: 1.25, s: 0.75, tint, label, tags });
  const t = (text, tone) => ({ text, tone });
  /* the re-run's three sticks, then the two learners' three sticks */
  const rEx = bar(-11.5, 5.5, "Exact match", 0, "rose", [t("0.00", "red"), t("says fail", "red")]);
  const rPh = bar(-8.5, 2.5, "Phrases", 0.31, "amber", [t("0.31", "amber"), t("too low", "amber")]);
  const rMe = bar(-5.5, -0.5, "Meaning", 0.94, "green", [t("0.94", "green"), t("stable", "green")]);
  const kEx = bar(-0.5, -5.5, "Exact match", 0, "rose", [t("0.00", "red"), t("misses it", "red")]);
  const kPh = bar(2.5, -8.5, "Phrases", 0.97, "rose", [t("0.97", "red"), t("one template", "red")]);
  const kMe = bar(5.5, -11.5, "Meaning", 0.98, "rose", [t("0.98", "red"), t("the alarm", "red")]);
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const pairA = L("m1", "m2", { heads: "both", style: "dashed", label: "should match", labelTone: "green" });
  const pairB = L("mira", "kai", { heads: "both", style: "dashed", label: "must not match", labelTone: "red" });
  const cmp = (link) => ({ route: [link], kind: "msg", label: "compare", rate: 0.35, speed: 34, bounce: true, back: "msg" });
  return {
    title: "One computation, two directions",
    summary: "Mira's report generated twice should say the same thing. Mira's and Kai's reports must not. Score both pairs with three measuring sticks, exact match, shared phrases and meaning, and watch the same high score mean good news one way and an alarm the other.",
    plain: "two questions sound the same and are opposites. Did the model say the same thing about the same learner twice? It should. Did it say the same thing about two different learners? It must not, because that is one template wearing two names. This walk scores both pairs with three measuring sticks and shows that a score is only good or bad once you know which way you are comparing.",
    reallife: "Two friends telling you about the same film in their own words are agreeing. Two birthday cards from different relatives with every word the same except the signature were bought as a box set. Sounding alike is good news in the first case and bad news in the second.",
    startby: "Press Next to see the two pairs. Then watch the bars rise behind each pair as each measuring stick is tried. Arrow keys work too.",
    terms: [
      ["re-run", "the same learner, from the same notes, generated a second time"],
      ["measuring stick", "a way of scoring how alike two texts are, from 0 (nothing alike) to 1 (the same)"],
      ["exact match", "are the two texts identical, letter for letter"],
      ["phrases", "the shared-phrases stick: how many short runs of words the two texts share"],
      ["meaning", "the meaning stick: do the two texts make the same claim, however they are worded"],
      ["stable", "a model that says the same thing when asked twice, so one run can be trusted"],
      ["template", "boilerplate: one report wearing different names"],
      ["n-gram overlap", "the technical name for the shared-phrases stick"],
      ["semantic similarity", "the technical name for the meaning stick"],
    ],
    metrics: [{ k: "pair", label: "Comparing" }, { k: "want", label: "High score means" }, { k: "stick", label: "Stick" }],
    legend: [{ kind: "msg", label: "two texts being compared" }],
    goals: [
      { text: "Why the same question can point two opposite ways", step: 1 },
      { text: "Why exact match is useless in both directions", step: 3 },
      { text: "Which stick measures stability", step: 4 },
      { text: "Why a high score can be the alarm", step: 6 },
    ],
    steps: [
      {
        short: "Two questions", chapter: "concept", title: "Two questions that sound the same",
        body: ["Did the model say <b>the same thing about the same learner</b> twice? It should. On the left, Mira's report generated twice.", "Did it say <b>the same thing about two learners</b>? It must not. On the right, Mira's and Kai's reports from the same class and term."],
        pair: [{ title: "Same learner, twice", text: "Should match: high is good news.", tone: "green" }, { title: "Two different learners", text: "Must not match: high is the failure." }],
        metrics: { pair: "–", want: "–", stick: "–" },
        focus: ["m1", "m2", "mira", "kai"],
        scene: { ents: { m1, m2, mira, kai }, links: { a: pairA, b: pairB }, flows: [] },
      },
      {
        short: "The re-run", chapter: "how", title: "Mira, generated twice",
        body: ["Same learner, same notes, generated twice. The two runs make <b>the same claim</b> in different words.", "A teacher reading them would say they agree. Now try three measuring sticks on them."],
        table: { head: ["Run", "What it says"], rows: [["Run 1", "Mira is beginning to blend two-letter sounds and often recognises her own name in print."], ["Run 2", "Mira has started blending simple sounds and frequently identifies her name when written."]] },
        metrics: { pair: "Mira, twice", want: { v: "good news", tone: "green" }, stick: "–" },
        focus: ["m1", "m2"],
        scene: (p) => { p.flows = [cmp("a")]; return p; },
      },
      {
        short: "Exact match", chapter: "problem", title: "Exact match says 0.00, and it is useless",
        body: ["<b>Exact match</b> asks whether the texts are identical, letter for letter. These two share almost no exact wording, so it scores <b>0.00</b>.", "No model repeats itself word for word, so this stick calls every healthy re-run a failure. It cannot tell rewording from contradiction."],
        callout: { kind: "warn", text: "A stick that fails every healthy re-run teaches the team to ignore it." },
        metrics: { pair: "Mira, twice", want: { v: "good news", tone: "green" }, stick: { v: "exact match: 0.00", tone: "red" } },
        focus: ["m1", "m2", "rEx"],
        scene: (p) => { p.ents.rEx = rEx; p.links.e1 = L("m2", "rEx", { style: "dashed" }); return p; },
      },
      {
        short: "Meaning", chapter: "technique", title: "Shared phrases 0.31, meaning 0.94",
        body: ["<b>Shared phrases</b> counts short runs of words the texts share: 0.31. That understates the agreement, because the wording differs.", "<b>Meaning</b> asks whether they make the same claim: <b>0.94</b>. That is stability. Below about 0.85 on meaning, no single run could be trusted to stand for the model."],
        table: { head: ["Stick", "Re-run score", "Verdict"], rows: [["Exact match", "0.00", "calls it a failure"], ["Shared phrases", "0.31", "understates it"], ["Meaning", "0.94", "stable: trust one run"]] },
        metrics: { pair: "Mira, twice", want: { v: "good news", tone: "green" }, stick: { v: "meaning: 0.94", tone: "green" } },
        focus: ["rEx", "rPh", "rMe", "m2"],
        scene: (p) => { p.ents.rPh = rPh; p.ents.rMe = rMe; p.links.e2 = L("m2", "rPh", { style: "dashed" }); p.links.e3 = L("m2", "rMe", { style: "dashed" }); return p; },
      },
      {
        short: "Two learners", chapter: "problem", title: "Two learners, one report",
        body: ["Now Mira's and Kai's reports. Every word is the same except the name: <b>one template</b> wearing two names.", "Shared phrases scores <b>0.97</b> and meaning <b>0.98</b>. Here high is the failure. Read alone, each report looks perfectly reasonable; only comparing <b>across learners</b> shows it."],
        table: { head: ["Learner", "Report"], rows: [["Mira", "Mira benefits from daily shared reading and opportunities to hear rhyming patterns in familiar stories."], ["Kai", "Kai benefits from daily shared reading and opportunities to hear rhyming patterns in familiar stories."]] },
        metrics: { pair: "Mira and Kai", want: { v: "the failure", tone: "red" }, stick: { v: "phrases 0.97, meaning 0.98", tone: "red" } },
        focus: ["mira", "kai", "kPh", "kMe"],
        scene: (p) => { p.ents.kPh = kPh; p.ents.kMe = kMe; p.links.k2 = L("kai", "kPh", { style: "dashed" }); p.links.k3 = L("kai", "kMe", { style: "dashed" }); p.flows = [cmp("b")]; return p; },
      },
      {
        short: "Opposites", chapter: "insight", title: "Same computation, opposite verdicts",
        body: ["Exact match says <b>0.00</b> here too, because one word differs: the name. A stick that strict misses a template that is 97% identical. It fails in <b>both directions</b>.", "Meaning scores 0.94 for the re-run and 0.98 for the two learners. Almost the same number: <b>good news</b> one way, <b>the alarm</b> the other."],
        pair: [{ title: "Re-run: meaning 0.94", text: "High is what you want. The model is stable.", tone: "green" }, { title: "Two learners: meaning 0.98", text: "High is the failure. One template, two names." }],
        metrics: { pair: "both", want: "depends on the direction", stick: "meaning" },
        focus: ["rMe", "kMe", "kEx", "rEx"],
        scene: (p) => { p.ents.kEx = kEx; p.links.k1 = L("kai", "kEx", { style: "dashed" }); p.flows = []; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Same learner twice <b>should match</b>; two different learners <b>must not</b>.", "<b>Exact match</b> is useless both ways: 0.00 for a healthy re-run, 0.00 for a template.", "<b>Meaning</b> measures stability: 0.94 for the re-run; below about 0.85, one run cannot be trusted.", "Across learners, <b>high is the failure</b>: 0.97 and 0.98 expose one template. A metric is good or bad only for a direction of comparison."],
        metrics: { pair: "both", want: "depends on the direction", stick: "all three" },
        frame: "all",
      },
    ],
  };
})();
