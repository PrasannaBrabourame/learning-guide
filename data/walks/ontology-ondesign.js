/* Walkthrough on the Design it well tab: modelling everything is 240 parts and 52 weeks with nothing answered,
   while Copperleaf's six questions need 20 parts in about 7 weeks, shared parts built once. Then it reuses a
   standard where one fits, fixes the four common mistakes, and keeps the ontology alive with names, versions,
   owners and retired terms. Every question, part, standard and count is the tab's own: 3, 7, 20 parts; 1, 3,
   7 weeks; schema.org, FIBO, SNOMED CT, Dublin Core; Leeds warehouse, Shelf, Client, the canteen menu. */
(window.WALKS = window.WALKS || {})["ontology-ondesign"] = (function () {
  /* the six questions this quarter, as numbered slots that light up when ticked */
  const qs = (k, tagText, tone) => ({ type: "cells", x: -7, y: 7, n: 6, cols: 3, s: 1.6, label: "Questions this quarter", glyphs: ["1", "2", "3", "4", "5", "6"],
    fill: Array.from({ length: 6 }, (_, i) => (i < k ? { t: "green", state: "good" } : "slate")), tags: [{ text: tagText, tone: tone || "" }] });
  /* parts to build, as a height out of the 240 that modelling everything needs */
  const bar = (v, tags, tint) => ({ type: "bar", x: -1, y: 1, s: 1.3, h: 64, v, max: 240, ghost: true, label: "Parts to build", tint: tint || "teal", tags });
  /* build time on a strip of 52 weeks */
  const tl = (wk, tagText, tone) => ({ type: "timeline", x: 10, y: -4, s: 1.0, unit: 0.3, label: "Build time, in weeks",
    segs: wk >= 52 ? [{ w: 52, tint: "red", text: "52 weeks" }] : [{ w: wk, tint: "green" }, { w: 52 - wk, tint: null }], tags: [{ text: tagText, tone: tone || "" }] });
  const onto = { type: "block", x: -6, y: 6, s: 1.2, label: "Copperleaf's ontology", tint: "teal" };
  const sch = { type: "block", x: -1, y: -7, s: 0.9, label: "schema.org", tint: "blue", tags: [{ text: "products, people, events" }] };
  const fibo = { type: "block", x: 6, y: -14, s: 0.9, label: "FIBO", tint: "amber", tags: [{ text: "finance" }] };
  const sno = { type: "block", x: 7, y: 1, s: 0.9, label: "SNOMED CT", tint: "rose", tags: [{ text: "medicine" }] };
  const dc = { type: "block", x: 14, y: -6, s: 0.9, label: "Dublin Core", tint: "violet", tags: [{ text: "documents and media" }] };
  const own = { type: "doc", x: 6, y: 8, s: 1.0, label: "Copperleaf's own: what late means", tint: "teal" };
  /* a draft with four mistakes */
  const whs = { type: "block", x: -5, y: -5, s: 1.0, label: "Warehouse", tint: "violet" };
  const leeds = { type: "block", x: -6, y: 6, s: 0.85, label: "Leeds warehouse", tint: "violet" };
  const shelf = { type: "block", x: 6, y: -6, s: 0.8, label: "Shelf", tint: "amber" };
  const cust = { type: "block", x: 6, y: 8, s: 0.95, label: "Customer", tint: "teal" };
  const client = { type: "block", x: 0, y: 14, s: 0.95, label: "Client", tint: "teal" };
  const menu = { type: "block", x: 14, y: 0, s: 0.85, label: "Canteen menu", tint: "sand" };
  /* keeping it alive */
  const vers = { type: "timeline", x: 0, y: -10, s: 1.0, label: "Versions, each with notes", segs: [{ w: 1, tint: "slate", text: "v1" }, { w: 1, tint: "slate", text: "v2" }, { w: 1, tint: "teal", text: "v3" }, { w: 1, tint: "green", text: "v4" }] };
  const app = { type: "block", x: 9, y: -13, s: 0.9, label: "Billing app", tint: "amber" };
  const owner = { type: "person", x: -9, y: 1, s: 1.3, label: "Owner", tint: "sand" };
  const notes = { type: "doc", x: 8, y: -2, s: 0.95, label: "v4 notes: what changed", lines: 3 };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const T = (text, tone, more) => Object.assign({ text, tone: tone || "" }, more);
  const wrap = (e, tags, more) => Object.assign({}, e, { tags }, more);
  return {
    title: "Let the questions decide the size",
    summary: "Modelling everything is 240 parts and a year before the first answer. Copperleaf writes six questions first and builds only the 20 parts they need. It reuses a standard where one fits, fixes four common mistakes and keeps the model alive.",
    plain: "the commonest failure is not a wrong ontology but a huge one that nobody finishes. This walk starts from the questions Copperleaf must answer and builds only what they need. Then it reuses a public standard where one fits, and fixes the four mistakes that cover most of what goes wrong. Last, it keeps the ontology alive, like software.",
    reallife: "Packing for a trip. Pack for the plans you have and the bag closes. Pack for every trip you might ever take and you never leave the house.",
    startby: "Press Next to tick the questions one group at a time. Watch the parts bar stay far below the ghost of modelling everything. Arrow keys work too.",
    terms: [
      ["ontology", "an agreed map of the kinds of thing in a business, how they link, and the rules about them"],
      ["competency question", "a real question the ontology must answer, used to decide what goes in"],
      ["part", "one class, link or value the ontology must hold"],
      ["class", "a kind of thing, such as Customer"],
      ["relationship", "a link from one thing to another"],
      ["data property", "a value about a thing, such as a date"],
      ["scope", "what is in and what is deliberately left out"],
      ["paid status", "whether an order has been paid"],
      ["ships as", "the link from an order to the parcel it travels in"],
      ["promised date", "the day the customer was told the parcel would arrive"],
      ["delivered date", "the day the parcel really arrived"],
      ["shared part", "a part two questions both need, built only once"],
      ["standard", "a public, agreed set of terms that many organisations use"],
      ["reuse", "starting from an existing standard instead of inventing new words"],
      ["schema.org", "a shared vocabulary for everyday things on web pages, read by search engines"],
      ["search engine", "a website that finds web pages for you"],
      ["offer", "a product's price and stock, as listed on a web page"],
      ["FIBO", "the Financial Industry Business Ontology, a standard for finance"],
      ["legal entity", "a company or other body the law treats as a person"],
      ["security", "something that can be bought and sold in finance, such as a share"],
      ["regulator", "the official body that sets and checks the rules for an industry"],
      ["insurer", "a company that pays out when something insured goes wrong"],
      ["SNOMED CT", "a standard set of clinical terms for health records"],
      ["procedure", "a medical treatment or operation"],
      ["finding", "something a doctor observes or measures"],
      ["Dublin Core", "a small standard for describing documents and media"],
      ["media", "pictures, sound and video files"],
      ["instance", "one real thing of a kind, such as the Leeds warehouse"],
      ["is a kind of", "the kind-of link: every member of one class belongs to another"],
      ["is a", "the link from one real thing to its kind"],
      ["part of", "the piece-of link: a shelf is part of a warehouse, not a kind of warehouse"],
      ["duplicate", "two terms that mean the same thing"],
      ["same as", "the link saying two names mean one and the same thing"],
      ["replaced by", "the pointer from a retired term to the term to use instead"],
      ["canteen", "a staff restaurant at a workplace"],
      ["singular", "naming one, such as Customer rather than customers"],
      ["CUST", "a short, capitalised code for customer: a different naming style"],
      ["version", "a numbered copy of the ontology, saved each time it changes"],
      ["v3, v4", "versions 3 and 4 of the ontology"],
      ["notes", "a short record with each version saying what changed"],
      ["owner", "the person who approves changes to a part of the ontology"],
      ["retired", "kept on record but no longer used, with a pointer to its replacement"],
      ["app", "a program people use, here built on the ontology"],
    ],
    metrics: [{ k: "parts", label: "Parts to build" }, { k: "weeks", label: "Weeks, roughly" }, { k: "ans", label: "Questions answered when done" }],
    legend: [{ kind: "msg", label: "a question's needs" }, { kind: "write", label: "a change approved" }, { kind: "bad", label: "a mistake" }],
    goals: [
      { text: "Why modelling everything means a year before the first answer", step: 1 },
      { text: "How competency questions decide what goes in, with shared parts built once", step: 4 },
      { text: "When to reuse a public standard, and when to write your own words", step: 5 },
      { text: "The four mistakes that cover most of what goes wrong", step: 7 },
      { text: "How names, versions, owners and retired terms keep an ontology alive", step: 8 },
    ],
    steps: [
      {
        short: "Everything", chapter: "problem", title: "Model everything, and wait a year",
        body: ["The commonest failure is not a wrong ontology. It is a <b>huge one</b> that nobody finishes.", "Model everything at Copperleaf: the canteen menu, office plants, every colour of every lamp. That is <b>240 parts</b> and 52 weeks, with no question answered until the end."],
        callout: { kind: "warn", text: "A year of work before the first answer. Most of it no question needs, and the business will have changed by then." },
        metrics: { parts: { v: 240, tone: "red" }, weeks: { v: 52, tone: "red" }, ans: { v: 0, tone: "red" } },
        focus: ["qs", "bar", "tl"],
        scene: { ents: { qs: qs(0, "0 answered when done", "red"), bar: bar(240, [T("240 parts", "red"), T("canteen menu, office plants, lamps…", "muted")], "rose"), tl: tl(52, "a year before the first answer", "red") },
          links: { need: L("qs", "bar", { style: "dashed" }) }, flows: [] },
      },
      {
        short: "One question", chapter: "concept", title: "Start from a real question",
        body: ["Start from <b>competency questions</b>: the real questions the business must answer. Copperleaf ticks one: how many customers do we have?", "It needs just <b>3 parts</b>: Customer, Order and paid status. About one week of work."],
        callout: { kind: "idea", text: "Put in only what the questions need. Everything else is left out, on purpose: that is the scope." },
        changes: ["+ Question 1 ticked", "~ 240 parts → 3", "~ 52 weeks → about 1"],
        metrics: { parts: 3, weeks: 1, ans: 1 },
        focus: ["qs", "bar", "tl"],
        scene: (p) => { p.ents.qs = qs(1, "1 ticked"); p.ents.bar = bar(3, [T("3 parts"), T("Customer, Order, paid status", "green")]); p.ents.tl = tl(1, "about 1 week");
          p.links.need = L("qs", "bar", { label: "needs" }); p.flows = [{ route: ["need"], kind: "msg", rate: 0.5, speed: 34 }]; return p; },
      },
      {
        short: "Two questions", chapter: "how", title: "A second question adds only what it needs",
        body: ["Tick a second question: which orders arrived late? It needs Order, Parcel, ships as, a promised date and a delivered date.", "Order is already built, so only <b>4 new parts</b> arrive. Parts shared by questions are <b>built once</b>."],
        table: { head: ["Question", "Parts it needs", "New"], rows: [["How many customers do we have?", "Customer, Order, paid status", "3"], ["Which orders arrived late?", "Order, Parcel, ships as, promised date, delivered date", "4 (Order is shared)"], ["Both", "7 parts, about 3 weeks", "7"]] },
        changes: ["+ Question 2 ticked", "+ Parcel, ships as, promised date, delivered date", "~ 3 parts → 7"],
        metrics: { parts: 7, weeks: 3, ans: 2 },
        focus: ["qs", "bar", "tl"],
        scene: (p) => { p.ents.qs = qs(2, "2 ticked"); p.ents.bar = bar(7, [T("7 parts"), T("+ Parcel, ships as, 2 dates", "green")]); p.ents.tl = tl(3, "about 3 weeks"); return p; },
      },
      {
        short: "All six", chapter: "technique", title: "Six questions: 20 parts, not 240",
        body: ["Add the other four: returns, business customers' spending, depots with late parcels, and who may refund. Each brings only <b>what it needs</b>.", "Six questions need <b>20 parts</b> and about 7 weeks. Grow the ontology one question at a time."],
        table: { head: ["", "Model everything", "Questions first"], rows: [["Parts", "240", "20"], ["Weeks, roughly", "52", "7"], ["Questions answered when done", "0", "6"]] },
        changes: ["+ Questions 3 to 6 ticked", "~ 7 parts → 20, about 7 weeks"],
        metrics: { parts: { v: 20, tone: "green" }, weeks: { v: 7, tone: "green" }, ans: { v: 6, tone: "green" } },
        focus: ["qs", "bar", "tl"],
        scene: (p) => { p.ents.qs = qs(6, "6 ticked", "green"); p.ents.bar = bar(20, [T("20 parts, not 240", "green")]); p.ents.tl = tl(7, "about 7 weeks", "green"); return p; },
      },
      {
        short: "Reuse", chapter: "technique", title: "Reuse a standard where one fits",
        body: ["Do not invent words a <b>public standard</b> already has. Partners, tools and search engines already understand it.", "Copperleaf reuses schema.org for its product pages. No standard says when an order counts as late, so that word is <b>its own</b>."],
        table: { head: ["Standard", "What it describes", "Reach for it when"], rows: [["schema.org", "everyday things on the web: products, organisations, people, events, offers", "your product pages should be understood by search engines"], ["FIBO", "finance: legal entities, loans, securities, ownership", "banks and insurers need one meaning for regulators and partners"], ["SNOMED CT", "medicine: conditions, procedures, body parts, findings", "health records must mean the same in every hospital"], ["Dublin Core", "documents and media: title, creator, date, subject", "describing files, reports and library items"], ["Your own", "what is special to you: what late means at Copperleaf", "no standard says it; link your terms to a standard where one is close"]] },
        changes: ["+ schema.org reused", "+ Copperleaf's own word: late"],
        metrics: { parts: 20, weeks: 7, ans: 6 },
        focus: ["onto", "sch", "own"],
        scene: { ents: { onto, sch, fibo, sno, dc, own },
          links: { ru: L("onto", "sch", { label: "reuses", style: "green", labelTone: "green" }), ow: L("onto", "own", { label: "writes its own" }) },
          flows: [{ route: ["ru"], kind: "msg", rate: 0.4, speed: 34 }] },
      },
      {
        short: "Mistakes", chapter: "problem", title: "Four mistakes cover most of it",
        body: ["A draft ontology for Copperleaf. Four pieces are wrong, and each is a <b>common mistake</b>.", "Ask of every piece: <b>one thing or a kind</b>? Part or kind? Already there? Does a question need it?"],
        table: { head: ["Mistake", "The piece"], rows: [["Class and instance mixed up", "Leeds warehouse is a class with no members"], ["Kind-of used for part-of", "Shelf is a kind of Warehouse"], ["A duplicate term", "Client and Customer, two classes, one meaning"], ["Modelling too much", "the staff canteen menu, in a delivery ontology"]] },
        changes: ["+ A draft with 4 mistakes, in red"],
        metrics: { parts: 20, weeks: 7, ans: 6 },
        scene: { ents: { whs, leeds: wrap(leeds, [T("a class, no members", "red")]), shelf, cust, client, menu: wrap(menu, [T("no question needs it", "red")]) },
          links: { lk: L("leeds", "whs", { label: "is a kind of", style: "red", labelTone: "red" }), sk: L("shelf", "whs", { label: "is a kind of", style: "red", labelTone: "red" }), dup: L("client", "cust", { label: "means the same", style: "red", labelTone: "red", heads: "both" }) },
          flows: [{ route: ["dup"], kind: "bad", rate: 0.35, speed: 30 }] },
      },
      {
        short: "Fixed", chapter: "solution", title: "Fix each piece",
        body: ["Leeds warehouse is <b>one real place</b>: an instance of Warehouse. A shelf is <b>part of</b> a warehouse, not a kind of one.", "Keep one class, Customer, and record Client as another name. Leave the canteen menu out: no delivery question needs it."],
        table: { head: ["The piece", "Fixed"], rows: [["Leeds warehouse", "an instance: Leeds warehouse is a Warehouse"], ["Shelf", "Shelf is part of Warehouse"], ["Client", "another name for Customer"], ["Canteen menu", "left out"]] },
        callout: { kind: "idea", text: "Ask of every piece: one thing or a kind? Part or kind? Already there? Does a question need it?" },
        changes: ["~ Leeds warehouse: class → instance", "~ is a kind of → part of", "~ Client: another name for Customer", "- Canteen menu"],
        metrics: { parts: 20, weeks: 7, ans: 6 },
        scene: (p) => { p.ents.leeds = wrap(leeds, [T("one real place", "green")], { tint: "paper", s: 0.75 }); delete p.ents.menu;
          p.links.lk = L("leeds", "whs", { label: "is a", style: "green", labelTone: "green" }); p.links.sk = L("shelf", "whs", { label: "part of", style: "green", labelTone: "green" });
          p.ents.client = wrap(client, [T("another name", "green")], { state: "dim" }); p.links.dup = L("client", "cust", { label: "same as", style: "green", labelTone: "green" });
          p.flows = []; return p; },
      },
      {
        short: "Keep it alive", chapter: "how", title: "Treat it like software, and keep it alive",
        body: ["<b>Version</b> every change and say what changed, so the billing app built on v3 does not break when v4 arrives.", "Every part has an <b>owner</b> who approves changes. Never delete a term silently: Client is marked retired and points to Customer."],
        table: { head: ["Habit", "At Copperleaf"], rows: [["Name", "classes singular, one style: Customer, not customers or CUST"], ["Version", "every change numbered, with notes saying what changed"], ["Owner", "one for every part, who approves changes"], ["Retire, never delete", "Client is marked retired and points to Customer"]] },
        changes: ["+ Versions v1 to v4, each with notes", "+ An owner who approves changes", "~ Client: retired, points to Customer"],
        metrics: { parts: 20, weeks: 7, ans: 6 },
        scene: { ents: { vers, app: wrap(app, [T("built on v3: still works", "green")]), owner: wrap(owner, [T("approves changes")]), notes,
            cust: wrap(cust, [T("not customers, not CUST", "muted")], { x: 0, y: 8 }), client: wrap(client, [T("retired: use Customer", "muted")], { x: -6, y: 14, state: "dead" }) },
          links: { ap: L("owner", "vers", { label: "approves" }), v3: L("vers", "app", { label: "v3" }), nt: L("vers", "notes"), rp: L("client", "cust", { label: "replaced by", style: "dashed" }) },
          flows: [{ route: ["ap"], kind: "write", rate: 0.4, speed: 34 }, { route: ["nt"], kind: "msg", rate: 0.4, speed: 34 }] },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Modelling everything is <b>240 parts</b> and a year before the first answer.", "Write the <b>questions first</b> and build only what they need: 20 parts for six questions, shared parts built once.", "<b>Reuse</b> a public standard where one fits; write your own words only for what is special to you.", "Watch for four mistakes: <b>instances as classes</b>, parts as kinds, duplicates and too much scope.", "Keep it alive: one naming style, <b>versions</b> with notes, an owner, and retired terms that point to their replacement."],
        callout: { kind: "next", text: "Below, tick the questions and watch the parts list grow, sort ten draft pieces by their mistake, and pick a standard for eight projects." },
        metrics: { parts: 20, weeks: 7, ans: 6 },
        frame: "all",
        scene: { ents: { qs: qs(6, "6 questions first", "green"), bar: bar(20, [T("20 parts, not 240", "green")]), tl: tl(7, "about 7 weeks", "green"),
            sch: Object.assign({}, sch, { x: -3, y: -9, tags: [] }), owner: wrap(owner, [T("keeps it alive")], { x: -13, y: -1 }) },
          links: { need: L("qs", "bar", { label: "needs" }), ru: L("bar", "sch", { label: "reuses", style: "green", labelTone: "green" }), ow: L("owner", "bar", { label: "owns" }) },
          flows: [{ route: ["need"], kind: "msg", rate: 0.5, speed: 34 }] },
      },
    ],
  };
})();
