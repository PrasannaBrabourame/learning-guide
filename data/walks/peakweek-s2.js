/* Walkthrough on the S2 tab: the agent leaves the laptop. A tested wrapper first, a ten-second smoke
   test instead of three failed deploys, one deploy, then the two kinds of memory and the sandbox it carries. */
(window.WALKS = window.WALKS || {})["peakweek-s2"] = (function () {
  const laptop = { type: "zone", x: -13, y: 2, w: 14, d: 19, label: "Your laptop", labelAt: "back", tint: "blue" };
  const cloud = { type: "zone", x: 2, y: -10, w: 21, d: 23, label: "Agent Runtime, in the cloud", labelAt: "back", tint: "teal" };
  const cust = { type: "person", x: -9, y: -5, s: 1.3, label: "Customer" };
  const agent = { type: "block", x: -5, y: 7, s: 1.3, glyph: "agent", tint: "orange", label: "The agent's code" };
  const stub = { type: "doc", x: -6, y: 17, lines: 4, tint: "rose", s: 1.1, label: "Generated stub" };
  const wrapper = { type: "doc", x: -6, y: 17, lines: 6, tint: "green", s: 1.2, label: "Tested wrapper" };
  const runtime = { type: "rack", x: 5, y: -4, n: 3, s: 1.35, tint: "teal", label: "Agent Runtime", lit: ["off", "off", "off"] };
  const session = { type: "cells", x: 9, y: 4, n: 3, cols: 3, s: 1.4, tint: "amber", fill: 0, label: "Session state" };
  const memory = { type: "db", x: 12, y: -6, s: 1.1, tint: "violet", label: "Memory Bank" };
  const sandbox = { type: "chip", x: 19, y: 1, s: 1.2, glyph: "Python", label: "Code sandbox" };
  /* what check_depot_status returned: 4 cancelled, 4 delayed by 45, 30, 15 and 15 minutes */
  const rows = { type: "cells", x: 15, y: 9, n: 8, cols: 8, s: 1.4, label: "What the feed returned: 8 runs",
    fill: ["red", "red", "amber", "amber", "amber", "amber", "red", "red"], glyphs: ["x", "x", "45", "30", "15", "15", "x", "x"] };
  const clock = { type: "timeline", x: 7, y: 19, unit: 2.2, s: 1.1, label: "Deploys, 8 minutes each" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const base = { ents: { laptop, cloud, cust, agent, stub, runtime }, links: { ship: L("agent", "runtime", { style: "dashed", label: "one deploy, at the end", labelAt: 0.5 }) }, flows: [] };
  return {
    title: "Every change first, one deploy, and an agent that remembers",
    summary: "The agent leaves your laptop for Agent Runtime. Paste in a tested wrapper and catch the bugs with a ten-second smoke test, not three failed deploys. Deploy once, then see what it carries: memory within a chat, memory across chats, and a sandbox for sums.",
    plain: "S2 moves the agent from your laptop to a managed cloud service. It adds three things it could not have locally: memory within one conversation, memory across conversations, and a sandbox to do sums in. The order is the decision that matters: make every change, prove it with a quick local test, and spend one deploy at the end. A deploy takes minutes; a local test takes seconds.",
    reallife: "Moving a market stall into a shop. Before moving day you swap the wobbly folding table for a proper counter. You also test the card reader at home, because finding it broken on opening morning costs the whole morning. The shop gives you two things the stall never had: a regulars' book that remembers customers from last month, and a till that does the sums.",
    startby: "Press Next to swap in the wrapper, then watch the strip of deploys shrink when the smoke test comes first. After the deploy, watch the session tray and the Memory Bank. Arrow keys work too.",
    terms: [
      ["Agent Runtime", "a managed cloud service that runs the agent at a web address and adds or removes copies as demand changes, down to none when idle"],
      ["managed service", "a cloud service where the provider runs the servers, so you do not"],
      ["deploy", "put the agent on a cloud service so it runs without your laptop"],
      ["entry point", "the file the cloud service starts when it runs the agent"],
      ["stub", "the bare entry point the scaffold generates; it crashes on the deployed runtime"],
      ["wrapper", "a small file of tested code around the agent that fixes what the generated version gets wrong"],
      ["region", "one named area of the cloud's data centres, such as us-east1"],
      ["global default", "a setting left at the cloud's general value instead of a named region"],
      ["session", "one continuous conversation, with its own id"],
      ["session state", "values the agent keeps for the length of one conversation"],
      ["session id", "the label that tells the agent which conversation a message belongs to"],
      ["Gemini Enterprise", "the company chat app where colleagues find and use agents; S5 publishes there"],
      ["Memory Bank", "the cloud memory that keeps facts about a user from one chat to the next"],
      ["console", "the cloud's website; its Memory Bank page shows every stored memory as a row"],
      ["smoke test", "a quick run that proves the thing starts and answers once"],
      ["runtime_smoke.py", "the smoke test script: it loads the real entry point and pushes one query through it"],
      ["import", "the line of code that loads another file; a bad one stops the agent starting"],
      ["async client", "a connection for code that starts a task and carries on without waiting; reused, it breaks"],
      ["event loop", "the thing that runs that waiting-free work; a closed one accepts nothing"],
      ["traceback", "the error report that shows which line of code failed"],
      ["Cloud Logging", "the cloud's store of log lines, where a deployed agent's tracebacks end up"],
      ["playground", "the local test page from S1, which never loads the deployed entry point"],
      ["sandbox", "a sealed-off place where code the model writes can run without reaching your systems"],
      ["code sandbox", "the sandbox where the model's Python runs, so sums are computed rather than guessed"],
      ["tested wrapper", "the wrapper pasted in at Step 1 in place of the generated stub"],
      ["Invalid Session resource name", "the error when session services are left at the global default instead of a real region"],
      ["Event loop is closed", "the error when one async client is reused: the first query works and the second fails"],
      ["Python", "the programming language the model writes its sums in"],
      ["check_depot_status", "the tool that reads the depot-status feed: which runs are cancelled or delayed"],
    ],
    metrics: [{ k: "where", label: "Where it runs" }, { k: "deploys", label: "Deploys to get it working" }],
    legend: [{ kind: "req", label: "a message or a question" }, { kind: "res", label: "an answer" }, { kind: "write", label: "saved to memory" }, { kind: "bad", label: "a deploy that failed" }],
    goals: [
      { text: "What the tested wrapper fixes, including one thing for S5", step: 2 },
      { text: "Why a ten-second test beats finding bugs by deploying", step: 4 },
      { text: "The difference between session state and Memory Bank", step: 6 },
      { text: "How to check memory really worked", step: 6 },
      { text: "Why sums go to a sandbox, not the model", step: 7 },
    ],
    steps: [
      {
        short: "Off the laptop", chapter: "concept", title: "Every change first, one deploy at the end",
        body: ["S2 moves the agent from your laptop to <b>Agent Runtime</b>. That is a managed service that runs it at a web address and adds or removes copies as demand changes, down to none when idle.", "On the way it gains memory within a chat, memory across chats, and a sandbox for sums. The decision that matters is the order: <b>every change first, one deploy</b> at the end."],
        pair: [{ title: "A local run", text: "Seconds, on your laptop." }, { title: "A deploy", text: "Five to ten minutes, and it only shows a runtime bug after the wait.", tone: "red" }],
        metrics: { where: "your laptop", deploys: "–" },
        focus: ["agent", "runtime"],
        scene: base,
      },
      {
        short: "Wrapper", chapter: "technique", title: "Step 1 · Swap the stub for a tested wrapper",
        body: ["The scaffold generates an <b>entry point</b>: the file the cloud service starts. On the deployed runtime that stub crashes, so the first step pastes in a <b>tested wrapper</b> instead.", "It fixes three things that only break in the cloud, and a fourth that pays off nowhere until <b>S5</b>."],
        table: { head: ["The wrapper", "Pays off"], rows: [["ties sessions and memory to a real region", "in the cloud: left global, they are rejected"], ["copes when memory is unavailable", "in the cloud"], ["builds a fresh connection per request", "in the cloud: a reused one fails on the second query"], ["tidies the session id Gemini Enterprise sends", "at S5, three stages later"]] },
        changes: ["- The generated stub", "+ The tested wrapper"],
        metrics: { where: "your laptop", deploys: "–" },
        focus: ["agent", "wrapper"],
        scene: (s) => { delete s.links.ship.label; delete s.ents.stub; s.ents.wrapper = Object.assign({}, wrapper, { tags: [{ text: "pays off at S5", tone: "green" }] }); s.links.wr = L("wrapper", "agent"); return s; },
      },
      {
        short: "Find out late", chapter: "problem", title: "Deploy and find out: four deploys for one bug",
        body: ["Take one real bug: an <b>async client</b> made once and reused. The first query works. The second fails with <code>Event loop is closed</code>.", "Found by deploying, each round costs about eight minutes, and the failure is quiet: an <b>empty reply</b>, with the traceback in Cloud Logging. Three failed rounds, then a fix and a fourth."],
        table: { head: ["The bug", "What the cloud shows"], rows: [["A bad import", "it never starts, or every reply is empty"], ["Sessions left at the global default", "<code>Invalid Session resource name</code>"], ["One async client, reused", "<code>Event loop is closed</code>, on the second query"]] },
        changes: ["+ 4 deploys, about 32 minutes"],
        metrics: { where: "your laptop", deploys: { v: "4, about 32 min", tone: "red" } },
        focus: ["agent", "runtime", "clock"],
        scene: (s) => { delete s.ents.wrapper.tags; delete s.links.wr; s.ents.clock = Object.assign({}, clock, { segs: [{ w: 1, tint: "red", text: "1" }, { w: 1, tint: "red", text: "2" }, { w: 1, tint: "red", text: "3" }, { w: 1, tint: "green", text: "4" }], tags: [{ text: "about 32 minutes", tone: "red", dy: -14 }] });
          s.ents.runtime = Object.assign({}, runtime, { lit: ["bad", "off", "off"] }); s.flows = [{ route: ["ship"], kind: "write", label: "deploy", fail: 0.92, rate: 0.35, speed: 40 }]; return s; },
      },
      {
        short: "Smoke test", chapter: "solution", title: "Ten seconds on the laptop, then deploy once",
        body: ["<code>runtime_smoke.py</code> loads the <b>same entry point</b> the cloud loads, checks the region, and pushes one real query through a single loop. It takes seconds, and the traceback is on your screen.", "The S1 playground never touches that entry point. The trick is not the test; it is <b>which code path</b> the test runs. Fix, re-run, then spend the one deploy."],
        pair: [{ title: "Deploy and find out", text: "4 deploys, about 32 minutes, logs read under pressure.", tone: "red" }, { title: "Smoke test first", text: "1 deploy, about 9 minutes, and it serves first time.", tone: "green" }],
        changes: ["~ Deploys: 4 → 1", "~ Time: about 32 → about 9 minutes", "+ The agent, running in the cloud"],
        metrics: { where: { v: "the cloud", tone: "green" }, deploys: { v: "1, about 9 min", tone: "green" } },
        focus: ["agent", "runtime", "clock"],
        scene: (s) => { s.ents.clock = Object.assign({}, clock, { segs: [{ w: 0.18, tint: "blue", text: "" }, { w: 1, tint: "green", text: "1" }], tags: [{ text: "about 9 minutes", tone: "green", dy: -14 }] });
          s.ents.runtime = Object.assign({}, runtime, { lit: ["ok", "ok", "off"], tags: [{ text: "deployed", tone: "green" }] }); s.flows = [{ route: ["ship"], kind: "write", label: "deploy", rate: 0.3, speed: 40 }]; return s; },
      },
      {
        short: "Sessions", chapter: "technique", title: "Memory within one chat: session state",
        body: ["A customer says: set my home depot to Bristol. The agent writes it to <b>session state</b>, and two turns later it still knows.", "Session state lasts exactly as long as the <b>session</b>, one conversation. For that it needs no filing system at all."],
        changes: ["+ Session state: home depot, Bristol"],
        metrics: { where: "the cloud", deploys: "1" },
        focus: ["cust", "runtime", "session"],
        scene: (s) => { delete s.ents.clock.tags; delete s.ents.runtime.tags; s.ents.session = Object.assign({}, session, { fill: 1, tags: [{ text: "home depot: Bristol", tone: "amber" }] });
          s.links.chat = L("cust", "runtime", { heads: "both" }); s.links.st = L("runtime", "session");
          s.flows = [{ route: ["chat"], kind: "req", label: "home: Bristol", back: "res", backLabel: "done", bounce: true, rate: 0.3, speed: 40 }, { route: ["st"], kind: "write", rate: 0.4 }]; return s; },
      },
      {
        short: "Memory Bank", chapter: "technique", title: "A new chat: session state is gone, Memory Bank remembers",
        body: ["Start a <b>new session</b> and session state is empty. The agent does not notice; it simply has no home depot.", "<b>Memory Bank</b> keeps facts against the user, across sessions. One piece of wiring saves the chat after the agent replies; another loads it when a new chat starts. Ship one without the other and recall within a chat still works, which is the trap."],
        pair: [{ title: "Session state only", text: "New chat: gone.", tone: "red" }, { title: "With Memory Bank", text: "New chat: Bristol, and a row in the console says so.", tone: "green" }],
        callout: { kind: "warn", text: "Check for the row in the console. If the agent remembers and no row appears, the recall came from the chat history. Writes take a few seconds, so refresh first." },
        changes: ["~ Session state: emptied by the new chat", "+ A Memory Bank row: My home depot is Bristol"],
        metrics: { where: "the cloud", deploys: "1" },
        focus: ["runtime", "session", "memory"],
        scene: (s) => { s.ents.session = Object.assign({}, session, { fill: 0, tags: [{ text: "new chat: empty", tone: "muted" }] }); s.ents.memory = Object.assign({}, memory, { tags: [{ text: "My home depot is Bristol.", tone: "violet" }] });
          s.links.mem = L("memory", "runtime", { heads: "both" });
          s.flows = [{ route: ["mem"], kind: "res", label: "Bristol", rate: 0.3, speed: 38 }, { route: ["mem"], kind: "write", reverse: true, rate: 0.25, speed: 38 }]; return s; },
      },
      {
        short: "Sandbox", chapter: "technique", title: "Sums no tool was written for go to a sandbox",
        body: ["Ask for the average delay across the late runs and the share cancelled. No tool returns that. The model writes a few lines of <b>Python</b>, and the <b>sandbox</b> runs them over the eight rows the feed returned.", "The sandbox is sealed: model-written code runs with limits and no route back to your systems. And the answer is computed, so the trace shows the code and its result."],
        pair: [{ title: "No sandbox", text: "About 25 to 30 minutes, and roughly half. Close, and not checkable.", tone: "red" }, { title: "Sandbox", text: "26.25 minutes, and 50% cancelled: four of eight.", tone: "green" }],
        callout: { kind: "tip", text: "The first sandbox call can time out while it warms up. Send it again: a slow first call is not a broken one." },
        changes: ["+ A sandbox that runs the model's Python"],
        metrics: { where: "the cloud", deploys: "1" },
        focus: ["rows", "sandbox"],
        scene: (s) => { delete s.ents.session.tags; delete s.ents.memory.tags; s.flows = []; s.ents.rows = rows; s.ents.sandbox = Object.assign({}, sandbox, { tags: [{ text: "26.25 min, 50%", tone: "green" }] });
          s.links.sb = L("runtime", "sandbox", { heads: "both" }); s.links.rw = L("rows", "sandbox");
          s.flows = [{ route: ["sb"], kind: "msg", label: "Python", back: "res", backLabel: "26.25", bounce: true, rate: 0.3, speed: 40 }, { route: ["rw"], kind: "res", rate: 0.5 }]; return s; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["<b>Every change first, one deploy</b>: a deploy takes minutes, a local test seconds.", "The <b>tested wrapper</b> replaces the crashing stub: a real region, a fresh connection, and the session id S5 needs.", "The <b>smoke test</b> runs the deployed code path on your laptop: one deploy instead of four.", "<b>Session state</b> lasts one chat; <b>Memory Bank</b> lasts across chats, and a console row proves it.", "Sums go to a <b>sandbox</b>, so the number is computed, not guessed."],
        metrics: { where: "the cloud", deploys: "1" },
        frame: "all",
        scene: (s) => { delete s.ents.sandbox.tags; s.ents.session = Object.assign({}, session, { fill: 1 }); s.flows = []; return s; },
      },
    ],
  };
})();
