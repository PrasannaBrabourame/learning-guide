/* Walkthrough on The Lang family tab: five rhyming names on a shelf, four layers of one stack.
   Each product is placed on its layer in turn; two traps show the makers behind Langflow and
   Langfuse, and the observability layer ends up holding two products from two companies. */
(window.WALKS = window.WALKS || {})["frames-flang"] = (function () {
  const P = (x, y, label) => ({ type: "block", x, y, label, glyph: "Lang", tint: "sand", s: 1.15 });
  const chain = P(-3, 11, "LangChain");
  const graph = P(0.5, 7.5, "LangGraph");
  const smith = P(4, 4, "LangSmith");
  const flow = P(7.5, 0.5, "Langflow");
  const fuse = P(11, -3, "Langfuse");
  /* the stack, top layer first; a layer turns blue once a product sits on it */
  const EMPTY = "paper", FULL = "blue";
  const lyr = (text) => ({ text, tint: EMPTY });
  const pyr = { type: "layers", x: -12, y: 0, s: 1.3, h: 9, label: "One stack, four layers", items: [lyr("Low-code visual builder"), lyr("Observability and evals"), lyr("Stateful orchestration"), lyr("Framework library")] };
  const LAYER = { visual: 0, obs: 1, orch: 2, lib: 3 };
  /* place one product: its link and packet, its job on its block, its name on its layer */
  const place = (s, id, layer, text, glyph, tint) => {
    for (const k in s.ents) { delete s.ents[k].state; }
    s.links = {}; s.links["to-" + id] = { from: id, to: "pyr" };
    s.flows = [{ route: ["to-" + id], kind: "req", label: s.ents[id].label, rate: 0.3, speed: 30 }];
    const it = s.ents.pyr.items[LAYER[layer]]; it.text = text; it.tint = FULL;
    Object.assign(s.ents[id], { glyph, tint, state: "hot" });
    return s;
  };
  return {
    title: "Five names, four layers",
    summary: "Five products all start with Lang and the names rhyme. Put each one on the layer of the stack it belongs to, find the two made by other companies, and the confusion goes for good.",
    plain: "LangChain, LangGraph, LangSmith, Langflow and Langfuse are not rivals on one shelf. They sit on different layers of the same stack: one builds, one wires the steps, two watch a running app, and one draws flows. Two of them are not even made by the LangChain company.",
    reallife: "A high street where five shops share one surname: a hardware shop, a site foreman, two security firms that both watch your premises, and a sign painter. The shared name says nothing about the trade, and two of the five are not even family.",
    startby: "Press Next to meet the shelf of rhyming names, then watch each product land on its layer. Keep an eye on the two that come from other companies. Arrow keys work too.",
    terms: [
      ["Lang", "the shared start of all five names; it says nothing about what each one does"],
      ["layer", "one job in the stack: build, wire, watch or draw"],
      ["stack", "the layers of software that together make and run an AI app"],
      ["LangChain", "the original library of building blocks for language-model apps: the framework library layer"],
      ["LangGraph", "stateful graphs with typed state, checkpoints and resume, from the LangChain company"],
      ["LangSmith", "managed tracing, evaluation and monitoring from the LangChain company; closed source and hosted"],
      ["Langflow", "a drag-and-drop canvas for building flows, a different company's open-source project"],
      ["Langfuse", "open-source tracing and evaluation from an independent company; it traces any stack"],
      ["framework library", "the toolbox you import to build agents and chains"],
      ["library", "code you import to build with"],
      ["stateful orchestration", "wiring steps into a controlled flow that keeps its state and can resume"],
      ["orchestration", "wiring steps into a controlled flow"],
      ["stateful", "keeping a record of where the run is, between steps"],
      ["observability", "tracing and evaluating a running app: watching, not building"],
      ["evals", "evaluations: scored tests of how well an app does"],
      ["low-code visual builder", "a tool for assembling flows by dragging boxes instead of writing code"],
      ["low-code", "building with little or no code written by hand"],
      ["building blocks", "the parts you combine: models, prompts, tools, chains and memory"],
      ["model", "the language model: the part that reads text and writes text"],
      ["prompt", "the written instructions sent to the model"],
      ["tool", "a helper an agent can call: a search, a database, a connection to another system"],
      ["chain", "a fixed sequence of steps wired together, model then tool then model"],
      ["memory", "what an app keeps from earlier turns"],
      ["agent", "a program where a model reads, decides and calls tools"],
      ["branch", "a fork where the next step depends on the data"],
      ["loop", "a step that can repeat"],
      ["state", "the shared record a run reads and writes as it goes"],
      ["durability", "surviving crashes and long waits, then resuming where the run stopped"],
      ["typed state", "a shared record whose fields have a declared shape"],
      ["checkpoint", "a saved copy of the state, so a run can resume after a crash"],
      ["resume", "carry on from the last checkpoint instead of starting again"],
      ["tracing", "recording every step a run took, so you can see what happened"],
      ["evaluation", "scoring how well the app did against tests"],
      ["monitoring", "watching a live app for errors and slowdowns"],
      ["managed", "run for you as a service"],
      ["hosted", "running on the maker's servers, not yours"],
      ["closed source", "the code is private; you use it but cannot read it"],
      ["open source", "the code is published for anyone to read and run"],
      ["drag-and-drop", "building by dragging boxes on a screen"],
      ["canvas", "the drawing area where the boxes go"],
      ["flow", "a chain of steps drawn as boxes and arrows"],
      ["prototyping", "trying an idea out quickly before building it properly"],
      ["framework-agnostic", "works with any framework, not only one family's"],
      ["AI", "artificial intelligence: here, software built around a language model"],
    ],
    metrics: [{ k: "placed", label: "Products placed" }, { k: "layers", label: "Layers filled" }],
    legend: [{ kind: "req", label: "a product, placed on its layer" }],
    goals: [
      { text: "Name the four layers of the stack", step: 2 },
      { text: "Place the three LangChain-company products", step: 5 },
      { text: "Spot the two names made by other companies", step: 7 },
      { text: "Say the one-line map from memory", step: 8 },
    ],
    steps: [
      {
        short: "The shelf",
        chapter: "problem",
        title: "Five names that rhyme",
        body: ["Five products start with <b>Lang</b>. The names rhyme, so people line them up as rivals on one shelf.", "The shared name tells you <b>nothing</b>. What tells you everything is the <b>layer</b> each one sits on."],
        focus: ["chain", "graph", "smith", "flow", "fuse"],
        metrics: { placed: 0, layers: 0 },
        scene: { ents: { chain, graph, smith, flow, fuse }, links: {}, flows: [] },
      },
      {
        short: "The layers",
        chapter: "concept",
        title: "Four layers of one stack",
        body: ["The five sit on <b>four layers</b> of the same stack. Each layer is a job: build the agent, wire its steps, watch it run, or draw it.", "Five products and four layers means <b>two products share one</b>."],
        table: { head: ["Layer", "Its job"], rows: [["Framework library", "the toolbox you import to build agents and chains"], ["Stateful orchestration", "wiring steps into a controlled, resumable graph"], ["Observability and evals", "tracing and scoring a running app, not building it"], ["Low-code visual builder", "assembling flows by dragging boxes"]] },
        changes: ["+ One stack with four empty layers"],
        focus: ["pyr"],
        metrics: { placed: 0, layers: 0 },
        scene: (s) => { s.ents.pyr = pyr; return s; },
      },
      {
        short: "Builds",
        chapter: "how",
        title: "LangChain builds",
        body: ["<b>LangChain</b> is the original library of building blocks: models, prompts, tools, chains and memory.", "Everything else in the family builds on it, watches it or draws it. It is the <b>toolbox</b>, not the workshop."],
        changes: ["+ Framework library: LangChain"],
        focus: ["chain", "pyr"],
        metrics: { placed: 1, layers: 1 },
        scene: (s) => place(s, "chain", "lib", "Framework library: LangChain", "build", "teal"),
      },
      {
        short: "Wires",
        chapter: "how",
        title: "LangGraph wires the steps, one layer up",
        body: ["<b>LangGraph</b> comes from the same company, one layer up.", "When a chain needs branches, loops, state and <b>durability</b>, it moves here: typed state, checkpoints and resume."],
        changes: ["+ Stateful orchestration: LangGraph"],
        focus: ["graph", "pyr"],
        metrics: { placed: 2, layers: 2 },
        scene: (s) => place(s, "graph", "orch", "Stateful orchestration: LangGraph", "wire", "teal"),
      },
      {
        short: "Watches",
        chapter: "technique",
        title: "LangSmith watches",
        body: ["<b>LangSmith</b> does not build the agent. It <b>watches</b> and scores one: managed tracing, evaluation and monitoring.", "It is deepest for LangChain apps, with near-zero setup for LangChain and LangGraph. It is closed source and hosted."],
        changes: ["+ Observability and evals: LangSmith"],
        focus: ["smith", "pyr"],
        metrics: { placed: 3, layers: 3 },
        scene: (s) => place(s, "smith", "obs", "Observability and evals: LangSmith", "watch", "teal"),
      },
      {
        short: "Trap one",
        chapter: "problem",
        title: "Trap one: Langflow draws, for another company",
        body: ["<b>Langflow</b> is a drag-and-drop canvas for building flows without writing code. It is great for <b>prototyping</b>.", "Despite the name, it is a <b>different company's</b> open-source project, not a LangChain product."],
        callout: { kind: "warn", text: "The rhyme suggests one family. The maker says otherwise." },
        changes: ["+ Low-code visual builder: Langflow", "~ Made by another company"],
        focus: ["flow", "pyr"],
        metrics: { placed: 4, layers: 4 },
        scene: (s) => { place(s, "flow", "visual", "Low-code visual builder: Langflow", "draw", "orange"); s.ents.flow.tags = [{ text: "another company", tone: "amber" }]; return s; },
      },
      {
        short: "Trap two",
        chapter: "insight",
        title: "Trap two: Langfuse shares a layer",
        body: ["<b>Langfuse</b> does LangSmith's job: open-source tracing and evaluation. It is <b>framework-agnostic</b>, so it traces any stack, LangChain or not.", "It is an independent competitor, not part of the family. So one layer holds <b>two products</b> from two companies."],
        table: { head: ["Product", "Layer", "Made by"], rows: [["LangChain", "Framework library", "the LangChain company"], ["LangGraph", "Stateful orchestration", "the LangChain company"], ["LangSmith", "Observability and evals", "the LangChain company"], ["Langflow", "Low-code visual builder", "another company"], ["Langfuse", "Observability and evals", "another company"]] },
        focus: ["fuse", "smith", "pyr"],
        metrics: { placed: 5, layers: 4 },
        scene: (s) => {
          delete s.ents.flow.tags;
          place(s, "fuse", "obs", "Observability and evals: LangSmith, Langfuse", "watch", "orange");
          s.ents.fuse.tags = [{ text: "another company", tone: "amber" }];
          return s;
        },
      },
      {
        short: "Recap",
        chapter: "recap",
        title: "Recap",
        body: ["LangChain builds, LangGraph orchestrates, LangSmith and Langfuse both watch, Langflow draws."],
        recap: [
          "Sort the Lang names by <b>layer</b>, not by sound.",
          "<b>LangChain</b> builds and <b>LangGraph</b> orchestrates: one company, two layers.",
          "<b>LangSmith</b> and <b>Langfuse</b> both watch a running app; only LangSmith comes from the LangChain company.",
          "<b>Langflow</b> draws flows by drag and drop, and comes from another company.",
          "Five products, four layers: two share the observability layer.",
        ],
        metrics: { placed: 5, layers: 4 },
        scene: (s) => { for (const k in s.ents) { delete s.ents[k].state; delete s.ents[k].tags; } s.links = {}; s.flows = []; return s; },
        frame: "all",
      },
    ],
  };
})();
