/* Walkthrough on the Rubrics tab: five raters disagree about one answer, a vague rubric changes nothing,
   a specific one lines them up, a judge model is checked against answers people marked, a vague rubric
   caps it however many examples it sees, and rubrics written per question need a fixed meta-rubric. */
(window.WALKS = window.WALKS || {})["evals-rubrics"] = (function () {
  /* place things by where they sit on screen: a = across (left to right), d = down (back to front) */
  const at = (a, d, e) => Object.assign({ x: (a + d) / 2, y: (d - a) / 2 }, e);
  const ans = at(-14, -16, { type: "doc", s: 1.35, lines: 4, label: "One answer" });
  const crowd = at(-14, 0, { type: "crowd", n: 5, label: "Five raters", s: 1.05 });
  const SPOTS = [-3, 2, 7, 12, 17];
  const scores = (list, tint) => { const o = {}; list.forEach((v, i) => { o["r" + (i + 1)] = at(SPOTS[i], 0, { type: "stack", n: v, max: 5, s: 1.35, tint: tint || "blue", tags: [{ text: String(v), tone: tint === "green" ? "green" : "" }], label: i === 2 ? "Their scores, out of 5" : undefined }); }); return o; };
  const R = ["r1", "r2", "r3", "r4", "r5"];
  const rubric = (lines, tag, tone) => at(-14, 16, { type: "doc", s: 1.3, lines, label: "Rubric", tint: "amber", tags: [{ text: tag, tone }] });
  const judge = at(4, 22, { type: "chip", glyph: "Judge", label: "Judge model", tint: "violet", s: 1.25 });
  const agree = (v, tone) => at(16, 16, { type: "bar", v, max: 100, h: 50, ghost: true, w: 1.6, tint: tone === "red" ? "rose" : tone, label: "Agrees with people", tags: [{ text: v + "%", tone }] });
  const examples = (n, tag) => at(-4, 32, { type: "stack", n, max: 8, s: 1.2, tint: "green", label: "Answers people marked", tags: [{ text: tag, tone: n ? "green" : "" }] });
  const question = at(-30, 34, { type: "doc", s: 1.1, lines: 2, label: "Each question", tint: "blue" });
  const gen = at(-18, 42, { type: "doc", s: 1.2, lines: 4, label: "Rubric for this question", tint: "violet" });
  const meta = at(-4, 48, { type: "doc", s: 1.3, lines: 5, label: "Meta-rubric", tint: "amber", tags: [{ text: "fixed", tone: "amber" }] });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  return {
    title: "Five raters, one answer, and the rubric that makes them agree",
    summary: "Five people score one answer and disagree. A vague rubric changes nothing; a specific one lines them up. A judge model then learns the rubric from answers people marked, hits a ceiling when the rubric is vague, and needs a fixed rubric to check the rubrics it writes itself.",
    plain: "a rubric is your definition of good, written down: what each score means, with examples. Without one, every rater invents a private standard and the scores are noise. This walk gives five raters a vague rubric, then a specific one. Then it hands the rubric to a judge model and checks how often it agrees with people. It ends with rubrics written fresh for each question, and the fixed rubric that checks them.",
    reallife: "Bringing in a new marker for an exam. You give them the marking scheme and a pile of papers you have already marked, then check their marks against yours. If the scheme only says give it 5 if it is good, they will never match you, however many papers they see.",
    startby: "Press Next and watch the five piles of blocks: they spread out, then line up once the rubric names facts. Then watch the agreement bar when the judge arrives. Arrow keys work too.",
    terms: [
      ["rubric", "a written marking scheme: what each score means, with examples"],
      ["rater", "a person, or a model, who scores answers"],
      ["judge model", "a model that marks answers against a rubric, also called an autorater"],
      ["autorater", "a model doing the marking instead of a person"],
      ["calibration examples", "answers a person has already marked, used to teach and check the judge model; drawn here as answers people marked"],
      ["agreement", "how often the judge gives the mark a person would have given"],
      ["policy", "the company rule an answer should apply, and say that it applied"],
      ["adaptive rubric", "a rubric generated fresh for each question"],
      ["meta-rubric", "a fixed rubric for grading rubrics; it is never generated and never changes"],
    ],
    metrics: [{ k: "scores", label: "Five raters' scores" }, { k: "agree", label: "Judge agrees with people" }],
    legend: [{ kind: "req", label: "an answer or a question" }, { kind: "write", label: "a rubric being applied" }, { kind: "ping", label: "a check against people's marks" }],
    goals: [
      { text: "Why raters disagree without a written rubric", step: 1 },
      { text: "What makes a rubric specific enough to agree on", step: 3 },
      { text: "How a judge model is checked against people", step: 5 },
      { text: "Why examples cannot rescue a vague rubric", step: 6 },
      { text: "What a meta-rubric is for", step: 8 },
    ],
    steps: [
      {
        short: "No agreement", chapter: "problem", title: "Five people score one answer, and give five numbers",
        body: ["Ask five people to score the same support answer out of 5. You get <b>five different numbers</b>, because each of them invented their own standard on the spot.", "Adding more raters does not help. Without a written standard, the spread between them is <b>noise</b> you cannot remove."],
        callout: { kind: "idea", text: "When your evaluation numbers are noisy or confusing, the rubric is the first suspect, not the agent." },
        metrics: { scores: { v: "5, 2, 4, 1, 3", tone: "red" }, agree: null },
        focus: ["ans", "crowd"].concat(R),
        scene: { ents: Object.assign({ ans, crowd }, scores([5, 2, 4, 1, 3])), links: { ar: L("ans", "crowd") }, flows: [{ route: ["ar"], kind: "req", label: "score?", rate: 0.5 }] },
      },
      {
        short: "Vague rubric", chapter: "concept", title: "A vague rubric is not a standard",
        body: ["A <b>rubric</b> is the standard written down: what each score means. This one says 5 is excellent, 3 is acceptable and 1 is poor.", "Nothing in it can be checked. <b>Excellent</b> means something different to every reader, so the five scores move around and still disagree."],
        table: { head: ["Score", "The vague rubric says"], rows: [["5", "excellent answer"], ["3", "acceptable answer"], ["1", "poor answer"]] },
        changes: ["+ A vague rubric", "~ The scores move, and still disagree"],
        metrics: { scores: { v: "4, 2, 5, 3, 2", tone: "red" }, agree: null },
        focus: ["rubric", "crowd"].concat(R),
        scene: (p) => { Object.assign(p.ents, scores([4, 2, 5, 3, 2])); p.ents.rubric = rubric(3, "vague", "amber"); p.links.rc = L("rubric", "crowd");
          p.flows = [{ route: ["ar"], kind: "req", rate: 0.4 }, { route: ["rc"], kind: "write", rate: 0.5 }]; return p; },
      },
      {
        short: "Specific", chapter: "solution", title: "Make every level a fact you can check",
        body: ["Rewrite each level as something a reader can observe. This answer is correct but never names the policy it used, so <b>every rater gives it a 3</b>.", "If raters still disagree, the rubric is now unclear in <b>one specific place</b>, and you can fix that place."],
        table: { head: ["Score", "The specific rubric says"], rows: [["5", "resolves the request, cites the policy it applied, needs no follow-up"], ["3", "correct, but leaves out the policy, or needs one clarifying exchange"], ["1", "incorrect, or sends the user somewhere that cannot help"]] },
        changes: ["~ The rubric: vague → specific", "~ Five scores: spread out → all 3"],
        metrics: { scores: { v: "3, 3, 3, 3, 3", tone: "green" }, agree: null },
        focus: ["rubric", "crowd"].concat(R),
        scene: (p) => { Object.assign(p.ents, scores([3, 3, 3, 3, 3], "green")); p.ents.rubric = rubric(6, "specific", "green"); return p; },
      },
      {
        short: "The judge", chapter: "how", title: "Hand the rubric to a judge model",
        body: ["Five people cannot mark thousands of answers. A <b>judge model</b> can, by applying the same rubric. Before you trust it, check how often it gives the mark <b>a person would have given</b>.", "With this specific rubric and its worked examples, the judge agrees with people <b>72%</b> of the time."],
        callout: { kind: "warn", text: "Usable for direction, not for decisions. You would see a large drop in quality, but you cannot tell a small improvement from noise." },
        metrics: { scores: { v: "3, 3, 3, 3, 3", tone: "green" }, agree: { v: "72%", tone: "amber" } },
        focus: ["rubric", "judge", "agree", "examples"],
        scene: (p) => { p.ents.judge = judge; p.ents.agree = agree(72, "amber"); p.ents.examples = examples(0, "none yet"); p.links.rj = L("rubric", "judge");
          p.flows = [{ route: ["rj"], kind: "write", rate: 0.6 }]; return p; },
      },
      {
        short: "Examples", chapter: "technique", title: "Check it against answers people already marked",
        body: ["Give the judge <b>200 answers</b> that people have already marked with the same rubric, and compare. Agreement climbs from 72% to <b>96%</b>.", "That is close enough to stand in for a person on most cases. Keep a sample of human marking running alongside: agreement fades quietly when the traffic changes."],
        changes: ["+ 200 answers marked by people", "~ Agreement: 72% → 96%"],
        metrics: { scores: { v: "3, 3, 3, 3, 3", tone: "green" }, agree: { v: "96%", tone: "green" } },
        focus: ["crowd", "judge", "agree", "examples"],
        scene: (p) => { p.ents.examples = examples(8, "200"); p.ents.agree = agree(96, "green"); p.links.ce = L("crowd", "examples", { label: "marked", labelAt: 0.5 }); p.links.ej = L("examples", "judge", { style: "dashed", heads: "both" });
          p.flows = [{ route: ["rj"], kind: "write", rate: 0.4 }, { route: ["ce"], kind: "write", rate: 0.5 }, { route: ["ej"], kind: "ping", bounce: true, rate: 0.6 }]; return p; },
      },
      {
        short: "The ceiling", chapter: "problem", title: "A vague rubric puts a ceiling on the judge",
        body: ["Put the vague rubric back, keep all 200 examples, and agreement stops at <b>56%</b>. With no examples at all it was 30%.", "Examples teach a judge to <b>apply</b> a standard. They cannot invent a standard the rubric never wrote down."],
        table: { head: ["Rubric", "No examples", "200 examples"], rows: [["Vague: how good is it?", "30%", "56%"], ["Named criteria, no examples", "55%", "81%"], ["Observable facts, worked examples", "72%", "96%"]] },
        callout: { kind: "warn", text: "At 56% the judge is not measuring what your people mean. A decision made on it is a coin flip dressed as evidence." },
        changes: ["~ The rubric: specific → vague", "~ Agreement: 96% → 56%"],
        metrics: { scores: { v: "4, 2, 5, 3, 2", tone: "red" }, agree: { v: "56%", tone: "red" } },
        focus: ["rubric", "judge", "agree", "examples"],
        scene: (p) => { p.ents.rubric = rubric(3, "vague", "amber"); Object.assign(p.ents, scores([4, 2, 5, 3, 2])); p.ents.agree = agree(56, "red"); return p; },
      },
      {
        short: "Adaptive", chapter: "technique", title: "Adaptive rubrics: a fresh rubric for every question",
        body: ["One fixed rubric works when every question has the same shape. An open assistant gets refund requests and technical questions, and <b>good</b> means something different for each.", "An <b>adaptive rubric</b> is generated per question: what would a good answer to this one contain? That buys relevance, and opens a hole: <b>who checks the rubric?</b>"],
        changes: ["~ Back to the specific rubric: agreement 96%", "+ A rubric generated for each question"],
        metrics: { scores: { v: "3, 3, 3, 3, 3", tone: "green" }, agree: { v: "96%", tone: "green" } },
        focus: ["question", "gen"],
        scene: (p) => { p.ents.rubric = rubric(6, "specific", "green"); Object.assign(p.ents, scores([3, 3, 3, 3, 3], "green")); p.ents.agree = agree(96, "green");
          p.ents.question = question; p.ents.gen = gen; p.links.qg = L("question", "gen"); p.links.gj = L("gen", "judge");
          p.flows = [{ route: ["qg", "gj"], kind: "req", label: "refund?", rate: 0.35 }, { route: ["qg"], kind: "req", label: "error code?", rate: 0.3 }]; return p; },
      },
      {
        short: "Meta-rubric", chapter: "solution", title: "The meta-rubric: a fixed rubric that checks the others",
        body: ["A generated rubric can be lenient, drift off topic, or quietly ask for the wrong thing, and every score would still look reasonable.", "The <b>meta-rubric</b> is a rubric for grading rubrics. It is <b>fixed, never generated</b>, so it can be trusted to judge the part of the system that keeps changing."],
        callout: { kind: "idea", text: "Without it, a generated rubric can stop asking for the thing you care about, and every score stays green while quality falls." },
        changes: ["+ A fixed meta-rubric checks each generated rubric"],
        metrics: { scores: { v: "3, 3, 3, 3, 3", tone: "green" }, agree: { v: "96%", tone: "green" } },
        focus: ["question", "gen", "meta"],
        scene: (p) => { p.ents.meta = meta; p.links.mg = L("meta", "gen", { style: "dashed", label: "checks", labelAt: 0.6 });
          p.flows = [{ route: ["qg", "gj"], kind: "req", rate: 0.35 }, { route: ["mg"], kind: "ping", rate: 0.6 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Noisy or confusing scores? Suspect the <b>rubric</b> first, not the agent.", "A useful rubric makes every level an <b>observable fact</b>, and then raters land on the same number.", "A <b>judge model</b> applies the rubric at scale, checked against <b>answers people marked</b>.", "Examples cannot rescue a <b>vague</b> rubric: 200 of them stopped at 56%.", "<b>Adaptive rubrics</b> fit each question; a fixed <b>meta-rubric</b> checks them."],
        metrics: { scores: { v: "3, 3, 3, 3, 3", tone: "green" }, agree: { v: "96%", tone: "green" } },
        frame: "all",
      },
    ],
  };
})();
