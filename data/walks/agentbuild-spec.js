/* Walkthrough on the Spec-driven tab: the same expense agent asked for three ways, the corrections pile
   shrinking as the description sharpens, then the spec file outliving the chat, catching a wrong
   threshold, letting the code be thrown away and rebuilt, and becoming the test set. */
(window.WALKS = window.WALKS || {})["agentbuild-spec"] = (function () {
  const you = { type: "person", x: -6.5, y: 9.5, label: "You", tint: "sand", s: 1.2 };
  const coder = { type: "block", x: -0.5, y: 2.5, label: "Coding agent", glyph: "code", tint: "orange", s: 1.35 };
  const code = { type: "db", x: 6, y: -4, label: "The code", tint: "slate", s: 1.15 };
  const fixes = { type: "stack", x: -15, y: 1, n: 9, max: 9, tint: "rose", s: 1.1, label: "Corrections" };
  const match = { type: "bar", x: -11, y: -4, v: 20, max: 100, ghost: true, w: 1.3, tint: "red", s: 1.1, label: "Matches what you meant" };
  const spec = { type: "doc", x: -5, y: -9, pile: 4, lines: 5, label: "The spec file", tint: "paper", s: 1.3 };
  const ctx = { type: "cells", x: 6.5, y: 10.5, n: 12, cols: 6, label: "Context window", tint: "violet", s: 1.1 };
  const evals = { type: "doc", x: 8, y: -14, pile: 2, lines: 4, label: "Evaluation dataset", tint: "amber", s: 1.1 };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const T = (text, tone) => ({ text, tone });
  const links = { ask: L("you", "coder"), w: L("coder", "code") };
  return {
    title: "Write the spec once, and the code becomes disposable",
    summary: "Ask a coding agent for the same expense agent three ways and watch the corrections fall from 9 to 1. Then see the spec file outlive a long chat, catch a wrong threshold, rebuild the code from scratch and become the test set.",
    plain: "when a coding agent writes the code, the valuable thing you write is the description. This walk asks for the same expense-approval agent three ways and counts the corrections each one costs. Then it shows why the description belongs in a file: the file outlives the conversation, it lets you throw the code away and rebuild it, and its examples become the tests that grade the running agent.",
    reallife: "A recipe card versus cooking from memory. Burn the dish and the card lets you cook it again, exactly. Cook from memory and every attempt drifts a little. And the card's \"serves four, ready in 40 minutes\" is also how you check the result.",
    startby: "Press Next to ask for the agent three ways and watch the pile of corrections shrink. Arrow keys work too.",
    terms: [
      ["spec", "short for specification: the written description of what to build, kept as a file the coding agent reads"],
      ["spec-driven development", "building from a written spec, so the code can be thrown away and rebuilt from it at any time"],
      ["coding agent", "an AI program that reads a description, writes the code and runs it, going round until it works"],
      ["prompt", "the message you type to the coding agent"],
      ["checked-in", "saved into the project's shared history next to the code, so everyone works from the same copy"],
      ["architect", "your role when an agent writes the code: you describe what to build, read what it built and direct the next step"],
      ["correction", "one trip back to fix what the coding agent produced because it was not what you meant"],
      ["model", "the AI that reads and writes text; in this agent it judges how risky a claim is"],
      ["routing", "deciding where each expense claim goes next: approved at once, or sent on for review"],
      ["threshold", "the dollar amount that decides the route: under $100 is approved in code, $100 or more goes to the model"],
      ["graph workflow", "the agent's steps drawn in advance as boxes and arrows, so the same input always takes the same path"],
      ["version pin", "writing down the exact version of each code library, so the agent does not fall back on an older one"],
      ["training cutoff", "the date the model's training data stops; it knows nothing newer unless you tell it"],
      ["Gherkin", "a way of writing one example as Given (the starting state), When (the trigger) and Then (the outcome)"],
      ["scenario", "one worked example of a behaviour, with the outcome that must follow"],
      ["PII", "personally identifiable information: personal details such as names, addresses and ID numbers"],
      ["SSN", "a US national ID number, a kind of PII"],
      ["redact", "blank out personal details before anyone, or any model, reads the text"],
      ["prompt injection", "text slipped into a claim that tries to give the agent orders, such as approve this without review"],
      ["context window", "the fixed amount of text the model can be handed at once; in a long chat the oldest part drops out"],
      ["context fragmentation", "the agent losing the plot because it works from stale snapshots of files and half-remembered chat"],
      ["branch", "a separate copy of the code where a change is tried out, kept or thrown away"],
      ["evaluation dataset", "the set of test cases used to grade the agent once it runs"],
    ],
    metrics: [{ k: "fix", label: "Corrections" }, { k: "match", label: "Matches what you meant" }, { k: "lives", label: "The design lives in" }],
    legend: [{ kind: "req", label: "what you ask" }, { kind: "msg", label: "the spec, read from the file" }, { kind: "write", label: "code written" }, { kind: "res", label: "a test passed" }, { kind: "bad", label: "a mistake" }],
    goals: [
      { text: "Why naming the threshold and every branch cuts corrections", step: 2 },
      { text: "The four things a spec file holds, and what each prevents", step: 3 },
      { text: "How Given, When, Then pins down what done means", step: 4 },
      { text: "Why the file beats the chat, and the code becomes disposable", step: 7 },
      { text: "How the same scenarios grade the running agent", step: 8 },
    ],
    steps: [
      {
        short: "Vague", chapter: "problem", title: "A vague prompt gets a generic agent",
        body: ["You type four words to the coding agent: <b>build an expense agent</b>. It builds something: a single chat agent where one model call decides everything.", "There are no routing rules, no security screen and no human approval step. Every real requirement now arrives as a <b>correction</b>, and each one risks undoing the last."],
        callout: { kind: "warn", text: "Nothing in four words says what the agent should do, so the coding agent fills every gap with a guess." },
        metrics: { fix: { v: "9", tone: "red" }, match: { v: "20%", tone: "red" }, lives: "the chat" },
        focus: ["you", "coder", "code", "fixes", "match"],
        scene: {
          ents: { you: Object.assign({}, you, { tags: [T("build an expense agent", "violet")] }), coder, code: Object.assign({}, code, { tags: [T("no human step", "red"), T("no routing rules", "red"), T("one model call decides", "red")] }), fixes, match: Object.assign({}, match, { tags: [T("20%", "red")] }) },
          links,
          flows: [{ route: ["ask"], kind: "req", label: "vague prompt", rate: 0.35 }, { route: ["w"], kind: "write", rate: 0.5 }],
        },
      },
      {
        short: "Specific", chapter: "technique", title: "Name the threshold, every branch, and what skips the model",
        body: ["Ask again, specifically: a <b>graph workflow</b>. Under $100, approve at once with no model call. At $100 or more, the model reviews the risk, then it pauses for a person. Keep the <b>threshold</b> and the routing in code.", "Back comes a graph: the $100 rule held in code, a model step for the risk judgement only, and a pause for a human. Corrections fall from 9 to 3."],
        callout: { kind: "tip", text: "The clause that says which parts must never touch the model is what keeps the fixed rules fixed." },
        changes: ["~ Corrections: 9 → 3", "~ Matches what you meant: 20% → 80%", "+ The $100 rule, in code"],
        metrics: { fix: { v: "3", tone: "amber" }, match: { v: "80%", tone: "amber" }, lives: "the chat" },
        focus: ["you", "coder", "code", "fixes", "match"],
        scene: (p) => {
          p.ents.you.tags = [T("under $100: no model", "violet")];
          p.ents.code.tags = [T("pause for a person", "green"), T("model for risk only", "green"), T("$100 rule in code", "green")];
          p.ents.fixes = Object.assign({}, fixes, { n: 3, tint: "amber" });
          p.ents.match = Object.assign({}, match, { v: 80, tint: "amber", tags: [T("80%", "amber")] });
          p.flows = [{ route: ["ask"], kind: "req", label: "specific prompt", rate: 0.35 }, { route: ["w"], kind: "write", rate: 0.5 }];
          return p;
        },
      },
      {
        short: "The file", chapter: "solution", title: "Write it down once, in a file the agent reads",
        body: ["Now the design goes in a <b>checked-in file</b>, <code>specs/expense-agent.md</code>, next to the code. The agent reads the file itself, so you never explain the design again in chat.", "The prompt shrinks to a pointer: <code>Review specs/expense-agent.md and implement Scenario 2.</code> One correction, and it added the redaction, injection routing and version pins the spec asked for."],
        table: { head: ["The file holds", "So the agent does not"], rows: [["Full technical design", "build something close to your intent, but not it"], ["Background: the why", "need a prompt for every next step"], ["Diagrams and version pins", "fall back on versions from its training cutoff"], ["Scenarios", "leave done open to argument"]] },
        metrics: { fix: { v: "1", tone: "green" }, match: { v: "97%", tone: "green" }, lives: { v: "a file", tone: "green" } },
        focus: ["spec", "you", "coder", "code", "fixes", "match"],
        scene: (p) => {
          p.ents.spec = spec;
          p.ents.you.tags = [T("implement Scenario 2", "violet")];
          p.ents.code.tags = [T("versions pinned", "green"), T("PII redacted first", "green"), T("$100 rule in code", "green")];
          p.ents.fixes = Object.assign({}, fixes, { n: 1, tint: "green" });
          p.ents.match = Object.assign({}, match, { v: 97, tint: "green", tags: [T("97%", "green")] });
          p.links.rd = L("spec", "coder", { style: "dashed" });
          p.flows = [{ route: ["rd"], kind: "msg", label: "the spec", rate: 0.3 }, { route: ["ask"], kind: "req", rate: 0.3 }, { route: ["w"], kind: "write", rate: 0.5 }];
          return p;
        },
      },
      {
        short: "Given When Then", chapter: "technique", title: "Every scenario says Given, When, Then",
        body: ["The scenarios in the file are written in <b>Gherkin</b>: a starting state, a trigger and the outcome that must follow. It reads like English, so anyone can check it.", "Scenario 2: <b>given</b> a $250 claim with an SSN in the description, <b>when</b> the agent processes it, <b>then</b> it redacts the SSN before the model sees it, and routes to a person after the review."],
        callout: { kind: "idea", text: "Prose lets you write “handled appropriately” and feel finished. Given, When, Then makes you commit to an outcome someone can check." },
        metrics: { fix: { v: "1", tone: "green" }, match: { v: "97%", tone: "green" }, lives: { v: "a file", tone: "green" } },
        focus: ["spec", "card", "coder"],
        scene: (p) => {
          delete p.ents.you.tags;
          p.ents.card = { type: "panel", x: -5, y: -9, dx: 40, dy: -95, title: "Scenario 2", lines: ["= Given a $250 claim, SSN in it", "When the agent processes it", "= Then redact the SSN first", "And then route it to a person"] };
          p.flows = [{ route: ["rd"], kind: "msg", label: "Scenario 2", rate: 0.3 }, { route: ["w"], kind: "write", rate: 0.4 }];
          return p;
        },
      },
      {
        short: "Explain it", chapter: "tradeoff", title: "Make it explain what it built, then read it closely",
        body: ["Your role is now the <b>architect</b>: you describe, read what comes back and direct the next step. So after each build, ask the agent to <b>explain what it built</b>. Here it says: claims of more than $100 go to the model.", "The spec said $100 or more, so a $100 claim would skip the review. A wrong routing edge is easy to miss in generated code. The job takes <b>sustained attention, not less expertise</b>."],
        pair: [{ title: "You wrote", text: "$100 or more goes to the model." }, { title: "It built", text: "more than $100 goes to the model.", tone: "red" }],
        metrics: { fix: { v: "1", tone: "green" }, match: { v: "97%", tone: "green" }, lives: { v: "a file", tone: "green" } },
        focus: ["you", "coder", "code"],
        scene: (p) => {
          delete p.ents.card;
          p.ents.code.state = "hot";
          p.ents.code.tags = [T("more than $100", "red")];
          p.ents.you.tags = [T("explain what you built", "violet")];
          p.flows = [{ route: ["ask"], kind: "req", label: "explain it", back: "bad", backLabel: "more than $100", bounce: true, rate: 0.3, speed: 45 }];
          return p;
        },
      },
      {
        short: "Long chat", chapter: "problem", title: "The chat fades; the file does not",
        body: ["A long session fills the <b>context window</b>. What you said in chat an hour ago drops out, and the agent works from stale snapshots and half-remembered talk. That is <b>context fragmentation</b>.", "The spec is a file on disk. The agent reads it fresh every time, so nothing in it is lost when the window fills."],
        pair: [{ title: "Said only in chat", text: "Drops out as the window fills. The design ends up living only in the code.", tone: "red" }, { title: "Written in the file", text: "Read fresh every time. Survives a full window.", tone: "green" }],
        changes: ["~ Threshold fixed: $100 or more", "+ A long chat fills the context window", "- The earliest instructions, dropped"],
        metrics: { fix: { v: "1", tone: "green" }, match: { v: "97%", tone: "green" }, lives: { v: "a file", tone: "green" } },
        focus: ["ctx", "coder", "spec"],
        scene: (p) => {
          delete p.ents.you.tags; delete p.ents.code.state;
          p.ents.code.tags = [T("$100 or more", "green")];
          const lost = { t: "rose", state: "bad" };
          p.ents.ctx = Object.assign({}, ctx, { fill: [lost, lost, lost, lost, "violet", "violet", "violet", "violet", "violet", "violet", "violet", "violet"], tags: [T("oldest chat: gone", "red")] });
          p.links.cx = L("ctx", "coder", { style: "dashed" });
          p.flows = [{ route: ["rd"], kind: "msg", label: "the spec", rate: 0.3 }, { route: ["cx"], kind: "msg", rate: 0.4 }];
          return p;
        },
      },
      {
        short: "Throw it away", chapter: "insight", title: "The code becomes disposable",
        body: ["This is <b>spec-driven development</b>. Because the design lives in the spec, the <b>code is disposable</b>. Throw away a broken branch, restructure the project, even change language, and rebuild it from the file.", "Nothing about the design is lost, because it was never only in the code. Nobody spends twelve hours debugging one function any more."],
        changes: ["- The old code, thrown away", "+ The same design, rebuilt from the spec"],
        metrics: { fix: { v: "1", tone: "green" }, match: { v: "97%", tone: "green" }, lives: { v: "a file", tone: "green" } },
        focus: ["spec", "coder", "code", "code2"],
        scene: (p) => {
          delete p.ents.ctx; delete p.links.cx;
          p.ents.code = Object.assign({}, code, { state: "dead", tags: [T("thrown away", "red")] });
          p.ents.code2 = Object.assign({}, code, { x: 16, y: 0, label: "The code, rebuilt", tint: "teal", tags: [T("same design", "green")] });
          p.links.w2 = L("coder", "code2");
          p.flows = [{ route: ["rd"], kind: "msg", label: "the spec", rate: 0.3 }, { route: ["w2"], kind: "write", label: "rebuild", rate: 0.4 }];
          return p;
        },
      },
      {
        short: "Use it twice", chapter: "insight", title: "Write the scenarios once, use them twice",
        body: ["The same scenarios become the <b>evaluation dataset</b> later. What told the coding agent what to build is what grades the agent once it is running.", "Write them once, and the definition of correct never drifts between the build and the test."],
        callout: { kind: "idea", text: "The spec and the test set are the same document. That is the actual trick." },
        changes: ["+ Evaluation dataset, made from the scenarios"],
        metrics: { fix: { v: "1", tone: "green" }, match: { v: "97%", tone: "green" }, lives: { v: "a file", tone: "green" } },
        focus: ["spec", "evals", "code2"],
        scene: (p) => {
          delete p.ents.code; delete p.links.w;
          p.ents.code2.tags = [T("running", "green")];
          p.ents.evals = evals;
          p.links.ev = L("spec", "evals", { style: "dashed", label: "same scenarios", labelAt: 0.55 });
          p.links.gr = L("evals", "code2", { label: "grades", labelAt: 0.5 });
          p.flows = [{ route: ["ev"], kind: "msg", rate: 0.35 }, { route: ["gr"], kind: "req", label: "test", back: "res", backLabel: "pass", bounce: true, rate: 0.3 }];
          return p;
        },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A <b>vague prompt</b> costs 9 corrections; naming the <b>threshold</b> and every branch, 3; a <b>spec file</b>, 1.", "The file holds the design, the why, the <b>version pins</b> and the <b>scenarios</b>.", "Every scenario is <b>Given, When, Then</b>: a state, a trigger, an outcome you can check.", "Ask the agent to <b>explain what it built</b>, and read it as closely as your own code.", "The file survives a full <b>context window</b>, so the code is <b>disposable</b> and the scenarios become the tests."],
        metrics: { fix: { v: "1", tone: "green" }, match: { v: "97%", tone: "green" }, lives: { v: "a file", tone: "green" } },
        frame: "all",
        scene: (p) => { p.flows = [{ route: ["rd"], kind: "msg", rate: 0.3 }, { route: ["w2"], kind: "write", rate: 0.3 }, { route: ["gr"], kind: "req", back: "res", bounce: true, rate: 0.25 }]; return p; },
      },
    ],
  };
})();
