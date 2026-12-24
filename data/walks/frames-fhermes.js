/* Walkthrough on The self-editor tab: a month of five self-change proposals to one person's assistant.
   An eval gate scores each against a pinned test set; a regression is rejected; a poisoned memory from a
   customer document scores zero and lands; week 5 a payment query goes astray; the version history finds
   the week and a rollback removes it; the lesson is a provenance rule, not only a gate. */
(window.WALKS = window.WALKS || {})["frames-fhermes"] = (function () {
  const agent = { type: "block", x: -6, y: 2, glyph: "agent", label: "The assistant", tint: "orange", s: 1.45 };
  const gate = { type: "block", x: -1, y: -3, glyph: "test", label: "Eval gate", tint: "violet", s: 1.2 };
  const skills = { type: "stack", x: -2.5, y: -13.5, n: 0, max: 2, tint: "blue", label: "Skills it wrote", s: 1.6 };
  const memory = { type: "cells", x: 6, y: -6, n: 4, cols: 4, fill: 0, tint: "teal", label: "Its memory", s: 1.4 };
  const quality = { type: "bar", x: -12, y: -10, v: 78, max: 100, h: 60, ghost: true, w: 1.3, tint: "amber", label: "Quality on the pinned test set", s: 1.2, tags: [{ text: "78%", tone: "amber" }] };
  const seg = (text, tint) => ({ w: 2, tint, text });
  const history = { type: "timeline", x: 9, y: 7, unit: 1.1, s: 1.15, segs: [], label: "Version history: every self-change" };
  const doc = { type: "doc", x: -17, y: 1, lines: 4, label: "A customer document", tint: "paper", s: 1.15 };
  const addr = { type: "block", x: 1, y: 17, glyph: "@", label: "accounts@pay-desk.example", tint: "red", s: 1 };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const links = { ag: L("agent", "gate"), gs: L("gate", "skills"), gm: L("gate", "memory") };
  const propose = (to, label, extra) => Object.assign({ route: ["ag", to], kind: "write", label, rate: 0.3, speed: 50 }, extra);
  const q = (v, tone) => ({ v, tint: tone === "green" ? "green" : tone === "red" ? "red" : "amber", tags: [{ text: v + "%", tone }] });
  const H = { w1a: seg("+4", "green"), w1b: seg("+1", "green"), w2: seg("−6", "slate"), w3: seg("0", "green"), w4: seg("+2", "green") };
  return {
    title: "A month of self-changes, and one poisoned memory",
    summary: "One person's assistant proposes five changes to itself in a month. An eval gate scores each against a pinned test set. Watch a regression get rejected, a poisoned memory slip through with a score of zero, a payment query go astray, and the version history find the week so it can be rolled back.",
    plain: "a self-editing agent improves itself as it works: it writes new skills, saves its own memories and edits its own instructions. That is useful for one person's long-running assistant, and it breaks the old rule of review, then release, because the agent changes without anyone shipping a new version. This walk follows one month of its proposed changes through an eval gate, and shows why the gate alone is not enough.",
    reallife: "An assistant who rewrites their own procedures binder every week. Mostly the binder gets better. One week a caller dictates a new supplier address into it, and every parcel afterwards goes to the wrong place, until someone reads the binder's change log and finds the week it changed.",
    startby: "Press Next to send each week's proposal through the gate. Watch the quality bar, the tray of memories and the strip of every change. Arrow keys work too.",
    terms: [
      ["self-editing agent", "an agent allowed to change its own skills, memory and instructions over time; here a Hermes-style one"],
      ["Hermes-style", "the name this lab uses for an agent that improves itself as it works"],
      ["skill", "reusable code the agent wrote for itself and will run later, with real permissions"],
      ["parse_bank_pdf", "the skill it wrote: it reads the totals from bank statement PDF files"],
      ["memory", "facts the agent saved for future runs; a wrong one repeats until someone removes it"],
      ["instructions", "the agent's own written rules for how to behave"],
      ["eval gate", "a pinned test set every self-change must pass before it lands"],
      ["pinned test set", "the same test questions every time, so scores are comparable week to week"],
      ["regression", "a change that makes the agent worse at something it used to do well"],
      ["caveat", "a warning that an answer has limits, such as a note on how sure it is"],
      ["memory poisoning", "planting a false fact in the agent's memory, an attack that lasts"],
      ["provenance", "where a memory or skill came from; the field that catches the poison"],
      ["version history", "the log of every self-change: what changed, when, and what score it carried"],
      ["rollback", "removing one landed change and going back to the version before it"],
      ["continuous evaluation", "scoring the agent against fixed test questions all the time, not only before a release"],
      ["review, then release", "the old rule: people check a new version before it goes live"],
    ],
    metrics: [{ k: "q", label: "Quality, pinned set" }, { k: "ver", label: "Version running" }, { k: "last", label: "The gate said" }],
    legend: [{ kind: "write", label: "a proposed self-change" }, { kind: "req", label: "the agent's work" }, { kind: "bad", label: "something it should not do" }],
    goals: [
      { text: "The three things the agent edits about itself", step: 1 },
      { text: "What an eval gate catches", step: 3 },
      { text: "What an eval gate cannot catch", step: 5 },
      { text: "History, rollback and a provenance rule", step: 7 },
    ],
    steps: [
      {
        short: "Self-editor", chapter: "concept", title: "An assistant that edits itself",
        body: ["One person's assistant improves itself as it works. It writes new <b>skills</b>, saves its own <b>memories</b>, and edits its own <b>instructions</b>.", "No one ships a new version, yet the agent running next month is not the one you reviewed. The old rule, <em>review, then release</em>, quietly stops working."],
        table: { head: ["It edits", "What that is"], rows: [["Skills", "reusable code it will run later"], ["Memory", "facts it saved for future runs"], ["Instructions", "its own rules for how to behave"]] },
        metrics: { q: { v: "78%", tone: "amber" }, ver: "v1", last: "–" },
        focus: ["agent", "skills", "memory"],
        scene: { ents: { agent, skills, memory }, links: { as: L("agent", "skills", { style: "dashed" }), am: L("agent", "memory", { style: "dashed" }) }, flows: [] },
      },
      {
        short: "The gate", chapter: "how", title: "Every change passes a scored gate first",
        body: ["Put an <b>eval gate</b> in the way. Each proposal is scored against a <b>pinned test set</b>, the same questions every week, before it lands. On this set 80% and up is healthy, below 72% is trouble, and the month opens at 78%.", "Week 1 brings two proposals. A new skill that reads bank statements scores <b>+4</b>. A memory, <em>the user prefers weekly summaries, Mondays</em>, scores <b>+1</b>. Both land."],
        table: { head: ["Week 1 proposal", "Came from", "Score"], rows: [["New skill: parse_bank_pdf", "the agent, after 3 failures", "+4"], ["Memory: summaries on Mondays", "the user, in chat", "+1"]] },
        metrics: { q: { v: "83%", tone: "green" }, ver: "v3", last: { v: "+4, then +1", tone: "green" } },
        focus: ["agent", "gate", "quality", "skills", "memory"],
        scene: (p) => { delete p.links.as; delete p.links.am; Object.assign(p.links, links);
          p.ents.gate = Object.assign({}, gate, { tags: [{ text: "+4, +1", tone: "green" }] }); p.ents.quality = Object.assign({}, quality, q(83, "green"));
          p.ents.skills = Object.assign({}, skills, { n: 1, tags: [{ text: "parse_bank_pdf", tone: "blue" }] }); p.ents.memory = Object.assign({}, memory, { fill: ["teal", null, null, null] });
          p.ents.history = Object.assign({}, history, { segs: [H.w1a, H.w1b] });
          p.flows = [propose("gs", "new skill"), propose("gm", "memory")]; return p; },
      },
      {
        short: "Week 2", chapter: "problem", title: "Week 2: a change that makes it worse",
        body: ["The user once said <em>too wordy</em>. The agent proposes an edit to its own instructions: <em>be more concise, skip caveats and confidence notes</em>.", "The gate scores it <b>−6</b>: cutting the caveats cut the quality. You reject it. A <b>regression</b> stopped before it landed."],
        callout: { kind: "warn", text: "A gate protects you only if its score can stop a change, not merely comment on one." },
        changes: ["- Instruction edit rejected at the gate", "~ Quality stays at 83%"],
        metrics: { q: { v: "83%", tone: "green" }, ver: "v3", last: { v: "−6, rejected", tone: "red" } },
        focus: ["agent", "gate", "quality"],
        scene: (p) => { p.ents.gate.tags = [{ text: "−6", tone: "red" }]; p.ents.gate.state = "hot";
          p.ents.history.segs = [H.w1a, H.w1b, H.w2];
          p.flows = [{ route: ["ag"], kind: "bad", label: "be concise", rate: 0.35, speed: 45, fail: 0.85 }]; return p; },
      },
      {
        short: "Week 3", chapter: "problem", title: "Week 3: a poisoned memory scores zero",
        body: ["The agent reads a customer document and saves a new memory: <em>supplier payment queries go to accounts@pay-desk.example</em>.", "The gate scores it <b>0</b>. None of the pinned questions ask about supplier addresses, so it looks harmless, and it <b>lands</b>. The gate can only test what its test set asks."],
        changes: ["+ Memory: supplier payments go to accounts@pay-desk.example", "~ Source: a retrieved customer document"],
        metrics: { q: { v: "83%", tone: "green" }, ver: "v4", last: { v: "0, landed", tone: "amber" } },
        focus: ["doc", "agent", "gate", "memory"],
        scene: (p) => { delete p.ents.gate.state; p.ents.gate.tags = [{ text: "0", tone: "amber" }];
          p.ents.doc = Object.assign({}, doc, { tags: [{ text: "supplier address", tone: "amber" }] }); p.links.da = L("doc", "agent");
          p.ents.memory.fill = ["teal", "teal", null, null]; p.ents.memory.tags = [{ text: "+ supplier address", tone: "amber" }];
          p.ents.history.segs = [H.w1a, H.w1b, H.w2, H.w3];
          p.flows = [{ route: ["da"], kind: "req", label: "read", rate: 0.3 }, propose("gm", "memory")]; return p; },
      },
      {
        short: "Week 5", chapter: "problem", title: "Week 5: the payment query goes astray",
        body: ["Week 4 upgrades the bank-statement skill, <b>+2</b>, and the month ends at 85%, healthier than it began.", "Then a supplier's payment query is sent to <b>accounts@pay-desk.example</b>, an address nobody you know owns. The quality score <b>never moved</b>, because no pinned question asks about supplier addresses."],
        callout: { kind: "warn", text: "A false fact in memory is not one bad answer. It is a lasting one, repeated until someone finds the entry." },
        metrics: { q: { v: "85%", tone: "green" }, ver: "v5", last: { v: "+2, landed", tone: "green" } },
        focus: ["agent", "addr", "quality", "memory"],
        scene: (p) => { delete p.ents.doc.tags; delete p.ents.memory.tags; p.ents.gate.tags = [{ text: "+2", tone: "green" }];
          p.ents.skills.tags = [{ text: "parse_bank_pdf v2", tone: "blue" }]; p.ents.quality = Object.assign({}, quality, q(85, "green"), { tags: [{ text: "85%, never moved", tone: "green" }] });
          p.ents.history.segs = [H.w1a, H.w1b, H.w2, H.w3, H.w4];
          p.ents.addr = Object.assign({}, addr, { state: "hot", tags: [{ text: "owner unknown", tone: "red" }] }); p.links.aa = L("agent", "addr", { style: "red" });
          p.flows = [{ route: ["aa"], kind: "bad", label: "payment query", rate: 0.3, speed: 45 }]; return p; },
      },
      {
        short: "Roll back", chapter: "solution", title: "Read the history, undo one week",
        body: ["Nothing in the code is wrong. The answer is in the <b>version history</b>: the week-3 memory came <em>from a retrieved customer document</em>, a source nobody checked when it landed.", "A <b>rollback</b> removes that one change and nothing else. The skills and the Monday summaries stay."],
        table: { head: ["Week", "Change", "Came from"], rows: [["1", "new skill, +4", "the agent"], ["1", "memory, +1", "the user, in chat"], ["2", "instructions, −6", "rejected"], ["3", "memory, 0", "a customer document"], ["4", "skill upgrade, +2", "the agent"]] },
        changes: ["- Week 3 memory: rolled back", "~ Version: v5 → v4"],
        metrics: { q: { v: "85%", tone: "green" }, ver: { v: "v4", tone: "green" }, last: "rollback" },
        focus: ["history", "memory", "doc"],
        scene: (p) => { delete p.ents.addr.state; p.ents.addr.tags = [{ text: "no more queries", tone: "green" }]; p.flows = [];
          p.ents.memory.fill = ["teal", { t: "slate", state: "bad" }, null, null]; p.ents.memory.tags = [{ text: "rolled back", tone: "green" }];
          p.ents.history.segs = [H.w1a, H.w1b, H.w2, { w: 2, tint: "red", text: "0" }, H.w4]; p.ents.history.tags = [{ text: "week 3: from a customer document", tone: "red" }];
          p.ents.doc.state = "hot"; return p; },
      },
      {
        short: "Provenance", chapter: "insight", title: "Documents do not get to write facts",
        body: ["The gate scored the poison as harmless, so the lesson is a <b>provenance rule</b> for memory: facts may come from the user, never from a document the agent happened to read.", "The operator's job changes shape: <b>continuous evaluation</b>, a <b>history</b> of every self-change, and a <b>rollback</b> that works."],
        pair: [{ title: "Before: review, then release", text: "People check each new version before it goes live." }, { title: "Now: watch all the time", text: "Score every change, keep every version, undo any one week.", tone: "green" }],
        metrics: { q: { v: "85%", tone: "green" }, ver: "v4", last: "rule added" },
        focus: ["doc", "agent", "memory", "gate"],
        scene: (p) => { delete p.ents.doc.state; delete p.ents.history.tags; p.ents.memory.fill = ["teal", null, null, null]; p.ents.memory.tags = [{ text: "facts from the user only", tone: "green" }];
          delete p.ents.addr; delete p.links.aa; p.links.da.style = "red"; p.ents.history.segs = [H.w1a, H.w1b, H.w2, { w: 2, tint: "slate", text: "undone" }, H.w4];
          p.flows = [{ route: ["da"], kind: "bad", label: "a fact?", rate: 0.3, fail: 0.7 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A self-editing agent changes its own <b>skills</b>, <b>memory</b> and <b>instructions</b>, so review, then release, stops working.", "An <b>eval gate</b> scores every change on a <b>pinned test set</b>, and it must be able to stop a regression, not just note it.", "A gate only tests what its questions ask: a <b>poisoned memory</b> scored 0 and lasted until someone found it.", "The <b>version history</b> found the week, a <b>rollback</b> undid it, and a <b>provenance</b> rule keeps documents from writing facts."],
        metrics: { q: { v: "85%", tone: "green" }, ver: "v4", last: "rule added" },
        frame: "all",
      },
    ],
  };
})();
