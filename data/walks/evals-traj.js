/* Walkthrough on the Trajectories tab: a three-turn support conversation fails. Grading only the last
   answer, or each turn, says almost nothing; grading the session and walking backwards finds the turn that
   guessed. Then golden paths and their false negatives, and the six layers split between code and judgement. */
(window.WALKS = window.WALKS || {})["evals-traj"] = (function () {
  /* place things by where they sit on screen: a = across (left to right), d = down (back to front) */
  const at = (a, d, e) => Object.assign({ x: (a + d) / 2, y: (d - a) / 2 }, e);
  const customer = at(-14, -8, { type: "person", label: "Customer", s: 1.3 });
  const agent = at(-2, -8, { type: "model", glyph: "AI", label: "Support agent", tint: "violet", s: 1.05 });
  const vm = at(2, -24, { type: "block", glyph: "VM", label: "Compute Engine VM", tint: "slate", s: 0.9, tags: [{ text: "assumed", tone: "red" }] });
  const run = at(-18, -24, { type: "block", glyph: "run", label: "Cloud Run", tint: "teal", s: 0.9, tags: [{ text: "really used", tone: "green" }] });
  const seg = (text, tint) => ({ w: 2, tint, text });
  const turns = (t1, t2, t3, tags) => at(18, -6, { type: "timeline", unit: 1.5, segs: [seg("Turn 1", t1), seg("Turn 2", t2), seg("Turn 3", t3)], label: "One conversation, three turns", tags });
  /* a score bar stands straight behind each turn's slice */
  const TINT = { red: "rose", amber: "amber", green: "green" };
  const score = (k, v, tone) => at(15 + 3 * k, -17 + 3 * k, { type: "bar", v, max: 100, h: 46, ghost: true, w: 1.5, tint: TINT[tone], tags: [{ text: String(v), tone }] });
  const session = { type: "zone", x: -2.5, y: -18, w: 15, d: 11, label: "One session", tint: "slate" };
  const G = (text, tint) => ({ w: 2, tint: tint || "blue", text });
  const golden = at(15, 20, { type: "timeline", unit: 1.4, s: 1.2, segs: [G("account"), G("balance"), G("transactions"), G("summarise")], label: "Golden path, recorded once" });
  const thisRun = (t2, t3, label) => at(5, 32, { type: "timeline", unit: 1.4, s: 1.2, segs: [G("account", "green"), G("transactions", t2), G("balance", t3), G("summarise", "green")], label });
  const layers = at(-29, 33, { type: "layers", s: 1.15, label: "Six layers to check", items: [
    { text: "Task success: judged", tint: "violet" }, { text: "Final response: judged", tint: "violet" }, { text: "Sub-agent handoff: code", tint: "teal" },
    { text: "Trajectory shape: code", tint: "teal" }, { text: "Tool arguments: code", tint: "teal" }, { text: "Tool selection: judged", tint: "violet" }] });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const talk = (q, a) => ({ route: ["ca"], kind: "req", label: q, back: "res", backLabel: a, bounce: true, rate: 0.3, speed: 40 });
  const S = ["s1", "s2", "s3"];
  return {
    title: "The turn that broke the conversation",
    summary: "A three-turn support conversation ends with a useless answer. Grading only the end, or each turn on its own, says almost nothing. Grading the whole session and walking backwards finds the turn that guessed. Then see why exact golden paths fail good work, and which layers code can check.",
    plain: "a trajectory is the agent's working: every step it took, every tool it called, every result along the way. Marking only the final answer is marking an exam by its last line. This walk follows one support conversation that fails, grades it three ways, and walks backwards to the turn where the agent assumed something it never checked. Then it compares runs with a recorded route, and splits the checks between code and judgement.",
    reallife: "A sat nav that took one wrong exit early on. Every turn after that was driven perfectly, and you still arrive in the wrong town. Checking only where you ended up never finds the exit.",
    startby: "Press Next to play the conversation, then watch the score bars behind each turn, and which turn goes red. Arrow keys work too.",
    terms: [
      ["trajectory", "the steps an agent took on one request: every tool call and every result"],
      ["turn", "one back-and-forth exchange in a conversation"],
      ["session", "one whole conversation, from start to finish"],
      ["task success", "whether the conversation got the person what they came for, graded across the whole session"],
      ["instance", "one running server; the word fits several different cloud products, which is the trap here"],
      ["VM", "virtual machine: a computer rented as software on someone else's hardware"],
      ["Compute Engine", "a cloud product for renting virtual machines"],
      ["Cloud Run", "a cloud product that runs your code with no virtual machine for you to manage"],
      ["golden path", "one recorded correct sequence of tool calls"],
      ["tool call", "the agent asking for an ordinary function, such as a balance check, to be run"],
      ["false negative", "good work marked as broken"],
      ["regression", "something that used to work and now does not"],
      ["tool schema", "the name, description and parameters the model sees for a tool"],
      ["rubric", "a written marking scheme that says what each score means"],
      ["sub-agent", "a specialist agent that the main agent hands part of the work to"],
      ["handoff", "the moment work, and the context it needs, passes from one agent to another"],
      ["commit", "one saved change to the code"],
      ["multi-turn", "spread over several back-and-forth turns"],
    ],
    metrics: [{ k: "last", label: "Final answer score" }, { k: "turns", label: "Average turn score" }, { k: "task", label: "Task success" }, { k: "wrong", label: "Wrong verdicts" }],
    legend: [{ kind: "req", label: "the customer's message" }, { kind: "res", label: "the agent's reply" }, { kind: "bad", label: "an unchecked guess" }],
    goals: [
      { text: "Why grading only the final answer tells you so little", step: 2 },
      { text: "How every turn can pass while the session fails", step: 4 },
      { text: "How to walk backwards to the turn that broke", step: 5 },
      { text: "Why exact golden paths fail good work", step: 7 },
      { text: "Which layers code can check, and which need judgement", step: 8 },
    ],
    steps: [
      {
        short: "Ends badly", chapter: "problem", title: "Three turns, and the customer leaves with nothing",
        body: ["A customer writes: <i>One of our instances is acting up, can you help me check?</i> Three turns later the agent suggests <i>recreating the VM from a fresh image</i>, and the customer says none of it matches.", "Something went wrong. The question is <b>where</b>, because each possible place needs a <b>different fix</b>."],
        table: { head: ["Turn", "The agent said"], rows: [["1", "I can see your Compute Engine VM. Let me check its status."], ["2", "Restart loops on a VM usually point at the boot disk. Let me pull the console output."], ["3", "Then I would recommend recreating the VM from a fresh image."]] },
        focus: ["customer", "agent", "turns"],
        scene: { ents: { customer, agent, turns: turns("slate", "slate", "slate") }, links: { ca: L("customer", "agent", { heads: "both" }) }, flows: [talk("help?", "recreate the VM")] },
      },
      {
        short: "Last answer", chapter: "how", title: "Grade only the final answer: 79, and no idea why",
        body: ["An outcome metric reads the last answer and scores it <b>79</b>: mildly disappointing. That is the whole report.", "You now know something went wrong. Nothing on it points at <b>what</b>, or at a fix."],
        metrics: { last: { v: "79", tone: "amber" } },
        focus: ["customer", "agent", "turns", "s3"],
        scene: (p) => { p.ents.turns = turns("slate", "slate", "amber"); p.ents.s3 = score(2, 79, "amber"); p.flows = [talk(null, "recreate the VM")]; return p; },
      },
      {
        short: "Each turn", chapter: "how", title: "Grade each turn on its own: 88, 84, 79",
        body: ["Grade every turn on its own and each one reads well: polite, confident, sensible. They average <b>84</b> out of 100.", "<b>Every turn passes, and the conversation fails.</b> Per-turn grading cannot see a wrong assumption carried forward, because each step is reasonable on its own."],
        table: { head: ["Turn", "Score", "Graded alone, it"], rows: [["1", "88", "reads perfectly well"], ["2", "84", "shows sound reasoning"], ["3", "79", "is confident, and useless"]] },
        metrics: { last: "79", turns: { v: "84, all pass", tone: "green" } },
        focus: ["turns"].concat(S),
        scene: (p) => { p.ents.turns = turns("green", "green", "green"); p.ents.s1 = score(0, 88, "green"); p.ents.s2 = score(1, 84, "green"); p.ents.s3 = score(2, 79, "green"); return p; },
      },
      {
        short: "The session", chapter: "technique", title: "Grade the whole session: the task failed",
        body: ["Now grade the conversation as one unit: did the customer get what they came for? <b>Multi-turn task success</b> says no. The session <b>failed</b>.", "That tells you to look, not where. To find where, read the conversation <b>backwards</b>, from the end towards the start."],
        changes: ["+ One grade for the whole session", "~ Task success: failed"],
        metrics: { last: "79", turns: { v: "84, all pass", tone: "green" }, task: { v: "failed", tone: "red" } },
        focus: ["session", "turns", "s1", "s2", "s3"],
        scene: (p) => { p.ents.session = Object.assign({}, session, { tint: "red" }); p.ents.turns = turns("green", "green", "green", [{ text: "task failed", tone: "red" }]); return p; },
      },
      {
        short: "Backtrack", chapter: "solution", title: "Walk backwards to the first unchecked guess",
        body: ["Turn 3 is where the failure became <b>visible</b>. Turn 2 is right about the wrong thing. Turn 1 is where it was <b>made</b>: the customer said instance, and the agent decided it meant a Compute Engine VM without asking.", "The customer was running <b>Cloud Run</b> all along, a different product with no VM to recreate. The fix belongs in turn 1."],
        pair: [{ title: "The agent assumed", text: "a Compute Engine VM, and never asked", tone: "red" }, { title: "The customer runs", text: "Cloud Run, with no VM to recreate", tone: "green" }],
        changes: ["~ Turn 1: the root cause", "+ What the agent assumed, and what the customer runs"],
        metrics: { last: "79", turns: { v: "84, all pass", tone: "green" }, task: { v: "failed at turn 1", tone: "red" } },
        focus: ["customer", "agent", "vm", "run", "turns"],
        scene: (p) => { p.ents.turns = turns("red", "amber", "amber", [{ text: "the guess was made here", tone: "red", dx: -34 }]);
          p.ents.s1 = score(0, 88, "red"); p.ents.s2 = score(1, 84, "amber"); p.ents.s3 = score(2, 79, "amber");
          p.ents.vm = vm; p.ents.run = run; p.links.av = L("agent", "vm", { style: "red" }); p.links.cr = L("customer", "run", { style: "green" });
          p.flows = [{ route: ["av"], kind: "bad", rate: 0.6 }, talk("instance", null)]; return p; },
      },
      {
        short: "Golden path", chapter: "technique", title: "A golden path: one route, recorded once",
        body: ["For a banking question, someone recorded the tool calls a correct run makes: look up the account, check the balance, get the transactions, summarise. That is a <b>golden path</b>, and comparing against it is cheap.", "This run fetched the transactions <b>before</b> the balance. Neither needs the other, and the answer is identical. <b>Exact match</b> still marks it a failure: a <b>false negative</b>."],
        table: { head: ["Call", "Golden path", "This run"], rows: [["1", "lookup_account", "lookup_account"], ["2", "check_balance", "get_transactions"], ["3", "get_transactions", "check_balance"], ["4", "summarise", "summarise"]] },
        metrics: { last: "79", turns: "84", task: { v: "failed at turn 1", tone: "red" }, wrong: { v: "exact: 2 of 4", tone: "red" } },
        focus: ["golden", "thisRun"],
        scene: (p) => { delete p.links.av; delete p.links.cr; p.flows = []; p.ents.golden = golden; p.ents.thisRun = thisRun("amber", "amber", "This run: fails exact match"); return p; },
      },
      {
        short: "Loosen it", chapter: "tradeoff", title: "Loosen the match, and know what you give up",
        body: ["Across four runs, <b>exact match</b> got 2 verdicts wrong, both good runs marked broken. <b>In order</b>, which allows extra calls, got 1 wrong. <b>Any order</b> got none wrong, and would also pass the right calls in a senseless order.", "Keep strict golden paths as a <b>regression</b> check: they spot a changed tool schema or an argument that stopped parsing. Grade the main signal with a rubric."],
        table: { head: ["Matching", "Wrong", "The catch"], rows: [["Exact match", "2 of 4", "fails every valid alternative"], ["In order, extras allowed", "1 of 4", "still insists on one order"], ["Any order", "0 of 4", "order stops counting at all"]] },
        changes: ["~ Matching: exact → any order", "~ This run: fail → pass"],
        metrics: { last: "79", turns: "84", task: { v: "failed at turn 1", tone: "red" }, wrong: { v: "any order: 0 of 4", tone: "green" } },
        focus: ["golden", "thisRun"],
        scene: (p) => { p.ents.thisRun = thisRun("green", "green", "This run: passes any order"); return p; },
      },
      {
        short: "Six layers", chapter: "insight", title: "Check each layer with the right instrument",
        body: ["An agent can go wrong at six layers. The <b>middle three</b> are objective, so code checks them cheaply on <b>every commit</b>. The <b>outer three</b> need judgement: a rubric, applied by people or a calibrated judge.", "A correct answer after thirty tool calls still fails on trajectory shape. A specialist that lost its context at a handoff just looks stupid."],
        table: { head: ["Layer", "The question"], rows: [["Tool selection", "did it reach for the right tool?"], ["Tool arguments", "did it fill the parameters correctly?"], ["Trajectory shape", "did it get there without wandering?"], ["Sub-agent handoff", "did the specialist get what it needed?"], ["Final response, task success", "was the answer good, and did the user get what they came for?"]] },
        focus: ["layers"],
        scene: (p) => { p.ents.layers = layers; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["The final answer says <b>what</b> failed; the <b>trajectory</b> says why.", "Every turn can pass while the <b>session</b> fails: grade task success across the whole conversation.", "<b>Walk backwards</b> to the first unchecked guess: the last turn is where it showed, not where it was made.", "<b>Exact golden paths</b> mark valid alternatives as failures: keep them for regressions.", "<b>Code</b> checks the middle layers on every commit; the outer layers need <b>judgement</b>."],
        metrics: { last: "79", turns: "84", task: { v: "failed at turn 1", tone: "red" }, wrong: { v: "any order: 0 of 4", tone: "green" } },
        frame: "all",
        scene: (p) => { p.links.av = L("agent", "vm", { style: "red" }); p.links.cr = L("customer", "run", { style: "green" }); p.flows = [talk(null, null)]; return p; },
      },
    ],
  };
})();
