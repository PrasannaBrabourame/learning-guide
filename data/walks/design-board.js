/* Walkthrough on The whiteboard tab: a forty-minute design session from a two-sentence brief. The first
   version starts drawing in minute one and spends the rest defending a guess; then the first ten minutes in
   the recommended order fill a forty-minute strip, the board gets a context diagram and only then the
   containers, and the two people watching note what they are actually assessing. */
(window.WALKS = window.WALKS || {})["design-board"] = (function () {
  const blk = (x, y, label, tint, extra) => Object.assign({ type: "block", x, y, label, tint }, extra);
  /* the forty minutes as a strip of slices, one unit per minute */
  const strip = (segs, used) => ({ type: "timeline", x: 2, y: 19, unit: 0.4, s: 1.2, label: "The forty minutes", segs: segs.concat([{ w: 40 - used, tint: null }]),
    tags: [{ text: used + " of 40 minutes used", tone: used > 10 ? "red" : "green" }] });
  const FIRST = [{ w: 0.5, tint: "teal" }, { w: 1.5, tint: "teal" }, { w: 1.5, tint: "teal" }, { w: 0.5, tint: "teal" }, { w: 2, tint: "violet" }, { w: 4, tint: "violet" }];
  const firstTen = (n) => strip(FIRST.slice(0, n), FIRST.slice(0, n).reduce((a, g) => a + g.w, 0));
  const board = { type: "zone", x: -16, y: -16, w: 24, d: 18, label: "The whiteboard", labelAt: "left", tint: "paper" };
  const people = () => ({ you: { type: "person", x: 8, y: 10, s: 1.3, label: "You", tint: "violet" }, watch: { type: "crowd", x: 16, y: -2, n: 2, s: 1.2, label: "Two assessors", tint: "amber" } });
  const say = (p, text, tone) => { p.ents.you.tags = [{ text, tone: tone || "" }]; };
  const note = (p, text, tone) => { p.ents.watch.tags = [{ text, tone: tone || "muted" }]; };
  /* the board, cleared */
  const wipe = (p) => { for (const id of ["g1", "g2", "g3", "g4"]) delete p.ents[id]; p.links = {}; p.flows = []; return p; };
  return {
    title: "Ask before the pen moves",
    summary: "A forty-minute design session from a two-sentence brief. Start drawing in minute one and you spend thirty minutes defending a guess. Spend the first ten in the right order instead: restate, ask about scale, ask what must not fail, say what you exclude, draw the context, then the containers. Thirty minutes are left to draw an answer.",
    plain: "nobody can draw the right architecture in forty minutes from a two-sentence brief, so a whiteboard design session is really testing whether you ask before you draw, name your trade-offs and can be wrong gracefully. This walk fills a strip of forty minutes with the first ten done well. Watch the board stay empty until the questions are asked.",
    reallife: "A builder asked to quote for an extension. The good one asks how many people will live there and what the budget is before sketching anything. The other one sketches first and then argues about the sketch.",
    startby: "Press Next and watch the strip of forty minutes along the front, and the whiteboard behind you: it stays empty while the questions are asked. Arrow keys work too.",
    terms: [
      ["brief", "the short description of what to design, here two sentences long"],
      ["assessor", "a person watching how you work, not just what you draw"],
      ["restate", "say the problem back in your own words, to check you understood it"],
      ["scale", "how big it has to be: how many users, how much data, how many reads"],
      ["reads", "requests that only look at data; writes change it"],
      ["eventually consistent", "correct a little later rather than instantly"],
      ["admin console", "the internal screens staff use to manage the system"],
      ["scope", "what you will cover and what you will leave out"],
      ["context diagram", "the outermost picture: your system as one box, and who talks to it"],
      ["containers", "the separately running parts inside the system, such as a web app, an API and a database"],
      ["API", "a defined way for one system to ask another for something"],
      ["trade-off", "what you give up to get something else, said out loud"],
      ["bottleneck", "the part that limits everything else"],
      ["scales horizontally", "handles more load by adding more copies of a part; never true all the way through"],
      ["failure behaviour", "what happens when a part is down or slow: timeouts, retries, and what happens when they run out"],
      ["zoom level", "how close the page looks: the whole system, its parts, or the code inside one part"],
      ["payment provider", "the outside company that actually moves the money for a card payment"],
      ["timeout", "how long you wait before giving up on something"],
      ["load balancer", "the receptionist in front of a service, deciding which server takes this request"],
      ["HTTPS", "the secure protocol web browsers and services use to ask for and send data"],
    ],
    metrics: [{ k: "used", label: "Minutes used" }, { k: "left", label: "Left to draw an answer" }],
    goals: [
      { text: "Why drawing in minute one is the commonest failure", step: 1 },
      { text: "The first ten minutes, in order", step: 5 },
      { text: "What the people watching are really assessing", step: 6 },
      { text: "The most useful sentence in the room", step: 8 },
    ],
    steps: [
      {
        short: "Minute one", chapter: "problem", title: "Drawing in minute one",
        body: ["A two-sentence brief, forty minutes, two people watching. The commonest failure is to <b>start drawing in the first minute</b>. It looks decisive, and it is the opposite.", "You have committed to an architecture whose requirements you do not know. Every question after that is you <b>defending a guess</b>, for thirty minutes."],
        callout: { kind: "warn", text: "Nobody can draw the right architecture in forty minutes from two sentences. That is not what is being tested." },
        metrics: { used: "31", left: { v: "a guess to defend", tone: "red" } },
        focus: ["you", "watch", "g1", "g2", "g3", "g4", "time"],
        scene: { ents: Object.assign({ board: Object.assign({}, board), g1: blk(-12, -12, "Load balancer", "amber"), g2: blk(-4, -14, "Cache", "amber", { tags: [{ text: "a guess", tone: "red" }] }),
          g3: blk(-12, -4, "Database", "amber", { tags: [{ text: "a guess", tone: "red" }] }), g4: blk(-2, -6, "Queue", "amber") }, people(),
          { time: strip([{ w: 1, tint: "amber" }, { w: 30, tint: "red", text: "defending a guess" }], 31) }),
          links: { a: { from: "g1", to: "g3" }, b: { from: "g1", to: "g2" }, c: { from: "g3", to: "g4", style: "dashed" } }, flows: [] },
      },
      {
        short: "Restate", chapter: "technique", title: "Restate it, then ask about scale",
        body: ["Start again, pen down. <b>Restate the problem</b> in your own words: thirty seconds, and a misunderstanding is caught now rather than in minute thirty.", "Then <b>the scale question</b>: how many users, how much data, how much of it is reads. It changes the design more than any technology you will name. Asking is not stalling; not asking is the mistake."],
        changes: ["- Everything drawn in minute one", "+ On the strip: 30 seconds to restate, 90 seconds on scale"],
        metrics: { used: "2", left: "38" },
        focus: ["you", "watch", "time", "board"],
        scene: (p) => { wipe(p); say(p, "how many users? how much data?", "green"); note(p, "asks first"); p.ents.time = firstTen(2); return p; },
      },
      {
        short: "Must not fail", chapter: "technique", title: "What must not fail, and what you leave out",
        body: ["Ask <b>what must not fail, and what may be slow</b>. Two sentences that remove half the design: most systems have one thing that must be correct and a great deal that can be eventually consistent.", "Then say out loud <b>what you are not covering</b>: \"I am not going to design the admin console.\" It shows you can scope, and it is not asked about later."],
        changes: ["+ On the strip: 90 seconds on what must not fail, 30 on scope"],
        metrics: { used: "4", left: "36" },
        focus: ["you", "watch", "time", "board"],
        scene: (p) => { say(p, "not designing the admin console", "green"); note(p, "can scope"); p.ents.time = firstTen(4); return p; },
      },
      {
        short: "Context", chapter: "technique", title: "Now draw: one box, and who talks to it",
        body: ["Now the pen moves. <b>The context diagram</b>: your system as one box, and who talks to it. Two minutes.", "It anchors everything after it, and it is <b>almost never wrong</b>."],
        changes: ["+ On the board: the system as one box, its customers and its payment provider", "+ On the strip: 2 minutes of drawing"],
        metrics: { used: "6", left: "34" },
        focus: ["sys", "cust", "prov", "time", "you"],
        scene: (p) => { say(p, "one box, and who talks to it", "green"); note(p, "an anchor"); p.ents.time = firstTen(5);
          p.ents.sys = blk(-6, -8, "The system", "violet", { s: 1.4 }); p.ents.cust = { type: "crowd", x: -14, y: 0, n: 3, label: "Customers", tint: "slate" }; p.ents.prov = blk(2, -14, "Payment provider", "slate");
          p.links = { cs: { from: "cust", to: "sys" }, sp: { from: "sys", to: "prov" } }; p.flows = [{ route: ["cs"], kind: "req", back: "res", bounce: true, rate: 0.4 }, { route: ["sp"], kind: "req", back: "res", bounce: true, rate: 0.3 }]; return p; },
      },
      {
        short: "Containers", chapter: "solution", title: "Then the containers, and only then",
        body: ["Only now <b>the containers</b>: the parts inside the box. Four minutes, and you are drawing an answer to a question rather than a system you imagined.", "Ten minutes used. <b>Thirty are left</b> to draw an answer, instead of forty to defend a guess."],
        changes: ["~ The one box opens into a web app, an API and a database", "+ On the strip: 4 minutes; 10 of 40 used"],
        metrics: { used: { v: "10", tone: "green" }, left: { v: "30", tone: "green" } },
        focus: ["web", "api", "db", "cust", "prov", "time"],
        scene: (p) => { delete p.ents.sys; say(p, "an answer to the question", "green"); note(p, "asked, then built"); p.ents.time = firstTen(6);
          p.ents.web = blk(-12, -6, "Web app", "violet"); p.ents.api = blk(-4, -8, "API", "violet", { s: 1.3 }); p.ents.db = { type: "db", x: -3, y: 0, label: "Database", tint: "violet" };
          p.links = { cw: { from: "cust", to: "web" }, wa: { from: "web", to: "api" }, ad: { from: "api", to: "db" }, ap: { from: "api", to: "prov" } };
          p.flows = [{ route: ["cw", "wa"], kind: "req", rate: 0.4 }, { route: ["ad"], kind: "write", rate: 0.35 }, { route: ["ap"], kind: "req", back: "res", bounce: true, rate: 0.3 }]; return p; },
      },
      {
        short: "Assessed", chapter: "insight", title: "What the two of them are watching for",
        body: ["Not the architecture. They watch whether you <b>ask before you build</b>, whether you can <b>name a trade-off</b>, and whether you know where it breaks.", "Say a trade-off out loud: \"This is faster, and it means we can lose the last few seconds of writes.\""],
        table: { head: ["They watch for", "What it looks like"], rows: [["Asking before building", "three or four questions before the pen moves"], ["A named trade-off", "a cost said with each choice, not every choice simply correct"], ["Where it breaks", "you point at your own bottleneck; never \"it scales horizontally\""], ["Being wrong well", "\"good point, that does not work; here is what I would change\""]] },
        changes: ["+ Your trade-off, said out loud", "+ Your own bottleneck, pointed at before anyone asks"],
        metrics: { used: { v: "10", tone: "green" }, left: { v: "30", tone: "green" } },
        focus: ["you", "watch", "db", "api"],
        scene: (p) => { say(p, "faster, and we can lose the last few seconds of writes", "amber"); note(p, "named a trade-off", "green"); p.ents.db.tags = [{ text: "my bottleneck", tone: "red", dx: 40 }]; return p; },
      },
      {
        short: "Not know", chapter: "technique", title: "Know what you do not know",
        body: ["Asked about ten times the load, do not invent confident numbers. Say <b>\"I have not run this at that scale; here is what I would measure first.\"</b>", "And think out loud, so they can steer. <b>Silence, then a finished answer</b>, leaves nobody anything to contribute to."],
        changes: ["~ Your answer: what you would measure first", "~ Their note: useful in a room"],
        metrics: { used: { v: "10", tone: "green" }, left: { v: "30", tone: "green" } },
        focus: ["you", "watch", "db", "api"],
        scene: (p) => { say(p, "here is what I would measure first", "green"); note(p, "useful in a room", "green"); return p; },
      },
      {
        short: "One sentence", chapter: "insight", title: "The most useful sentence in the room",
        body: ["<b>\"The thing I am least sure about here is...\"</b> It puts the conversation where the risk is, and it is the opposite of what the nervous version of you wants to do.", "The rest is this lab's discipline: one zoom level, <b>label the arrows</b>, say what you are not covering, name the failure behaviour before anyone asks."],
        callout: { kind: "idea", text: "It works on a whiteboard for the same reason it works on a real diagram, and in a real review." },
        changes: ["+ Labels on the arrows, and failure behaviour on the provider's line", "~ Your sentence: the thing you are least sure about"],
        metrics: { used: { v: "10", tone: "green" }, left: { v: "30", tone: "green" } },
        focus: ["you", "watch", "api", "prov", "web", "db"],
        scene: (p) => { say(p, "least sure about: the provider's limits", "green"); note(p, "the risk, on the table", "green");
          p.links.ap.label = "timeout 2s · 1 retry"; p.links.ap.labelTone = "green"; p.links.wa.label = "HTTPS · order"; p.links.wa.labelTone = "muted"; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["The commonest failure is <b>drawing in minute one</b>, then defending a guess.", "First: restate, ask about scale, ask what must not fail, <b>say what you exclude</b>.", "Then the context diagram, one box, and <b>only then the containers</b>: ten minutes, thirty left.", "They watch for questions, named trade-offs, your own bottleneck and being wrong well.", "Say <b>\"the thing I am least sure about here is...\"</b>, and keep this lab's discipline on the board."],
        metrics: { used: { v: "10", tone: "green" }, left: { v: "30", tone: "green" } },
        focus: ["you", "watch", "time", "web", "api", "db", "cust", "prov"],
      },
    ],
  };
})();
