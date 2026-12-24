/* Walkthrough on the Gemini Enterprise lab's Agents tab: agents reach the gallery three ways, and Agent
   Designer lets a finance colleague build one from three fields. The same question about a client dinner
   gets a vague, then an evasive, then a definite answer, and only the instructions changed. */
(window.WALKS = window.WALKS || {})["gemini-agents"] = (function () {
  const gallery = (fill) => ({ type: "cells", x: -8, y: -8, s: 1.3, n: 6, cols: 3, fill, label: "Agent gallery" });
  const G = "blue", D = "teal", A = "amber";
  const goo = { type: "block", x: -17, y: -3, s: 0.95, glyph: "G", tint: "blue", label: "Google" };
  const devs = { type: "block", x: -12, y: 5, s: 0.95, glyph: "kit", tint: "teal", label: "Your developers" };
  const fin = { type: "person", x: -4, y: 7, s: 1.3, tint: "amber", label: "Finance colleague" };
  const form = (lines) => ({ type: "doc", x: 2, y: -1, s: 1.5, lines, tint: "paper", label: "Name, goal, instructions" });
  const model = { type: "chip", x: 6, y: -9, s: 1.2, glyph: "model", tint: "violet", label: "Same model" };
  const policy = { type: "db", x: 13, y: -6, s: 1.0, tint: "violet", label: "Expense policy" };
  const emp = { type: "person", x: 15, y: 4, s: 1.3, tint: "sand", label: "Employee" };
  const score = (v, tint, text, tone) => ({ type: "bar", x: 11, y: 12, v, max: 100, h: 46, w: 1.4, ghost: true, tint, label: "How well specified", tags: [{ text, tone }] });
  const nb = { type: "doc", x: 20, y: 0, s: 1.1, pile: 4, lines: 4, tint: "paper", label: "Notebook" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const T = (text, tone) => ({ text, tone });
  const ask = (label, backLabel, kind) => ({ route: ["q"], kind: "req", label, back: kind || "res", backLabel, bounce: true, rate: 0.22, speed: 50 });
  return {
    title: "Three fields, and the one that matters",
    summary: "Agents reach the gallery three ways. With Agent Designer a finance colleague builds one from a name, a goal and instructions, and the same question about a client dinner gets a vague, an evasive, then a definite answer. Only the instructions changed.",
    plain: "the agent gallery is where people find agents that already do what they need: some made by Google, some by your own developers, and some by business users in Agent Designer with no code at all. A new agent asks for three things: a name, a goal and instructions. This walk writes those three fields badly, then better, then properly, and asks the agent the same question each time.",
    reallife: "Writing a job description for a temp. \"Help the team\" gets you someone pleasant who achieves nothing. \"Give a yes or no answer, quote the limit, and say who to ask if unsure\" gets you someone useful on day one.",
    startby: "Press Next to see where agents come from. Then watch the bar at the front rise as the instructions improve, and read the answer the employee gets back. Arrow keys work too.",
    terms: [
      ["agent", "something that does a job for you, rather than just answering a question"],
      ["agent gallery", "the shelf of agents people pick from"],
      ["premade agent", "one Google built and maintains; ready on day one, not yours to change"],
      ["development kit", "the code toolkit your own developers use to build agents"],
      ["runtime", "the managed place where an agent's code runs"],
      ["Agent Designer", "the tool where business users build agents by writing plain-language instructions, with no code"],
      ["goal", "what this agent is for, in one sentence"],
      ["instructions", "the rules it follows every single time, where nearly all the quality lives"],
      ["prompt", "the written instruction given to a model"],
      ["model", "the AI that reads the question and writes the answer"],
      ["verdict", "a clear answer: claimable, not claimable, or needs approval"],
      ["cite", "name the policy section the answer came from"],
      ["notebook", "a collection of documents you gather to work with together"],
      ["audio overview", "a podcast-style spoken summary of a notebook's documents"],
    ],
    metrics: [{ k: "spec", label: "How well specified" }, { k: "answer", label: "The answer" }, { k: "same", label: "Model and data" }],
    legend: [{ kind: "req", label: "the question" }, { kind: "res", label: "a useful answer" }, { kind: "slow", label: "a vague answer" }],
    goals: [
      { text: "The three places agents come from", step: 1 },
      { text: "Why Agent Designer changes the project", step: 2 },
      { text: "Why the instructions field decides the quality", step: 6 },
      { text: "What people can do on day one, before any agent", step: 7 },
    ],
    steps: [
      {
        short: "Gallery", chapter: "concept", title: "Three ways an agent reaches the gallery",
        body: ["The <b>agent gallery</b> is where people look for something that already does what they need. What lands there comes from three places.", "Knowing which is which tells you who to ask when one behaves oddly."],
        table: { head: ["Comes from", "Built by", "What it means"], rows: [["Premade", "Google", "ready on day one; not yours to change"], ["Your company", "your developers, with a kit", "full control, and an owner to maintain it"], ["Agent Designer", "business users, in plain language", "no code; and nobody reviewed it"]] },
        metrics: { spec: "–", answer: "–", same: "–" },
        focus: ["gallery", "goo", "devs", "fin"],
        scene: {
          ents: { gallery: gallery([G, G, D, D, null, null]), goo, devs, fin },
          links: { g: L("goo", "gallery"), d: L("devs", "gallery"), f: L("fin", "gallery", { style: "dashed" }) },
          flows: [{ route: ["g"], kind: "msg", rate: 0.3 }, { route: ["d"], kind: "msg", rate: 0.3 }],
        },
      },
      {
        short: "Designer", chapter: "insight", title: "Agent Designer: no developer needed",
        body: ["<b>Agent Designer</b> lets a business user build an agent with nothing but plain-language instructions. Somebody in finance can build a working one without writing code.", "The bottleneck stops being developer time. That is the upside and the risk in one sentence: the people who know the work can automate it, and <b>nobody reviewed it</b>."],
        changes: ["+ An agent from the finance colleague, in the gallery"],
        metrics: { spec: "–", answer: "–", same: "–" },
        focus: ["fin", "gallery", "devs"],
        scene: (s) => {
          s.ents.gallery = gallery([G, G, D, D, A, null]);
          s.ents.fin = Object.assign({}, fin, { tags: [T("no code", "amber")] });
          s.links.f = L("fin", "gallery");
          s.flows = [{ route: ["f"], kind: "msg", label: "new agent", rate: 0.35 }];
          return s;
        },
      },
      {
        short: "Three fields", chapter: "how", title: "A name, a goal and instructions",
        body: ["A new agent asks for three things: a <b>name</b>, a <b>goal</b> and <b>instructions</b>. The first two are short. The third is where the whole difference between a useful agent and a disappointing one lives.", "To test it, an employee will ask the same question each time: \"Can I claim a €340 client dinner for four?\""],
        metrics: { spec: "–", answer: "–", same: { v: "same model, same data", tone: "blue" } },
        focus: ["form", "fin", "model", "policy"],
        scene: (s) => {
          s.ents.fin.tags = [];
          delete s.ents.goo; delete s.ents.devs; delete s.links.g; delete s.links.d;
          s.ents.form = Object.assign(form(3), { tags: [T("instructions", "violet"), T("goal", "muted"), T("name", "muted")] });
          s.ents.model = model; s.ents.policy = policy;
          s.links.w = L("fin", "form"); s.links.m = L("form", "model"); s.links.p = L("model", "policy", { heads: "none" });
          s.flows = [{ route: ["w"], kind: "write", rate: 0.4 }];
          return s;
        },
      },
      {
        short: "First try", chapter: "problem", title: "The first attempt: every field a placeholder",
        body: ["Name: <b>Helper</b>. Goal: <b>Help the team.</b> Instructions: <b>Answer questions about expenses.</b> The instructions describe a topic, not a behaviour.", "Asked about the €340 dinner, it describes expense policies in general. It never checks the limit, and never says whether this one is claimable."],
        callout: { kind: "warn", text: "Fluent, agreeable and useless. Whoever built it will decide the product does not work." },
        metrics: { spec: { v: "24 / 100", tone: "red" }, answer: { v: "general chat", tone: "red" }, same: { v: "same model, same data", tone: "blue" } },
        focus: ["form", "emp", "score", "model"],
        scene: (s) => {
          s.ents.form = Object.assign(form(1), { tags: [T("Helper", "red")] });
          s.ents.emp = emp;
          s.ents.score = score(24, "red", "24", "red");
          s.links.q = L("emp", "model");
          s.flows = [ask("€340 dinner?", "general chat", "slow")];
          return s;
        },
      },
      {
        short: "Second pass", chapter: "problem", title: "A second pass: correct, and evasive",
        body: ["Name: <b>Expense Policy Assistant</b>. Goal: answer questions about the expense policy. Instructions: use the policy documents; be helpful and concise.", "Now: \"Client meals are reimbursable up to the standard limit. Check with your manager for more.\" Correct in outline. It still has not looked up the number or reached a <b>verdict</b>."],
        callout: { kind: "idea", text: "Instructions that do not say what to do when the answer is uncertain produce hedging, every time." },
        changes: ["~ Better name and goal", "~ Answer: general chat → ask your manager"],
        metrics: { spec: { v: "56 / 100", tone: "amber" }, answer: { v: "evasive", tone: "amber" }, same: { v: "same model, same data", tone: "blue" } },
        focus: ["form", "emp", "score", "model"],
        scene: (s) => {
          s.ents.form = Object.assign(form(3), { tags: [T("Expense Policy Assistant", "amber")] });
          s.ents.score = score(56, "amber", "56", "amber");
          s.flows = [ask("€340 dinner?", "ask your manager", "slow")];
          return s;
        },
      },
      {
        short: "Properly", chapter: "solution", title: "Written properly: a number, a verdict, a source",
        body: ["The goal now says what the agent is for: a <b>definite answer</b> on whether a specific expense is claimable, and the limit that applies. Each instruction removes one failure.", "The answer: \"Client meals are claimable up to €50 per head. €340 for four is €85 per head, so it needs director approval first. Expenses Policy, section 4.2.\""],
        table: { head: ["Instruction", "Shows up in the answer as"], rows: [["use the current policy only", "Expenses Policy"], ["state the limit as a number", "€50 per head"], ["give a clear verdict", "needs director approval"], ["cite the section you used", "section 4.2"]] },
        changes: ["~ Instructions: one line → five rules", "~ Answer: evasive → definite"],
        metrics: { spec: { v: "92 / 100", tone: "green" }, answer: { v: "needs approval, section 4.2", tone: "green" }, same: { v: "same model, same data", tone: "blue" } },
        focus: ["form", "emp", "score", "model", "policy"],
        scene: (s) => {
          s.ents.form = Object.assign(form(6), { tags: [T("five clear rules", "green")] });
          s.ents.score = score(92, "green", "92", "green");
          s.links.p = L("model", "policy", { label: "section 4.2", labelAt: 0.5 });
          s.flows = [ask("€340 dinner?", "€85 a head: approval"), { route: ["p"], kind: "msg", rate: 0.4 }];
          return s;
        },
      },
      {
        short: "Day one", chapter: "insight", title: "Useful before anyone builds an agent",
        body: ["Same product, same model, same data: only the instructions changed. And people get value on day one, before any custom agent exists. They can <b>search everything they can already see</b>, and ask for a fact, a summary, or help preparing.", "They can <b>bring their own material</b>: upload a file, paste an image. And a notebook can turn a pile of documents into a podcast-style <b>audio overview</b>, the demo that often wins over a sceptical executive."],
        callout: { kind: "tip", text: "Write instructions with proper prompting practice, not one-line commands, and do not assume a limit like three steps." },
        metrics: { spec: { v: "92 / 100", tone: "green" }, answer: { v: "definite", tone: "green" }, same: { v: "same model, same data", tone: "blue" } },
        focus: ["nb", "emp", "model"],
        scene: (s) => {
          s.ents.form.tags = []; delete s.links.p.label;
          s.ents.nb = Object.assign({}, nb, { tags: [T("a pile of documents", "muted")] });
          s.ents.emp = Object.assign({}, emp, { tags: [T("listening", "green")] });
          s.links.n = L("nb", "emp");
          s.flows = [{ route: ["n"], kind: "msg", label: "audio overview", rate: 0.35 }, ask("find a document", "found it")];
          return s;
        },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Agents come from <b>Google</b>, from <b>your developers</b>, or from business users in <b>Agent Designer</b>.", "Agent Designer removes the developer bottleneck, and nobody reviews what it builds.", "A new agent has three fields; the <b>instructions</b> decide nearly all the quality.", "State a number, reach a <b>verdict</b>, admit what is not covered, <b>cite</b> the source.", "Day one needs no agent: search, your own files, and an audio overview."],
        metrics: { spec: { v: "92 / 100", tone: "green" }, answer: { v: "definite", tone: "green" }, same: { v: "same model, same data", tone: "blue" } },
        frame: "all",
        scene: (s) => { s.ents.nb.tags = []; s.ents.emp.tags = []; s.ents.score.tags = [T("92", "green")]; return s; },
      },
    ],
  };
})();
