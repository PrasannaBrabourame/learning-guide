/* Walkthrough on the Rules tab: the returns manager writes six rules, the clerk works down them and gets 9 of 12 returns right,
   three rules added later make it 12 of 12, the order of the rules turns out to matter, and the yes-or-no facts multiply until
   nobody could write the rules for a small photo. Every number is the tab's own: 9, 12 and 11 of 12 from the returns desk,
   32 and 1,024 situations from the counter, 784 dots and a 237-digit count for the photo. */
(window.WALKS = window.WALKS || {})["ai-airules"] = (function () {
  const RULE = {
    faulty: "faulty: refund", mistake: "shop's mistake: refund", hygiene: "opened hygiene item: refuse", sale: "sale item: refuse",
    gift: "gift, within 60 days: refund", asked: "asked in time: refund", days: "over 30 days: refuse", unopened: "unopened: refund", opened: "opened: store credit",
  };
  const SIX = ["faulty", "hygiene", "sale", "days", "unopened", "opened"];
  const NINE = ["faulty", "mistake", "hygiene", "sale", "gift", "asked", "days", "unopened", "opened"];
  const SALE_FIRST = ["sale", "faulty", "mistake", "hygiene", "gift", "asked", "days", "unopened", "opened"];
  const ADDED = { mistake: 1, gift: 1, asked: 1 };
  const rules = (keys, look) => keys.map((k, i) => Object.assign({ text: RULE[k], tint: "blue" }, look ? look(k, i) : {}));
  const book = { type: "layers", x: -12, y: 4, s: 1.15, taper: 0.62, label: "The rulebook", items: rules(SIX) };
  const boss = { type: "person", x: -22, y: -2, s: 1.2, label: "The returns manager", tint: "sand" };
  const cust = { type: "crowd", x: -5, y: 13, n: 3, label: "Customers", tint: "sand" };
  const clerk = { type: "block", x: 3, y: 5, s: 1.25, label: "The clerk", glyph: "rules", tint: "blue" };
  /* twelve returns, one slot each, in the order the tab lists them: the last three are the ones nobody wrote a rule for */
  const marks = (wrong) => Array.from({ length: 12 }, (_, i) => (wrong.includes(i) ? { t: "red", state: "bad" } : "green"));
  const desk = { type: "cells", x: 11, y: -3, n: 12, cols: 6, s: 1.1, label: "Twelve returns", fill: marks([9, 10, 11]) };
  const facts = { type: "stack", x: -6, y: -8, n: 5, max: 10, s: 0.95, tint: "amber", label: "Yes-or-no facts", tags: [{ text: "5 facts", tone: "amber" }] };
  /* the situations: the 32 thought about sit in the front corner of the big tray, exactly where the small tray stood */
  const sits32 = { type: "cells", x: 0.848, y: -14.344, n: 32, cols: 8, s: 0.4, fill: 32, tint: "green", label: "Situations", tags: [{ text: "32, all thought about", tone: "green" }] };
  const corner = Array.from({ length: 1024 }, (_, i) => (i % 32 >= 24 && Math.floor(i / 32) >= 28 ? "green" : null));
  const sits = { type: "cells", x: -4, y: -20, n: 1024, cols: 32, s: 0.4, fill: corner, tint: "green", label: "Situations", tags: [{ text: "1,024 situations, 32 thought about", tone: "red" }] };
  /* a 28 by 28 black-and-white photo of a mug seen from above: every dot is one yes-or-no fact */
  const mug = Array.from({ length: 784 }, (_, i) => { const c = i % 28, r = Math.floor(i / 28), d = Math.hypot(c - 12.5, r - 13.5), h = Math.hypot(c - 22, r - 13.5);
    return (d >= 5.6 && d <= 8.6) || (c >= 21 && h >= 2.2 && h <= 4.2) ? "slate" : null; });
  const photo = { type: "cells", x: -4, y: -20, n: 784, cols: 28, s: 0.45, fill: mug, tint: "slate", label: "A small photo: 784 dots", tags: [{ text: "784 yes-or-no facts", tone: "red" }] };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const plainBook = (keys) => Object.assign({}, book, { items: rules(keys) });
  /* while the camera is on the facts, the rulebook keeps its shape and drops its labels */
  const quietBook = () => Object.assign({}, book, { items: NINE.map(() => ({ tint: "blue" })) });
  return {
    title: "The returns desk: know-how written down as rules",
    summary: "The returns manager writes six rules and a clerk works down them. Watch it get 9 of 12 returns right, need three more rules, trip over the order of its own rules, and run out of road as the facts multiply.",
    plain: "the oldest kind of AI is a list of rules a person wrote down, and a machine that follows it. This walk gives the shop's returns desk to such a machine, the clerk. It gets most returns right and can always say which rule decided. Then you see the cost: every case nobody thought of needs another rule, and every new fact doubles the cases to think about.",
    reallife: "A board game rulebook. It settles every argument it covers and can always point to the rule. Then someone plays a move nobody imagined, and the only fix is another page, which has to agree with every page already there.",
    startby: "Press Next to watch the clerk work down the rulebook, then watch the yes-or-no facts pile up. Arrow keys work too.",
    terms: [
      ["AI", "artificial intelligence: any machine doing a job that would take thinking if a person did it"],
      ["rule", "one line of the policy: if this is true, give that answer"],
      ["rulebook", "the whole list of rules, in the order they are read"],
      ["the clerk", "here, the program that works down the rulebook"],
      ["first match", "the clerk stops at the first rule that fits and never reads the ones below it"],
      ["refund", "the customer gets their money back"],
      ["store credit", "a voucher to spend at the shop, not money"],
      ["refuse", "the item cannot come back"],
      ["faulty", "broken or not working through no fault of the customer"],
      ["hygiene item", "something worn against the body, such as earrings, that cannot be sold again once opened"],
      ["sale item", "something bought at a reduced price in the sale"],
      ["exception", "a case the general rule gets wrong, which needs a rule of its own"],
      ["yes-or-no fact", "one thing about a case that is either true or not, such as “was it opened?”"],
      ["situation", "one particular combination of answers to all the facts"],
      ["thought about", "a situation the person writing the rules had in mind, so its answer was chosen on purpose"],
      ["voucher", "a gift card used to pay for the order"],
      ["pixel", "one dot of a picture; a black-and-white photo of 28 by 28 dots has 784 of them"],
      ["digits", "how many figures it takes to write a number down: a million has seven"],
    ],
    metrics: [{ k: "rules", label: "Rules in the book" }, { k: "right", label: "Returns right" }, { k: "facts", label: "Yes-or-no facts" }, { k: "sits", label: "Situations" }],
    legend: [{ kind: "write", label: "a rule being written" }, { kind: "req", label: "a return reaching the clerk" }, { kind: "res", label: "the clerk's answer" }, { kind: "bad", label: "a wrong answer" }],
    goals: [
      { text: "How the clerk decides, and why it can always say why", step: 3 },
      { text: "What a case nobody wrote a rule for costs", step: 4 },
      { text: "Why the order of the rules is part of the rules", step: 5 },
      { text: "Why every new fact doubles the work, and where rules stop", step: 8 },
    ],
    steps: [
      {
        short: "Write it down", chapter: "concept", title: "Ask the expert, write it down, let a machine follow it",
        body: ["The oldest kind of AI is the simplest to picture. Ask somebody good at a job how they decide. Write each answer down as <b>if this, then that</b>, and have a machine work down the list.", "The shop's returns manager writes six <b>rules</b>. The machine that follows them is called the clerk here. The owner can read every line."],
        callout: { kind: "tip", text: "Rulebooks still run tax forms, insurance quotes and the checks a bank makes before a payment leaves. They need no past data, cost almost nothing to run and do the same thing every time." },
        changes: ["+ Six rules, written by the manager"],
        metrics: { rules: 6, right: null, facts: null, sits: null },
        focus: ["boss", "book", "clerk"],
        scene: { ents: { boss, book, clerk }, links: { w: L("boss", "book", { style: "dashed" }), r: L("book", "clerk", { label: "read from the top" }) }, flows: [{ route: ["w"], kind: "write", label: "rule", rate: 0.45, speed: 40 }] },
      },
      {
        short: "First match", chapter: "how", title: "Read from the top, stop at the first rule that fits",
        body: ["A customer wants to return a lamp. It is unopened, and 45 days have passed. The clerk asks the top rule first: is it faulty? No. The next two do not fit either.", "The fourth fits: more than 30 days, so <b>refuse</b>. The clerk stops there and never reads the rules below. That is called <b>first match</b>."],
        table: { head: ["The clerk asks", "For the lamp"], rows: [["Is it faulty?", "no"], ["Is it an opened hygiene item?", "no"], ["Was it bought in the sale?", "no"], ["Have more than 30 days passed?", "yes: refuse"]] },
        metrics: { rules: 6, right: null, facts: null, sits: null },
        focus: ["book", "clerk", "cust"],
        scene: (p) => { p.ents.cust = cust; p.links.a = L("cust", "clerk");
          p.ents.book = Object.assign({}, book, { items: rules(SIX, (k, i) => (i < 3 ? { tint: "slate" } : i === 3 ? { tint: "green", tone: "green" } : {})) });
          p.flows = [{ route: ["a"], kind: "req", label: "lamp, day 45", back: "res", backLabel: "refuse", bounce: true, rate: 0.3, speed: 42 }]; return p; },
      },
      {
        short: "Twelve returns", chapter: "solution", title: "Twelve returns: nine right, and every answer names its rule",
        body: ["Twelve customers bring something back, and the owner has said what the right answer is for each. The clerk gets <b>9 of 12</b> right.", "When a customer asks why, the clerk can point at <b>the line that decided</b>. The three it got wrong were cases nobody had written a rule for."],
        table: { head: ["Got wrong", "Clerk said", "Owner says"], rows: [["A gift, day 38", "refuse", "refund"], ["Wrong size sent", "store credit", "refund"], ["Wrote on day 28", "refuse", "refund"]] },
        changes: ["+ Twelve returns decided", "~ 9 right, 3 wrong"],
        metrics: { rules: 6, right: { v: "9 of 12", tone: "amber" }, facts: null, sits: null },
        focus: ["book", "clerk", "desk"],
        scene: (p) => { p.ents.book = plainBook(SIX); p.ents.desk = desk; p.links.d = L("clerk", "desk"); delete p.links.r.label;
          p.flows = [{ route: ["a", "d"], kind: "req", rate: 0.7, speed: 60 }, { route: ["d"], kind: "bad", rate: 0.25, speed: 50 }]; return p; },
      },
      {
        short: "Exceptions", chapter: "problem", title: "Three more rules, and the list never ends",
        body: ["Nobody had written a rule for a gift, for the shop's own mistake, or for a customer who asked in time. The manager writes <b>three more rules</b>. Now the clerk gets <b>12 of 12</b>.", "Each new line needed a person to notice the case first. Customer thirteen will bring a story nobody has written a rule for."],
        pair: [{ title: "You get", text: "An answer you can trace to one written line, the same every time, from the first day.", tone: "green" }, { title: "You pay", text: "A person writes and updates every line. A case nobody thought of gets a confident wrong answer.", tone: "red" }],
        changes: ["+ Three rules added later", "~ 9 of 12 right → 12 of 12"],
        metrics: { rules: { v: 9, tone: "violet" }, right: { v: "12 of 12", tone: "green" }, facts: null, sits: null },
        focus: ["boss", "book", "desk"],
        scene: (p) => { p.ents.book = Object.assign({}, book, { items: rules(NINE, (k) => (ADDED[k] ? { tint: "teal", tone: "violet" } : {})) });
          p.ents.desk = Object.assign({}, desk, { fill: marks([]) });
          p.flows = [{ route: ["w"], kind: "write", label: "new rule", rate: 0.4, speed: 40 }, { route: ["a", "d"], kind: "req", rate: 0.6, speed: 60 }]; return p; },
      },
      {
        short: "Order", chapter: "insight", title: "The order of the rules is part of the rules",
        body: ["Move the sale rule above the faulty rule. Not a word of either rule changes. But a toaster from the sale that does not heat now meets <b>sale item: refuse</b> first.", "A broken item must always be refunded. The clerk refuses it, and the score drops to <b>11 of 12</b>."],
        callout: { kind: "warn", text: "Nothing in the wording changed. Only the order did." },
        changes: ["~ Sale rule read before the faulty rule", "- The faulty toaster from the sale: refused"],
        metrics: { rules: "9, reordered", right: { v: "11 of 12", tone: "red" }, facts: null, sits: null },
        focus: ["book", "clerk", "desk"],
        scene: (p) => { p.ents.book = Object.assign({}, book, { items: rules(SALE_FIRST, (k) => (k === "sale" ? { tint: "red", tone: "red" } : {})) });
          p.ents.desk = Object.assign({}, desk, { fill: marks([6]) });
          p.flows = [{ route: ["a", "d"], kind: "req", rate: 0.6, speed: 60 }, { route: ["d"], kind: "bad", label: "toaster: refused", rate: 0.25, speed: 40 }]; return p; },
      },
      {
        short: "32 situations", chapter: "how", title: "Five yes-or-no facts make 32 situations",
        body: ["The six rules were written by someone thinking about five <b>yes-or-no facts</b>: faulty, hygiene item, sale item, over 30 days, opened.", "Five facts make <b>32 situations</b>. That is few enough for one person to picture every one and choose each answer on purpose."],
        changes: ["+ 5 facts", "+ 32 situations, every one thought about"],
        metrics: { rules: 9, right: { v: "12 of 12", tone: "green" }, facts: 5, sits: { v: "32, all thought about", tone: "green" } },
        focus: ["facts", "sits"],
        scene: (p) => { p.ents.book = quietBook(); p.ents.desk = Object.assign({}, desk, { fill: marks([]) }); p.ents.facts = facts; p.ents.sits = sits32;
          p.flows = [{ route: ["a", "d"], kind: "req", rate: 0.4, speed: 60 }]; return p; },
      },
      {
        short: "Doubling", chapter: "problem", title: "Every new fact doubles the situations",
        body: ["Real customers bring more facts: it was a gift, the shop made the mistake, they asked in time, it was damaged in the post, it was paid for with a voucher.", "Each new fact <b>doubles</b> the situations. Ten facts make <b>1,024</b>. The rules were thought through for 32 of them, about 3 in 100. The rest still get an answer, by accident."],
        table: { head: ["Facts", "Situations", "Thought about"], rows: [["5", "32", "all of them"], ["6", "64", "half"], ["8", "256", "1 in 8"], ["10", "1,024", "about 3 in 100"]] },
        callout: { kind: "warn", text: "Writing a line for each of the rest is a job nobody finishes, and customers keep arriving with an eleventh fact." },
        changes: ["+ 5 facts real customers bring", "~ 32 situations → 1,024"],
        metrics: { rules: 9, right: { v: "12 of 12", tone: "green" }, facts: 10, sits: { v: "1,024", tone: "red" } },
        focus: ["facts", "sits"],
        scene: (p) => { p.ents.facts = Object.assign({}, facts, { n: 10, tags: [{ text: "10 facts", tone: "amber" }] }); p.ents.sits = sits; return p; },
      },
      {
        short: "A photo", chapter: "insight", title: "A small photo: where rules stop for good",
        body: ["A black-and-white photo 28 dots by 28 has 784 dots. Each dot is a yes-or-no fact: dark or light. The number of different photos takes <b>237 digits</b> to write down.", "Nobody can write rules for whether such a photo shows a mug. People stopped trying and showed the machine <b>examples</b> instead. That is the Learning tab."],
        table: { head: ["The job", "Facts", "Situations"], rows: [["A return", "5", "32"], ["A return, as real customers bring it", "10", "1,024"], ["A small photo", "784", "a number 237 digits long"]] },
        callout: { kind: "idea", text: "That is more situations than there are grains of sand on every beach on Earth, many times over." },
        changes: ["- Rules: no longer possible to write", "+ 784 facts in one small photo"],
        metrics: { rules: "none could cover it", right: null, facts: 784, sits: { v: "237 digits long", tone: "red" } },
        focus: ["photo"],
        scene: (p) => { delete p.ents.facts; delete p.ents.sits; p.ents.photo = photo; p.flows = []; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A <b>rule</b> is know-how written down as if this, then that. The clerk reads from the top and stops at the <b>first match</b>.", "Every answer traces to one written line, comes out the same every time and needs no past data.", "A case nobody wrote a rule for gets a <b>confident wrong answer</b>. Fixing it takes a person and another line.", "The <b>order</b> of the rules is part of the rules.", "Every new fact <b>doubles</b> the situations. For a photo, nobody can write the rules at all."],
        callout: { kind: "next", text: "The returns desk below lets you switch rules on and off, change their order, and click any customer to see which line decided." },
        metrics: { rules: 9, right: { v: "12 of 12", tone: "green" }, facts: 784, sits: { v: "237 digits long", tone: "red" } },
        frame: "all",
        scene: (p) => { p.ents.book = quietBook(); p.flows = [{ route: ["a", "d"], kind: "req", rate: 0.5, speed: 60 }]; return p; },
      },
    ],
  };
})();
