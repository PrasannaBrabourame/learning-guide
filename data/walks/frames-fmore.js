/* Walkthrough on the Three more shapes tab: what is one action? Three stalls on one floor.
   Smolagents: JSON calls against one code action, counted in round-trips, and the sandbox it needs.
   AG2 / AutoGen: a group chat, a manager picking speakers, and the stop you must design.
   GenKit: a typed flow with a door on the way in and a door on the way out. */
(window.WALKS = window.WALKS || {})["frames-fmore"] = (function () {
  /* Smolagents stall, top of the floor */
  const m = { type: "model", x: -12, y: -6, glyph: "AI", label: "The model", tint: "violet", s: 1.3 };
  const t = { type: "block", x: -6, y: -12, glyph: "find", label: "Invoice lookup", tint: "blue", s: 1.05 };
  const r = { type: "block", x: -3.5, y: -3.5, glyph: "code", label: "Executor", tint: "orange", s: 1.1 };
  const box = { type: "zone", x: -6, y: -6, w: 5, d: 5, label: "Sandbox", labelAt: "right", tint: "slate" };
  const j = { type: "stack", x: -17, y: -3, n: 0, max: 5, label: "JSON round-trips", tint: "amber", s: 1 };
  const c = { type: "stack", x: -3, y: -17, n: 0, max: 5, label: "Code round-trips", tint: "violet", s: 1 };
  const f = { type: "db", x: -6.5, y: 2.5, label: "Your files", tint: "sand", s: 1 };
  /* AG2 stall, right */
  const P = (x, y, label, tint) => ({ type: "person", x, y, label, tint, s: 1.5 });
  const mg = { type: "person", x: 4, y: -10, label: "Chat manager", tint: "amber", s: 2 };
  const p = P(8.5, 3.5, "Planner", "blue");
  const cd = P(11.5, 0.5, "Coder", "violet");
  const cr = P(14.5, -2.5, "Critic", "rose");
  const up = P(17.5, -5.5, "User proxy", "teal");
  const rd = { type: "stack", x: 5.5, y: -17.5, n: 0, max: 8, label: "Chat rounds", tint: "amber", s: 1 };
  /* GenKit stall, left: a typed flow with two doors */
  const req = { type: "doc", x: -17.5, y: 9.5, lines: 3, label: "Request", tint: "paper", s: 1.1 };
  const gin = { type: "block", x: -11.5, y: 9.5, glyph: "in", label: "Input schema", tint: "teal", s: 1.05 };
  const gm = { type: "model", x: -5.5, y: 9.5, glyph: "AI", label: "Model call", tint: "violet", s: 1.2 };
  const gout = { type: "block", x: 0.5, y: 9.5, glyph: "out", label: "Output schema", tint: "teal", s: 1.05 };
  const res = { type: "doc", x: 6.5, y: 9.5, lines: 3, label: "To the user", tint: "paper", s: 1.1 };
  const bar = { type: "bar", x: 2.5, y: 17.5, v: 0, max: 2000, h: 40, ghost: true, w: 1.3, label: "Tokens spent", tint: "amber", s: 1 };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const off = { style: "off" };
  const links = {
    mr: L("m", "r"),
    mp: L("mg", "p", off), mc: L("mg", "cd", off), mk: L("mg", "cr", off), mu: L("mg", "up", off), cc: L("cd", "cr"),
    g1: L("req", "gin"), g2: L("gin", "gm"), g3: L("gm", "gout"), g4: L("gout", "res"),
  };
  const base = {
    ents: { m, t, r, box, mg, p, cd, cr, up, req, gin, gm, gout, res },
    links,
    flows: [
      { route: ["mr"], kind: "req", label: "snippet", rate: 0.3, speed: 30 },
      { route: ["cc"], kind: "msg", label: "message", rate: 0.3, speed: 30 },
      { route: ["g1", "g2"], kind: "req", label: "typed call", rate: 0.3, speed: 36 },
    ],
  };
  const calm = (s) => { for (const id in s.ents) { delete s.ents[id].state; delete s.ents[id].tags; } s.flows = []; return s; };
  return {
    title: "A program, a message, a typed flow",
    summary: "Three more frames disagree about what one action even is. Run invoices through code actions, a coding task through a group chat, and a menu request through a typed flow, and count what each one buys and bills.",
    plain: "Smolagents makes an action a snippet of code the model writes, AG2 makes it a message from one agent to another, and GenKit makes it a typed flow call that is checked on the way in and on the way out. Each still wraps the same loop, and each still bills you for its opinion.",
    reallife: "Three ways to run a kitchen. Hand a cook the whole recipe and let them get on with it; hold a huddle where a chair says who speaks next; or pass orders through a hatch that refuses any ticket filled in wrong, in either direction.",
    startby: "Press Next to count round-trips in the code stall, then watch the group chat and the typed flow. The tiles keep the counts. Arrow keys work too.",
    terms: [
      ["action", "one move an agent makes; these three frames disagree about what that is"],
      ["agent", "a program where a model reads, decides and calls tools to finish a task"],
      ["model", "the language model: the part that reads text and writes the next move"],
      ["Smolagents", "a tiny library whose actions are Python snippets the model writes, run in a sandbox"],
      ["JSON", "a strict text format for structured data"],
      ["tool call", "the agent asking a tool to run: a lookup, a calculation, a call into another system"],
      ["JSON tool-calling", "the common style: the model emits one tool call as JSON, waits for the result, then emits the next"],
      ["code action", "the model writes a snippet of Python that calls the tools itself, with loops and branches, and it runs in one go"],
      ["snippet", "a few lines of code"],
      ["Python", "a popular programming language"],
      ["round-trip", "one there-and-back to the model; you pay for the tokens and wait each time"],
      ["token", "a piece of text the model reads or writes; you are billed per token"],
      ["executor", "the sandboxed runner that runs the model's snippet and hands back the result"],
      ["sandbox", "a locked-down place to run untrusted code: no files, no internet, a short list of allowed building blocks"],
      ["invoice", "a bill a customer owes; each one has a number and a balance"],
      ["retry", "calling a tool again after it failed once, before giving up"],
      ["timeout", "a call that took too long and was given up on"],
      ["tool result", "what a tool sends back, which flows into the code or the model's next step"],
      ["hostile", "written by an attacker to trick the agent"],
      ["AG2 / AutoGen", "the conversation-first frame: agents talk in a group chat; AG2 is the community fork of AutoGen"],
      ["group chat", "several agents sharing one conversation about one task"],
      ["chat manager", "the group-chat manager: it picks who speaks each turn, the best fit (auto) or a fixed ring (round-robin)"],
      ["planner", "the agent that lays out the steps"],
      ["coder", "the agent that writes the code"],
      ["critic", "the agent that reviews the code and asks for changes"],
      ["user proxy", "the agent that runs code or relays a human's reply into the chat"],
      ["human approval", "a person says yes before code runs; it adds one round"],
      ["is_prime", "the small function the coder writes: is this number prime?"],
      ["round", "one message from one agent"],
      ["cap", "a hard limit on rounds, so a runaway chat still stops"],
      ["termination condition", "the rule that ends the chat: a keyword, tests passing, or a round cap"],
      ["TERMINATE", "the keyword the critic sends to end the chat"],
      ["nit", "a tiny complaint about style, not a real bug"],
      ["GenKit", "an open-source frame for app developers: make one AI feature typed, inspectable and shippable"],
      ["flow", "a GenKit function: a named run with a declared input shape and output shape"],
      ["typed flow", "a flow whose input and output must match a written-down shape"],
      ["schema", "a written-down shape data must match: which fields, and what type each is"],
      ["input schema", "the shape a request must match before the flow does any work"],
      ["output schema", "the shape the answer must match before it reaches a user"],
      ["door", "here, one of the flow's two schema checks: the input door and the output door"],
      ["suggestMenu", "the example flow: it suggests dishes for a themed menu"],
      ["trace", "a record of each step of a run"],
      ["dev UI", "a developer's local inspection screen for traces"],
      ["cloud function", "code put online to run on demand"],
      ["malformed", "the wrong shape: here, one piece of text where a list was required"],
      ["Strands", "Strands Agents: the model-first frame from earlier in this lab"],
      ["CrewAI", "the crew-first frame: plain-prose roles that non-engineers can read"],
      ["ADK", "the Agent Development Kit: a kit-first frame with a deploy path built in"],
      ["LangChain", "a library of building blocks for language-model apps"],
      ["AI", "artificial intelligence: here, software built around a language model"],
      ["UI", "user interface: the screen a person works with"],
    ],
    metrics: [
      { k: "json", label: "JSON round-trips" },
      { k: "code", label: "Code round-trips" },
      { k: "rounds", label: "Chat rounds" },
      { k: "tok", label: "Tokens spent" },
    ],
    legend: [
      { kind: "req", label: "an action or request" },
      { kind: "res", label: "a result coming back" },
      { kind: "msg", label: "a chat message" },
      { kind: "bad", label: "something hostile or blocked" },
    ],
    goals: [
      { text: "Count round-trips: JSON calls against one code action", step: 3 },
      { text: "See why a code action needs a sandbox", step: 4 },
      { text: "Watch a chat manager run a group chat to the end", step: 5 },
      { text: "Design the stop with a termination condition", step: 6 },
      { text: "Check a typed flow's two doors", step: 8 },
    ],
    steps: [
      {
        short: "Actions",
        chapter: "concept",
        title: "Three answers to: what is one action?",
        body: ["The frames so far argue about who owns the next step. These three argue about something more basic: <b>what one action is</b>.", "In Smolagents it is a <b>snippet of code</b>. In AG2 it is a <b>message</b> to another agent. In GenKit it is a <b>typed flow</b> call."],
        table: { head: ["Frame", "An action is", "Nearest cousin here"], rows: [["Smolagents", "a snippet of code", "Strands, but code as the action"], ["AG2 / AutoGen", "a message to another agent", "CrewAI, but conversation-first"], ["GenKit", "a typed flow call", "ADK or LangChain, but app flows"]] },
        scene: base,
      },
      {
        short: "JSON calls",
        chapter: "problem",
        title: "JSON: back to the model after every call",
        body: ["Most agents act with one <b>tool call</b> at a time, written as JSON. Call a tool, send the result back to the model, wait, call the next.", "One lookup is a tie: invoice 481 is £42.00 in <b>2 round-trips</b> either way. Sum three invoices and JSON needs <b>4</b>."],
        table: { head: ["Invoice", "Balance"], rows: [["481", "£42.00"], ["490", "£310.00"], ["502", "£98.50"], ["Total", "£450.50"]] },
        focus: ["m", "t", "j"],
        metrics: { json: 4 },
        scene: (s) => {
          calm(s); s.ents.j = Object.assign({}, j, { n: 4 }); s.ents.c = c;
          s.links.mt = L("m", "t");
          s.flows = [{ route: ["mt"], kind: "req", label: "call", back: "res", backLabel: "result", bounce: true, rate: 0.45, speed: 40 }];
          return s;
        },
      },
      {
        short: "Code action",
        chapter: "technique",
        title: "Code: the whole loop in one go",
        body: ["Smolagents has the model write one short <b>Python snippet</b> instead. The <b>executor</b> runs the loop over all three lookups and hands back £450.50.", "That is <b>2 round-trips</b>: write the snippet, then finish. Add a retry after a timeout and JSON climbs to 5, while the code stays at 2."],
        table: { head: ["Job", "JSON", "Code"], rows: [["One lookup", "2", "2"], ["Sum three", "4", "2"], ["Sum three, retry one", "5", "2"]] },
        changes: ["+ Code round-trips: 2", "~ With one retry, JSON goes from 4 to 5"],
        focus: ["m", "r", "t", "c"],
        metrics: { json: 5, code: 2 },
        scene: (s) => {
          calm(s); delete s.links.mt; s.links.rt = L("r", "t");
          s.ents.j.n = 5; s.ents.c.n = 2; s.ents.r.state = "hot";
          s.flows = [{ route: ["mr"], kind: "req", label: "snippet", rate: 0.25, speed: 30 }, { route: ["rt"], kind: "req", back: "res", bounce: true, rate: 0.9, speed: 60 }];
          return s;
        },
      },
      {
        short: "Sandbox",
        chapter: "tradeoff",
        title: "The bill: you run the model's code",
        body: ["A code action means running <b>code the model wrote</b>. A hostile tool result can sneak into that code.", "So the executor lives in a <b>sandbox</b>: no files, no internet, and a short list of approved building blocks. At worst, bad code misbehaves inside the box."],
        pair: [{ title: "Sandbox on", text: "The snippet cannot reach your files or the internet.", tone: "green" }, { title: "Sandbox off", text: "The same snippet could read your files or steal data.", tone: "red" }],
        callout: { kind: "warn", text: "A code action and a sandbox are one feature, not two." },
        focus: ["r", "t", "f", "box"],
        metrics: { json: 5, code: 2 },
        scene: (s) => {
          calm(s); s.ents.f = Object.assign({}, f, { tags: [{ text: "out of reach", tone: "green" }] });
          s.ents.r.state = "hot"; s.links.rf = L("r", "f", { style: "red" });
          s.flows = [{ route: ["rt"], kind: "bad", label: "hostile text", reverse: true, rate: 0.35, speed: 34 }, { route: ["rf"], kind: "bad", fail: 1, rate: 0.35, speed: 34 }];
          return s;
        },
      },
      {
        short: "Group chat",
        chapter: "how",
        title: "AG2: every action is a message",
        body: ["AG2 runs the work as a <b>group chat</b>: a planner, a coder, a critic and a <b>user proxy</b> that runs code or asks a human.", "The <b>chat manager</b> picks who speaks next. The critic catches a bug in is_prime, the tests pass, and the critic sends TERMINATE after <b>6 rounds</b>."],
        table: { head: ["Round", "Speaker", "Message"], rows: [["1", "Planner", "the plan"], ["2", "Coder", "is_prime, but it calls 1 prime"], ["3, 4", "Critic, coder", "bug found; fixed for anything below 2"], ["5", "User proxy", "tests on 1, 2, 3, 4 and 17 all pass"], ["6", "Critic", "TERMINATE"]] },
        changes: ["+ Chat rounds: 6 of a cap of 8", "~ Ask for human approval and it takes 7"],
        focus: ["mg", "cd", "cr", "rd"],
        metrics: { rounds: 6 },
        scene: (s) => {
          calm(s); delete s.links.rf; delete s.links.rt; delete s.ents.f.tags;
          s.ents.rd = Object.assign({}, rd, { n: 6 });
          s.ents.cr.tags = [{ text: "TERMINATE", tone: "green" }];
          s.flows = [{ route: ["cc"], kind: "msg", label: "bug", back: "msg", backLabel: "fixed", bounce: true, reverse: true, rate: 0.4, speed: 34 }];
          return s;
        },
      },
      {
        short: "The stop",
        chapter: "problem",
        title: "A critic who is never satisfied",
        body: ["Now the critic sends only <b>nits</b>: rename n, add a note, handle negative numbers. The coder says done, and the critic finds another.", "The <b>cap</b> of 8 rounds stops it, still with no agreement. Without a cap the chat argues forever, and bills you all the way."],
        pair: [{ title: "Cap on", text: "Stopped at round 8, still no agreement.", tone: "green" }, { title: "No cap", text: "It keeps going: a bill, not automation.", tone: "red" }],
        callout: { kind: "warn", text: "Design the termination condition first: a keyword, tests passing, or a round cap." },
        focus: ["mg", "cd", "cr", "rd"],
        metrics: { rounds: 8 },
        scene: (s) => {
          calm(s); s.ents.rd.n = 8; s.ents.rd.tint = "red"; s.ents.rd.tags = [{ text: "cap reached", tone: "red" }];
          s.ents.cr.state = "hot"; s.ents.mg.state = "hot";
          s.flows = [{ route: ["cc"], kind: "msg", label: "nit", back: "msg", backLabel: "done", bounce: true, reverse: true, rate: 0.8, speed: 48 }];
          return s;
        },
      },
      {
        short: "Typed flow",
        chapter: "how",
        title: "GenKit: a typed flow with two doors",
        body: ["GenKit is built for app developers. Its unit is a <b>flow</b>: a function with an <b>input schema</b> and an <b>output schema</b>.", "suggestMenu gets the theme pirate and a count of 3. The input matches, the model writes three dishes, and the run costs <b>1,840 tokens</b>."],
        table: { head: ["Stage", "Result"], rows: [["Validate input", "matches the input schema"], ["Retrieve", "3 example menus"], ["Generate", "Kraken Stew, Plank Fries, Doubloon Tart"], ["Validate output", "matches the output schema"], ["Return", "with a trace: 3 recorded steps in the dev UI"]] },
        changes: ["+ Tokens spent: 1,840", "+ The same flow deploys as a cloud function"],
        focus: ["req", "gin", "gm", "gout", "res", "bar"],
        metrics: { tok: 1840 },
        scene: (s) => {
          calm(s); s.ents.bar = Object.assign({}, bar, { v: 1840, label: "Tokens spent: 1,840" });
          s.ents.gm.tags = [{ text: "3 example menus", tone: "blue" }];
          s.ents.res.tags = [{ text: "3 dishes", tone: "green" }];
          s.flows = [{ route: ["g1", "g2", "g3", "g4"], kind: "req", label: "pirate, 3", rate: 0.3, speed: 36 }];
          return s;
        },
      },
      {
        short: "Two doors",
        chapter: "technique",
        title: "Bad input stopped for free",
        body: ["Send the count as the word three, or leave out the theme, and the <b>input door</b> rejects it before the model runs: <b>0 tokens</b>.", "If the model returns one piece of text instead of a list, the <b>output door</b> stops it. You paid 1,840 tokens, but nothing broken reaches a user."],
        table: { head: ["Sent", "Stopped at", "Tokens"], rows: [["theme and count, both right", "nowhere: delivered", "1,840"], ["count only, no theme", "the input door", "0"], ["count written as text", "the input door", "0"], ["malformed output", "the output door", "1,840"]] },
        focus: ["req", "gin", "gout", "bar"],
        metrics: { tok: 0 },
        scene: (s) => {
          calm(s); s.ents.bar.v = 0; s.ents.bar.label = "Tokens spent: 0";
          s.ents.gin.state = "hot"; s.ents.gin.tags = [{ text: "rejected: 0 tokens", tone: "red" }];
          s.ents.gout.tags = [{ text: "catches bad output", tone: "amber" }];
          s.flows = [{ route: ["g1"], kind: "bad", label: "count: three", fail: 1, rate: 0.35, speed: 30 }];
          return s;
        },
      },
      {
        short: "Recap",
        chapter: "recap",
        title: "Recap",
        body: ["One job, three kinds of action."],
        recap: [
          "An action can be a <b>snippet of code</b>, a <b>message</b> to another agent, or a <b>typed flow</b> call.",
          "Code actions cut round-trips, 2 against 4 or 5, but only run safely in a <b>sandbox</b>.",
          "A group chat needs a <b>termination condition</b>, or it argues, and bills, forever.",
          "A typed flow rejects bad input for 0 tokens and catches bad output before a user sees it.",
          "Ask two questions of any new frame: who owns the next step, and what is one action?",
        ],
        scene: (s) => calm(s),
        frame: "all",
      },
    ],
  };
})();
