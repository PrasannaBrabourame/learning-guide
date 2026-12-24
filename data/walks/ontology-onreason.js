/* Walkthrough on the Reasoning tab: Copperleaf's reasoner applies four kinds of rule to eight typed-in facts, round
   by round, until nothing new appears; a rule switched off loses every fact that hung on it; a missing record reads as
   "no" in a database and "not known" in an ontology; and the reasoner catches a clash, then decides two names are one
   customer. Every fact and count is the tab's own: 8 stated, 6 in round 1, 2 in round 2, 5 with transitive off. */
(window.WALKS = window.WALKS || {})["ontology-onreason"] = (function () {
  const rsn = { type: "chip", x: 0, y: 0, s: 1.35, label: "The reasoner" };
  const rules = { type: "doc", x: -12, y: -4, s: 1.0, pile: 2, lines: 4, label: "The rules, in OWL", tint: "violet" };
  /* sixteen slots: the 8 facts typed in, then what each round works out */
  const facts = (r1, r2) => ({ type: "cells", x: 7, y: 9, n: 16, cols: 8, s: 1.05, label: "Facts",
    fill: Array.from({ length: 16 }, (_, i) => (i < 8 ? "sand" : i < 8 + r1 ? "green" : i < 8 + r1 + r2 ? "teal" : null)) });
  const lina = { type: "block", x: -10, y: 10, s: 0.9, label: "Lina", tint: "teal" };
  /* Shelf 4 inside the Leeds hub, inside the North region, inside the UK network */
  const uk = { type: "zone", x: 5, y: -15, w: 12, d: 12, label: "UK network", labelAt: "back", tint: "slate" };
  const north = { type: "zone", x: 7, y: -13, w: 8, d: 8, label: "North region", labelAt: "right", tint: "blue" };
  const leeds = { type: "zone", x: 9, y: -11, w: 4, d: 4, label: "Leeds hub", labelAt: "left", tint: "green" };
  const shelf = { type: "block", x: 11, y: -9, s: 0.55, label: "Shelf 4", tint: "amber" };
  const db = { type: "db", x: -10, y: 10, s: 1.1, label: "A database", tint: "blue" };
  const rec = { type: "doc", x: 3, y: 11, s: 0.95, lines: 2, label: "Order 1003: no delivery recorded" };
  /* from the clash on, Lina sits right of the reasoner, where the hub zones were, so the recap's frame stays tight */
  const lina2 = Object.assign({}, lina, { x: 8, y: -8 });
  const o1002 = { type: "doc", x: 5, y: -17, s: 1.0, label: "Order 1002" };
  const lpl = { type: "block", x: 14, y: -14, s: 0.9, label: "Lina Park Ltd", tint: "teal" };
  const T = (text, tone) => ({ text, tone: tone || "" });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const read = { route: ["r"], kind: "msg", label: "rule", rate: 0.3, speed: 34 };
  const partA = { ents: { rsn, rules, uk, north, leeds, shelf: Object.assign({}, shelf, { tags: [T("part of Leeds hub", "muted")] }), lina: Object.assign({}, lina, { tags: [T("a Business customer", "muted")] }), facts: facts(0, 0) },
    links: { r: L("rules", "rsn"), f: L("rsn", "facts") }, flows: [read] };
  return {
    title: "The reasoner works out what nobody typed in",
    summary: "Copperleaf's reasoner applies its rules to eight typed-in facts, round by round, until nothing new appears. Then a missing record means no to a database and not known to an ontology. Last, the reasoner catches a clash and decides two names are one customer.",
    plain: "because an ontology writes its rules down, a program called a reasoner can follow them. This walk gives it eight facts Copperleaf typed in and four kinds of rule, and watches it work out eight more, round by round. Then it compares a database and an ontology on a missing record. Last, the reasoner refuses a contradiction and spots that two names are one customer.",
    reallife: "A detective's notebook. The butler was in the kitchen; the kitchen is in the east wing; so the butler was in the east wing. Each new line comes from two old ones and a rule, and some conclusions need two rounds of thinking.",
    startby: "Press Next to run the reasoner one round at a time. Watch the green facts fill the tray and the tags grow on Lina and on Shelf 4. Arrow keys work too.",
    terms: [
      ["reasoner", "a program that follows an ontology's rules to work out new facts and spot contradictions"],
      ["OWL", "the Web Ontology Language: the standard way of writing ontology rules, built on RDF"],
      ["RDF", "the standard way of writing facts as triples"],
      ["stated fact", "a fact someone typed in or loaded"],
      ["inferred fact", "a fact the reasoner worked out"],
      ["subclass", "a narrower kind: every member of it is a member of the broader kind"],
      ["transitive", "a link that chains from A to B to C, such as part of"],
      ["inverse", "the same link read backwards, with its own name"],
      ["symmetric", "a link that runs both ways"],
      ["disjoint", "two kinds that can never overlap"],
      ["round", "one pass applying every rule to every fact"],
      ["Party", "the broadest kind here: every Customer is a Party"],
      ["hub", "a large depot that parcels pass through"],
      ["closed world", "the assumption that whatever is not recorded is false, as in most databases"],
      ["open world", "the assumption that whatever is not recorded is simply not known, as in OWL ontologies"],
      ["not known", "neither proved true nor proved false"],
      ["contradiction", "facts and rules that cannot all be true; a clash"],
      ["consistent", "no rule is broken anywhere in the facts"],
      ["same customer", "the reasoner's conclusion that two names point to one thing; OWL calls it same as"],
      ["unique name assumption", "treating different names as different things, which OWL does not do unless told"],
      ["Ltd", "short for limited company: a business"],
    ],
    metrics: [{ k: "stated", label: "Facts typed in" }, { k: "worked", label: "Worked out" }, { k: "round", label: "Rounds" }],
    legend: [{ kind: "msg", label: "a rule being read" }, { kind: "write", label: "a fact worked out" }, { kind: "bad", label: "a clash" }],
    goals: [
      { text: "How a reasoner works out facts, one round at a time", step: 3 },
      { text: "Why switching off one rule loses every fact that hung on it", step: 4 },
      { text: "Why a missing fact means no to a database and not known to an ontology", step: 6 },
      { text: "How the reasoner catches a clash, and when it decides two names are one", step: 8 },
    ],
    steps: [
      {
        short: "Eight facts", chapter: "concept", title: "Eight facts typed in, four kinds of rule",
        body: ["Copperleaf has typed in eight facts, such as Lina is a Business customer and Shelf 4 is part of the Leeds hub. Its ontology writes its rules down in <b>OWL</b>, the Web Ontology Language.", "A <b>reasoner</b> is a program that follows those rules to work out <b>facts nobody typed in</b>."],
        table: { head: ["Kind of rule", "Plain meaning"], rows: [["Subclass", "every member of the narrow kind is in the broad kind"], ["Transitive", "a link that chains: A to B, B to C, so A to C"], ["Inverse", "a link read backwards has its own name"], ["Symmetric", "a link that runs both ways"]] },
        metrics: { stated: 8, worked: 0, round: 0 },
        focus: ["rsn", "rules", "facts", "lina", "shelf"],
        scene: partA,
      },
      {
        short: "Round 1", chapter: "how", title: "Round 1: every rule, every fact",
        body: ["The reasoner applies every rule to every fact. <b>Six new facts</b> arrive, each with the rule that gave it.", "Lina is a Business customer, and every Business customer is a Customer, so <b>Lina is a Customer</b>. Shelf 4 is in the Leeds hub, which is in the North region, so <b>Shelf 4 is part of the North region</b>."],
        table: { head: ["Worked out in round 1", "Rule"], rows: [["Lina is a Customer", "subclass"], ["Business customer is a kind of Party", "subclass"], ["Shelf 4 part of North region; Leeds hub part of UK network", "transitive"], ["Order 1001 is placed by Asha", "inverse"], ["Ben shares an address with Asha", "symmetric"]] },
        changes: ["+ 6 facts worked out, in green"],
        metrics: { stated: 8, worked: { v: 6, tone: "green" }, round: 1 },
        focus: ["rsn", "facts", "lina", "shelf"],
        scene: (p) => { p.ents.facts = facts(6, 0); p.ents.lina.tags = [T("a Business customer", "muted"), T("so a Customer", "green")]; p.ents.shelf.tags = [T("part of Leeds hub", "muted"), T("so part of North region", "green")];
          p.flows = [read, { route: ["f"], kind: "write", label: "round 1", rate: 0.45, speed: 40 }]; return p; },
      },
      {
        short: "Round 2", chapter: "how", title: "Round 2: new facts combine into more",
        body: ["Facts from round 1 meet the rules again. Lina is a Customer, and every Customer is a Party, so <b>Lina is a Party</b>. Shelf 4 is part of the North region, so it is <b>part of the UK network</b>.", "Round 3 adds nothing, so the reasoner stops: <b>8 facts</b> worked out that nobody typed in."],
        callout: { kind: "idea", text: "Lina is a Party only in round 2: it needs round 1's Lina is a Customer first. Some conclusions take two rounds of thinking." },
        changes: ["+ 2 more facts in round 2", "~ Round 3: nothing new, so it stops"],
        metrics: { stated: 8, worked: { v: 8, tone: "green" }, round: 2 },
        focus: ["rsn", "facts", "lina", "shelf"],
        scene: (p) => { p.ents.facts = facts(6, 2); p.ents.lina.tags.push(T("so a Party", "green")); p.ents.shelf.tags.push(T("so part of UK network", "green"));
          p.flows = [read, { route: ["f"], kind: "write", label: "round 2", rate: 0.35, speed: 40 }]; return p; },
      },
      {
        short: "Rule off", chapter: "tradeoff", title: "Switch a rule off, and its facts never arrive",
        body: ["Switch the <b>transitive</b> rule off and start again. Shelf 4 stays part of the Leeds hub, and nothing more.", "The three part-of facts that depended on the rule <b>never arrive</b>: 5 facts worked out instead of 8. Nothing warns you. They are simply not there."],
        pair: [{ title: "All four rules", text: "8 facts worked out. Shelf 4 is part of the UK network.", tone: "green" }, { title: "Transitive off", text: "5 facts worked out. Is shelf 4 part of the UK network? Not worked out." }],
        changes: ["- Transitive rule switched off", "- 3 part-of facts never arrive"],
        metrics: { stated: 8, worked: { v: 5, tone: "red" }, round: 2 },
        focus: ["rsn", "rules", "facts", "shelf"],
        scene: (p) => { p.ents.facts = Object.assign(facts(4, 1), { tags: [T("3 never arrive", "red")] }); p.ents.shelf.tags = [T("part of Leeds hub", "muted"), T("nothing more", "red")];
          p.ents.rules = Object.assign({}, rules, { tags: [T("transitive: off", "red")] }); p.flows = [read]; return p; },
      },
      {
        short: "No or not known", chapter: "problem", title: "A missing record: no, or not known?",
        body: ["With all four rules back on, ask a different kind of question. Was order 1003 delivered? <b>No delivery is recorded.</b>", "A database assumes that anything not recorded is false: the <b>closed world</b>. So it says no, and that may trigger a refund that is not owed. An ontology assumes it is simply not known: the <b>open world</b>."],
        table: { head: ["Question", "Database", "Ontology"], rows: [["Does Ben have a phone on file?", "no", "not known"], ["Has Asha placed an order?", "yes", "yes"], ["Is Lina Park Ltd a person customer?", "no", "not known"], ["Was order 1003 delivered?", "no", "not known"], ["Does order 1001 have only one customer?", "yes", "not known"]] },
        callout: { kind: "warn", text: "A missing delivery scan is not proof the parcel never arrived." },
        changes: ["~ Transitive rule switched back on", "+ The same missing record, read two ways"],
        metrics: { stated: 8, worked: 8, round: 2 },
        focus: ["db", "rec", "rsn"],
        scene: { ents: { rsn: Object.assign({}, rsn, { tags: [T("not known", "amber")] }), rules, db: Object.assign({}, db, { tags: [T("no", "red")] }), rec },
          links: { r: L("rules", "rsn"), a: L("rec", "db", { style: "dashed" }), b: L("rec", "rsn", { style: "dashed" }) },
          flows: [{ route: ["a"], kind: "req", label: "1003 delivered?", rate: 0.3, speed: 34 }, { route: ["b"], kind: "req", label: "1003 delivered?", rate: 0.3, speed: 34 }] },
      },
      {
        short: "Rules decide", chapter: "technique", title: "Rules turn not known into a firm answer",
        body: ["Add the rules: nothing is both a person and a business customer; each order has exactly one customer. Now the open world can <b>prove</b> two answers. Lina Park Ltd is a person customer? No. Order 1001 has only one customer? Yes.", "Ben's phone and order 1003's delivery stay <b>not known</b>. No rule changes that."],
        pair: [{ title: "Closed world", text: "Right for a list you own completely, such as today's timetable. Risky for data that may simply be missing." }, { title: "Open world, with rules", text: "Missing facts stay not known, until a rule proves a firm yes or no.", tone: "green" }],
        changes: ["+ 2 rules", "~ 2 answers: not known → proved"],
        metrics: { stated: 8, worked: 8, round: 2 },
        focus: ["rules", "rsn", "db", "rec"],
        scene: (p) => { p.ents.rules = Object.assign({}, rules, { tags: [T("+ never both; exactly one", "green")] }); p.ents.rsn.tags = [T("1003 delivered? not known", "amber"), T("Lina Park Ltd a person? no", "green")];
          p.flows = [{ route: ["r"], kind: "msg", label: "rule", rate: 0.4, speed: 34 }]; return p; },
      },
      {
        short: "A clash", chapter: "solution", title: "The reasoner refuses a contradiction",
        body: ["Four rules are in place, and Lina is a Business customer. Now add the fact <b>Lina is a Person customer</b>. Those two kinds never overlap.", "The reasoner checks the whole set after every fact, and refuses it: a <b>contradiction</b>. Something has to give, the fact or the rule."],
        table: { head: ["Fact added", "Why it clashes"], rows: [["Lina is a Person customer", "Person and Business customer never overlap"], ["P-78 is a Customer", "Parcel and Customer never overlap"], ["Order 1002 was delivered on 1 March", "it was placed on 2 March"]] },
        changes: ["+ Lina is a Person customer", "~ Consistent → clash"],
        metrics: { stated: 8, worked: 8, round: 2 },
        focus: ["lina", "rsn", "rules"],
        scene: { ents: { rsn: Object.assign({}, rsn, { state: "hot", tags: [T("clash", "red")] }), rules, lina: Object.assign({}, lina2, { tags: [T("a Business customer", "muted"), T("a Person customer?", "red")] }) },
          links: { r: L("rules", "rsn"), c: L("lina", "rsn", { style: "red" }) },
          flows: [{ route: ["c"], kind: "bad", label: "never overlap", rate: 0.35, speed: 34 }] },
      },
      {
        short: "One customer", chapter: "insight", title: "Two names, one customer",
        body: ["Remove that fact, and add two others: order 1002 is placed by Lina, and order 1002 is placed by Lina Park Ltd. <b>No complaint.</b> Each order has exactly one customer, so the two names must point to one thing: <b>the same customer</b>.", "OWL does not assume that different names mean different things. Say Lina and Lina Park Ltd are different, and the same facts become a clash."],
        callout: { kind: "idea", text: "A reasoner checks every fact against every rule. Different names are not different things until you say so." },
        changes: ["- Lina is a Person customer", "+ Order 1002 placed by Lina, and by Lina Park Ltd", "+ Worked out: the same customer"],
        metrics: { stated: 8, worked: 8, round: 2 },
        focus: ["lina", "lpl", "o1002", "rsn"],
        scene: (p) => { delete p.ents.rsn.state; p.ents.rsn.tags = [T("consistent", "green")]; p.ents.lina = lina2; p.ents.lpl = lpl; p.ents.o1002 = Object.assign({}, o1002, { tags: [T("placed by Lina"), T("placed by Lina Park Ltd")] }); delete p.links.c;
          p.links.b1 = L("o1002", "lina"); p.links.b2 = L("o1002", "lpl"); p.links.same = L("lina", "lpl", { label: "the same customer", labelTone: "green", style: "green", heads: "both" });
          p.flows = [{ route: ["same"], kind: "write", rate: 0.5, speed: 30 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A <b>reasoner</b> follows the rules written in <b>OWL</b> and works out facts nobody typed in.", "It works in <b>rounds</b> until nothing new appears; some facts need two rounds.", "Switch a rule off and every fact that depended on it <b>quietly disappears</b>.", "A database says <b>no</b> when it has no record; an ontology says <b>not known</b>. Rules get it to a firm answer.", "It refuses a <b>contradiction</b>, and treats two names as one thing unless told they are different."],
        callout: { kind: "next", text: "Below, run the reasoner round by round, switch between the closed and open world, and add facts until something clashes." },
        metrics: { stated: 8, worked: 8, round: 2 },
        frame: "all",
        scene: (p) => { p.ents.facts = facts(6, 2); p.links.f = L("rsn", "facts");
          p.flows = [read, { route: ["f"], kind: "write", rate: 0.35, speed: 40 }, { route: ["same"], kind: "write", rate: 0.5, speed: 30 }]; return p; },
      },
    ],
  };
})();
