/* Walkthrough on the Model migration tab: the provider is switching the model off. The quiet Sunday-night swap
   breaks on Monday (one order in eight with the wrong date, refunds refused). Then the path with an eval set, as
   the tab's stepper runs it: 120 questions, old model 0.82; pin both versions; shadow run, new model 0.79 with
   two regressions; fix the prompts, 0.85; canary ten percent for a week, twenty percent cheaper; cut over with
   the old model one config change away; retire it after two quiet weeks, 0.85 the new baseline. */
(window.WALKS = window.WALKS || {})["hotseat-imigrate"] = (function () {
  /* place things by where they sit on screen: sx across, sy down */
  const at = (sx, sy) => ({ x: (sx / 0.7071 + sy / 0.3536) / 2, y: (sy / 0.3536 - sx / 0.7071) / 2 });
  const users = Object.assign({ type: "crowd", n: 3, s: 1.2, label: "Customers" }, at(-14, 1));
  const old = Object.assign({ type: "model", s: 1.25, glyph: "old", tint: "slate", label: "Old model" }, at(-4, -4));
  const neo = Object.assign({ type: "model", s: 1.25, glyph: "new", tint: "violet", label: "New model" }, at(-4, 7));
  const evalset = Object.assign({ type: "doc", pile: 4, lines: 6, s: 1.3, tint: "blue", label: "Eval set", tags: [{ text: "120 questions", tone: "blue" }] }, at(5, 1.5));
  const score = (who, v, tone) => Object.assign({ type: "bar", v, max: 1, w: 1.5, s: 1.25, ghost: true, tint: tone === "red" ? "rose" : tone === "green" ? "green" : "slate",
    label: who === "old" ? "Score: old" : "Score: new", tags: [{ text: v.toFixed(2), tone: tone || "muted" }] }, at(who === "old" ? 11.5 : 17.5, -1.5));
  const ten = (k) => Object.assign({ type: "cells", n: 10, cols: 5, s: 1.2, label: "Ten customers", fill: Array.from({ length: 10 }, (_, i) => (i < k ? "violet" : "slate")),
    tags: [{ text: k === 10 ? "all on the new model" : "1 in 10 on the new model", tone: "violet" }] }, at(-14, 9.5));
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const ask = (link, extra) => Object.assign({ route: [link], kind: "req", label: "question", back: "res", backLabel: "answer", bounce: true, rate: 0.3, speed: 45 }, extra);
  return {
    title: "Swap the model with an eval set, not a quiet Sunday",
    summary: "The provider is switching your model off. Watch the quiet Sunday-night swap break on Monday. Then do it with an eval set: score the old model, pin both versions and shadow-run the new one. Fix its two regressions in the prompt, move one customer in ten, then everyone, with the way back kept open.",
    plain: "the provider has set a date to switch your model off, and you must move to its replacement. A new model is a different writer: same instructions, different habits. This walk tries the quiet Sunday-night swap first and watches it break on Monday. Then it does it properly. A fixed set of test questions comes before anything is touched, and both models are scored on it. The differences are fixed in the prompts, a small slice of customers moves first, and the old model stays within reach until the new one has earned it.",
    reallife: "A theatre replacing its lead actor mid-run. The new actor rehearses every scene while the old one still performs, and the director notes each line that lands differently. A quiet matinee comes before a Saturday night, and the old lead stays on call for the first fortnight.",
    startby: "Press Next to try the quiet Sunday swap first. Then watch the two score bars and the tray of ten customers. Arrow keys work too.",
    terms: [
      ["chatbot", "a program that answers typed questions, here by calling a model"],
      ["model", "the AI that writes the answers, rented from a provider"],
      ["provider", "the company that runs the model and sells access to it"],
      ["deprecated", "the provider has announced the model will be switched off on a date"],
      ["maintenance window", "a quiet slot, such as late on a Sunday, set aside for risky changes"],
      ["eval set", "a fixed set of test questions with known good answers, scored the same way every time"],
      ["approved answer", "a right answer agreed by a person, which a model's answer is scored against"],
      ["score", "the share of eval questions a model answers well, from 0 to 1"],
      ["pin", "name the exact model version in the settings, so an upgrade never happens by surprise"],
      ["config", "the settings file that says which model version the app uses"],
      ["shadow run", "real questions go to the new model as well, but customers see only the old model's answers"],
      ["regression", "a case that used to pass and now fails"],
      ["parser", "code that reads the model's answer, such as a date, and breaks when the format changes"],
      ["prompt", "the instructions and examples sent to the model with each question"],
      ["canary", "moving a small slice of customers to the new model first, and watching"],
      ["error rate", "the share of requests that fail"],
      ["cutover", "the moment all traffic moves to the new model"],
      ["rollback", "switching back to the old model in one change"],
      ["baseline", "the score the next change has to match or beat"],
      ["fine-tune", "train a model further on your own examples"],
      ["diff", "the lines that changed between two versions, shown side by side"],
    ],
    metrics: [{ k: "o", label: "Old model's score" }, { k: "n", label: "New model's score" }, { k: "who", label: "Customers on the new model" }],
    legend: [{ kind: "req", label: "a question" }, { kind: "res", label: "an answer" }, { kind: "bad", label: "a broken answer" }, { kind: "msg", label: "a shadow copy" }, { kind: "write", label: "an answer being scored" }],
    goals: [
      { text: "Why the quiet Sunday swap is backwards", step: 2 },
      { text: "Why the eval set comes before anything else", step: 3 },
      { text: "How a shadow run finds regressions with no customer harmed", step: 5 },
      { text: "Fix the prompts, not the model", step: 6 },
      { text: "Canary, cut over, and keep the way back", step: 8 },
    ],
    steps: [
      {
        short: "The notice", chapter: "problem", title: "The provider is switching your model off",
        body: ["Your chatbot runs on a model the provider has <b>deprecated</b>: it will be switched off on a set date. You must move to its replacement <b>without breaking anything</b>.", "A new model is a different writer: <b>same instructions, different habits</b>. Nobody knows yet which habits changed."],
        callout: { kind: "warn", text: "The answer that sounds careful: a quiet Sunday-night swap, then fine-tune the new model to behave like the old one. It is backwards." },
        metrics: { o: "never measured", n: "never measured", who: "none" },
        focus: ["users", "old"],
        scene: { ents: { users, old: Object.assign({}, old, { tags: [{ text: "switched off on a set date", tone: "red" }] }) }, links: { o: L("users", "old") }, flows: [ask("o")] },
      },
      {
        short: "Sunday swap", chapter: "problem", title: "Sunday, eleven at night: swap the name and hope",
        body: ["The quiet window: swap the model name, run <b>three prompts by eye</b>, rotate the keys for good measure, which changes nothing about the model. It looks fine.", "Monday: <b>one order in eight</b> shows the wrong date, and customers asking about <b>refunds are refused</b>. Nobody can say what else changed, because nothing was measured."],
        callout: { kind: "warn", text: "\"Fine-tune it to match the old outputs\" needs examples of the old model's good answers. Those are the eval set nobody built." },
        changes: ["~ Model name swapped on Sunday night", "- 1 order in 8: wrong date", "- Refund questions refused"],
        metrics: { o: "never measured", n: { v: "never measured", tone: "red" }, who: { v: "all, since Sunday", tone: "red" } },
        focus: ["users", "old", "neo"],
        scene: (p) => { delete p.ents.old.tags; p.ents.old.state = "dim"; p.ents.neo = Object.assign({}, neo, { tags: [{ text: "swapped in, checked by eye", tone: "amber" }] });
          p.links = { n: L("users", "neo") }; p.flows = [ask("n"), { route: ["n"], kind: "bad", label: "wrong date", reverse: true, rate: 0.25, speed: 40 }, { route: ["n"], kind: "bad", label: "refund refused", reverse: true, rate: 0.2, speed: 34 }]; return p; },
      },
      {
        short: "Eval set", chapter: "solution", title: "Start again: the eval set comes first",
        body: ["Roll back to the old model and start with the step the Sunday plan skipped. Build an <b>eval set</b>: 120 real questions with approved answers, including the ten that caused last quarter's complaints.", "Score the old model on it: <b>0.82</b>. Now every later step produces a number to compare against."],
        changes: ["~ Old model back in service", "+ Eval set: 120 questions", "+ Old model scored: 0.82"],
        metrics: { o: "0.82", n: "not yet", who: "none" },
        focus: ["old", "evalset", "oscore"],
        scene: (p) => { delete p.ents.old.state; p.ents.neo = Object.assign({}, neo, { state: "dim" }); p.ents.evalset = evalset; p.ents.oscore = score("old", 0.82);
          p.links = { o: L("users", "old"), eo: L("evalset", "old", { style: "dashed" }) }; p.flows = [ask("o"), { route: ["eo"], kind: "write", label: "score", rate: 0.35, speed: 40 }]; return p; },
      },
      {
        short: "Pin", chapter: "how", title: "Pin both versions",
        body: ["Name the <b>exact</b> old and new model versions in the config. From now on the app uses the version it names, and nothing else.", "No upgrade ever happens <b>by surprise</b> again, and either version can be switched on with one change."],
        changes: ["+ Old version pinned in the config", "+ New version pinned in the config"],
        metrics: { o: "0.82", n: "not yet", who: "none" },
        focus: ["old", "neo"],
        scene: (p) => { p.ents.old.tags = [{ text: "pinned: old version", tone: "muted" }]; p.ents.neo = Object.assign({}, neo, { tags: [{ text: "pinned: new version", tone: "violet" }] }); return p; },
      },
      {
        short: "Shadow", chapter: "how", title: "Shadow run: real questions, no customer at risk",
        body: ["Real questions now go to <b>both</b> models, but customers see only the old model's answers. The new model's answers are scored against the eval set: <b>0.79</b>, below the old 0.82.", "Reading the differences finds <b>two regressions</b>: it formats dates differently, which breaks a parser, and it refuses a legitimate refund-policy question."],
        table: { head: ["Regression found", "Effect"], rows: [["Dates in a different format", "the parser breaks"], ["Refund-policy question refused", "customers are turned away"]] },
        changes: ["+ Shadow copy of every question", "+ New model scored: 0.79", "+ 2 regressions found, no customer harmed"],
        metrics: { o: "0.82", n: { v: "0.79", tone: "red" }, who: "none: shadow only" },
        focus: ["users", "old", "neo", "evalset", "oscore", "nscore"],
        scene: (p) => { p.ents.nscore = score("new", 0.79, "red"); p.ents.neo.tags = [{ text: "2 regressions", tone: "red" }];
          p.links = { o: L("users", "old"), s: L("users", "neo", { style: "dashed" }), en: L("neo", "evalset", { style: "dashed" }) };
          p.flows = [ask("o"), { route: ["s"], kind: "msg", label: "copy", rate: 0.3, speed: 45 }, { route: ["en"], kind: "write", label: "score", rate: 0.3, speed: 40 }]; return p; },
      },
      {
        short: "Fix prompts", chapter: "technique", title: "Fix the prompts, not the model",
        body: ["Add a <b>date-format instruction</b> and <b>one example</b> for the refund policy to the prompt. No retraining, no fine-tuning.", "Score again: <b>0.85</b>. The new model is now better than the old one, and you can prove it."],
        changes: ["+ Date-format instruction", "+ One refund-policy example", "~ New model's score: 0.79 → 0.85"],
        callout: { kind: "idea", text: "The new model misread two instructions. Fix the instructions, then measure again." },
        metrics: { o: "0.82", n: { v: "0.85", tone: "green" }, who: "none: shadow only" },
        focus: ["neo", "evalset", "oscore", "nscore"],
        scene: (p) => { p.ents.nscore = score("new", 0.85, "green"); p.ents.neo.tags = [{ text: "prompt fixed: dates, refunds", tone: "green" }]; return p; },
      },
      {
        short: "Canary", chapter: "technique", title: "Canary: one customer in ten, for a week",
        body: ["Move <b>one customer in ten</b> to the new model for a week, and watch <b>error rate, latency and cost</b>.", "No new complaints, and it is <b>twenty percent cheaper</b>. The other nine still get the old model, so a surprise would reach only a tenth."],
        table: { head: ["Watched for a week", "Result"], rows: [["Customers on the new model", "1 in 10"], ["Complaints", "no new ones"], ["Cost", "20% cheaper"]] },
        changes: ["+ 1 in 10 customers on the new model", "- Shadow copy stopped"],
        metrics: { o: "0.82", n: { v: "0.85", tone: "green" }, who: { v: "1 in 10", tone: "violet" } },
        focus: ["users", "ten", "old", "neo"],
        scene: (p) => { p.ents.ten = ten(1); p.ents.neo.tags = [{ text: "20% cheaper", tone: "green" }];
          p.links = { o: L("users", "old"), n: L("users", "neo") }; p.flows = [ask("o", { rate: 0.5 }), ask("n", { rate: 0.12 })]; return p; },
      },
      {
        short: "Cut over", chapter: "solution", title: "Cut over, and keep the way back",
        body: ["<b>Cut over</b>: all customers move to the new model. The old one stays wired behind a config flag, so <b>rollback is one change</b>, rehearsed once.", "After two quiet weeks, retire the old model and make <b>0.85 the new baseline</b> for the next migration."],
        changes: ["~ All customers on the new model", "~ Old model kept one change away", "+ Rollback rehearsed once"],
        metrics: { o: "0.82", n: { v: "0.85", tone: "green" }, who: { v: "all", tone: "green" } },
        focus: ["users", "ten", "old", "neo"],
        scene: (p) => { p.ents.ten = ten(10); p.ents.old.state = "dim"; p.ents.old.tags = [{ text: "kept two weeks, then retired", tone: "muted" }]; p.ents.neo.tags = [{ text: "baseline 0.85", tone: "green" }];
          p.links = { n: L("users", "neo"), back: L("neo", "old", { style: "dashed", label: "rollback: one change", labelTone: "muted" }) }; p.flows = [ask("n")]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["The <b>quiet Sunday swap</b> looks careful and measures nothing; Monday finds the regressions for you.", "<b>Eval set first</b>: 120 questions with approved answers; the old model scored 0.82.", "<b>Pin</b> both versions, then <b>shadow-run</b> the new one: 0.79 and two regressions, no customer harmed.", "<b>Fix the prompts</b>, not the model: 0.85. Then a <b>canary</b> of one in ten, and <b>cut over</b> with rollback one change away.", "The sentence to say: eval set first, pin, shadow, diff, fix, canary, cut over, keep rollback."],
        metrics: { o: "0.82", n: { v: "0.85", tone: "green" }, who: { v: "all", tone: "green" } },
        frame: "all",
      },
    ],
  };
})();
