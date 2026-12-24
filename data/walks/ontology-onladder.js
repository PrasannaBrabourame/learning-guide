/* Walkthrough on The ladder tab: Copperleaf's twelve words climb six rungs, from a glossary to a knowledge graph.
   Each rung adds one thing, and a computer can answer one more of the tab's six questions. Every word, question
   and answer is the tab's own: ship-to, client, lamp, order, two customers, and Asha's lamp to 12 Hill Road. */
(window.WALKS = window.WALKS || {})["ontology-onladder"] = (function () {
  const RUNG = [
    { text: "1 Glossary: names", tint: "sand" },
    { text: "2 Controlled vocabulary: one name", tint: "amber" },
    { text: "3 Taxonomy: a tree", tint: "green" },
    { text: "4 Thesaurus: other names", tint: "teal" },
    { text: "5 Ontology: links, rules", tint: "blue" },
    { text: "6 Knowledge graph: real things", tint: "violet" },
  ];
  /* the ladder as a stepped tower of six rungs, rung 1 at the bottom: grey until climbed, the newest one labelled in green */
  const climb = (k, look) => RUNG.map((r, i) => (i < k ? Object.assign({}, r, { tone: i === k - 1 ? "green" : "muted" }, look ? look(i) : {}) : { tint: "slate" })).reverse();
  const ladder = { type: "layers", x: 0, y: 0, s: 1.4, size: 46, taper: 0.4, label: "The ladder", items: climb(0) };
  /* the twelve words, A to Z: Address, Business customer, Chair, Client, Customer, Lamp, Order, Order line,
     Parcel, Person customer, Product, Ship-to */
  const az = Array.from({ length: 12 }, () => "sand");
  const one = az.map((t, i) => (i === 3 || i === 11 ? null : t));
  /* the same words on shelves, one shelf per branch: Customer's family, Product's family, then Order, Order line, Parcel, Address */
  const lit = (t) => ({ t, state: "lit" });
  const tree = [lit("teal"), "teal", "teal", null, lit("amber"), "amber", "amber", null, lit("blue"), "blue", "violet", "green"];
  const also = tree.map((t, i) => (i === 3 || i === 7 ? "rose" : t));
  const words = { type: "cells", x: 6.5, y: 10.5, n: 12, cols: 4, s: 1.35, label: "Copperleaf's 12 words", fill: az };
  const pc = { type: "chip", x: -7, y: 12, s: 0.95, label: "A computer" };
  const qs = { type: "stack", x: -11, y: 2, n: 0, max: 6, s: 1.1, tint: "green", label: "Questions it can answer" };
  const told = (n) => Object.assign({}, qs, { n, tags: [{ text: n + " of 6", tone: n ? "green" : "red" }] });
  /* the ontology's kinds stand where the words were, then the knowledge graph's real things in the same places */
  const kind = (x, y, label) => ({ type: "block", x, y, s: 0.7, label, tint: "blue" });
  const cust = kind(4.5, 16.5, "Customer"), ord = kind(9.5, 11.5, "Order"), parc = kind(14.5, 6.5, "Parcel"), addr = kind(19.5, 1.5, "Address");
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const ask = (label, backLabel) => ({ route: ["ask"], kind: "req", label, back: "res", backLabel, bounce: true, rate: 0.32, speed: 46 });
  return {
    title: "Twelve words climb the ladder",
    summary: "Copperleaf's twelve everyday words climb six rungs, from a word list to a knowledge graph. Each rung adds one thing, and a computer can answer one more of six real questions on its own.",
    plain: "describing meaning is a ladder, and each rung adds one thing. This walk takes Copperleaf's twelve everyday words up all six rungs. They are a glossary, a controlled vocabulary, a taxonomy, a thesaurus, an ontology and a knowledge graph. At each rung a computer asks one question, and you watch which questions it can now answer on its own.",
    reallife: "Moving into a new house. First a list of what is in the boxes, then which room each thing goes in, then the shelves, then the house rules. Then you unpack, and the house itself answers where the kettle is.",
    startby: "Press Next to climb one rung at a time. Watch the tower grow and the green pile of answered questions rise. Arrow keys work too.",
    terms: [
      ["glossary", "a list of words, each with a short meaning, in A to Z order"],
      ["controlled vocabulary", "an agreed list with one preferred word per thing, other words pointing to it"],
      ["preferred word", "the one word everyone agrees to use for a thing"],
      ["taxonomy", "words arranged in a tree, from broad to narrow"],
      ["thesaurus", "a taxonomy plus other names (synonyms) and related ideas"],
      ["synonym", "another word for the same thing, such as couch for sofa"],
      ["ontology", "named links between kinds of thing, and rules about them, that a computer can check"],
      ["rule", "a statement the data must obey, such as each order has exactly one customer"],
      ["knowledge graph", "real things joined by real links, following an ontology"],
      ["ship-to", "the warehouse's word for a delivery address"],
      ["client", "the sales system's word: anyone the sales team ever spoke to"],
      ["order line", "one item in an order"],
      ["parcel", "one box sent out; one order can travel as several parcels"],
      ["rung", "one step of the ladder: each adds one thing to the one below"],
    ],
    metrics: [{ k: "rung", label: "Rung" }, { k: "adds", label: "This rung adds" }, { k: "q", label: "Questions answered" }],
    legend: [{ kind: "req", label: "the computer's question" }, { kind: "res", label: "an answer it found" }, { kind: "bad", label: "a question it cannot answer" }],
    goals: [
      { text: "What each of the six rungs adds to the one below", step: 7 },
      { text: "Why one preferred word per thing matters", step: 3 },
      { text: "The difference between rules and the real things", step: 7 },
      { text: "How to tell which rung you need", step: 8 },
    ],
    steps: [
      {
        short: "Twelve words", chapter: "problem", title: "Twelve words, six questions, no answers",
        body: ["Copperleaf uses twelve words every day: Customer, Client, Order, Parcel, Ship-to, Lamp and six more. Copperleaf wants a computer to answer six questions about them.", "As loose words they mean nothing to a computer. On its own it can answer <b>none of the six</b>, not even what ship-to means."],
        callout: { kind: "idea", text: "Describing meaning is a ladder. Each rung adds one thing, and each lets a computer answer one more question." },
        metrics: { rung: "none yet", adds: null, q: { v: "0 of 6", tone: "red" } },
        focus: ["ladder", "words", "pc", "qs"],
        scene: { ents: { ladder: Object.assign({}, ladder, { tags: [{ text: "6 rungs, none climbed", tone: "muted" }] }), words, pc, qs: told(0) }, links: { ask: L("pc", "words") }, flows: [{ route: ["ask"], kind: "req", label: "ship-to?", fail: 0.88, rate: 0.35, speed: 46 }] },
      },
      {
        short: "Glossary", chapter: "concept", title: "Rung 1, a glossary: words with meanings",
        body: ["A <b>glossary</b> lists the words A to Z, each with a meaning, like the pages at the back of a textbook.", "Client and Customer both appear, as two separate words. Now a computer can answer <b>what does ship-to mean?</b>"],
        table: { head: ["Word", "Meaning in the glossary"], rows: [["Ship-to", "the warehouse word for an address"], ["Client", "someone sales spoke to"], ["Customer", "someone who buys"]] },
        changes: ["+ Rung 1: glossary", "+ Question 1 answered"],
        metrics: { rung: "1 of 6", adds: "words, meanings", q: { v: "1 of 6", tone: "green" } },
        focus: ["ladder", "words", "pc", "qs"],
        scene: (p) => { p.ents.ladder = Object.assign({}, ladder, { items: climb(1) }); p.ents.words = Object.assign({}, words, { tags: [{ text: "A to Z, 12 words" }] }); p.ents.qs = told(1);
          p.links = { ask: L("pc", "ladder") }; p.flows = [ask("ship-to?", "an address")]; return p; },
      },
      {
        short: "One word each", chapter: "how", title: "Rung 2, a controlled vocabulary: one word per thing",
        body: ["A <b>controlled vocabulary</b> picks one <b>preferred word</b> per thing. Client now points to Customer, and Ship-to points to Address, so they are no longer separate things.", "Twelve words become ten things. A computer can answer <b>is client the same as customer?</b>"],
        table: { head: ["Other word", "Use instead"], rows: [["Client", "Customer"], ["Ship-to", "Address"]] },
        callout: { kind: "tip", text: "Everyday example: a drop-down that only allows set values." },
        changes: ["~ 12 words → 10 things", "+ Question 2 answered"],
        metrics: { rung: "2 of 6", adds: "one word each", q: { v: "2 of 6", tone: "green" } },
        focus: ["ladder", "words", "pc", "qs"],
        scene: (p) => { p.ents.ladder = Object.assign({}, ladder, { items: climb(2) }); p.ents.words = Object.assign({}, words, { label: "10 things", fill: one, tags: [{ text: "client → Customer", tone: "amber" }] });
          p.ents.qs = told(2); p.flows = [ask("client = customer?", "yes, use Customer")]; return p; },
      },
      {
        short: "A tree", chapter: "how", title: "Rung 3, a taxonomy: a tree from broad to narrow",
        body: ["A <b>taxonomy</b> arranges the words in a <b>tree</b>. Lamp and Chair sit under Product. Business customer and Person customer sit under Customer. Order line sits under Order.", "Each colour on the tray is one branch. A computer can answer <b>is a lamp a product?</b>"],
        table: { head: ["Broad", "Narrower"], rows: [["Customer", "Business customer, Person customer"], ["Product", "Lamp, Chair"], ["Order", "Order line"]] },
        callout: { kind: "tip", text: "Everyday example: a shop's menu, Lighting, then Desk lamps." },
        changes: ["~ The words sorted into branches", "+ Question 3 answered"],
        metrics: { rung: "3 of 6", adds: "a tree", q: { v: "3 of 6", tone: "green" } },
        focus: ["ladder", "words", "pc", "qs"],
        scene: (p) => { p.ents.ladder = Object.assign({}, ladder, { items: climb(3) }); p.ents.words = Object.assign({}, words, { label: "10 things, in branches", fill: tree, tags: [{ text: "Lamp under Product", tone: "green" }] });
          p.ents.qs = told(3); p.flows = [ask("lamp a product?", "yes")]; return p; },
      },
      {
        short: "Other names", chapter: "how", title: "Rung 4, a thesaurus: other names and related ideas",
        body: ["A <b>thesaurus</b> keeps the tree and adds <b>other names</b>: Customer, also client and account; Lamp, also light; Chair, also seat. It adds <b>related ideas</b> too: Order relates to Parcel and Customer.", "Still no rules: related does not say how. A computer can answer <b>what else relates to an order?</b>"],
        table: { head: ["Word", "What the thesaurus adds"], rows: [["Customer", "also client, account; related to Order"], ["Lamp", "also light"], ["Order", "related to Parcel, Customer"], ["Address", "also ship-to"]] },
        callout: { kind: "tip", text: "Everyday example: a search box that knows sofa means couch." },
        changes: ["+ Other names, in pink on the tray", "+ Question 4 answered"],
        metrics: { rung: "4 of 6", adds: "other names", q: { v: "4 of 6", tone: "green" } },
        focus: ["ladder", "words", "pc", "qs"],
        scene: (p) => { p.ents.ladder = Object.assign({}, ladder, { items: climb(4) }); p.ents.words = Object.assign({}, words, { label: "10 things, other names", fill: also, tags: [{ text: "Order: related to Parcel", tone: "green" }] });
          p.ents.qs = told(4); p.flows = [ask("related to order?", "Parcel, Customer")]; return p; },
      },
      {
        short: "Links, rules", chapter: "how", title: "Rung 5, an ontology: named links and rules",
        body: ["An <b>ontology</b> names the links between kinds: Customer places Order, Order ships as Parcel, Parcel goes to Address. And it adds <b>rules</b>: each order has exactly one customer.", "Now a computer can check data and reason about it. It can answer <b>can one order belong to two customers?</b> No."],
        table: { head: ["Link", "Rule"], rows: [["Customer places Order", "each order: exactly 1 customer"], ["Order ships as Parcel", "1 or more"], ["Order contains Order line", "at least 1"]] },
        callout: { kind: "tip", text: "Everyday example: the rules of a game." },
        changes: ["~ Four of the words become kinds, joined by named links", "+ Rules a computer can check", "+ Question 5 answered"],
        metrics: { rung: "5 of 6", adds: "links and rules", q: { v: "5 of 6", tone: "green" } },
        focus: ["ladder", "pc", "cust", "ord", "parc", "addr"],
        scene: (p) => { p.ents.ladder = Object.assign({}, ladder, { items: climb(5) }); delete p.ents.words;
          p.ents.cust = cust; p.ents.ord = Object.assign({}, ord, { tags: [{ text: "exactly 1 customer", tone: "blue" }] }); p.ents.parc = parc; p.ents.addr = addr;
          p.links.l1 = L("cust", "ord", { label: "places" }); p.links.l2 = L("ord", "parc", { label: "ships as" }); p.links.l3 = L("parc", "addr", { label: "goes to" });
          p.ents.qs = told(5); p.flows = [ask("two customers?", "no, exactly 1")]; return p; },
      },
      {
        short: "Real things", chapter: "solution", title: "Rung 6, a knowledge graph: the real things",
        body: ["A <b>knowledge graph</b> fills the ontology with real things and real links. Asha Rao places order 1001. It holds an Arc lamp and ships as parcel P-77, which goes to 12 Hill Road, Leeds.", "Only the graph holds the real order, parcel and address. The computer follows the links and answers <b>which address did Asha's lamp go to?</b>"],
        pair: [{ title: "The ontology says", text: "Customer places Order. Each order has exactly one customer." }, { title: "The knowledge graph says", text: "Asha Rao places order 1001, which went to 12 Hill Road.", tone: "green" }],
        callout: { kind: "tip", text: "Everyday example: the rules of the game against the game in play tonight." },
        changes: ["~ Kinds → real things: Asha, order 1001, P-77", "+ Question 6 answered"],
        metrics: { rung: "6 of 6", adds: "real things", q: { v: "6 of 6", tone: "green" } },
        focus: ["ladder", "pc", "cust", "ord", "parc", "addr"],
        scene: (p) => { p.ents.ladder = Object.assign({}, ladder, { items: climb(6) });
          p.ents.cust = { type: "person", x: cust.x, y: cust.y, s: 1.2, label: "Asha Rao", tint: "sand" };
          p.ents.ord = { type: "doc", x: ord.x, y: ord.y, s: 0.9, label: "Order 1001", tags: [{ text: "Arc lamp" }] };
          p.ents.parc = { type: "stack", x: parc.x, y: parc.y, n: 1, s: 1.2, tint: "amber", label: "Parcel P-77" };
          p.ents.addr = { type: "block", x: addr.x, y: addr.y, s: 0.72, label: "12 Hill Road, Leeds", tint: "green" };
          p.links.q = L("pc", "cust"); p.ents.qs = told(6);
          p.flows = [{ route: ["q", "l1", "l2", "l3"], kind: "req", label: "Asha's lamp?", back: "res", backLabel: "12 Hill Road", bounce: true, rate: 0.22, speed: 52 }]; return p; },
      },
      {
        short: "How high?", chapter: "insight", title: "Climb only as high as your questions need",
        body: ["Each rung adds one thing: names, one name, a tree, other names and related ideas, rules, then the real things. To place anything on the ladder, ask what it adds.", "A shop's menu needs a tree and nothing more. Checking that every order has one customer needs rules. Stop at the rung your questions need."],
        table: { head: ["What you need", "Rung"], rows: [["A drop-down of set values", "2 Controlled vocabulary"], ["A shop's menu", "3 Taxonomy"], ["Search that knows sofa means couch", "4 Thesaurus"], ["Check each order has one customer", "5 Ontology"]] },
        callout: { kind: "idea", text: "Only names it: glossary. Arranges: taxonomy. Has rules: ontology. Holds the real things: knowledge graph." },
        metrics: { rung: "as high as needed", adds: null, q: { v: "6 of 6", tone: "green" } },
        focus: ["ladder"],
        scene: (p) => { p.ents.ladder = Object.assign({}, ladder, { items: climb(6, (i) => (i === 2 ? { text: "3 Taxonomy: enough for a shop's menu", tone: "green" } : i > 2 ? { tint: "slate", tone: "muted" } : { tone: "muted" })) });
          p.flows = []; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A <b>glossary</b> names the words; a <b>controlled vocabulary</b> picks one word per thing.", "A <b>taxonomy</b> arranges them in a tree; a <b>thesaurus</b> adds other names and related ideas, still with no rules.", "An <b>ontology</b> adds named links and rules, so a computer can check data and reason.", "A <b>knowledge graph</b> fills the ontology with the real things and links.", "Climb only as high as your questions need."],
        callout: { kind: "next", text: "Below, climb the same twelve words yourself and count the green ticks, then name the rung of eight everyday things." },
        metrics: { rung: "6 of 6", adds: null, q: { v: "6 of 6", tone: "green" } },
        frame: "all",
        scene: (p) => { p.ents.ladder = Object.assign({}, ladder, { items: climb(6) }); p.flows = [{ route: ["q", "l1", "l2", "l3"], kind: "req", back: "res", bounce: true, rate: 0.2, speed: 52 }]; return p; },
      },
    ],
  };
})();
