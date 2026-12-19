/* Walkthrough on the Ontology meets AI tab: a manager asks the AI agent which business customers had a late
   parcel in March and what it cost. The agent names the things in the question with the ontology, follows
   links in the knowledge graph, applies the agreed meaning of late, and answers with evidence. Illustrative numbers. */
(window.WALKS = window.WALKS || {})["ontology-ask"] = (function () {
  const boss = { type: "person", x: -28, y: 0, label: "A manager", tint: "sand" };
  const agent = { type: "model", x: -14, y: 0, label: "AI agent", glyph: "agent", tint: "violet", s: 0.9 };
  const onto = { type: "block", x: 0, y: -13, label: "The ontology", glyph: "rules", tint: "teal", s: 0.85 };
  const tools = { type: "block", x: 0, y: 2, label: "Graph tools", glyph: "tool", tint: "blue", s: 0.85 };
  const guard = { type: "block", x: 0, y: 15, label: "Permissions", glyph: "gate", tint: "slate", s: 0.8 };
  const graph = { type: "db", x: 15, y: 2, label: "Knowledge graph", tint: "green" };
  const sys = { type: "db", x: 29, y: 2, label: "Source systems", tint: "amber" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const tag = (e, text, tone) => Object.assign({}, e, { tags: [{ text, tone }] });
  const panel = (lines, title) => ({ type: "panel", x: -30, y: -8, dx: -30, dy: -20, title: title || "the agent's notes", lines });
  const ask = L("boss", "agent", { style: "dashed" });
  const a2o = L("agent", "onto"), a2t = L("agent", "tools"), t2g = L("tools", "graph"), t2p = L("tools", "guard");
  const s2g = L("sys", "graph", { style: "dashed" }), back = L("agent", "boss");
  const base = { boss, agent, onto, tools, guard, graph, sys };
  const scene = (over, lines, title, links, flows) => ({ ents: Object.assign({}, base, over || {}, { sum: panel(lines, title) }), links: links || { ask, s2g }, flows: flows || [] });
  return {
    title: "One question, answered through the graph",
    summary: "A manager asks which business customers had a late parcel in March and what it cost. Follow the AI agent as it names the things in the question, follows links in the knowledge graph, applies the agreed meaning of late and answers with its evidence.",
    plain: "a manager asks the AI agent which business customers had a late parcel in March and what it cost. This walk follows the question through the ontology: naming the things in it, following the links in the graph, applying the agreed meaning of late, and answering with the evidence attached.",
    reallife: "A good librarian asked a hard question. They look up which catalogue the question belongs to, follow the cross-references shelf by shelf, and hand you the answer with the books it came from.",
    startby: "Press Next to follow the question from the manager to the answer. Arrow keys work too.",
    terms: [
      ["agent", "an AI program that answers questions and can take actions using tools"],
      ["ontology", "the shared description of the business's things, links and rules"],
      ["knowledge graph", "real things joined by real links, following the ontology"],
      ["tool", "a function the agent may call, such as find objects or follow a link"],
      ["typed tool", "a tool that only accepts the right kind of thing, such as a Customer, never a bare name"],
      ["object", "one real thing in the graph, such as one customer or one parcel"],
      ["link", "a connection between two objects, such as places or ships as"],
      ["permissions", "the rules saying who may see or change which objects"],
      ["grounding", "making the answer come from the company's own facts, not the model's guesses"],
      ["evidence", "the objects and links an answer was built from, shown with it"],
    ],
    metrics: [{ k: "objects", label: "Objects in play" }, { k: "late", label: "Late orders" }, { k: "cost", label: "Refunded" }, { k: "grounded", label: "Grounded" }],
    legend: [{ kind: "req", label: "a lookup or a result passing through" }, { kind: "bad", label: "a guess" }, { kind: "write", label: "a definition read from the ontology" }],
    goals: [
      { text: "Why the model alone cannot answer this", step: 1 },
      { text: "How the ontology turns words into things to look up", step: 2 },
      { text: "Why the agreed meaning of late changes the count", step: 5 },
      { text: "Why the answer carries its evidence", step: 7 },
    ],
    steps: [
      {
        short: "The question", chapter: "problem", title: "A question the model cannot answer alone",
        body: ["A manager types: which business customers had a late parcel in March, and what did it cost us?", "On its own, the language model has never seen Copperleaf's data. It would write a fluent answer with invented company names and a believable total."],
        callout: { kind: "warn", text: "A made-up answer about your own company reads exactly like a real one." },
        metrics: { objects: "0", late: "not known", cost: "not known", grounded: { v: "no", tone: "red" } },
        scene: scene({ agent: tag(agent, "would have to guess", "red") }, ["business customers?", "late?", "in March?", "cost?"], "the question", { ask, s2g }, [{ route: ["ask"], kind: "req", rate: 0.5, speed: 60 }]),
      },
      {
        short: "Name the things", chapter: "technique", title: "The ontology names the things in the question",
        body: ["The agent reads the ontology first. Business customers is the class Business customer. Parcel is the class Parcel. Cost means Refund objects linked to the order.", "Late is a defined term: an order whose last parcel arrived after the date promised at checkout. The agent does not get to choose its own meaning."],
        callout: { kind: "idea", text: "Every word in the question becomes a class, a link or a definition the agent can look up." },
        changes: ["+ Business customer, Order, Parcel, Refund", "+ late: last parcel after the promised date"],
        metrics: { objects: "0", late: "defined", cost: "not known", grounded: "starting" },
        scene: scene({ onto: tag(onto, "4 classes, 1 definition", "green") }, ["business customers  Business customer", "parcel              Parcel", "late                last parcel late", "cost                Refund"], "words to things", { ask, a2o, s2g }, [{ route: ["a2o"], kind: "write", rate: 0.5, speed: 60 }]),
      },
      {
        short: "Check access", chapter: "technique", title: "Permissions first",
        body: ["Before any lookup, the agent's tools check what this manager may see. The manager may see business customers, orders and refunds, not payment cards or personal phone numbers.", "The agent inherits that access. It cannot see more than the manager could by opening the screens herself."],
        callout: { kind: "tip", text: "The agent works with the asker's permissions, enforced by the tools, not by a polite instruction to the model." },
        metrics: { objects: "0", late: "defined", cost: "not known", grounded: "starting" },
        scene: scene({ guard: tag(guard, "manager's access", "green") }, ["customers   yes", "orders      yes", "refunds     yes", "card data   no"], "what the manager may see", { ask, a2t, t2p, s2g }, [{ route: ["a2t", "t2p"], kind: "req", rate: 0.5, speed: 60 }]),
      },
      {
        short: "Find", chapter: "technique", title: "Find the starting objects",
        body: ["The agent calls a typed tool: find every object of class Business customer. The graph returns 38.", "No text search and no guessing at table names: the tool only accepts a class from the ontology and only returns real objects."],
        callout: { kind: "tip", text: "Typed tools accept ontology classes, never free text, so the agent cannot ask for something that does not exist." },
        changes: ["+ 38 business customers"],
        metrics: { objects: "38", late: "defined", cost: "not known", grounded: { v: "yes", tone: "green" } },
        scene: scene({ tools: tag(tools, "find Business customer", "blue"), graph: tag(graph, "38 found", "green") }, ["find(Business customer)", "  38 objects"], "the first lookup", { ask, a2t, t2g, s2g }, [{ route: ["a2t", "t2g"], kind: "req", rate: 0.7, speed: 70 }]),
      },
      {
        short: "Follow links", chapter: "technique", title: "Follow the links, step by step",
        body: ["From the 38 customers the agent follows places to their March orders: 212. From the orders it follows ships as to their parcels: 260, because some orders went in more than one box.", "Each step is one link in the ontology. This is graph retrieval: following links, not searching for similar-looking text."],
        callout: { kind: "idea", text: "Multi-step questions are answered by walking links. Chunk search cannot join customers to orders to parcels." },
        changes: ["+ 212 March orders", "+ 260 parcels"],
        metrics: { objects: "510", late: "defined", cost: "not known", grounded: "yes" },
        scene: scene({ graph: tag(graph, "38 to 212 to 260", "green") }, ["Business customer  38", " places   orders  212", " ships as parcels 260"], "the path through the graph", { ask, a2t, t2g, s2g }, [{ route: ["a2t", "t2g"], kind: "req", rate: 0.9, speed: 80 }]),
      },
      {
        short: "Apply late", chapter: "insight", title: "Apply the agreed meaning of late",
        body: ["9 of the 260 parcels arrived after their promised date. But late is about orders: an order whose last parcel was late. That is 6 orders, from 4 business customers.", "Counting parcels would have said 9. Counting delay scans from the warehouse would have said 14. The definition decides."],
        callout: { kind: "warn", text: "The same data gives 6, 9 or 14 depending on what late means. The ontology fixes the meaning before the count." },
        changes: ["+ 6 late orders, 4 customers"],
        metrics: { objects: "510", late: { v: "6 orders", tone: "amber" }, cost: "not known", grounded: "yes" },
        scene: scene({ onto: tag(onto, "late = last parcel late", "amber"), graph: tag(graph, "6 late orders", "amber") }, ["late parcels       9", "late orders        6", "customers          4", "delay scans       14 (not late)"], "applying the definition", { ask, a2o, a2t, t2g, s2g }, [{ route: ["a2o"], kind: "write", rate: 0.5, speed: 60 }]),
      },
      {
        short: "Answer", chapter: "solution", title: "The answer, with its evidence",
        body: ["The agent follows one more link, from each late order to its Refund objects: £410 refunded across 4 orders; 2 late orders had no refund.", "The answer names the 4 customers and the total, and attaches the path it followed and links to the 6 orders, so the manager can open any of them and check."],
        callout: { kind: "tip", text: "An answer that carries its evidence can be checked in seconds. One that does not has to be trusted." },
        changes: ["+ £410 refunded, 2 late orders unrefunded"],
        metrics: { objects: "516", late: "6 orders", cost: { v: "£410", tone: "green" }, grounded: { v: "yes, with evidence", tone: "green" } },
        scene: scene({ agent: tag(agent, "4 customers, £410", "green") }, ["4 business customers", "6 late orders", "£410 refunded", "evidence: 6 order links"], "the answer", { ask, a2t, t2g, back, s2g }, [{ route: ["back"], kind: "req", rate: 0.6, speed: 70 }]),
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["The model alone would have <b>guessed</b> a fluent answer about a company it has never seen.", "The <b>ontology</b> turned each word in the question into a class, a link or a definition.", "<b>Typed tools</b> worked within the asker's <b>permissions</b>.", "The agent <b>followed links</b> through the graph, then applied the agreed meaning of <b>late</b>.", "The answer came with its <b>evidence</b>: the path and the objects it was built from."],
        callout: { kind: "next", text: "Next, try the same questions with the model alone, chunk search and the graph, side by side." },
        metrics: { objects: "516", late: "6 orders", cost: "£410", grounded: "yes, with evidence" },
      },
    ],
    page: "ontology", pane: "onai",
  };
})();
