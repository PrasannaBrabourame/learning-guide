/* Walkthrough on the One turn, dissected tab: one question to the incident researcher, followed step by step.
   Processors prepare the request, the model asks for a tool, the tool's change waits as a pending delta until its
   event is appended to the session log, a crash at that moment loses it, and the turn resumes from the log. */
(window.WALKS = window.WALKS || {})["fde1-fturn"] = (function () {
  const user = { type: "person", x: -15, y: 6, label: "An engineer", tint: "sand", s: 1.2 };
  const runner = { type: "rack", x: -10, y: 1, n: 3, lit: ["ok", "ok", "ok"], label: "Runner", tint: "teal", s: 1.15 };
  const proc = { type: "cells", x: -6, y: -7, n: 9, cols: 9, fill: 0, glyphs: ["1", "2", "3", "4", "5", "6", "7", "8", "9"], label: "Request processors", tint: "blue" };
  const model = { type: "chip", x: 2, y: -10, glyph: "model", label: "Model", tint: "violet", s: 1.2 };
  const tool = { type: "block", x: 12, y: -6, glyph: "tool", label: "Bug search tool", tint: "orange", s: 0.95 };
  const pending = { type: "doc", x: 11, y: 3, lines: 2, label: "Pending change", tint: "amber", tags: [{ text: "last_bug = BUG-1001", tone: "amber" }] };
  const log = { type: "doc", x: 4, y: 9, pile: 1, lines: 4, label: "Session log", s: 1.4 };
  const scopes = { type: "layers", x: -6, y: 17, s: 0.95, tags: [{ text: "wider: seen by more, kept longer", tone: "muted" }], items: [
    { text: "temp:", tint: "rose" }, { text: "plain key", tint: "amber" }, { text: "user:", tint: "blue" }, { text: "app:", tint: "teal" },
  ] };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const links = {
    q: L("user", "runner"), rp: L("runner", "proc"), pm: L("proc", "model"), mt: L("model", "tool"),
    rl: L("runner", "log", { style: "dashed" }),
  };
  const ev = (label) => ({ route: ["rl"], kind: "write", label: label || "event", rate: 0.4, speed: 40 });
  const page = (n, extra) => Object.assign({}, log, { pile: n, tags: [{ text: n + (n === 1 ? " event" : " events"), tone: "muted" }] }, extra || {});
  return {
    title: "One turn: many small steps, and one log",
    summary: "An engineer asks the incident researcher one question. Watch the runner open the turn, nine processors prepare the request, the model ask for a tool, and the tool's change wait until its event is written to the log; then crash at the worst moment and resume from the log.",
    plain: "a turn is one message from the user and the agent's whole reply to it, and it is not one model call. A runner opens the turn, a row of small processors prepares the request, the model is called, and if it asks for a tool, the tool runs and the loop goes round again. Every step is written down as an event in the session log, and a change only becomes real when its event is added to the log. This walk follows one turn of the incident researcher, crashes it at the worst moment, and resumes it from the log.",
    reallife: "A bank teller with a ledger. Every action goes into the ledger before the next one starts. When the power cuts, what is in the ledger stands and what was only in the teller's head is gone. The morning resumes from the last line, and the one action never written down is done again.",
    startby: "Press Next to send the engineer's question. Watch the processors light up, the log grow by one page for each event, and the pending change beside the tool. Arrow keys work too.",
    terms: [
      ["tool call", "the model asking a tool to do something, then waiting for the result"],
      ["tool result", "what a tool sends back into the model's context"],
      ["turn", "one message from the user and the agent's whole reply to it"],
      ["runner", "the always-on process that runs each turn and writes down every event"],
      ["app", "the root agent, the top agent the user talks to, plus its plugins: the unit the runner runs"],
      ["plugin", "add-on code applied to every agent in the app, instead of to one"],
      ["event", "one recorded thing that happened in a turn, with any changes to state attached"],
      ["session log", "the list of a conversation's events in order; it only ever grows"],
      ["processor", "one small step, in a fixed order, that prepares the request to the model or handles its reply"],
      ["compaction", "shrinking old history so the request to the model stays small"],
      ["context cache", "a processor that reuses the parts of a request that repeat from call to call"],
      ["model call", "sending the prepared request to the model and getting its reply"],
      ["find_similar_bugs", "the tool that searches the bug database for past bugs like this one"],
      ["callback", "code of yours that runs at a fixed point, such as just before a tool runs, and can stop it"],
      ["state", "the values an agent keeps between steps, such as the last bug it found"],
      ["state delta", "a note of a change to state, carried on an event and applied only when the event is added to the log"],
      ["append", "add an event to the end of the session log: the moment its changes become real"],
      ["idempotent", "safe to run twice: the second run gives the same result and does no extra harm"],
      ["loop", "prepare the request, call the model, run any tool it asks for, and go round again until the answer is final"],
      ["final", "the mark the model puts on an answer to say it is done, which ends the loop"],
      ["scope", "who a stored value belongs to and how long it lives"],
      ["plain key", "a stored value with no prefix: it lives for this session only"],
      ["user: app: temp:", "prefixes on a key: this user across sessions; everyone; this turn only, never stored"],
      ["workflow runtime", "the engine an agent switches to once it has sub-agents or a graph; it schedules each step and saves each event before handing it on"],
      ["sub-agent", "a specialist agent the main agent can hand the conversation to"],
      ["transfer", "handing the conversation to a sub-agent, picked from a fixed list of names"],
      ["OAuth token", "a pass that lets an app act for a person without knowing their password"],
      ["session state", "values the agent keeps for the length of one conversation"],
    ],
    metrics: [{ k: "calls", label: "Model calls" }, { k: "events", label: "Events in the log" }, { k: "bug", label: "last_bug in the session" }],
    legend: [{ kind: "req", label: "a request" }, { kind: "msg", label: "a tool call" }, { kind: "write", label: "an event written down" }, { kind: "res", label: "the answer" }],
    goals: [
      { text: "What runs between pressing enter and the answer", step: 3 },
      { text: "Why a change only counts once its event is in the log", step: 4 },
      { text: "What survives a crash, and why tools must be safe to repeat", step: 6 },
      { text: "The four scopes, and where a secret belongs", step: 8 },
    ],
    steps: [
      {
        short: "Enter", chapter: "concept", title: "Enter is pressed: one turn begins",
        body: ["An engineer asks the incident researcher: <i>our worker leaks memory after the upgrade</i>. Everything from this message to the agent's whole reply is one <b>turn</b>, and a turn is not one model call.", "The <b>runner</b>, an always-on process, opens the turn for this user and this session. Its first act is to write the message down as an <b>event</b>: page one of the session log."],
        table: { head: ["The runner", "What it is"], rows: [["Runs", "the app: the root agent plus its plugins"], ["Opens", "this user's turn, in this session"], ["Produces", "a stream of events to watch, store and replay"]] },
        metrics: { calls: 0, events: 1, bug: "not set" },
        focus: ["user", "runner", "log"],
        scene: { ents: { user, runner, proc, model, log: page(1) }, links: { q: links.q, rp: links.rp, pm: links.pm, rl: links.rl }, flows: [{ route: ["q"], kind: "req", label: "question", rate: 0.35, speed: 45 }, ev()] },
      },
      {
        short: "Prepare", chapter: "how", title: "Nine processors prepare the request",
        body: ["Before the model sees anything, a row of small <b>processors</b> runs in a fixed order: basic, auth, instructions, identity, contents (the history), compaction (shrinking old history), context cache, planning, code execution.", "Each is a named, ordered place to add behaviour. With sub-agents or a graph, the <b>workflow runtime</b> adds one more, transfer, which lists the only agents the model may hand the conversation to."],
        callout: { kind: "idea", text: "A turn is a loop of small, named steps around the model. Each step is a place to add a control." },
        changes: ["+ Nine request processors run, in order"],
        metrics: { calls: 0, events: 1, bug: "not set" },
        focus: ["runner", "proc"],
        scene: (s) => { s.ents.proc = Object.assign({}, proc, { fill: 9, tags: [{ text: "9 steps, in a fixed order", tone: "blue", dy: -14 }] }); s.flows = [{ route: ["rp"], kind: "req", label: "message", rate: 0.4, speed: 40 }]; return s; },
      },
      {
        short: "Model call", chapter: "how", title: "One model call, and it asks for a tool",
        body: ["The prepared request goes to the <b>model</b>, exactly once each time round the loop. The model does not answer yet. It asks for a tool: <code>find_similar_bugs(\"worker memory leak\")</code>.", "Response processors run on the way back, and a before-tool <b>callback</b> could still block the call. It does not, so the request is written down: page two of the log."],
        changes: ["+ Model call 1", "+ Event 2: the model asks for find_similar_bugs"],
        metrics: { calls: 1, events: 2, bug: "not set" },
        focus: ["proc", "model", "tool", "runner", "log"],
        scene: (s) => { delete s.ents.proc.tags; s.ents.tool = tool; s.links.mt = links.mt; s.ents.log = page(2);
          s.flows = [{ route: ["pm"], kind: "req", label: "request", rate: 0.4, speed: 45 }, { route: ["mt"], kind: "msg", label: "find_similar_bugs", rate: 0.3, speed: 40 }, ev()]; return s; },
      },
      {
        short: "Pending", chapter: "problem", title: "The tool runs, but its change is not real yet",
        body: ["The tool searches the bug database, finds BUG-1001 and writes <code>last_bug = BUG-1001</code>. That write does not change state. It is a <b>state delta</b>: a note of the change, riding on an event that has not been added to the log yet.", "This is the <b>dangerous moment</b>. The work has happened, but the session does not know."],
        callout: { kind: "warn", text: "Between the tool finishing and its event being appended, the change exists only in memory. A crash now loses it." },
        changes: ["+ Pending delta: last_bug = BUG-1001", "~ Session state: still no last_bug"],
        metrics: { calls: 1, events: 2, bug: { v: "pending", tone: "amber" } },
        focus: ["tool", "pending", "log"],
        scene: (s) => { s.ents.pending = pending; s.links.tp = L("tool", "pending", { style: "dashed" }); s.ents.tool = Object.assign({}, tool, { state: "lit", tags: [{ text: "found BUG-1001", tone: "orange" }] });
          s.flows = [{ route: ["tp"], kind: "write", label: "delta", rate: 0.4, speed: 35 }]; return s; },
      },
      {
        short: "Crash", chapter: "problem", title: "Crash at the worst moment",
        body: ["The power cuts now. The runner stops. The pending delta was never appended, so it is <b>gone</b>: the session knows nothing about that search.", "Everything already in the log <b>survives</b> untouched: the question and the model's request for the tool. Two events, exactly as they were."],
        pair: [{ title: "In the log: kept", text: "Event 1, the question. Event 2, the call to find_similar_bugs.", tone: "green" }, { title: "Never appended: lost", text: "The delta last_bug = BUG-1001, still waiting beside the tool.", tone: "red" }],
        metrics: { calls: 1, events: 2, bug: { v: "lost", tone: "red" } },
        focus: ["runner", "pending", "log", "tool"],
        scene: (s) => { s.ents.runner = Object.assign({}, runner, { lit: ["bad", "off", "off"], state: "hot", tags: [{ text: "crashed", tone: "red" }] });
          s.ents.pending = Object.assign({}, pending, { state: "dead", tags: [{ text: "lost", tone: "red" }] }); s.ents.tool = tool;
          s.ents.log = page(2, { tags: [{ text: "2 events survive", tone: "green" }] }); s.flows = []; return s; },
      },
      {
        short: "Resume", chapter: "solution", title: "Resume from the log, and run the tool again",
        body: ["On restart the runner reads the log, not its memory. It finds the first step with no event, the tool call, and starts there. Nothing before it runs again.", "So the tool runs a <b>second time</b>, which is safe only because a search is <b>idempotent</b>: running it twice does no extra harm. This time its event, delta and all, is appended. Now, and only now, last_bug exists."],
        callout: { kind: "tip", text: "Make every tool safe to repeat. Resuming from the log means the step that was lost runs again." },
        changes: ["~ Runner restarted, reading the log", "+ The tool runs again", "+ Event 3: the result, carrying last_bug = BUG-1001"],
        metrics: { calls: 1, events: 3, bug: { v: "BUG-1001", tone: "green" } },
        focus: ["log", "runner", "tool"],
        scene: (s) => { delete s.ents.pending; delete s.links.tp; s.ents.runner = runner;
          s.ents.tool = Object.assign({}, tool, { tags: [{ text: "run again", tone: "orange" }] });
          s.ents.log = page(3, { tags: [{ text: "3 events", tone: "muted" }, { text: "last_bug = BUG-1001", tone: "green" }] });
          s.links.tl = L("tool", "log", { style: "dashed", via: [[11, 3]], label: "appended this time", labelAt: 0.3 });
          s.flows = [{ route: ["rl"], kind: "ping", label: "read the log", rate: 0.35, speed: 40, reverse: true }, { route: ["tl"], kind: "write", label: "event 3", rate: 0.35, speed: 40 }]; return s; },
      },
      {
        short: "Final", chapter: "how", title: "Round the loop to a final answer",
        body: ["The <b>loop</b> goes round: the processors run again, now with the tool result in the history, and the model is called a second time. This time it marks its answer <b>final</b>, so the loop stops.", "The answer, citing BUG-1001, is appended as event four and streams back to the engineer."],
        table: { head: ["Event", "What it records"], rows: [["1", "the engineer's question"], ["2", "the model asks for find_similar_bugs"], ["3", "the result, with last_bug = BUG-1001"], ["4", "the final answer, citing BUG-1001"]] },
        callout: { kind: "idea", text: "The session is the log. Every change is an event, so a turn can be audited, replayed and resumed, and nothing is ever half applied." },
        metrics: { calls: 2, events: 4, bug: { v: "BUG-1001", tone: "green" } },
        scene: (s) => { delete s.links.tl; s.ents.tool = tool; s.ents.log = page(4, { tags: [{ text: "4 events", tone: "muted" }] });
          s.ents.proc = Object.assign({}, proc, { fill: 9, tint: "teal", tags: [{ text: "round 2, with the tool result", tone: "blue", dy: -14 }] });
          s.ents.model = Object.assign({}, model, { tags: [{ text: "call 2: final", tone: "violet" }] });
          s.flows = [{ route: ["pm"], kind: "req", label: "request", rate: 0.35, speed: 45 }, { route: ["q"], kind: "res", label: "answer: BUG-1001", rate: 0.3, speed: 40, reverse: true }, ev("event 4")]; return s; },
      },
      {
        short: "Scopes", chapter: "technique", title: "Four scopes: who sees a value, and for how long",
        body: ["Every value the agent keeps has a <b>scope</b>. A plain key lives in this session. <code>user:</code> follows this user across sessions. <code>app:</code> is shared by everyone. <code>temp:</code> lasts this turn only and is never stored, which is where a <b>secret</b> belongs.", "Ask two questions of each value: who else may ever see it, and should it exist after this turn?"],
        table: { head: ["Value", "Scope"], rows: [["An OAuth token for one tool call", "temp:"], ["The last bug id the search found", "plain key"], ["The engineer's preferred language", "user:"], ["The model name for the whole app", "app:"]] },
        metrics: { calls: 2, events: 4, bug: { v: "BUG-1001", tone: "green" } },
        focus: ["scopes", "log"],
        scene: (s) => { delete s.ents.model.tags; delete s.ents.proc.tags; s.ents.scopes = scopes; s.ents.log = page(4, { tags: [{ text: "last_bug: plain key", tone: "amber" }] }); s.flows = []; return s; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A <b>turn</b> is one message and the whole reply: a loop of small steps, not one model call.", "The <b>runner</b> opens it, nine <b>processors</b> prepare each model call, and a tool request sends the loop round again until the answer is <b>final</b>.", "<b>The session is the log.</b> A tool's change is a delta that becomes real only when its event is appended.", "After a <b>crash</b>, the turn resumes from the log and the lost step runs again, so tools must be <b>idempotent</b>.", "Four <b>scopes</b>: a plain key for the session, user:, app:, and temp: for secrets."],
        metrics: { calls: 2, events: 4, bug: { v: "BUG-1001", tone: "green" } },
        frame: "all",
        scene: (s) => { delete s.ents.scopes.tags; s.flows = [{ route: ["q"], kind: "req", label: "question", rate: 0.25, speed: 45 }, { route: ["pm"], kind: "req", rate: 0.3 }]; return s; },
      },
    ],
  };
})();
