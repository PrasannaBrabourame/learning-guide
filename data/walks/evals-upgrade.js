/* Walkthrough on the Model upgrades tab: swapping the model under an agent is replacing a colleague, not
   bumping a version. Take stock of the notes written for the old model, follow the seven moves in the
   order that keeps every comparison honest, and watch the places an agent bites harder than a prompt. */
(window.WALKS = window.WALKS || {})["evals-upgrade"] = (function () {
  /* place things by where they sit on screen: a = across (left to right), d = down (back to front) */
  const at = (a, d, e) => Object.assign({ x: (a + d) / 2, y: (d - a) / 2 }, e);
  const NOTES = ["stop-rambling phrasing", "examples for a weakness", "temperature found by trial"];
  const prompt = (tone) => at(-34, -12, { type: "doc", lines: 5, s: 1.2, label: "Prompt", tint: "paper", tags: tone ? NOTES.map((t) => ({ text: t, tone })) : [] });
  const agent = at(-20, -2, { type: "block", glyph: "agent", label: "Your agent", tint: "blue" });
  const old = (state) => at(-4, -16, { type: "chip", glyph: "old", label: "Old model", tint: "slate", s: 1.05, state });
  const neu = (tags) => at(-2, 8, { type: "chip", glyph: "new", label: "New model", tint: "violet", s: 1.15, tags });
  const risk = (v, tag, tone) => at(-38, 14, { type: "bar", v, max: 100, h: 50, ghost: true, w: 1.6, tint: tone === "red" ? "rose" : tone === "amber" ? "amber" : "green", label: "Upgrade risk", tags: [{ text: tag, tone }] });
  /* six lines of the inventory, in order: workaround, examples, temperature, parser, no suite, no held-out set */
  const debt = (fill) => at(-24, 22, { type: "cells", n: 6, cols: 3, cell: 8, fill, glyphs: ["W", "E", "T", "P", "S", "H"], label: "What you owe" });
  const MOVES = ["freeze", "baseline", "compare", "re-tune", "held-out", "gradual", "rollback"];
  const plan = (k) => at(14, 22, { type: "timeline", unit: 1, label: "The plan, seven moves", segs: MOVES.map((m, i) => ({ w: 2, tint: i < k ? "green" : "slate", text: m })) });
  const traffic = at(18, -6, { type: "cells", n: 10, cols: 5, fill: ["violet"].concat(Array(9).fill("slate")), label: "Live traffic", tags: [{ text: "a small share first", tone: "violet" }] });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const G = "green", R = "red", N = null;
  return {
    title: "Replacing the colleague under your agent",
    summary: "Swapping the model under an agent is closer to replacing a colleague than to bumping a version. Take stock of the notes written for the old model, follow seven moves in the order that keeps every comparison honest, and watch where agents bite harder than prompts.",
    plain: "everything in your prompt was tuned against how the old model behaved. The new model does not have its weaknesses, it has different ones, and your workarounds become noise. This walk takes stock of what you owe, then upgrades in the order that keeps each comparison honest.",
    reallife: "Moving house with a list of the old home’s quirks: jiggle the back door key, never run the dishwasher and the shower together. In the new house those habits do nothing, and the new house has quirks of its own that nobody has written down yet.",
    startby: "Press Next and watch the notes stuck to the prompt, the Upgrade risk bar, and the seven moves of the plan turning green. Arrow keys work too.",
    terms: [
      ["library", "a ready-made block of code you build on"],
      ["temperature", "the dial that sets how varied the output is"],
      ["sampling settings", "dials like temperature that change how varied the output is"],
      ["workaround", "something added to get around a fault the old model had"],
      ["accommodation", "anything in your system that exists only because of the old model's habits"],
      ["few-shot examples", "examples put in the prompt to show the model what you want"],
      ["technical debt", "shortcuts taken earlier that cost you later"],
      ["eval suite", "the fixed set of test cases and metrics you score every change on"],
      ["regex", "a pattern for matching text, used here to pull pieces out of the model's output"],
      ["parser", "the code that reads the model's output and pulls out the parts you need"],
      ["schema", "a declared layout the output must follow"],
      ["held-out set", "questions you never tune against, kept aside to stay honest"],
      ["instrument", "the rubric, eval set and metrics you measure with"],
      ["baseline", "the scores before you change anything"],
      ["p99", "the wait of the slowest request in a hundred"],
      ["re-tune", "find the settings again from the defaults, on the new model"],
      ["routable", "still reachable, so traffic can be sent back to it"],
      ["rollback", "going back to the old version"],
      ["offline evaluation", "scoring the agent on a fixed set of cases you chose"],
      ["configuration change", "flipping a setting, rather than shipping new code"],
      ["deployment", "shipping a new version of the code"],
      ["traffic cycle", "a weekday peak, a weekend and a month end"],
      ["tool description", "the text the model reads to decide which tool to use"],
      ["trajectory", "the steps an agent takes on one request"],
      ["step cap", "a hard limit on how many steps one request may take"],
      ["time to first token", "how long before the first word of the answer appears"],
      ["chatbot", "a program that answers in a single exchange"],
      ["hill climbing", "improving step by step: one change, measured, kept only if it helped"],
    ],
    metrics: [{ k: "risk", label: "Upgrade risk" }],
    legend: [{ kind: "req", label: "a request" }, { kind: "res", label: "the model's answer" }],
    goals: [
      { text: "Why a better model can score worse on your suite", step: 2 },
      { text: "Why a missing suite makes every other debt unfixable", step: 3 },
      { text: "The seven moves, in the order that keeps comparisons honest", step: 7 },
      { text: "Where agents bite harder than prompts", step: 8 },
    ],
    steps: [
      {
        short: "A colleague", chapter: "concept", title: "Not a version bump: a new colleague",
        body: ["Changing the model under an agent feels like upgrading a <b>library</b>. It is closer to <b>replacing a colleague</b>.", "Your prompt is covered in notes for the old one: phrasing that stopped it rambling, examples that fixed a weakness, a <b>temperature</b> found by trial and error."],
        focus: ["prompt", "agent", "old", "neu"],
        scene: {
          ents: { prompt: prompt("amber"), agent, old: old(), neu: neu() },
          links: { pa: L("prompt", "agent"), ao: L("agent", "old"), an: L("agent", "neu", { style: "dashed" }) },
          flows: [{ route: ["ao"], kind: "req", back: "res", bounce: true, rate: 0.5 }],
        },
      },
      {
        short: "Worse score", chapter: "problem", title: "A better model can score worse",
        body: ["The new model does not have the old one's weaknesses. It has <b>different ones</b>, and your workarounds are now just noise in the prompt.", "So a better model can <b>score worse on your suite</b>, because the suite measures a system shaped around the old one."],
        changes: ["~ Agent: now calling the new model", "~ The notes: written for a model that has gone"],
        focus: ["prompt", "agent", "neu"],
        scene: (p) => { p.ents.prompt = prompt("red"); p.ents.neu = neu([{ text: "better model, worse score", tone: "amber" }]); p.ents.old = old("dim");
          p.links.ao = L("agent", "old", { style: "dashed" }); p.links.an = L("agent", "neu");
          p.flows = [{ route: ["an"], kind: "req", back: "res", bounce: true, rate: 0.5 }]; return p; },
      },
      {
        short: "No suite", chapter: "problem", title: "Take stock: start with the missing suite",
        body: ["Take an inventory of what you owe the old model. Tick one line on its own: <b>there is no evaluation suite</b>. Risk: 32 out of 100.", "It is the one that makes the others <b>unfixable</b>: without a suite you cannot tell whether the upgrade helped. Start here, before anything else."],
        table: { head: ["Risk score", "What to expect"], rows: [["60 or more", "a bad week"], ["30 or more", "surprises"], ["above 0", "manageable"]] },
        callout: { kind: "tip", text: "The six tiles: W workaround phrasing, E few-shot examples, T tuned temperature, P regex parser, S no suite, H no held-out set." },
        metrics: { risk: { v: "32 / 100", tone: "amber" } },
        changes: ["+ The inventory, one tile per debt", "+ S: no evaluation suite"],
        focus: ["debt", "risk"],
        scene: (p) => { p.ents.debt = debt([N, N, N, N, R, N]); p.ents.risk = risk(32, "32: surprises", "amber"); return p; },
      },
      {
        short: "What you owe", chapter: "technique", title: "Four more debts, so clean up first",
        body: ["With a suite in place, tick the four accommodations: risk <b>84 out of 100</b>, a bad week. The parser is the most likely thing to <b>break on day one</b>.", "Do the cleanup as <b>its own change</b>, before the upgrade. Change both at once and you will not know which one moved the score."],
        table: { head: ["Debt", "Weight", "What it does to you"], rows: [["W: workaround phrasing", "22", "a model that follows literally follows it too"], ["E: few-shot examples", "18", "they constrain it, on every call"], ["T: tuned temperature", "20", "fitted to the old model; does not transfer"], ["P: regex parser", "24", "the new model formats correctly, and it throws"]] },
        metrics: { risk: { v: "84 / 100", tone: "red" } },
        changes: ["~ S: a suite now exists", "+ W, E, T, P: the four accommodations"],
        focus: ["debt", "risk", "prompt"],
        scene: (p) => { p.ents.debt = debt([R, R, R, R, G, N]); p.ents.risk = risk(84, "84: a bad week", "red"); return p; },
      },
      {
        short: "Moves 1 to 3", chapter: "solution", title: "Freeze the ruler, measure honestly, read everything",
        body: ["<b>Freeze the instrument</b>: rubric, eval set and metrics stay put. Then run the existing suite against the new model unchanged: the honest baseline, usually worse than you expect.", "Compare <b>every metric</b>, not the headline: a quality win that triples p99 is not a win."],
        table: { head: ["Move", "Why"], rows: [["1 freeze the instrument", "if both move, no comparison means anything"], ["2 run the suite unchanged", "measures how much was shaped around the old model"], ["3 compare every metric", "generations shift latency and cost as much as quality"]] },
        metrics: { risk: { v: "84 / 100", tone: "red" } },
        changes: ["+ The plan: moves 1 to 3 done"],
        focus: ["plan", "neu"],
        scene: (p) => { p.ents.plan = plan(3); p.ents.neu = neu(); return p; },
      },
      {
        short: "Moves 4, 5", chapter: "solution", title: "Strip the old notes, re-tune, check the held-out set",
        body: ["Strip the workarounds for problems the new model does not have, and <b>re-tune</b> the sampling settings from the defaults instead of copying them across.", "Then check the <b>held-out set</b>: you can tune the new model onto your eval set and gain nothing real."],
        metrics: { risk: { v: "24 / 100", tone: "green" } },
        changes: ["- The notes on the prompt", "~ W, E, T: cleared; P still owed", "+ The plan: moves 4 and 5 done"],
        focus: ["prompt", "debt", "risk", "plan"],
        scene: (p) => { p.ents.prompt = prompt(); p.ents.debt = debt([G, G, G, R, G, N]); p.ents.risk = risk(24, "24: manageable", "green"); p.ents.plan = plan(5); return p; },
      },
      {
        short: "Moves 6, 7", chapter: "solution", title: "Go live slowly, and keep the way back open",
        body: ["Offline evaluation covers the cases you thought of. Route a <b>small share</b> of live traffic to the new model, watch the monitors, widen slowly.", "Keep the old model <b>routable</b> through a full traffic cycle, a weekday peak, a weekend, a month end, so rollback is a configuration change, not a deployment."],
        metrics: { risk: "24 / 100" },
        changes: ["+ Live traffic: a small share to the new model", "~ Old model: still routable", "+ The plan: all seven moves done"],
        focus: ["agent", "old", "neu", "traffic", "plan"],
        scene: (p) => { p.ents.traffic = traffic; p.ents.plan = plan(7); p.ents.old = old(); p.links.ao = L("agent", "old", { style: "dashed", label: "rollback ready", labelAt: 0.75 });
          p.flows = [{ route: ["an"], kind: "req", back: "res", bounce: true, rate: 0.2 }, { route: ["ao"], kind: "req", back: "res", bounce: true, rate: 0.7 }]; return p; },
      },
      {
        short: "Agents bite", chapter: "insight", title: "Why agents are harder to upgrade than prompts",
        body: ["An agent calls tools, takes several steps and follows long instructions, so a new model changes <b>how it works</b>, not only what it says.", "None of this needs new machinery. An upgrade is a <b>hill-climbing lap with a large step</b>: change one thing, run the same suite, compare every metric, keep or revert."],
        table: { head: ["What changes", "Why it bites an agent"], rows: [["tool selection", "it reads your tool descriptions differently; failures look like worse answers"], ["trajectory shape", "more or fewer steps: caps, timeouts and forecasts were set on the old one"], ["instruction adherence", "years of capitals and repetition, now followed literally"], ["latency profile", "time to first token can worsen while total time improves"], ["cost per step", "multiplied by the steps: a one-call chatbot against a twelve-step agent"]] },
        metrics: { risk: "24 / 100" },
        changes: ["+ Three ways the new model changes the agent's working"],
        focus: ["neu", "agent"],
        scene: (p) => { p.ents.neu = neu([{ text: "reads tools differently", tone: "amber" }, { text: "more or fewer steps", tone: "amber" }, { text: "first token later", tone: "amber" }]); return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A model upgrade is <b>replacing a colleague</b>: your notes were written for the old one.", "A better model can <b>score worse</b> on a suite shaped around the old model.", "No suite makes every other debt unfixable; with one, <b>clean up as its own change</b>.", "Freeze the instrument, baseline unchanged, compare every metric, re-tune, check the held-out set, go live slowly, keep <b>rollback</b> a setting.", "An upgrade is a <b>hill-climbing lap</b> with a large step."],
        metrics: { risk: "24 / 100" },
        frame: "all",
        scene: (p) => p,
      },
    ],
  };
})();
