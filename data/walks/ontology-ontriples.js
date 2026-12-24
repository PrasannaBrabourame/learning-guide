/* Walkthrough on the Triples and graphs tab: two facts drawn as arrows between dots, identifiers that never clash,
   the orders row for order 1001 cut into triples, billing's row joining the same dot, a question asked as a
   pattern with blanks and matched one line at a time, and the same fact stored as RDF and as a property graph.
   Every fact, identifier and count is the tab's own: 6 triples from the row, 2 new from billing, 20 facts in the
   graph, 4 then 4 then 2 ways to fill the blanks, 5 pieces against 1. */
(window.WALKS = window.WALKS || {})["ontology-ontriples"] = (function () {
  const hub = { type: "block", x: 0, y: 0, s: 1.3, label: "Order 1001", tint: "blue" };
  const asha = { type: "person", x: -9, y: 7, s: 1.35, label: "Asha Rao", tint: "sand" };
  const p77 = { type: "block", x: 6, y: -10, s: 0.8, label: "Parcel P-77", tint: "violet" };
  const cls = { type: "block", x: 6, y: -10, s: 0.8, label: "Order, the class", tint: "teal" };
  const rows = { type: "doc", x: 4, y: 10, s: 1.1, pile: 1, lines: 5, label: "Orders table: row 1001" };
  const bill = { type: "doc", x: -5, y: 17, s: 1.1, pile: 1, lines: 4, label: "Billing: order 1001", tint: "amber" };
  const inv = { type: "doc", x: -11, y: -9, s: 0.9, label: "invoice/INV-5521", tint: "amber" };
  /* one slot per triple about order/1001 from the two rows: blue from the orders table, amber from billing */
  const facts = (n, extra) => ({ type: "cells", x: 13, y: -3, n: 8, cols: 4, s: 1.25, label: "Triples about order/1001",
    fill: Array.from({ length: 8 }, (_, i) => (i < n ? "blue" : i < n + (extra || 0) ? "amber" : null)) });
  /* the question: three lines of a pattern, and the ways to fill its blanks */
  const LINES = ["?c places ?o", "?o ships as ?p", "?p arrived late"];
  const pattern = (k) => ({ type: "layers", x: -12, y: -1, s: 1.15, size: 44, taper: 0.7, label: "The question as a pattern",
    items: LINES.map((t, i) => (i < k ? { text: (i + 1) + "  " + t, tint: "green", tone: "green" } : { text: (i + 1) + "  " + t, tint: "slate", tone: "muted" })) });
  const graph = { type: "db", x: 0, y: 0, s: 1.4, label: "The graph: 20 facts", tint: "green" };
  const ways = (fill) => ({ type: "cells", x: 9, y: 5, n: 4, cols: 4, s: 1.7, label: "Ways to fill the blanks", fill });
  const rdf = { type: "stack", x: 7.5, y: -3.5, n: 5, max: 5, s: 1.1, tint: "violet", label: "RDF triples", tags: [{ text: "5 pieces", tone: "violet" }] };
  const pg = { type: "stack", x: 14.5, y: -10.5, n: 1, max: 5, s: 1.1, tint: "teal", label: "Property graph", tags: [{ text: "1 piece", tone: "green" }] };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const tag = (e, text, tone) => Object.assign({}, e, { tags: [{ text, tone: tone || "" }] });
  return {
    title: "One order, cut into triples",
    summary: "Order 1001's row is cut into three-part facts that join onto one dot. Billing's facts join the same dot through a shared identifier. Then a question finds who had a late parcel by matching a pattern, one line at a time.",
    plain: "the commonest way to store facts is as triples: subject, predicate, object, one arrow between two dots. This walk cuts one row of Copperleaf's orders table into triples and gives every thing a name that never clashes. Billing's facts join the same dot. Then it asks the graph a question as a pattern with blanks, and compares two ways of drawing a graph.",
    reallife: "A detective’s pinboard. Every fact is two cards and one string: this person, seen at, this place. Another detective’s cards about the same person go on the same pin. Then “who was seen at the station?” is answered by looking for the pattern.",
    startby: "Press Next to cut the row into triples. Watch the arrows grow from the order's dot, and the slots fill with one triple each. Arrow keys work too.",
    terms: [
      ["triple", "one fact in three parts: subject, predicate, object"],
      ["subject", "the thing the fact is about"],
      ["predicate", "the link or property, the verb of the fact"],
      ["object", "the other thing, or the value, at the end of the fact"],
      ["graph", "dots joined by arrows: every triple is one arrow"],
      ["IRI", "a unique identifier that looks like a web address, so names never clash"],
      ["RDF", "the standard way of writing facts as triples with web-style identifiers"],
      ["Ltd", "short for limited company: a business"],
      ["type triple", "the fact saying which class a thing belongs to, such as order/1001 is a Order"],
      ["class", "a kind of thing, such as Order"],
      ["GBP", "pounds sterling, the money the total is in"],
      ["SPARQL", "the standard language for asking questions of triples"],
      ["pattern", "a triple with one or more blanks to fill"],
      ["variable", "a blank in a pattern, written with a question mark, such as ?c"],
      ["match", "a way of filling the blanks so the line is a real fact"],
      ["join", "keeping only the matches that agree on a shared blank across two lines"],
      ["o1001", "order 1001, as the graph writes it"],
      ["property graph", "a graph where dots and arrows can each carry their own details"],
      ["reification", "turning a link into a thing of its own so you can say more about it"],
    ],
    metrics: [{ k: "tri", label: "Triples about order 1001" }, { k: "ways", label: "Ways to fill the blanks" }],
    legend: [{ kind: "msg", label: "a fact on its way to the graph" }, { kind: "req", label: "a candidate answer" }, { kind: "bad", label: "ruled out by the next line" }],
    goals: [
      { text: "What a triple is, and how triples make a graph", step: 1 },
      { text: "Why one identifier per thing lets facts from two systems join", step: 5 },
      { text: "How a question is a pattern with blanks, matched one line at a time", step: 7 },
      { text: "When to draw a graph as RDF, and when as a property graph", step: 8 },
    ],
    steps: [
      {
        short: "A triple", chapter: "concept", title: "Every fact is a three-part sentence",
        body: ["The commonest way to store facts is as <b>triples</b>: subject, predicate, object. Order 1001 is placed by Asha. Order 1001 ships as parcel P-77.", "Each triple is <b>one arrow between two dots</b>. All the arrows together form a <b>graph</b>."],
        table: { head: ["Subject", "Predicate", "Object"], rows: [["Order 1001", "placed by", "Asha Rao"], ["Order 1001", "ships as", "Parcel P-77"]] },
        callout: { kind: "tip", text: "The same fact can be written from either end: Asha places order 1001 says it from Asha's side." },
        metrics: { tri: 2, ways: null },
        focus: ["hub", "asha", "p77"],
        scene: { ents: { hub, asha, p77 }, links: { by: L("hub", "asha", { label: "placed by" }), ships: L("hub", "p77", { label: "ships as" }) }, flows: [] },
      },
      {
        short: "IRIs", chapter: "how", title: "Names that never clash",
        body: ["Every thing gets a unique identifier that looks like a web address, an <b>IRI</b>. Asha is copperleaf.example/customer/C-88; the order is copperleaf.example/order/1001.", "Two systems that use the <b>same identifier</b> are talking about the same thing, so their triples simply join together. Writing facts this way is called <b>RDF</b>."],
        table: { head: ["Thing", "Its IRI, short form"], rows: [["Asha Rao", "customer/C-88"], ["Order 1001", "order/1001"]] },
        callout: { kind: "idea", text: "That is why graphs merge easily where tables do not." },
        changes: ["+ An IRI on every dot"],
        metrics: { tri: 2, ways: null },
        focus: ["hub", "asha", "p77"],
        scene: (p) => { p.ents.hub = Object.assign({}, hub, { label: "order/1001" }); p.ents.asha = Object.assign({}, asha, { label: "customer/C-88", tags: [{ text: "Asha Rao", tone: "muted" }] }); return p; },
      },
      {
        short: "Row to triples", chapter: "technique", title: "Cut the table row into triples",
        body: ["One row of the orders table: order 1001, customer C-88, placed 2 March, promised 4 March, shipped, total 49.00. <b>Each column becomes one triple</b> about order/1001.", "Five columns, five triples, every one starting at the same dot. The customer column is the arrow to customer/C-88."],
        table: { head: ["Column", "Becomes the triple"], rows: [["customer = C-88", "order/1001 placed by customer/C-88"], ["placed = 2 Mar", "order/1001 placed on 2026-03-02"], ["promised = 4 Mar", "order/1001 promised for 2026-03-04"], ["status, total", "has status Shipped; has total 49.00 GBP"]] },
        changes: ["+ Orders table, row 1001", "+ 5 triples from 5 columns"],
        metrics: { tri: 5, ways: null },
        focus: ["hub", "asha", "rows", "tri"],
        scene: (p) => { delete p.ents.asha.tags; delete p.ents.p77; delete p.links.ships; p.ents.rows = rows; p.ents.tri = facts(5); p.links.in = L("rows", "hub");
          p.flows = [{ route: ["in"], kind: "msg", label: "promised", rate: 0.3, speed: 40 }, { route: ["in"], kind: "msg", label: "total", rate: 0.25, speed: 34 }]; return p; },
      },
      {
        short: "Type triple", chapter: "insight", title: "The type triple says what kind of thing it is",
        body: ["Nothing yet says this dot is an Order, so no rule about orders can apply to it. One more triple fixes that: order/1001 <b>is a</b> Order. It is called the <b>type triple</b>.", "Now the row is six triples: five columns, plus the one that names its kind."],
        callout: { kind: "warn", text: "Without a type triple, the dot is just a name with facts on it. Rules about orders cannot find it." },
        changes: ["+ order/1001 is a Order", "~ 5 triples → 6"],
        metrics: { tri: 6, ways: null },
        focus: ["hub", "cls", "tri", "asha", "rows"],
        scene: (p) => { p.ents.cls = cls; p.links.isa = L("hub", "cls", { label: "is a", labelTone: "green" }); p.ents.tri = facts(6); p.flows = [{ route: ["isa"], kind: "msg", label: "type", rate: 0.3, speed: 36 }]; return p; },
      },
      {
        short: "Billing joins", chapter: "solution", title: "Same identifier, same dot",
        body: ["Billing has a row about the same order: invoiced as INV-5521, paid on 2 March, placed by C-88. It uses the same identifier, order/1001, so its facts <b>join onto the same dot</b> without any matching step.", "Two facts are new. The customer link is <b>already there</b>, so it is not stored twice."],
        pair: [{ title: "Billing brings", text: "invoiced as INV-5521; paid on 2026-03-02; placed by customer/C-88" }, { title: "The graph keeps", text: "2 new triples. The customer link it already had is not repeated.", tone: "green" }],
        changes: ["+ invoiced as invoice/INV-5521", "+ paid on 2026-03-02", "~ placed by customer/C-88: already there"],
        metrics: { tri: { v: 8, tone: "green" }, ways: null },
        focus: ["hub", "bill", "inv", "asha", "tri", "rows", "cls"],
        scene: (p) => { p.ents.bill = bill; p.ents.inv = inv; p.links.bin = L("bill", "hub"); p.links.inv = L("hub", "inv", { label: "invoiced as" }); p.ents.tri = facts(6, 2);
          p.ents.asha = tag(p.ents.asha, "already there", "green");
          p.flows = [{ route: ["bin"], kind: "msg", label: "invoiced as", rate: 0.28, speed: 38 }, { route: ["bin"], kind: "msg", label: "placed by C-88", rate: 0.2, speed: 30 }]; return p; },
      },
      {
        short: "A pattern", chapter: "how", title: "Ask the graph a question by pattern",
        body: ["With every order loaded, the graph holds 20 facts. Who had a late parcel? A graph question is a <b>pattern of triples with blanks</b>, written ?c, ?o and ?p. The standard language for it is <b>SPARQL</b>.", "Match line 1, ?c places ?o, against the graph: there are <b>4 ways</b> to fill its blanks."],
        table: { head: ["?c", "?o"], rows: [["Asha", "o1001"], ["Asha", "o1004"], ["Lina Park Ltd", "o1002"], ["Ben", "o1003"]] },
        changes: ["+ The graph: 20 facts", "+ Line 1 matched: 4 ways"],
        metrics: { tri: 8, ways: 4 },
        focus: ["graph", "pat", "ways"],
        scene: { ents: { graph, pat: pattern(1), ways: ways(["blue", "blue", "blue", "blue"]) }, links: { g: L("pat", "graph", { style: "dashed" }), w: L("graph", "ways") },
          flows: [{ route: ["w"], kind: "req", label: "Asha, o1001", rate: 0.3, speed: 36 }, { route: ["w"], kind: "req", label: "Ben, o1003", rate: 0.22, speed: 30 }] },
      },
      {
        short: "Line by line", chapter: "technique", title: "Each new line keeps only the fillings that agree",
        body: ["Line 2, ?o ships as ?p: every order has one parcel, so still 4 ways. Line 3, ?p arrived late, keeps only the fillings whose parcel was late: <b>2 ways</b>.", "Each new line keeps only the fillings that agree with the lines before it, on the shared blanks. That is a <b>join</b>. The answer: Asha with P-77, and Ben with P-79."],
        table: { head: ["After line", "Ways to fill the blanks"], rows: [["1  ?c places ?o", "4"], ["2  ?o ships as ?p", "4"], ["3  ?p arrived late", "2: Asha, P-77; Ben, P-79"]] },
        callout: { kind: "tip", text: "Like a crossword: each clue you solve rules out the words that do not fit, until only the answers that fit every line are left." },
        changes: ["+ Lines 2 and 3 matched", "~ 4 ways → 2"],
        metrics: { tri: 8, ways: { v: 2, tone: "green" } },
        focus: ["graph", "pat", "ways"],
        scene: (p) => { p.ents.pat = pattern(3); p.ents.ways = Object.assign(ways(["green", { t: "red", state: "bad" }, { t: "red", state: "bad" }, "green"]), { tags: [{ text: "Asha, P-77; Ben, P-79", tone: "green" }] });
          p.flows = [{ route: ["w"], kind: "res", label: "Asha, P-77", rate: 0.25, speed: 34 }, { route: ["w"], kind: "bad", label: "Lina: on time", fail: 0.64, rate: 0.2, speed: 34 }]; return p; },
      },
      {
        short: "Two ways", chapter: "tradeoff", title: "RDF or a property graph?",
        body: ["Asha placed order 1001 on 2 March, through the app. A <b>property graph</b> writes the date and the app straight on the arrow: <b>1 piece</b>.", "RDF turns the link into a thing of its own, a placing, to hang the details on: <b>5 pieces</b>. That is reification. In return RDF has standard ways to share meaning, such as Late same as the courier's Delayed."],
        table: { head: ["Style", "Good at", "Watch for"], rows: [["RDF", "shared meaning, standards, reasoning, merging across organisations", "details on a link need extra pieces"], ["Property graph", "fast walking along links, details on dots and arrows", "meaning is local: no shared rules or identifiers"]] },
        callout: { kind: "idea", text: "RDF for meaning that must be shared and reasoned over; property graphs for fast walking with details on the links. Many teams use both." },
        changes: ["+ The same fact stored two ways: 5 pieces against 1"],
        metrics: { tri: 8, ways: 2 },
        focus: ["graph", "rdf", "pg"],
        scene: (p) => { p.ents.rdf = rdf; p.ents.pg = pg; delete p.ents.ways; delete p.links.w; p.links.r = L("graph", "rdf", { style: "dashed" }); p.links.q = L("graph", "pg", { style: "dashed" }); p.flows = []; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A <b>triple</b> is one fact: subject, predicate, object. Each is an arrow; together they make a <b>graph</b>.", "An <b>IRI</b> gives every thing one name, so facts from any system about it simply join.", "A table row becomes one triple per column, plus the <b>type triple</b> that names its kind.", "A <b>SPARQL</b> question is a pattern with blanks, matched one line at a time.", "<b>RDF</b> for shared meaning and reasoning; a <b>property graph</b> for details on the links."],
        callout: { kind: "next", text: "Below, tick columns into triples yourself, match a pattern line by line, and count the pieces each style takes." },
        metrics: { tri: 8, ways: 2 },
        frame: "all",
        scene: (p) => { p.ents.pat = pattern(3); return p; },
      },
    ],
  };
})();
