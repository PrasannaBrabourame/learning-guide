/* Walkthrough on the Start here tab: Copperleaf's sales, billing and warehouse systems give three customer
   counts. The team agrees a definition, writes it as an ontology, maps each system onto it, matches duplicate
   records, and gets one number that reports and the AI help agent both use. Numbers are illustrative. */
(window.WALKS = window.WALKS || {}).ontology = (function () {
  const board = { type: "person", x: -28, y: 0, label: "The board", tint: "sand" };
  const crm = { type: "db", x: -14, y: -13, label: "Sales (CRM)", tint: "blue" };
  const bill = { type: "db", x: -14, y: 0, label: "Billing", tint: "amber" };
  const wh = { type: "db", x: -14, y: 13, label: "Warehouse", tint: "orange" };
  const team = { type: "person", x: 2, y: -14, label: "Data team", tint: "sand" };
  const onto = { type: "block", x: 2, y: 0, label: "The ontology", glyph: "rules", tint: "teal", s: 0.95 };
  const match = { type: "block", x: 2, y: 13, label: "Record matching", glyph: "find", tint: "violet", s: 0.85 };
  const graph = { type: "db", x: 16, y: 0, label: "Knowledge graph", tint: "green" };
  const dash = { type: "device", x: 29, y: -9, label: "Dashboards" };
  const agent = { type: "model", x: 29, y: 9, label: "AI help agent", glyph: "agent", tint: "violet", s: 0.85 };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const tag = (e, text, tone) => Object.assign({}, e, { tags: [{ text, tone }] });
  const panel = (lines, title) => ({ type: "panel", x: -30, y: -8, dx: -30, dy: -20, title: title || "the customer count", lines });
  const b2c = L("board", "crm", { style: "dashed" }), b2b = L("board", "bill", { style: "dashed" }), b2w = L("board", "wh", { style: "dashed" });
  const t2o = L("team", "onto");
  const c2o = L("crm", "onto"), bl2o = L("bill", "onto"), w2o = L("wh", "onto");
  const o2m = L("onto", "match"), m2g = L("match", "graph"), o2g = L("onto", "graph");
  const g2d = L("graph", "dash"), g2a = L("graph", "agent");
  const base = { board, crm, bill, wh, team, onto, match, graph, dash, agent };
  const scene = (over, lines, title, links, flows) => ({ ents: Object.assign({}, base, over || {}, { sum: panel(lines, title) }), links: links || {}, flows: flows || [] });
  return {
    title: "Three systems, one meaning",
    summary: "Copperleaf's sales, billing and warehouse systems give three different customer counts. Follow the team as they agree a definition, write it as an ontology, map each system onto it, match duplicate records and get one number everyone can use.",
    plain: "the board asks how many customers Copperleaf has and gets three answers. This walk follows the fix: agree what a customer is, write it down as an ontology, map each system onto it, match the duplicate records, and see one number that every report, and the new AI help agent, can trust.",
    reallife: "Three branches of a family each keep a birthday list. One lists cousins by nickname, one by married name, one by house. Before the big party someone makes one list with one name per person.",
    startby: "Press Next to follow Copperleaf from three numbers to one. Arrow keys work too.",
    terms: [
      ["ontology", "a written, shared description of the things a business cares about, how they connect and the rules they follow"],
      ["CRM", "customer relationship management: the sales team's system for people they talk to"],
      ["billing system", "the system that sends invoices and takes payments"],
      ["warehouse system", "the system that picks, packs and ships parcels"],
      ["definition", "one agreed sentence saying exactly what counts and what does not"],
      ["mapping", "a note saying which column in a system means which thing in the ontology"],
      ["duplicate", "two records that describe the same real thing"],
      ["knowledge graph", "real things joined by real links, following the ontology"],
      ["agent", "an AI program that answers questions and can take actions using tools"],
      ["postcode", "the short code for an area of streets in an address"],
    ],
    metrics: [{ k: "answers", label: "Customer counts" }, { k: "defined", label: "Definition" }, { k: "mapped", label: "Systems mapped" }, { k: "count", label: "Customers" }],
    legend: [{ kind: "req", label: "a question or records passing through" }, { kind: "bad", label: "a conflicting answer" }, { kind: "write", label: "something written down" }],
    goals: [
      { text: "Why three honest systems give three numbers", step: 2 },
      { text: "Why the definition comes before any software", step: 3 },
      { text: "What mapping and record matching each fix", step: 6 },
      { text: "Why one shared meaning helps people and AI alike", step: 8 },
    ],
    steps: [
      {
        short: "Three numbers", chapter: "problem", title: "One question, three answers",
        body: ["The board asks a simple question: how many customers do we have? Sales says 1,240. Billing says 1,410. The warehouse says 1,980.", "The meeting spends an hour arguing about whose system is broken. None of them is."],
        callout: { kind: "warn", text: "When systems disagree on a number, the usual cause is that they disagree on a word." },
        metrics: { answers: { v: "3 different", tone: "red" }, defined: "no", mapped: "0 of 3", count: { v: "not known", tone: "amber" } },
        scene: scene({ crm: tag(crm, "1,240 clients", "red"), bill: tag(bill, "1,410 accounts", "red"), wh: tag(wh, "1,980 ship-tos", "red") }, ["sales       1,240", "billing     1,410", "warehouse   1,980", "agreed      none"], "the customer count", { b2c, b2b, b2w }, [{ route: ["b2c"], kind: "bad", rate: 0.5, speed: 60 }, { route: ["b2b"], kind: "bad", rate: 0.5, speed: 60 }, { route: ["b2w"], kind: "bad", rate: 0.5, speed: 60 }]),
      },
      {
        short: "Three meanings", chapter: "insight", title: "Each system counts a different thing",
        body: ["Sales counts clients: everyone the team has ever spoken to, 160 of whom never bought. Billing counts accounts: one per way of paying, so some people count twice. The warehouse counts ship-to addresses, so every gift adds one.", "Each number is right for the job that system does. The word customer just means three things."],
        callout: { kind: "idea", text: "The fix is not a better report. It is one agreed meaning that every system answers to." },
        metrics: { answers: "3 different", defined: { v: "3 meanings", tone: "amber" }, mapped: "0 of 3", count: "not known" },
        scene: scene({ crm: tag(crm, "client = spoken to", "amber"), bill: tag(bill, "account = way of paying", "amber"), wh: tag(wh, "ship-to = address", "amber") }, ["client    spoken to by sales", "account   one per way of paying", "ship-to   one per address"], "what each one counts", { b2c, b2b, b2w }),
      },
      {
        short: "Agree it", chapter: "technique", title: "Agree the definition first",
        body: ["The data team gets sales, finance and the warehouse into one room with a single question: what is a customer, for the board's purpose?", "They agree: a person or business that has placed at least one paid order, counted once however many systems know them."],
        callout: { kind: "tip", text: "Start from the question the business asks. The definition is a decision by people, not something software discovers." },
        changes: ["+ Customer: at least one paid order, counted once"],
        metrics: { answers: "3 different", defined: { v: "agreed", tone: "green" }, mapped: "0 of 3", count: "not known" },
        scene: scene({ team: tag(team, "one definition", "green") }, ["Customer:", " a person or business", " with at least one paid", " order, counted once"], "the agreed definition", { t2o }, [{ route: ["t2o"], kind: "write", rate: 0.5, speed: 60 }]),
      },
      {
        short: "Write it down", chapter: "technique", title: "Write it as an ontology",
        body: ["The definition goes into the ontology with its neighbours: Customer places Order; Order ships as Parcel; Parcel goes to Address. A rule says each order has exactly one customer.", "Client, account and ship-to are recorded as other names that point to Customer and Address, so nobody's word is lost."],
        callout: { kind: "idea", text: "The ontology is a dictionary plus a rulebook, in a form both people and computers can read." },
        changes: ["+ 5 classes, 4 links, 1 rule", "+ client, account, ship-to kept as other names"],
        metrics: { answers: "3 different", defined: "agreed", mapped: "0 of 3", count: "not known" },
        scene: scene({ onto: tag(onto, "5 classes, 4 links", "green") }, ["Customer  places   Order", "Order     ships as Parcel", "Parcel    goes to  Address", "rule: 1 customer per order"], "the ontology", { t2o }),
      },
      {
        short: "Map", chapter: "technique", title: "Map each system onto the ontology",
        body: ["Each system's columns are pointed at the ontology. Sales full_name and billing holder both become Customer name; both email columns become Customer email.", "Two traps are caught: the warehouse recipient is the person a parcel goes to, often a gift, so it maps to Address, not Customer. And the card number is left out."],
        callout: { kind: "tip", text: "Map by meaning, not by column name. Two names can mean one thing; one name can mean something else." },
        changes: ["+ 3 systems mapped", "~ recipient goes to Address, not Customer", "- card number left out"],
        metrics: { answers: "3 different", defined: "agreed", mapped: { v: "3 of 3", tone: "green" }, count: "not known" },
        scene: scene({ onto: tag(onto, "3 systems mapped", "green") }, ["full_name, holder   Customer name", "email, email_addr   Customer email", "recipient           Address", "card_last4          left out"], "the mappings", { c2o, bl2o, w2o }, [{ route: ["c2o"], kind: "req", rate: 0.6, speed: 70 }, { route: ["bl2o"], kind: "req", rate: 0.6, speed: 70 }, { route: ["w2o"], kind: "req", rate: 0.6, speed: 70 }]),
      },
      {
        short: "Match", chapter: "technique", title: "Match the records that are one person",
        body: ["The three systems hold 4,630 records. The 160 sales contacts who never bought are dropped by the definition; many of the rest are the same person in two or three systems. Matching joins them on strong signals: the same email or the same phone.", "Names alone are not trusted: there are two Asha Raos, in Leeds and in Manchester. Neither is a shared postcode: housemates share one."],
        callout: { kind: "warn", text: "A wrong merge is worse than a missed one: it hands one person's history to another." },
        changes: ["+ matched on email and phone", "- 160 non-buyers dropped", "- 3,290 duplicate records joined"],
        metrics: { answers: "3 different", defined: "agreed", mapped: "3 of 3", count: { v: "matching", tone: "amber" } },
        scene: scene({ match: tag(match, "4,630 records to 1,180", "green") }, ["records in    4,630", "never bought    160", "matched on    email, phone", "customers     1,180", "false merges  0 in the sample"], "record matching", { o2m, m2g }, [{ route: ["o2m", "m2g"], kind: "req", rate: 0.8, speed: 70 }]),
      },
      {
        short: "One number", chapter: "solution", title: "One number, with its definition",
        body: ["The knowledge graph now holds 1,180 Customer objects, each linked to its orders, parcels and addresses, each with a trail back to the source records.", "The board gets one number, and the definition is printed beside it. The old numbers are not wrong; they now have their own names: clients, accounts, addresses."],
        callout: { kind: "idea", text: "A number people trust is a number whose definition they can read." },
        metrics: { answers: { v: "1", tone: "green" }, defined: "agreed", mapped: "3 of 3", count: { v: "1,180", tone: "green" } },
        scene: scene({ graph: tag(graph, "1,180 customers", "green"), board: tag(board, "one number", "green") }, ["customers   1,180", "clients     1,240 (still useful)", "accounts    1,410", "addresses   1,980"], "the answer", { o2g, m2g, g2d }, [{ route: ["g2d"], kind: "req", rate: 0.6, speed: 70 }]),
      },
      {
        short: "Everyone uses it", chapter: "solution", title: "Dashboards and the AI agent read the same meaning",
        body: ["Every dashboard now counts Customer objects, so they agree. The new AI help agent is given the ontology too: asked how many customers there are, it answers 1,180 and quotes the definition instead of guessing.", "When the warehouse adds a new system next year, it is mapped onto the same ontology, not onto each report."],
        callout: { kind: "tip", text: "Map each system once, to the ontology, instead of to every report and every tool." },
        changes: ["+ dashboards read Customer", "+ the agent answers from the graph"],
        metrics: { answers: "1", defined: "agreed", mapped: "3 of 3", count: "1,180" },
        scene: scene({ dash: tag(dash, "1,180", "green"), agent: tag(agent, "1,180, with the definition", "green") }, ["dashboard   1,180", "AI agent    1,180", "new system  mapped once"], "everyone agrees", { o2g, g2d, g2a }, [{ route: ["g2d"], kind: "req", rate: 0.6, speed: 70 }, { route: ["g2a"], kind: "req", rate: 0.6, speed: 70 }]),
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Three systems gave <b>three honest numbers</b> because one word meant three things.", "People <b>agreed a definition</b> first, from the board's question.", "The <b>ontology</b> wrote it down with its links and rules, keeping the old words as other names.", "Each system was <b>mapped by meaning</b>, and duplicate records <b>matched</b> on strong signals.", "One number, one definition, used by <b>dashboards and the AI agent</b> alike."],
        callout: { kind: "next", text: "The next tab climbs the ladder from a word list to a knowledge graph, one rung at a time." },
        metrics: { answers: "1", defined: "agreed", mapped: "3 of 3", count: "1,180" },
      },
    ],
    page: "ontology", pane: "onstart",
  };
})();
