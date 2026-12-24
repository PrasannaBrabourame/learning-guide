/* Walkthrough on the Which frame tab: nine briefs, nine frames. One question sorts the frames into
   three owners (you; a map, cast or manager; the model or agent), each brief is placed by its one
   deciding clause, every frame sends a bill, and a new name is tested with the same question. */
(window.WALKS = window.WALKS || {})["frames-fpick"] = (function () {
  const F = (x, y, label, glyph) => ({ type: "block", x, y, label, glyph, tint: "sand", s: 1 });
  /* three bands, one per owner of the next step */
  const BAND = {
    you: { y: -10, tint: "blue", ids: ["adk", "genkit", "nofw"] },
    model: { y: 0, tint: "violet", ids: ["strands", "smol", "hermes"] },
    setup: { y: 10, tint: "teal", ids: ["lg", "crew", "ag2"] },
  };
  const adk = F(-7, -10, "ADK", "kit");
  const genkit = F(0, -10, "GenKit", "flow");
  const nofw = F(7, -10, "No framework", "while");
  const strands = F(-7, 0, "Strands Agents", "loop");
  const smol = F(0, 0, "Smolagents", "code");
  const hermes = F(7, 0, "Hermes-style", "self");
  const lg = F(-7, 10, "LangGraph", "graph");
  const crew = F(0, 10, "CrewAI", "crew");
  const ag2 = F(7, 10, "AG2 / AutoGen", "chat");
  const zone = (y, label, tint) => ({ type: "zone", x: -11, y: y - 3, w: 24, d: 6, label, labelAt: "front", tint });
  const zA = zone(-10, "Owner: you", "blue");
  const zB = zone(0, "Owner: the model or agent", "violet");
  const zC = zone(10, "Owner: map, cast or manager", "teal");
  const doc = { type: "doc", x: -17, y: -5, lines: 4, pile: 3, label: "The briefs", tint: "paper", s: 1.3 };
  const wait = { type: "stack", x: -19, y: 1, n: 9, max: 9, label: "Briefs waiting", tint: "amber", s: 1.1 };
  const rebuild = { type: "stack", x: 3, y: -17, n: 3, max: 3, label: "You rebuild", tint: "rose", s: 1.1, tags: [{ text: "sessions, retries, eval", tone: "red" }] };
  const newf = { type: "block", x: 5, y: -19, label: "Next year's frame", glyph: "new", tint: "paper", s: 1.1, state: "hot", tags: [{ text: "who owns the next step?", tone: "violet" }] };
  /* a brief travels along the gaps between bands, then turns into its frame */
  const ENTS = { adk, genkit, nofw, strands, smol, hermes, lg, crew, ag2 };
  const route = (id) => {
    const e = ENTS[id];
    if (e.y > 5) return { from: "doc", to: id, via: [[-14, -5], [-14, 5], [e.x, 5]] };
    return { from: "doc", to: id, via: [[e.x, -5]] };
  };
  const tint = (p) => { for (const b in BAND) for (const id of BAND[b].ids) p.ents[id].tint = BAND[b].tint; };
  /* send the named briefs: fresh links and packets, a deciding-clause tag on each frame */
  const send = (p, picks, label) => {
    for (const id in ENTS) { delete p.ents[id].state; delete p.ents[id].tags; }
    p.links = {}; p.flows = [];
    picks.forEach(([id, tag], i) => {
      p.links["to-" + id] = route(id);
      p.ents[id].state = "hot"; p.ents[id].tags = [{ text: tag, tone: "violet" }];
      p.flows.push(Object.assign({ route: ["to-" + id], kind: "req", rate: 0.35, speed: 34 + i * 9 }, label && i === 0 ? { label } : {}));
    });
    return p;
  };
  const base = { ents: { doc, wait, adk, genkit, nofw, strands, smol, hermes, lg, crew, ag2 }, links: {}, flows: [] };
  return {
    title: "Nine briefs, one question",
    summary: "Nine jobs land on your desk and nine frames are on offer. Sort the frames by who owns the next step, place each job by its one deciding clause, and read every frame's bill before you sign.",
    plain: "every frame answers one question differently: who owns the next step. Some leave it with you, some with a map, cast or manager you set up, and some hand it to the model or the agent. This walk places nine real briefs by the one clause that decides each, then reads the bill each frame sends.",
    reallife: "Choosing a tool from a toolbox. A stuck bolt wants a spanner, a picture hook wants a hammer, a wobbly table wants a folded scrap of card. You look at the job's one hard need first, never at which tool is newest.",
    startby: "Press Next to sort the nine frames, then follow each brief to its frame. Watch the waiting pile shrink and read the bill in each table. Arrow keys work too.",
    terms: [
      ["frame", "a framework for building agents, told apart by who owns the next step"],
      ["framework", "a ready-made library that runs the agent loop and its plumbing for you"],
      ["agent", "a program where a model reads, decides and calls tools to finish a task"],
      ["model", "the language model: the part that reads text and picks the next move"],
      ["brief", "a short description of a job someone needs an agent for"],
      ["deciding clause", "the one requirement in a brief that rules out most options; the rest is detail"],
      ["who owns the next step", "the question that sorts frames: you, a map, cast or manager you set up, or the model or agent"],
      ["map", "a graph of steps you drew in advance; every run follows it"],
      ["cast", "a set of agent roles written in plain prose, like job titles"],
      ["manager", "an agent that decides which other agent acts or speaks next"],
      ["LangGraph", "the graph-first frame: typed shared state, checkpoints, and resume mid-run"],
      ["CrewAI", "the crew-first frame: plain-prose roles and tasks, with Flows for the fixed parts"],
      ["Flows", "CrewAI's fixed steps, written in code"],
      ["AG2 / AutoGen", "the conversation-first frame: agents talk in a group chat and a manager picks the next speaker; AG2 is the community fork of AutoGen"],
      ["Strands Agents", "the model-first frame: a model, a prompt and tools, and the model picks every turn"],
      ["Smolagents", "a tiny library whose actions are Python snippets the model writes, run in a sandbox"],
      ["Hermes-style", "a self-editing agent that writes its own skills and curates its own memory over time"],
      ["ADK", "the Agent Development Kit: a kit-first frame with sessions, memory, evals and a managed deploy path"],
      ["GenKit", "a typed-flow frame for app developers: schema in and out, a dev UI trace, deploy as a function"],
      ["no framework", "the honest ninth option: a while-loop, your tools and your logging in plain code"],
      ["while-loop", "plain code that repeats: ask the model, run the tool it picked, stop when done"],
      ["bill", "what a frame costs you in return; the column vendors never print"],
      ["durability", "surviving crashes and long waits, then resuming exactly where the run stopped"],
      ["readability", "non-engineers can read who does what and edit it without touching code"],
      ["open-endedness", "the steps cannot be listed in advance, so a strong model must plan them"],
      ["code-shaped work", "loops, sums, filters and retries over data, best written as one program"],
      ["self-improvement", "the agent gets better on its own by editing its skills and memory"],
      ["critique conversation", "agents review each other in a chat until a check passes"],
      ["surroundings", "everything around the loop: sessions, memory, evals and a deploy path"],
      ["typed feature", "one AI feature whose input and output have a declared, checked shape"],
      ["smallness", "one or two tools and a short loop, small enough to own every line"],
      ["checkpoint", "a saved copy of the run's state, so it can resume after a crash"],
      ["termination condition", "the rule that ends a conversation: a keyword, passing tests or a round cap"],
      ["sandbox", "a sealed box that runs model-written code with no files and no internet"],
      ["round-trip", "one call to the model and back; fewer means faster and cheaper"],
      ["blast radius", "how much damage a wrong action can do; a small radius allows more freedom"],
      ["review-then-release", "people check each new version before it goes live"],
      ["continuous eval", "scoring every change all the time, because no person reviews each release"],
      ["eval", "an evaluation: a scored test of how well the agent does"],
      ["tracing", "recording every step a run took, so you can see why it did what it did"],
      ["eval gate", "a scored test that every change must pass before it lands"],
      ["predictability", "knowing in advance which steps a run will take"],
      ["lock-in", "how hard it is to leave later; a kit's surroundings are the stickiest part"],
      ["session", "the record of one run or conversation, kept between turns"],
      ["retry", "running a failed step again"],
      ["dependency", "someone else's code your project relies on"],
      ["security review", "checking that a dependency is safe before you trust it"],
      ["API", "a way for one program to call another"],
      ["AI", "artificial intelligence: here, software built around a language model"],
      ["UI", "user interface: the screen a person works with"],
      ["brand", "a name sold on reputation, with no clear answer to who owns the next step"],
    ],
    metrics: [{ k: "placed", label: "Briefs placed" }],
    legend: [{ kind: "req", label: "a brief, sent to its frame" }],
    goals: [
      { text: "Sort the nine frames by who owns the next step", step: 2 },
      { text: "Find the one clause that decides a brief", step: 3 },
      { text: "Place all nine briefs and read each bill", step: 6 },
      { text: "Weigh a kit against no framework at all", step: 7 },
      { text: "Test a brand-new name with one question", step: 8 },
    ],
    steps: [
      {
        short: "The pile",
        chapter: "problem",
        title: "Nine briefs, nine names",
        body: ["Nine <b>briefs</b> wait on your desk. The table offers nine answers: eight <b>frameworks</b> and an honest ninth, <b>no framework</b> at all.", "Names change every year. Choose by name and you buy a brand, plus a <b>bill</b> nobody printed."],
        callout: { kind: "warn", text: "The last column of the table, the bill, is the one vendors never print." },
        metrics: { placed: 0 },
        scene: base,
      },
      {
        short: "The question",
        chapter: "concept",
        title: "One question sorts all nine",
        body: ["Ask every frame one thing: <b>who owns the next step</b>?", "Three answers cover all nine. It is <b>you</b>, or a <b>map, cast or manager</b> you set up, or <b>the model or agent</b> itself."],
        table: { head: ["Who owns the next step", "Frames"], rows: [["You", "ADK, GenKit, no framework"], ["A map, cast or manager", "LangGraph, CrewAI, AG2 / AutoGen"], ["The model or agent", "Strands Agents, Smolagents, Hermes-style"]] },
        changes: ["+ Three owners, three zones", "~ Each frame takes its owner's colour"],
        metrics: { placed: 0 },
        scene: (p) => { p.ents.zA = zA; p.ents.zB = zB; p.ents.zC = zC; tint(p); return p; },
      },
      {
        short: "One clause",
        chapter: "how",
        title: "Read the loan brief for one clause",
        body: ["The loan brief: fixed checks, a human sign-off that can take <b>three days</b>, and an auditor who wants the flow on paper.", "One clause decides: a crash must never restart the applicant. That is <b>durability</b>, and LangGraph's <b>checkpoints</b> exist for exactly this."],
        pair: [{ title: "The whole paragraph", text: "Checks, a sign-off, an auditor, three days: mostly detail." }, { title: "The deciding clause", text: "Resume exactly where it stopped after any crash.", tone: "green" }],
        changes: ["+ LangGraph: placed by durability", "~ Its bill: you draw and maintain the map"],
        focus: ["doc", "lg", "zC", "wait"],
        metrics: { placed: 1 },
        scene: (p) => { send(p, [["lg", "durability"]], "loan brief"); p.ents.wait.n = 8; return p; },
      },
      {
        short: "Map or cast",
        chapter: "technique",
        title: "Two more for a map, cast or manager",
        body: ["A non-technical team must read and edit its <b>market-research crew</b>. <b>Readability</b> picks CrewAI's plain-prose roles.", "A coder and a critic talk until the tests pass, and a human approves first. A <b>critique conversation</b> picks AG2 / AutoGen."],
        table: { head: ["Brief", "Frame", "Its bill"], rows: [["Loan process", "LangGraph", "you draw and maintain the map"], ["Market-research crew", "CrewAI", "the agents' meeting is the part you control least"], ["Coder and critic", "AG2 / AutoGen", "no termination condition: it argues, and bills you, forever"]] },
        focus: ["doc", "crew", "ag2", "zC"],
        metrics: { placed: 3 },
        scene: (p) => { send(p, [["crew", "readability"], ["ag2", "critique conversation"]]); p.ents.wait.n = 6; return p; },
      },
      {
        short: "Model-owned",
        chapter: "technique",
        title: "Three where the model or agent owns it",
        body: ["A research assistant's steps cannot be drawn ahead, so <b>open-endedness</b> picks Strands Agents.", "Invoices to loop over, sum and retry are <b>code-shaped work</b>: Smolagents. One power user's assistant that improves itself wants <b>self-improvement</b>: Hermes-style."],
        table: { head: ["Brief", "Frame", "Its bill"], rows: [["Research assistant", "Strands Agents", "predictability, paid back in tracing and eval gates"], ["Invoice reconciliation", "Smolagents", "it runs model-written code, so a sandbox is mandatory"], ["One user's own assistant", "Hermes-style", "review-then-release breaks; ops becomes continuous eval"]] },
        focus: ["doc", "strands", "smol", "hermes"],
        metrics: { placed: 6 },
        scene: (p) => { send(p, [["strands", "open-endedness"], ["smol", "code-shaped work"], ["hermes", "self-improvement"]]); p.ents.wait.n = 3; return p; },
      },
      {
        short: "You-owned",
        chapter: "solution",
        title: "Three where you keep the wheel",
        body: ["A team putting every agent on one cloud wants sessions, memory, evals and a deploy path built in. <b>Surroundings</b> pick ADK.", "A menu-suggestion feature with a typed request and response is one <b>typed feature</b>: GenKit. A tool that reads a ticket, calls two internal APIs and posts a summary? <b>Smallness</b> picks no framework."],
        table: { head: ["Brief", "Frame", "Its bill"], rows: [["One-cloud team", "ADK", "an opinionated kit and some lock-in"], ["Menu-suggestion feature", "GenKit", "built for app flows, not for many agents"], ["Ticket-summary tool", "No framework", "you rebuild sessions, retries and eval yourself"]] },
        changes: ["- Briefs waiting: 0", "+ All nine placed, one clause each"],
        focus: ["doc", "adk", "genkit", "nofw"],
        metrics: { placed: 9 },
        scene: (p) => { send(p, [["adk", "surroundings"], ["genkit", "typed feature"], ["nofw", "smallness"]]); p.ents.wait.n = 0; return p; },
      },
      {
        short: "The bill",
        chapter: "tradeoff",
        title: "Same owner, opposite bills",
        body: ["ADK and no framework both leave <b>you</b> in charge. ADK hands you a full kit, with its opinions and some <b>lock-in</b>.", "No framework hands you every line. Each dependency you avoid is a <b>security review</b> you avoid, but as you grow you rebuild sessions, retries and eval yourself."],
        pair: [{ title: "ADK", text: "Sessions, memory, evals and a deploy path arrive built. Bill: lock-in." }, { title: "No framework", text: "A while-loop, your tools, your logging. Bill: you rebuild the rest." }],
        callout: { kind: "tip", text: "Reach for a frame when sessions, retries and eval cost more to hand-roll than to adopt." },
        focus: ["adk", "nofw", "rebuild"],
        metrics: { placed: 9 },
        scene: (p) => {
          send(p, []);
          p.ents.adk.tags = [{ text: "bill: lock-in", tone: "amber" }];
          p.ents.nofw.state = "hot"; p.ents.rebuild = rebuild;
          p.links.rb = { from: "nofw", to: "rebuild", style: "dashed" };
          return p;
        },
      },
      {
        short: "New names",
        chapter: "insight",
        title: "Names change; the question does not",
        body: ["Next year brings new names. Ask each one the same thing: <b>who owns the next step</b>?", "A framework that cannot answer in one sentence is selling you a <b>brand</b>, not a philosophy."],
        callout: { kind: "idea", text: "Names change yearly; the axes do not." },
        changes: ["+ A new name arrives", "~ Same question, same three owners"],
        focus: ["newf", "zA", "zB", "zC"],
        metrics: { placed: 9 },
        scene: (p) => { delete p.ents.rebuild; delete p.links.rb; delete p.ents.adk.tags; delete p.ents.nofw.state; p.ents.newf = newf; return p; },
      },
      {
        short: "Recap",
        chapter: "recap",
        title: "Recap",
        body: ["Nine briefs, three owners, one question."],
        recap: [
          "Ask every frame <b>who owns the next step</b>: you, a map, cast or manager, or the model or agent.",
          "Read each brief for its one <b>deciding clause</b>; the rest of the paragraph is detail.",
          "Durability, readability and critique picked LangGraph, CrewAI and AG2. Open-endedness, code and self-improvement picked Strands, Smolagents and Hermes-style.",
          "Surroundings, a typed feature and smallness picked ADK, GenKit and <b>no framework</b>.",
          "Every frame sends a <b>bill</b>; read it before you choose, and test new names with the same question.",
        ],
        metrics: { placed: 9 },
        scene: (p) => { delete p.ents.newf; return p; },
        frame: "all",
      },
    ],
  };
})();
