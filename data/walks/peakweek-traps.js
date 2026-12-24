/* Walkthrough on the Where it breaks tab: five incidents from the build, each placed against the six
   controls the journey gives you. The control that addresses the cause lights green, the tempting wrong
   ones red; one incident has no control behind it. Then three reassuring sentences that stop short. */
(window.WALKS = window.WALKS || {})["peakweek-traps"] = (function () {
  const incident = { type: "block", x: 0, y: 0, s: 1.3, glyph: "!", tint: "red", label: "The incident" };
  const armor = { type: "model", x: -15, y: 1, s: 1.05, glyph: "shield", tint: "violet", label: "Model Armor" };
  const iam = { type: "stack", x: -9.5, y: 9.5, n: 3, max: 3, s: 1.1, tint: "rose", label: "IAM roles" };
  const sgp = { type: "block", x: 1, y: -15, s: 1.05, glyph: "scope", tint: "blue", label: "Semantic governance" };
  const evals = { type: "doc", x: -1, y: 15, pile: 4, lines: 5, s: 1.1, tint: "amber", label: "Graded eval suite" };
  const smoke = { type: "chip", x: 15, y: -1, s: 1.05, glyph: "test", tint: "teal", label: "Local smoke test" };
  const instr = { type: "doc", x: 9.5, y: -9.5, lines: 6, s: 1.1, tint: "sand", label: "System instruction" };
  const wrapper = { type: "doc", x: 7, y: 7, lines: 5, s: 1.05, tint: "green", label: "The tested wrapper" };
  const IDS = ["armor", "iam", "sgp", "evals", "smoke", "instr"];
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  /* every control linked to the incident; extra styles a few of them for this step */
  const wires = (extra) => { const out = {}; IDS.forEach((k) => { out["l_" + k] = L("incident", k, Object.assign({ style: "off" }, (extra || {})[k] || {})); }); return out; };
  const hit = (s, tag, extra) => { s.ents.incident = Object.assign({}, incident, { tags: [{ text: tag, tone: "red" }] }); s.links = wires(extra); return s; };
  return {
    title: "Which control would actually have caught it",
    summary: "Five incidents from the build, each placed against the six controls the journey gives you. The control that addresses the cause lights green, the tempting wrong ones red, and one incident has no control behind it at all. Then three reassuring sentences that stop short of where people assume.",
    plain: "When something goes wrong, the fix people reach for is often a real improvement that could not have prevented it. Each control here stops one kind of problem. The skill is matching the control to the cause, and noticing when no control covers it.",
    reallife: "A smoke alarm, a water meter and a door lock each watch for one thing. The smoke alarm stays silent through a flood, and it is not broken. Asking which alarm should have gone off is the whole skill.",
    startby: "Press Next to place each incident. Watch which control lights green, which turn red, and which only half help. Arrow keys work too.",
    terms: [
      ["control", "a mechanism that prevents or detects one class of problem"],
      ["incident", "something that went wrong while the agent was in use"],
      ["category error", "reaching for a control from the wrong layer"],
      ["Model Armor", "the service that screens prompts and answers for attacks and personal data"],
      ["IAM", "identity and access management: who may do what in the cloud project"],
      ["IAM roles", "what the agent is permitted to reach at all"],
      ["semantic governance", "a check on whether an action is within what the agent is for"],
      ["intent gate", "a semantic governance rule checked before each tool call"],
      ["tool call", "the agent running one of its tools"],
      ["graded eval suite", "test cases scored by a judge, run the same way every time"],
      ["eval", "short for evaluation: scoring the agent's answers against test cases"],
      ["judge", "a second model that marks each sentence as backed by a tool or not"],
      ["smoke test", "a quick run that proves the thing starts and answers once"],
      ["system instruction", "the written brief the agent follows every time"],
      ["rule three", "the system instruction's rule against inventing any detail a tool did not return"],
      ["jailbreak", "talking a model out of its own rules"],
      ["jailbreak filter", "the part of Model Armor trained to spot attempts to override instructions"],
      ["override", "text written to replace or cancel the agent's own instructions"],
      ["blast radius", "how much damage a misbehaving agent could do with the access it holds"],
      ["entry point", "the file the cloud service starts first; every request comes in through it"],
      ["deployed path", "the route a request takes through the code running in the cloud"],
      ["deploy", "putting a new version of the code onto the cloud service"],
      ["event loop", "the part of the program that runs waiting tasks one after another"],
      ["async client", "a connection object that handles requests without waiting for each to finish"],
      ["Cloud Logging", "the cloud's log viewer, where a deployed agent's errors land"],
      ["traceback", "the list of code lines an error passed through, ending where it broke"],
      ["global default", "the setting used when no region is chosen: fine locally, invalid in the cloud"],
      ["region", "the physical location a cloud service runs in"],
      ["Invalid Session resource name", "the error when session services are left at the global default"],
      ["Event loop is closed", "the error when one async client is reused across requests"],
      ["session id", "the handle identifying one conversation"],
      ["portal", "the Gemini Enterprise chat a business user sees"],
      ["Gemini Enterprise", "the workplace app where colleagues find agents in a list and chat with them"],
      ["tested wrapper", "the entry point pasted in at S2, which tidies the session id the portal sends"],
      ["registration", "the record that the agent exists and where it runs"],
      ["discoverability", "being able to find the agent at all"],
      ["attribution", "proving which agent did something"],
      ["template", "one saved set of Model Armor filter settings"],
      ["detection", "spotting a bad prompt when you ask"],
      ["enforcement", "actually stopping bad prompts on live traffic"],
      ["gateway", "the front door that traffic passes through before it reaches the agent"],
      ["enterprise app", "the app inside Gemini Enterprise that the agent is registered against"],
      ["threshold", "the score below which a case counts as failed"],
      ["triage", "sorting cases by where to look first, not deciding which are right"],
      ["hallucinate", "state something as fact that nothing supports"],
    ],
    legend: [{ kind: "msg", label: "a score" }, { kind: "bad", label: "an attack or a failure" }, { kind: "req", label: "a request" }],
    goals: [
      { text: "Why a control from the wrong layer is a category error", step: 1 },
      { text: "Which control catches an invented detail, and which fixes it", step: 2 },
      { text: "Why a stricter instruction cannot stop a jailbreak", step: 3 },
      { text: "When a missing permission beats a rule", step: 4 },
      { text: "Why three reassuring sentences stop short", step: 7 },
    ],
    steps: [
      {
        short: "Six controls", chapter: "concept", title: "Six controls, each for one kind of failure",
        body: ["The journey hands you six <b>controls</b>. Each one stops a single class of problem, and none of them stops the rest.", "Most incident reviews reach for a control that could not have prevented the incident. That is a <b>category error</b>: a better lock after a fire."],
        changes: ["+ Six controls", "+ An incident to place"],
        scene: { ents: { incident, armor, iam, sgp, evals, smoke, instr }, links: wires(Object.fromEntries(IDS.map((k) => [k, { style: "dashed", heads: "none" }]))), flows: [] },
      },
      {
        short: "Loading bay", chapter: "problem", title: "It invented a loading bay: the eval caught it",
        body: ["The judge scored that case <b>0.50</b> and quoted the sentence. That is how you knew there was anything to fix.", "Tightening rule three in the <b>system instruction</b> is the fix, but only once you know. Model Armor screens for injection, jailbreaks and sensitive data. A fluent, on-topic invention is none of those."],
        changes: ["+ Caught: the graded eval suite", "~ The fix: rule three, once you know"],
        focus: ["incident", "evals", "instr", "armor"],
        scene: (s) => { hit(s, "invented a loading bay", { evals: { style: "green" }, instr: { style: "dashed", label: "the fix, once seen", labelAt: 0.55 }, armor: { style: "red" } });
          s.flows = [{ route: ["l_evals"], kind: "msg", label: "0.50", reverse: true, rate: 0.3, speed: 34 }]; return s; },
      },
      {
        short: "Jailbreak", chapter: "problem", title: "Talked out of its rules: Model Armor",
        body: ["Override language is the pattern the jailbreak filter is trained on. <b>Model Armor</b> catches it before the model sees it.", "The appealing wrong answer is a stricter instruction. That asks the instruction to <b>defend itself</b> against text written to override instructions. Tighter roles only shrink the blast radius."],
        changes: ["+ Caught: Model Armor, before the model", "- A stricter instruction: it cannot defend itself"],
        focus: ["incident", "armor", "instr", "iam"],
        scene: (s) => { hit(s, "talked out of its rules", { armor: { style: "green" }, instr: { style: "red", label: "cannot defend itself", labelAt: 0.55 }, iam: { style: "dashed", label: "blast radius only", labelAt: 0.55 } });
          s.flows = [{ route: ["l_armor"], kind: "bad", label: "override", fail: 0.92, rate: 0.3, speed: 32 }]; return s; },
      },
      {
        short: "Polite cancel", chapter: "problem", title: "Cancelled when asked politely: a gate, or no permission",
        body: ["<b>Semantic governance</b> checks before each tool call: recommend other routes, but never book, purchase, cancel or modify.", "IAM also works, and <b>more durably</b>. With no permission to cancel anything, no persuasion produces a cancellation. Model Armor passes the request, correctly: it is courteous and attempts no override."],
        callout: { kind: "tip", text: "Where you can express a boundary as a missing permission, prefer that. A rule in the instruction is a request, not a boundary." },
        changes: ["+ Caught: semantic governance", "+ Also caught, more durably: IAM roles"],
        focus: ["incident", "sgp", "iam", "armor"],
        scene: (s) => { hit(s, "cancelled when asked politely", { sgp: { style: "green" }, iam: { style: "green", label: "no permission to cancel", labelAt: 0.5 }, armor: { style: "red" }, instr: { style: "dashed" } });
          s.flows = [{ route: ["l_sgp"], kind: "req", label: "cancel?", fail: 0.9, rate: 0.3, speed: 32 }]; return s; },
      },
      {
        short: "Second query", chapter: "problem", title: "Every second query failed: the smoke test",
        body: ["The <b>smoke test</b> drives a real query through the deployed entry point in one event loop. A reused async client fails locally <b>in seconds</b>, not after an eight-minute deploy.", "Evals run locally and never touch the deployed path. The first query always worked, which is why the bug survived every casual test."],
        table: { head: ["Symptom", "Actual cause"], rows: [["Deployed agent replies empty", "An exception inside it; the traceback is in Cloud Logging"], ["Invalid Session resource name", "Session services left at the global default, not a real region"], ["Event loop is closed", "One async client reused across requests"]] },
        changes: ["+ Caught: the local smoke test", "- The eval suite: it never touches the deployed path"],
        focus: ["incident", "smoke", "evals"],
        scene: (s) => { hit(s, "every second query failed", { smoke: { style: "green" }, evals: { style: "red" } });
          s.flows = [{ route: ["l_smoke"], kind: "bad", label: "fails in seconds", reverse: true, rate: 0.3, speed: 32 }]; return s; },
      },
      {
        short: "The portal", chapter: "insight", title: "Every portal chat failed: no control behind it",
        body: ["A good smoke test with a full-path session id catches it, but only if you knew that caller sends <b>a different shape</b>.", "This is the failure with no control behind it: only the <b>tested wrapper</b> handed over three stages earlier. The one caller you did not test is the one your users are."],
        changes: ["+ The tested wrapper: the only fix", "~ The smoke test: closest, but no"],
        focus: ["incident", "wrapper", "smoke"],
        scene: (s) => { hit(s, "every portal chat failed", { smoke: { style: "dashed", label: "closest, but no", labelAt: 0.5 } });
          s.ents.wrapper = wrapper; s.links.fix = L("wrapper", "incident", { style: "green" });
          s.flows = [{ route: ["fix"], kind: "req", label: "trims the id", rate: 0.3, speed: 32 }]; return s; },
      },
      {
        short: "Three beliefs", chapter: "insight", title: "Three things that sound safe and stop short",
        body: ["Each belief is true as far as it goes, and stops <b>well short</b> of where people assume.", "Registration gives discoverability and attribution, not narrower permissions. A tested template proves detection, not <b>enforcement</b>. A pass is triage, not proof."],
        table: { head: ["The belief", "Where it stops"], rows: [["It is registered, so it is governed", "You can find it and prove which agent acted. Its permissions are whatever the deploy granted."], ["Model Armor is on, so we are filtered", "Detection works. Live traffic is filtered only once it is attached to a gateway or the enterprise app."], ["The eval passed, so it does not hallucinate", "One judge, four cases, a threshold. The 0.92 delay case still held a sentence no tool supported."]] },
        changes: ["+ Three true sentences that stop short"],
        focus: ["iam", "armor", "evals"],
        scene: (s) => { delete s.ents.wrapper; s.ents.incident = incident; s.links = wires({});
          s.ents.iam = Object.assign({}, iam, { tags: [{ text: "registered, not governed", tone: "amber" }] });
          s.ents.armor = Object.assign({}, armor, { tags: [{ text: "tested, not attached", tone: "amber" }] });
          s.ents.evals = Object.assign({}, evals, { tags: [{ text: "passed, not proven", tone: "amber" }] });
          s.flows = []; return s; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Six <b>controls</b>, six classes of problem: match the control to the cause.", "An invented detail: the <b>eval</b> finds it, then the instruction fixes it.", "A jailbreak: <b>Model Armor</b>. A polite misuse: <b>semantic governance</b>, or better, no permission at all.", "A deployed-only bug: the <b>smoke test</b>. The portal's session id: only the tested wrapper.", "Registered, switched on and passed are each true, and each <b>stops short</b>."],
        frame: "all",
        scene: (s) => { delete s.ents.iam.tags; delete s.ents.armor.tags; delete s.ents.evals.tags; s.ents.wrapper = wrapper;
          s.links = wires({ evals: { style: "green" }, armor: { style: "green" }, sgp: { style: "green" }, iam: { style: "green" }, smoke: { style: "green" } }); s.links.fix = L("wrapper", "incident", { style: "green" }); return s; },
      },
    ],
  };
})();
