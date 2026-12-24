/* Walkthrough on The map you drew tab: one support ticket walks a four-step graph you drew. The shared
   state fills one field per round, a checkpoint lands after every round, a crash resumes from the last
   copy, and two parallel branches collide on one field until a reducer merges them. */
(window.WALKS = window.WALKS || {})["frames-fgraph"] = (function () {
  /* the graph runs down the x axis (top left to bottom right on screen); the second branch hangs below it */
  const node = (x, y, label, extra) => Object.assign({ type: "block", x, y, label, glyph: "step", tint: "teal", s: 1.15 }, extra);
  const classify = node(-12, -6, "Classify", { glyph: "sort" });
  const lookup = node(-5, -6, "Invoice lookup", { glyph: "find" });
  const draft = node(2, -6, "Draft", { glyph: "write" });
  const gate = node(9, -6, "Policy gate", { glyph: "check" });
  const kb = node(6.5, 2.5, "KB search", { tint: "blue", glyph: "KB" });
  /* the run's things below the graph */
  const state = { type: "cells", x: 6, y: 12, n: 5, cols: 5, fill: 1, tint: "blue", label: "Shared state, 5 fields", s: 1.7 };
  const ckpt = { type: "stack", x: 13.5, y: 5.5, n: 0, max: 4, tint: "amber", label: "Checkpoints saved", s: 1.6 };
  const proc = { type: "rack", x: -2.5, y: 14.5, n: 3, lit: ["ok", "ok", "ok"], label: "Running process", s: 1.15 };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const links = {
    e1: L("classify", "lookup", { label: "billing?", labelAt: 0.5 }),
    e2: L("lookup", "draft"),
    e3: L("draft", "gate"),
  };
  const ticket = { route: ["e1", "e2", "e3"], kind: "req", label: "ticket 4417", rate: 0.3, speed: 55 };
  const fill = (n) => ["blue", "blue", "blue", "blue", "blue"].map((t, i) => (i < n ? t : null));
  const write = (from, label) => ({ route: [from], kind: "write", label, rate: 0.55 });
  const done = { text: "done", tone: "green" };
  return {
    title: "Follow the arrows, save every round, survive the crash",
    summary: "One support ticket walks a four-step graph you drew. Watch the shared state fill one field per round, a checkpoint land after every round, a crash resume from the last copy, and two parallel branches collide until a reducer merges them.",
    plain: "you draw the process as boxes and arrows, and the run must follow them. One shared folder of fields, the state, travels with the run: each step fills in only what it changed. After every round a copy is saved, so a crashed run picks up where it stopped. This walk sends one support ticket, a customer charged twice on invoice 4417, round a four-step graph, crashes it, resumes it, and then makes two branches write the same field.",
    reallife: "A board game played over several evenings. You photograph the board after every turn, so when the cat knocks it over you set it up from the last photo, not from the start. And if two players move the same piece in the same turn, the rules must say what happens, or the game stops.",
    startby: "Press Next to send the ticket round the graph. Watch the tray of fields fill one round at a time and the pile of saved copies grow, then crash the run. Arrow keys work too.",
    terms: [
      ["LangGraph", "the graph-first framework: you draw the steps as boxes and arrows, and every run follows them"],
      ["node", "one box in the graph: a step that reads the state and returns only the fields it changed"],
      ["edge", "an arrow between two nodes: what may follow what"],
      ["conditional edge", "a fork chosen by looking at the data, here whether the ticket is about billing"],
      ["state", "the one shared folder of fields that the whole run reads and writes"],
      ["field", "one named slot in the state, such as category or draft"],
      ["round (super-step)", "one turn of the run: the nodes due now execute, then their updates are merged into the state"],
      ["checkpoint", "a saved copy of the state after each round, written to storage, so a crashed run can resume"],
      ["process", "the program running the graph; whatever it holds only in memory is lost if it dies"],
      ["resume", "carry on a crashed run from its last checkpoint instead of starting again"],
      ["END node", "the finish line of the graph: once a run reaches END, the ticket is done"],
      ["classify", "the first node: it names the ticket's category, such as billing"],
      ["policy gate", "the last node: it checks the draft promises nothing beyond the refund policy"],
      ["KB", "knowledge base: the company's own file of written policies and past answers the agent can search"],
      ["parallel branches", "two nodes running in the same round"],
      ["reducer", "the merge rule for one field when several updates hit it in the same round"],
      ["append", "add to the end of a list, keeping what is already there"],
    ],
    metrics: [{ k: "round", label: "Round" }, { k: "ck", label: "Checkpoints saved" }, { k: "proc", label: "The process" }],
    legend: [{ kind: "req", label: "the ticket" }, { kind: "write", label: "a field written, or a copy saved" }, { kind: "bad", label: "an update refused" }],
    goals: [
      { text: "Nodes, edges, and a fork decided by the data", step: 1 },
      { text: "How the shared state grows one field at a time", step: 2 },
      { text: "Why a checkpoint after every round survives a crash", step: 5 },
      { text: "What a reducer does when two branches write one field", step: 8 },
    ],
    steps: [
      {
        short: "The map", chapter: "concept", title: "You draw the map before the first run",
        body: ["A customer writes in: <em>invoice 4417 charged me twice</em>. You have drawn the process in advance as four boxes and the arrows between them.", "Each box is a <b>node</b>, one step. Each arrow is an <b>edge</b>, what may follow. The fork marked <em>billing?</em> is a <b>conditional edge</b>: the data decides which way the run goes."],
        table: { head: ["Node", "Its job"], rows: [["Classify", "names the ticket's category"], ["Invoice lookup", "finds the charge"], ["Draft", "writes the reply"], ["Policy gate", "checks the reply promises nothing beyond policy"]] },
        metrics: { round: "0 of 4", ck: "0", proc: "running" },
        focus: ["classify", "lookup", "draft", "gate"],
        scene: { ents: { classify, lookup, draft, gate }, links, flows: [ticket] },
      },
      {
        short: "The state", chapter: "how", title: "One shared folder, one field at a time",
        body: ["One shared <b>state</b> travels with the run: five fields, and only the ticket is filled in. Every node reads the whole state and returns <b>only the fields it changed</b>.", "Round 1: Classify returns one field, <em>category: billing</em>. The framework merges that update into the state before the next round starts."],
        table: { head: ["Field", "Value"], rows: [["ticket", "invoice 4417 charged me twice"], ["category", "billing"], ["evidence", "empty"], ["draft", "empty"], ["approved", "empty"]] },
        metrics: { round: "1 of 4", ck: "0", proc: "running" },
        focus: ["classify", "state"],
        scene: (p) => { p.ents.state = Object.assign({}, state, { fill: fill(2), tags: [{ text: "category: billing", tone: "blue" }] });
          p.ents.classify.state = "lit"; p.links.w = L("classify", "state", { style: "dashed" }); p.flows = [write("w", "category")]; return p; },
      },
      {
        short: "Checkpoint", chapter: "how", title: "A saved copy after every round",
        body: ["After every round the framework writes a <b>checkpoint</b>: a copy of the whole state, saved to storage. Round 1 left the first copy.", "Round 2: Invoice lookup adds the <em>evidence</em>, the £42 charged twice. The state now has three fields, and a second copy lands on the pile."],
        changes: ["+ evidence: invoice 4417, £42 charged twice", "+ Checkpoint 2 saved to storage"],
        metrics: { round: "2 of 4", ck: { v: "2", tone: "green" }, proc: "running" },
        focus: ["lookup", "state", "ckpt"],
        scene: (p) => { delete p.ents.classify.state; p.ents.classify.tags = [done];
          p.ents.lookup.state = "lit"; p.ents.state.fill = fill(3); p.ents.state.tags = [{ text: "evidence: £42 twice", tone: "blue" }];
          p.ents.ckpt = Object.assign({}, ckpt, { n: 2 });
          p.links.w = L("lookup", "state", { style: "dashed" }); p.links.c = L("state", "ckpt", { style: "dashed" });
          p.flows = [write("w", "evidence"), write("c", "copy 2")]; return p; },
      },
      {
        short: "Crash", chapter: "problem", title: "The process dies after round 2",
        body: ["The machine running the graph falls over. Everything the <b>process</b> held in memory is gone, so the tray of fields is empty.", "The two checkpoints are not gone. They were written to <b>storage</b> as the run went, one per round."],
        callout: { kind: "warn", text: "Without checkpoints, this customer starts again from the first box, and so does every other ticket that was mid-run." },
        changes: ["- The fields held in memory", "~ Running process: running → dead", "~ Checkpoints: still 2, safe in storage"],
        metrics: { round: "stopped at 2", ck: { v: "2", tone: "green" }, proc: { v: "dead", tone: "red" } },
        focus: ["proc", "state", "ckpt"],
        scene: (p) => { delete p.ents.lookup.state; p.ents.lookup.tags = [done];
          p.ents.proc = Object.assign({}, proc, { lit: ["off", "off", "off"], state: "dead", tags: [{ text: "crashed", tone: "red" }] });
          p.ents.state.fill = fill(0); p.ents.state.tags = [{ text: "memory: gone", tone: "red" }];
          p.ents.ckpt.tags = [{ text: "storage: safe", tone: "green" }];
          delete p.links.w; delete p.links.c; p.flows = []; return p; },
      },
      {
        short: "Resume", chapter: "solution", title: "Resume from the last copy, not the first box",
        body: ["A new process reads <b>checkpoint 2</b>. The ticket, the category and the evidence are back in the tray, because they lived in the saved state, not in the process.", "The run <b>resumes</b> at Draft, the next box on the map. Round 3 writes the reply, and copy 3 lands on the pile."],
        table: { head: ["Field", "Where it came from"], rows: [["ticket", "checkpoint 2"], ["category", "checkpoint 2"], ["evidence", "checkpoint 2"], ["draft", "round 3, just now"]] },
        metrics: { round: "3 of 4", ck: { v: "3", tone: "green" }, proc: { v: "resumed", tone: "green" } },
        focus: ["ckpt", "state", "draft", "proc"],
        scene: (p) => { p.ents.proc = Object.assign({}, proc, { tags: [{ text: "resumed", tone: "green" }] });
          p.ents.state.fill = fill(4); p.ents.state.tags = [{ text: "draft: refund £42", tone: "blue" }];
          p.ents.ckpt.n = 3; delete p.ents.ckpt.tags; p.ents.draft.state = "lit";
          p.links.r = L("ckpt", "state", { style: "dashed" }); p.links.w = L("draft", "state", { style: "dashed" });
          p.flows = [{ route: ["r"], kind: "write", label: "copy 2", rate: 0.45 }, write("w", "draft")]; return p; },
      },
      {
        short: "END", chapter: "insight", title: "Four rounds, four copies, and the wait that does not matter",
        body: ["Round 4: the Policy gate approves the draft, because it promises nothing beyond policy. The run reaches END with all five fields filled and <b>four checkpoints</b> on the pile.", "Because every round leaves a copy, a pause costs nothing. A sign-off that takes three days is just <b>a long gap between checkpoints</b>."],
        callout: { kind: "idea", text: "This is the feature that sells the graph to anyone running long or regulated processes: a crash or a wait never sends a case back to the start." },
        metrics: { round: { v: "4 of 4", tone: "green" }, ck: { v: "4", tone: "green" }, proc: "finished" },
        focus: ["gate", "state", "ckpt"],
        scene: (p) => { delete p.ents.draft.state; p.ents.draft.tags = [done]; p.ents.gate.state = "lit"; p.ents.gate.tags = [{ text: "END reached", tone: "green" }, { text: "approved", tone: "green" }];
          p.ents.state.fill = fill(5); p.ents.state.tags = [{ text: "all 5 fields filled", tone: "green" }]; p.ents.ckpt.n = 4;
          delete p.links.r; p.links.w = L("gate", "state", { style: "dashed" }); p.links.c = L("state", "ckpt", { style: "dashed" });
          p.flows = [write("w", "approved"), write("c", "copy 4")]; return p; },
      },
      {
        short: "Collision", chapter: "problem", title: "Two branches write the same field",
        body: ["Run the ticket again, now with a second branch: <b>KB search</b> looks up the refund policy in the same round as Invoice lookup. Both return an update to <em>evidence</em>.", "Two updates, one field, one round. LangGraph refuses to guess whose wins and <b>stops with an error</b>, because silently dropping one would be worse."],
        pair: [{ title: "Invoice lookup returns", text: "evidence: invoice 4417, £42 charged twice" }, { title: "KB search returns", text: "evidence: policy file, duplicate-charge refund policy" }],
        metrics: { round: "2 of 4", ck: "1", proc: { v: "error", tone: "red" } },
        focus: ["lookup", "kb", "state", "proc"],
        scene: (p) => { for (const k of ["classify", "lookup", "draft", "gate"]) { delete p.ents[k].tags; delete p.ents[k].state; }
          p.ents.classify.tags = [done]; p.ents.lookup.state = "lit"; p.ents.kb = Object.assign({}, kb, { state: "lit" });
          p.ents.state.fill = ["blue", "blue", { t: "red", state: "bad" }, null, null]; p.ents.state.tags = [{ text: "evidence: two updates", tone: "red" }];
          p.ents.ckpt.n = 1; p.ents.proc = Object.assign({}, proc, { lit: ["bad", "bad", "bad"], tags: [{ text: "error", tone: "red" }] });
          p.links.k1 = L("classify", "kb"); p.links.k2 = L("kb", "draft");
          p.links.w = L("lookup", "state", { style: "red" }); p.links.w2 = L("kb", "state", { style: "red" }); delete p.links.c;
          p.flows = [{ route: ["w"], kind: "write", label: "evidence", rate: 0.4, fail: 0.85 }, { route: ["w2"], kind: "write", label: "evidence", rate: 0.4, fail: 0.85 }]; return p; },
      },
      {
        short: "Reducer", chapter: "solution", title: "Declare a merge rule, and parallel work is legal",
        body: ["The fix is not to avoid parallel work. It is to give the <em>evidence</em> field a <b>reducer</b>: a merge rule for when several updates hit it in one round.", "With an <b>append</b> reducer, both updates join the evidence list. The round completes, copy 2 is saved, and the run goes on to Draft."],
        table: { head: ["evidence list", "Added by"], rows: [["invoice 4417: £42 charged twice", "Invoice lookup"], ["policy file: duplicate-charge refund policy", "KB search"]] },
        changes: ["+ evidence field: append reducer", "~ evidence: two updates, both kept"],
        metrics: { round: "2 of 4", ck: { v: "2", tone: "green" }, proc: { v: "running", tone: "green" } },
        focus: ["lookup", "kb", "state", "ckpt"],
        scene: (p) => { p.ents.state.fill = ["blue", "blue", { t: "green", state: "good" }, null, null]; p.ents.state.tags = [{ text: "evidence: 2 entries", tone: "green" }, { text: "rule: append", tone: "blue" }];
          p.ents.ckpt.n = 2; p.ents.proc = Object.assign({}, proc, { tags: [{ text: "running", tone: "green" }] });
          p.links.w.style = "green"; p.links.w2.style = "green"; p.links.c = L("state", "ckpt", { style: "dashed" });
          p.flows = [write("w", "evidence"), write("w2", "evidence"), write("c", "copy 2")]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["You draw the map: <b>nodes</b> are steps, <b>edges</b> say what follows, a <b>conditional edge</b> lets the data pick the fork.", "One shared <b>state</b> travels with the run; each node returns only the fields it changed.", "A <b>checkpoint</b> after every round means a crash <b>resumes</b> from the last copy, and a three-day wait is just a gap.", "Two branches writing one field in one round is an <b>error</b>, until that field has a <b>reducer</b> such as append."],
        metrics: { round: { v: "4 of 4", tone: "green" }, ck: { v: "4", tone: "green" }, proc: "finished" },
        frame: "all",
        scene: (p) => { delete p.ents.lookup.state; delete p.ents.kb.state; p.ents.lookup.tags = [done]; p.ents.kb.tags = [done]; p.ents.draft.tags = [done]; p.ents.gate.tags = [done];
          p.ents.state.fill = ["blue", "blue", "green", "blue", "blue"]; p.ents.state.tags = [{ text: "all 5 fields", tone: "green" }]; p.ents.ckpt.n = 4;
          delete p.ents.proc.tags; p.links.w.style = "dashed"; p.links.w2.style = "dashed"; p.flows = [ticket]; return p; },
      },
    ],
  };
})();
