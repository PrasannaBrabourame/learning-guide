/* Walkthrough on the Callbacks & plugins tab: one refund request walks the corridor from the agent to
   the model to the tool, past six doorways where your code can stand. A tray of six numbered slots,
   the same six stages as the tab's simulator, shows how far each request got. */
(window.WALKS = window.WALKS || {})["adk-hooks"] = (function () {
  const customer = { type: "person", x: -9, y: 15, label: "A customer", tint: "sand", s: 1.2 };
  const plugin = { type: "block", x: -5.5, y: 9.5, label: "Audit plugin", glyph: "log", tint: "violet", s: 0.9 };
  const log = { type: "doc", x: -17, y: 6, label: "Audit log", pile: 3, lines: 5 };
  const agent = { type: "block", x: -2.5, y: 2.5, label: "Agent", tint: "orange", s: 1.3 };
  const model = { type: "chip", x: -5, y: -11, label: "The model", glyph: "AI", tint: "violet", s: 1.2 };
  const tool = { type: "block", x: 11, y: 5, label: "Refund tool", glyph: "£", tint: "blue", s: 1.1 };
  /* the six stages: green ran, amber ran but was edited, red turned round here, grey never ran */
  const stagesAt = (stop, edited) => Array.from({ length: 6 }, (_, i) => {
    const n = i + 1, g = String(n);
    if (stop != null && n === stop) return { t: "red", g, state: "bad" };
    if (stop != null && n > stop) return { t: "slate", g };
    return { t: (edited || []).includes(n) ? "amber" : "green", g };
  });
  const tray = { type: "cells", x: 9, y: -9, n: 6, cols: 6, fill: stagesAt(null), label: "Six stages, in order", s: 1.3 };
  const rows = { type: "bar", x: 17, y: 3, v: 4, max: 40, ghost: true, w: 1.4, tint: "blue", label: "Rows sent on", tags: [{ text: "trimmed", tone: "green" }] };
  const twelve = { type: "stack", x: -14, y: -6, n: 12, tint: "orange", label: "12 agents", s: 0.7 };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const T = (text, tone) => ({ text, tone: tone || "muted" });
  const with_ = (base, extra) => Object.assign({}, base, extra);
  const through = { c1: L("customer", "plugin"), c2: L("plugin", "agent"), w: L("plugin", "log") };
  /* the request walks in; bounce brings the answer, or the refusal, back the same way */
  const walkIn = (label, back, backLabel) => ({ route: ["c1", "c2"], kind: "req", label, bounce: true, back: back || "res", backLabel, rate: 0.3, speed: 45 });
  const toModel = { route: ["m"], kind: "req", bounce: true, back: "res", rate: 0.35, speed: 45 };
  const toTool = { route: ["t"], kind: "req", bounce: true, back: "res", rate: 0.35, speed: 45 };
  const writes = { route: ["w"], kind: "write", label: "one line", rate: 0.3, speed: 35 };
  const reset = (s) => { s.ents.agent = with_(agent); s.ents.model = with_(model); s.ents.tool = with_(tool);
    s.links.m = L("agent", "model", { heads: "both" }); s.links.t = L("agent", "tool", { heads: "both" }); return s; };
  return {
    title: "Six doorways in the corridor",
    summary: "One refund request walks from the agent to the model to the tool and back. Your callbacks stand at six doorways. Return nothing and it walks on; return something and everything after that point never runs. Then plugins: the same doorways, for every agent at once.",
    plain: "a request walks down a corridor: into the agent, out to the model and back, out to a tool and back, then out of the agent. Callbacks let your code stand at any of those six doorways. Say nothing and the request walks on. Hand it something and it turns round: what you return replaces the step you were guarding, and that step never runs. This walk sends one request at a time past a different guard.",
    reallife: "Checkpoints on a parcel’s journey: leaving the shop, entering the depot, leaving the depot, reaching the van. A checker at any one can wave it through, or swap it for a different parcel, and nobody further along ever sees the original.",
    startby: "Press Next to send the first request. Watch the tray of six numbered slots: green ran, amber was edited, red turned round here, grey never ran. Arrow keys work too.",
    terms: [
      ["agent", "a program that uses an AI model to decide what to do next, and then does it"],
      ["model", "the AI model the agent asks what to say and which tool to call"],
      ["tool", "an ordinary function the model can choose to call; here, one that pays a refund"],
      ["callback", "code of yours that runs at a fixed point in the agent's loop, such as just before a tool is called"],
      ["before_agent", "the callback that runs as the whole request is about to start"],
      ["before_model", "the callback that takes the last look at the prompt before the model is called"],
      ["after_model", "the callback that takes the first look at the model's reply"],
      ["before_tool", "the callback that checks, and can rewrite, a tool's arguments before it runs"],
      ["after_tool", "the callback that checks, and can rewrite, a tool's result"],
      ["after_agent", "the callback that runs last: the final chance to change what the caller sees"],
      ["None", "Python's word for nothing; a callback that returns it means carry on as normal"],
      ["return", "what a function hands back when it finishes"],
      ["short-circuit", "stopping a step by returning something in its place, so the step never runs"],
      ["plugin", "the same kind of hook, attached to the runner so it applies to every agent"],
      ["hook", "a place where your own code can step in"],
      ["runner", "the part of ADK that runs the agents and their loop"],
      ["ADK", "the Agent Development Kit: the Python framework the agent is built with"],
      ["audit log", "a record of every request, kept so it can be checked later"],
      ["quota", "a limit on how much one customer may use, such as a number of requests a day"],
      ["token", "a small piece of text, about a short word; models read, write and bill by the token"],
      ["prompt", "the text sent to the model for it to answer"],
      ["cache", "a store of answers already paid for"],
      ["cache hit", "finding the answer already stored, so the model is not asked again"],
      ["argument", "a value handed to a tool when it is called, such as the refund amount"],
      ["redact", "black out private details, such as email addresses, before anyone sees them"],
      ["disclaimer", "a short note added to a reply, such as a warning about what it does not cover"],
      ["context window", "everything the model reads at once; a huge tool result can fill it"],
      ["guardrail", "a rule that stops an agent doing something it should not"],
      ["self", "the plugin's own memory; a plugin is created once, so every request shares it"],
      ["state", "the conversation's shared notebook, where data about one request belongs"],
      ["trace", "the step-by-step record of a run"],
      ["checkpoint", "a saved copy of the state at a point in time, so work can resume from there"],
    ],
    legend: [{ kind: "req", label: "the request" }, { kind: "res", label: "a reply" }, { kind: "bad", label: "a refusal, or a call stopped" }, { kind: "heavy", label: "a huge result" }, { kind: "write", label: "a line written" }],
    goals: [
      { text: "The six doorways, in before and after pairs", step: 1 },
      { text: "What returning nothing and returning something each do", step: 3 },
      { text: "What before_model and before_tool are really used for", step: 5 },
      { text: "Why a stray return looks like the model went quiet", step: 7 },
      { text: "How plugins differ from callbacks, and the trap in sharing them", step: 8 },
    ],
    steps: [
      {
        short: "The corridor", chapter: "concept", title: "A request walks a corridor with six doorways",
        body: ["A customer asks for a refund. The request walks into the <b>agent</b>, out to the <b>model</b> and back, out to the <b>tool</b> and back, then out to the customer.", "There is a doorway <b>before and after</b> each of the three. Your <b>callbacks</b> can stand at any of the six. None is installed yet, so all six stages run.", "The <b>tray</b> numbers the stages in corridor order: slot 3 is the model running, slot 5 is the tool running, and the doorways sit either side."],
        table: { head: ["Around", "Callbacks"], rows: [["the agent", "before_agent, after_agent"], ["the model", "before_model, after_model"], ["the tool", "before_tool, after_tool"]] },
        focus: ["customer", "agent", "model", "tool", "tray"],
        scene: {
          ents: { customer, agent, model, tool, tray: with_(tray, { tags: [T("all 6 ran", "green")] }) },
          links: { a: L("customer", "agent"), m: L("agent", "model", { heads: "both" }), t: L("agent", "tool", { heads: "both" }) },
          flows: [{ route: ["a"], kind: "req", label: "refund, please", bounce: true, back: "res", backLabel: "done", rate: 0.3, speed: 45 }, toModel, toTool],
        },
      },
      {
        short: "Say nothing", chapter: "how", title: "Return nothing, and the request walks on",
        body: ["Install a <b>plugin</b>: a global audit log. It writes one line for every request and returns <b>None</b>, which means carry on.", "A guard that returns nothing is a <b>silent observer</b>. Every request passes it, and none is stopped."],
        callout: { kind: "idea", text: "None means carry on. That is the whole contract of a guard that only watches." },
        changes: ["+ Audit plugin: writes a line, returns None"],
        focus: ["customer", "plugin", "log", "agent"],
        scene: (s) => { delete s.links.a; Object.assign(s.links, through); s.ents.plugin = with_(plugin, { tags: [T("returns None", "green")] }); s.ents.log = log;
          s.flows = [walkIn("refund, please", "res", "done"), writes, toModel]; return s; },
      },
      {
        short: "Say something", chapter: "technique", title: "Return something, and it turns round",
        body: ["Now add a <b>before_agent</b> quota check. This customer has hit the daily limit, so the callback <b>returns a reply</b>: <em>Daily limit reached. Try again tomorrow.</em>", "What a before_ callback returns replaces the step it guards. The agent never starts: <b>no model call</b>, no tool, not a single token spent."],
        changes: ["+ before_agent: quota check", "- Stages 2 to 6: never ran"],
        focus: ["customer", "agent", "tray", "model"],
        scene: (s) => { reset(s); s.ents.plugin = with_(plugin);
          s.ents.agent = with_(agent, { state: "hot", tags: [T("before_agent: over quota", "red")] });
          s.ents.model = with_(model, { state: "dim" }); s.ents.tool = with_(tool, { state: "dim" });
          s.ents.tray = with_(tray, { fill: stagesAt(1), tags: [T("stopped at 1", "red")] });
          s.flows = [walkIn("refund, please", "bad", "limit reached"), writes]; return s; },
      },
      {
        short: "A cache hit", chapter: "technique", title: "before_model: answer without asking the model",
        body: ["The same question was answered an hour ago. A <b>before_model</b> callback finds it in the <b>cache</b> and returns that answer instead.", "Same reply, <b>no model call</b>, so no cost and no wait. The same doorway can strip card numbers out of a prompt before the model sees them."],
        table: { head: ["Doorway", "Really used for"], rows: [["before_agent", "refuse; spend no tokens"], ["before_model", "a cached answer"], ["after_model", "redact; record the cost"]] },
        changes: ["- before_agent quota check: off", "+ before_model: a cache hit"],
        focus: ["agent", "model", "tray"],
        scene: (s) => { reset(s); s.ents.agent = with_(agent, { tags: [T("before_model: cached", "green")] });
          s.ents.model = with_(model, { state: "dim" }); s.ents.tool = with_(tool, { state: "dim" });
          s.ents.tray = with_(tray, { fill: stagesAt(2), tags: [T("answered at 2", "green")] });
          s.flows = [walkIn("same question", "res", "cached answer"), writes]; return s; },
      },
      {
        short: "Block a call", chapter: "technique", title: "before_tool: stop the dangerous call",
        body: ["This time the model asks the tool to <b>refund £40,000</b>. A <b>before_tool</b> callback checks the arguments before the tool runs, and returns: <em>Refund over the approval limit, escalated to a human.</em>", "The refund never happens. The model is told why, so it can explain it to the customer. A delete with <b>no filter</b> gets the same treatment."],
        table: { head: ["Doorway", "Really used for"], rows: [["before_tool", "block risky arguments"], ["after_tool", "trim a result; mask fields"], ["after_agent", "disclaimer; audit record"]] },
        changes: ["+ before_tool: block risky arguments", "- The refund tool: never ran"],
        focus: ["agent", "model", "tool", "tray"],
        scene: (s) => { reset(s); s.ents.tool = with_(tool, { state: "dim", tags: [T("£40,000: blocked", "red")] });
          s.ents.tray = with_(tray, { fill: stagesAt(4), tags: [T("stopped at 4", "red")] }); s.links.t = L("agent", "tool", { style: "red" });
          s.flows = [walkIn("refund, please", "res", "escalated"), toModel, { route: ["t"], kind: "bad", label: "£40,000", fail: 0.55, rate: 0.3, speed: 40 }]; return s; },
      },
      {
        short: "Edit, not stop", chapter: "how", title: "after_ callbacks edit what passes through",
        body: ["The tool runs and sends back <b>40,000 rows</b>. An <b>after_tool</b> callback trims them before they go back to the model.", "An <b>after_model</b> callback can redact email addresses from the reply. Both <b>return an edit</b>, so nothing stops: the model still ran, and was still billed."],
        callout: { kind: "tip", text: "Trimming a huge result before the model reads it is often the difference between a working agent and one that runs out of room to read." },
        changes: ["+ after_tool: trim a huge result", "+ after_model: redact emails", "~ Stages 4 and 6: edited, not stopped"],
        focus: ["tool", "rows", "tray", "agent", "model"],
        scene: (s) => { reset(s); s.ents.tool = with_(tool, { tags: [T("40,000 rows", "amber")] }); s.ents.model = with_(model, { tags: [T("emails redacted", "amber")] });
          s.ents.rows = rows; s.links.r = L("tool", "rows", { style: "dashed" });
          s.ents.tray = with_(tray, { fill: stagesAt(null, [4, 6]), tags: [T("all 6 ran, 2 edited", "amber")] });
          s.flows = [walkIn("refund, please", "res", "done"), toModel, { route: ["t"], kind: "heavy", label: "40,000 rows", reverse: true, rate: 0.3, speed: 35 }]; return s; },
      },
      {
        short: "A stray return", chapter: "problem", title: "One stray return, and the model goes quiet",
        body: ["Someone adds a logging line to a <b>before_model</b> callback and ends it with a stray <b>return</b> of a value. Nothing errors.", "The callback now returns something on every request, so the <b>model call is cancelled</b> every time. From outside, it looks as if the model went quiet."],
        callout: { kind: "warn", text: "In a before_ callback, returning None means carry on. Returning anything else means stop and use this instead." },
        changes: ["~ before_model: now returns a value by accident", "- The model: never called"],
        focus: ["agent", "model", "tray"],
        scene: (s) => { delete s.ents.rows; delete s.links.r; reset(s);
          s.ents.model = with_(model, { state: "dim", tags: [T("went quiet?", "red")] }); s.ents.tool = with_(tool, { state: "dim" });
          s.ents.agent = with_(agent, { tags: [T("before_model: a stray return", "red")] }); s.links.m = L("agent", "model", { heads: "both", style: "dashed" });
          s.ents.tray = with_(tray, { fill: stagesAt(2), tags: [T("stopped at 2, every time", "red")] });
          s.flows = [walkIn("refund, please", "bad", "no answer"), writes]; return s; },
      },
      {
        short: "Plugins", chapter: "tradeoff", title: "Plugins: the same doorways, for every agent",
        body: ["A callback is attached to <b>one agent</b>. A <b>plugin</b> is attached to the runner, so it applies to every agent it runs. Twelve agents and one logging rule: write one plugin, not twelve callbacks.", "Plugins <b>run first</b>, so a global guardrail can say no before any agent's own callback can say yes."],
        pair: [{ title: "Callback", text: "One agent. Starts fresh each run. For rules about that agent's own tools and output." }, { title: "Plugin", text: "Every agent. Created once and shared. For logging, cost tracking and global guardrails." }],
        callout: { kind: "warn", text: "A plugin is created once and shared by every request. Keep per-request data on self and user B can see part of user A's request. That data belongs in state." },
        focus: ["plugin", "twelve", "log", "agent"],
        scene: (s) => { reset(s); s.ents.tray = with_(tray, { tags: [T("all 6 ran", "green")] });
          s.ents.twelve = twelve; s.links.p = L("plugin", "twelve", { label: "one rule" });
          s.ents.plugin = with_(plugin, { tags: [T("runs first", "violet")] });
          s.flows = [walkIn("refund, please", "res", "done"), { route: ["p"], kind: "msg", rate: 0.3, speed: 35 }, writes]; return s; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Six doorways, in <b>before and after pairs</b> around the agent, the model and the tool.", "Return <b>None</b> and the request walks on; return <b>anything else</b> and the guarded step never runs.", "Use <b>before_</b> doorways to refuse, answer from a cache or block risky arguments; use <b>after_</b> doorways to edit.", "A stray <b>return</b> in a before_ callback cancels the step and looks like silence.", "<b>Plugins</b> apply to every agent, run first and are shared: keep per-request data in state."],
        frame: "all",
        scene: (s) => { s.ents.plugin = with_(plugin); delete s.links.p.label; s.flows = [walkIn(), toModel, toTool, { route: ["p"], kind: "msg", rate: 0.3 }, { route: ["w"], kind: "write", rate: 0.3 }]; return s; },
      },
    ],
  };
})();
