/* Walkthrough on the S1 tab: four English prompts turn an empty folder into an agent with three tools
   and five rules, then the playground's trace shows which tools fire for the 23:05, the 00:20 and the 20:45. */
(window.WALKS = window.WALKS || {})["peakweek-s1"] = (function () {
  const you = { type: "person", x: -16, y: 4, s: 1.3, label: "You" };
  const coder = { type: "block", x: -11, y: -4, glyph: "code", tint: "orange", label: "The coding agent" };
  const project = { type: "zone", x: -9, y: -11, w: 23, d: 25, label: "The project, in its standard shape", labelAt: "back", tint: "teal" };
  const agent = { type: "block", x: 0, y: 0, s: 1.4, glyph: "agent", tint: "orange", label: "The agent" };
  const rules = { type: "doc", x: -5, y: 9, lines: 5, s: 1.2, tint: "amber", label: "System instruction" };
  const t1 = { type: "block", x: 6, y: -8, s: 0.8, glyph: "plan", tint: "blue", label: "get_planned_legs" };
  const t2 = { type: "block", x: 11, y: 1, s: 0.8, glyph: "feed", tint: "rose", label: "check_depot_status" };
  const t3 = { type: "block", x: 5, y: 10, s: 0.8, glyph: "route", tint: "green", label: "find_alternative_route" };
  const seg = (tint, text) => ({ w: 1, tint, text });
  const trace = { type: "timeline", x: 15, y: 13, unit: 2.6, s: 1.1, label: "Reasoning trace: calls in order" };
  const cov = { type: "block", x: 19, y: 2, s: 0.75, tint: "slate", label: "Coventry" };
  const rot = { type: "block", x: 23, y: -5, s: 0.75, tint: "slate", label: "Rotterdam" };
  const bri = { type: "block", x: 28, y: 4, s: 0.75, tint: "slate", label: "Bristol" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const tools = { t1, t2, t3 };
  const toolLinks = { l1: L("agent", "t1"), l2: L("agent", "t2"), l3: L("agent", "t3") };
  return {
    title: "Four prompts, three tools, five rules",
    summary: "Four prompts in plain English turn an empty folder into an agent. Scaffold a standard shape, add three tools and write five rules. Then ask about the 23:05 in the playground, and read which tools fire, in what order, and when the right answer is to stop.",
    plain: "S1 is four instructions typed in English, and the coding agent writes the code. Only the first is really a build step. The other three are decisions: what the agent is able to find out, how it must behave, and whether you can see why it said what it said. This walk builds the agent one prompt at a time, then puts the 23:05 question to it and reads the trace of tool calls.",
    reallife: "Fitting out an information desk at a station. A standard counter goes in first, so it fits any station. Then three drawers: today's timetable, the live board of delays, and a route map. Then a card of house rules taped inside. Finally you watch a clerk answer a question and note which drawer they open, and in what order.",
    startby: "Press Next to send the four prompts. Watch the tools appear around the agent, then the strip of tool calls fill in when the 23:05 question arrives. Arrow keys work too.",
    terms: [
      ["prompt", "an instruction you type to the coding agent in plain English"],
      ["coding agent", "an AI program that writes and runs the code for you, one prompt at a time"],
      ["agents-cli scaffold", "the command that generates the starting project, with every file in its standard place"],
      ["project layout", "the standard set of folders and files the scaffold creates: the agent definition, a tools module and a settings file"],
      ["ADK", "the Agent Development Kit, the framework the agent is built with"],
      ["Python", "the programming language the agent and its tools are written in"],
      ["tool", "an ordinary function the agent can choose to call to look something up"],
      ["the model", "the AI model inside the agent that reads the question and decides which tools to call"],
      ["docstring", "the description under a function, which the model reads as the tool's manual"],
      ["signature", "the function's name and its arguments"],
      ["type hint", "declaring what kind of value each argument takes"],
      ["token", "a chunk of text, roughly three quarters of a word; models are limited and paid for by the token"],
      ["get_planned_legs", "the tool that reads the routing plan: what should happen tonight"],
      ["check_depot_status", "the tool that reads the depot-status feed: what is happening"],
      ["find_alternative_route", "the tool that searches the depot network for a way round a broken run"],
      ["system instruction", "the written brief the agent follows on every question"],
      ["playground", "the local test page started with adk web, where you chat with the agent on your laptop"],
      ["reasoning trace", "the playground's step-by-step record of which tools the agent called, with what, and what came back"],
      ["tool call", "the model asking for a function to be run, with arguments"],
      ["leg_id", "the identifier for one scheduled run, or leg, shared by the plan and the feed"],
      ["L-4425", "the leg_id of the 23:05 trunk run from Coventry to Bristol"],
      ["L-4402", "the leg_id of the 20:45 run from Coventry to Bristol"],
      ["failure window", "the hours the broken sorter affects tonight: 22:00 to 02:30"],
      ["trunk run", "a scheduled lorry run between two big depots"],
      ["cutoff", "the time a parcel must be loaded to make a run"],
      ["proactive", "doing the next useful thing without being asked for it"],
      ["shortest path", "the quickest route through a network of depots and the runs between them"],
      ["transfer buffer", "five spare minutes allowed at each change, so one late arrival does not break it"],
      ["deterministic", "the same input always gives the same output, so the same failures always give the same route"],
    ],
    metrics: [{ k: "prompts", label: "Prompts sent" }, { k: "tools", label: "Tools" }, { k: "calls", label: "Tool calls in the trace" }],
    legend: [{ kind: "req", label: "a prompt or a question" }, { kind: "msg", label: "a tool call" }, { kind: "res", label: "what a tool returned" }, { kind: "bad", label: "a cancelled run" }],
    goals: [
      { text: "Why the scaffold's standard shape matters later", step: 2 },
      { text: "Why the model reads a tool's label, not its code", step: 3 },
      { text: "The five rules, and the one S4 will test", step: 4 },
      { text: "How the trace shows the agent look up, check, then act", step: 5 },
      { text: "When two tool calls and no route is the right answer", step: 7 },
    ],
    steps: [
      {
        short: "Four prompts", chapter: "concept", title: "Four prompts, and only one is a build step",
        body: ["S1 is four instructions typed in English. You write them; the <b>coding agent</b> writes the code.", "Only the first is really building. The other three are <b>decisions</b> that get harder to reverse the longer you leave them."],
        table: { head: ["Prompt", "What you are really deciding"], rows: [["1 · Scaffold", "nothing much: a standard shape"], ["2 · Three tools", "what the agent is able to find out"], ["3 · System instruction", "how it must behave, in writing"], ["4 · Playground", "whether you can see why it said that"]] },
        metrics: { prompts: "0 of 4", tools: "0", calls: "–" },
        focus: ["you", "coder"],
        scene: { ents: { you, coder }, links: { ask: L("you", "coder") }, flows: [{ route: ["ask"], kind: "req", label: "prompt", rate: 0.35, speed: 40 }] },
      },
      {
        short: "Scaffold", chapter: "technique", title: "Prompt 1 · Scaffold a standard shape",
        body: ["<code>agents-cli scaffold</code> lays out the project: the <b>agent definition</b>, a tools module and a settings file, each in its standard place.", "You decide almost nothing here, and that is the point. A standard shape is what lets S2 <b>deploy it unchanged</b>."],
        changes: ["+ The project, in its standard shape", "+ An agent with no tools yet"],
        metrics: { prompts: "1 of 4", tools: "0", calls: "–" },
        focus: ["coder", "agent"],
        scene: (s) => { s.ents.project = project; s.ents.agent = Object.assign({}, agent, { tags: [{ text: "no tools yet", tone: "muted" }] }); s.links.write = L("coder", "agent");
          s.flows = [{ route: ["ask"], kind: "req", label: "scaffold", rate: 0.3, speed: 40 }, { route: ["write"], kind: "write", rate: 0.6 }]; return s; },
      },
      {
        short: "Tools", chapter: "technique", title: "Prompt 2 · Three tools, and the label the model reads",
        body: ["Three ordinary Python functions, registered as <b>tools</b>: one reads the plan, one reads the feed, one finds a way round. Everything the agent will ever say honestly is bounded here.", "The model never sees your code. It reads the name, the arguments and the <b>docstring</b>, and decides from those alone whether to call it."],
        table: { head: ["The docstring", "Does the model call it?"], rows: [["None at all", "never: the tool might as well not exist"], ["A vague one-liner", "sometimes: a coin toss"], ["Says what it reads and returns", "reliably, with the right leg_id"], ["A wall of detail", "yes, but it costs tokens on every turn"]] },
        changes: ["+ Three tools, each with a docstring"],
        metrics: { prompts: "2 of 4", tools: "3", calls: "–" },
        focus: ["agent", "t1", "t2", "t3"],
        scene: (s) => { s.ents.agent = agent; Object.assign(s.ents, { t1: Object.assign({}, t1, { tags: [{ text: "what should happen", tone: "blue" }] }), t2: Object.assign({}, t2, { tags: [{ text: "what is happening", tone: "red" }] }), t3: Object.assign({}, t3, { tags: [{ text: "a way round", tone: "green" }] }) });
          Object.assign(s.links, toolLinks); delete s.links.write; s.flows = []; return s; },
      },
      {
        short: "Five rules", chapter: "technique", title: "Prompt 3 · Five rules, written down",
        body: ["The <b>system instruction</b> is five rules in the agent's instruction field. Each one is a mistake somebody has already made.", "Written down, behaviour becomes something you can review. S3 enforces it and S4 measures it. <b>Rule three</b> is the one S4 will catch it breaking."],
        table: { head: ["Rule", "The agent must"], rows: [["1", "stay calm and factual"], ["2", "check the plan against the feed before answering"], ["3", "never invent a run, a loading bay or a time; if it lacks one, say so"], ["4", "work out a way round, unasked, when something is disrupted"], ["5", "end with one clear recommended action"]] },
        changes: ["+ A five-rule system instruction"],
        metrics: { prompts: "3 of 4", tools: "3", calls: "–" },
        focus: ["agent", "rules"],
        scene: (s) => { for (const k of ["t1", "t2", "t3"]) s.ents[k] = tools[k]; s.ents.rules = Object.assign({}, rules, { tags: [{ text: "5 rules", tone: "amber" }] }); s.links.rl = L("rules", "agent");
          s.flows = [{ route: ["rl"], kind: "write", label: "rule 3", rate: 0.3, speed: 34 }]; return s; },
      },
      {
        short: "The 23:05", chapter: "how", title: "Prompt 4 · Ask about the 23:05, and read the trace",
        body: ["Start the playground with <code>adk web</code> and ask: my parcel is on the 23:05 to Bristol, is it still getting there? Nobody scripted the order. The <b>model chooses</b> the tools, and the trace records each call.", "Look up, check, then act on the disagreement. The third call was <b>not asked for</b>: rule four says to find a way round whenever something is disrupted."],
        table: { head: ["Call", "What came back"], rows: [["1 · get_planned_legs", "leg L-4425, the 23:05 trunk to Bristol"], ["2 · check_depot_status", "cancelled: sorter failure"], ["3 · find_alternative_route", "a path via Rotterdam, one change"]] },
        changes: ["+ A reasoning trace of three tool calls"],
        metrics: { prompts: "4 of 4", tools: "3", calls: { v: "3", tone: "green" } },
        focus: ["agent", "t1", "t2", "t3", "trace"],
        scene: (s) => { delete s.ents.rules.tags; s.ents.trace = Object.assign({}, trace, { segs: [seg("blue", "plan"), seg("rose", "feed"), seg("green", "route")] });
          s.flows = [{ route: ["l1"], kind: "msg", label: "23:05?", back: "res", backLabel: "L-4425", bounce: true, rate: 0.22, speed: 34 },
            { route: ["l2"], kind: "msg", label: "L-4425", back: "bad", backLabel: "cancelled", bounce: true, rate: 0.22, speed: 34 },
            { route: ["l3"], kind: "msg", label: "Bristol", back: "res", backLabel: "via Rotterdam", bounce: true, rate: 0.22, speed: 34 }]; return s; },
      },
      {
        short: "The route", chapter: "how", title: "Inside find_alternative_route: a search, not a guess",
        body: ["The route tool runs a <b>shortest-path search</b> over the depots, with the disrupted runs taken out first. The direct Bristol run is cancelled, so it goes via Rotterdam, even though that leg is running 30 minutes late.", "It is <b>deterministic</b>: the same failures always give the same route, and you can check it by hand."],
        table: { head: ["Leg", "Minutes"], rows: [["Coventry to Rotterdam", "125, plus 30 late"], ["Change at Rotterdam", "5, a transfer buffer"], ["Rotterdam to Bristol", "82"], ["Total, one change", "4 h 2 min"]] },
        callout: { kind: "warn", text: "Cut enough links and the search finds no path. That is an answer too, and it has to reach the customer instead of an invented run." },
        metrics: { prompts: "4 of 4", tools: "3", calls: { v: "3", tone: "green" } },
        focus: ["cov", "rot", "bri"],
        scene: (s) => { Object.assign(s.ents, { cov: Object.assign({}, cov, { tags: [{ text: "start", tone: "blue" }] }), rot, bri: Object.assign({}, bri, { tags: [{ text: "4 h 2 min, one change", tone: "green", dx: 78, dy: 20 }] }) });
          Object.assign(s.links, { direct: L("cov", "bri", { style: "red", label: "cancelled", labelTone: "red", labelAt: 0.4, heads: "none" }), late: L("cov", "rot", { label: "+30 min late", labelTone: "amber", heads: "end" }), on: L("rot", "bri", { style: "green", heads: "end" }), inside: L("t3", "cov", { style: "dashed", heads: "none" }) });
          s.flows = [{ route: ["late", "on"], kind: "res", label: "via Rotterdam", rate: 0.25, speed: 40 }]; return s; },
      },
      {
        short: "Two calls", chapter: "insight", title: "Two calls, and then the right thing is to stop",
        body: ["Ask about other runs and the trace gets <b>shorter</b>. The route tool stays quiet, correctly.", "The 00:20 is late, not cancelled: say the number. The 20:45 leaves before the failure window, so it has no row in the feed. The right answer is <b>running normally</b>, with no warning and no hedging."],
        pair: [{ title: "00:20 to Rotterdam", text: "Delayed 30 minutes, new cutoff about 00:50. Delayed is not cancelled." }, { title: "20:45 to Bristol", text: "No row in the feed. Running normally, and nothing to worry the customer about.", tone: "green" }],
        callout: { kind: "idea", text: "An agent that warns about every run because the depot is disrupted has not lied, and has still given bad advice." },
        changes: ["- No route call: nothing is cancelled", "~ Tool calls in the trace: 3 → 2"],
        metrics: { prompts: "4 of 4", tools: "3", calls: { v: "2", tone: "green" } },
        focus: ["agent", "t1", "t2", "trace"],
        scene: (s) => { for (const k of ["cov", "rot", "bri"]) delete s.ents[k]; for (const k of ["direct", "late", "on", "inside"]) delete s.links[k];
          s.ents.t3 = Object.assign({}, t3, { state: "dim" }); s.ents.trace = Object.assign({}, trace, { segs: [seg("blue", "plan"), seg("rose", "feed"), seg(null, "")] });
          s.flows = [{ route: ["l1"], kind: "msg", label: "20:45?", back: "res", backLabel: "L-4402", bounce: true, rate: 0.25, speed: 34 },
            { route: ["l2"], kind: "msg", label: "L-4402", back: "res", backLabel: "no row", bounce: true, rate: 0.25, speed: 34 }]; return s; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["<b>Four prompts</b>, and only the scaffold is a build step; the rest are decisions.", "The <b>standard shape</b> is what lets S2 deploy the project unchanged.", "<b>Three tools</b> bound what the agent can say honestly, and the model reads their docstrings, not their code.", "<b>Five rules</b> make behaviour reviewable; rule three is the one S4 tests.", "The <b>trace</b> shows look up, check, then act, and when two calls and no route is right."],
        metrics: { prompts: "4 of 4", tools: "3", calls: "3 or 2" },
        frame: "all",
        scene: (s) => { s.ents.t3 = t3; s.ents.trace = Object.assign({}, trace, { segs: [seg("blue", "plan"), seg("rose", "feed"), seg("green", "route")] });
          Object.assign(s.ents, { cov, rot, bri }); Object.assign(s.links, { direct: L("cov", "bri", { style: "red", heads: "none" }), late: L("cov", "rot", { heads: "end" }), on: L("rot", "bri", { style: "green", heads: "end" }), inside: L("t3", "cov", { style: "dashed", heads: "none" }) });
          s.flows = []; return s; },
      },
    ],
  };
})();
