/* Walkthrough on the Metrics & methods tab: one support answer scored three ways (code, people, a judge
   model), word overlap with one reference ranking nonsense above a good paraphrase, two versions scored
   out of 5 and then side by side, and the behaviour numbers that catch an agent stuck in a loop. */
(window.WALKS = window.WALKS || {})["evals-methods"] = (function () {
  /* place things by where they sit on screen: a = across (left to right), d = down (back to front) */
  const at = (a, d, e) => Object.assign({ x: (a + d) / 2, y: (d - a) / 2 }, e);
  const ans = at(-8, 6, { type: "doc", s: 1.5, lines: 4, label: "The answer" });
  const ref = at(-22, 6, { type: "doc", s: 1.3, lines: 3, label: "Reference answer", tint: "amber" });
  const code = at(12, -14, { type: "block", glyph: "{ }", label: "Code", tint: "teal", s: 1.15 });
  const ppl = at(16, 2, { type: "crowd", n: 3, label: "People", s: 1.1 });
  const judge = at(12, 18, { type: "chip", glyph: "Judge", label: "Judge model", tint: "violet", s: 1.25 });
  const rubric = at(24, 10, { type: "doc", lines: 5, label: "Rubric" });
  const bar = (a, d, v, max, tint, label, tag, tone) => at(a, d, { type: "bar", v, max, h: 50, ghost: true, w: 1.6, tint, label, tags: [{ text: tag, tone }] });
  const sim = (v) => bar(-18, -8, v, 100, "rose", "String similarity", String(v), "red");
  const hum = (v) => bar(-4, -8, v, 100, "green", "A person's mark", String(v), "green");
  const verA = bar(-2, 2, 3.8, 5, "blue", "Version A", "3.8 out of 5", "blue");
  const verB = bar(6, 2, 3.6, 5, "rose", "Version B", "3.6 out of 5", "red");
  const pairs = at(0, 28, { type: "cells", n: 5, cols: 5, s: 1.3, fill: ["green", "green", "slate", "slate", "red"], glyphs: ["B", "B", "=", "=", "A"], label: "Five pairs, side by side" });
  const agent = at(-26, 14, { type: "model", glyph: "AI", label: "Agent", tint: "blue" });
  const tool = at(-12, 18, { type: "block", glyph: "find", label: "Search tool", tint: "slate", s: 0.9 });
  const loopSeg = () => ({ w: 1, tint: "amber", text: "find" });
  const calls = at(-20, 30, { type: "timeline", unit: 1.4, s: 1.2, segs: [{ w: 1, tint: "blue", text: "plan" }, loopSeg(), loopSeg(), loopSeg(), loopSeg(), loopSeg(), loopSeg()], label: "Tool calls on one request" });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const scorerLinks = () => ({ ac: L("ans", "code"), ap: L("ans", "ppl"), aj: L("ans", "judge") });
  const ask = (route, backLabel, extra) => Object.assign({ route: [route], kind: "req", back: "write", backLabel, bounce: true }, extra);
  const scoring = () => [ask("ac", "on time", { rate: 0.7, speed: 90 }), ask("ap", "95", { rate: 0.18, speed: 26 }), ask("aj", "score", { rate: 0.6, speed: 60 })];
  return {
    title: "One answer, three ways to score it",
    summary: "Score one support answer with code, with people and with a judge model. Watch word overlap rank nonsense above a good paraphrase, then compare two versions out of 5 and side by side, and catch an agent stuck in a loop.",
    plain: "there are three ways to put a number on an answer. Code measures things that have one right answer, for free. People are the real standard, but slow and costly. A judge model applies the people's standard at scale, once you have checked that it agrees with them. This walk scores one password answer all three ways, shows a word-counting score preferring nonsense, and compares two versions of an agent in two different ways.",
    reallife: "Judging a baking contest. A scale weighs every cake exactly and cannot taste any of them. A panel of tasters is the real verdict, but only gets through a few cakes. An assistant trained on the panel's taste can judge hundreds, as long as someone keeps checking that they still agree.",
    startby: "Press Next to send the answer to each scorer, then watch the two bars when the answer changes. Arrow keys work too.",
    terms: [
      ["test case", "one question with a known good answer, kept in a set that is run after every change"],
      ["time to first token", "how long before the first word of the answer appears"],
      ["deterministic metric", "a score computed by code, such as exact match or time taken; the same answer always gets the same number"],
      ["human rater", "a person who reads answers and scores them against a rubric"],
      ["autorater", "a model that does the scoring, also called LLM-as-a-judge; drawn here as the judge model"],
      ["LLM", "large language model: the kind of AI behind a chatbot"],
      ["rubric", "a written marking scheme that says what each score means"],
      ["JSON", "data written in a fixed structure that code can check"],
      ["reference answer", "the one answer written down in advance as correct"],
      ["string similarity", "how many words and phrases two answers share; BLEU and ROUGE are the standard ways to count it"],
      ["paraphrase", "the same meaning in different words"],
      ["absolute rating", "a score given to one answer on its own, such as 4 out of 5"],
      ["side-by-side", "two answers shown together, and the rater only says which is better"],
      ["win rate", "how often one version is preferred over the other"],
      ["regression", "a change that made something worse"],
      ["trajectory", "the steps one request took: every tool call and every result"],
      ["tool call", "the agent asking for an ordinary function, such as a search, to be run"],
      ["token", "roughly a word; the unit models read, write and bill in"],
    ],
    legend: [{ kind: "req", label: "an answer sent to be scored" }, { kind: "write", label: "a score coming back" }, { kind: "ping", label: "a check against people" }, { kind: "bad", label: "a repeated tool call" }],
    goals: [
      { text: "What code, people and a judge model are each good for", step: 2 },
      { text: "Why word overlap with one reference answer misleads", step: 4 },
      { text: "When to score out of 5, and when to compare side by side", step: 7 },
      { text: "The behaviour numbers that catch an agent stuck in a loop", step: 8 },
    ],
    steps: [
      {
        short: "Three ways", chapter: "concept", title: "One answer, three ways to put a number on it",
        body: ["A support agent answered: <i>Head into Settings, tap Security, then pick Reset password.</i> Is that good? Three different scorers can tell you.", "<b>Code</b> computes a number. <b>People</b> read it and judge. A <b>judge model</b> reads it and judges too, at a volume people cannot manage."],
        table: { head: ["Scorer", "Cost and speed", "Good at"], rows: [["Code", "free, instant", "anything with one right answer"], ["People", "expensive and slow", "judgement, tone, helpfulness"], ["Judge model", "cheap enough for thousands", "applying a standard people agreed"]] },
        focus: ["ans", "code", "ppl", "judge"],
        scene: { ents: { ans, code, ppl, judge }, links: scorerLinks(), flows: scoring() },
      },
      {
        short: "Code", chapter: "how", title: "Code: free, instant, and blind to meaning",
        body: ["Code answers questions with <b>one right answer</b>. Did the tool return valid JSON? Was the total correct? Did it finish in time? The same answer gets the same number every time.", "That makes it right for <b>guardrails and regressions</b>, the things that must never break. It cannot tell a good paraphrase from a bad one."],
        pair: [{ title: "Good at", text: "valid JSON, exact match, time taken, cost, a text pattern", tone: "green" }, { title: "Fails at", text: "open-ended text: it cannot judge what a sentence means", tone: "red" }],
        focus: ["ans", "code"],
        scene: (p) => { p.ents.code.tags = [{ text: "free, instant", tone: "green" }]; p.flows = [ask("ac", "yes", { label: "on time?", rate: 0.9, speed: 90 })]; return p; },
      },
      {
        short: "One reference", chapter: "problem", title: "Count shared words, and a good answer scores 22",
        body: ["Someone wrote one <b>reference answer</b>: <i>To reset your password, open Settings, choose Security, and select Reset password.</i> String similarity, such as BLEU or ROUGE, counts the words an answer shares with it.", "The agent's paraphrase is correct and clear, and shares few words with the reference. String similarity gives it <b>22</b>. A person with a rubric gives it <b>95</b>."],
        changes: ["+ One reference answer", "+ String similarity: 22", "+ A person's mark: 95"],
        focus: ["ref", "ans", "sim", "hum"],
        scene: (p) => { delete p.ents.code.tags; p.links = { rw: L("ref", "ans", { style: "dashed", heads: "both", label: "words compared", labelAt: 0.5 }) };
          p.ents.ref = ref; p.ents.sim = sim(22); p.ents.hum = hum(95); p.flows = [{ route: ["rw"], kind: "msg", rate: 0.5 }]; return p; },
      },
      {
        short: "Wrong meaning", chapter: "problem", title: "Right words, wrong meaning, and nonsense scores 71",
        body: ["Now the answer jumbles the reference's own words: <i>Reset your Settings to open the password, and select Security to choose a reset.</i> It is nonsense, and string similarity gives it <b>71</b>, far above the good paraphrase.", "The person gives it 5. A system gets tuned towards whatever you measure, so a score that ranks gibberish first is <b>misleading</b>, not just weak."],
        table: { head: ["The answer", "Shared words", "Person"], rows: [["A good paraphrase", "22", "95"], ["The reference, word for word", "100", "80"], ["Right words, wrong meaning", "71", "5"], ["Fluent and wrong", "8", "0"]] },
        callout: { kind: "tip", text: "Keep word overlap for things with one right answer, such as an extracted value or a tool call's arguments. Stop asking it to judge prose." },
        changes: ["~ The answer: a good paraphrase → right words, wrong meaning", "~ String similarity: 22 → 71", "~ A person's mark: 95 → 5"],
        focus: ["ref", "ans", "sim", "hum"],
        scene: (p) => { p.ents.ans.tags = [{ text: "nonsense", tone: "red" }]; p.ents.sim = sim(71); p.ents.hum = hum(5); return p; },
      },
      {
        short: "The order", chapter: "how", title: "People set the standard, the judge applies it",
        body: ["People are the real standard. They write the <b>rubric</b> and score a sample with it. The judge model applies that rubric to thousands of answers, and is <b>checked against the people</b> before anyone trusts it.", "Code keeps catching what is objectively broken. Skip the people, and the judge gives a number that is steady, plausible, and not measuring what you think."],
        table: { head: ["Order", "Who", "Their job"], rows: [["1", "People", "define what good means"], ["2", "Judge model", "apply it at volume, checked against people"], ["3", "Code", "catch what is objectively broken"]] },
        changes: ["+ A written rubric", "+ The judge checked against people"],
        focus: ["ppl", "rubric", "judge", "code"],
        scene: (p) => { delete p.ents.ans.tags; for (const k of ["ref", "sim", "hum"]) delete p.ents[k];
          p.ents.rubric = rubric; p.links = Object.assign(scorerLinks(), { pr: L("ppl", "rubric", { label: "write", labelAt: 0.5 }), rj: L("rubric", "judge"), jp: L("judge", "ppl", { style: "dashed", heads: "both", label: "agree?", labelAt: 0.5 }) });
          p.flows = [{ route: ["pr", "rj"], kind: "write", rate: 0.4 }, { route: ["jp"], kind: "ping", bounce: true, rate: 0.45 }, ask("ac", "on time", { rate: 0.7, speed: 90 })]; return p; },
      },
      {
        short: "Out of 5", chapter: "technique", title: "Score two versions out of 5, and almost everything gets a 4",
        body: ["Version B is a small improvement on version A. Score five answers from each, out of 5, on their own. Four of the five pairs get <b>identical scores</b>, because a careful rater puts almost everything on 4.", "A averages <b>3.8</b> and B averages <b>3.6</b>. On this evidence B is worse, and you would not ship it."],
        table: { head: ["Question", "A", "B"], rows: [["Refund window", "4", "4"], ["Refund on a pre-order", "4", "4"], ["Angry, outside the window", "4", "4"], ["Ship to the Isle of Man?", "3", "3"], ["Cancel order and subscription", "4", "3"]] },
        callout: { kind: "warn", text: "Bunching on one score is called central tendency. It is what any honest scale does, not a fault in your rubric." },
        focus: ["verA", "verB", "judge"],
        scene: (p) => { delete p.links.pr; delete p.links.jp; delete p.ents.ans; for (const k of ["ac", "ap", "aj"]) delete p.links[k];
          p.ents.verA = verA; p.ents.verB = verB; p.links.ja = L("judge", "verA"); p.links.jb = L("judge", "verB");
          p.flows = [{ route: ["rj"], kind: "write", rate: 0.3 }, { route: ["ja"], kind: "write", label: "4", rate: 0.5 }, { route: ["jb"], kind: "write", label: "4", rate: 0.5 }]; return p; },
      },
      {
        short: "Side by side", chapter: "technique", title: "Put each pair side by side, and B wins",
        body: ["Show the same five pairs together and ask only <b>which is better?</b> B wins two, loses one and ties two: a <b>60% win rate</b>. Nobody has to agree what a 4 means.", "It also finds the one real <b>regression</b>: B forgot to cancel the order. But a win rate cannot say whether either version is any good. Two terrible answers still win half the time."],
        pair: [{ title: "Out of 5", text: "Is this good enough to ship? The scores stay usable next quarter." }, { title: "Side by side", text: "Did this change help? It spots small differences." }],
        callout: { kind: "warn", text: "Raters favour whichever answer they see first. Run every pair in both orders and average." },
        changes: ["+ Five pairs judged side by side", "~ The verdict: B is worse → B is better, with one regression to fix"],
        focus: ["pairs", "verA", "verB", "judge"],
        scene: (p) => { p.ents.pairs = Object.assign({}, pairs, { tags: [{ text: "B wins: 60%", tone: "green", dy: -14 }] }); p.links.jc = L("judge", "pairs");
          p.flows = [{ route: ["jc"], kind: "write", label: "B or A?", rate: 0.5 }]; return p; },
      },
      {
        short: "Behaviour", chapter: "insight", title: "Watch how it behaved, not only what it said",
        body: ["A second family of numbers comes straight from the agent's <b>trajectory</b>, the steps one request took. They are cheap, and they catch failures that quality scores miss.", "The <b>loop detector</b> is tool calls per trajectory. Here the agent calls the same search again and again. The final answer may even be fine, after forty calls and a large bill."],
        table: { head: ["Signal", "A spike means"], rows: [["Tool calls per trajectory", "stuck in a loop"], ["Time to first token", "it feels broken to the user"], ["Turns per session", "talking, not resolving"], ["Tokens per trajectory", "cost, and a prompt that keeps growing"], ["Modality mix", "real use drifting from your test cases"]] },
        focus: ["agent", "tool", "calls"],
        scene: (p) => { p.ents.agent = Object.assign({}, agent, { tags: [{ text: "stuck in a loop", tone: "red" }] }); p.ents.tool = tool; p.ents.calls = calls; p.links.at = L("agent", "tool", { heads: "both" });
          p.flows = [{ route: ["at"], kind: "bad", label: "search", bounce: true, back: "res", rate: 1.2, speed: 70 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["<b>Code</b> scores anything with one right answer, free and instantly: keep it for guardrails and regressions.", "<b>People</b> define good; a <b>judge model</b> applies their rubric at volume, once it is checked against them.", "<b>Word overlap</b> with one reference answer punishes a good paraphrase and rewards nonsense.", "<b>Out of 5</b> asks whether it is good enough to ship; <b>side by side</b> asks whether the change helped.", "<b>Behaviour numbers</b>, such as tool calls per request, catch the loops that quality scores miss."],
        frame: "all",
        scene: (p) => { p.flows = [{ route: ["rj"], kind: "write", rate: 0.3 }, { route: ["jc"], kind: "write", rate: 0.4 }, { route: ["at"], kind: "bad", bounce: true, back: "res", rate: 0.8, speed: 70 }]; return p; },
      },
    ],
  };
})();
