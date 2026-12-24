/* Walkthrough on the Run & state tab: a sales analysis is refused until it starts in the background,
   carries on while the laptop sleeps, ends with an empty last step that a naive read returns, streams the
   usage block that polling never shows, returns a typed verdict, and carries into a second turn. */
(window.WALKS = window.WALKS || {})["agentbuild-runstate"] = (function () {
  const zone = { type: "zone", x: -6, y: -8, w: 14, d: 12, tint: "violet", label: "The platform", labelAt: "right" };
  const agent = { type: "block", x: -4, y: 1, label: "The analyst agent", glyph: "agent", tint: "teal", s: 1.3 };
  const laptop = { type: "device", x: 5.5, y: 7.5, label: "Your laptop", s: 1.1 };
  /* the ten reason-act steps, each as long as it took: thinking, choosing a tool, the tool's result */
  const STEPS = [[900, "violet"], [120, "amber"], [340, "teal"], [760, "violet"], [150, "amber"], [1900, "teal"], [680, "violet"], [140, "amber"], [2400, "teal"], [1100, "violet"]];
  const run = (n, empty) => ({ type: "timeline", x: 3.7, y: -1, unit: 0.3, s: 1.15, label: "The run's steps",
    segs: STEPS.map(([ms, tint], i) => ({ w: Math.max(0.8, ms / 400), tint: i < n ? tint : null })).concat([empty ? { w: 0.8, tint: "rose", state: "bad" } : { w: 0.8, tint: null }]) });
  const bar = (x, y, v, label, tint) => ({ type: "bar", x, y, v, max: 12480, ghost: true, w: 1.1, s: 1, tint, label });
  const panel = (title, lines) => ({ type: "panel", x: 8, y: -1, dx: 14, dy: -20, title, lines });
  const dash = { type: "block", x: 4, y: -12, label: "A dashboard", glyph: "chart", tint: "blue", s: 1.05 };
  const ws = { type: "db", x: 2, y: -7, label: "The workspace", tint: "teal", s: 1.1 };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const T = (text, t) => ({ text, tone: t });
  const M = (status, steps, think) => ({ status, steps: String(steps), think });
  const PROG = { v: "in progress", tone: "amber" }, DONE = { v: "completed", tone: "green" }, SEEN = { v: "8,940", tone: "green" };
  return {
    title: "Start it in the background, then read it the right way",
    summary: "Run a sales analysis that takes minutes. See why it must start in the background, why it carries on while your laptop sleeps, how the last step can trick you, what only streaming shows, and what to pass back for a second turn.",
    plain: "a real agent task takes minutes, so you start it in the background and keep its id. The run carries on without you. When it finishes, read the answer carefully, stream it to see the cost, and pass two handles back to continue in a second turn.",
    reallife: "Dropping a car at the garage. You keep the ticket, go home, and ring later with the ticket number. Lose the ticket and nobody knows which car is yours.",
    startby: "Press Next to start the run properly. Arrow keys work too.",
    terms: [
      ["platform", "the managed service that runs the agent for you"],
      ["connection", "the open line between your code and the platform during a call"],
      ["background", "the run starts and the call returns at once; the work carries on without you"],
      ["background=True", "the flag that starts a run in the background; without it the call is rejected"],
      ["id", "the run's name, run_id in the code; your only handle for checking on it"],
      ["handle", "something you keep so you can find the work again"],
      ["store=True", "keeps the run so it can be fetched later by id and continued in another turn"],
      ["proxy", "a computer that relays traffic between your machine and the internet"],
      ["step", "one cycle of the loop: think, call a tool, or read its result"],
      ["model_output", "a step where the model thinks and plans its next move"],
      ["function_call", "a step where the model picks one tool and its arguments"],
      ["function_result", "a step where the platform runs that tool and feeds the output back"],
      ["tool", "an action the agent can take, such as reading a file or running code"],
      ["pipeline", "a fixed sequence of steps that never changes course"],
      ["decliners", "the products whose sales fell the most"],
      ["steps[-1]", "code for the last item in the list of steps"],
      ["scan backwards", "check the steps from the end until one has text"],
      ["SKU", "a stock-keeping unit: one priced item in a catalogue"],
      ["stream", "a connection that delivers events while the run moves along"],
      ["event", "one message on the stream: created, start, delta, stop or completed"],
      ["delta", "a small piece of new text arriving on the stream"],
      ["usage block", "the counts of tokens a run used: input, output and thought"],
      ["token", "a word-piece; models read, write and bill by the token"],
      ["thought tokens", "tokens the model spent reasoning; a direct sign of how hard it worked"],
      ["polling", "asking again and again whether the run has finished"],
      ["response_format", "a schema you pass so the final answer comes back as typed data"],
      ["schema", "a description of the fields, and the type of each, that the data must have"],
      ["structured data", "data in labelled fields a program can read, rather than prose"],
      ["verdict", "the agent's conclusion; here, stock or demand"],
      ["confidence", "how sure the agent is, from 0 to 1"],
      ["dashboard", "a screen of live charts and figures"],
      ["turn", "one exchange in the conversation"],
      ["interaction", "the platform's word for one run"],
      ["previous_interaction_id", "the id of turn one, passed on turn two to continue the conversation"],
      ["environment", "the id of the workspace, passed back to re-attach to it"],
      ["workspace", "the sandbox's files and mounts, kept between runs when you pass its id back"],
      ["sandbox", "an isolated place to run code"],
      ["mount", "attach storage so it appears inside the sandbox"],
      ["skill", "a packaged set of instructions mounted into the sandbox"],
      ["provisioning", "setting up a new sandbox from scratch, which costs time and money"],
    ],
    metrics: [{ k: "status", label: "Run status" }, { k: "steps", label: "Steps so far" }, { k: "think", label: "Thought tokens seen" }],
    legend: [{ kind: "req", label: "a call or a read" }, { kind: "res", label: "an answer coming back" }, { kind: "bad", label: "a refused call" }, { kind: "write", label: "a step recorded" }, { kind: "msg", label: "a streamed event" }],
    goals: [
      { text: "Why every run starts in the background, and what to keep", step: 2 },
      { text: "What carries on when your laptop sleeps", step: 3 },
      { text: "The three kinds of step, and the empty last one", step: 5 },
      { text: "What only streaming shows you", step: 6 },
      { text: "The two handles that carry work into a second turn", step: 8 },
    ],
    steps: [
      {
        short: "Refused", chapter: "problem", title: "Hold a connection open for minutes, and it drops",
        body: ["A real agent task, like finding why sales fell, can take <b>minutes</b>. A connection held open that long drops.", "So the platform makes you start every run in the <b>background</b>. Forget that flag, and the call is <b>rejected</b> outright."],
        metrics: M({ v: "rejected", tone: "red" }, 0, null),
        focus: ["laptop", "agent"],
        scene: {
          ents: { zone, agent, laptop: Object.assign({}, laptop, { tags: [T("no background flag", "red")] }) },
          links: { c1: L("laptop", "agent") },
          flows: [{ route: ["c1"], kind: "req", label: "create", bounce: true, back: "bad", backLabel: "rejected", rate: 0.3 }],
        },
      },
      {
        short: "Background", chapter: "how", title: "background=True: an id comes back at once",
        body: ["Pass <code>background=True</code>. The call returns straight away with an <b>id</b> and a status of in progress. You check that id until it says completed.", "The id is your <b>only handle</b>: lose it and you cannot check on the run. Add <code>store=True</code> so the run can be fetched later and continued in a second turn."],
        table: { head: ["Choice", "What it buys"], rows: [["background=True", "the call returns at once, instead of being rejected"], ["Capture the id", "the only way to check on the run"], ["store=True", "fetch it later by id, and chain a second turn"]] },
        changes: ["+ background=True, store=True", "+ An id, saved"],
        metrics: M(PROG, 0, null),
        focus: ["laptop", "agent"],
        scene: (p) => {
          p.ents.laptop = Object.assign({}, laptop, { tags: [T("run_id saved", "green")] });
          p.flows = [{ route: ["c1"], kind: "req", label: "background=True", bounce: true, back: "res", backLabel: "id: in progress", rate: 0.28 }];
          return p;
        },
      },
      {
        short: "Walk away", chapter: "insight", title: "Close the laptop; the run carries on",
        body: ["The work runs on the <b>platform</b>, not your machine. A dropped connection, a sleeping laptop, a proxy cutting the stream: none of it stops the run.", "While you are away, it is already <b>four steps</b> in."],
        changes: ["~ Your laptop: asleep", "+ Four steps, done without you"],
        metrics: M(PROG, 4, null),
        focus: ["laptop", "agent", "run"],
        scene: (p) => {
          p.ents.laptop = Object.assign({}, laptop, { state: "dim", tags: [T("asleep", "muted")] });
          p.ents.agent = Object.assign({}, agent, { tags: [T("still running", "green")] });
          p.ents.run = run(4, false);
          p.links.a1 = L("agent", "run");
          p.flows = [{ route: ["a1"], kind: "write", rate: 0.45 }];
          return p;
        },
      },
      {
        short: "The loop", chapter: "how", title: "Think, call a tool, read the result, repeat",
        body: ["A run is a list of steps of three kinds: the model <b>thinking</b>, the model <b>choosing a tool</b>, and the platform running that tool and feeding its result back.", "That last kind, the agent seeing what happened, is what makes it an <b>agent</b> rather than a fixed pipeline."],
        table: { head: ["Step type", "Colour", "What it is"], rows: [["model_output", "violet", "reasoning and planning the next move"], ["function_call", "amber", "picking one tool and its arguments"], ["function_result", "teal", "the tool's output, fed back in"]] },
        changes: ["+ Six more steps: ten in all", "+ Three tool results"],
        metrics: M(PROG, 10, null),
        focus: ["agent", "run"],
        scene: (p) => {
          p.ents.run = run(10, false);
          p.ents.agent = Object.assign({}, agent, { tags: [T("4,812 rows loaded", "blue"), T("top 5 decliners identified", "blue"), T("3 in stock, 2 depleted", "blue")] });
          return p;
        },
      },
      {
        short: "Empty last step", chapter: "problem", title: "The last step can be empty, so read backwards",
        body: ["The run completes, but its very last step is an empty thought. Code that reads <code>steps[-1]</code> hands your user <b>nothing</b>.", "The final answer is the last model_output that has text. So <b>scan backwards</b> and stop at the first step with words in it."],
        changes: ["+ An eleventh step, with no text", "~ Status: completed"],
        metrics: M(DONE, 11, { v: "none, by polling", tone: "red" }),
        focus: ["run", "ans"],
        scene: (p) => {
          delete p.ents.agent.tags;
          p.ents.laptop = laptop;
          p.ents.run = run(10, true);
          p.ents.ans = panel("The final answer", ["= steps[-1]:", "# empty, nothing to show", "= Scan backwards:", "Two are a stock problem,", "three are demand."]);
          p.links.r1 = L("laptop", "run");
          p.flows = [{ route: ["r1"], kind: "req", label: "read", bounce: true, back: "res", rate: 0.3 }];
          return p;
        },
      },
      {
        short: "Stream it", chapter: "technique", title: "Stream the run, or never see what it cost",
        body: ["Streaming sends events: <code>created</code> with the id, then <code>start</code>, <code>delta</code> and <code>stop</code> for each step, and a final <code>completed</code>.", "Only that <b>completed</b> event carries the usage block: tokens in and out, and the <b>thought tokens</b> spent reasoning. Poll only, and you never see your cost signal."],
        callout: { kind: "tip", text: "The production pattern: try the live stream first, and fall back to polling if it drops. The run never stopped; only your connection did." },
        changes: ["+ The usage block: 12,480 in, 3,120 out", "+ 8,940 thought tokens, seen at last"],
        metrics: M(DONE, 11, SEEN),
        focus: ["run", "laptop", "tin", "tout", "tthink"],
        scene: (p) => {
          delete p.ents.ans; delete p.links.r1;
          p.ents.tin = Object.assign(bar(-7, 9, 12480, "Input", "blue"), { tags: [T("12,480", "blue")] });
          p.ents.tout = Object.assign(bar(-3.5, 9.5, 3120, "Output", "teal"), { tags: [T("3,120", "blue")] });
          p.ents.tthink = Object.assign(bar(0, 10, 8940, "Thought", "amber"), { tags: [T("8,940", "amber")] });
          p.links.s1 = L("run", "laptop");
          p.flows = [{ route: ["s1"], kind: "msg", label: "delta", rate: 0.5 }, { route: ["s1"], kind: "res", label: "completed", rate: 0.16, speed: 40 }];
          return p;
        },
      },
      {
        short: "Typed result", chapter: "solution", title: "Ask for typed data, and the verdict can drive a dashboard",
        body: ["By default the answer is prose: a person can read it, a system cannot. Pass a <code>response_format</code> schema.", "The platform then holds the final answer to valid <b>structured data</b>, so the verdict drives a <b>dashboard</b> instead of sitting in a paragraph."],
        changes: ["+ response_format", "+ A typed verdict, sent to a dashboard"],
        metrics: M(DONE, 11, SEEN),
        focus: ["run", "dash"],
        scene: (p) => {
          p.ents.dash = Object.assign({}, dash, { tags: [T('"skus": [...]', "green"), T('"confidence": 0.86', "green"), T('"verdict": "stock"', "green")] });
          p.links.d1 = L("run", "dash");
          p.flows = [{ route: ["d1"], kind: "res", label: "verdict: stock", rate: 0.3 }];
          return p;
        },
      },
      {
        short: "Turn two", chapter: "how", title: "Turn two: pass back both handles",
        body: ["Two separate handles carry over. <code>previous_interaction_id</code> continues the conversation, and needs <code>store=True</code> on turn one. <code>environment</code> re-attaches the same <b>workspace</b>.", "The classic mistake is a fresh environment on turn two. It throws away the first turn's files <b>and</b> pays to provision a new sandbox."],
        table: { head: ["Kept on turn two", "Needs"], rows: [["The dialogue so far", "previous_interaction_id, and store=True on turn one"], ["Files the agent wrote", "environment"], ["Mounted data and skills", "environment"], ["No new provisioning cost", "environment"]] },
        changes: ["+ Turn two, with both handles", "~ The workspace: re-attached"],
        metrics: M(DONE, 11, SEEN),
        focus: ["laptop", "agent", "ws"],
        scene: (p) => {
          for (const id of ["tin", "tout", "tthink", "dash"]) delete p.ents[id];
          delete p.links.s1; delete p.links.d1;
          p.ents.ws = Object.assign({}, ws, { tags: [T("files from turn one, kept", "green")] });
          p.links.w1 = L("agent", "ws");
          p.flows = [{ route: ["c1"], kind: "req", label: "turn 2", rate: 0.3 }, { route: ["w1"], kind: "req", label: "re-attach", bounce: true, back: "res", rate: 0.3 }];
          return p;
        },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Every run starts with <code>background=True</code>; without it the call is rejected. Keep the <b>id</b>: it is your only handle.", "The run lives on the platform, so a sleeping laptop or a dropped connection does not stop it.", "Steps are thinking, choosing a tool, and the tool's result. The last step can be empty, so <b>scan backwards</b> for the answer.", "Only the streamed <b>completed</b> event carries the usage block; <code>response_format</code> turns the verdict into typed data.", "On turn two, pass <code>previous_interaction_id</code> for the dialogue and <code>environment</code> for the <b>workspace</b>."],
        metrics: M(DONE, 11, SEEN),
        frame: "all",
        scene: (p) => { delete p.ents.ws.tags; p.flows = [{ route: ["a1"], kind: "write", rate: 0.35 }, { route: ["w1"], kind: "req", bounce: true, back: "res", rate: 0.25 }]; return p; },
      },
    ],
  };
})();
