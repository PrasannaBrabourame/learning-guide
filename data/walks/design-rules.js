/* Walkthrough on the Do's and don'ts tab: the five ways a diagram fails and the tell for each, then one
   accurate diagram scored against the tab's twelve-item checklist, using its weights (125 in all). The most
   expensive gaps are fixed first, the score climbs through the three verdicts, and six months later the item
   that decays first is the one that slips. */
(window.WALKS = window.WALKS || {})["design-rules"] = (function () {
  const blk = (x, y, label, tint, extra) => Object.assign({ type: "block", x, y, label, tint }, extra);
  const verdict = (pct) => (pct >= 80 ? ["a diagram people will use", "green"] : pct >= 45 ? ["usable, with gaps that cost you", "amber"] : ["accurate, and not much help", "red"]);
  const score = (pct) => { const [word, tone] = verdict(pct); return { type: "bar", x: 19, y: -15, v: pct, max: 100, ghost: true, w: 1.6, label: "Score", tint: tone, tags: [{ text: pct + "%", tone }, { text: word, tone }] }; };
  const title = (lines) => ({ type: "panel", x: -20, y: -5, dx: -110, dy: -125, title: "Title block", lines });
  const docAt = (x, y, label, tell, tint) => ({ type: "doc", x, y, s: 1.3, label, tint: tint || "paper", tags: [{ text: tell, tone: "red" }] });
  const BOXES = ["api", "db", "queue", "provider"];
  const diagram = () => ({
    ents: {
      acct: { type: "zone", x: -20, y: -5, w: 36, d: 17, label: "Our account", tint: "violet" },
      api: blk(-7, -1, "Payments API", "violet", { s: 1.3 }),
      db: { type: "db", x: -16, y: 8, s: 1.1, label: "Payments DB", tint: "violet" },
      queue: { type: "queue", x: 12, y: 6, n: 4, dir: [1, 0], label: "Event queue", tint: "violet" },
      provider: blk(4, -12, "Payment provider", "slate"),
      legend: { type: "panel", x: -16, y: 8, dx: -90, dy: 46, title: "Legend", lines: ["violet: ours, grey: not ours", "the box: our cloud account"] },
      title: title(["Payments"]),
      score: score(30),
    },
    links: { p: { from: "api", to: "provider", label: "HTTPS · charge", labelAt: 0.55, labelTone: "muted" }, d: { from: "api", to: "db", label: "SQL · write", labelAt: 0.5, labelTone: "muted" }, q: { from: "api", to: "queue", label: "publish · paid", labelAt: 0.65, labelTone: "muted" } },
    flows: [{ route: ["p"], kind: "req", back: "res", bounce: true, rate: 0.4 }, { route: ["d"], kind: "write", rate: 0.35 }, { route: ["q"], kind: "msg", rate: 0.35 }],
  });
  return {
    title: "Twelve checks, weighted by what they cost",
    summary: "Five ways a diagram fails, and the tell for each. Then one accurate diagram, scored against twelve checks weighted by what missing them costs. It starts at 30%. Fix the most expensive gaps first, a date and an owner, a home next to the code, a question at the top, and watch it climb to a diagram people will use.",
    plain: "this tab condenses the whole lab into a checklist, and the checks are not equal: some cost far more to leave out than others. This walk scores one diagram that is already accurate and fixes its gaps in order of cost. Watch how little of the climb comes from the drawing itself.",
    reallife: "A pre-flight checklist. The aircraft may be perfectly fine, and the list still exists, because the expensive failures are the ones nobody thought to check.",
    startby: "Press Next and watch the score bar on the right climb through its three verdicts as the most expensive gaps are fixed. Arrow keys work too.",
    terms: [
      ["tell", "a sign you can spot in seconds that gives a problem away"],
      ["slide deck", "a set of presentation slides; a diagram that lives in one is rarely opened again"],
      ["A3", "a paper size twice as big as A4, used when a picture will not fit"],
      ["happy path", "the route through a system when everything works"],
      ["checklist", "a list of checks to go through, here twelve, each with a weight"],
      ["weight", "how much a check counts towards the score, set by what missing it costs"],
      ["small print", "everything around the drawing: the question, owner, date, legend and what is not shown"],
      ["title block", "the corner of the page holding the title or question, the owner and the date"],
      ["owner", "the team, and a person in it, to ask when the diagram does not match reality"],
      ["legend", "the key saying what a line, a colour and a box shape mean on this page"],
      ["zoom level", "how close the page looks: the whole system, its parts, or the code inside one part"],
      ["boundary", "a box drawn around other boxes: an account, a network, a region, or where trust changes"],
      ["cloud account", "the container a cloud provider bills and secures as one"],
      ["synchronous", "the caller waits for the answer before it carries on; drawn as a solid line"],
      ["asynchronous", "the caller hands the work over and carries on without waiting; drawn as a dashed line"],
      ["failure behaviour", "what happens when a part is down or slow: timeouts, retries, and what happens when they run out"],
      ["timeout", "how long you wait before giving up on something"],
      ["retry", "trying again after a failure"],
      ["critical path", "the route through the system that matters most"],
      ["payment provider", "the outside company that actually moves the money for a card payment"],
      ["API", "a defined way for one system to ask another for something; the payments API is where payment requests arrive"],
      ["DB", "database: the store where an application keeps its records"],
      ["event queue", "a waiting line of messages: one part drops a message in, another picks it up when it can"],
      ["HTTPS", "the secure protocol web browsers and services use to ask for and send data"],
      ["SQL", "the standard language for asking a database to read or write records"],
      ["publish", "put a message onto a queue for whoever is listening"],
      ["decommissioned", "switched off and removed for good"],
      ["admin console", "the internal screens staff use to manage the system"],
    ],
    metrics: [{ k: "score", label: "Score" }, { k: "items", label: "Checks met" }],
    goals: [
      { text: "The five ways a diagram fails, and how to spot each", step: 1 },
      { text: "Why an accurate diagram can still score badly", step: 2 },
      { text: "The three fixes to make first, and what they cost", step: 5 },
      { text: "Why the weights are the argument", step: 7 },
    ],
    steps: [
      {
        short: "Five tells", chapter: "problem", title: "Five ways to fail, five tells",
        body: ["Diagrams fail in five recognisable ways, and each leaves <b>a tell</b> you can spot in seconds. Learn the tells and you can judge a diagram before you have read it.", "<b>Out of date and trusted</b> is the most expensive, because people act on it."],
        table: { head: ["It fails by being", "The tell"], rows: [["beautiful, and nobody uses it", "it lives in a slide deck"], ["complete, and unreadable", "a scroll bar, or printed on A3"], ["accurate, and useless", "it shows only the happy path"], ["out of date, and trusted", "no date on it"], ["right, and unreviewed", "one author, no comments, no history"]] },
        callout: { kind: "warn", text: "Right and unreviewed may well be correct. Nobody else has tested that, and the first test will be production." },
        metrics: { score: "not scored yet", items: "not scored yet" },
        focus: ["f1", "f2", "f3", "f4", "f5"],
        scene: { ents: { f1: docAt(-14, -4, "Beautiful", "in a slide deck", "rose"), f2: docAt(-7, -11, "Complete", "has a scroll bar"), f3: docAt(-6, 6, "Accurate", "happy path only"),
          f4: docAt(1, -1, "Out of date", "no date", "amber"), f5: docAt(2, -16, "Right", "one author", "sand") }, links: {}, flows: [] },
      },
      {
        short: "Accurate", chapter: "concept", title: "Accurate, and not much help",
        body: ["Take the accurate one and score it against <b>twelve checks</b>, each weighted by what missing it costs. It has one zoom level, a legend, labelled lines and its boundary drawn.", "Every box is right, and it scores <b>30%</b>: accurate, probably, and not much help. Accuracy has never been the problem."],
        changes: ["- The other four", "+ The accurate diagram, scored: 4 of 12 checks"],
        metrics: { score: { v: "30%", tone: "red" }, items: "4 of 12" },
        focus: BOXES.concat(["acct", "legend", "score"]),
        scene: diagram(),
      },
      {
        short: "Date, owner", chapter: "technique", title: "First: a date and an owner",
        body: ["The heaviest check, and the cheapest. <b>Undated is unknowable</b>, and unknowable gets treated as fiction: the commonest reason a correct diagram is ignored.", "Two lines in the title block. The score climbs to <b>42%</b>, still red."],
        changes: ["+ In the title block: an owner and a review date", "~ Score: 30% → 42%"],
        metrics: { score: { v: "42%", tone: "red" }, items: "5 of 12" },
        focus: ["title", "score", "api"],
        scene: (p) => { p.ents.title = title(["Payments", "owner: payments team", "last reviewed August 2026"]); p.ents.score = score(42); return p; },
      },
      {
        short: "Next to code", chapter: "technique", title: "Then: a home next to the code",
        body: ["Keep the diagram as text, <b>beside the code</b>, changed with it. Without that it will be wrong within a year, and a wrong diagram sends somebody confidently to a service decommissioned in March.", "The score passes 45% to <b>54%</b>: usable, with gaps that cost you."],
        changes: ["+ The code, with the diagram file living beside it", "~ Score: 42% → 54%, amber"],
        metrics: { score: { v: "54%", tone: "amber" }, items: "6 of 12" },
        focus: ["code", "score", "provider", "api", "db"],
        scene: (p) => { p.ents.code = { type: "chip", x: -4, y: -30, s: 1.2, label: "The code", tint: "blue", tags: [{ text: "the diagram lives here", tone: "green" }] }; p.links.c = { from: "code", to: "provider", style: "dashed", heads: "none" };
          p.ents.score = score(54); return p; },
      },
      {
        short: "A question", chapter: "technique", title: "Then: a question at the top",
        body: ["Swap the subject for <b>a question</b>. Without one you cannot decide what to leave out, and the page grows until nobody reads it.", "Score <b>66%</b>. Those three, a date, a home and a question, take <b>about ten minutes</b> between them, and are worth more than any amount of redrawing."],
        changes: ["~ Title block: \"Payments\" becomes a question", "~ Score: 54% → 66%"],
        metrics: { score: { v: "66%", tone: "amber" }, items: "7 of 12" },
        focus: ["title", "score", "api"],
        scene: (p) => { p.ents.title = title(["=When the provider is slow, what", "=happens to a payment?", "owner: payments team", "last reviewed August 2026"]); p.ents.score = score(66); return p; },
      },
      {
        short: "Failure", chapter: "technique", title: "Failure behaviour, and solid against dashed",
        body: ["Now the drawing. Put <b>failure behaviour</b> on the critical path: a timeout, a retry. Then draw the message to the queue <b>dashed</b>, so the page shows what waits and what does not.", "Score <b>83%</b>: a diagram people will use."],
        changes: ["~ Provider line: timeout 2s · 1 retry", "~ Queue line: dashed", "~ Score: 66% → 83%, green"],
        metrics: { score: { v: "83%", tone: "green" }, items: "9 of 12" },
        focus: ["api", "provider", "queue", "db", "score"],
        scene: (p) => { p.links.p.label = "timeout 2s · 1 retry"; p.links.p.labelTone = "green"; p.links.q.style = "dashed"; p.ents.provider.state = "hot"; p.ents.score = score(83);
          p.flows = [{ route: ["p"], kind: "slow", rate: 0.4, speed: 30, fail: 0.6 }, { route: ["d"], kind: "write", rate: 0.35 }, { route: ["q"], kind: "msg", rate: 0.35 }]; return p; },
      },
      {
        short: "Weights", chapter: "insight", title: "The weights are the argument",
        body: ["The last three: what is not shown, an owner on each box, and somebody else reading it. <b>Seven of the twelve are small print</b>, and each takes under a minute.", "A date outweighs a legend, and living by the code outweighs both: <b>a stale diagram fails completely</b>, an ambiguous line only a little."],
        table: { head: ["Do", "Don't"], rows: [["Put a date, owner and home on every page", "Ship an undated diagram"], ["Volunteer the weakest decision in a review", "Defend everything equally"], ["Delete diagrams you cannot maintain", "Keep a stale one as better than nothing"]] },
        changes: ["+ A not-shown line, an owner on each box, a second reader", "~ Score: 83% → 100%"],
        metrics: { score: { v: "100%", tone: "green" }, items: "12 of 12" },
        focus: BOXES.concat(["title", "score", "code"]),
        scene: (p) => { delete p.ents.provider.state; p.links.p.labelTone = "muted";
          p.ents.title = title(["=When the provider is slow, what", "=happens to a payment?", "owner: payments team", "last reviewed August 2026", "#not shown: monitoring, admin console"]);
          for (const id of ["api", "db", "queue"]) p.ents[id].tags = [{ text: "payments team", tone: "green" }];
          p.ents.code.tags = [{ text: "read by a second person", tone: "green" }]; p.ents.score = score(100);
          p.flows = [{ route: ["p"], kind: "req", back: "res", bounce: true, rate: 0.4 }, { route: ["d"], kind: "write", rate: 0.35 }, { route: ["q"], kind: "msg", rate: 0.35 }]; return p; },
      },
      {
        short: "Six months", chapter: "tradeoff", title: "Score it again in six months",
        body: ["Re-score every six months. The check that <b>decays first</b> is almost always whether it still lives next to the code.", "Here the file has drifted away from the code, and the score falls to <b>88%</b>. Still green, and the next miss is how it goes stale."],
        callout: { kind: "tip", text: "It is not better than nothing. A stale diagram sends somebody confidently to a service decommissioned in March." },
        changes: ["~ The diagram file: no longer beside the code", "~ Score: 100% → 88%"],
        metrics: { score: { v: "88%", tone: "green" }, items: "11 of 12" },
        focus: ["code", "score", "title"],
        scene: (p) => { p.ents.code.state = "dim"; p.ents.code.tags = [{ text: "the diagram moved out", tone: "red" }]; p.links.c.style = "red"; p.ents.score = score(88); return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Five failures, five tells: slide deck, scroll bar, happy path only, <b>no date</b>, one author.", "An accurate diagram can score 30%: <b>accuracy has never been the problem</b>.", "Fix the expensive gaps first: <b>a date and owner, a home next to the code, a question</b>. About ten minutes.", "Then failure behaviour and solid against dashed: 83%, a diagram people will use.", "<b>The weights are the argument</b>: a stale diagram fails completely. Re-score in six months."],
        metrics: { score: { v: "88%", tone: "green" }, items: "11 of 12" },
        focus: BOXES.concat(["title", "score", "code", "legend"]),
      },
    ],
  };
})();
