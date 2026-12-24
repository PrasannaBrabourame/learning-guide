/* Walkthrough on the Tools & schema tab: a working order-lookup function the model never picks, until
   its label is fixed piece by piece; then ToolContext gives it four powers, and four kinds of tool. */
(window.WALKS = window.WALKS || {})["adk-tools"] = (function () {
  const model = { type: "chip", x: -7, y: 7, label: "The model", glyph: "AI", tint: "violet", s: 1.2 };
  const doc = { type: "doc", x: -10, y: -6, label: "The label it sees", lines: 1, s: 1.25 };
  const fn = { type: "block", x: 3, y: -3, label: "process_data", glyph: "tool", tint: "blue", s: 1.35 };
  const score = { type: "bar", x: 1, y: -15, v: 0, max: 100, ghost: true, w: 1.5, tint: "red", label: "Label score", tags: [{ text: "0 of 100", tone: "red" }] };
  const tray = { type: "cells", x: 13, y: 7, n: 4, cols: 4, fill: 0, tint: "teal", label: "ToolContext: 4 powers", s: 1.35 };
  const jobs = { type: "stack", x: 16.5, y: -0.5, n: 0, max: 6, tint: "green", label: "Jobs it can do", s: 1.1, tags: [{ text: "0 of 6", tone: "red" }] };
  const builtin = { type: "block", x: -18, y: 6, label: "google_search", glyph: "web", tint: "teal", s: 0.9 };
  const mcp = { type: "rack", x: -5, y: 19, n: 3, label: "MCP server", tint: "slate" };
  const agentTool = { type: "block", x: 5, y: 17, label: "An agent as a tool", glyph: "agent", tint: "orange", s: 0.9 };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const links = { b: L("fn", "doc", { style: "dashed", label: "ADK builds it", labelAt: 0.45 }), d: L("doc", "model"), c: L("model", "fn", { style: "dashed" }) };
  const read = (word) => ({ route: ["d"], kind: "ping", label: word, rate: 0.3, speed: 40 });
  return {
    title: "A tool is chosen by its label",
    summary: "A working order-lookup function sits unused, because the model only ever sees its label. Fix the name, the docstring, the type hints and the reply, and watch the label score climb to 100. Then give the tool four powers through ToolContext, and meet the four kinds of tool.",
    plain: "a tool is an ordinary Python function, and the model never reads its code. All it gets is a label that ADK writes from three parts of your function: its name, its docstring and its type hints. A vague label means the tool is never picked, however well the code works. This walk fixes the label one part at a time, then switches on the extra powers a tool can ask for.",
    reallife: "Jars in a kitchen cupboard with no windows in them. Whatever is inside, the cook reaches for the jar whose label says what they need. A jar marked “misc” is never opened, however good its contents.",
    startby: "Press Next and watch the label score bar and the model's answer. Later, watch the tray of powers fill and the stack of possible jobs grow. Arrow keys work too.",
    terms: [
      ["tool", "an ordinary Python function the model can choose to call"],
      ["function tool", "a tool that is one of your own Python functions"],
      ["tool result", "what a tool hands back to the model after it runs"],
      ["function", "a piece of code that does one job and can be called by name"],
      ["model", "the AI model that reads the request and decides which tool to call"],
      ["ADK", "the Agent Development Kit: the Python framework the agent is built with"],
      ["label", "what the model is shown about a tool: its name, its description and its inputs, built by ADK from your code"],
      ["tool schema", "the formal name for the label: name, description and input types, built from the function"],
      ["docstring", "the note written just under the function's first line, saying what it is for; it becomes the description"],
      ["type hints", "marks in the code saying whether each input is text, a number and so on"],
      ["process_data", "a vague function name that could mean anything"],
      ["get_order_status", "a clear function name: it says what the tool does"],
      ["order_id", "the input the tool takes: the order's reference, such as A-4417"],
      ["status", "a field in the reply saying whether the lookup worked, ok or error"],
      ["dict", "a labelled bundle of values, such as {\"status\": \"ok\", \"eta_days\": 2}"],
      ["None", "Python's word for nothing at all; a tool that returns it gives the model nothing to read"],
      ["raise an error", "stop with a crash message instead of returning a reply"],
      ["ToolContext", "an extra parameter ADK fills in and hides from the model, giving the tool its powers"],
      ["tool_context", "the name of that extra parameter in the function"],
      ["state", "a shared notebook that lasts across turns and agents"],
      ["actions", "the power to change the flow itself, such as handing over to another agent"],
      ["transfer_to_agent", "an action that hands the conversation to a specialist agent"],
      ["escalate", "an action that breaks out of a loop and hands the decision upward"],
      ["skip_summarization", "an action that returns the tool's result untouched, instead of letting the model re-word it"],
      ["artifacts", "real files, such as a PDF or a spreadsheet, that the tool saves or loads outside the conversation"],
      ["credentials", "the pass that proves the tool may act as someone, such as the signed-in user"],
      ["built-in tool", "a tool that ships with ADK, such as google_search, code execution or Vertex AI Search"],
      ["google_search", "ADK's built-in tool for searching the public web"],
      ["MCP", "Model Context Protocol: a standard plug that lets an agent use tools another team's server offers"],
      ["MCP server", "a program another team runs that offers tools over MCP"],
      ["agent as a tool", "a whole agent wrapped so another agent can call it like a function"],
    ],
    metrics: [{ k: "score", label: "Label score" }, { k: "jobs", label: "Jobs it can do" }],
    legend: [{ kind: "ping", label: "the label being read" }, { kind: "req", label: "a call to the tool" }, { kind: "res", label: "a reply" }, { kind: "write", label: "a power in use" }],
    goals: [
      { text: "Why the model picks a tool by its label, not its code", step: 1 },
      { text: "Which fixes raise the label from 0 to 100", step: 3 },
      { text: "Why a tool should always return a status", step: 4 },
      { text: "The four powers ToolContext adds, and the jobs they unlock", step: 7 },
      { text: "The four kinds of tool", step: 8 },
    ],
    steps: [
      {
        short: "The label", chapter: "problem", title: "A working tool the model never picks",
        body: ["This function looks up an order, and its code works. The model still never calls it, because the model <b>cannot read code</b>.", "It only sees a <b>label</b> that ADK builds from three parts of the function. Named <em>process_data</em>, with no docstring, the label says nothing, so the model answers from memory."],
        table: { head: ["In your code", "On the label"], rows: [["the function's name", "the tool's name"], ["the docstring", "the description"], ["the type hints", "the input types"]] },
        metrics: { score: { v: "0 of 100", tone: "red" }, jobs: null },
        focus: ["fn", "doc", "model", "score"],
        scene: { ents: { model: Object.assign({}, model, { tags: [{ text: "answers from memory", tone: "red" }] }), doc, fn, score }, links, flows: [read("process_data")] },
      },
      {
        short: "Docstring", chapter: "technique", title: "A clear name and a full docstring: 65",
        body: ["Rename it <b>get_order_status</b>. Write a <b>docstring</b> with its purpose, its inputs and what it returns: <em>Look up the current status of a customer order.</em>", "The label score climbs to 65. The model now picks the tool about half the time, and still confuses it with <b>neighbouring tools</b>."],
        table: { head: ["Fix", "Points"], rows: [["a clear name", "25"], ["a full docstring", "40"], ["type hints", "20"], ["a status in the reply", "15"]] },
        changes: ["~ process_data renamed get_order_status", "+ A docstring: purpose, inputs, returns"],
        metrics: { score: { v: "65 of 100", tone: "amber" }, jobs: null },
        focus: ["fn", "doc", "model", "score"],
        scene: (s) => { s.ents.fn = Object.assign({}, fn, { label: "get_order_status" }); s.ents.doc = Object.assign({}, doc, { lines: 4 });
          s.ents.score = Object.assign({}, score, { v: 65, tint: "amber", tags: [{ text: "65 of 100", tone: "amber" }] });
          s.ents.model = Object.assign({}, model, { tags: [{ text: "this one, maybe?", tone: "amber" }] });
          s.flows = [read("get_order_status"), { route: ["c"], kind: "req", rate: 0.2, speed: 45 }]; return s; },
      },
      {
        short: "100", chapter: "solution", title: "Type hints and a status: chosen, first time",
        body: ["Add <b>type hints</b>, so ADK knows order_id is text and checks every call before your code runs. Return a <b>dict with a status key</b> instead of a bare string.", "The label scores 100, and the model picks the tool correctly, first time. The function's code never changed."],
        callout: { kind: "idea", text: "Every difference came from the label. That is why a docstring is the most valuable thing you will write all day." },
        changes: ["+ Type hints: order_id is text", "~ Reply: a bare string → a dict with a status"],
        metrics: { score: { v: "100 of 100", tone: "green" }, jobs: null },
        focus: ["fn", "model", "score", "doc"],
        scene: (s) => { s.ents.doc = Object.assign({}, doc, { lines: 6 }); s.ents.score = Object.assign({}, score, { v: 100, tint: "green", tags: [{ text: "100 of 100", tone: "green" }] });
          s.ents.model = Object.assign({}, model, { tags: [{ text: "chosen, first time", tone: "green" }] }); s.links.c = L("model", "fn");
          s.flows = [{ route: ["c"], kind: "req", label: "order_id: A-4417", bounce: true, back: "res", backLabel: "status: ok", rate: 0.3, speed: 40 }]; return s; },
      },
      {
        short: "Errors", chapter: "how", title: "When the order does not exist, say so",
        body: ["Ask for an order that does not exist. A tool that replies <b>{\"status\": \"error\", \"message\": \"no such order\"}</b> lets the model recover: it says it could not find that order, and asks again.", "A tool that raises an error, or returns <b>None</b>, gives the model nothing to reason about. A confident guess usually comes back instead."],
        pair: [{ title: "Replies with a status", text: "the model says it could not find the order, and asks for the right one", tone: "green" }, { title: "Raises, or returns None", text: "the model has nothing to read, so it guesses", tone: "red" }],
        metrics: { score: { v: "100 of 100", tone: "green" }, jobs: null },
        focus: ["fn", "model"],
        scene: (s) => { s.ents.model = Object.assign({}, model, { tags: [{ text: "I could not find that order", tone: "green" }] });
          s.flows = [{ route: ["c"], kind: "req", label: "order_id: A-9999", bounce: true, back: "bad", backLabel: "status: error", rate: 0.3, speed: 40 }]; return s; },
      },
      {
        short: "ToolContext", chapter: "concept", title: "ToolContext: four powers, hidden from the model",
        body: ["A plain tool takes inputs and returns an answer, nothing more. Add a <b>tool_context</b> parameter and ADK hands the tool <b>four powers</b>.", "ADK fills that parameter in itself and <b>hides it from the model</b>. It never appears on the label, so the model cannot pass it, see it, or be talked into changing it."],
        table: { head: ["Power", "What it gives"], rows: [["state", "notes that last"], ["actions", "change what happens"], ["artifacts", "real files"], ["credentials", "act as the user"]] },
        metrics: { score: { v: "100 of 100", tone: "green" }, jobs: { v: "0 of 6", tone: "red" } },
        focus: ["fn", "tray", "jobs"],
        scene: (s) => { s.ents.model = Object.assign({}, model); s.ents.tray = Object.assign({}, tray, { tags: [{ text: "hidden from the model", tone: "violet" }] }); s.ents.jobs = jobs;
          s.links.t = L("fn", "tray"); s.flows = [{ route: ["c"], kind: "req", bounce: true, back: "res", rate: 0.25, speed: 40 }]; return s; },
      },
      {
        short: "State, actions", chapter: "technique", title: "Switch on state and actions: 3 jobs of 6",
        body: ["<b>State</b> lets the tool save the customer ID once, so no later step asks again. <b>Actions</b> let it change the flow from inside the tool.", "<b>transfer_to_agent</b> hands a refund over £500 to the specialist. <b>escalate</b> breaks out of a loop. <b>skip_summarization</b> sends the tool's own table back untouched."],
        pair: [{ title: "state", text: "save the customer ID once, so no later step asks for it again" }, { title: "actions", text: "hand a refund over £500 to a specialist, or send a finished table back untouched" }],
        callout: { kind: "tip", text: "By default the model rewrites every tool result into prose, rounding numbers and dropping fields. skip_summarization passes the result straight through." },
        changes: ["+ state", "+ actions", "~ Jobs it can do: 0 → 3"],
        metrics: { score: { v: "100 of 100", tone: "green" }, jobs: { v: "3 of 6", tone: "amber" } },
        focus: ["fn", "tray", "jobs"],
        scene: (s) => { s.ents.tray = Object.assign({}, tray, { fill: 2, tags: [{ text: "state + actions", tone: "green" }] }); s.ents.jobs = Object.assign({}, jobs, { n: 3, tags: [{ text: "3 of 6", tone: "amber" }] });
          s.flows = [{ route: ["t"], kind: "write", label: "customer ID", rate: 0.35, speed: 40 }]; return s; },
      },
      {
        short: "All four", chapter: "technique", title: "Add artifacts and credentials: 6 jobs of 6",
        body: ["<b>Artifacts</b> store real files: the generated PDF goes back as a download, not as text. <b>Credentials</b> let the tool act as the signed-in user, without the key ever entering the prompt.", "Two jobs need <b>two powers</b>. Comparing yesterday's spreadsheet needs artifacts for the file and state for which file. A customer's calendar needs credentials, and state to remember the pass."],
        table: { head: ["Job", "Needs"], rows: [["attach the generated PDF", "artifacts"], ["compare yesterday's spreadsheet", "artifacts + state"], ["call the customer's own calendar", "credentials + state"]] },
        callout: { kind: "warn", text: "Each power is a separate risk. Switching one on widens what a bug in this tool can reach." },
        changes: ["+ artifacts", "+ credentials", "~ Jobs it can do: 3 → 6"],
        metrics: { score: { v: "100 of 100", tone: "green" }, jobs: { v: "6 of 6", tone: "green" } },
        focus: ["fn", "tray", "jobs"],
        scene: (s) => { s.ents.tray = Object.assign({}, tray, { fill: 4, tags: [{ text: "all four powers", tone: "green" }] }); s.ents.jobs = Object.assign({}, jobs, { n: 6, tags: [{ text: "6 of 6", tone: "green" }] });
          s.flows = [{ route: ["t"], kind: "write", label: "the PDF", rate: 0.35, speed: 40 }]; return s; },
      },
      {
        short: "Four kinds", chapter: "insight", title: "Four kinds of tool",
        body: ["Your own function is one kind of tool. ADK ships <b>built-in tools</b> such as google_search. An <b>MCP server</b> run by another team offers theirs. A whole agent can be wrapped as a tool.", "Pick by who owns the logic: you, ADK, another team, or a job that needs its own reasoning."],
        table: { head: ["Kind", "Reach for it when"], rows: [["function tool", "the logic is yours"], ["built-in tool", "you want web search or a code sandbox, ready-made"], ["MCP server", "another team already runs it"], ["agent as a tool", "the job needs its own reasoning"]] },
        metrics: { score: { v: "100 of 100", tone: "green" }, jobs: { v: "6 of 6", tone: "green" } },
        focus: ["model", "builtin", "mcp", "agentTool", "fn"],
        scene: (s) => { s.ents.fn = Object.assign({}, fn, { label: "get_order_status", tags: [{ text: "function tool", tone: "blue" }] }); s.ents.builtin = builtin; s.ents.mcp = mcp; s.ents.agentTool = agentTool;
          s.links.k1 = L("model", "builtin"); s.links.k2 = L("model", "mcp"); s.links.k3 = L("model", "agentTool");
          s.flows = [{ route: ["c"], kind: "req", bounce: true, back: "res", rate: 0.3 }, { route: ["k1"], kind: "req", bounce: true, back: "res", rate: 0.3 }, { route: ["k2"], kind: "req", bounce: true, back: "res", rate: 0.3 }, { route: ["k3"], kind: "req", bounce: true, back: "res", rate: 0.3 }]; return s; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["The model never reads your code: it picks a tool by its <b>label</b>.", "The label comes from the <b>name</b>, the <b>docstring</b> and the <b>type hints</b>; the docstring counts most.", "Return a <b>status</b>, so the model can say an order was not found instead of guessing.", "<b>ToolContext</b> adds state, actions, artifacts and credentials, hidden from the model. Each one is a separate risk.", "Tools come in four kinds: yours, <b>built-in</b>, <b>MCP</b>, and whole agents."],
        metrics: { score: { v: "100 of 100", tone: "green" }, jobs: { v: "6 of 6", tone: "green" } },
        frame: "all",
        scene: (s) => { s.ents.fn = Object.assign({}, fn, { label: "get_order_status" }); s.ents.tray = Object.assign({}, tray, { fill: 4 }); s.ents.jobs = Object.assign({}, jobs, { n: 6, tags: [] });
          s.links.b = L("fn", "doc", { style: "dashed" }); s.flows = [read("get_order_status"), { route: ["c"], kind: "req", bounce: true, back: "res", rate: 0.3 }]; return s; },
      },
    ],
  };
})();
