/* Walkthrough on the Building blocks tab: Copperleaf builds a small ontology one kind of block at a time (classes,
   relationships, data properties, a subclass, a rule) until its six questions are answered with 12 blocks; then
   instances, and eight order records checked against the rules, with the false alarm a checker that ignores
   subclasses raises. Every block, question, record and number is the tab's own. */
(window.WALKS = window.WALKS || {})["ontology-onblocks"] = (function () {
  const cls = (x, y, label, tint, s) => ({ type: "block", x, y, s: s || 1, label, tint });
  const ord = cls(0, 0, "Order", "blue", 1.15);
  const cust = cls(-8, 8, "Customer", "teal");
  const prod = cls(2, -12, "Product", "amber");
  const parc = cls(12, -2, "Parcel", "violet");
  const biz = cls(-11, 21, "Business customer", "teal", 0.9);
  const qs = { type: "stack", x: -13, y: -1, n: 0, max: 6, s: 1.05, tint: "green", label: "Questions answered" };
  const told = (n) => Object.assign({}, qs, { n, tags: [{ text: n + " of 6", tone: n ? "green" : "red" }] });
  const asha = { type: "person", x: -18, y: 14, s: 1.25, label: "Asha Rao", tint: "sand" };
  /* eight order records, 1001 to 1008, each an instance of Order: 1001 and 1007 are fine, the other six each break one rule */
  const rec = (marks) => ({ type: "cells", x: 12, y: 8, n: 8, cols: 4, s: 1.3, label: "8 order records", fill: marks });
  const raw = Array.from({ length: 8 }, () => "sand");
  const checked = ["green", { t: "red", state: "bad" }, { t: "red", state: "bad" }, { t: "red", state: "bad" }, { t: "red", state: "bad" }, { t: "red", state: "bad" }, "green", { t: "red", state: "bad" }];
  const alarm = checked.map((t, i) => (i === 6 ? { t: "amber", state: "bad" } : t));
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const tagged = (e, tags) => Object.assign({}, e, { tags });
  return {
    title: "Five blocks, six questions, eight records",
    summary: "Copperleaf builds a small ontology one block at a time: classes, relationships, values, a subclass and a rule. Watch six questions get answered with 12 blocks, then watch the rules check eight order records.",
    plain: "every ontology is built from five kinds of block. This walk builds Copperleaf's one kind at a time. Classes name the kinds of thing, relationships join them, and data properties hold values. A subclass inherits, and a rule limits. With each block another real question gets an answer. Then the rules meet eight order records from the old systems.",
    reallife: "Filling in a family tree. First the kinds of thing, such as people and places, then the links (parent of, born in), then the names and dates. Add “a grandparent is a parent’s parent” and the tree answers questions nobody wrote down. Add “everyone has exactly two parents” and a mistaken entry stands out at once.",
    startby: "Press Next to add one kind of block at a time. Watch the green pile of answered questions, then the red records the rules catch. Arrow keys work too.",
    terms: [
      ["class", "a kind of thing, such as Customer or Order"],
      ["instance", "one real thing of a kind, such as Asha Rao or order 1001"],
      ["relationship", "a link from one thing to another, such as places; engineers call it an object property"],
      ["data property", "a value about a thing, such as a date or a price"],
      ["subclass", "a narrower kind that inherits everything from the broader one"],
      ["inherit", "get every fact about the broader kind without it being written again"],
      ["domain", "the kind of thing allowed at the start of a link"],
      ["range", "the kind of thing (or value) allowed at the end of a link"],
      ["cardinality", "how many links of one kind are allowed"],
      ["constraint", "any other rule the data must obey, such as a total never below zero"],
      ["rule", "a statement the data must obey, such as every order has exactly one customer"],
      ["record", "one row about one thing in one system"],
      ["false alarm", "a good record flagged by mistake"],
      ["block", "one piece of the ontology: a class, a link, a value, a subclass or a rule"],
      ["is a", "the link from one real thing to its kind: Asha Rao is a Customer"],
      ["is a kind of", "the link from a narrower kind to a broader one: Business customer is a kind of Customer"],
      ["Ltd", "short for limited company: a business, not a person"],
    ],
    metrics: [{ k: "blocks", label: "Blocks in the model" }, { k: "q", label: "Questions answered" }, { k: "caught", label: "Bad records caught" }, { k: "fa", label: "False alarms" }],
    legend: [{ kind: "req", label: "a question, or a record coming in" }, { kind: "res", label: "an answer" }, { kind: "bad", label: "stopped: a block or a rule is missing, or a rule says no" }],
    goals: [
      { text: "The five kinds of block, and what each adds", step: 5 },
      { text: "Why each block should be needed by a real question", step: 5 },
      { text: "How to tell a class from an instance", step: 6 },
      { text: "How rules catch bad data, and how they can raise a false alarm", step: 8 },
    ],
    steps: [
      {
        short: "Classes", chapter: "concept", title: "Start with the kinds: four classes",
        body: ["Every ontology is built from five kinds of block. The first is the <b>class</b>: a kind of thing. Copperleaf starts with four: Customer, Order, Product and Parcel.", "Four classes alone answer <b>none</b> of the six questions. Who placed order 1001? Nothing links an order to a customer yet."],
        table: { head: ["Block", "Plain meaning"], rows: [["Class", "a kind of thing"], ["Instance", "one real thing of that kind"], ["Data property", "a value about a thing"], ["Relationship", "a link from one thing to another"], ["Rule", "limits what is allowed"]] },
        metrics: { blocks: 4, q: { v: "0 of 6", tone: "red" }, caught: null, fa: null },
        focus: ["ord", "cust", "prod", "parc", "qs"],
        scene: { ents: { ord, cust, prod, parc, qs: told(0) }, links: { places: L("cust", "ord", { style: "off", heads: "none" }) },
          flows: [{ route: ["places"], kind: "req", label: "who placed 1001?", reverse: true, fail: 0.55, rate: 0.35, speed: 40 }] },
      },
      {
        short: "Links", chapter: "how", title: "Relationships join the kinds",
        body: ["A <b>relationship</b> links two things. Customer <b>places</b> Order. Order <b>contains</b> Product. Order <b>ships as</b> Parcel. Engineers call a relationship an object property.", "Each link says what may sit at each end: places goes from a Customer, its <b>domain</b>, to an Order, its <b>range</b>. Two questions now have answers."],
        table: { head: ["Question", "Blocks it needs"], rows: [["Who placed order 1001?", "Customer, Order, places"], ["Which products are in order 1001?", "Order, Product, contains"]] },
        changes: ["+ 3 relationships", "+ 2 questions answered"],
        metrics: { blocks: 7, q: { v: "2 of 6", tone: "green" }, caught: null, fa: null },
        focus: ["ord", "cust", "prod", "parc", "qs"],
        scene: (p) => { p.links.places = L("cust", "ord", { label: "places" }); p.links.contains = L("ord", "prod", { label: "contains" }); p.links.ships = L("ord", "parc", { label: "ships as" });
          p.ents.qs = told(2); p.flows = [{ route: ["places"], kind: "req", label: "who placed 1001?", reverse: true, back: "res", backLabel: "a Customer", bounce: true, rate: 0.3, speed: 40 }]; return p; },
      },
      {
        short: "Values", chapter: "how", title: "Data properties give things values",
        body: ["A <b>data property</b> gives a thing a value. An Order has a <b>promised date</b>, a Parcel a <b>delivered date</b>, a Product a <b>price</b>.", "Follow ships as and compare the two dates, and two more questions open up: was order 1001 late, and which customers had a late parcel?"],
        table: { head: ["Question", "Blocks it needs"], rows: [["Was order 1001 late?", "Order, Parcel, ships as, both dates"], ["Which customers had a late parcel?", "the same, plus Customer and places"]] },
        changes: ["+ 3 data properties", "+ 2 questions answered"],
        metrics: { blocks: 10, q: { v: "4 of 6", tone: "green" }, caught: null, fa: null },
        focus: ["ord", "cust", "prod", "parc", "qs"],
        scene: (p) => { p.ents.ord = tagged(ord, [{ text: "promised date", tone: "blue" }]); p.ents.parc = tagged(parc, [{ text: "delivered date", tone: "violet", dx: 26 }]); p.ents.prod = tagged(prod, [{ text: "price", tone: "amber" }]);
          p.ents.qs = told(4); p.flows = [{ route: ["ships"], kind: "req", label: "was 1001 late?", back: "res", backLabel: "compare the dates", bounce: true, rate: 0.3, speed: 40 }]; return p; },
      },
      {
        short: "Subclass", chapter: "technique", title: "A subclass inherits everything",
        body: ["Business customer is a <b>subclass</b>: a narrower kind of Customer. Say it once, and everything true of every Customer is now true of every Business customer too: they place orders, they have an email.", "Nothing is written again. That is <b>inheritance</b>. Now the model answers how much business customers spent."],
        callout: { kind: "idea", text: "Write a fact once, on the broadest kind it is true of. Every narrower kind inherits it." },
        changes: ["+ Business customer, a kind of Customer", "+ 1 question answered"],
        metrics: { blocks: 11, q: { v: "5 of 6", tone: "green" }, caught: null, fa: null },
        focus: ["biz", "cust", "ord"],
        scene: (p) => { p.ents.biz = tagged(biz, [{ text: "inherits: places orders, has an email", tone: "green", dx: -40, dy: -22 }]); p.links.kind = L("biz", "cust", { label: "is a kind of", style: "dashed" });
          p.links.contains = L("ord", "prod"); p.links.ships = L("ord", "parc"); p.ents.qs = told(5); p.flows = [{ route: ["kind", "places", "contains"], kind: "req", label: "business spend?", back: "res", backLabel: "add up the prices", bounce: true, rate: 0.25, speed: 48 }]; return p; },
      },
      {
        short: "A rule", chapter: "technique", title: "A rule limits what is allowed",
        body: ["The last block is a <b>rule</b>: exactly one customer per order. How many links are allowed is called <b>cardinality</b>: an order has exactly one customer; a customer has any number of orders.", "Can order 1001 be split between two customers? No. <b>All six</b> questions are answered, with 12 blocks."],
        table: { head: ["Kind of rule", "Copperleaf example"], rows: [["Domain and range", "places goes from a Customer to an Order"], ["Cardinality", "exactly one customer per order"], ["Constraint", "a total is never below zero; a date is a real date"]] },
        callout: { kind: "tip", text: "Every block earns its place by a question that needs it. Add a block when a real question needs it." },
        changes: ["+ Rule: exactly one customer per order", "+ 1 question answered"],
        metrics: { blocks: 12, q: { v: "6 of 6", tone: "green" }, caught: null, fa: null },
        focus: ["ord", "cust", "prod", "parc", "biz", "qs"],
        scene: (p) => { delete p.ents.biz.tags; p.links.places = L("cust", "ord", { label: "places: exactly 1 customer", labelTone: "blue" });
          p.links.contains = L("ord", "prod", { label: "contains" }); p.links.ships = L("ord", "parc", { label: "ships as" });
          p.ents.qs = told(6); p.flows = [{ route: ["places"], kind: "req", label: "split 1001?", reverse: true, back: "res", backLabel: "no", bounce: true, rate: 0.3, speed: 40 }]; return p; },
      },
      {
        short: "Instances", chapter: "concept", title: "Classes are kinds, instances are the real things",
        body: ["A class is a kind; an <b>instance</b> is one real thing of that kind. Asha Rao is an instance of Customer. Order 1001 is an instance of Order, and so are the next seven order records from the old systems.", "If you can point at it, it is an instance. If you can count how many there are, it is a <b>class</b>."],
        pair: [{ title: "Class: a kind", text: "Customer, Order, Lamp, Business customer" }, { title: "Instance: one real thing", text: "Asha Rao, order 1001, parcel P-77, the Leeds warehouse", tone: "green" }],
        callout: { kind: "warn", text: "The commonest slip in real projects: making one real thing into a class. The Leeds warehouse is one place, an instance." },
        metrics: { blocks: 12, q: { v: "6 of 6", tone: "green" }, caught: null, fa: null },
        focus: ["asha", "cust", "ord", "recs"],
        scene: (p) => { p.ents.asha = asha; p.ents.recs = rec(raw); p.links.ia = L("asha", "cust", { label: "is a", style: "dashed" }); p.links.in = L("recs", "ord", { label: "each is a", style: "dashed", labelAt: 0.35 });
          p.links.places = L("cust", "ord", { label: "places" }); p.flows = []; return p; },
      },
      {
        short: "Bad data", chapter: "solution", title: "The rules catch bad data at the door",
        body: ["Eight order records arrive from the old systems, each one an instance of Order. Two are fine. <b>Six break a rule</b>, and each rule catches exactly one kind of mistake.", "Like a form that will not take letters in the phone box, each check stops a mistake <b>before</b> anyone has to fix it later."],
        table: { head: ["Record", "Rule it breaks"], rows: [["1002, 1003", "has a customer; exactly one customer"], ["1004", "its customer is a Customer, not Parcel P-12"], ["1008", "only customers place orders, not a parcel"], ["1005, 1006", "a real date, not next Tuesday; a total not below zero"]] },
        changes: ["+ 8 records checked: 6 caught, 2 fine"],
        metrics: { blocks: 12, q: { v: "6 of 6", tone: "green" }, caught: { v: "6 of 6", tone: "green" }, fa: { v: "0", tone: "green" } },
        focus: ["recs", "ord", "cust", "prod"],
        scene: (p) => { delete p.ents.asha; delete p.links.ia; p.links.kind = L("biz", "cust", { style: "dashed" });
          p.ents.recs = Object.assign(rec(checked), { tags: [{ text: "6 caught, 2 fine", tone: "green" }] }); p.links.in = L("recs", "ord");
          p.flows = [{ route: ["in"], kind: "req", label: "order 1001", rate: 0.22, speed: 40 }, { route: ["in"], kind: "bad", label: "order 1004", fail: 0.72, rate: 0.22, speed: 40 }]; return p; },
      },
      {
        short: "False alarm", chapter: "tradeoff", title: "A checker that ignores subclasses",
        body: ["Now switch off <b>understands subclasses</b>. Order 1007 comes from Lina Park Ltd, a Business customer. The checker sees Business customer, not literally Customer, and rejects it.", "A good record flagged by mistake is a <b>false alarm</b>. Rules only work if they understand the kinds."],
        callout: { kind: "idea", text: "A business customer is still a customer. Each rule catches one kind of bad data, and only if it knows the kinds." },
        changes: ["- Understands subclasses: switched off", "+ Order 1007 flagged by mistake"],
        metrics: { blocks: 12, q: { v: "6 of 6", tone: "green" }, caught: { v: "6 of 6", tone: "green" }, fa: { v: "1", tone: "red" } },
        focus: ["recs", "ord", "cust", "biz"],
        scene: (p) => { p.ents.recs = Object.assign(rec(alarm), { tags: [{ text: "1007: false alarm", tone: "amber" }] }); p.links.kind = L("biz", "cust", { label: "is a kind of: ignored", style: "off", labelTone: "red" });
          p.flows = [{ route: ["in"], kind: "bad", label: "1007, Lina Park Ltd", fail: 0.72, rate: 0.3, speed: 40 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A <b>class</b> names a kind; an <b>instance</b> is one real thing of it.", "<b>Relationships</b> join the kinds and <b>data properties</b> give them values.", "A <b>subclass</b> inherits everything true of the broader kind.", "<b>Rules</b> limit what is allowed, and catch bad data at the door, if they understand the kinds.", "Add a block when a <b>real question</b> needs it: six questions, 12 blocks."],
        callout: { kind: "next", text: "Below, switch blocks on and off yourself, then switch the rules and watch which records they catch." },
        metrics: { blocks: 12, q: { v: "6 of 6", tone: "green" }, caught: { v: "6 of 6", tone: "green" }, fa: "0" },
        frame: "all",
        scene: (p) => { p.ents.recs = rec(checked); p.links.kind = L("biz", "cust", { label: "is a kind of", style: "dashed" }); p.flows = [{ route: ["in"], kind: "req", rate: 0.3, speed: 40 }]; return p; },
      },
    ],
  };
})();
