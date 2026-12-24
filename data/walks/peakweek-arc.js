/* Walkthrough on The whole arc tab: six stages on one strip of time, what each leaves behind, which
   handoffs cross stages, and what dropping S3 and S4 saves and costs. */
(window.WALKS = window.WALKS || {})["peakweek-arc"] = (function () {
  const SEGS = [{ w: 12, tint: "slate", text: "S0" }, { w: 25, tint: "blue", text: "S1" }, { w: 30, tint: "teal", text: "S2" }, { w: 15, tint: "violet", text: "S3" }, { w: 18, tint: "amber", text: "S4" }, { w: 10, tint: "green", text: "S5" }];
  const strip = (skip, tag) => ({ type: "timeline", x: 12, y: 14, unit: 0.15, s: 1, label: "The run, in minutes", segs: SEGS.map((g) => (skip && (g.text === "S3" || g.text === "S4") ? { w: g.w, tint: null, text: g.text } : g)), tags: [{ text: tag, tone: skip ? "amber" : "muted" }] });
  const s0 = { type: "doc", x: -12, y: 2, pile: 2, lines: 5, s: 1.1, tint: "slate", label: "S0: checklist, data" };
  const s1 = { type: "block", x: -5, y: -5, s: 1.2, glyph: "agent", tint: "blue", label: "S1: the agent" };
  const s2 = { type: "rack", x: 2, y: -12, n: 3, s: 1.2, tint: "teal", label: "S2: the runtime", lit: ["ok", "ok", "ok"] };
  const s3 = { type: "model", x: -3, y: 11, s: 1.1, glyph: "shield", tint: "violet", label: "S3: audit, shield" };
  const s4 = { type: "cells", x: 4, y: 4, n: 4, cols: 4, s: 1.25, fill: 4, tint: "amber", label: "S4: the scores" };
  const s5 = { type: "device", x: 11, y: -3, screen: "green", label: "S5: published" };
  const mate = { type: "person", x: 17, y: -4, s: 1.2, label: "A colleague" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  return {
    title: "Six stages, and what each one leaves behind",
    summary: "The whole Peak Week run on one strip of time, about 1h50m. Each stage leaves something the next one uses, except S3 and S4, which nothing later needs. Dropping them still ships a published agent in about an hour and a quarter, and the walk shows what you choose not to know.",
    plain: "A stage is worth what exists after it that did not exist before. Most stages hand something to the next, so skipping one breaks something you can see. Two stages hand nothing on. You can skip them and still finish, and they are exactly the ones that matter on a bad day.",
    reallife: "Building a house: the foundations, the walls and the roof each need the one before, so nobody skips them. The smoke alarm needs nothing and nothing needs it. Leave it out and the house is finished and lived in, right up to the night it was for.",
    startby: "Press Next to lay out the six stages, then watch what each one leaves behind and where it is used. Then drop two stages and watch the strip shrink. Arrow keys work too.",
    terms: [
      ["stage", "one of the six parts of the Peak Week build, S0 to S5"],
      ["artefact", "something a stage leaves behind that did not exist before, such as a file, a service or a score"],
      ["handoff", "the point where a later stage uses what an earlier one left"],
      ["coding agent", "an AI program that reads a description, writes the code and runs the tests, going round until they pass"],
      ["network plan", "the schedule of what should run tonight"],
      ["depot-status feed", "the live record of what is actually happening at each depot"],
      ["ADK", "the Agent Development Kit, the framework the agent is built with"],
      ["deterministic tool", "a tool that gives the same output for the same input, every time"],
      ["system instruction", "the written brief the agent follows on every question"],
      ["reasoning trace", "the record of which tools the agent called, in what order, and why"],
      ["managed runtime", "a cloud service that runs the agent at its own web address and handles the servers"],
      ["sessions", "memory that lasts for one conversation"],
      ["cross-session memory", "facts the agent keeps about a person from one chat to the next"],
      ["code sandbox", "a sealed place where the model's own code runs, so sums are computed, not guessed"],
      ["registry entry", "the record that says the agent exists and where it runs"],
      ["identity", "the agent's own verified account, which decides what it may do"],
      ["role", "a bundle of permissions given to an account"],
      ["admin", "a role that can read, change and delete everything of one kind"],
      ["storage", "the project's file buckets"],
      ["BigQuery", "a warehouse for asking questions across huge history"],
      ["Secret Manager", "where passwords and keys are kept"],
      ["Model Armor", "a filter that screens prompts and answers for attacks and leaked data"],
      ["template", "one saved set of Model Armor filter settings"],
      ["shield", "here, the Model Armor template standing in front of the agent"],
      ["jailbreak", "talking a model out of its own rules"],
      ["gateway", "the front door that traffic passes through before it reaches the agent"],
      ["policy controls", "rules about what the agent may do, checked before it acts"],
      ["simulated scenario", "a made-up night of trouble run against the agent to see how it copes"],
      ["evalset", "a file of test cases with inputs and expected behaviour, run the same way every time"],
      ["per-case score", "the grounding score for one test case, from 0 to 1"],
      ["grounding score", "the share of the answer's sentences backed by something a tool returned"],
      ["flagged sentence", "a sentence the judge quoted because no tool backed it"],
      ["judge", "a second model that marks each sentence as backed by a tool or not"],
      ["regression suite", "the permanent test set every found break joins, so it can never quietly return"],
      ["Gemini Enterprise", "the workplace app where colleagues find agents in a list and chat with them"],
      ["runtime wrapper", "the tested entry-point file pasted in at S2, which tidies the session id Gemini Enterprise sends"],
      ["core path", "the minimum sequence that still produces a published agent"],
      ["load-bearing", "a step something later actually depends on"],
      ["dependencies", "later stages that need something this stage leaves behind"],
    ],
    metrics: [{ k: "run", label: "Your run" }, { k: "kept", label: "Stages kept" }],
    legend: [{ kind: "write", label: "a handoff to a later stage" }, { kind: "req", label: "a colleague's question" }],
    goals: [
      { text: "Why a stage is measured by what it leaves behind", step: 2 },
      { text: "Which handoffs cross stages, and what they carry", step: 5 },
      { text: "What skipping S3 and S4 saves, and what it costs", step: 6 },
      { text: "Why the skippable stages are the ones production needs", step: 7 },
    ],
    steps: [
      {
        short: "Six stages", chapter: "concept", title: "Six stages, about two hours",
        body: ["The whole build is six stages: 12, 25, 30, 15, 18 and 10 minutes. End to end that is <b>roughly 1h50m</b>.", "The honest measure of a stage is not its name. It is <b>what exists afterwards</b> that did not exist before."],
        changes: ["+ The run: six stages on one strip of time"],
        metrics: { run: "1h50m", kept: "6 of 6" },
        focus: ["strip"],
        scene: { ents: { strip: strip(false, "about 1h50m") }, links: {}, flows: [] },
      },
      {
        short: "S0 to S1", chapter: "how", title: "S0 leaves the ground; S1 builds on it",
        body: ["S0 leaves a <b>coding agent</b> that reads current docs, a checklist you both edit, and the network plan and depot-status feed.", "S1 turns those into an ADK project: three deterministic tools, a written <b>system instruction</b> and a reasoning trace you can read."],
        callout: { kind: "tip", text: "The order is mostly not enforced by anything. It is worth keeping because each stage leaves what the next one consumes, and you can see the handoff." },
        changes: ["+ S0: a checklist, the data, a coding agent", "+ S1: the agent, its tools, its instruction"],
        metrics: { run: "1h50m", kept: "6 of 6" },
        focus: ["s0", "s1"],
        scene: (s) => { s.ents.s0 = s0; s.ents.s1 = s1; s.links.h01 = L("s0", "s1"); s.flows = [{ route: ["h01"], kind: "write", label: "data, plan", rate: 0.3, speed: 34 }]; return s; },
      },
      {
        short: "S2", chapter: "how", title: "S2 deploys the same shape unchanged",
        body: ["S2 takes the S1 project as it is: the <b>same project shape deploys unchanged</b>.", "It leaves a managed runtime at its own web address, sessions, memory across sessions and a code sandbox. And, invisibly, a <b>registry entry</b> and an <b>identity</b> that later stages need."],
        changes: ["+ S2: a managed runtime", "+ Invisibly: a registry entry and an identity"],
        metrics: { run: "1h50m", kept: "6 of 6" },
        focus: ["s1", "s2"],
        scene: (s) => { s.ents.s2 = Object.assign({}, s2, { tags: [{ text: "+ registry entry, identity", tone: "muted" }] });
          s.links.h12 = L("s1", "s2", { label: "same project shape", labelAt: 0.5 }); s.flows = [{ route: ["h12"], kind: "write", label: "the project", rate: 0.3, speed: 34 }]; return s; },
      },
      {
        short: "S3 and S4", chapter: "how", title: "S3 and S4 leave checks, and nothing uses them",
        body: ["S3 leaves an audited role list, a <b>Model Armor</b> template you have attacked, and knowing where the gateway and policy controls live.", "S4 leaves ten simulated scenarios and a four-case evalset with per-case scores and flagged sentences: a reusable <b>regression suite</b>.", "Notice that <b>no arrow leaves either one</b>. Nothing later consumes them."],
        changes: ["+ S3: audited roles and a tested shield", "+ S4: scores and a regression suite"],
        metrics: { run: "1h50m", kept: "6 of 6" },
        focus: ["s3", "s4"],
        scene: (s) => { delete s.ents.s2.tags; delete s.links.h12.label; s.ents.s3 = s3; s.ents.s4 = s4; s.flows = []; return s; },
      },
      {
        short: "S5", chapter: "how", title: "S5 publishes the S2 deployment",
        body: ["S5 registers the S2 deployment in Gemini Enterprise. A <b>colleague</b> can use it without knowing any of the above.", "The <b>runtime wrapper</b> pasted in at S2 is what makes S5 publishable: a handoff that jumps straight over S3 and S4."],
        changes: ["+ S5: published in Gemini Enterprise", "+ A colleague using it"],
        metrics: { run: "1h50m", kept: "6 of 6" },
        focus: ["s2", "s5", "mate"],
        scene: (s) => { s.ents.s5 = s5; s.ents.mate = mate;
          s.links.h25 = L("s2", "s5", { style: "dashed", label: "the runtime wrapper", labelAt: 0.6 }); s.links.ask = L("mate", "s5");
          s.flows = [{ route: ["h25"], kind: "write", rate: 0.3, speed: 34 }, { route: ["ask"], kind: "req", label: "question", back: "res", backLabel: "answer", bounce: true, rate: 0.25, speed: 34 }]; return s; },
      },
      {
        short: "Skip two", chapter: "tradeoff", title: "Drop S3 and S4: still a published agent",
        body: ["Skip S3 and S4 and you finish in <b>about an hour and a quarter</b> with a working, published agent. That is true, and the shorter run is legitimate.", "Just read what you are <b>choosing not to know</b>."],
        table: { head: ["Skipped", "What you do not know"], rows: [["S3", "It ships with the scaffold's roles, including storage, BigQuery and Secret Manager admin, on an agent that reads local files. No shield: a jailbreak or a card number reaches the model."], ["S4", "No number for whether it invents things. The 0.50 loading-bay answer reads exactly like the answers that scored 1.00."]] },
        changes: ["- S3 and S4 from the run", "~ The run: 1h50m → 1h17m"],
        metrics: { run: { v: "1h17m", tone: "amber" }, kept: { v: "4 of 6", tone: "amber" } },
        focus: ["strip", "s3", "s4"],
        scene: (s) => { s.ents.strip = strip(true, "about an hour and a quarter"); s.ents.s3 = Object.assign({}, s3, { state: "dead" }); s.ents.s4 = Object.assign({}, s4, { state: "dead" });
          s.flows = [{ route: ["ask"], kind: "req", label: "question", back: "res", backLabel: "answer", bounce: true, rate: 0.25, speed: 34 }]; return s; },
      },
      {
        short: "Bad days", chapter: "insight", title: "The skippable stages are the ones a bad day needs",
        body: ["Stages something later depends on get done, because skipping them <b>breaks something visible</b>.", "Stages nothing depends on get skipped, because skipping breaks nothing you can see, until a bad day. S3 and S4 are the security audit and the quality measurement: <b>what separates this from a demo</b>."],
        pair: [{ title: "Something depends on them", text: "S0, S1 and S2, and S5 is the finish line. Skip one and the break is visible." }, { title: "Nothing depends on them", text: "S3 and S4. Skip them and nothing breaks, until the day they were for.", tone: "green" }],
        changes: ["+ S3 and S4 back in the run", "~ The run: 1h17m → 1h50m"],
        metrics: { run: "1h50m", kept: { v: "6 of 6", tone: "green" } },
        focus: ["s3", "s4", "strip"],
        scene: (s) => { s.ents.strip = strip(false, "about 1h50m"); s.ents.s3 = Object.assign({}, s3, { tags: [{ text: "the security audit", tone: "green" }] }); s.ents.s4 = Object.assign({}, s4, { tags: [{ text: "the quality measurement", tone: "green" }] }); return s; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Six stages, <b>roughly 1h50m</b>; judge each by what exists afterwards.", "<b>S0, S1 and S2</b> each leave what the next consumes, and the S2 wrapper is what makes S5 publishable.", "<b>S3 and S4</b> leave an audit, a tested shield, scores and a regression suite, and nothing later consumes them.", "Dropping them still ships a published agent in <b>about an hour and a quarter</b>.", "The stages nothing depends on are <b>the ones a bad day needs</b>."],
        metrics: { run: "1h50m", kept: { v: "6 of 6", tone: "green" } },
        frame: "all",
        scene: (s) => { delete s.ents.s3.tags; delete s.ents.s4.tags; delete s.links.h25.label; delete s.ents.strip.tags;
          s.flows = [{ route: ["h01"], kind: "write", rate: 0.3, speed: 34 }, { route: ["h12"], kind: "write", rate: 0.3, speed: 34 }, { route: ["h25"], kind: "write", rate: 0.3, speed: 34 }, { route: ["ask"], kind: "req", rate: 0.25, speed: 34 }]; return s; },
      },
    ],
  };
})();
