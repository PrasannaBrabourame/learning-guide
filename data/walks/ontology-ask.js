/* Walkthrough on the Ontology meets AI tab: a manager asks the AI agent which business customers had a late
   parcel in March and what it cost. The agent names the things in the question with the ontology, follows
   links in the knowledge graph, applies the agreed meaning of late, and answers with evidence. Illustrative numbers.
   The counts along the path are bars: 38 customers, 212 orders, 260 parcels, then the late few inside each. */
(window.WALKS = window.WALKS || {})["ontology-ask"] = (function () {
  const boss = { type: "person", x: -12, y: 12, s: 1.3, label: "A manager", tint: "sand" };
  const agent = { type: "model", x: -6, y: 6, label: "AI agent", glyph: "agent", tint: "violet", s: 0.9 };
  const onto = { type: "block", x: -7.5, y: -7.5, label: "The ontology", glyph: "rules", tint: "teal", s: 0.85 };
  const tools = { type: "block", x: 0, y: 0, label: "Graph tools", glyph: "tool", tint: "blue", s: 0.85 };
  const guard = { type: "block", x: 7.5, y: 7.5, label: "Permissions", glyph: "gate", tint: "slate", s: 0.8 };
  const graph = { type: "db", x: 6, y: -6, label: "Knowledge graph", tint: "green" };
  const sys = { type: "db", x: 0, y: -14, s: 0.85, label: "Source systems", tint: "amber" };
  /* the objects along the path, as heights: the whole set, then the late part of it */
  const count = (x, y, label, v, max, text, tint) => ({ type: "bar", x, y, s: 0.8, h: 48, v, max, ghost: true, label, tint, tags: [{ text, tone: tint === "amber" ? "amber" : "" }] });
  const custB = (v, text, tint) => count(13.5, 1.5, "Customers", v, 38, text, tint || "teal");
  const ordB = (v, text, tint) => count(17.5, -2.5, "Orders", v, 212, text, tint || "blue");
  const parB = (v, text, tint) => count(21.5, -6.5, "Parcels", v, 260, text, tint || "violet");
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const tag = (e, text, tone) => Object.assign({}, e, { tags: [{ text, tone }] });
  const ask = L("boss", "agent", { style: "dashed" });
  const a2o = L("agent", "onto"), a2t = L("agent", "tools"), t2g = L("tools", "graph"), t2p = L("tools", "guard");
  const s2g = L("sys", "graph", { style: "dashed" }), back = L("agent", "boss");
  const g2c = L("graph", "custB"), c2o = L("custB", "ordB"), o2p = L("ordB", "parB");
  const base = { boss, agent, onto, tools, guard, graph, sys };
  const scene = (over, links, flows) => ({ ents: Object.assign({}, base, over || {}), links: Object.assign({ ask, s2g }, links || {}), flows: flows || [] });
  return {
    title: "One question, answered through the graph",
    summary: "A manager asks which business customers had a late parcel in March and what it cost. The AI agent names the things in the question and follows links in the knowledge graph. It applies the agreed meaning of late and answers with its evidence.",
    plain: "a manager asks the AI agent which business customers had a late parcel in March and what it cost. This walk follows the question through the ontology. It names the things in it, follows the links in the graph, applies the agreed meaning of late, and answers with the evidence attached.",
    reallife: "A good librarian asked a hard question. They look up which catalogue the question belongs to and follow the cross-references shelf by shelf. Then they hand you the answer, with the books it came from.",
    startby: "Press Next to follow the question from the manager to the answer. Watch the bars fill as the agent follows each link, then shrink to the late ones. Arrow keys work too.",
    terms: [
      ["AI", "artificial intelligence: software that does tasks that need judgement, such as answering questions"],
      ["AI agent", "an AI program that answers questions and can take actions using tools"],
      ["language model", "the AI that reads and writes text; on its own it knows nothing about your company"],
      ["ontology", "the shared description of the business's things, links and rules"],
      ["class", "a kind of thing, such as Business customer or Parcel"],
      ["definition", "one agreed sentence saying exactly what a word means"],
      ["promised date", "the delivery date the customer was told at checkout"],
      ["checkout", "the moment an order is placed and paid for"],
      ["knowledge graph", "real things joined by real links, following the ontology"],
      ["source system", "a system the graph's facts come from, such as sales or billing"],
      ["tool", "a function the agent may call, such as find objects or follow a link"],
      ["typed tool", "a tool that only accepts the right kind of thing, such as a Customer, never a bare name"],
      ["object", "one real thing in the graph, such as one customer or one parcel"],
      ["link", "a connection between two objects, such as places or ships as"],
      ["permissions", "the rules saying who may see or change which objects"],
      ["access", "what a person is allowed to see"],
      ["graph retrieval", "answering by following links in a graph, not by searching text"],
      ["chunk search", "finding pieces of text that look similar to the question"],
      ["delay scan", "a warehouse scan saying a parcel is held up; not the same as arriving late"],
      ["refund", "money paid back to a customer"],
      ["grounding", "making the answer come from the company's own facts, not the model's guesses"],
      ["evidence", "the objects and links an answer was built from, shown with it"],
    ],
    metrics: [{ k: "objects", label: "Objects in play" }, { k: "late", label: "Late orders" }, { k: "cost", label: "Refunded" }, { k: "grounded", label: "Grounded" }],
    legend: [{ kind: "req", label: "a lookup or a result passing through" }, { kind: "bad", label: "a guess" }, { kind: "write", label: "a definition read from the ontology" }],
    goals: [
      { text: "Why the model alone cannot answer this", step: 1 },
      { text: "How the ontology turns words into things to look up", step: 2 },
      { text: "Why the agreed meaning of late changes the count", step: 6 },
      { text: "Why the answer carries its evidence", step: 7 },
    ],
    steps: [
      {
        short: "The question", chapter: "problem", title: "A question the model cannot answer alone",
        body: ["A manager types: which business customers had a <b>late parcel</b> in March, and what did it cost us?", "On its own, the language model has <b>never seen</b> Copperleaf's data. It would write a fluent answer with invented company names and a believable total."],
        callout: { kind: "warn", text: "A made-up answer about your own company reads exactly like a real one." },
        metrics: { objects: "0", late: "not known", cost: "not known", grounded: { v: "no", tone: "red" } },
        focus: ["boss", "agent"],
        scene: scene({ agent: tag(agent, "would have to guess", "red") }, {}, [{ route: ["ask"], kind: "req", label: "late in March?", rate: 0.4, speed: 40 }]),
      },
      {
        short: "Name the things", chapter: "technique", title: "The ontology names the things in the question",
        body: ["The agent reads the <b>ontology</b> first. Every word in the question becomes a class or a definition it can look up.", "Late is a <b>defined term</b>: an order whose last parcel arrived after the date promised at checkout. The agent does not get to choose its own meaning."],
        table: { head: ["Word in the question", "Becomes"], rows: [["business customers", "the class Business customer"], ["parcel", "the class Parcel"], ["late", "an order whose last parcel arrived after the promised date"], ["cost", "Refund objects linked to the order"]] },
        callout: { kind: "idea", text: "Every word in the question becomes a class, a link or a definition the agent can look up." },
        changes: ["+ Business customer, Order, Parcel, Refund", "+ late: last parcel after the promised date"],
        metrics: { objects: "0", late: "defined", cost: "not known", grounded: "starting" },
        focus: ["agent", "onto"],
        scene: scene({ onto: tag(onto, "4 classes, 1 definition", "green") }, { a2o }, [{ route: ["a2o"], kind: "write", rate: 0.5, speed: 40 }]),
      },
      {
        short: "Check access", chapter: "technique", title: "Permissions first",
        body: ["Before any lookup, the agent's tools check what this manager may see. The agent <b>inherits that access</b>.", "It cannot see more than the manager could by opening the screens herself."],
        table: { head: ["What", "The manager may see it"], rows: [["business customers", "yes"], ["orders", "yes"], ["refunds", "yes"], ["payment cards, personal phone numbers", "no"]] },
        callout: { kind: "tip", text: "The agent works with the asker's permissions, enforced by the tools, not by a polite instruction to the model." },
        metrics: { objects: "0", late: "defined", cost: "not known", grounded: "starting" },
        focus: ["agent", "tools", "guard"],
        scene: scene({ guard: tag(guard, "manager's access", "green") }, { a2t, t2p }, [{ route: ["a2t", "t2p"], kind: "req", rate: 0.5, speed: 40 }]),
      },
      {
        short: "Find", chapter: "technique", title: "Find the starting objects",
        body: ["The agent calls a <b>typed tool</b>: find every object of class Business customer. The graph returns <b>38</b>.", "No text search and no guessing at table names. The tool only accepts a class from the ontology, and only returns real objects."],
        callout: { kind: "tip", text: "Typed tools accept ontology classes, never free text, so the agent cannot ask for something that does not exist." },
        changes: ["+ 38 business customers"],
        metrics: { objects: "38", late: "defined", cost: "not known", grounded: { v: "yes", tone: "green" } },
        focus: ["tools", "graph", "custB"],
        scene: scene({ tools: tag(tools, "find Business customer", "blue"), custB: custB(38, "38") }, { a2t, t2g, g2c }, [{ route: ["a2t", "t2g", "g2c"], kind: "req", rate: 0.6, speed: 50 }]),
      },
      {
        short: "Follow links", chapter: "technique", title: "Follow the links, step by step",
        body: ["From the 38 customers the agent follows <b>places</b> to their March orders: 212. From the orders it follows <b>ships as</b> to their parcels: 260, because some orders went in more than one box.", "Each step is one link in the ontology. This is graph retrieval: following links, not searching for similar-looking text."],
        table: { head: ["From", "Link", "Gives"], rows: [["Business customer", "start", "38"], ["38 customers", "places", "212 March orders"], ["212 orders", "ships as", "260 parcels"]] },
        callout: { kind: "idea", text: "Multi-step questions are answered by walking links. Chunk search cannot join customers to orders to parcels." },
        changes: ["+ 212 March orders", "+ 260 parcels"],
        metrics: { objects: "510", late: "defined", cost: "not known", grounded: "yes" },
        focus: ["graph", "custB", "ordB", "parB"],
        scene: scene({ custB: custB(38, "38"), ordB: ordB(212, "212"), parB: parB(260, "260") }, { a2t, t2g, g2c, c2o, o2p }, [{ route: ["g2c", "c2o", "o2p"], kind: "req", rate: 0.7, speed: 50 }]),
      },
      {
        short: "Apply late", chapter: "insight", title: "Apply the agreed meaning of late",
        body: ["9 of the 260 parcels arrived after their promised date. But late is about <b>orders</b>: an order whose last parcel was late. That is <b>6 orders</b>, from 4 business customers.", "Counting parcels would have said 9. Counting delay scans from the warehouse would have said 14. The definition decides."],
        table: { head: ["Counting", "Gives"], rows: [["parcels after their promised date", "9"], ["orders whose last parcel was late", "6, the agreed meaning"], ["business customers with a late order", "4"], ["delay scans from the warehouse", "14, but these are not late"]] },
        callout: { kind: "warn", text: "The same data gives 6, 9 or 14 depending on what late means. The ontology fixes the meaning before the count." },
        changes: ["+ 6 late orders, 4 customers"],
        metrics: { objects: "510", late: { v: "6 orders", tone: "amber" }, cost: "not known", grounded: "yes" },
        focus: ["onto", "custB", "ordB", "parB"],
        scene: scene({ onto: tag(onto, "late = last parcel late", "amber"), custB: custB(4, "4 of 38", "amber"), ordB: ordB(6, "6 of 212", "amber"), parB: parB(9, "9 of 260", "amber") },
          { a2o, a2t, t2g, g2c, c2o, o2p }, [{ route: ["a2o"], kind: "write", rate: 0.5, speed: 40 }]),
      },
      {
        short: "Answer", chapter: "solution", title: "The answer, with its evidence",
        body: ["The agent follows one more link, from each late order to its Refund objects: <b>£410 refunded</b> across 4 orders. 2 late orders had no refund.", "The answer names the 4 customers and the total. It attaches the path it followed and links to the 6 orders, so the manager can <b>open and check</b> any of them."],
        table: { head: ["The answer", "With"], rows: [["4 business customers", "their names"], ["6 late orders", "a link to each one"], ["£410 refunded, across 4 orders", "the Refund objects"], ["2 late orders with no refund", "a link to each one"]] },
        callout: { kind: "tip", text: "An answer that carries its evidence can be checked in seconds. One that does not has to be trusted." },
        changes: ["+ £410 refunded, 2 late orders unrefunded"],
        metrics: { objects: "516", late: "6 orders", cost: { v: "£410", tone: "green" }, grounded: { v: "yes, with evidence", tone: "green" } },
        focus: ["boss", "agent", "tools"],
        scene: scene({ agent: tag(agent, "4 customers, £410", "green"), custB: custB(4, "4 of 38", "amber"), ordB: ordB(6, "£410 refunded", "amber"), parB: parB(9, "9 of 260", "amber") },
          { a2t, t2g, g2c, c2o, o2p, back }, [{ route: ["back"], kind: "req", label: "4 customers, £410", rate: 0.4, speed: 40 }]),
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["The model alone would have <b>guessed</b> a fluent answer about a company it has never seen.", "The <b>ontology</b> turned each word in the question into a class, a link or a definition.", "<b>Typed tools</b> worked within the asker's <b>permissions</b>.", "The agent <b>followed links</b> through the graph, then applied the agreed meaning of <b>late</b>.", "The answer came with its <b>evidence</b>: the path and the objects it was built from."],
        callout: { kind: "next", text: "Next, try the same questions with the model alone, chunk search and the graph, side by side." },
        metrics: { objects: "516", late: "6 orders", cost: "£410", grounded: "yes, with evidence" },
        frame: "all",
        scene: (p) => { p.links.a2o = a2o; p.links.t2p = t2p; p.flows = [{ route: ["a2t", "t2g", "g2c", "c2o", "o2p"], kind: "req", rate: 0.4, speed: 50 }, { route: ["back"], kind: "req", rate: 0.4, speed: 40 }]; return p; },
      },
    ],
    page: "ontology", pane: "onai",
  };
})();
