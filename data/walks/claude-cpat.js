/* Walkthrough on the Patterns tab: one good call first, then a chain, five checks in parallel and an agent's loop,
   each counted in calls paid for and calls waited for. Then the courier research job, done by one agent and by a
   lead with three workers, with every context window drawn as a tray of 100 units. Numbers are the tab's simulation's. */
(window.WALKS = window.WALKS || {})["claude-cpat"] = (function () {
  const arch = { type: "person", x: -9, y: -5, label: "The architect", tint: "sand", s: 1.2 };
  const job = { type: "doc", x: -6, y: 1, lines: 3, label: "The job", s: 1.2 };
  const chip = (x, y, glyph, label, extra) => Object.assign({ type: "chip", x, y, glyph, label, tint: "violet", s: 1.15 }, extra);
  const out = { type: "doc", x: 6, y: 1, lines: 3, label: "The result", tint: "green", s: 1.2 };
  const calls = (n, x, y) => ({ type: "stack", x: x == null ? -1 : x, y: y == null ? 8 : y, n, max: 5, tint: "violet", label: "Calls paid for", s: 1.2, tags: [{ text: String(n), tone: "violet" }] });
  const slice = { w: 1, tint: "blue", text: "" };
  const wait = (n, x, y) => ({ type: "timeline", x: x == null ? 8 : x, y: y == null ? 7 : y, unit: 1.5, segs: Array.from({ length: n }, () => slice), label: "Wait, one slice a call", tags: [{ text: n === 1 ? "1 call long" : n + " calls long" }] });
  /* the courier job: every window is a tray of 100 units, a quarter of it background */
  const tray = (x, y, label, bg, read, report, squeezed) => ({ type: "cells", x, y, n: 100, cols: 10, s: 0.85, label,
    fill: Array.from({ length: 100 }, (_, i) => (i < bg ? "amber" : i < bg + read ? (i < bg + squeezed ? "red" : "blue") : i < bg + read + report ? "violet" : null)) });
  const couriers = { type: "doc", x: -11, y: 7, pile: 3, lines: 3, label: "Three couriers", s: 1.2 };
  const lead = chip(-5, 1, "agent", "One agent", { s: 1.3 });
  const w = (x, y, glyph, label) => chip(x, y, glyph, label, { tint: "rose", s: 1.1 });
  const tag = (e, text, tone, more) => Object.assign({}, e, { tags: [{ text, tone }].concat(more || []) });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  return {
    title: "One call first, and when a team earns its cost",
    summary: "Start each job with one good call. Add fixed steps only where they are known, and an agent only where the next step depends on the last. Then see when a team of agents earns its cost, and when it does not.",
    plain: "an architect's first decision is how much structure a job needs. A workflow is a set of steps your code fixes in advance. An agent is a model choosing its own next step, in a loop, with tools. This walk starts with one good call, adds a chain and five checks at once, then an agent. Then it gives one research job to one agent and to a team, and counts what each one reads.",
    reallife: "Cooking for friends. One good recipe usually does it, and a recipe with a fixed order of steps handles a dinner party. Hiring a team of caterers only pays when the meal is too big for one kitchen, and every caterer has to be briefed first.",
    startby: "Press Next to start with one call. Watch the pile of calls paid for and the strip of waiting, then the trays that show how full each context window is. Arrow keys work too.",
    terms: [
      ["call", "one request to the model and its reply"],
      ["prompt", "what you send the model: the request and anything it needs to work from"],
      ["structure", "how many calls a job is split into, and who decides their order"],
      ["workflow", "steps that your code fixes in advance; the model does each step but does not choose the order"],
      ["agent", "a model that chooses its own next step, in a loop, using tools, until the job is done"],
      ["prompt chaining", "fixed steps in a row, each call working on the output of the one before"],
      ["routing", "a first call sorts the input, and each kind goes to instructions written for it"],
      ["parallelisation", "independent pieces run at the same time, or the same job runs several times and the answers are compared"],
      ["evaluator and optimiser", "one model writes, a second judges against clear criteria and says what to improve, and round it goes"],
      ["orchestrator", "a lead model that splits a job into parts as it goes, hands them to worker models and joins up their results"],
      ["tool", "a function the model may ask your code to run, such as looking up an order"],
      ["listing", "one product's page in the shop: its name, words, price and pictures"],
      ["courier", "a delivery firm; here, the firms the shop might use to send its parcels"],
      ["context window", "everything a model can see at once; it has a fixed size, and each agent has its own"],
      ["unit", "the measure of reading used here: one unit is one hundredth of a context window"],
      ["background", "what every agent must read before it can start: its instructions, its tools and the shop's needs"],
      ["overflow", "more to read than one window can hold, so the earliest reading is squeezed into a summary"],
      ["lead", "the agent that splits the job, briefs the workers and joins up what they report"],
      ["worker", "an agent given one part of the job, with a fresh window of its own, that reports back a summary"],
      ["token", "the unit text is counted and billed in; more reading means more tokens and a bigger bill"],
      ["checkout", "the pages of the shop where a customer pays"],
      ["cart", "the list of things a customer has chosen to buy"],
    ],
    metrics: [{ k: "calls", label: "Calls paid for" }, { k: "wait", label: "Wait, in calls" }, { k: "read", label: "Units read in all" }, { k: "full", label: "Fullest window" }],
    legend: [{ kind: "req", label: "a call going in" }, { kind: "res", label: "a result coming back" }, { kind: "msg", label: "a short report" }, { kind: "bad", label: "work put right afterwards" }],
    goals: [
      { text: "Why one good call comes first", step: 1 },
      { text: "What a workflow fixes, and what each extra step costs", step: 3 },
      { text: "When a job needs an agent", step: 4 },
      { text: "When a team of agents earns its cost", step: 7 },
      { text: "Why parts that must agree should not be split", step: 8 },
    ],
    steps: [
      {
        short: "One call", chapter: "concept", title: "Start with one good call",
        body: ["An architect's first decision is how much <b>structure</b> a job needs. The rule that saves the most money: start with <b>one good call</b>.", "A clear prompt, the right facts, perhaps one example. Here one call turns a product's notes into a three-line description."],
        pair: [{ title: "A workflow", text: "steps your code fixes in advance. Predictable, and cheap to test." }, { title: "An agent", text: "the model picks its own next step, with tools. Copes with the unmapped, costs more, wanders more." }],
        metrics: { calls: 1, wait: 1, read: null, full: null },
        scene: { ents: { arch, job: tag(job, "a product's notes", "muted"), c1: chip(0, 1, "Claude", "One call", { s: 1.3 }), out: tag(out, "three lines", "green"), calls: calls(1), wait: wait(1) },
          links: { a: L("job", "c1"), b: L("c1", "out") }, flows: [{ route: ["a", "b"], kind: "req", label: "notes", rate: 0.35 }] },
      },
      {
        short: "A chain", chapter: "technique", title: "A workflow: your code fixes the steps",
        body: ["Write the returns page, check it against the rules, then translate it. The steps are known before the job starts, so your code holds them: <b>prompt chaining</b>.", "Each call works on the output of the one before, with a <b>check</b> between steps. Three calls to pay for, one after another."],
        table: { head: ["Workflow", "For the shop"], rows: [["Chaining", "write, check, translate"], ["Routing", "a first call sorts the emails"], ["Parallel", "five checks on one listing"], ["Evaluator", "one writes, one judges, repeat"]] },
        callout: { kind: "warn", text: "Every extra step adds cost, delay and another place to go wrong. A mistake early in a chain is carried forward." },
        changes: ["+ Two more calls: check, then translate", "~ Calls paid for: 1 → 3", "~ Wait: 1 → 3 calls, one after another"],
        metrics: { calls: 3, wait: 3, read: null, full: null },
        focus: ["c1", "c2", "c3", "out", "calls", "wait"],
        scene: (p) => { p.ents.job = tag(Object.assign({}, job, { x: -9 }), "the four rules", "muted"); p.ents.c1 = chip(-3, 1, "write", "1 Write"); p.ents.c2 = chip(3, 1, "check", "2 Check"); p.ents.c3 = chip(9, 1, "French", "3 Translate");
          p.ents.out = tag(Object.assign({}, out, { x: 15 }), "the page, in French", "green"); p.ents.calls = calls(3, -4, 9); p.ents.wait = wait(3, 14, 9);
          p.links = { a: L("job", "c1"), b: L("c1", "c2"), c: L("c2", "c3"), d: L("c3", "out") };
          p.flows = [{ route: ["a", "b", "c", "d"], kind: "req", label: "page", rate: 0.3, speed: 50 }]; return p; },
      },
      {
        short: "In parallel", chapter: "technique", title: "Parallel: five checks at once",
        body: ["Check one product listing against five rules: length, tone, banned words, price format and safety wording. The checks do not need each other's answers, so they run <b>at the same time</b>.", "Five calls to pay for, and the wait is <b>one call long</b>. Each check gets the model's full attention."],
        callout: { kind: "tip", text: "Parallel saves waiting, not money: several calls' worth of cost for one answer." },
        changes: ["~ Calls paid for: 3 → 5", "~ Wait: 3 calls → 1"],
        metrics: { calls: 5, wait: 1, read: null, full: null },
        focus: ["job", "p1", "p2", "p3", "p4", "p5", "out", "calls", "wait"],
        scene: (p) => { for (const k of ["c1", "c2", "c3"]) delete p.ents[k];
          const G = ["length", "tone", "words", "price", "safety"], at = [[-3, -5], [0, -2], [3, 1], [6, 4], [9, 7]];
          p.links = {}; p.flows = [];
          G.forEach((g, i) => { const id = "p" + (i + 1); p.ents[id] = chip(at[i][0], at[i][1], g, i === 2 ? "Five checks at once" : "", { s: 0.85 }); if (!p.ents[id].label) delete p.ents[id].label;
            p.links["i" + i] = L("job", id); p.links["o" + i] = L(id, "out"); p.flows.push({ route: ["i" + i, "o" + i], kind: "req", rate: 0.3 }); });
          p.ents.job = tag(Object.assign({}, job, { x: -9 }), "one listing", "muted"); p.ents.out = tag(Object.assign({}, out, { x: 15 }), "listing checked", "green"); p.ents.calls = calls(5, -4, 9); p.ents.wait = wait(1, 14, 9); return p; },
      },
      {
        short: "An agent", chapter: "technique", title: "An agent: the next step depends on the last",
        body: ["\"Where is order 4417, and can I change the address?\" What to look up next depends on what the first lookup finds. Nobody can draw these steps in advance.", "So the model gets <b>tools</b> and a <b>loop</b>. It plans, uses a tool, reads the result and decides its next step, until the job is done or stopped."],
        pair: [{ title: "Steps fit on a whiteboard?", text: "A workflow. Your code holds the steps." }, { title: "Next step depends on the last?", text: "An agent, with limits, tests and a stopping rule." }],
        callout: { kind: "idea", text: "Many good systems are a workflow with one agent step in the middle." },
        changes: ["+ An agent with a tool, in a loop", "- The fixed calls: nobody knows how many this needs"],
        metrics: { calls: "not known", wait: "not known", read: null, full: null },
        focus: ["job", "agent", "orders", "out"],
        scene: (p) => { for (const k of ["p1", "p2", "p3", "p4", "p5", "calls", "wait"]) delete p.ents[k];
          p.ents.job = tag(Object.assign({}, job, { x: -9 }), "order 4417?", "muted"); p.ents.agent = chip(3, 1, "agent", "An agent", { s: 1.3, tags: [{ text: "decides each next step", tone: "violet" }] });
          p.ents.orders = { type: "db", x: 9, y: -6, label: "Order records", tint: "teal", s: 1.1 }; p.ents.out = tag(Object.assign({}, out, { x: 15 }), "the answer", "green");
          p.links = { a: L("job", "agent"), t: L("agent", "orders", { heads: "both", label: "a tool", labelAt: 0.5 }), d: L("agent", "out") };
          p.flows = [{ route: ["a"], kind: "req", rate: 0.3 }, { route: ["t"], kind: "req", label: "look up", back: "res", backLabel: "result", bounce: true, rate: 0.35 }, { route: ["d"], kind: "res", rate: 0.25 }]; return p; },
      },
      {
        short: "One agent", chapter: "how", title: "The courier job: one agent, one window",
        body: ["Now a research job: compare <b>three couriers</b> for the shop. Every agent first reads 25 units of <b>background</b>: its instructions and tools, and the shop's needs. A hundred units fill one context window.", "With 10 units to read on each courier, one agent's window is 55 units full. Reading one courier after another takes about 11 minutes."],
        table: { head: ["One agent reads", "Units"], rows: [["background", "25"], ["3 couriers, 10 each", "30"], ["in its window", "55 of 100"]] },
        callout: { kind: "tip", text: "One agent is enough here. The whole job fits in just over half of one window." },
        metrics: { calls: null, wait: null, read: 55, full: "55%" },
        focus: ["couriers", "lead", "trayA"],
        scene: (p) => { for (const k of ["arch", "job", "agent", "orders", "out"]) delete p.ents[k];
          p.ents.couriers = tag(couriers, "10 units each", "muted"); p.ents.lead = lead; p.ents.trayA = tag(tray(-5, -11, "One agent's window", 25, 30, 0, 0), "55 of 100", "green");
          p.links = { r: L("couriers", "lead"), m: L("lead", "trayA", { style: "dashed" }) };
          p.flows = [{ route: ["r"], kind: "req", label: "reading", rate: 0.3 }, { route: ["m"], kind: "res", rate: 0.4 }]; return p; },
      },
      {
        short: "Overflow", chapter: "problem", title: "Thirty units each: the window overflows",
        body: ["Now each courier needs <b>30 units</b> of reading. One agent would need 25 + 90 = 115 units, in a window that holds 100.", "It <b>overflows</b>. The first couriers are squeezed into a summary before the last one is read, and it all happens one after another: about 23 minutes."],
        changes: ["~ Reading per courier: 10 → 30 units", "~ One agent's window: 55 → 115 of 100", "~ Time: 11 → 23 minutes"],
        metrics: { calls: null, wait: null, read: 115, full: { v: "115%", tone: "red" } },
        focus: ["couriers", "lead", "trayA"],
        scene: (p) => { p.ents.couriers = tag(couriers, "30 units each", "amber"); p.ents.lead = tag(lead, "reads them in turn", "muted");
          p.ents.trayA = tag(tray(-5, -11, "One agent's window", 25, 75, 0, 15), "needs 115 of 100", "red", [{ text: "first reading squeezed", tone: "red" }]);
          p.flows = [{ route: ["r"], kind: "heavy", label: "reading", rate: 0.35 }, { route: ["m"], kind: "res", rate: 0.5 }]; return p; },
      },
      {
        short: "A team", chapter: "solution", title: "A lead and three workers",
        body: ["Split it, in the <b>orchestrator and workers</b> shape. A <b>lead</b> hands each courier to its own <b>worker</b>, which reads in a fresh window and reports back a short summary.", "No window overflows: each worker's is 57 full and the lead's 35. Working side by side, the team takes 18 minutes, not 23. But it reads 206 units, because every worker loads the same 25 of background."],
        table: { head: ["", "One agent", "A team"], rows: [["units read", "115", "206"], ["fullest window", "115, overflows", "57"], ["minutes", "23", "18"]] },
        callout: { kind: "idea", text: "A team suits work that is broad, splits into independent parts and would overflow one window. The price is several times the tokens." },
        changes: ["+ Three workers, each with a fresh window", "~ Fullest window: 115 → 57", "~ Units read in all: 115 → 206"],
        metrics: { calls: null, wait: null, read: { v: 206, tone: "amber" }, full: { v: "57%", tone: "green" } },
        focus: ["lead", "w1", "w2", "w3", "trayW", "couriers"],
        scene: (p) => { p.ents.lead = tag(Object.assign({}, lead, { label: "The lead" }), "35 of 100", "muted"); p.ents.couriers = tag(couriers, "30 units each", "muted");
          p.ents.trayA = tag(tray(-5, -11, "One agent's window", 25, 75, 0, 15), "needs 115 of 100", "red");
          p.ents.w1 = w(2, 8, "1", "Worker 1"); p.ents.w2 = w(6, 4, "2", "Worker 2"); p.ents.w3 = w(10, 0, "3", "Worker 3");
          p.ents.trayW = tag(tray(15, -8, "Each worker's window", 25, 30, 2, 0), "57 of 100", "green");
          p.links = { r: L("couriers", "lead"), l1: L("lead", "w1", { heads: "both" }), l2: L("lead", "w2", { heads: "both" }), l3: L("lead", "w3", { heads: "both" }), m: L("w3", "trayW", { style: "dashed" }) };
          p.flows = [{ route: ["l1"], kind: "req", back: "msg", backLabel: "summary", bounce: true, rate: 0.3 }, { route: ["l2"], kind: "req", back: "msg", bounce: true, rate: 0.3 }, { route: ["l3"], kind: "req", back: "msg", bounce: true, rate: 0.3 }]; return p; },
      },
      {
        short: "Must agree", chapter: "tradeoff", title: "When the parts must agree, do not split",
        body: ["Change the job: one change across the checkout, the cart and the emails. Now the <b>parts must agree</b>, and a worker cannot see what the others decided.", "Three pairs of parts are put right afterwards, at 24 units. The team reads 230 units, twice as much as one agent, and takes 23 minutes: <b>no time saved</b>."],
        table: { head: ["", "One agent", "A team"], rows: [["units read", "115", "230"], ["put right after", "nothing", "24 units"], ["minutes", "23", "23"]] },
        callout: { kind: "warn", text: "For a small job, or parts that must agree, one agent is better, or fixed steps in a row." },
        changes: ["~ The parts: separate couriers → checkout, cart, emails", "+ 3 pairs put right: 24 units", "~ Units read in all: 206 → 230"],
        metrics: { calls: null, wait: null, read: { v: 230, tone: "red" }, full: "57%" },
        focus: ["lead", "w1", "w2", "w3"],
        scene: (p) => { delete p.ents.couriers; delete p.ents.trayW; delete p.links.r; delete p.links.m;
          p.ents.w1 = w(2, 8, "1", "Checkout"); p.ents.w2 = w(6, 4, "2", "Cart"); p.ents.w3 = w(10, 0, "3", "Emails");
          p.ents.lead = tag(Object.assign({}, lead, { label: "The lead" }), "3 pairs put right", "red");
          p.links.x1 = L("w1", "w2", { style: "red", heads: "both", label: "must agree" }); p.links.x2 = L("w2", "w3", { style: "red", heads: "both" });
          p.flows = [{ route: ["x1"], kind: "bad", bounce: true, back: "bad", rate: 0.4 }, { route: ["x2"], kind: "bad", bounce: true, back: "bad", rate: 0.4 }, { route: ["l2"], kind: "req", back: "msg", bounce: true, rate: 0.3 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["<b>Start with one good call.</b> Add structure only when you can measure that it helps.", "A <b>workflow</b> fixes the steps in code. A chain pays for three calls in turn; five checks in parallel pay for five and wait for one.", "An <b>agent</b> is for jobs whose next step depends on the last, with limits, tests and a stopping rule.", "A <b>team</b> earns its cost when the work is broad, independent and would overflow one window: 206 units read, 18 minutes, no overflow.", "When the parts must agree, the team reads <b>twice as much</b> and saves no time: keep one agent."],
        callout: { kind: "next", text: "Below, pick the simplest shape for ten jobs, then set the courier job's sliders yourself." },
        metrics: { calls: null, wait: null, read: 230, full: "57%" },
        frame: "all",
      },
    ],
  };
})();
