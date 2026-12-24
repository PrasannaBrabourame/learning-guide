/* Walkthrough on the AgentCore lab's Multi-agent tab: one agent that does everything is split into a
   router and three specialists, the system grows by accident to 12,800 tokens a request, and six fixes,
   applied in turn, bring it down to 3,000 tokens and 2.6 seconds. */
(window.WALKS = window.WALKS || {})["agentcore-multi"] = (function () {
  const user = { type: "person", x: -6, y: 14, s: 1.3, label: "A customer" };
  const mono = { type: "block", x: -4, y: 4, glyph: "agent", tint: "orange", s: 1.4, label: "One agent does everything" };
  const router = { type: "block", x: -4, y: 4, glyph: "router", tint: "blue", s: 1.3, label: "Router" };
  const prompt = { type: "doc", x: -13.5, y: 1.5, s: 1.15, tint: "paper", label: "A prompt nobody dares edit", pile: 4, lines: 6 };
  const brain = { type: "chip", x: -11, y: -7, glyph: "model", s: 1.35, label: "A frontier model" };
  const tools = { type: "cells", x: 5, y: 3, n: 30, cols: 6, s: 0.9, tint: "amber", fill: 30, label: "30 tools, loaded every request" };
  const spec = (x, y, tint, label) => ({ type: "block", x, y, tint, s: 1.1, label });
  const billing = spec(-6, -10, "teal", "Billing specialist");
  const returns = spec(3.5, -3.5, "violet", "Returns specialist");
  const orders = spec(9.5, 6.5, "green", "Orders specialist");
  const bar = (x, y, v, max, tint, label, text, tone) => ({ type: "bar", x, y, v, max, ghost: true, w: 1.3, tint, label, tags: [{ text, tone }] });
  const tok = (v, tone) => bar(3, -11, v, 12800, "amber", "Tokens per request", v.toLocaleString("en-GB"), tone);
  const wait = (v, tone) => bar(8, -10, v, 11.5, "violet", "Wait per request", v + " s", tone);
  const phone = { type: "phone", x: 2, y: 16, s: 1.1, label: "The app's button", tags: [{ text: "Track order", tone: "green" }] };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const ask = { route: ["u"], kind: "req", back: "res", bounce: true, rate: 0.3 };
  const hop = (label) => ({ route: ["o"], kind: "req", label, back: "res", backLabel: label, bounce: true, rate: 0.3 });
  const money = (tokens, secs, cost, tone) => ({ tok: { v: tokens, tone }, wait: { v: secs, tone }, cost: { v: cost, tone } });
  return {
    title: "Six fixes that cut a multi-agent bill by more than three quarters",
    summary: "One agent that does everything is split into a router and three specialists. Six months later it costs 12,800 tokens and 11.5 seconds a request. Six fixes, applied one at a time, bring it to 3,000 tokens and 2.6 seconds, and the biggest win removes a model call outright.",
    plain: "one agent asked to do everything gets confused, so you split the work between several agents. That split is a cost, paid on every hand-off, so it has to be done well. This walk picks a shape for the split, lets the system grow the way systems do, then applies six fixes and watches the tokens and the wait fall. The numbers are illustrative; the shape of the savings is what carries over.",
    reallife: "A relay team that rereads the whole race plan at every handover. Each runner is fast. The time goes on the handovers: what gets passed on, how often, and whether the next runner needed it at all.",
    startby: "Press Next to meet the agent that does everything. Watch the two bars when they appear: each fix shrinks them, and the tiles above show the cost. Arrow keys work too.",
    terms: [
      ["agent", "a program that uses a model to decide what to do, and calls tools to do it"],
      ["multi-agent", "several agents working on one job between them"],
      ["tool", "an ordinary function the model can choose to call, such as looking up an order"],
      ["tool call", "the model asking for a tool to be run, with the details it needs"],
      ["prompt", "the written instructions an agent's model works from"],
      ["frontier model", "the largest, most capable and most expensive kind of model"],
      ["hop", "one hand-off of work from one agent to another"],
      ["router", "the agent that reads a request, decides what kind it is, and hands it to the right specialist"],
      ["specialist", "an agent that handles one kind of request, such as orders"],
      ["swarm", "agents passing work between each other as peers, with no boss"],
      ["hierarchy", "an executive agent, then managers, then workers"],
      ["supervisor", "one agent handing work to others and collecting the results"],
      ["parallel merge", "giving parts of a job to several agents at once, then merging their answers"],
      ["sub-domain", "a smaller area inside a larger one, such as refunds inside billing"],
      ["intent", "what the user is trying to do, such as track an order"],
      ["tokens", "the pieces of text a model reads and writes; you pay per token"],
      ["per request", "the cost of one user asking one thing"],
      ["anti-pattern", "a common way of building something that quietly costs you"],
      ["prose", "ordinary written sentences, as a person would write them"],
      ["JSON", "a plain-text format for structured data, in braces and quotes, that people and programs can both read"],
      ["presenter", "the one layer that turns data into the sentence the user reads"],
      ["success", "a reply shape: here is the data, and a suggested next step"],
      ["error", "a reply shape: what went wrong"],
      ["needs_input", "a reply shape: a field is missing, such as the order ID"],
      ["async", "a reply shape: the work continues later, so here is a task ID to check on it"],
      ["task ID", "a reference number for a job that finishes later"],
      ["positive steering", "telling the model what to do, instead of listing what not to do"],
      ["diagnostic", "a sign that points at the real problem"],
      ["classify", "decide what kind of request it is"],
      ["dispatch", "send the request on to the specialist that handles it"],
      ["sub-agent", "a smaller, focused agent that one specialist is split into"],
      ["gateway tool search", "a search that finds the handful of tools that fit a request, instead of loading them all"],
      ["free text", "a message the user typed in their own words"],
      ["order ID", "the reference number of an order"],
    ],
    metrics: [{ k: "tok", label: "Tokens per request" }, { k: "wait", label: "Wait per request" }, { k: "cost", label: "At 50,000 requests a day" }],
    legend: [{ kind: "req", label: "a request or a hand-off" }, { kind: "res", label: "a reply" }],
    goals: [
      { text: "Why one agent with everything breaks, and when to split", step: 1 },
      { text: "The four multi-agent shapes and when each fits", step: 2 },
      { text: "Why agents should talk in JSON, with one presenter", step: 4 },
      { text: "How a thin router and fewer tools cut the cost", step: 6 },
      { text: "Why removing a model call beats shrinking a prompt", step: 7 },
    ],
    steps: [
      {
        short: "One agent", chapter: "problem", title: "One agent asked to do everything",
        body: ["One support agent handles orders, billing and returns. It holds every tool and one long prompt.", "It calls the <b>wrong tools</b>, passes wrong arguments and answers inconsistently. It needs a <b>frontier model</b>, and its prompt has grown into one nobody dares edit."],
        callout: { kind: "idea", text: "Splitting it fixes that, but only split when the work genuinely divides. Multi-agent is a cost, paid on every hop." },
        focus: ["mono", "tools", "prompt", "brain"],
        scene: { ents: { user, mono: Object.assign({}, mono, { tags: [{ text: "wrong tool", tone: "red" }] }), prompt, brain, tools },
          links: { u: L("user", "mono") }, flows: [ask] },
      },
      {
        short: "Shapes", chapter: "concept", title: "Split it: four shapes to choose from",
        body: ["Split the work, and there are four shapes. This system uses the first: a <b>router</b> that hands each request to a <b>specialist</b>.", "A swarm passes work between peers with no boss. A hierarchy has an executive, managers and workers. A supervisor can fan a job out at once, then merge the answers."],
        table: { head: ["If you care most about", "Best fit"], rows: [["Debugging and clear ownership", "router, not a swarm"], ["Resilience on open-ended work", "swarm, not a router"], ["Many nested sub-domains", "hierarchy, not one flat agent"], ["Speed on questions that split into parts", "parallel merge, not a deep hierarchy"], ["Lowest cost per request", "router, not a supervisor with parallel merge"]] },
        changes: ["- One agent with everything", "+ A router and three specialists"],
        focus: ["router", "billing", "returns", "orders"],
        scene: (p) => { delete p.ents.mono; delete p.ents.tools;
          Object.assign(p.ents, { router, billing, returns, orders });
          p.ents.prompt = Object.assign({}, prompt, { label: "Router's prompt", pile: 1, lines: 3 });
          p.ents.brain = Object.assign({}, brain, { label: "Router's model", s: 1.15 });
          p.links = { u: L("user", "router"), b: L("router", "billing"), r: L("router", "returns"), o: L("router", "orders") };
          p.flows = [ask, hop("")]; return p; },
      },
      {
        short: "Grew", chapter: "problem", title: "Six months later: 12,800 tokens a request",
        body: ["Nobody planned it. Every bug added a prompt line, every specialist began <b>formatting</b> for people, and the router learned every domain.", "One request now costs <b>12,800 tokens</b> and 11.5 seconds. At 50,000 requests a day, that is about $7,680 a day."],
        callout: { kind: "warn", text: "Systems degrade by default, and it is nobody's fault in particular. The numbers here are illustrative: the shape is what carries over." },
        changes: ["+ Tokens and wait, per request", "~ Router's prompt: 4 pages", "+ Orders: 30 tools on every call", "~ Agents talk in prose"],
        metrics: money("12,800", "11.5 s", "$7,680", "red"),
        focus: ["prompt", "router", "orders", "tools", "tok", "wait"],
        scene: (p) => { p.ents.prompt = Object.assign({}, prompt, { label: "Router's prompt", tags: [{ text: "walls of do not", tone: "red" }] });
          p.ents.router = Object.assign({}, router, { tags: [{ text: "knows every domain", tone: "amber" }] });
          p.ents.orders = Object.assign({}, orders, { tags: [{ text: "formats for people", tone: "amber" }] });
          p.ents.tools = Object.assign({}, tools, { x: 16.5, y: 5.5, label: "Orders' tools" });
          p.ents.tok = tok(12800, "red"); p.ents.wait = wait(11.5, "red");
          p.flows = [ask, hop("prose")]; return p; },
      },
      {
        short: "JSON", chapter: "technique", title: "Fixes 1 and 2: JSON between agents, one presenter",
        body: ["Agents now talk in <b>JSON</b>, not prose. Prose is vague, drops details and costs far more tokens than the same content as JSON.", "Specialists return data. Only the router turns it into the sentence the user reads, so one layer, the <b>presenter</b>, owns the wording."],
        table: { head: ["Reply shape", "What it carries"], rows: [["success", "the data, and a suggested next step"], ["error", "what went wrong"], ["needs_input", "the missing field, such as a 13-digit order ID"], ["async", "a task ID to check on later"]] },
        changes: ["~ Messages between agents: prose to JSON", "- Specialists formatting for people"],
        metrics: money("10,800", "9.9 s", "$6,480", "amber"),
        focus: ["router", "orders", "tok", "wait"],
        scene: (p) => { p.ents.orders = orders; p.ents.router = Object.assign({}, router, { tags: [{ text: "the only presenter", tone: "green" }] });
          p.ents.tok = tok(10800, "amber"); p.ents.wait = wait(9.9, "amber");
          p.flows = [ask, hop("JSON")]; return p; },
      },
      {
        short: "Prompts", chapter: "technique", title: "Fix 3: say what to do, not what not to do",
        body: ["Specialist prompts had reached 3 to 5 thousand tokens, and the router's over 4,500. Most of it was walls of rules saying <b>do not</b> and never.", "<b>Positive steering</b> swaps nine lines of rules for two lines of what to do. Negative rules can even prime the behaviour they forbid."],
        pair: [{ title: "Before: nine lines of do not", text: "Do not show task IDs. Do not add headers. Do not show error blocks. And six more." }, { title: "After: two lines of do", text: "Results: return only the fields asked for. Errors: one sentence saying what failed.", tone: "green" }],
        callout: { kind: "tip", text: "Read bloat as a diagnostic. If corrections keep piling up, the prompt needs refactoring, or the model has hit its ceiling." },
        changes: ["~ Router's prompt: 4 pages to 1"],
        metrics: money("8,700", "9.6 s", "$5,220", "amber"),
        focus: ["prompt", "router", "tok", "wait"],
        scene: (p) => { p.ents.router = router; p.ents.prompt = Object.assign({}, prompt, { label: "Router's prompt", pile: 1, lines: 2, tags: [{ text: "two lines of do", tone: "green" }] });
          p.ents.tok = tok(8700, "amber"); p.ents.wait = wait(9.6, "amber"); return p; },
      },
      {
        short: "Thin router", chapter: "technique", title: "Fixes 4 and 5: a thin router, fewer tools",
        body: ["The router now only <b>classifies</b>, dispatches and presents. Domain detail lives in the specialists, so routing runs on a <b>small, fast model</b>.", "The Orders specialist held 30 tools, and every request loaded them all. Now it loads only the tools this intent needs. Five to eight per agent is manageable."],
        pair: [{ title: "Router", text: "Classify the intent, dispatch, present the result. A small, fast model." }, { title: "Specialist", text: "Domain logic, tool calls, structured output. A larger, more capable model.", tone: "green" }],
        callout: { kind: "tip", text: "Three ways out of an overloaded specialist: split it into sub-agents, load tools for the intent or use gateway tool search, or accept the cost if the tools are few." },
        changes: ["~ Router's model: smaller and faster", "~ Orders: 30 tools loaded to 6"],
        metrics: money("4,500", "7.6 s", "$2,700", "green"),
        focus: ["brain", "router", "orders", "tools"],
        scene: (p) => { p.ents.prompt = Object.assign({}, prompt, { label: "Router's prompt", pile: 1, lines: 2 });
          p.ents.brain = Object.assign({}, brain, { label: "Small, fast model", s: 0.8, tags: [{ text: "routing only", tone: "green" }] });
          p.ents.router = router;
          p.ents.tools = Object.assign({}, tools, { x: 16.5, y: 5.5, fill: 6, label: "Orders' tools", tags: [{ text: "6 loaded", tone: "green" }] });
          p.ents.tok = tok(4500, "green"); p.ents.wait = wait(7.6, "amber"); return p; },
      },
      {
        short: "Bypass", chapter: "solution", title: "Fix 6: a known intent skips the router",
        body: ["The customer taps Track order, with the order ID right there. It still went to the router to be classified: <b>5 to 10 seconds</b> and thousands of tokens, spent on something already known.", "Now a known intent goes <b>straight to the specialist</b> as JSON. The router stays for free text, the only place it earns its cost."],
        table: { head: ["Fixes, and what they saved", "Tokens", "Seconds"], rows: [["Shrink prompts and messages: 1, 2, 3", "4,100", "1.9"], ["Remove a model call: 4 and 6", "3,300", "6.6"], ["Load fewer tools: 5", "2,400", "0.4"]] },
        callout: { kind: "idea", text: "Fixes that remove a model call beat fixes that shrink a prompt. And prompt bloat grows back on its own unless someone prunes it." },
        changes: ["+ The app's button, straight to Orders", "~ Router: free text only"],
        metrics: money("3,000", "2.6 s", "$1,800", "green"),
        focus: ["phone", "orders", "router", "wait"],
        scene: (p) => { p.ents.router = Object.assign({}, router, { tags: [{ text: "free text only", tone: "blue" }] });
          p.ents.brain = Object.assign({}, brain, { label: "Small, fast model", s: 0.8 });
          p.ents.tools = Object.assign({}, tools, { x: 16.5, y: 5.5, fill: 6, label: "Orders' tools" });
          p.ents.phone = phone; p.links.bp = L("phone", "orders", { style: "green" });
          p.ents.tok = tok(3000, "green"); p.ents.wait = wait(2.6, "green");
          p.flows = [{ route: ["bp"], kind: "req", label: "order ID", back: "res", bounce: true, rate: 0.35 }, { route: ["u"], kind: "req", label: "free text", back: "res", bounce: true, rate: 0.18 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["One agent with everything picks wrong tools and needs a frontier model. <b>Split</b> it only when the work divides.", "Four shapes: <b>router</b>, swarm, hierarchy, and a supervisor with parallel merge. Choose by what you care about most.", "<b>JSON</b> between agents, and only the router formats for people.", "Say what to do, not what not to do. Keep the <b>router thin</b> and on a small model, and load only the tools an intent needs.", "Let known intents <b>skip the router</b>. Here: 12,800 tokens and 11.5 s fell to 3,000 and 2.6 s."],
        metrics: money("3,000", "2.6 s", "$1,800", "green"),
        frame: "all",
      },
    ],
  };
})();
