/* Walkthrough on the Lifecycle tab: a help desk moves off GPT-4o before its shutdown.
   Dates and numbers are from data/models.json, as of 17 December 2026: GPT-4o (2024-05, 128K in,
   16,384 out) shuts down on 2027-01-14 and OpenAI names GPT-6 Luna (2026-09, 1,050,000 in, 128,000 out). */
(window.WALKS = window.WALKS || {})["models-retire"] = (function () {
  const team = { type: "person", x: -24, y: -6, label: "The team", tint: "sand" };
  const desk = { type: "block", x: -10, y: 0, label: "The help desk", glyph: "app", tint: "slate", s: 0.9 };
  const old = { type: "model", x: 8, y: -9, label: "GPT-4o", glyph: "old", tint: "orange", s: 0.9 };
  const neu = { type: "model", x: 8, y: 9, label: "GPT-6 Luna", glyph: "new", tint: "teal", s: 0.9 };
  const tests = { type: "db", x: -10, y: 14, label: "Test set", glyph: "test", tint: "violet", s: 0.8 };
  const cust = { type: "crowd", x: -24, y: 10, label: "Customers", tint: "sand", n: 4 };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const tag = (e, text, tone) => Object.assign({}, e, { tags: [{ text, tone }] });
  const board = (lines, title) => ({ type: "panel", x: 8, y: 0, dx: 60, dy: -150, title: title || "the notice", lines });
  const ask = L("cust", "desk"), toOld = L("desk", "old"), toNew = L("desk", "neu"), run = L("tests", "neu", { style: "dashed" });
  const base = (o, n, lines, title, links, flows, extra) => Object.assign({
    ents: Object.assign({ team, desk, cust, old: o || old, neu: n || neu, tests, sum: board(lines, title) }, extra || {}),
    links: Object.assign({ ask }, links), flows: flows || [],
  });
  return {
    title: "A help desk lives through its model's retirement",
    summary: "Follow a shop's help desk from the shutdown notice for GPT-4o to a tested switch to GPT-6 Luna, with 28 days to spare as of 17 December 2026.",
    plain: "a shop's help desk has answered customers with GPT-4o since 2024. OpenAI has announced it will be switched off on 14 January 2027 and named GPT-6 Luna as the replacement. This walk follows the team through the 28 days from 17 December.",
    reallife: "A supplier writing to say an ingredient is discontinued next month, and suggesting another. You could swap it in blind. A good kitchen bakes a test batch first.",
    startby: "Press Next to follow the team from the notice to the switch. Arrow keys work too.",
    terms: [
      ["deprecated", "a shutdown date has been announced"],
      ["retired", "switched off; requests no longer work"],
      ["replacement", "the model the provider suggests moving to"],
      ["test set", "a fixed list of real questions with known good answers, used to compare models"],
      ["prompt", "the instructions and question sent to the model"],
      ["context window", "the most text the model can read at once"],
      ["token", "a piece of text about three quarters of a word"],
      ["switch", "a setting that sends traffic to one model or the other without changing the code"],
      ["API", "the way a program sends requests to a model over the internet"],
    ],
    metrics: [{ k: "days", label: "Days to shutdown" }, { k: "model", label: "Serving customers" }, { k: "tests", label: "Test set" }, { k: "risk", label: "Risk" }],
    legend: [{ kind: "req", label: "a customer question answered" }, { kind: "write", label: "a test question run" }, { kind: "bad", label: "a request that would fail" }],
    goals: [
      { text: "What a deprecation notice tells you", step: 1 },
      { text: "Why the replacement is not a blind swap", step: 4 },
      { text: "How to switch with a way back", step: 6 },
      { text: "What happens to anyone who does nothing", step: 7 },
    ],
    steps: [
      {
        short: "Notice", chapter: "problem", title: "The notice: GPT-4o switches off on 14 January 2027",
        body: ["In October 2026 OpenAI announced that GPT-4o will stop working in its API on 14 January 2027, and pointed users to GPT-6 Luna.", "The help desk calls GPT-4o for every customer question. On 17 December the team reads the notice properly: 28 days are left."],
        callout: { kind: "warn", text: "After the shutdown date, every request naming the old model fails. Nothing gets slower first; it simply stops." },
        metrics: { days: { v: "28", tone: "amber" }, model: "GPT-4o", tests: "not run", risk: { v: "deprecated", tone: "amber" } },
        scene: base(tag(old, "shuts down 14 Jan 2027", "red"), null, ["GPT-4o", "status     deprecated", "shuts down 14 Jan 2027", "replacement GPT-6 Luna"], "the notice", { toOld }, [{ route: ["ask", "toOld"], kind: "req", rate: 0.5, speed: 70 }]),
      },
      {
        short: "Find it", chapter: "technique", title: "Find every place the old name is used",
        body: ["The model's name sits in the help desk, in a nightly script that tags emails, and in two test files. Anything missed will fail on the day.", "The team moves the name into one setting, so the switch later is one change, not four."],
        callout: { kind: "tip", text: "Keep the model a setting, not something written through the code. The next retirement will be easier." },
        changes: ["+ Four places found", "+ One setting holds the model name"],
        metrics: { days: "27", model: "GPT-4o", tests: "not run", risk: { v: "found every use", tone: "green" } },
        scene: base(old, null, ["places using GPT-4o", "help desk", "nightly email tagger", "two test files"], "where it is used", { toOld }, [{ route: ["ask", "toOld"], kind: "req", rate: 0.5, speed: 70 }]),
      },
      {
        short: "Read it", chapter: "technique", title: "Read the replacement's numbers",
        body: ["GPT-4o reads up to 128K tokens at once and writes up to 16,384. GPT-6 Luna reads up to 1,050,000 and writes up to 128,000.", "Luna is sold as OpenAI's cheapest current model for simple, repetitive jobs. Bigger numbers do not prove it answers this shop's customers as well."],
        metrics: { days: "26", model: "GPT-4o", tests: "not run", risk: "unknown quality" },
        scene: base(old, tag(neu, "1,050,000 in · 128,000 out", "blue"), ["            GPT-4o   GPT-6 Luna", "reads at once 128K    1.05M", "writes up to 16,384  128,000", "released     2024-05  2026-09"], "side by side", { toOld }, [{ route: ["ask", "toOld"], kind: "req", rate: 0.5, speed: 70 }]),
      },
      {
        short: "Test", chapter: "technique", title: "Run the test set on the replacement",
        body: ["The team keeps a test set: 200 real customer questions with answers a person approved. They run all 200 through GPT-6 Luna.", "Most answers match. Some are longer than before, and a handful quote the returns policy in a different order."],
        callout: { kind: "idea", text: "A test set turns “is the new one as good?” from an opinion into a count. The AI evaluation lab shows how to build one." },
        changes: ["+ 200 questions run on GPT-6 Luna", "~ Some answers longer, a few reordered"],
        metrics: { days: "22", model: "GPT-4o", tests: { v: "run on Luna", tone: "blue" }, risk: "differences found" },
        scene: base(old, tag(neu, "200 test questions", "blue"), ["200 questions on Luna", "match the approved answer", "longer than before", "policy quoted out of order"], "the test run", { toOld, run }, [{ route: ["ask", "toOld"], kind: "req", rate: 0.5, speed: 70 }, { route: ["run"], kind: "write", rate: 0.8, speed: 70 }]),
      },
      {
        short: "Fix", chapter: "technique", title: "Fix what differs, then test again",
        body: ["The team adds two lines to the prompt: keep replies under 120 words, and quote the returns policy in its own order.", "They run the 200 questions again. The differences that mattered are gone."],
        callout: { kind: "warn", text: "A replacement behaves a little differently even when it is better. The fixes are usually small, but only a test finds them." },
        changes: ["+ Two prompt lines", "+ Second test run clean"],
        metrics: { days: "18", model: "GPT-4o", tests: { v: "clean on Luna", tone: "green" }, risk: { v: "ready to switch", tone: "green" } },
        scene: base(old, tag(neu, "passes the test set", "green"), ["prompt + 2 lines", "replies under 120 words", "policy in its own order", "second run: clean"], "after the fix", { toOld, run }, [{ route: ["ask", "toOld"], kind: "req", rate: 0.5, speed: 70 }, { route: ["run"], kind: "write", rate: 0.8, speed: 70 }]),
      },
      {
        short: "Switch", chapter: "solution", title: "Switch a few customers first, with a way back",
        body: ["The setting sends one customer in ten to GPT-6 Luna for two days, while the team reads the replies and the complaint count.", "Nothing goes wrong, so the setting moves everyone across. GPT-4o is still there if they need to flip back before the date."],
        changes: ["+ One in ten, then everyone, on GPT-6 Luna"],
        metrics: { days: "14", model: { v: "GPT-6 Luna", tone: "green" }, tests: "clean", risk: "low, with a way back" },
        scene: base(tag(old, "standing by", "amber"), tag(neu, "serving everyone", "green"), ["day 1-2   one in ten", "day 3     everyone", "way back   flip the setting", "complaints unchanged"], "the switch", { toOld: L("desk", "old", { style: "dashed" }), toNew }, [{ route: ["ask", "toNew"], kind: "req", rate: 0.6, speed: 70 }]),
      },
      {
        short: "The day", chapter: "insight", title: "14 January 2027: the old name stops working",
        body: ["On the shutdown date, requests naming GPT-4o fail. The help desk does not notice: it moved two weeks earlier.", "A team that waited would spend that morning with customers getting errors and no tested replacement."],
        callout: { kind: "warn", text: "The shutdown date is a deadline for testing, not for switching." },
        changes: ["- GPT-4o switched off", "+ Old name removed from the code"],
        metrics: { days: { v: "0", tone: "red" }, model: { v: "GPT-6 Luna", tone: "green" }, tests: "clean", risk: { v: "none left", tone: "green" } },
        scene: base(tag(old, "retired", "red"), tag(neu, "serving everyone", "green"), ["GPT-4o", "status   retired", "requests fail", "help desk unaffected"], "the day", { toNew }, [{ route: ["ask", "toNew"], kind: "req", rate: 0.6, speed: 70 }]),
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A <b>deprecation notice</b> gives a date and usually a replacement.", "<b>Find every use</b>, and keep the model name in one setting.", "Read the replacement's numbers, then <b>run your test set</b>: numbers do not prove quality.", "Fix what differs, <b>switch a few first</b>, keep a way back, and finish before the date."],
        callout: { kind: "next", text: "The migration planner below does the same sums for every model with a shutdown date." },
        metrics: { days: "done early", model: "GPT-6 Luna", tests: "clean", risk: "none" },
      },
    ],
    page: "models", pane: "mlife",
  };
})();
