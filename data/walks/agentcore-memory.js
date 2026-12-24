/* Walkthrough on the AgentCore lab's Memory tab: a headphone customer's three sentences are saved as
   events, four strategies write four different notebooks from them, a debugging chat shows why the
   method matters, the customer is remembered weeks later, and three locks keep her records hers. */
(window.WALKS = window.WALKS || {})["agentcore-memory"] = (function () {
  const cust = { type: "person", x: -9, y: 11, s: 1.3, label: "The customer" };
  const agent = { type: "block", x: -4.5, y: 4.5, glyph: "agent", tint: "orange", s: 1.3, label: "Support agent" };
  const stm = { type: "cells", x: 4, y: 10, n: 6, cols: 3, s: 1.3, tint: "blue", fill: 0, label: "Short-term: this chat" };
  const ltm = { type: "zone", x: -2, y: -12, w: 14, d: 14, label: "Long-term store: searched by meaning", labelAt: "back", tint: "violet" };
  const note = (x, y, tint, label, lines) => ({ type: "doc", x, y, s: 1.25, tint, label, lines });
  const sem = note(2, -8, "blue", "Semantic", 2), pref = note(8, -8, "teal", "Preferences", 4);
  const sum = note(2, -2, "amber", "Summary", 1), epi = note(8, -2, "violet", "Episodic", 3);
  const ns = { type: "layers", x: 5, y: -5, s: 1.15, items: [{ text: "strategy + actor + session: narrowest", tint: "green" }, { text: "strategy + actor: one person", tint: "teal" }, { text: "strategy only: shared by all", tint: "amber" }, { text: "global: everything", tint: "red" }], label: "How far a search may reach" };
  const custB = { type: "person", x: -13.5, y: 3.5, s: 1.2, tint: "rose", label: "Another customer" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const turns = (n, label) => ({ route: ["c"], kind: "req", label, back: "res", bounce: true, rate: 0.3 });
  const ev = (n, tint) => Array.from({ length: 6 }, (_, i) => (i < n ? { t: tint || "blue", g: String(i + 1) } : null));
  const extract = { e1: L("stm", "sem", { style: "dashed" }), e2: L("stm", "pref", { style: "dashed" }), e3: L("stm", "sum", { style: "dashed" }), e4: L("stm", "epi", { style: "dashed" }) };
  const writes = [{ route: ["e1"], kind: "write", rate: 0.3 }, { route: ["e2"], kind: "write", rate: 0.3 }, { route: ["e3"], kind: "write", rate: 0.3 }, { route: ["e4"], kind: "write", rate: 0.3 }];
  return {
    title: "Four notebooks from one conversation",
    summary: "A customer says three sentences about headphones. Each is saved as an event, four strategies write four different notebooks from them, a debugging chat shows why the method is worth keeping, the customer is remembered weeks later, and three locks keep her records hers.",
    plain: "an agent has two memories. Short-term is the conversation itself, saved word for word as it happens. Long-term is what is worth knowing next month, pulled out of those words in the background and stored so it can be found by meaning. What gets pulled out depends on the strategy you pick, and who can search it depends on where you file it. This walk follows one customer's three sentences all the way through.",
    reallife: "Four people taking notes in the same meeting. One writes the facts, one notes what each person likes, one writes a three-line summary, one writes how the problem got solved and what to try first next time. Same meeting, four notebooks, each kept in a locked drawer with the client's name on it.",
    startby: "Press Next to send the customer's three sentences. Watch the short-term tray fill, then four notebooks appear and the lines on each one change. Arrow keys work too.",
    terms: [
      ["memory", "what the agent still knows in a later conversation"],
      ["short-term memory", "the raw conversation, saved as events exactly as it happened, read back straight away"],
      ["long-term memory", "insights pulled out of those events in the background, kept for later conversations"],
      ["event", "one saved turn of the conversation, with who said it, when, and in which session"],
      ["session", "one conversation, from first message to last"],
      ["actorId", "the field naming who an event belongs to, a user or an agent; it decides who can see it"],
      ["sessionId", "the field grouping events into one conversation"],
      ["payload", "the content of an event: the words said, or any block of data"],
      ["timestamp", "when the event happened, which keeps them in order"],
      ["metadata", "labels you attach to a record so you can filter on them later"],
      ["strategy", "the rule that decides what to pull out of a conversation into long-term memory"],
      ["semantic", "the strategy that keeps facts: what is true, found by similarity to a question"],
      ["preferences", "the strategy that keeps likes, dislikes and settings, to personalise"],
      ["summary", "the strategy that keeps a short version of the session, to save tokens"],
      ["episodic", "the strategy that keeps how a job got done and the lesson from it, found per task"],
      ["searched by meaning", "found by what the words mean, not by matching exact words; the store is called a vector store"],
      ["tokens", "the pieces of text a model reads; fewer tokens, lower cost"],
      ["QC Ultra", "the QuietComfort Ultra, the model of headphones the customer bought"],
      ["heap", "the part of a program's memory that fills up as it creates things"],
      ["connection pool", "a fixed set of open database connections that a program shares and reuses"],
      ["namespace", "a path that files each record, like a folder: /strategy/actor/session; a search can only reach the folders it is given"],
      ["actor", "the person or agent the records belong to"],
      ["IAM", "AWS's own permission system, where access rules are enforced outside your code"],
      ["condition key", "a part of an IAM rule that checks a value, such as which actorId a request is for"],
      ["override", "keep the managed pipeline but supply your own extraction prompt and model"],
      ["self-managed", "run your own extraction pipeline and write the results back yourself"],
    ],
    metrics: [{ k: "events", label: "Events in this chat" }, { k: "recs", label: "Long-term records from it" }, { k: "reach", label: "A search can reach" }],
    legend: [{ kind: "req", label: "a turn or a search" }, { kind: "res", label: "a reply" }, { kind: "write", label: "saved or extracted" }, { kind: "bad", label: "a search refused" }],
    goals: [
      { text: "Short-term against long-term memory", step: 1 },
      { text: "What the four strategies keep from the same chat", step: 3 },
      { text: "Why episodic memory exists, next to semantic", step: 4 },
      { text: "How a namespace limits what a search can reach", step: 6 },
      { text: "The three locks that keep one customer's memory hers", step: 7 },
    ],
    steps: [
      {
        short: "Two memories", chapter: "concept", title: "Two memories: this call, and next month",
        body: ["<b>Short-term</b> memory is what you remember during a phone call. <b>Long-term</b> memory is what you still know about the person next month.", "They are stored differently, found differently and secured differently. Asking for one when you meant the other is the usual mistake."],
        pair: [{ title: "Short-term", text: "The raw conversation, saved as events. Read back by listing them, straight away." }, { title: "Long-term", text: "Insights pulled out of those events in the background. Found by searching for meaning.", tone: "green" }],
        metrics: { events: "0", recs: "0" },
        focus: ["cust", "agent", "stm", "ltm"],
        scene: { ents: { ltm, cust, agent, stm }, links: { c: L("cust", "agent"), s: L("agent", "stm") }, flows: [{ route: ["c"], kind: "req", back: "res", bounce: true, rate: 0.25 }] },
      },
      {
        short: "Events", chapter: "how", title: "Every turn is saved as an event",
        body: ["The customer types three sentences: she likes Bose and gets 25% off; she prefers white, open-ear ones; the QC Ultra she bought on 15 January for $349.99 does not feel right.", "Each turn is saved as an <b>event</b>, exactly as it happened. The <b>actorId</b> on every event says whose it is."],
        table: { head: ["An event carries", "What it is for"], rows: [["actorId", "whose it is: this decides isolation"], ["sessionId", "which conversation"], ["payload", "the words themselves"], ["timestamp", "the order they came in"], ["metadata", "labels to filter on later"]] },
        changes: ["+ 3 events in short-term memory"],
        metrics: { events: { v: "3", tone: "green" }, recs: "0" },
        focus: ["cust", "agent", "stm"],
        scene: (p) => { p.ents.stm = Object.assign({}, stm, { fill: ev(3) });
          p.flows = [turns(3, "I prefer white"), { route: ["s"], kind: "write", rate: 0.4 }]; return p; },
      },
      {
        short: "Notebooks", chapter: "how", title: "Four strategies, four different notebooks",
        body: ["In the background, <b>strategies</b> read the events and pull out what is worth keeping into the long-term store. The same three sentences give four different results.", "Count the lines on each notebook: two facts, four preferences, one summary, three notes on how the chat went."],
        table: { head: ["Strategy", "Kept from this chat"], rows: [["Semantic", "bought QC Ultra on 15 January for $349.99; can return it until 15 February"], ["Preferences", "likes Bose; white; open-ear; 25% discount"], ["Summary", "bought QC Ultra in January; comfort is the problem"], ["Episodic", "a specific complaint: lead with two or three options"]] },
        callout: { kind: "tip", text: "Built-ins not enough? Override keeps the pipeline but uses your own prompt and model; self-managed runs your own pipeline." },
        metrics: { events: { v: "3", tone: "green" }, recs: { v: "10", tone: "green" } },
        focus: ["stm", "ltm", "sem", "pref", "sum", "epi"],
        scene: (p) => { Object.assign(p.ents, { sem, pref, sum, epi }); Object.assign(p.links, extract);
          p.flows = writes.slice(); return p; },
      },
      {
        short: "The method", chapter: "insight", title: "Facts are not the same as the method",
        body: ["A different chat: an engineer's app runs out of memory, the heap grows 2 GB an hour, and code review finds unclosed database connections.", "The <b>Preferences</b> notebook stays empty: nothing here says what anyone likes. <b>Episodic</b> keeps the method: check connection pools first, profile before guessing."],
        pair: [{ title: "Semantic keeps", text: "What is true: the leak came from the connection pool. Found by similarity to a question." }, { title: "Episodic keeps", text: "How the job got done, and the lesson. Found per task, so the agent skips the dead end next time.", tone: "green" }],
        changes: ["~ Preferences: 4 lines to none", "~ Episodic: the steps and the lesson"],
        metrics: { events: { v: "3", tone: "green" }, recs: { v: "7, no preferences", tone: "amber" } },
        focus: ["stm", "sem", "pref", "sum", "epi"],
        scene: (p) => { p.ents.cust = Object.assign({}, cust, { label: "An engineer", tint: "slate" });
          p.ents.stm = Object.assign({}, stm, { fill: ev(3, "violet") });
          p.ents.sem = Object.assign({}, sem, { lines: 3 }); p.ents.pref = Object.assign({}, pref, { lines: 0, tags: [{ text: "nothing to keep", tone: "muted" }] });
          p.ents.sum = Object.assign({}, sum, { lines: 1 }); p.ents.epi = Object.assign({}, epi, { lines: 3, state: "lit", tags: [{ text: "check connection pools first", tone: "violet" }] });
          p.flows = writes.slice(); return p; },
      },
      {
        short: "Weeks later", chapter: "solution", title: "Weeks later, she is remembered",
        body: ["Two weeks on, the headphone customer comes back in a new chat. The agent does not scroll old history. It <b>searches long-term memory by meaning</b>.", "Her preferences shape the suggestions. The semantic facts say a refund is still possible: the return window runs until 15 February."],
        table: { head: ["What the search finds", "From"], rows: [["prefers white, open-ear; 25% off Bose", "Preferences"], ["bought QC Ultra on 15 January; return window open", "Semantic"], ["comfort was the problem", "Summary"]] },
        callout: { kind: "idea", text: "Preferences drive the recommendation, facts decide whether a refund is possible, and the summary carries the thread cheaply." },
        metrics: { events: { v: "1, new chat", tone: "blue" }, recs: { v: "10", tone: "green" }, reach: { v: "her records", tone: "green" } },
        focus: ["cust", "agent", "pref", "sem", "sum"],
        scene: (p) => { for (const k in extract) delete p.links[k];
          p.ents.cust = cust; p.ents.stm = Object.assign({}, stm, { fill: ev(1) });
          p.ents.sem = sem; p.ents.pref = Object.assign({}, pref, { state: "lit" }); p.ents.sum = sum; p.ents.epi = epi;
          p.links.r1 = L("agent", "pref", { label: "white, open-ear", labelAt: 0.55 }); p.links.r2 = L("agent", "sem");
          p.flows = [turns(1, "new headphones?"), { route: ["r1"], kind: "req", label: "search", back: "res", bounce: true, rate: 0.3 }, { route: ["r2"], kind: "req", back: "res", bounce: true, rate: 0.25 }]; return p; },
      },
      {
        short: "Namespaces", chapter: "technique", title: "How far a search may reach",
        body: ["Every long-term record is filed under a <b>namespace</b>, a path like a folder: /strategy/actor/session. A search only reaches the folders it is given.", "Narrow is fast and private. Wide is shared: useful for knowledge, dangerous for anything personal."],
        table: { head: ["Namespace", "Reaches", "Typical use"], rows: [["strategy + actor + session", "one conversation: narrowest, fastest", "a support ticket"], ["strategy + actor", "everything one person taught it", "a tutor and one student"], ["strategy only", "shared by every user", "the agent's own know-how"], ["global", "everything: widest, slowest", "rules that apply to all"]] },
        callout: { kind: "tip", text: "Then narrow further with metadata: filter on labels before the meaning search runs, such as high-priority billing issues from the third quarter." },
        metrics: { events: { v: "1, new chat", tone: "blue" }, recs: { v: "10", tone: "green" }, reach: { v: "one person", tone: "green" } },
        focus: ["ns", "agent", "ltm"],
        scene: (p) => { for (const k of ["sem", "pref", "sum", "epi"]) delete p.ents[k]; delete p.links.r1; delete p.links.r2;
          p.ents.ns = ns; p.links.q = L("agent", "ns", { label: "search", labelAt: 0.4 });
          p.flows = [turns(1), { route: ["q"], kind: "req", back: "res", bounce: true, rate: 0.3 }]; return p; },
      },
      {
        short: "Three locks", chapter: "technique", title: "Three locks between customers",
        body: ["Another customer talks to the same agent. His search must never reach her records. Three layers stop it.", "Events are scoped to their actor and session. Namespaces limit what a search can even reach. And <b>IAM</b> rules on the actorId enforce it outside your code, so a bug cannot open the door."],
        table: { head: ["Layer", "Control", "Stops"], rows: [["1 Event scoping", "memoryId, actorId, sessionId", "one user's events showing in another's chat"], ["2 Namespaces", "paths with the actor in them", "a search wandering into other folders"], ["3 Access scoping", "IAM rules on actorId and namespace", "trusting your own code to get it right"]] },
        changes: ["+ Another customer", "- His search, refused at her records"],
        metrics: { events: { v: "1, new chat", tone: "blue" }, recs: { v: "10", tone: "green" }, reach: { v: "his own only", tone: "green" } },
        focus: ["custB", "agent", "w1", "w2", "w3", "hers"],
        scene: (p) => { delete p.ents.ns; delete p.links.q;
          p.ents.custB = custB; p.links.cb = L("custB", "agent");
          p.ents.w3 = { type: "zone", x: -1, y: -11, w: 12, d: 12, label: "3: IAM rules on her actorId", labelAt: "front", tint: "red" };
          p.ents.w2 = { type: "zone", x: 1, y: -9, w: 8, d: 8, label: "2: her namespace", labelAt: "right", tint: "amber" };
          p.ents.w1 = { type: "zone", x: 3, y: -7, w: 4, d: 4, label: "1: events scoped to her", labelAt: "front", tint: "green" };
          p.ents.hers = { type: "doc", x: 5, y: -5, pile: 3, lines: 4, s: 1.1, tint: "teal", tags: [{ text: "her records", tone: "green" }] };
          p.links.q = L("agent", "hers");
          p.flows = [turns(1), { route: ["cb"], kind: "req", back: "res", bounce: true, rate: 0.3 }, { route: ["q"], kind: "bad", label: "his search", fail: 0.42, rate: 0.3 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["<b>Short-term</b> memory is the conversation saved as events; <b>long-term</b> is what is pulled out of it, found by meaning.", "The <b>actorId</b> on every event says whose it is.", "Four <b>strategies</b>, four notebooks: facts, preferences, a summary, and the method with its lesson.", "<b>Semantic</b> keeps what is true; <b>episodic</b> keeps how the job got done.", "A <b>namespace</b> limits how far a search reaches, and IAM enforces it outside your code."],
        metrics: { events: { v: "1, new chat", tone: "blue" }, recs: { v: "10", tone: "green" }, reach: { v: "his own only", tone: "green" } },
        frame: "all",
      },
    ],
  };
})();
