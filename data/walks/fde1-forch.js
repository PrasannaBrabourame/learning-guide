/* Walkthrough on The orchestrator tab: the incident researcher's coordinator calls five specialists. Transfer moves
   control, agent-as-a-tool keeps it, a graph draws the flow in advance; then the graph's two real mistakes: a merge
   node that fires on the first arrival, and remote replies that never reach shared state. */
(window.WALKS = window.WALKS || {})["fde1-forch"] = (function () {
  const coord = { type: "block", x: -18, y: -10, glyph: "root", label: "Coordinator", tint: "orange", s: 1.35 };
  const history = { type: "doc", x: -27.5, y: -9, pile: 4, lines: 5, label: "Shared history", s: 1.15 };
  const sp = (x, y, label, tint) => ({ type: "block", x, y, glyph: "agent", label, tint, s: 0.85 });
  const gh = sp(-13, 10, "GitHub", "slate");
  const qa = sp(-7, 4, "Q&A site", "blue");
  const bug = sp(-1.5, -1.5, "Bug database", "violet");
  const crm = sp(4, -7, "CRM documents", "teal");
  const hb = sp(10, -13, "Handbook", "amber");
  const merge = { type: "stack", x: 8, y: 12, n: 0, max: 5, label: "Merge node", tint: "green", s: 1.2 };
  const state = { type: "cells", x: 14, y: 3, n: 5, cols: 5, fill: 0, label: "Shared state", tint: "amber", s: 1.25 };
  const synth = { type: "block", x: 19, y: 20.5, glyph: "write", label: "Synthesiser", tint: "rose", s: 1.1 };
  const SP = ["gh", "qa", "bug", "crm", "hb"];
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const inCtl = { text: "in control", tone: "green" };
  const base = { ents: { history, coord: Object.assign({}, coord, { tags: [inCtl] }), gh, qa, bug, crm, hb }, links: {}, flows: [] };
  /* the graph: fan out from the coordinator, fan in at the merge node, then the synthesiser reads shared state */
  const graphLinks = () => {
    const k = {};
    SP.forEach((id) => { k["f" + id] = L("coord", id); k["m" + id] = L(id, "merge"); });
    k.ms = L("merge", "synth"); k.ss = L("state", "synth", { style: "dashed" });
    return k;
  };
  const filled = (list) => list.map((on) => (on === 1 ? "amber" : on === 0 ? { t: "slate", state: "bad" } : null));
  return {
    title: "Five specialists, one answer: who is in control?",
    summary: "The incident researcher's coordinator needs five specialists. Hand the conversation over, ask a question and carry on, or draw the whole flow in advance; then run the graph and fix the day's two real mistakes: a merge node that does not wait, and remote replies that never reach shared state.",
    plain: "when one agent needs another, the way you call it decides two things: who is in control afterwards, and how much of the conversation the other agent sees. Hand the conversation over and control moves with it. Call the other agent like a tool and control comes straight back, with only its answer. Draw the flow in advance as a graph and it runs the same way every time. This walk tries each with the incident researcher, then runs its graph of five specialists and fixes the two mistakes that cost people the most time.",
    reallife: "Delegating at work. Hand a customer to a colleague and they own the case from then on. Ask a colleague a quick question and you carry on with their answer. For a big job, five friends research a holiday: nobody books until everyone has reported back, and everyone writes their findings on the shared whiteboard, not in their own notebook.",
    startby: "Press Next to watch control move from agent to agent, then run the graph. Watch the pile at the merge node count the branches that have arrived, and the tray of shared state fill up. Arrow keys work too.",
    terms: [
      ["root agent", "the top agent, here the coordinator: it fans out to the specialists and joins what they find"],
      ["local tool", "a function that runs inside the agent itself, not as a separate service"],
      ["coordinator", "the top agent: it calls the specialists and writes the final answer"],
      ["specialist", "an agent with one narrow job, such as searching the bug database"],
      ["transfer", "the model hands the conversation to a specialist, which then owns it"],
      ["transfer_to_agent", "the tool the model calls to transfer; it accepts only names from a fixed list"],
      ["runner", "the always-on process that runs each turn and picks which agent runs next"],
      ["peer", "another specialist at the same level, not the coordinator"],
      ["parent", "the agent that handed the conversation down, here the coordinator"],
      ["blast radius", "how much damage a mistake or an attack can reach"],
      ["agent as a tool", "calling another agent like a function: it gets a question, returns only its result, and control comes back"],
      ["isolation scope", "a fenced-off run whose history does not join the caller's"],
      ["graph workflow", "steps and the links between them drawn in advance, so the flow is the same every time and can be checked afterwards"],
      ["dynamic workflow", "ordinary code, with loops and pauses, that calls agents as it goes"],
      ["template workflows", "the old fixed shapes, sequential, parallel and loop, now replaced by graphs"],
      ["fan out", "start several branches at once"],
      ["branch", "one path through the graph, here one specialist's piece of the work"],
      ["merge node", "the node where the branches meet before the synthesiser runs"],
      ["plain node", "a node that fires as soon as any one branch arrives, and again for each later one"],
      ["join node", "a barrier that waits for every incoming branch before the next node runs"],
      ["shared state", "the store every node in the graph can read and write"],
      ["output key", "the field a local agent uses to save its reply into shared state; remote agents have none"],
      ["remote agent", "a specialist reached over the network through its agent card, not running inside the coordinator"],
      ["after-agent callback", "a small piece of code that runs when an agent finishes; here it copies the reply into shared state"],
      ["synthesiser", "the last agent, which turns all the findings into one cited answer"],
      ["cited", "naming the sources an answer came from, so a reader can check them"],
      ["managed runtime", "the platform's own service for running agents, which looks after them for you"],
      ["Cloud Run", "a cloud service that runs an app for you and gives it a web address"],
      ["Kubernetes", "the manager that runs many containers across many computers and keeps the number you asked for running"],
      ["GitHub", "a website where people store and share code"],
      ["CRM", "customer relationship management: the system a company keeps its customer records in"],
      ["regression", "a bug that comes back, or appears, after a change that used to work"],
      ["connection pool", "a fixed set of open database connections that a program shares and reuses"],
    ],
    metrics: [{ k: "ctl", label: "In control" }, { k: "sees", label: "The specialist sees" }, { k: "src", label: "Sources in the answer" }],
    legend: [{ kind: "msg", label: "a hand-over or a question" }, { kind: "res", label: "a finding" }, { kind: "bad", label: "a blocked call or an empty branch" }, { kind: "heavy", label: "the whole history" }],
    goals: [
      { text: "What transfer does to control, and its guardrails", step: 3 },
      { text: "Agent as a tool, and what the other agent gets to see", step: 4 },
      { text: "Why branches should meet at a join node", step: 7 },
      { text: "Why a remote reply needs a callback to reach shared state", step: 8 },
    ],
    steps: [
      {
        short: "Five specialists", chapter: "problem", title: "One coordinator, five specialists",
        body: ["The incident researcher's <b>coordinator</b>, the top agent, can call five specialists: GitHub, a public Q&A site, the bug database, CRM documents and the handbook.", "There are several ways to call another agent. Two questions pick between them: <b>who decides</b> the next step, and <b>who is in control</b> afterwards?"],
        table: { head: ["Way to call", "In control afterwards"], rows: [["Transfer", "the specialist"], ["Agent as a tool", "the caller"], ["Graph workflow", "the graph, drawn in advance"], ["Dynamic workflow", "your own code"]] },
        metrics: { ctl: "the coordinator", sees: "nothing yet", src: "none yet" },
        scene: base,
      },
      {
        short: "Transfer", chapter: "technique", title: "Transfer: the model picks who takes over",
        body: ["Questions about public code belong with the GitHub specialist, and the model can judge that. With <b>transfer</b>, it calls one tool, <code>transfer_to_agent</code>, whose only allowed values are a fixed list of names, so it cannot invent a target.", "The call sets one field on the event. The runner reads that field and runs the GitHub specialist next. <b>Control moves</b> with the conversation."],
        table: { head: ["Under the hood", "What happens"], rows: [["1", "a processor works out the valid targets"], ["2", "it registers transfer_to_agent with that fixed list"], ["3", "the model calls it, which sets one field on the event"], ["4", "the runner reads the field and picks who runs next"]] },
        metrics: { ctl: { v: "GitHub", tone: "amber" }, sees: "the whole history", src: "none yet" },
        focus: ["coord", "gh", "history"],
        scene: (s) => { s.ents.coord = coord; s.ents.gh = Object.assign({}, gh, { tags: [inCtl] }); s.links.t = L("coord", "gh", { label: "transfer_to_agent", labelAt: 0.5 });
          s.flows = [{ route: ["t"], kind: "msg", label: "hand over", rate: 0.3, speed: 40 }]; return s; },
      },
      {
        short: "Guardrails", chapter: "tradeoff", title: "What transfer costs, and its guardrails",
        body: ["A transferred agent joins the <b>whole shared history</b>. If it makes a mistake, or is tricked, the mistake can reach everything said so far: a bigger blast radius.", "Two guardrails keep transfer safe: forbid transfers to <b>peers</b>, so the coordinator stays in charge, and to the <b>parent</b>, so a specialist cannot hand the conversation back up mid-task. A ceiling on calls makes any loop end."],
        changes: ["+ The whole history goes with the conversation", "- Transfer to a peer: forbidden", "- Transfer back to the parent: forbidden", "+ A ceiling on calls"],
        metrics: { ctl: { v: "GitHub", tone: "amber" }, sees: { v: "the whole history", tone: "amber" }, src: "none yet" },
        focus: ["coord", "gh", "history", "qa"],
        scene: (s) => { s.links.h = L("history", "gh", { style: "dashed" }); s.links.peer = L("gh", "qa", { style: "red", label: "to a peer: blocked", labelTone: "red", labelAt: 0.55 });
          s.links.up = L("gh", "coord", { style: "red", via: [[-12, -1]], label: "back up: blocked", labelTone: "red", labelAt: 0.4 });
          s.flows = [{ route: ["h"], kind: "heavy", label: "whole history", rate: 0.3, speed: 35 }, { route: ["peer"], kind: "bad", fail: 0.45, rate: 0.35, speed: 40 }, { route: ["up"], kind: "bad", fail: 0.4, rate: 0.3, speed: 40 }]; return s; },
      },
      {
        short: "As a tool", chapter: "technique", title: "Agent as a tool: ask, and carry on",
        body: ["Now the coordinator needs one fact from the bug-database specialist. Called <b>as a tool</b>, the specialist gets a question, not the history, and returns only its result. <b>Control comes straight back</b> to the coordinator.", "A task goes one step further: it runs in an <b>isolation scope</b>, a fenced-off run, and hands back an answer in an agreed shape."],
        pair: [{ title: "Transfer", text: "Control moves to the specialist, which sees the whole history." }, { title: "Agent as a tool", text: "Control returns to the caller. The specialist sees one question.", tone: "green" }],
        metrics: { ctl: { v: "the coordinator", tone: "green" }, sees: { v: "one question", tone: "green" }, src: "none yet" },
        focus: ["coord", "bug", "history"],
        scene: (s) => { s.links = { a: L("coord", "bug", { label: "ask, as a tool", labelAt: 0.62 }) }; s.ents.gh = gh; s.ents.coord = Object.assign({}, coord, { tags: [inCtl] });
          s.flows = [{ route: ["a"], kind: "msg", label: "similar bugs?", back: "res", backLabel: "BUG-1001", bounce: true, rate: 0.3, speed: 40 }]; return s; },
      },
      {
        short: "The graph", chapter: "technique", title: "A graph: the whole flow drawn in advance",
        body: ["For a real incident the coordinator should not improvise. A <b>graph workflow</b> draws every step and link in advance: pull the search terms out of the question, <b>fan out</b> to all five specialists at once, merge, and let a synthesiser write one cited answer.", "It runs the same way every time and can be checked afterwards. A <b>dynamic workflow</b>, ordinary code with loops, is the other choice. The old fixed templates, sequential, parallel and loop, have been replaced by graphs."],
        table: { head: ["Specialist", "Runs on"], rows: [["GitHub", "the managed runtime"], ["Q&A site", "Cloud Run"], ["Bug database", "Kubernetes"], ["CRM documents", "Cloud Run"], ["Handbook", "inside the root"]] },
        metrics: { ctl: "the graph", sees: "the search terms", src: "none yet" },
        scene: (s) => { delete s.ents.history; s.ents.coord = Object.assign({}, coord, { tags: [{ text: "pulls out the search terms", tone: "muted" }] }); s.ents.bug = bug;
          s.ents.merge = merge; s.ents.state = state; s.ents.synth = synth; s.links = graphLinks();
          s.flows = [{ route: ["fbug"], kind: "msg", label: "search terms", rate: 0.3, speed: 45 }, ...["gh", "qa", "crm", "hb"].map((id) => ({ route: ["f" + id], kind: "msg", rate: 0.3, speed: 45 }))]; return s; },
      },
      {
        short: "Plain node", chapter: "problem", title: "Mistake one: the merge node does not wait",
        body: ["Run it. The handbook, a local tool, answers first. The merge is a <b>plain node</b>, and a plain node fires on the <b>first arrival</b>. The synthesiser writes from one source while four specialists are still working.", "Then it fires again for each later branch: five answers in all, each one different."],
        callout: { kind: "warn", text: "Whatever arrives first decides the answer. The bug database, the slowest specialist and the one that knows about BUG-1001, never gets a say." },
        metrics: { ctl: "the graph", sees: "the search terms", src: { v: "1 of 5", tone: "red" } },
        focus: ["hb", "merge", "synth", "state", "bug"],
        scene: (s) => { delete s.ents.coord.tags; for (const id of ["gh", "qa", "bug", "crm"]) s.ents[id].state = "dim";
          s.ents.merge = Object.assign({}, merge, { n: 1, tags: [{ text: "plain node: fired at 1 of 5", tone: "red" }] });
          s.ents.state = Object.assign({}, state, { fill: filled([null, null, null, null, 1]) });
          s.ents.synth = Object.assign({}, synth, { tags: [{ text: "a pool leak? 1 source", tone: "amber" }] });
          s.flows = [{ route: ["mhb"], kind: "res", label: "pool page", rate: 0.35, speed: 40 }, { route: ["ms"], kind: "req", rate: 0.5, speed: 50 }]; return s; },
      },
      {
        short: "Join node", chapter: "problem", title: "Mistake two: the join waits, but four branches are empty",
        body: ["Swap in a <b>join node</b>: a barrier that waits for every incoming branch. Now all five arrive before the synthesiser runs.", "But four of them arrive <b>empty</b>. A local agent saves its reply into shared state under its <b>output key</b>. A remote agent has no output key, so its findings never reach shared state. Only the handbook has anything to say."],
        changes: ["~ Merge node: plain node → join node", "+ Branches arrived: 1 → 5", "~ Findings in shared state: still 1"],
        metrics: { ctl: "the graph", sees: "the search terms", src: { v: "1 of 5", tone: "red" } },
        focus: ["gh", "qa", "bug", "crm", "hb", "merge", "state"],
        scene: (s) => { for (const id of ["gh", "qa", "bug", "crm"]) delete s.ents[id].state;
          s.ents.merge = Object.assign({}, merge, { n: 5, tags: [{ text: "join node: 5 of 5 arrived", tone: "green" }] });
          s.ents.state = Object.assign({}, state, { fill: filled([0, 0, 0, 0, 1]), tags: [{ text: "1 finding of 5", tone: "red" }] });
          s.flows = [...["gh", "qa", "bug", "crm"].map((id, i) => ({ route: ["m" + id], kind: "bad", label: i === 2 ? "empty" : undefined, rate: 0.3, speed: 40 })), { route: ["mhb"], kind: "res", label: "pool page", rate: 0.3, speed: 40 }]; return s; },
      },
      {
        short: "Callback", chapter: "solution", title: "The fix: copy each reply into shared state",
        body: ["Give each remote specialist a small <b>after-agent callback</b>. When the specialist finishes, the callback copies its reply into shared state under a known key that the synthesiser reads.", "Now the join waits for the slowest specialist, every branch is full, and the result is <b>one answer, five sources</b>: BUG-1001, a known regression fixed last year by bounding the connection pool."],
        table: { head: ["Specialist", "Finding"], rows: [["GitHub", "3 related issues"], ["Q&A site", "2 accepted answers"], ["Bug database", "BUG-1001, fixed last year"], ["CRM documents", "a retry-policy standard"], ["Handbook", "the connection-pool page"]] },
        metrics: { ctl: "the graph", sees: "the search terms", src: { v: "5 of 5", tone: "green" } },
        focus: ["bug", "merge", "state", "synth", "crm"],
        scene: (s) => { s.ents.state = Object.assign({}, state, { fill: 5, tags: [{ text: "5 findings of 5", tone: "green" }] });
          s.ents.synth = Object.assign({}, synth, { tags: [{ text: "BUG-1001: 5 sources", tone: "green" }] });
          s.flows = [{ route: ["mbug"], kind: "res", label: "BUG-1001", rate: 0.3, speed: 40 }, ...["gh", "qa", "crm", "hb"].map((id) => ({ route: ["m" + id], kind: "res", rate: 0.3, speed: 40 })), { route: ["ss"], kind: "res", rate: 0.4, speed: 40 }]; return s; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Two questions pick the way to call an agent: <b>who decides</b> the next step, and <b>who is in control</b> afterwards.", "<b>Transfer</b>: the model picks from a fixed list and control moves. The specialist joins the whole history, so forbid peers and the parent, and cap the calls.", "<b>Agent as a tool</b>: control comes back, with only the result.", "A <b>graph</b> is drawn in advance and runs the same way every time.", "Where branches meet, use a <b>join node</b>, and give every remote agent a callback that copies its reply into <b>shared state</b>."],
        metrics: { ctl: "the graph", sees: "the search terms", src: { v: "5 of 5", tone: "green" } },
        frame: "all",
        scene: (s) => { s.flows = [{ route: ["fbug"], kind: "msg", rate: 0.3, speed: 45 }, { route: ["mbug"], kind: "res", rate: 0.3, speed: 40 }, { route: ["ms"], kind: "req", rate: 0.3, speed: 45 }]; return s; },
      },
    ],
  };
})();
