/* Walkthrough on the Start here tab: Copperleaf's sales, billing and warehouse systems give three customer
   counts. The team agrees a definition, writes it as an ontology, maps each system onto it, matches duplicate
   records, and gets one number that reports and the AI help agent both use. Numbers are illustrative.
   Amounts are drawn as bars: the three answers beside the board, the records before and after matching, and
   the one number the board gets back. */
(window.WALKS = window.WALKS || {}).ontology = (function () {
  /* the board on the left, then each system's answer, then the systems, then the ontology and what it feeds */
  const board = { type: "person", x: -16, y: 16, s: 1.3, label: "The board", tint: "sand" };
  const crm = { type: "db", x: -16.5, y: 1.5, s: 0.85, label: "Sales (CRM)", tint: "blue" };
  const bill = { type: "db", x: -9, y: 9, s: 0.85, label: "Billing", tint: "amber" };
  const wh = { type: "db", x: -1.5, y: 16.5, s: 0.85, label: "Warehouse", tint: "orange" };
  /* each system's customer count, as a height out of the largest, 1,980 */
  const count = (x, y, v, text, tint) => ({ type: "bar", x, y, s: 0.8, h: 44, v, max: 1980, tint, tags: [{ text, tone: tint === "red" ? "red" : "" }] });
  const counts = (tint, words) => ({ crmN: count(-20, 5, 1240, words ? "1,240 clients" : "1,240", tint), billN: count(-12.5, 12.5, 1410, words ? "1,410 accounts" : "1,410", tint), whN: count(-5, 20, 1980, words ? "1,980 ship-tos" : "1,980", tint) });
  const team = { type: "person", x: -10, y: -6, s: 1.3, label: "Data team", tint: "sand" };
  const onto = { type: "block", x: -2, y: 2, label: "The ontology", glyph: "rules", tint: "teal", s: 0.95 };
  const match = { type: "block", x: 6, y: 10, label: "Record matching", glyph: "find", tint: "violet", s: 0.85 };
  const recIn = { type: "bar", x: 12, y: 8, s: 0.8, h: 56, v: 4630, max: 4630, tint: "amber", tags: [{ text: "4,630 records" }] };
  const recOut = { type: "bar", x: 15, y: 5, s: 0.8, h: 56, v: 1180, max: 4630, ghost: true, tint: "green", tags: [{ text: "1,180 customers", tone: "green" }] };
  const graph = { type: "db", x: 5, y: -5, label: "Knowledge graph", tint: "green" };
  const custN = count(-12.5, 12.5, 1180, "1,180", "green");
  const dash = { type: "device", x: 7.5, y: -16.5, label: "Dashboards" };
  const agent = { type: "model", x: 16.5, y: -7.5, label: "AI help agent", glyph: "agent", tint: "violet", s: 0.85 };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const tag = (e, text, tone) => Object.assign({}, e, { tags: [{ text, tone }] });
  const answers = { n1: L("crm", "crmN"), n2: L("bill", "billN"), n3: L("wh", "whN") };
  const t2o = L("team", "onto");
  const c2o = L("crm", "onto"), bl2o = L("bill", "onto"), w2o = L("wh", "onto");
  const o2m = L("onto", "match"), m2g = L("match", "graph"), o2g = L("onto", "graph");
  const g2d = L("graph", "dash"), g2a = L("graph", "agent");
  const sys = { board, crm, bill, wh };
  return {
    title: "Three systems, one meaning",
    summary: "Copperleaf's sales, billing and warehouse systems give three different customer counts. The team agrees a definition and writes it as an ontology. Then they map each system onto it, match duplicate records and get one number everyone can use.",
    plain: "the board asks how many customers Copperleaf has and gets three answers. This walk follows the fix: agree what a customer is and write it down as an ontology. Then map each system onto it, match the duplicate records, and see one number. Every report, and the new AI help agent, can trust it.",
    reallife: "Three branches of a family each keep a birthday list. One lists cousins by nickname, one by married name, one by house. Before the big party someone makes one list with one name per person and notes the nicknames beside it. Now the invitations add up.",
    startby: "Press Next to follow Copperleaf from three numbers to one. Watch three bars of different heights become one. Arrow keys work too.",
    terms: [
      ["ontology", "a written, shared description of the things a business cares about, how they connect and the rules they follow, readable by people and computers"],
      ["the board", "the small group of directors who run the company"],
      ["CRM", "customer relationship management: the sales team's system for people they talk to"],
      ["billing system", "the system that sends invoices and takes payments"],
      ["warehouse system", "the system that picks, packs and ships parcels"],
      ["client", "sales' word: anyone the sales team has spoken to"],
      ["account", "billing's word: one per way of paying"],
      ["ship-to", "the warehouse's word: one per delivery address"],
      ["definition", "one agreed sentence saying exactly what counts and what does not"],
      ["data team", "the people who look after the company's data and reports"],
      ["class", "a kind of thing, such as Customer"],
      ["rule", "a limit the data must follow, such as one customer per order"],
      ["mapping", "a note saying which column in a system means which thing in the ontology"],
      ["column", "one named field in a system's table, such as email"],
      ["record", "one row about one thing in one system"],
      ["duplicate", "two records that describe the same real thing"],
      ["record matching", "finding the records that describe one real person, and joining them"],
      ["false merge", "two different people joined into one by mistake"],
      ["sample", "a small set of results checked by hand"],
      ["knowledge graph", "real things joined by real links, following the ontology"],
      ["dashboard", "a screen of charts and numbers that people check"],
      ["AI", "artificial intelligence: software that does tasks that need judgement, such as answering questions"],
      ["AI agent", "an AI program that answers questions and can take actions using tools"],
      ["AI help agent", "Copperleaf's new AI assistant, which answers questions from the company's own data"],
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
        body: ["The board asks a simple question: <b>how many customers</b> do we have? Sales says 1,240. Billing says 1,410. The warehouse says 1,980.", "The meeting spends an hour arguing about whose system is broken. <b>None of them is.</b>"],
        table: { head: ["System", "Answer", "It counts"], rows: [["Sales (CRM)", "1,240", "clients"], ["Billing", "1,410", "accounts"], ["Warehouse", "1,980", "ship-tos"]] },
        callout: { kind: "warn", text: "When systems disagree on a number, the usual cause is that they disagree on a word." },
        metrics: { answers: { v: "3 different", tone: "red" }, defined: "no", mapped: "0 of 3", count: { v: "not known", tone: "amber" } },
        scene: { ents: Object.assign({}, sys, { board: tag(board, "how many customers?", "") }, counts("red")), links: answers,
          flows: [{ route: ["n1"], kind: "bad", rate: 0.5, speed: 40 }, { route: ["n2"], kind: "bad", rate: 0.5, speed: 40 }, { route: ["n3"], kind: "bad", rate: 0.5, speed: 40 }] },
      },
      {
        short: "Three meanings", chapter: "insight", title: "Each system counts a different thing",
        body: ["Sales counts <b>clients</b>: everyone the team has ever spoken to, 160 of whom never bought. Billing counts <b>accounts</b>: one per way of paying, so some people count twice.", "The warehouse counts <b>ship-to</b> addresses, so every gift adds one. Each number is right for its job. The word customer just means three things."],
        table: { head: ["Word", "What it counts"], rows: [["client", "everyone sales has spoken to; 160 never bought"], ["account", "one per way of paying, so some people count twice"], ["ship-to", "one per address, so every gift adds one"]] },
        callout: { kind: "idea", text: "The fix is not a better report. It is one agreed meaning that every system answers to." },
        changes: ["~ Each count gets its real name"],
        metrics: { answers: "3 different", defined: { v: "3 meanings", tone: "amber" }, mapped: "0 of 3", count: "not known" },
        focus: ["crmN", "billN", "whN"],
        scene: { ents: Object.assign({}, sys, counts("amber", true)), links: answers, flows: [] },
      },
      {
        short: "Agree it", chapter: "technique", title: "Agree the definition first",
        body: ["The data team gets sales, finance and the warehouse into one room. One question: what is a customer, for the board's purpose?", "They agree: <b>a person or business</b> that has placed at least one <b>paid order</b>, counted once however many systems know them."],
        callout: { kind: "tip", text: "Start from the question the business asks. The definition is a decision by people, not something software discovers." },
        changes: ["- The three competing bars", "+ Customer: at least one paid order, counted once"],
        metrics: { answers: "3 different", defined: { v: "agreed", tone: "green" }, mapped: "0 of 3", count: "not known" },
        focus: ["team", "onto"],
        scene: { ents: Object.assign({}, sys, { team: tag(team, "one definition", "green"), onto }), links: { t2o }, flows: [{ route: ["t2o"], kind: "write", rate: 0.5, speed: 40 }] },
      },
      {
        short: "Write it down", chapter: "technique", title: "Write it as an ontology",
        body: ["The definition goes into the <b>ontology</b> with its neighbours, and a rule: each order has exactly one customer.", "Client, account and ship-to are kept as <b>other names</b> that point to Customer and Address, so nobody's word is lost."],
        table: { head: ["From", "Link", "To"], rows: [["Customer", "places", "Order"], ["Order", "ships as", "Parcel"], ["Parcel", "goes to", "Address"], ["Rule", "each order has", "exactly 1 customer"]] },
        callout: { kind: "idea", text: "The ontology is a dictionary plus a rulebook, in a form both people and computers can read." },
        changes: ["+ 5 classes, 4 links, 1 rule", "+ client, account, ship-to kept as other names"],
        metrics: { answers: "3 different", defined: "agreed", mapped: "0 of 3", count: "not known" },
        focus: ["onto", "team"],
        scene: (p) => { p.ents.onto = tag(onto, "5 classes, 4 links, 1 rule", "green"); p.ents.team = team; p.flows = [{ route: ["t2o"], kind: "write", rate: 0.35, speed: 40 }]; return p; },
      },
      {
        short: "Map", chapter: "technique", title: "Map each system onto the ontology",
        body: ["Each system's columns are pointed at the ontology. Sales full_name and billing holder both become Customer name; both email columns become <b>Customer email</b>.", "Two traps are caught. The warehouse recipient is often a gift, so it maps to <b>Address</b>, not Customer. And the card number is left out."],
        table: { head: ["Column", "Becomes"], rows: [["full_name, holder", "Customer name"], ["email, email_addr", "Customer email"], ["recipient", "Address"], ["card_last4", "left out"]] },
        callout: { kind: "tip", text: "Map by meaning, not by column name. Two names can mean one thing; one name can mean something else." },
        changes: ["+ 3 systems mapped", "~ recipient goes to Address, not Customer", "- card number left out"],
        metrics: { answers: "3 different", defined: "agreed", mapped: { v: "3 of 3", tone: "green" }, count: "not known" },
        focus: ["crm", "bill", "wh", "onto"],
        scene: (p) => { p.ents.onto = tag(onto, "3 systems mapped", "green"); delete p.ents.team; p.links = { c2o, bl2o, w2o };
          p.flows = [{ route: ["c2o"], kind: "req", rate: 0.6, speed: 50 }, { route: ["bl2o"], kind: "req", rate: 0.6, speed: 50 }, { route: ["w2o"], kind: "req", rate: 0.6, speed: 50 }]; return p; },
      },
      {
        short: "Match", chapter: "technique", title: "Match the records that are one person",
        body: ["The three systems hold <b>4,630 records</b>. The 160 sales contacts who never bought are dropped by the definition. Many of the rest are one person in two or three systems.", "Matching joins them on strong signals: the same email or the same phone. Names alone are not trusted: there are two Asha Raos, in Leeds and Manchester. Nor is a shared <b>postcode</b>: housemates share one."],
        table: { head: ["Records", "Count"], rows: [["records in", "4,630"], ["never bought, dropped", "160"], ["duplicates joined, on email and phone", "3,290"], ["customers", "1,180"], ["false merges", "0 in the sample"]] },
        callout: { kind: "warn", text: "A wrong merge is worse than a missed one: it hands one person's history to another." },
        changes: ["+ matched on email and phone", "- 160 non-buyers dropped", "- 3,290 duplicate records joined"],
        metrics: { answers: "3 different", defined: "agreed", mapped: "3 of 3", count: { v: "matching", tone: "amber" } },
        focus: ["onto", "match", "recIn", "recOut"],
        scene: (p) => { p.ents.onto = onto; p.ents.match = match; p.ents.recIn = recIn; p.ents.recOut = recOut; p.links.o2m = o2m;
          p.flows = [{ route: ["o2m"], kind: "req", rate: 0.8, speed: 50 }]; return p; },
      },
      {
        short: "One number", chapter: "solution", title: "One number, with its definition",
        body: ["The knowledge graph now holds <b>1,180 Customer objects</b>. Each is linked to its orders, parcels and addresses, with a trail back to the source records.", "The board gets <b>one number</b>, with the definition printed beside it. The old numbers are not wrong; they now have their own names: clients, accounts, addresses."],
        table: { head: ["Number", "What it is now"], rows: [["1,180", "customers, by the agreed definition"], ["1,240", "clients: still useful to sales"], ["1,410", "accounts"], ["1,980", "addresses"]] },
        callout: { kind: "idea", text: "A number people trust is a number whose definition they can read." },
        changes: ["+ 1,180 Customer objects in the graph", "+ one bar for the board, with its definition"],
        metrics: { answers: { v: "1", tone: "green" }, defined: "agreed", mapped: "3 of 3", count: { v: "1,180", tone: "green" } },
        focus: ["board", "custN", "graph"],
        scene: (p) => { delete p.ents.recIn; delete p.ents.recOut; p.ents.match = match; p.ents.graph = tag(graph, "1,180 customers", "green"); p.ents.board = tag(board, "one number", "green"); p.ents.custN = custN;
          p.links.m2g = m2g; p.links.o2g = o2g; p.flows = [{ route: ["m2g"], kind: "write", rate: 0.6, speed: 50 }]; return p; },
      },
      {
        short: "Everyone uses it", chapter: "solution", title: "Dashboards and the AI agent read the same meaning",
        body: ["Every dashboard now counts Customer objects, so they agree. The new AI help agent is given the ontology too.", "Asked how many customers there are, it answers <b>1,180</b> and quotes the definition instead of guessing. A new warehouse system next year is <b>mapped once</b>, onto the same ontology."],
        table: { head: ["Who reads it", "What they get"], rows: [["Dashboards", "1,180"], ["AI help agent", "1,180, with the definition"], ["A new system next year", "mapped once, to the ontology, not to each report"]] },
        callout: { kind: "tip", text: "Map each system once, to the ontology, instead of to every report and every tool." },
        changes: ["+ dashboards read Customer", "+ the agent answers from the graph"],
        metrics: { answers: "1", defined: "agreed", mapped: "3 of 3", count: "1,180" },
        focus: ["graph", "dash", "agent"],
        scene: (p) => { p.ents.dash = tag(dash, "1,180", "green"); p.ents.agent = tag(agent, "1,180, with the definition", "green"); p.links.g2d = g2d; p.links.g2a = g2a;
          p.flows = [{ route: ["g2d"], kind: "req", rate: 0.6, speed: 50 }, { route: ["g2a"], kind: "req", rate: 0.6, speed: 50 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Three systems gave <b>three honest numbers</b> because one word meant three things.", "People <b>agreed a definition</b> first, from the board's question.", "The <b>ontology</b> wrote it down with its links and rules, keeping the old words as other names.", "Each system was <b>mapped by meaning</b>, and duplicate records <b>matched</b> on strong signals.", "One number, one definition, used by <b>dashboards and the AI agent</b> alike."],
        callout: { kind: "next", text: "The next tab climbs the ladder from a word list to a knowledge graph, one rung at a time." },
        metrics: { answers: "1", defined: "agreed", mapped: "3 of 3", count: "1,180" },
        frame: "all",
        scene: (p) => { p.links.c2o = c2o; p.links.bl2o = bl2o; p.links.w2o = w2o; p.links.o2m = o2m;
          p.flows = [{ route: ["c2o"], kind: "req", rate: 0.4, speed: 50 }, { route: ["m2g"], kind: "write", rate: 0.4, speed: 50 }, { route: ["g2d"], kind: "req", rate: 0.4, speed: 50 }, { route: ["g2a"], kind: "req", rate: 0.4, speed: 50 }]; return p; },
      },
    ],
    page: "ontology", pane: "onstart",
  };
})();
