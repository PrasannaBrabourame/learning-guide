/* Walkthrough on the Offline & online tab: one agent checked in two places, on cases you chose and on real
   traffic. Three ways a run starts, what each side cannot see, then a simulated customer that makes test
   conversations before launch, a specific plan against a vague one, and the four sources of cases. */
(window.WALKS = window.WALKS || {})["evals-onoff"] = (function () {
  /* place things by where they sit on screen: a = across (left to right), d = down (back to front) */
  const at = (a, d, e) => Object.assign({ x: (a + d) / 2, y: (d - a) / 2 }, e);
  const offline = { type: "zone", x: -12, y: 2, w: 10, d: 10, tint: "blue" };
  const online = { type: "zone", x: 2, y: -12, w: 10, d: 10, tint: "green" };
  const agent = at(0, 0, { type: "model", glyph: "AI", label: "Agent", tint: "violet", s: 1.1 });
  const caseset = (fill, tags) => at(-14, 0, { type: "cells", n: 12, cols: 4, fill, tint: "blue", label: "Offline: cases you chose", tags });
  const users = (tint, tags) => at(14, 0, { type: "crowd", n: 5, label: "Online: real users", tint, tags });
  const dev = at(-32, 0, { type: "person", label: "You, developing", s: 1.2 });
  const gate = at(-30, 12, { type: "block", glyph: "gate", label: "Gate on each change", tint: "amber", s: 0.85 });
  const sim = at(-4, 20, { type: "model", glyph: "Sim", label: "User simulator", tint: "amber", s: 0.95 });
  const plan = (lines, label, tint) => at(10, 24, { type: "doc", lines, label, tint });
  const session = (n, tint, tags) => at(-18, 24, { type: "stack", n, max: 3, s: 1.3, tint, label: "Session", tags });
  const gen = at(-24, -20, { type: "block", glyph: "gen", label: "Scenario generator", tint: "violet", s: 0.85 });
  const SOURCES = ["teal", "teal", "teal", "amber", "amber", "amber", "violet", "violet", "violet", "blue", "blue", "blue"];
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const runs = { route: ["ca"], kind: "req", label: "case", back: "res", backLabel: "score", bounce: true, rate: 0.4 };
  const live = { route: ["ua"], kind: "req", label: "request", back: "res", backLabel: "reply", bounce: true, rate: 0.55 };
  const talk = (q, a) => ({ route: ["sa"], kind: "req", label: q, back: "res", backLabel: a, bounce: true, rate: 0.35, speed: 40 });
  return {
    title: "Cases you chose, and traffic you did not",
    summary: "An agent gets checked in two places: offline, on a set of cases you chose, and online, on a sample of real traffic. Each is blind where the other can see. Before launch there is no traffic, so a model plays the customer, and its plan decides whether the test means anything.",
    plain: "offline evaluation asks whether this build is better than the last one, on cases you control. Online monitoring asks whether the live agent is still any good, on traffic you do not control. This walk runs both, shows what each one misses, then makes test conversations before launch with a model playing the customer.",
    reallife: "A restaurant’s tasting night before opening, and its comment cards after. The tasting tells you whether tonight’s menu beats last week’s. Only the comment cards tell you what real diners order at nine on a Saturday.",
    startby: "Press Next and watch which side of the stage each run lands on, then watch the session pile up as the pretend customer talks. Arrow keys work too.",
    terms: [
      ["offline evaluation", "scoring the agent on a fixed set of cases you chose"],
      ["online monitoring", "scoring a sample of the real traffic the live agent serves"],
      ["case set", "the fixed list of test cases an offline run scores"],
      ["ad-hoc", "started by hand, whenever you need it"],
      ["gate", "an automatic check that blocks a change if scores drop"],
      ["drift", "real users slowly changing what they ask, so old test cases stop matching reality"],
      ["trace", "the record of one whole request: its inputs, tool calls and response"],
      ["session", "the whole conversation: all its traces together"],
      ["user simulator", "a model pretending to be a customer"],
      ["persona", "who the pretend customer is, and how they behave"],
      ["plan", "the brief you give that pretend customer"],
      ["turn limit", "the point at which you stop the conversation and call it a failure"],
      ["production", "the live system that real people use"],
      ["edge case", "an unusual input at the edge of what the agent was built for"],
      ["scenario generation", "a model expanding a few seed cases into hundreds of variations"],
      ["seed", "a starting example that a generator varies"],
      ["multi-turn", "spread over several back-and-forth turns"],
      ["model call", "one request to an AI model, which you pay for"],
    ],
    legend: [{ kind: "req", label: "a case, or a customer's message" }, { kind: "res", label: "a score, or the agent's reply" }],
    goals: [
      { text: "What offline evaluation and online monitoring each answer", step: 1 },
      { text: "Which runs land where, and why it is about who chose the inputs", step: 2 },
      { text: "What each side is blind to, and what each costs", step: 3 },
      { text: "How a simulated customer makes test cases before launch", step: 6 },
      { text: "Where test cases come from, and why you need all four sources", step: 8 },
    ],
    steps: [
      {
        short: "Two places", chapter: "concept", title: "Two questions, asked in two places",
        body: ["<b>Offline</b>, the agent answers a set of cases you chose, and you ask: did this change help?", "<b>Online</b>, it serves real people and you score a sample, asking: is it still any good out there? <b>Neither replaces the other.</b>"],
        table: { head: ["", "Offline", "Online"], rows: [["Inputs", "a set you curated", "whatever real users sent"], ["Runs", "on demand, or on a schedule", "all the time, on a sample"], ["Answers", "did this change help?", "is quality holding up?"]] },
        scene: {
          ents: { offline, online, agent, caseset: caseset(12), users: users("blue") },
          links: { ca: L("caseset", "agent", { heads: "both" }), ua: L("users", "agent", { heads: "both" }) },
          flows: [runs, live],
        },
      },
      {
        short: "Triggers", chapter: "how", title: "Three ways a run starts, two places it lands",
        body: ["<b>Ad-hoc</b>: you run the cases while developing. <b>Scheduled</b>: a gate runs them on every code change. <b>Continuous</b>: real traffic, all day.", "Two of the three land offline. What matters is not how a run started, but <b>who chose the inputs</b>: you, or the world."],
        table: { head: ["Trigger", "When", "Lands"], rows: [["Ad-hoc", "while you are developing", "offline"], ["Scheduled", "a gate on every code change", "offline"], ["Continuous", "live production traffic", "online"]] },
        changes: ["+ You, running cases while developing", "+ A gate that runs them on each change"],
        focus: ["dev", "gate", "caseset", "users"],
        scene: (p) => { p.ents.dev = dev; p.ents.gate = gate;
          p.links.dc = L("dev", "caseset", { label: "ad-hoc", labelAt: 0.45 }); p.links.gc = L("gate", "caseset", { label: "scheduled", labelAt: 0.45 });
          p.links.ua.label = "continuous"; p.links.ua.labelAt = 0.55; return p; },
      },
      {
        short: "Blind spots", chapter: "tradeoff", title: "Each side is blind where the other can see",
        body: ["Real users <b>quietly change</b> what they ask. The case set does not, so the suite still passes. Offline is blind to whatever the set lacks, and that is where <b>drift</b> lives.", "Online sees the change, but only once it has happened, and it cannot tell you <b>why</b>."],
        table: { head: ["", "Offline", "Online"], rows: [["Blind to", "anything the case set does not contain", "anything that has not happened yet, and why"], ["Main cost", "building and keeping the case set", "grading: every scored trace is a model call you pay for"]] },
        changes: ["~ Real users: what they ask has drifted", "+ The suite passes anyway"],
        focus: ["caseset", "users", "agent"],
        scene: (p) => { p.ents.users = users("orange", [{ text: "quietly changed", tone: "amber" }]); p.ents.caseset = caseset(12, [{ text: "suite passes", tone: "green" }]);
          delete p.links.dc.label; delete p.links.gc.label; return p; },
      },
      {
        short: "No users yet", chapter: "problem", title: "Before launch, there is no traffic to learn from",
        body: ["You need realistic conversations to test against, and you only get them once real people use the agent. Real people you would rather <b>not experiment on</b>.", "So you make the users up, on purpose. A <b>user simulator</b> is a model playing the customer, given a persona and a plan."],
        changes: ["- Real users: none before launch", "+ A user simulator, briefed by a plan"],
        focus: ["sim", "plan", "agent", "online"],
        scene: (p) => { delete p.ents.users; delete p.links.ua; p.flows = [runs]; p.ents.online = Object.assign({}, online, { label: "Online: nothing yet", labelAt: "back" });
          p.ents.caseset = caseset(12); p.ents.sim = sim; p.ents.plan = plan(4, "Plan"); p.ents.session = session(0, "amber");
          p.links.ps = L("plan", "sim"); p.links.sa = L("sim", "agent", { heads: "both" }); return p; },
      },
      {
        short: "Turn 1", chapter: "technique", title: "A specific plan: the pretend customer holds something back",
        body: ["The plan: a frustrated customer wants a refund. They <b>keep the order number back</b> unless asked, and get terse if the agent repeats itself.", "Turn 1: the simulator says it was charged twice, and withholds the number. The agent <b>asks for it</b> instead of guessing. That turn is one <b>trace</b>."],
        table: { head: ["The plan", "says"], rows: [["Persona", "a frustrated customer"], ["Goal", "a refund"], ["Behaviour", "keeps the order number back unless asked; terse if the agent repeats itself"], ["Stop", "refund confirmed, or three turns with no progress"]] },
        changes: ["~ Plan: specific", "+ Session: 1 trace"],
        focus: ["sim", "plan", "session", "agent"],
        scene: (p) => { p.ents.plan = plan(4, "Plan: specific", "green"); p.ents.session = session(1, "amber", [{ text: "1 trace" }]);
          p.flows = [talk("charged twice", "order ref?")]; return p; },
      },
      {
        short: "Session", chapter: "technique", title: "Three traces make one session you can grade",
        body: ["Turn 2: <i>It is A-4417.</i> The agent finds two charges of £64.00 on 14 August and refunds the duplicate. Turn 3: a curt repeat question, answered without re-explaining.", "The three traces make one <b>session</b>. It tests something specific, whether the agent asks rather than guesses, so its <b>grade means something</b>."],
        table: { head: ["Turn", "Simulated user", "Agent"], rows: [["1", "My payment went through twice and I want it sorted.", "Could you give me the order reference?"], ["2", "It is A-4417.", "I can see two charges of £64.00 on 14 August. I have refunded the duplicate."], ["3", "Fine. How long did you say?", "Three to five working days."]] },
        callout: { kind: "warn", text: "<b>The turn limit is not a detail.</b> Without one, a simulator and an agent will happily talk forever, both agreeable, and you pay for every turn." },
        changes: ["~ Session: 1 → 3 traces, closed", "+ A usable test case"],
        focus: ["sim", "session", "agent", "plan"],
        scene: (p) => { p.ents.session = session(3, "green", [{ text: "usable case", tone: "green" }]); p.flows = [talk("A-4417", "refunded")]; return p; },
      },
      {
        short: "Vague plan", chapter: "insight", title: "A vague plan: three turns of nothing",
        body: ["Swap the plan for <i>a customer who wants help</i>. Every reply is polite and reasonable, and three turns in, <b>nothing has been tested</b>.", "It will score well, add a green tick to your suite, and hide the failure it was meant to find. <b>The plan is the experiment.</b>"],
        pair: [{ title: "Specific plan", text: "tests whether the agent asks instead of guessing", tone: "green" }, { title: "Vague plan", text: "polite talk that proves nothing", tone: "red" }],
        changes: ["~ Plan: vague", "~ Session: 3 traces that test nothing"],
        focus: ["plan", "sim", "session"],
        scene: (p) => { p.ents.plan = plan(1, "Plan: vague", "slate"); p.ents.session = session(3, "slate", [{ text: "tests nothing", tone: "red" }]); p.flows = [talk("need help", "tell me more?")]; return p; },
      },
      {
        short: "Four sources", chapter: "solution", title: "Fill the case set from four sources",
        body: ["Production traces keep the suite honest about what really happens. Hand-written cases hold the line on failures you will not accept. Generated and simulated cases give the <b>volume</b> to spot small changes.", "Use <b>all four</b>, for different jobs."],
        table: { head: ["Source", "Gives you", "The catch"], rows: [["Production traces", "real inputs, real messiness", "needs a live system; only what already happened"], ["Hand-written", "the edge cases you worry about", "slow, and biased to what you thought of"], ["Scenario generation", "volume: a few seeds become hundreds", "variations of your seeds, not of reality"], ["User simulation", "whole multi-turn conversations", "the plan is the experiment"]] },
        callout: { kind: "warn", text: "A suite made only of generated cases drifts steadily away from reality, and reports excellent scores the whole way." },
        changes: ["+ Real users again, after launch", "~ Case set: coloured by where each case came from"],
        focus: ["caseset", "users", "dev", "gen", "session"],
        scene: (p) => { p.ents.online = online; p.ents.users = users("blue"); p.ents.gen = gen; p.ents.caseset = caseset(SOURCES);
          p.ents.plan = plan(4, "Plan: specific", "green"); p.ents.session = session(3, "green");
          p.links.ua = L("users", "agent", { heads: "both" });
          p.links.uc = L("users", "caseset", { via: [[-7, -7]], label: "production traces", labelAt: 0.5, style: "dashed" });
          p.links.dc = L("dev", "caseset", { label: "hand-written", labelAt: 0.45 }); p.links.gc = L("gate", "caseset");
          p.links.xc = L("gen", "caseset", { label: "generated", labelAt: 0.7 }); p.links.sc = L("session", "caseset", { label: "simulated", labelAt: 0.5 });
          p.flows = [live, { route: ["uc"], kind: "write", rate: 0.5 }, { route: ["xc"], kind: "write", rate: 0.9 }, { route: ["sc"], kind: "write", rate: 0.35 }, { route: ["dc"], kind: "write", rate: 0.3 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["<b>Offline</b> scores cases you chose: did this change help? <b>Online</b> scores real traffic: is it still any good?", "Ad-hoc and scheduled runs land offline; continuous traffic lands online. What matters is <b>who chose the inputs</b>.", "Offline is blind to <b>drift</b>; online is blind to the future, and to why.", "Before launch, a <b>user simulator</b> makes whole sessions, and <b>the plan is the experiment</b>.", "Fill the case set from <b>all four sources</b>: generated cases alone drift away from reality."],
        frame: "all",
        scene: (p) => { p.flows.push(runs); return p; },
      },
    ],
  };
})();
