/* Walkthrough on The model drives tab: the model-first bet. Three ingredients and no map. A standard
   ticket makes the drawn graph look perfect; a weird one leaves it stuck at a missing road, while the
   model finds a route with the same tools. The bill: you learn the route only from the trace. */
(window.WALKS = window.WALKS || {})["frames-floop"] = (function () {
  const model = { type: "model", x: -5.5, y: -2.5, glyph: "AI", label: "The model", tint: "violet", s: 1.5 };
  const prompt = { type: "doc", x: -9, y: 5, lines: 4, label: "The prompt", tint: "paper", s: 1.25 };
  const tool = (x, y, label, glyph) => ({ type: "block", x, y, label, glyph, tint: "blue", s: 1.1 });
  const look = tool(-9, -15, "Invoice lookup", "find");
  const conv = tool(-1, -15, "Currency convert", "¥→£");
  const kb = tool(7, -15, "KB search", "KB");
  const bag = { type: "zone", x: -12, y: -17.5, w: 22, d: 5, label: "A bag of tools", labelAt: "back", tint: "blue" };
  /* a strip of slices: one per step the run took */
  const sl = (text, tint) => ({ w: 2.2, tint: tint || "teal", text });
  const graphStd = [sl("classify"), sl("lookup"), sl("draft"), sl("gate")];
  const graphWeird = [sl("classify"), sl("lookup"), sl("draft", "red"), { w: 2.2, tint: "slate", text: "" }];
  const route = { type: "timeline", x: 1, y: 13, unit: 1.1, s: 1.1, segs: graphStd, label: "The drawn graph's fixed route" };
  const turnsStd = [sl("lookup", "violet"), sl("draft", "violet"), sl("done", "green")];
  const turnsWeird = [sl("lookup", "violet"), sl("convert", "violet"), sl("KB search", "violet"), sl("draft", "violet"), sl("done", "green")];
  const turns = { type: "timeline", x: 10, y: 2, unit: 1.1, s: 1.1, segs: turnsStd, label: "The model's turns" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const links = { p: L("prompt", "model"), a: L("model", "look"), b: L("model", "conv"), c: L("model", "kb") };
  const call = (lk, label, backLabel) => ({ route: [lk], kind: "req", label, back: "res", backLabel, bounce: true, rate: 0.3, speed: 45 });
  const base = { ents: { model, prompt, bag, look, conv, kb }, links, flows: [] };
  return {
    title: "Two tickets, a map and a driver",
    summary: "Give a model a prompt and a bag of tools and let it decide every next move. Run a standard ticket and a weird one through a graph somebody drew and through the model-driven loop, and see what each one buys and what each one bills.",
    plain: "in the model-first frame an agent is barely any code: a model, a prompt and a bag of tools. On every turn the model itself decides whether to call a tool, which one, or whether it is done. There is no map to draw. This walk sends two tickets, an ordinary double charge and a strange one in yen for a cancelled order, through a graph drawn last quarter and through the model, and compares what happens.",
    reallife: "A bus and a taxi. The bus route was planned in advance: cheap, predictable, and it does not go to the new hospital until someone repaints the route map. The taxi driver goes anywhere, today, for more money, by a route you only find out afterwards from the receipt.",
    startby: "Press Next to meet the three ingredients, then run both tickets both ways. Watch the two strips: one slice for every step each run took. Arrow keys work too.",
    terms: [
      ["model-driven loop", "the loop where the model picks every next step itself; nothing is drawn in advance"],
      ["Strands Agents", "the model-first framework: a model, a prompt and a bag of tools, with almost no orchestration code"],
      ["model-first", "the model decides every next step while the run happens; no flow is drawn in advance"],
      ["prompt", "the written instructions and the ticket the model is shown"],
      ["tool", "a helper the agent can call mid-task: a lookup, a conversion, a search"],
      ["bag of tools", "the set of tools the model may choose from on any turn"],
      ["turn", "one round of the loop: the model reads the situation and picks the next move"],
      ["graph", "steps drawn in advance as boxes and arrows; the run must follow them"],
      ["edge", "an arrow in a graph: which step may follow which"],
      ["route", "the steps one run actually took, in order"],
      ["classify", "the graph's first step: label the ticket with a category, such as billing"],
      ["policy gate", "the graph's last step: check the draft promises nothing the refund policy does not allow"],
      ["KB", "knowledge base: the company's own file of policies and past answers"],
      ["cancellation clause", "the part of the refund policy for orders that were cancelled"],
      ["redeploy", "put a changed version of the code live, after an engineer has edited it"],
      ["control flow", "who decides the order of the steps, and when the run stops"],
      ["trace", "the recorded list of every decision, tool call and result a run took"],
      ["evaluations", "checking the agent's answers against a fixed set of test cases, so a change that makes it worse is caught"],
      ["predictability", "how alike two runs of the same input are, in route, waiting time and cost"],
    ],
    metrics: [{ k: "steps", label: "Steps taken" }, { k: "out", label: "Outcome" }, { k: "own", label: "Control flow owned by" }, { k: "code", label: "Code change needed" }],
    legend: [{ kind: "req", label: "the model calling a tool" }, { kind: "res", label: "the tool's answer" }],
    goals: [
      { text: "The three ingredients: a model, a prompt, a bag of tools", step: 1 },
      { text: "Why a drawn graph wins on the ticket it was drawn for", step: 2 },
      { text: "How the model handles a case nobody drew", step: 5 },
      { text: "Why tracing and evaluations are the part you still own", step: 7 },
    ],
    steps: [
      {
        short: "Ingredients", chapter: "concept", title: "Three ingredients, and no map",
        body: ["You supply <b>a model, a prompt and a bag of tools</b>. That is the whole agent.", "On every turn the model itself decides: call a tool, which one, or stop. There is no map to draw and no crew to cast, because <b>planning is left to the model</b>."],
        table: { head: ["Ingredient", "What it does"], rows: [["The model", "decides every next move"], ["The prompt", "says what the job is, with the ticket"], ["A bag of tools", "invoice lookup, currency convert, KB search"]] },
        metrics: { steps: "–", out: "–", own: "the model", code: "–" },
        focus: ["model", "prompt", "look", "conv", "kb"],
        scene: base,
      },
      {
        short: "The map", chapter: "how", title: "A graph somebody drew last quarter",
        body: ["First the other way: a graph with four boxes, drawn in advance. The standard ticket, <em>charged twice, £42</em>, walks it: classify, look up the invoice, draft, policy gate.", "<b>Four steps, the same four every time.</b> Predictable path, predictable bill, and the record of the run reads just like the diagram."],
        table: { head: ["Step", "Result"], rows: [["Classify", "billing"], ["Invoice lookup", "£42 duplicate found"], ["Draft", "refund of £42 drafted"], ["Policy gate", "approved"]] },
        metrics: { steps: "4", out: { v: "resolved", tone: "green" }, own: "your code", code: "none" },
        focus: ["route", "prompt"],
        scene: (p) => { p.ents.prompt = Object.assign({}, prompt, { tags: [{ text: "charged twice, £42", tone: "blue" }] }); p.ents.route = route; return p; },
      },
      {
        short: "The driver", chapter: "how", title: "The model drives the same ticket",
        body: ["Now the model-driven loop with the same tools. Turn 1: <em>a billing issue, I will look up the invoice</em>. Turn 2: <em>£42 duplicate confirmed, drafting the refund</em>. Turn 3: <em>the draft complies with policy, done</em>.", "<b>Three turns.</b> The model skipped the classify step the graph always makes. Slightly cheaper today, and tomorrow it may take a different route."],
        metrics: { steps: "3", out: { v: "resolved", tone: "green" }, own: "the model", code: "none" },
        focus: ["model", "look", "turns"],
        scene: (p) => { p.ents.model = Object.assign({}, model, { state: "lit" }); p.ents.turns = turns;
          p.flows = [{ route: ["p"], kind: "req", label: "ticket", rate: 0.25 }, call("a", "lookup", "£42 twice")]; return p; },
      },
      {
        short: "No road", chapter: "problem", title: "A weird ticket, and the map has no road",
        body: ["The second ticket: <em>refund in yen, and the order was cancelled</em>. The graph classifies it as billing and finds the charge: ¥6,800, on a cancelled order.", "Then it stops. <b>No edge</b> handles a currency conversion or a cancelled order, because nobody drew one. The graph can only fail politely and wait for an engineer to add boxes and <b>redeploy</b>."],
        callout: { kind: "warn", text: "The map's strength and its weakness are the same fact: nothing happens that was not drawn." },
        metrics: { steps: "stuck after 2", out: { v: "stuck", tone: "red" }, own: "your code", code: { v: "yes, and a redeploy", tone: "red" } },
        focus: ["route", "prompt"],
        scene: (p) => { delete p.ents.model.state; p.ents.prompt.tags = [{ text: "refund in yen, order cancelled", tone: "amber" }];
          p.ents.route = Object.assign({}, route, { segs: graphWeird, tags: [{ text: "no road drawn for this", tone: "red" }] }); p.flows = []; return p; },
      },
      {
        short: "A new road", chapter: "solution", title: "The model finds a road nobody drew",
        body: ["The same weird ticket, the same bag of tools, the model driving. It looks the invoice up, decides <em>I need this in sterling</em> and converts it, then checks the KB because a cancelled order changes the policy.", "Turn 4 drafts a refund of <b>£35.90</b> under the cancellation clause; turn 5 checks it and stops. <b>Five turns, no code change</b>, handled today."],
        table: { head: ["Turn", "The model decides"], rows: [["1", "look up the invoice"], ["2", "convert yen to sterling"], ["3", "search the KB: cancelled orders"], ["4", "draft a £35.90 refund"], ["5", "the draft complies: done"]] },
        metrics: { steps: "5", out: { v: "resolved", tone: "green" }, own: "the model", code: { v: "none", tone: "green" } },
        focus: ["model", "look", "conv", "kb", "turns"],
        scene: (p) => { p.ents.model.state = "lit"; p.ents.turns = Object.assign({}, turns, { segs: turnsWeird });
          p.flows = [call("a", "lookup", "¥6,800"), call("b", "to sterling", "£35.90"), call("c", "cancelled?", "clause")]; return p; },
      },
      {
        short: "The bill", chapter: "tradeoff", title: "The bill: a route you only learn afterwards",
        body: ["Model-first bought <b>adaptability</b>: a case nobody drew was handled with no code change.", "It paid in <b>predictability</b>: more turns, a route you discover only by reading the record, and no promise that tomorrow's weird ticket takes the same one."],
        table: { head: ["Ticket", "Drawn graph", "Model driving"], rows: [["Standard", "4 steps, resolved", "3 turns, resolved"], ["Weird", "stuck after 2", "5 turns, resolved"]] },
        metrics: { steps: "4, 3, stuck, 5", out: "depends on the ticket", own: "graph: you; loop: the model", code: "graph only" },
        focus: ["route", "turns"],
        scene: (p) => { delete p.ents.model.state; p.ents.route.tags = [{ text: "same route every time", tone: "green" }]; p.ents.turns.tags = [{ text: "route chosen on the day", tone: "amber" }]; p.flows = []; return p; },
      },
      {
        short: "You own", chapter: "insight", title: "What you still own: the trace and the tests",
        body: ["The loop stays fully visible. Every decision, tool call and result is written to a <b>trace</b>, so you can read exactly what route the model took.", "When the model decides the order of steps, <b>watching it and checking it against test cases</b>, evaluations, is the part you still own."],
        callout: { kind: "idea", text: "Model-first's natural partners are tracing and evaluation gates, not more orchestration code." },
        metrics: { steps: "5, all recorded", out: { v: "resolved", tone: "green" }, own: "the model", code: "none" },
        focus: ["model", "turns", "tests"],
        scene: (p) => { p.ents.turns.label = "The trace: every turn recorded"; p.ents.turns.tags = [{ text: "read it to learn the route", tone: "violet" }]; delete p.ents.route.tags;
          p.ents.tests = { type: "doc", x: 2.5, y: 5.5, pile: 3, lines: 5, label: "Test cases (evaluations)", tint: "amber", s: 1.1, tags: [{ text: "checks every change", tone: "amber" }] };
          p.links.t = L("tests", "model", { style: "dashed" });
          p.flows = [{ route: ["t"], kind: "write", label: "test", rate: 0.35 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Model-first is three ingredients: <b>a model, a prompt and a bag of tools</b>. The model picks every next move.", "A <b>drawn graph</b> is unbeatable on the route it was drawn for: same steps, same bill, every time.", "On a case nobody drew, the graph is <b>stuck</b> until someone edits it; the model <b>finds a route</b> with the same tools.", "The price is <b>predictability</b>, so the trace and <b>evaluations</b> are the part you still own."],
        metrics: { steps: "4, 3, stuck, 5", out: "depends on the ticket", own: "graph: you; loop: the model", code: "graph only" },
        frame: "all",
      },
    ],
  };
})();
