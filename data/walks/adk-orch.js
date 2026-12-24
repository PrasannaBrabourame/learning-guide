/* Walkthrough on the Orchestration tab: three fetch agents build a morning briefing, first one after
   another, then all at once, then a draft and critique pair loop. Each agent has a lane of time beside
   it, and a bar shows the wall clock. Then the shape stops being a line: a graph that branches and
   joins, and a front desk agent that hands work to specialists. */
(window.WALKS = window.WALKS || {})["adk-orch"] = (function () {
  const U = 1.8, X0 = -4.5;
  /* a lane of time: segments in seconds, padded to the same total so every lane starts at X0 */
  const lane = (y, segs) => { const T = segs.reduce((a, g) => a + g.w, 0); return { type: "timeline", x: X0 + T * U / 2, y, unit: U, segs }; };
  const run = (w, tint, text) => ({ w, tint, text });
  const gap = (w) => ({ w, tint: null });
  const wf = { type: "block", x: -15, y: -3, label: "SequentialAgent", tint: "violet", s: 1.1, tags: [{ text: "no model inside", tone: "green" }] };
  const agentAt = (y, label, tint) => ({ type: "block", x: -8.5, y, label, tint: tint || "teal", s: 0.85 });
  const clock = (v, tone) => ({ type: "bar", x: -14, y: 8, v, max: 7.2, h: 44, ghost: true, tint: tone === "green" ? "green" : tone === "amber" ? "amber" : "blue", label: "Wall clock", tags: [{ text: v.toFixed(1) + " s", tone: tone || "blue" }] });
  const state = { type: "db", x: 9, y: 0, label: "State", tint: "violet" };
  const merge = { type: "block", x: 15, y: -5, label: "Merge step", tint: "green", s: 0.9 };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const T = (text, tone) => ({ text, tone: tone || "muted" });
  const go = (id, extra) => Object.assign({ route: [id], kind: "req", rate: 0.3, speed: 40 }, extra);
  const writeLinks = { w1: L([4.8, -7], "state"), w2: L([4.8, 0], "state"), w3: L([4.8, 7], "state") };
  /* the graph and the hand-offs reuse the same floor */
  const customer = { type: "person", x: -14, y: 6, label: "A customer", tint: "sand" };
  const G = {
    triage: { type: "block", x: -9, y: 1, label: "triage", tint: "orange", s: 1.1 },
    auto: { type: "block", x: 6, y: 10, label: "auto-answer", tint: "teal", s: 0.85 },
    legal: { type: "block", x: -9, y: -11, label: "legal", tint: "amber", s: 0.85 },
    pricing: { type: "block", x: 2, y: -2, label: "pricing", tint: "amber", s: 0.85 },
    reply: { type: "doc", x: 6, y: -14, label: "The reply", lines: 4 },
  };
  const join = { type: "block", x: 2, y: -10, label: "JoinNode", tint: "green", s: 1 };
  return {
    title: "Who goes when: three shapes, a graph and a hand-off",
    summary: "Three fetch agents build a morning briefing. Run them one after another, then all at once, and watch the wall clock. Then the trap in sharing one key, a loop that stops itself, a graph that branches and joins, and three ways to hand work to a specialist.",
    plain: "once there are several agents, something has to decide who goes when. A model could work it out every time, but that costs tokens, adds delay and sometimes invents a new plan. ADK gives you three shapes with no model inside: one after another, all at once, and again until good enough. For work that branches there is a graph, and for work that needs someone else there is delegation.",
    reallife: "A kitchen during dinner service. Some dishes are cooked course after course, some side by side, and the sauce is tasted and stirred until it is right. Nobody asks the head chef to rethink the running order for every plate; it is written on the wall before service starts.",
    startby: "Press Next and watch the three lanes of time and the wall clock bar on the left. Arrow keys work too.",
    terms: [
      ["agent", "a program that uses an AI model to decide what to do next, and then does it"],
      ["sub-agent", "one of several agents working on part of the job"],
      ["workflow agent", "an agent with no model inside that runs other agents in a fixed shape"],
      ["SequentialAgent", "a workflow agent that runs its agents one after another, each waiting for the last"],
      ["ParallelAgent", "a workflow agent that starts all its agents at once"],
      ["LoopAgent", "a workflow agent that runs its agents again and again until told to stop"],
      ["sequential", "one after another, each waiting for the last"],
      ["parallel", "all at once, because none of them needs the others"],
      ["deterministic", "the same every run, because the order is written in code"],
      ["token", "a small piece of text, about a short word; models read, write and bill by the token"],
      ["wall clock", "the real time that passes from start to finish"],
      ["output_key", "the name an agent saves its answer under; share it and agents overwrite each other"],
      ["state", "the conversation's shared notebook that every agent can read and write"],
      ["key", "the name a note is saved under in state"],
      ["merge step", "an agent that runs afterwards and reads the separate results into one"],
      ["debugging", "finding out why something went wrong"],
      ["critique", "an agent that reviews the draft and says whether it is good enough"],
      ["exit_loop()", "the call the critique agent makes to stop the loop when the draft is good enough"],
      ["max_iterations", "the most rounds a loop may run: a safety net"],
      ["ADK", "the Agent Development Kit: the Python framework these agents are built with"],
      ["ADK 2.0", "the version of ADK that lets a workflow be drawn as a graph"],
      ["graph", "a workflow drawn as nodes joined by edges, so it can branch"],
      ["node", "one stop in a graph; here, an agent"],
      ["edge", "a route from one node to the next"],
      ["route", "the name of the edge to take next"],
      ["Event(route=…)", "what an agent emits at the end of its turn to name the edge to take"],
      ["triage", "sorting a request by how hard it is, before deciding who handles it"],
      ["fan out", "send work down several branches at once"],
      ["branch", "one path through a graph"],
      ["JoinNode", "a node that waits for every branch to finish, then merges the results"],
      ["specialist", "an agent built for one kind of job, such as billing or pricing"],
      ["delegation", "an agent handing a job to another agent"],
      ["chat", "the hand-off where the specialist takes over the conversation"],
      ["task", "the hand-off where the specialist does one job and returns the result"],
      ["single_turn", "the hand-off with exactly one answer, then control returns"],
      ["leaf node", "an agent with no agents beneath it"],
      ["trace", "the step-by-step record of a run, used to see who did what"],
      ["context", "what an agent can see as it works: the conversation so far and its notes"],
      ["context isolation", "each agent sees only its own context; nothing crosses unless it is passed"],
      ["inline", "run inside the calling agent, rather than handed to another one"],
    ],
    metrics: [{ k: "clock", label: "Wall clock" }, { k: "kept", label: "Reports kept" }],
    legend: [{ kind: "req", label: "work handed out" }, { kind: "res", label: "a result coming back" }, { kind: "write", label: "a result saved to state" }, { kind: "bad", label: "work that is lost" }],
    goals: [
      { text: "Why writing the order down beats asking a model each time", step: 1 },
      { text: "Why running at once takes as long as the slowest agent", step: 2 },
      { text: "Why agents running at once each need their own key", step: 4 },
      { text: "How a loop ends, and what a JoinNode waits for", step: 7 },
      { text: "The three ways to hand work to a specialist", step: 8 },
    ],
    steps: [
      {
        short: "One after another", chapter: "how", title: "Write the order down: one after another",
        body: ["Three <b>fetch agents</b> build a morning briefing: news, stocks and weather. Something has to decide who goes when.", "A model could decide each time, but that <b>costs tokens</b>, adds delay and now and then invents a new plan. So <b>write the order down</b>.", "A <b>SequentialAgent</b> runs them one after another, with no model inside: 3.0 + 1.2 + 0.8 = <b>5.0 seconds</b>."],
        callout: { kind: "idea", text: "All three shapes in this walk are deterministic: the order is code, not a model's opinion, so it is the same every run." },
        metrics: { clock: "5.0 s" },
        focus: ["wf", "a1", "a2", "a3", "l1", "l2", "l3", "clock"],
        scene: {
          ents: {
            wf, clock: clock(5.0),
            a1: agentAt(-7, "fetch_news"), a2: agentAt(0, "fetch_stocks"), a3: agentAt(7, "fetch_weather"),
            l1: lane(-7, [run(3.0, "teal", "3.0s"), gap(2.0)]),
            l2: lane(0, [gap(3.0), run(1.2, "teal", "1.2s"), gap(0.8)]),
            l3: lane(7, [gap(4.2), run(0.8, "teal", "0.8s")]),
          },
          links: { k1: L("wf", "a1"), k2: L("wf", "a2"), k3: L("wf", "a3") },
          flows: [go("k1"), go("k2", { rate: 0.2 }), go("k3", { rate: 0.15 })],
        },
      },
      {
        short: "All at once", chapter: "solution", title: "All at once: the slowest sets the clock",
        body: ["These three fetches do not need each other's answers. A <b>ParallelAgent</b> starts all three at once.", "Nothing waits for anything, so the <b>slowest one sets the clock</b>: news, at <b>3.0 seconds</b>. Running them in turn paid two extra seconds for nothing. The saving grows with every branch you add."],
        pair: [{ title: "Sequential: 5.0 s", text: "The times add up. Every step can read the one before it." }, { title: "Parallel: 3.0 s", text: "The slowest one counts. No step can read another's answer." }],
        changes: ["~ SequentialAgent → ParallelAgent", "~ Wall clock: 5.0 s → 3.0 s"],
        metrics: { clock: { v: "3.0 s", tone: "green" } },
        focus: ["wf", "a1", "a2", "a3", "l1", "l2", "l3", "clock"],
        scene: (s) => { s.ents.wf.label = "ParallelAgent"; s.ents.clock = clock(3.0, "green");
          s.ents.l1 = lane(-7, [run(3.0, "teal", "3.0s"), gap(2.0)]); s.ents.l2 = lane(0, [run(1.2, "teal", "1.2s"), gap(3.8)]); s.ents.l3 = lane(7, [run(0.8, "teal", "0.8s"), gap(4.2)]);
          s.flows = [go("k1"), go("k2"), go("k3")]; return s; },
      },
      {
        short: "One key", chapter: "problem", title: "Three agents, one key: two answers vanish",
        body: ["All three save their answer under the same <b>output_key</b>, called result. Each write replaces the one before.", "<b>Two of the three writes are gone.</b> Downstream there is one report where you expected three. Which one survived changes between runs, because it depends on who finished last."],
        callout: { kind: "warn", text: "Three people writing on one sticky note: only the last one's words survive." },
        changes: ["+ All three write to output_key=\"result\"", "- Two reports: overwritten"],
        metrics: { clock: "3.0 s", kept: { v: "1 of 3", tone: "red" } },
        focus: ["l1", "l2", "l3", "state"],
        scene: (s) => { s.ents.state = Object.assign({}, state, { state: "hot", tags: [T("result: 1 report of 3", "red"), T("which one? it varies")] }); Object.assign(s.links, writeLinks);
          s.flows = [go("k1"), go("k2"), go("k3"), go("w1", { kind: "write", label: "result" }), go("w2", { kind: "write", label: "result" }), go("w3", { kind: "write", label: "result" })]; return s; },
      },
      {
        short: "A key each", chapter: "solution", title: "A key each, and a merge step after",
        body: ["The fix is boring and total. Give each agent its <b>own output_key</b>, then add a <b>merge step</b> afterwards that reads all three.", "Every report survives, on every run, whoever finishes last."],
        table: { head: ["Key", "Saved by"], rows: [["news_result", "fetch_news"], ["stocks_result", "fetch_stocks"], ["weather_result", "fetch_weather"]] },
        callout: { kind: "tip", text: "In a sequential run a shared key is survivable, as one agent writes at a time. It still throws away the in-between results you would want when debugging." },
        changes: ["~ One shared key → a key each", "+ A merge step that reads all three"],
        metrics: { clock: "3.0 s", kept: { v: "3 of 3", tone: "green" } },
        focus: ["l1", "l2", "l3", "state", "merge"],
        scene: (s) => { s.ents.state = Object.assign({}, state, { tags: [T("news_result", "green"), T("stocks_result", "green"), T("weather_result", "green")] });
          s.ents.merge = merge; s.links.m = L("state", "merge", { label: "reads all three" });
          s.flows = [go("k1"), go("k2"), go("k3"), go("w1", { kind: "write" }), go("w2", { kind: "write" }), go("w3", { kind: "write" }), go("m", { kind: "res", rate: 0.25 })]; return s; },
      },
      {
        short: "Until good", chapter: "technique", title: "A loop: draft, critique, and again",
        body: ["Some jobs end when the work is good enough, not after a set count. A <b>LoopAgent</b> repeats a draft agent (1.4 s) and a critique agent (1.0 s).", "Three rounds take <b>7.2 seconds</b>. The loop stops early the moment the critique agent calls <b>exit_loop()</b>. <b>max_iterations</b> is the safety net, not the plan."],
        table: { head: ["Shape", "Pick it when"], rows: [["Sequential", "step 2 needs step 1's answer"], ["Parallel", "the steps are independent"], ["Loop", "quality decides the end"]] },
        callout: { kind: "warn", text: "Without max_iterations, a critic that is never satisfied runs until your budget notices." },
        changes: ["~ ParallelAgent → LoopAgent", "~ Wall clock: 3.0 s → 7.2 s for three rounds"],
        metrics: { clock: { v: "7.2 s", tone: "amber" } },
        focus: ["wf", "a1", "a2", "l1", "l2", "clock"],
        scene: (s) => { for (const k of ["a3", "l3", "state", "merge"]) delete s.ents[k]; for (const k of ["k3", "w1", "w2", "w3", "m"]) delete s.links[k];
          s.ents.wf.label = "LoopAgent"; s.ents.wf.tags = [T("until exit_loop()", "amber")]; s.ents.clock = clock(7.2, "amber");
          s.ents.a1 = agentAt(-7, "draft", "amber"); s.ents.a2 = Object.assign(agentAt(0, "critique", "slate"), { tags: [T("good? exit_loop()", "green")] });
          s.ents.l1 = lane(-7, [run(1.4, "amber", "1.4s"), gap(1.0), run(1.4, "amber", "1.4s"), gap(1.0), run(1.4, "amber", "1.4s"), gap(1.0)]);
          s.ents.l2 = lane(0, [gap(1.4), run(1.0, "slate", "1.0s"), gap(1.4), run(1.0, "slate", "1.0s"), gap(1.4), run(1.0, "slate", "1.0s")]);
          s.links.back = L("a2", "a1", { style: "dashed" });
          s.flows = [go("k1"), go("k2", { rate: 0.2 }), go("back", { kind: "msg", rate: 0.25 })]; return s; },
      },
      {
        short: "A graph", chapter: "how", title: "A graph: the route is in the code",
        body: ["Real processes branch. In <b>ADK 2.0</b> a workflow can be a <b>graph</b>: nodes are agents, and edges are the routes between them.", "The triage agent ends its turn by emitting <b>Event(route=\"complex\")</b>. That fans out to two specialists at once: legal and pricing.", "With no meeting point, the workflow moves on when the <b>first branch</b> finishes. The pricing work is quietly lost."],
        callout: { kind: "idea", text: "A simple question takes route=\"simple\" to the auto-answer agent instead." },
        focus: ["triage", "legal", "pricing", "reply"],
        scene: {
          ents: Object.assign({ customer }, G, { reply: Object.assign({}, G.reply, { tags: [T("pricing: missing", "red")] }) }),
          links: { q: L("customer", "triage"), s: L("triage", "auto", { label: "route=\"simple\"", style: "dashed" }), c1: L("triage", "legal", { label: "route=\"complex\"", labelAt: 0.55 }), c2: L("triage", "pricing"), r1: L("legal", "reply"), r2: L("pricing", "reply", { style: "red" }) },
          flows: [go("q", { label: "a question" }), go("c1"), go("c2"), go("r1", { kind: "res", label: "legal" }), go("r2", { kind: "bad", label: "pricing", fail: 0.6 })],
        },
      },
      {
        short: "JoinNode", chapter: "solution", title: "A JoinNode waits for every branch",
        body: ["Put a <b>JoinNode</b> where the branches meet. It waits for every branch, then merges, so legal and pricing both reach the reply.", "Because the route is <b>in the code</b>, it is testable, reviewable and identical on every run."],
        pair: [{ title: "No meeting point", text: "Moves on when any branch finishes. The other branch's work is lost.", tone: "red" }, { title: "JoinNode", text: "Waits for every branch, then merges.", tone: "green" }],
        callout: { kind: "warn", text: "A prompt that says decide whether this is simple or complex is a routing decision you cannot test automatically, or show an auditor." },
        changes: ["+ JoinNode where the branches meet", "~ The reply: legal and pricing"],
        focus: ["legal", "pricing", "join", "reply"],
        scene: (s) => { s.ents.join = Object.assign({}, join, { tags: [T("waits for both", "green")] }); s.ents.reply = Object.assign({}, G.reply, { tags: [T("legal + pricing", "green")] });
          delete s.links.r1; delete s.links.r2; delete s.links.c1.label; delete s.links.s.label; s.links.j1 = L("legal", "join"); s.links.j2 = L("pricing", "join"); s.links.j3 = L("join", "reply");
          s.flows = [go("q", { label: "a question" }), go("c1"), go("c2"), go("j1", { kind: "res", label: "legal" }), go("j2", { kind: "res", label: "pricing" }), go("j3", { kind: "res", label: "both", rate: 0.2 })]; return s; },
      },
      {
        short: "Hand-offs", chapter: "tradeoff", title: "Handing work to a specialist, three ways",
        body: ["Sometimes an agent should stop trying and <b>pass the job on</b>. The choice is how completely it hands over. Only <b>leaf nodes</b> can delegate, and each delegation gets its own <b>branch in the trace</b>.", "Context isolation runs <b>both ways</b>. The specialist does not see the caller's history, and the caller does not get the specialist's notes. Pass what it needs, or write it to shared state."],
        table: { head: ["Mode", "What happens"], rows: [["chat", "specialist takes over"], ["task", "does it, reports back"], ["single_turn", "one reply, then returns"]] },
        callout: { kind: "warn", text: "\"It worked when I tested it inline\" usually means you relied on context that delegation removes." },
        focus: ["customer", "desk", "billing", "inventory", "classifier", "trace"],
        scene: {
          ents: {
            customer,
            desk: { type: "block", x: -8, y: 0, label: "Front desk agent", tint: "orange", s: 1.1, tags: [T("a leaf node", "muted")] },
            billing: { type: "block", x: 3, y: 9, label: "Billing", tint: "blue", s: 0.85 },
            inventory: { type: "block", x: -1, y: -7, label: "Inventory", tint: "teal", s: 0.85, tags: [T("sees only what is passed", "muted")] },
            classifier: { type: "block", x: -11, y: -13, label: "Classifier", tint: "violet", s: 0.85 },
            trace: { type: "doc", x: 12, y: -4, label: "The trace", pile: 3, lines: 5, tags: [T("a branch per hand-off", "muted")] },
          },
          links: {
            q: L("customer", "desk"), d1: L("desk", "billing", { label: "chat", labelAt: 0.6 }), cb: L("customer", "billing", { style: "dashed", heads: "both" }),
            d2: L("desk", "inventory", { label: "task", labelAt: 0.6 }), d3: L("desk", "classifier", { label: "single_turn", labelAt: 0.6 }),
          },
          flows: [go("q", { label: "help" }), go("d1", { kind: "msg", rate: 0.2 }), go("cb", { label: "now talks to billing", bounce: true, back: "res", rate: 0.2 }), go("d2", { bounce: true, back: "res", backLabel: "result", rate: 0.25 }), go("d3", { bounce: true, back: "res", backLabel: "one answer", rate: 0.15 })],
        },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Write the order down: <b>SequentialAgent</b>, <b>ParallelAgent</b> and <b>LoopAgent</b> need no model to decide.", "One after another adds the times up (5.0 s); all at once takes the <b>slowest</b> (3.0 s).", "Agents running at once need <b>their own output_key</b>, then a merge step.", "A loop stops on <b>exit_loop()</b>; max_iterations is only the safety net.", "A graph routes in code, and a <b>JoinNode</b> waits for every branch.", "Delegate as chat, task or single_turn, and <b>pass the context</b> the specialist needs."],
        frame: "all",
        scene: (s) => { for (const k in s.links) delete s.links[k].label; return s; },
      },
    ],
  };
})();
