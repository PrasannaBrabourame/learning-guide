/* Walkthrough on the Ontology at work tab: Copperleaf puts one business layer over its three systems and builds it
   in the tab's five steps. It agrees the model, maps eight columns onto the Customer (two of them traps), matches
   six records into three customers, lets a support agent and the AI help agent refund only through a checked,
   logged action, and governs the model itself. Every name, value and count is the tab's own: C-88, A-5530,
   Meera Rao, card 4417, LS1 4AB, records A to F, 11 wrong pairs, limits of £100 and £50, Refund R-301. */
(window.WALKS = window.WALKS || {})["ontology-onwork"] = (function () {
  /* the three systems stand in a column on the left in every scene that needs them */
  const sales = { type: "db", x: -17.5, y: 4.5, s: 0.95, label: "Sales", tint: "blue" };
  const bill = { type: "db", x: -11, y: 11, s: 0.95, label: "Billing", tint: "amber" };
  const wh = { type: "db", x: -4.5, y: 17.5, s: 0.95, label: "Warehouse", tint: "violet" };
  const layer = { type: "zone", x: -6, y: -6, w: 12, d: 12, label: "The business layer", labelAt: "back", tint: "teal" };
  const cust = { type: "block", x: -2.5, y: 2.5, s: 1.0, label: "Customer", tint: "teal" };
  const ord = { type: "block", x: 2.5, y: -2.5, s: 1.0, label: "Order", tint: "blue" };
  const dash = { type: "device", x: 7, y: -15, s: 0.95, label: "Dashboards" };
  const agent = { type: "model", x: 15, y: -7, s: 0.95, label: "AI agent", tint: "violet" };
  /* eight columns: Sales client_no, full_name, email; Billing acct_id, email_addr, card_last4; Warehouse recipient, postcode */
  const SYS = ["blue", "blue", "blue", "amber", "amber", "amber", "violet", "violet"];
  const cols = (done, tagText, tone) => ({ type: "cells", x: -4, y: 4, n: 8, cols: 4, s: 1.3, label: "8 columns",
    fill: SYS.map((t, i) => (done[i] === "out" ? null : done[i] ? { t, state: "good" } : t)), tags: [{ text: tagText, tone: tone || "" }] });
  const custM = { type: "block", x: -3, y: -9, s: 1.0, label: "Customer", tint: "teal" };
  const ordM = { type: "block", x: 11, y: -11, s: 0.9, label: "Order", tint: "blue" };
  const addr = { type: "block", x: 11, y: 3, s: 0.9, label: "Address", tint: "amber" };
  /* six records: A Sales, B Billing, C Warehouse, D Sales, E Billing, F Warehouse */
  const recs = (fill, tagText, tone) => ({ type: "cells", x: -4, y: 4, n: 6, cols: 3, s: 1.7, label: "6 records", glyphs: ["A", "B", "C", "D", "E", "F"], fill, tags: [{ text: tagText, tone: tone || "" }] });
  const one = { type: "block", x: 5, y: -5, s: 1.1, label: "1 customer?", tint: "rose", state: "hot", tags: [{ text: "everyone merged", tone: "red" }] };
  const c1 = { type: "block", x: -1, y: -11, s: 0.9, label: "Asha Rao (A, B, C)", tint: "teal" };
  const c2 = { type: "block", x: 6, y: -6, s: 0.9, label: "Asha Rao (D)", tint: "rose" };
  const c3 = { type: "block", x: 11, y: 1, s: 0.9, label: "Ben Ode (E, F)", tint: "green" };
  /* the refund action, the people who ask for it, and what it touches */
  const sup = { type: "person", x: -14, y: 6, s: 1.3, label: "Support agent", tint: "sand", tags: [{ text: "limit £100", tone: "muted" }] };
  const ai = { type: "model", x: -6, y: 14, s: 0.9, label: "AI help agent", tint: "violet", tags: [{ text: "limit £50", tone: "muted" }] };
  const act = { type: "block", x: -2, y: 2, s: 1.15, label: "Refund action", tint: "green", tags: [{ text: "checks who, and the limit", tone: "muted" }] };
  const ord1 = { type: "doc", x: 0, y: -10, s: 1.0, label: "Order 1001", lines: 3 };
  const billA = { type: "db", x: 9, y: -3, s: 0.95, label: "Billing", tint: "amber" };
  const log = (n, tagText) => ({ type: "doc", x: 6, y: 8, s: 1.0, label: "The log", lines: n, pile: 1, tint: "slate", tags: tagText ? [{ text: tagText, tone: "muted" }] : [] });
  /* looking after the model itself */
  const owner = { type: "person", x: -12, y: 6, s: 1.3, label: "Owner", tint: "sand" };
  const review = { type: "crowd", x: -5, y: 13, s: 0.9, n: 3, label: "Review" };
  const vers = { type: "timeline", x: 6, y: -12, s: 1.0, label: "Model versions", segs: [{ w: 1, tint: "slate", text: "v1" }, { w: 1, tint: "slate", text: "v2" }, { w: 1, tint: "green", text: "v3" }] };
  const clog = { type: "doc", x: 14, y: -4, s: 1.0, label: "Change log", lines: 4, tint: "teal" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const T = (text, tone) => ({ text, tone: tone || "" });
  const wrap = (e, tags) => Object.assign({}, e, { tags });
  const fanIn = { si: L("sales", [-6, 3]), bi: L("bill", [-6, 6], { label: "mapped in" }), wi: L("wh", [-3, 6]) };
  const big = {
    ents: { sales, bill, wh, layer, cust, ord: wrap(ord, [T("action: refund an order"), T("action: change an address")]), dash, agent },
    links: Object.assign({}, fanIn, { pl: L("cust", "ord", { label: "places" }), dO: L([3, -6], "dash"), aO: L([6, -3], "agent", { label: "read and write", heads: "both" }) }),
    flows: [{ route: ["bi"], kind: "msg", rate: 0.5, speed: 36 }, { route: ["aO"], kind: "req", back: "res", bounce: true, rate: 0.45, speed: 40 }],
  };
  const feed = { sc: L("sales", "cols"), bc: L("bill", "cols"), wc: L("wh", "cols") };
  return {
    title: "One business layer, built in five steps",
    summary: "Copperleaf puts one business layer over its three systems. It maps eight columns onto the Customer and matches six records into three customers. People and an AI agent change data only through checked, logged actions.",
    plain: "in a business, an ontology often works as a layer over every system: object types, link types and actions. This walk builds Copperleaf's in the five steps on this tab. It agrees the model, maps eight columns and matches six records. Then it runs a refund action for a person and an AI agent, and looks after the model itself.",
    reallife: "Moving three old address books into one shared phone book. Agree what a contact is, copy each column to the right field and merge duplicate contacts. Then let only some people edit, and keep a note of every change.",
    startby: "Press Next to build the layer one step at a time. Watch the columns turn green, the records sort into customers, and the log grow. Arrow keys work too.",
    terms: [
      ["ontology", "an agreed map of the kinds of thing in a business, how they link, and the rules about them"],
      ["business layer", "one agreed model of the business that sits over every system"],
      ["object type", "a kind of thing in the business layer, such as Customer or Order"],
      ["link type", "a kind of link between objects, such as a Customer places an Order"],
      ["action", "an allowed change to objects, with its own checks, defined in the ontology"],
      ["data platform", "a product that gathers a company's data in one place to work with it"],
      ["Palantir Foundry", "a data platform built around objects, links and actions"],
      ["semantic layer", "a part of an analytics tool that defines each measure once, so it means one thing everywhere"],
      ["analytics", "turning data into charts and numbers that help people decide"],
      ["metric", "a number a business tracks, such as revenue"],
      ["revenue", "the money a business takes from its sales"],
      ["knowledge-graph database", "a database that stores the objects and the links between them directly"],
      ["dashboard", "a screen of charts and numbers that people check"],
      ["AI", "artificial intelligence: software that does tasks that need judgement, such as answering questions"],
      ["AI agent", "an AI program that can take steps on its own, such as looking things up or running actions"],
      ["mapping", "a note saying which column in a system means which property in the ontology"],
      ["column", "one named field in a system's table, such as email"],
      ["property", "one value an object carries, such as an email"],
      ["source key", "a system's own ID for a record, kept so you can trace back to it"],
      ["ID", "a code that names exactly one record"],
      ["recipient", "the person a parcel is addressed to, who may not be the buyer"],
      ["sensitive data", "details such as payment cards that should only be copied where truly needed"],
      ["postcode", "the short code for an area of streets in an address"],
      ["LS1", "the first half of a Leeds postcode, naming the area"],
      ["entity resolution", "deciding which records describe the same real thing, and joining them into one"],
      ["record", "one row about one thing in one system"],
      ["matching rule", "a test that says two records are probably the same, such as the same email"],
      ["false merge", "two different real people joined into one by mistake"],
      ["missed match", "one real person left as two separate records"],
      ["permission", "who is allowed to run an action"],
      ["limit", "the largest amount a role may approve on its own"],
      ["refund", "money paid back to a customer"],
      ["support agent", "a person who answers customers and sorts out their problems"],
      ["AI help agent", "Copperleaf's chat assistant for customers, which can run some actions"],
      ["finance", "the team that handles money, payments and refunds"],
      ["warehouse lead", "the person in charge of the warehouse floor"],
      ["log", "a record of every action tried: who, what, when and the result"],
      ["write-back", "an action's change being saved to the system underneath"],
      ["govern", "look after the model: who owns it, how it changes, and a record of every change"],
      ["owner", "the person who answers for the model"],
      ["version", "a numbered copy of the model, saved each time it changes"],
      ["v1, v2, v3", "versions 1, 2 and 3 of the model; v3 is the current one"],
      ["review", "a check by other people before a change goes in"],
      ["change log", "a list of every change to the model: what, who and when"],
    ],
    metrics: [{ k: "built", label: "Steps built" }, { k: "cust", label: "Customers found" }, { k: "log", label: "Log lines" }],
    legend: [{ kind: "msg", label: "data mapped in" }, { kind: "req", label: "a request" }, { kind: "write", label: "a change written" }, { kind: "bad", label: "refused" }],
    goals: [
      { text: "What object types, link types and actions are", step: 1 },
      { text: "How to map columns by meaning, and spot the two traps", step: 3 },
      { text: "Which matching rules find three customers with no mistakes", step: 5 },
      { text: "Why every change, by a person or an AI agent, goes through a checked and logged action", step: 7 },
      { text: "Why the model itself needs owners, versions and a change log", step: 8 },
    ],
    steps: [
      {
        short: "One layer", chapter: "concept", title: "One agreed model, over every system",
        body: ["Copperleaf agrees one model of its business, from real questions. Each kind of thing becomes an <b>object type</b>: Customer, Order. The links become <b>link types</b>: a Customer places an Order.", "The changes people may make become <b>actions</b>, such as refund an order. Dashboards and AI agents read and write through this one layer."],
        table: { head: ["Where you meet it", "What it does"], rows: [["Data platforms, such as Palantir Foundry", "call the layer the Ontology: object, link and action types"], ["Semantic layers in analytics tools", "a lighter version for metrics, so revenue means one thing in every chart"], ["Knowledge-graph databases", "store the objects and links directly"]] },
        callout: { kind: "warn", text: "Skip agreeing the model and each team builds its own. The three different customer counts come back." },
        metrics: { built: "1 of 5", cust: null, log: null },
        scene: big,
      },
      {
        short: "Map columns", chapter: "how", title: "Map each column by what it means",
        body: ["Eight columns from three systems. A <b>mapping</b> points each one at a property of the Customer object.", "Map by <b>meaning</b>, not by column name. Sales' email and Billing's email_addr hold the same thing, so both land on one email."],
        table: { head: ["Column (system)", "Value", "Goes to"], rows: [["client_no (Sales)", "C-88", "a source key"], ["full_name (Sales)", "Asha Rao", "name"], ["email (Sales), email_addr (Billing)", "asha.rao@mail.test", "email: two names, one meaning"], ["acct_id (Billing)", "A-5530", "another source key, not a second customer"]] },
        changes: ["+ 5 columns mapped onto the Customer", "+ 2 source keys kept, to trace back"],
        metrics: { built: "1 of 5", cust: null, log: null },
        focus: ["cols", "cust", "ord"],
        scene: { ents: { sales, bill, wh, cols: cols([1, 1, 1, 1, 1, 0, 0, 0], "5 of 8 mapped"), cust: wrap(custM, [T("name: Asha Rao"), T("email: asha.rao@mail.test"), T("source keys: C-88, A-5530")]), ord: ordM },
          links: Object.assign({}, feed, { cm: L("cols", "cust", { label: "mapped" }), pl: L("cust", "ord", { label: "places" }) }),
          flows: [{ route: ["cm"], kind: "msg", rate: 0.5, speed: 36 }] },
      },
      {
        short: "Two traps", chapter: "problem", title: "Two columns that look right, and are not",
        body: ["The recipient column says <b>Meera Rao</b>. She is not the buyer: the parcel was a gift for her sister. She goes on the Address, with postcode LS1 4AB.", "card_last4 says 4417. No question needs it on the Customer, and copying it spreads <b>sensitive data</b>. Leave it out."],
        pair: [{ title: "Mapped by column name", text: "The Customer gets two names, Asha Rao and Meera Rao, and a card number nobody needs." }, { title: "Mapped by meaning", text: "One name. Meera Rao and LS1 4AB sit on the Address, linked to the order. The card stays out.", tone: "green" }],
        callout: { kind: "warn", text: "Skip careful mapping and wrong columns land in the wrong place: a gift recipient becomes the customer." },
        changes: ["+ Address, linked to the order", "~ recipient and postcode → Address", "- card_last4 left out"],
        metrics: { built: "2 of 5", cust: null, log: null },
        focus: ["cols", "cust", "ord", "addr"],
        scene: (p) => { p.ents.cols = cols([1, 1, 1, 1, 1, "out", 1, 1], "8 of 8 right", "green"); p.ents.addr = wrap(addr, [T("recipient: Meera Rao"), T("postcode: LS1 4AB")]);
          p.links.go = L("ord", "addr", { label: "goes to" }); p.links.ca = L("cols", "addr");
          p.flows = [{ route: ["cm"], kind: "msg", rate: 0.4, speed: 36 }, { route: ["ca"], kind: "msg", rate: 0.4, speed: 36 }]; return p; },
      },
      {
        short: "Name, postcode", chapter: "problem", title: "Match on name and postcode, and strangers merge",
        body: ["Six records from three systems describe <b>three real people</b>. A record joins a group when any rule switched on says it matches.", "Switch on same name and same postcode. Everyone lands in <b>one group</b>: 1 customer instead of 3, with 11 pairs of different people merged."],
        table: { head: ["Records", "Joined by", "The truth"], rows: [["A and D", "same name, Asha Rao", "two different people"], ["A and E", "same postcode, LS1 4AB", "Asha and Ben, at one postcode"], ["C and F", "same postcode, LS1 4AB", "Asha and Ben again"]] },
        callout: { kind: "warn", text: "A false merge can send one person's order history to another." },
        changes: ["+ Rules on: same name, same postcode", "~ 6 records → 1 customer"],
        metrics: { built: "2 of 5", cust: { v: 1, tone: "red" }, log: null },
        focus: ["recs", "one"],
        scene: { ents: { sales, bill, wh, recs: recs(["blue", "amber", "violet", "blue", "amber", "violet"].map((t) => ({ t, state: "bad" })), "rules: same name, same postcode", "red"), one },
          links: { sc: L("sales", "recs"), bc: L("bill", "recs"), wc: L("wh", "recs"), r1: L("recs", "one", { style: "red" }) },
          flows: [{ route: ["r1"], kind: "bad", rate: 0.5, speed: 36 }] },
      },
      {
        short: "Email, phone", chapter: "technique", title: "Match on email and phone: three customers, no mistakes",
        body: ["Switch to same email and same phone. They belong to <b>one person</b>, while names and postcodes are shared by strangers and housemates.", "Three customers, no mistakes. Skip this step and one customer is counted three times, or <b>two strangers</b> become one."],
        table: { head: ["Rule", "Joins", "Result"], rows: [["same email", "A and B", "Asha Rao"], ["same phone", "A and C; E and F", "Asha Rao; Ben Ode"], ["neither", "D stays alone", "a different Asha Rao"]] },
        callout: { kind: "idea", text: "Match on what belongs to one person, such as an email or a phone. A shared name or a shared address alone merges strangers." },
        changes: ["~ Rules: same email, same phone", "~ 1 customer → 3, with 0 wrong pairs and 0 missed"],
        metrics: { built: "3 of 5", cust: { v: 3, tone: "green" }, log: null },
        focus: ["recs", "c1", "c2", "c3"],
        scene: (p) => { p.ents.recs = recs(["teal", "teal", "teal", "rose", "green", "green"].map((t) => ({ t, state: "good" })), "rules: same email, same phone", "green");
          delete p.ents.one; delete p.links.r1; p.ents.c1 = c1; p.ents.c2 = c2; p.ents.c3 = c3;
          p.links.k1 = L("recs", "c1", { style: "green" }); p.links.k2 = L("recs", "c2", { style: "green" }); p.links.k3 = L("recs", "c3", { style: "green" });
          p.flows = [{ route: ["k1"], kind: "write", rate: 0.4, speed: 36 }, { route: ["k2"], kind: "write", rate: 0.4, speed: 36 }, { route: ["k3"], kind: "write", rate: 0.4, speed: 36 }]; return p; },
      },
      {
        short: "Actions", chapter: "solution", title: "Every change goes through an action",
        body: ["A support agent asks to refund <b>£49</b> on order 1001. The refund action checks who is asking and the limit before it changes anything.", "£49 is within the £100 limit, so Refund R-301 is created and written back to billing. <b>£180 is refused</b>: over the limit, so it goes to finance."],
        table: { head: ["Action", "Who may run it"], rows: [["Refund", "support up to £100; finance any amount; warehouse leads never"], ["Change delivery address", "only before the order ships"], ["Mark parcel P-77 lost", "only warehouse leads"]] },
        callout: { kind: "warn", text: "Skip actions and people and agents edit raw tables, with no checks and no trail." },
        changes: ["+ Refund R-301, linked to order 1001", "+ £180 refused and sent to finance", "+ 2 lines in the log"],
        metrics: { built: "4 of 5", cust: 3, log: 2 },
        focus: ["sup", "act", "ord", "billw"],
        scene: { ents: { sup, act, ord: wrap(ord1, [T("refunded £49", "green"), T("Refund R-301 linked")]), billw: billA, log: log(2) },
          links: { a1: L("sup", "act"), a2: L("act", "ord", { label: "refunds" }), a3: L("act", "billw", { label: "write-back" }), a4: L("act", "log") },
          flows: [{ route: ["a1", "a2"], kind: "req", label: "refund £49", rate: 0.25, speed: 36 }, { route: ["a1"], kind: "bad", label: "refund £180", fail: 0.8, rate: 0.25, speed: 36 }, { route: ["a3"], kind: "write", rate: 0.4, speed: 36 }, { route: ["a4"], kind: "msg", rate: 0.4, speed: 36 }] },
      },
      {
        short: "AI agent", chapter: "insight", title: "The AI agent gets the same checks, no more",
        body: ["Now the AI help agent tries the same two refunds. It gets exactly the <b>same checks</b> as a person, with a lower limit: £50.", "£49 goes through once the customer confirms in the chat. £180 is refused. Every attempt, done or refused, gets a line in the <b>log</b>."],
        table: { head: ["Who", "Refund £49", "Refund £180"], rows: [["Support agent", "done", "refused: sent to finance"], ["AI help agent", "done, once the customer confirms", "refused: over £50"], ["Finance", "done", "done"], ["Warehouse lead", "refused", "refused"]] },
        callout: { kind: "idea", text: "The rule lives in the action, so every app and agent gets it." },
        changes: ["+ AI help agent, limit £50", "+ 2 more log lines: 4 tries, all logged"],
        metrics: { built: "4 of 5", cust: 3, log: 4 },
        focus: ["ai", "act", "log", "ord"],
        scene: (p) => { p.ents.ai = ai; p.links.a5 = L("ai", "act"); p.ents.log = log(4, "4 tries, all logged");
          p.flows = [{ route: ["a5", "a2"], kind: "req", label: "refund £49", rate: 0.25, speed: 36 }, { route: ["a5"], kind: "bad", label: "refund £180", fail: 0.8, rate: 0.25, speed: 36 }, { route: ["a4"], kind: "msg", rate: 0.5, speed: 36 }]; return p; },
      },
      {
        short: "Govern", chapter: "tradeoff", title: "Look after the model itself",
        body: ["The model is never finished. <b>Govern</b> it: an owner, versions, reviews, and a change log for the model itself.", "Skip this and the model <b>drifts away</b> from the business, and nobody trusts it."],
        pair: [{ title: "Governed", text: "An owner, numbered versions, a review before each change, and a log of every change. People trust it.", tone: "green" }, { title: "Left alone", text: "The model drifts away from the business, and nobody trusts it." }],
        changes: ["+ An owner and a review", "+ Versions v1 to v3, and a change log"],
        metrics: { built: { v: "5 of 5", tone: "green" }, cust: 3, log: 4 },
        scene: { ents: { layer, cust, ord, owner, review, vers, clog },
          links: { pl: L("cust", "ord", { label: "places" }), ow: L("owner", [-6, 3], { label: "owns" }), rv: L("review", [-3, 6], { label: "reviews" }), vs: L([3, -6], "vers"), cl: L([6, -3], "clog", { label: "every change" }) },
          flows: [{ route: ["rv"], kind: "msg", rate: 0.4, speed: 34 }, { route: ["cl"], kind: "write", rate: 0.4, speed: 34 }] },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Each kind of thing is an <b>object type</b>, each link a <b>link type</b>, and each allowed change an <b>action</b>.", "<b>Map by meaning</b>, not by column name: a gift recipient is not the buyer, and a card number stays out.", "<b>Match</b> on what belongs to one person, such as an email or a phone. A shared name or postcode merges strangers.", "Every change goes through an <b>action</b> that checks who is asking and writes a <b>log</b> line, for people and AI agents alike.", "<b>Govern</b> the model with an owner, versions, reviews and a change log."],
        callout: { kind: "next", text: "Below, map the eight columns yourself, switch matching rules on and off, and run actions as each role." },
        metrics: { built: "5 of 5", cust: 3, log: 4 },
        frame: "all",
        scene: { ents: Object.assign({}, big.ents, { dash: wrap(dash, [T("one count: 3 customers", "green")]) }), links: big.links, flows: big.flows },
      },
    ],
  };
})();
