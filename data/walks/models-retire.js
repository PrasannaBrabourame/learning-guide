/* Walkthrough on the Lifecycle tab: a help desk moves off GPT-4o before its shutdown.
   Dates and numbers are from data/models.json, as of 17 December 2026: GPT-4o (2024-05, 128K in,
   16,384 out) shuts down on 2027-01-14 and OpenAI names GPT-6 Luna (2026-09, 1,050,000 in, 128,000 out).
   The 28 days run along a timeline at the back; one setting of ten slots shows who answers the customers. */
(window.WALKS = window.WALKS || {})["models-retire"] = (function () {
  /* place things by where they sit on screen: a = across (left to right), d = down (back to front) */
  const at = (a, d, e) => Object.assign({ x: (a + d) / 2, y: (d - a) / 2 }, e);
  const cust = at(-22, -2, { type: "crowd", n: 4, label: "Customers" });
  const desk = at(-11, -2, { type: "block", glyph: "app", label: "The help desk", tint: "slate" });
  const old = at(11, -14, { type: "chip", glyph: "4o", label: "GPT-4o", tint: "orange", s: 1.2 });
  const neu = at(11, 10, { type: "chip", glyph: "Luna", label: "GPT-6 Luna", tint: "teal", s: 1.2 });
  /* one setting, ten slots: each slot is one customer in ten, coloured by the model that answers them */
  const setting = (onLuna) => at(0, -2, { type: "cells", n: 10, cols: 5, s: 0.8, label: "One setting", fill: Array.from({ length: 10 }, (_, i) => (i < onLuna ? "teal" : "orange")) });
  const tests = at(0, 18, { type: "doc", pile: 3, lines: 5, label: "Test set", tags: [{ text: "200 questions", tone: "violet" }] });
  const prompt = at(-11, 16, { type: "doc", lines: 6, label: "The prompt", tags: [{ text: "+2 lines", tone: "green" }] });
  /* 28 days from the notice to the shutdown, then the days after, when GPT-4o is off */
  const days = (left) => at(-11, -22, { type: "timeline", unit: 0.45, label: "17 Dec 2026 to 14 Jan 2027",
    segs: [left < 28 ? { w: 28 - left, tint: "slate", text: left === 0 ? "28 days used" : "" } : null, left > 0 ? { w: left, tint: "amber", text: left + " days left" } : null, { w: 2, tint: "red" }].filter(Boolean) });
  const bar = (a, d, v, text, tint) => at(a, d, { type: "bar", v, max: 1050, h: 40, ghost: true, w: 1.1, tint, tags: [{ text, tone: "blue" }] });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const tag = (e, text, tone) => Object.assign({}, e, { tags: [{ text, tone }] });
  const ask = L("cust", "desk"), ds = L("desk", "setting"), so = L("setting", "old"), sn = L("setting", "neu"), run = L("tests", "neu", { style: "dashed" });
  const toOld = { route: ["ask", "ds", "so"], kind: "req", rate: 0.5, speed: 60 };
  const toNew = { route: ["ask", "ds", "sn"], kind: "req", rate: 0.5, speed: 60 };
  const testRun = { route: ["run"], kind: "write", label: "test", rate: 0.7, speed: 60 };
  return {
    title: "A help desk lives through its model's retirement",
    summary: "Follow a shop's help desk from the shutdown notice for GPT-4o to a tested switch to GPT-6 Luna, with 28 days to spare as of 17 December 2026.",
    plain: "a shop's help desk has answered customers with GPT-4o since 2024. OpenAI has announced it will be switched off on 14 January 2027 and named GPT-6 Luna as the replacement. This walk follows the team through the 28 days from 17 December.",
    reallife: "A supplier writing to say an ingredient is discontinued next month, and suggesting another. You could swap it in blind. A good kitchen bakes a test batch first.",
    startby: "Press Next to follow the team from the notice to the switch, and watch the days run out along the strip at the back. Arrow keys work too.",
    terms: [
      ["deprecated", "a shutdown date has been announced"],
      ["retired", "switched off; requests no longer work"],
      ["replacement", "the model the provider suggests moving to"],
      ["test set", "a fixed list of real questions with known good answers, used to compare models"],
      ["prompt", "the instructions and question sent to the model"],
      ["context window", "the most text the model can read at once"],
      ["token", "a piece of text about three quarters of a word"],
      ["M, K", "million and thousand, as in 1.05M tokens or 128K tokens"],
      ["in", "on a tag, how much a model reads at once, such as 128K in"],
      ["setting", "one place that holds the model's name, so one change moves every use"],
      ["switch", "a setting that sends traffic to one model or the other without changing the code"],
      ["API", "the way a program sends requests to a model over the internet"],
    ],
    metrics: [{ k: "days", label: "Days to shutdown" }, { k: "model", label: "Serving customers" }, { k: "tests", label: "Test set" }, { k: "risk", label: "Risk" }],
    legend: [{ kind: "req", label: "a customer question answered" }, { kind: "write", label: "a test question run" }],
    goals: [
      { text: "What a deprecation notice tells you", step: 1 },
      { text: "Why the replacement is not a blind swap", step: 4 },
      { text: "How to switch with a way back", step: 7 },
      { text: "What happens to anyone who does nothing", step: 8 },
    ],
    steps: [
      {
        short: "Notice", chapter: "problem", title: "The notice: GPT-4o switches off on 14 January 2027",
        body: ["In October 2026 OpenAI announced that <b>GPT-4o</b> will stop working in its API on <b>14 January 2027</b>, and pointed users to GPT-6 Luna.", "The help desk calls GPT-4o for every customer question. On 17 December the team reads the notice properly: <b>28 days</b> are left."],
        table: { head: ["The notice", ""], rows: [["Model", "GPT-4o"], ["Status", "deprecated"], ["Shuts down", "14 January 2027"], ["Replacement", "GPT-6 Luna"]] },
        callout: { kind: "warn", text: "After the shutdown date, every request naming the old model fails. Nothing gets slower first; it simply stops." },
        metrics: { days: { v: "28", tone: "amber" }, model: "GPT-4o", tests: "not run", risk: { v: "deprecated", tone: "amber" } },
        focus: ["old", "neu", "days", "desk"],
        scene: (p) => { p.ents = { cust, desk, old: tag(old, "shuts down 14 Jan 2027", "red"), neu: tag(neu, "named replacement", "muted"), days: days(28) };
          p.links = { ask, toOld: L("desk", "old") }; p.flows = [{ route: ["ask", "toOld"], kind: "req", rate: 0.5, speed: 60 }]; return p; },
      },
      {
        short: "Find it", chapter: "technique", title: "Find every place the old name is used",
        body: ["The model's name sits in the help desk, in a nightly script that tags emails, and in two test files. <b>Anything missed will fail on the day.</b>", "The team moves the name into <b>one setting</b>, so the switch later is one change, not four."],
        table: { head: ["Where GPT-4o is named", "Places"], rows: [["The help desk", "1"], ["A nightly email tagger", "1"], ["Test files", "2"]] },
        callout: { kind: "tip", text: "Keep the model a setting, not something written through the code. The next retirement will be easier." },
        changes: ["+ Four places found", "+ One setting holds the model name"],
        metrics: { days: "27", model: "GPT-4o", tests: "not run", risk: { v: "found every use", tone: "green" } },
        focus: ["desk", "setting", "old"],
        scene: (p) => { p.ents.setting = setting(0); p.ents.old = old; p.ents.days = days(27); p.links = { ask, ds, so }; p.flows = [toOld]; return p; },
      },
      {
        short: "Read it", chapter: "technique", title: "Read the replacement's numbers",
        body: ["GPT-4o reads up to <b>128K tokens</b> at once and writes up to 16,384. GPT-6 Luna reads up to <b>1,050,000</b> and writes up to 128,000.", "Luna is sold as OpenAI's cheapest current model for simple, repetitive jobs. <b>Bigger numbers do not prove</b> it answers this shop's customers as well."],
        table: { head: ["", "GPT-4o", "GPT-6 Luna"], rows: [["Reads at once", "128K", "1.05M"], ["Writes up to", "16,384", "128,000"], ["Released", "May 2024", "September 2026"]] },
        metrics: { days: "26", model: "GPT-4o", tests: "not run", risk: "unknown quality" },
        focus: ["old", "neu", "bold", "bneu"],
        scene: (p) => { p.ents.neu = neu; p.ents.days = days(26); p.ents.bold = bar(17, -18, 128, "128K in", "orange"); p.ents.bneu = bar(17, 6, 1050, "1.05M in", "teal"); return p; },
      },
      {
        short: "Test", chapter: "technique", title: "Run the test set on the replacement",
        body: ["The team keeps a <b>test set</b>: 200 real customer questions with answers a person approved. They run all 200 through GPT-6 Luna.", "Most answers match. Some are <b>longer than before</b>, and a handful quote the returns policy in a different order."],
        table: { head: ["200 questions on Luna", ""], rows: [["Match the approved answer", "most"], ["Longer than before", "some"], ["Policy quoted out of order", "a handful"]] },
        callout: { kind: "idea", text: "A test set turns “is the new one as good?” from an opinion into a count. The AI evaluation lab shows how to build one." },
        changes: ["+ 200 questions run on GPT-6 Luna", "~ Some answers longer, a few reordered"],
        metrics: { days: "22", model: "GPT-4o", tests: { v: "run on Luna", tone: "blue" }, risk: "differences found" },
        focus: ["tests", "neu"],
        scene: (p) => { delete p.ents.bold; delete p.ents.bneu; p.ents.days = days(22); p.ents.tests = tests; p.ents.neu = tag(neu, "some answers differ", "amber");
          p.links = Object.assign({}, p.links, { run }); p.flows = [toOld, testRun]; return p; },
      },
      {
        short: "Fix", chapter: "technique", title: "Fix what differs, then test again",
        body: ["The team adds <b>two lines to the prompt</b>: keep replies under 120 words, and quote the returns policy in its own order.", "They run the 200 questions again. <b>The differences that mattered are gone.</b>"],
        table: { head: ["The fix", ""], rows: [["Prompt", "two new lines"], ["Replies", "under 120 words"], ["Returns policy", "quoted in its own order"], ["Second test run", "clean"]] },
        callout: { kind: "warn", text: "A replacement behaves a little differently even when it is better. The fixes are usually small, but only a test finds them." },
        changes: ["+ Two prompt lines", "+ Second test run clean"],
        metrics: { days: "18", model: "GPT-4o", tests: { v: "clean on Luna", tone: "green" }, risk: { v: "ready to switch", tone: "green" } },
        focus: ["prompt", "tests", "neu"],
        scene: (p) => { p.ents.days = days(18); p.ents.prompt = prompt; p.ents.neu = tag(neu, "passes the test set", "green"); return p; },
      },
      {
        short: "One in ten", chapter: "solution", title: "Switch a few customers first",
        body: ["The setting sends <b>one customer in ten</b> to GPT-6 Luna for two days, while the team reads the replies and the complaint count.", "The other nine in ten still get GPT-4o, so a problem would touch only a few people."],
        table: { head: ["Days 1 and 2", ""], rows: [["On GPT-6 Luna", "one customer in ten"], ["On GPT-4o", "the other nine"], ["The team reads", "the replies and the complaint count"]] },
        changes: ["+ One in ten on GPT-6 Luna"],
        metrics: { days: "16", model: { v: "1 in 10 on Luna", tone: "blue" }, tests: "clean", risk: "low, with a way back" },
        focus: ["setting", "old", "neu"],
        scene: (p) => { delete p.links.run; p.ents.days = days(16); p.ents.setting = setting(1); p.ents.neu = tag(neu, "one in ten", "blue");
          p.links = Object.assign({}, p.links, { sn }); p.flows = [toOld, Object.assign({}, toNew, { rate: 0.08 })]; return p; },
      },
      {
        short: "Everyone", chapter: "solution", title: "Move everyone, and keep a way back",
        body: ["Nothing goes wrong, so the setting moves <b>everyone</b> across.", "GPT-4o is still there if they need to <b>flip back</b> before the date."],
        table: { head: ["Day 3", ""], rows: [["On GPT-6 Luna", "everyone"], ["Complaints", "unchanged"], ["Way back", "flip the setting"]] },
        changes: ["+ Everyone on GPT-6 Luna", "~ GPT-4o standing by"],
        metrics: { days: "14", model: { v: "GPT-6 Luna", tone: "green" }, tests: "clean", risk: "low, with a way back" },
        focus: ["setting", "old", "neu"],
        scene: (p) => { p.ents.days = days(14); p.ents.setting = setting(10); p.ents.neu = tag(neu, "serving everyone", "green"); p.ents.old = tag(old, "standing by", "amber");
          p.links = Object.assign({}, p.links, { so: L("setting", "old", { style: "dashed" }) }); p.flows = [toNew]; return p; },
      },
      {
        short: "The day", chapter: "insight", title: "14 January 2027: the old name stops working",
        body: ["On the shutdown date, <b>requests naming GPT-4o fail</b>. The help desk does not notice: it moved two weeks earlier.", "A team that waited would spend that morning with customers getting errors and <b>no tested replacement</b>."],
        table: { head: ["14 January 2027", ""], rows: [["GPT-4o", "retired: requests fail"], ["This help desk", "unaffected"], ["A team that waited", "errors, and nothing tested"]] },
        callout: { kind: "warn", text: "The shutdown date is a deadline for testing, not for switching." },
        changes: ["- GPT-4o switched off", "+ Old name removed from the code"],
        metrics: { days: { v: "0", tone: "red" }, model: { v: "GPT-6 Luna", tone: "green" }, tests: "clean", risk: { v: "none left", tone: "green" } },
        focus: ["old", "neu", "days"],
        scene: (p) => { p.ents.days = days(0); p.ents.old = Object.assign(tag(old, "retired", "red"), { state: "dead" }); delete p.links.so; p.flows = [toNew]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A <b>deprecation notice</b> gives a date and usually a replacement.", "<b>Find every use</b>, and keep the model name in one setting.", "Read the replacement's numbers, then <b>run your test set</b>: numbers do not prove quality.", "Fix what differs, <b>switch a few first</b>, keep a way back, and finish before the date."],
        callout: { kind: "next", text: "The migration planner below does the same sums for every model with a shutdown date." },
        metrics: { days: "done early", model: "GPT-6 Luna", tests: "clean", risk: "none" },
        frame: "all",
      },
    ],
    page: "models", pane: "mlife",
  };
})();
