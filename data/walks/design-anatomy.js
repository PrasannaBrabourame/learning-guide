/* Walkthrough on the Anatomy tab: a payments diagram with every box right and eight defects around it.
   The small print goes on first (a question, owner and date, a legend, boundaries, a not-shown line),
   then the three fixes to the drawing itself; a tray of eight slots fills as each defect is fixed. */
(window.WALKS = window.WALKS || {})["design-anatomy"] = (function () {
  const blk = (x, y, label, tint, extra) => Object.assign({ type: "block", x, y, label, tint }, extra);
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  /* the page: the drawing in the middle, the small print around it */
  const drawing = { type: "zone", x: -6, y: -6, w: 20, d: 17, label: "The drawing", labelAt: "left", tint: "slate" };
  const lb = blk(-3, -3, "Load balancer", "violet");
  const api = blk(3, 0, "Payments API", "violet", { s: 1.25 });
  const cls = { type: "chip", x: -3, y: 4, label: "OrderRepository class", tint: "red", glyph: "class" };
  const ledger = { type: "db", x: 4, y: 8, label: "Ledger", tint: "teal", s: 1.1 };
  const card = blk(11, -3, "Card network", "slate");
  const title = (lines, ttl) => ({ type: "panel", x: -6, y: -6, dx: -105, dy: -92, title: ttl, lines });
  const copies = (n) => ({ type: "doc", x: -14, y: 1, pile: n, s: 1.2, label: n > 1 ? "4 copies, disagreeing" : "Source file", tint: n > 1 ? "rose" : "paper",
    tags: n > 1 ? [{ text: "which one is true?", tone: "red" }] : [{ text: "last true 12 March", tone: "green" }, { text: "version 4", tone: "green" }] });
  const tray = (k) => ({ type: "cells", x: 18, y: 2, n: 8, cols: 4, s: 1.2, label: "Defects fixed", fill: Array.from({ length: 8 }, (_, i) => (i < k ? "green" : null)), tags: [{ text: k + " of 8", tone: k === 8 ? "green" : "" }] });
  const links = () => ({ a: L("lb", "api"), b: L("api", "ledger", { style: "dashed" }), c: L("api", "card"), d: L("api", "cls") });
  const flows = [{ route: ["a"], kind: "req", back: "res", bounce: true, rate: 0.4 }, { route: ["c"], kind: "req", back: "res", bounce: true, rate: 0.3 }];
  const SMALL = ["title", "source", "owner", "legend", "account", "scope", "tray"];
  return {
    title: "Eight defects, and every box is right",
    summary: "A payments diagram with every box and line correct, and eight things wrong around it. Add the small print first, a question, an owner and a date, a legend, boundaries and a not-shown line, then fix the drawing, and watch it become usable by somebody who was not in the room.",
    plain: "most of what makes a diagram trustworthy is not the drawing. It is the small print around it: what question it answers, who owns it, when it was true, what the lines mean, where the boundaries are and what it leaves out on purpose. This walk takes an accurate payments diagram with eight defects and fixes them, small print first.",
    reallife: "A map found in a drawer. The streets are drawn perfectly, but there is no date, no north arrow, no key and no name, so you cannot tell whether that bridge still stands or what the dotted lines mean.",
    startby: "Press Next to fix one defect at a time, and watch the tray of eight slots fill. Notice how few of the fixes touch the boxes. Arrow keys work too.",
    terms: [
      ["small print", "everything around the drawing: the question, owner, date, legend, boundaries and the not-shown line"],
      ["owner", "the team, and a person in it, to ask when the diagram does not match reality"],
      ["version", "a number that goes up each time the diagram changes, so two copies can be compared"],
      ["source file", "the one file the diagram is drawn or generated from, linked so the next person edits it rather than redrawing"],
      ["legend", "the key saying what a line, a colour and a box shape mean on this page"],
      ["boundary", "a box drawn around other boxes: an account, a network, a region, or where trust changes"],
      ["cloud account", "the container a cloud provider bills and secures as one; a boundary in its own right"],
      ["private network", "a network inside the account that the internet cannot reach directly"],
      ["scope note", "one line saying what the diagram deliberately leaves out"],
      ["load balancer", "the receptionist in front of a service, deciding which server takes this request"],
      ["API", "a defined way for one system to ask another for something; the payments API is where payment requests arrive"],
      ["class", "a unit of code, such as OrderRepository; it belongs on a much closer diagram than this one"],
      ["ledger", "the record of money in and out that must always add up"],
      ["card network", "the outside network that carries card payments between shops and banks"],
      ["HTTPS", "the secure protocol web browsers and services use to ask for and send data"],
      ["payment intent", "the request to take a payment, before it has been taken"],
      ["failure path", "what happens when something does not answer: retries, timeouts, fallbacks"],
      ["retry", "trying again after a failure"],
      ["dead-letter path", "where messages go when they keep failing, so a person can look at them rather than lose them"],
      ["CI/CD", "the pipeline that checks every code change automatically (CI) and then releases it (CD)"],
      ["admin console", "the internal screens staff use to manage the system"],
    ],
    metrics: [{ k: "left", label: "Defects left" }, { k: "fix", label: "This fix touches" }, { k: "time", label: "Time it takes" }],
    legend: [{ kind: "req", label: "a request" }, { kind: "res", label: "a reply" }, { kind: "bad", label: "a failed payment" }],
    goals: [
      { text: "Why a question beats a title", step: 2 },
      { text: "Why an undated diagram is treated as fiction", step: 3 },
      { text: "What a legend, boundaries and a not-shown line each save", step: 6 },
      { text: "Why an accurate diagram can still be unusable", step: 8 },
    ],
    steps: [
      {
        short: "As drawn", chapter: "problem", title: "Every box is right, and nobody trusts it",
        body: ["Here is the payments diagram as presented. Every box is real and every line is true. It still has <b>eight defects</b>, and a reader who was not in the room cannot use it.", "There is a title but no question, no owner, no date, no legend, no boundaries, and <b>four copies</b> of it in four documents, quietly disagreeing."],
        callout: { kind: "warn", text: "Accuracy is not the problem with most diagrams, and never has been. Usability is." },
        metrics: { left: { v: 8, tone: "red" }, fix: "nothing yet", time: "nothing yet" },
        scene: { ents: { drawing, lb, api, cls, ledger, card, title: title(["Payments Architecture"], "Title"), source: copies(4), tray: tray(0) }, links: links(), flows },
      },
      {
        short: "Question", chapter: "technique", title: "A question, not a title",
        body: ["\"Payments Architecture\" names the subject and says nothing about what to conclude. Replace it with <b>the question the page answers</b>.", "Now the page has a job, and anything that does not help answer the question can come off. Without it, every reader invents a purpose, and half of them are disappointed."],
        changes: ["~ Title → the question this page answers", "+ 1 of 8 defects fixed"],
        metrics: { left: 7, fix: "the small print", time: "under a minute" },
        focus: ["title", "lb", "api"],
        scene: (p) => { p.ents.title = title(["How does a card payment reach the", "ledger, and what happens when", "the ledger is down?"], "The question"); p.ents.tray = tray(1); return p; },
      },
      {
        short: "Owner, date", chapter: "technique", title: "An owner, a date and one source",
        body: ["Add who owns it, <b>when it was last true</b>, a version number, and a link to the one source file, so the next person edits it rather than redrawing it.", "The date matters most. <b>Undated means unknowable</b>, and unknowable gets treated as fiction: the single biggest reason diagrams are ignored."],
        table: { head: ["Part", "Missing it costs you"], rows: [["Owner", "nobody corrects it; fixing somebody else's diagram feels rude"], ["Date and version", "readers cannot judge how far to trust it"], ["Where it lives", "four copies in four documents, disagreeing"]] },
        changes: ["+ Owner: the payments team", "~ Four copies → one linked source, dated"],
        metrics: { left: 6, fix: "the small print", time: "under a minute" },
        focus: ["source", "owner", "lb"],
        scene: (p) => { p.ents.source = copies(1); p.ents.owner = { type: "person", x: -12, y: 8, s: 1.3, label: "Owner", tint: "amber", tags: [{ text: "payments team" }] }; p.ents.tray = tray(2); return p; },
      },
      {
        short: "Legend", chapter: "technique", title: "A legend says what the lines mean",
        body: ["There are solid arrows and dashed ones on this page, and until now nothing said what the difference is. Every reader guessed, <b>most guessed wrong</b>, and none of them mentioned it.", "A legend says what a line, a colour and a box shape mean <b>on this page</b>. There is no standard to fall back on."],
        changes: ["+ The legend, in a corner", "+ 3 of 8 defects fixed"],
        metrics: { left: 5, fix: "the small print", time: "under a minute" },
        focus: ["legend", "api", "ledger", "card", "tray"],
        scene: (p) => { p.ents.legend = { type: "panel", x: 15, y: -7, dx: -10, dy: -80, title: "Legend", lines: ["solid line: a request", "dashed line: a message", "violet: ours, grey: not ours"] }; p.ents.tray = tray(3); return p; },
      },
      {
        short: "Boundaries", chapter: "technique", title: "Boundaries: what is inside what",
        body: ["Draw the account and the network as boxes around boxes. Now a reviewer can see <b>what is inside what</b>, which is most of what they came to check.", "The interesting questions live where a line <b>crosses a boundary</b>: who must prove who they are, and how long the trip takes. Here, the call out to the card network."],
        changes: ["+ Our cloud account, around everything we run", "~ The card network sits outside it"],
        metrics: { left: 4, fix: "the small print", time: "under a minute" },
        focus: ["account", "card", "tray"],
        scene: (p) => { p.ents.account = { type: "zone", x: -6, y: -6, w: 13, d: 17, label: "Our cloud account", labelAt: "left", tint: "blue" }; delete p.ents.drawing;
          p.ents.card = Object.assign({}, card, { tags: [{ text: "outside our account", tone: "amber" }] });
          p.links.c = L("api", "card", { label: "crosses the boundary", labelTone: "amber", labelAt: 0.55 }); p.ents.tray = tray(4); return p; },
      },
      {
        short: "Not shown", chapter: "technique", title: "Say what is left out on purpose",
        body: ["Monitoring, the release pipeline and the admin console are not on this page. Were they forgotten, or left out on purpose? Without a line saying so, <b>every reviewer asks</b>, every time.", "One line at the bottom ends it: <b>Not shown</b>: monitoring, CI/CD, the internal admin console."],
        callout: { kind: "idea", text: "That line saves about twenty minutes of every review, which is otherwise spent working out the scope with a different person each time." },
        changes: ["+ A not-shown line at the bottom", "+ 5 of 8 defects fixed, all of them small print"],
        metrics: { left: 3, fix: "the small print", time: "under a minute" },
        focus: ["scope", "ledger", "cls", "tray"],
        scene: (p) => { p.ents.scope = { type: "panel", x: 8, y: 11, dx: -120, dy: 20, title: "Not shown", lines: ["monitoring, CI/CD,", "the internal admin console"] }; p.ents.tray = tray(5); return p; },
      },
      {
        short: "The drawing", chapter: "solution", title: "Now the drawing: one zoom, labels, failure",
        body: ["Three defects are in the drawing itself. The <b>class name</b> sits beside a load balancer: two zoom levels on one page, so it moves to a closer diagram.", "Every arrow gets a <b>label</b> saying what it carries. And the critical route gets its <b>failure path</b>: retries, then a dead-letter path where failed payments wait for a person."],
        changes: ["- OrderRepository class: to a component diagram", "+ Labels on the arrows", "+ Retries and a dead-letter path"],
        metrics: { left: { v: 0, tone: "green" }, fix: "the drawing", time: "longer" },
        focus: ["lb", "api", "ledger", "card", "dlq", "tray"],
        scene: (p) => { delete p.ents.cls; delete p.links.d; p.links.c = L("api", "card"); delete p.ents.card.tags;
          p.links.a = L("lb", "api", { label: "HTTPS · payment intent", labelAt: 0.5 }); p.links.b = L("api", "ledger", { style: "dashed", label: "message · payment taken", labelAt: 0.5 });
          p.ents.dlq = { type: "queue", x: -3, y: 4, n: 3, dir: [1, 0], label: "Dead letters", tint: "rose", tags: [{ text: "after retries", tone: "red" }] };
          p.links.f = L("api", "dlq", { style: "red" });
          p.flows = [{ route: ["a"], kind: "req", back: "res", bounce: true, rate: 0.4 }, { route: ["c"], kind: "req", back: "res", bounce: true, rate: 0.3 }, { route: ["f"], kind: "bad", rate: 0.25 }];
          p.ents.tray = tray(8); return p; },
      },
      {
        short: "Small print", chapter: "insight", title: "Only three fixes touched the boxes",
        body: ["Count them. <b>Five of the eight</b> fixes were small print: the question, the owner and date, the legend, the boundaries and the not-shown line. Each took under a minute.", "Only three touched the drawing. The boxes were right all along. What changed is that somebody who was not in the room can now <b>use</b> the diagram."],
        table: { head: ["Fixes", "How many", "Each took"], rows: [["The small print", "5", "under a minute"], ["The drawing", "3", "longer"], ["Boxes that were wrong", "0", "nothing to fix"]] },
        metrics: { left: { v: 0, tone: "green" }, fix: "5 small print, 3 drawing", time: "about two minutes, for the small print" },
        focus: SMALL,
        scene: (p) => { p.flows = [{ route: ["a"], kind: "req", back: "res", bounce: true, rate: 0.3 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A diagram can be <b>accurate and unusable</b>. The small print is what makes it trusted.", "Put a <b>question</b> at the top, not a title.", "An <b>owner</b>, a <b>date</b>, a version and <b>one source</b>: undated gets treated as fiction.", "A <b>legend</b>, <b>boundaries</b> drawn as boxes, and a <b>not-shown</b> line.", "Then the drawing: <b>one zoom</b>, <b>labelled</b> arrows, and the <b>failure path</b>."],
        metrics: { left: { v: 0, tone: "green" }, fix: "5 small print, 3 drawing", time: "about two minutes, for the small print" },
        focus: SMALL.concat(["lb", "api", "ledger", "card", "dlq"]),
        scene: (p) => { p.links.a = L("lb", "api"); p.links.b = L("api", "ledger", { style: "dashed" }); return p; },
      },
    ],
  };
})();
