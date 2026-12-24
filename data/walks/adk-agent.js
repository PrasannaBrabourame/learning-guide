/* Walkthrough on the Agent anatomy tab: an order-status agent goes from an empty folder to a running
   agent, and each field of its definition turns out to have its own reader. */
(window.WALKS = window.WALKS || {})["adk-agent"] = (function () {
  const term = { type: "device", x: -12.5, y: 8.5, label: "Your terminal", screen: "teal", s: 1.1 };
  const file = { type: "doc", x: -5.5, y: 3.5, label: "agent.py and .env", lines: 5, pile: 2, s: 1.35 };
  const agent = { type: "block", x: -1, y: 1, label: "order_status_agent", glyph: "agent", tint: "orange", s: 1.35 };
  const model = { type: "chip", x: -15, y: -3, label: "The model", glyph: "AI", tint: "violet", s: 1.1 };
  const tools = { type: "block", x: 1, y: 13, label: "get_order", glyph: "tool", tint: "blue", s: 0.85 };
  const router = { type: "block", x: 4.5, y: -6.5, label: "Gemini Enterprise", glyph: "route", tint: "teal", s: 1.1 };
  const staff = { type: "crowd", x: 10, y: -12, label: "Staff with questions", n: 3 };
  const state = { type: "db", x: 11.5, y: 4.5, label: "State", tint: "amber" };
  const next = { type: "block", x: 18, y: 0, label: "Next agent", glyph: "agent", tint: "rose", s: 1.1 };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const ask = { route: ["q"], kind: "req", label: "where is A-4417?", rate: 0.35, speed: 50 };
  return {
    title: "Six fields, and who reads each one",
    summary: "Build an order-status agent from an empty folder. A wrong variable name hides it from every command. Then see who reads each field: its own model, the company router, and the next agent.",
    plain: "defining an agent is filling in a form. Four commands take you from an empty folder to an agent you can talk to. The surprise is that the fields have different readers. The instruction is read by the agent's own model on every turn. The description is read by other agents and by Gemini Enterprise when they decide where to send work. This walk fills in the form one field at a time and shows each reader.",
    reallife: "A new starter's paperwork. The job description is read by the person doing the job. The one-line entry in the staff directory is read by colleagues deciding who to send work to. Mix them up and the new starter either ignores the rules or never gets a call.",
    startby: "Press Next to run the first command. Watch which reader each field travels to, and what goes quiet when a field is vague. Arrow keys work too.",
    terms: [
      ["agent", "a program that uses an AI model to decide what to do next, such as calling a tool, and then does it"],
      ["ADK", "the Agent Development Kit: the Python framework the agent is built with"],
      ["terminal", "the window where you type commands rather than click buttons"],
      ["adk create", "the command that makes a new agent folder, with agent.py and .env inside"],
      ["adk run", "the command that lets you chat with the agent in the terminal"],
      ["adk web", "the command that opens a browser page showing every step, every tool call and the state after each turn"],
      ["adk api_server", "the command that runs the agent as a web service other programs can call"],
      ["agent.py", "the Python file where you define the agent"],
      [".env", "a small settings file the agent reads when it starts"],
      ["variable", "a name in the code that holds something; here it holds the agent"],
      ["root_agent", "the exact variable name ADK looks for inside agent.py"],
      ["field", "one setting in the agent's definition, such as its name or its instruction"],
      ["order_status_agent", "the name of the agent in this story; other agents use the name to hand work to it"],
      ["model", "the AI model that does the thinking for the agent, here gemini-2.5-flash"],
      ["runtime", "the part of ADK that runs the agent; it reads the model field to know which model to call"],
      ["tool", "an ordinary function the model can choose to call, such as get_order"],
      ["get_order", "the tool that looks up an order by its ID"],
      ["instruction", "the agent's job description and rules, read by its own model on every turn"],
      ["turn", "one message from the user and the agent's reply to it"],
      ["description", "a one-line summary of what the agent is good for, read by whatever routes work to it"],
      ["Gemini Enterprise", "the company-wide assistant that sends each question to the right agent"],
      ["router", "whatever decides which agent each question goes to; here, Gemini Enterprise"],
      ["route", "send a question or a piece of work to the agent that should handle it"],
      ["pipeline", "several agents in a row, each using what the one before produced"],
      ["output_key", "the name an agent's final reply is saved under in state, so the next agent can read it"],
      ["state", "a shared notebook the agents in one conversation can read and write"],
      ["output_schema", "a setting that forces the answer into one exact JSON shape"],
      ["JSON", "a plain-text format for structured data, in braces and quotes, that people and programs can both read"],
    ],
    legend: [{ kind: "req", label: "a command or a question" }, { kind: "res", label: "a reply" }, { kind: "write", label: "an answer saved" }, { kind: "bad", label: "a call that fails" }],
    goals: [
      { text: "The four commands, from an empty folder to a running agent", step: 1 },
      { text: "Why the variable must be called root_agent", step: 3 },
      { text: "Who reads the instruction, and who reads the description", step: 6 },
      { text: "How output_key hands the answer to the next agent", step: 7 },
      { text: "Why output_schema needs an agent of its own", step: 8 },
    ],
    steps: [
      {
        short: "The folder", chapter: "concept", title: "Four commands, from nothing to a chat",
        body: ["<b>adk create</b> makes a folder with two files in it: <b>agent.py</b>, where you define the agent, and <b>.env</b>, its settings.", "Three more commands run it. Start with <b>adk run</b> in the terminal. While you build, live in <b>adk web</b>: it shows every step and every tool call."],
        table: { head: ["Command", "What you get"], rows: [["adk create", "the folder: agent.py and .env"], ["adk run", "a chat in the terminal, the fastest check"], ["adk web", "a browser page that shows every tool call"], ["adk api_server", "a web service other programs can call"]] },
        focus: ["term", "file"],
        scene: { ents: { term: Object.assign({}, term, { tags: [{ text: "adk create", tone: "blue" }] }), file }, links: { f: L("term", "file") }, flows: [{ route: ["f"], kind: "write", label: "adk create", rate: 0.4, speed: 45 }] },
      },
      {
        short: "Not found", chapter: "problem", title: "Call it my_agent, and nothing is found",
        body: ["You define the agent and keep it in a variable called <b>my_agent</b>. You type adk run. The answer: <b>no agent found</b>.", "ADK looks inside agent.py for a variable named exactly <b>root_agent</b>. The code is fine. The name is not."],
        pair: [{ title: "Called my_agent", text: "every command reports no agent found", tone: "red" }, { title: "Called root_agent", text: "every command finds it", tone: "green" }],
        callout: { kind: "warn", text: "This catches nearly everyone once. When a command says no agent found, check the variable name before anything else." },
        focus: ["term", "file"],
        scene: (s) => { s.ents.term = Object.assign({}, term, { tags: [{ text: "no agent found", tone: "red" }] }); s.ents.file = Object.assign({}, file, { tags: [{ text: "my_agent = Agent(…)", tone: "red" }] }); s.links.f = L("term", "file", { style: "red" }); s.flows = [{ route: ["f"], kind: "req", label: "adk run", fail: 0.8, rate: 0.45, speed: 45 }]; return s; },
      },
      {
        short: "root_agent", chapter: "solution", title: "Rename it root_agent, and there is an agent",
        body: ["Rename the variable <b>root_agent</b> and every command finds it. Now the form inside matters: <b>six fields</b>, and each one has its own reader.", "Three are plain. <b>name</b> is how other agents refer to it. <b>model</b> picks which model thinks. <b>tools</b> lists what it may do."],
        table: { head: ["Field", "What it is", "Read by"], rows: [["name", "its identifier", "ADK and other agents"], ["model", "who thinks", "the runtime"], ["tools", "what it may do", "the model"]] },
        changes: ["~ my_agent renamed root_agent", "+ The agent, with a model and a tool"],
        focus: ["term", "agent", "model", "tools"],
        scene: (s) => { delete s.ents.file; s.ents.term = term; s.ents.agent = Object.assign({}, agent, { tags: [{ text: "root_agent", tone: "green" }] }); s.ents.model = model; s.ents.tools = tools;
          s.links = { f: L("term", "agent", { heads: "both" }), m: L("agent", "model", { heads: "both" }), t: L("agent", "tools", { heads: "both" }) };
          s.flows = [{ route: ["f"], kind: "req", label: "hello", back: "res", bounce: true, rate: 0.35, speed: 45 }]; return s; },
      },
      {
        short: "Instruction", chapter: "technique", title: "The instruction: read by its own model, every turn",
        body: ["The <b>instruction</b> is the job description. This agent's own model reads it at the start of <b>every turn</b>.", "A model does what is in front of it. <em>Be helpful</em> is a wish, not a rule: the agent will invent an order status rather than admit it cannot find one."],
        pair: [{ title: "Vague", text: "You are a helpful assistant that answers questions about orders.", tone: "red" }, { title: "Specific", text: "Always call get_order before answering. If the ID is not found, say so, never guess.", tone: "green" }],
        callout: { kind: "idea", text: "Each sentence of a specific instruction removes one failure you would otherwise have to debug." },
        focus: ["agent", "model"],
        scene: (s) => { s.ents.agent = Object.assign({}, agent); s.ents.model = Object.assign({}, model, { state: "lit", tags: [{ text: "always call get_order", tone: "green" }] });
          s.links.m = L("agent", "model", { heads: "both", label: "instruction", labelAt: 0.5 }); s.flows = [{ route: ["m"], kind: "msg", label: "every turn", bounce: true, back: "res", rate: 0.35, speed: 40 }]; return s; },
      },
      {
        short: "Description", chapter: "problem", title: "A vague description: healthy, and never asked",
        body: ["The <b>description</b> is not read by this agent at all. <b>Other agents</b> and <b>Gemini Enterprise</b>, the company-wide assistant that sends each question to the right agent, read it to decide where work goes.", "Write <em>An agent that helps users</em> and nothing marks it out. The router cannot tell what it is for, so it never sends it a question."],
        callout: { kind: "warn", text: "The quiet failure: nothing errors. The agent is healthy, correct, and unused." },
        focus: ["staff", "router", "agent"],
        scene: (s) => { s.ents.model = Object.assign({}, model); s.links.m = L("agent", "model", { heads: "both" }); s.ents.router = Object.assign({}, router, { tags: [{ text: "which agent?", tone: "amber" }] }); s.ents.staff = staff;
          s.ents.agent = Object.assign({}, agent, { tags: [{ text: "An agent that helps users", tone: "amber" }] });
          s.links.q = L("staff", "router"); s.links.r = L("router", "agent", { style: "dashed", label: "description", labelAt: 0.4 });
          s.flows = [ask]; return s; },
      },
      {
        short: "Routed", chapter: "solution", title: "A specific description, and the questions arrive",
        body: ["Rewrite it: <em>Answers questions about the status and delivery date of an existing customer order.</em> Now the router can tell what it is for.", "The two fields sound alike and have <b>different readers</b>. The <b>instruction</b> faces inwards, to its own model. The <b>description</b> faces outwards, to whoever routes the work."],
        pair: [{ title: "instruction", text: "read by its own model, every turn. Vague, and it ignores your rules." }, { title: "description", text: "read by other agents and Gemini Enterprise. Vague, and it is never sent work." }],
        changes: ["~ Description rewritten", "+ Questions routed to the agent"],
        focus: ["staff", "router", "agent"],
        scene: (s) => { s.ents.router = Object.assign({}, router, { state: "lit" }); s.ents.agent = Object.assign({}, agent, { tags: [{ text: "order status and delivery", tone: "green" }] });
          s.links.r = L("router", "agent", { label: "description", labelAt: 0.4 });
          s.flows = [{ route: ["q", "r"], kind: "req", label: "where is A-4417?", rate: 0.35, speed: 50 }]; return s; },
      },
      {
        short: "output_key", chapter: "technique", title: "output_key: the answer, saved for the next agent",
        body: ["In a <b>pipeline</b>, the next agent needs this agent's answer. <b>output_key</b> saves the final reply into <b>state</b> under a name, here <em>order_result</em>.", "Leave it out and nothing errors. The next agent reads an empty value and writes something plausible."],
        changes: ["+ output_key=\"order_result\"", "+ The answer saved in state", "+ The next agent reads it"],
        focus: ["agent", "state", "next"],
        scene: (s) => { s.ents.router = Object.assign({}, router); s.links.r = L("router", "agent"); s.ents.agent = Object.assign({}, agent); s.ents.state = state; s.ents.next = next;
          s.links.k = L("agent", "state", { label: "output_key", labelAt: 0.7 }); s.links.n = L("state", "next");
          s.flows = [{ route: ["k"], kind: "write", label: "order_result", rate: 0.35, speed: 40 }, { route: ["n"], kind: "res", label: "order_result", rate: 0.3, speed: 40 }]; return s; },
      },
      {
        short: "Schema clash", chapter: "tradeoff", title: "output_schema will not work with tools",
        body: ["<b>output_schema</b> forces the answer into one exact <b>JSON</b> shape. It cannot be combined with <b>tools</b> or with handing work to another agent. Calling tools and emitting exactly one shape contradict each other.", "If you need both, <b>split it</b>. One agent acts with its tools; a second agent formats."],
        pair: [{ title: "One agent, both", text: "tools and output_schema together: ADK refuses the definition", tone: "red" }, { title: "Two agents", text: "this one acts with get_order; the next one formats with output_schema", tone: "green" }],
        focus: ["agent", "tools", "next", "state"],
        scene: (s) => { s.ents.agent = Object.assign({}, agent, { tags: [{ text: "acts: tools", tone: "blue" }] }); s.ents.next = Object.assign({}, next, { label: "Next agent: formats", tags: [{ text: "output_schema", tone: "green" }] });
          s.flows = [{ route: ["t"], kind: "req", back: "res", bounce: true, rate: 0.4 }, { route: ["n"], kind: "res", label: "order_result", rate: 0.3, speed: 40 }]; return s; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["<b>adk create</b> makes the folder; <b>adk run</b>, <b>adk web</b> and <b>adk api_server</b> run it.", "The variable must be called <b>root_agent</b>, or no command can find the agent.", "The <b>instruction</b> is read by the agent's own model, every turn: write rules, not wishes.", "The <b>description</b> is read by other agents and Gemini Enterprise: it decides whether work arrives.", "<b>output_key</b> hands the answer on; <b>output_schema</b> and tools need two agents."],
        frame: "all",
        scene: (s) => { s.ents.agent = Object.assign({}, agent); s.ents.next = Object.assign({}, next, { label: "Next agent: formats" }); s.links.k = L("agent", "state");
          s.flows = [{ route: ["q", "r"], kind: "req", rate: 0.3, speed: 50 }, { route: ["k"], kind: "write", rate: 0.3 }, { route: ["n"], kind: "res", rate: 0.3 }]; return s; },
      },
    ],
  };
})();
