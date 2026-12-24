/* Walkthrough on "Fewer tokens" tab: an agent pays to re-read everything on every turn. A build tool's response
   shrinks and stops wasting turns, a retriever shows four tool schemas instead of fifty, and masking keeps a
   sixty-turn session out of the rot zone. Every figure is from the tab's three calculators. */
(window.WALKS = window.WALKS || {})["fde3-otokens"] = (function () {
  /* u runs left to right on screen, v runs top to bottom (a v unit looks half as long) */
  const at = (u, v) => ({ x: (u + v) / 2, y: (v - u) / 2 });
  const agent = (extra) => Object.assign({ type: "chip", glyph: "AGENT", label: "The agent", tint: "violet", s: 1.4 }, at(0, 0), extra);
  const build = (tags) => Object.assign({ type: "block", glyph: "BUILD", label: "Build tool", tint: "slate", s: 1.1, tags }, at(-13, -9));
  const tokens = (v) => Object.assign({ type: "bar", v, max: 3060, ghost: true, w: 1.5, tint: v > 1000 ? "rose" : "green", label: "Tokens per response", tags: [{ text: v.toLocaleString("en-GB"), tone: v > 1000 ? "red" : "green" }] }, at(-25, -5));
  /* eleven turns at the start; the ones the agent no longer needs are empty slots */
  const turns = (n) => Object.assign({ type: "timeline", unit: 1.0, s: 1.05, label: "Turns to finish: " + n,
    segs: Array.from({ length: 11 }, (_, i) => (i < n ? { w: 1, tint: n <= 3 ? "green" : "amber" } : { w: 1, tint: "none" })) }, at(-10, 16));
  /* fifty tool schemas: the ones in the prompt stand up */
  const box = (fill, label) => Object.assign({ type: "cells", n: 50, cols: 10, s: 0.72, fill, label }, at(17, -14));
  /* the context window: twenty places of 10,000 tokens; past twelve is the rot zone */
  const win = (fill, tags) => Object.assign({ type: "cells", n: 20, cols: 10, s: 0.9, fill, label: "Context window: 200,000 tokens", tags }, at(15, 17));
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const ask = (label) => ({ route: ["b"], kind: "req", label: "pipeline 4471?", back: "res", backLabel: label, bounce: true, rate: 0.3 });
  return {
    title: "Pay for fewer tokens, and fewer turns",
    summary: "An agent re-reads everything it has seen on every turn, so waste is paid for again and again. Watch a build tool's answer shrink and stop costing turns, a retriever cut fifty tool descriptions to four, and masking keep a long session out of the zone where attention fades.",
    plain: "a model is paid for by the token, and an agent sends its whole history again on every turn. So a bloated tool answer is not paid for once: it is paid for on every turn that follows, and every extra turn re-buys everything. This walk trims three things: what one tool sends back, how many tool descriptions sit in each prompt, and how the transcript is kept as a long session grows.",
    reallife: "A station status board. A good one says 27 on time, 0 cancelled, 10 delayed at the top and lists four columns per train. A bad one lists fourteen fields per train, cuts the list off without saying so, and leaves you to count. You stand there longer, and every glance costs money.",
    startby: "Press Next to see what one bloated answer costs, then watch the bars, the turns and the trays shrink. Arrow keys work too.",
    terms: [
      ["agent", "a program that uses a model to decide its next step, calls tools, and goes round until the task is done"],
      ["token", "a small chunk of text, about three quarters of a word; models are paid for by the token"],
      ["turn", "one round of the loop: assemble the prompt, call the model, run the tool, look at the result"],
      ["build tool", "here, a tool that reads the build system: the automated pipeline that compiles, tests and packages code, and its run history"],
      ["pipeline", "one run of the build system, made of jobs such as build, unit tests and lint"],
      ["field", "one named value in a record, such as a job's status"],
      ["aggregate", "a count or roll-up computed by the tool, not by the model"],
      ["default schema", "the fields returned when the caller asked for nothing specific"],
      ["flag", "an option added to a command to ask for something extra, such as --full"],
      ["token-efficient format", "a layout that writes the field names once, then one plain row per item"],
      ["size hint", "a note saying how much was cut off and how to get the rest"],
      ["empty state", "a clear message that nothing matched, instead of a blank"],
      ["structured error", "an error a program can read, with a distinct exit code for each kind of failure"],
      ["exit code", "a number that says how a command ended; distinct codes for distinct failures"],
      ["next-command hint", "a line suggesting the command to run next, with blanks ready to fill"],
      ["tool schema", "the name, description and parameter definition the model sees for a tool"],
      ["semantic tool retriever", "matches the user's intent against tool descriptions and shows only the best few"],
      ["context window", "the fixed amount of text the model can be handed at once"],
      ["context rot", "the attention loss that sets in as the window fills, well before it is full"],
      ["rot zone", "past about 60 percent of the window, where context rot sets in"],
      ["mask", "replace a resolved tool output with a short typed placeholder; keep the reasoning"],
      ["placeholder", "a short note standing in for something removed, saying what it was"],
      ["compact", "drop the raw transcript and keep only decisions and open threads"],
      ["summarise", "have a model rewrite the whole history shorter, at the cost of a model call"],
      ["static blocks", "the parts of the prompt that never change: system prompt, tool schemas, reference documents"],
      ["system prompt", "the fixed instructions sent to the model ahead of every user message, saying what it is for and how to behave"],
      ["cache", "a saved copy of the prompt's unchanged opening, read later at about a tenth of the price"],
    ],
    metrics: [{ k: "tok", label: "Tokens" }, { k: "turns", label: "Turns and retries" }, { k: "cost", label: "Cost of the task" }],
    legend: [{ kind: "req", label: "a request" }, { kind: "res", label: "a response" }, { kind: "bad", label: "paid for again" }, { kind: "write", label: "a turn's new output" }],
    goals: [
      { text: "Why every extra turn re-buys the whole context", step: 1 },
      { text: "Fewer steps beats cheaper steps", step: 2 },
      { text: "How a response is designed for an agent", step: 4 },
      { text: "Show the agent four tools, not fifty", step: 6 },
      { text: "Mask first and compact early", step: 8 },
    ],
    steps: [
      {
        short: "Re-reading", chapter: "concept", title: "The agent pays to re-read everything",
        body: ["An agent reads a tool's output like a person reads a screen, except it <b>pays per token</b> and <b>re-reads everything</b> it has seen on every turn.", "Ask a build tool for the state of pipeline 4471: 37 jobs, fourteen fields each. 3,030 tokens a response, 11 turns to finish, <b>$0.078</b>."],
        table: { head: ["Response design off", "Value"], rows: [["Tokens per response", "3,030"], ["Turns to finish", "11"], ["Cost of the task", "$0.078"]] },
        metrics: { tok: { v: "3,030 a response", tone: "red" }, turns: { v: "11", tone: "red" }, cost: { v: "$0.078", tone: "red" } },
        focus: ["build", "agent", "tokens", "turns"],
        scene: {
          ents: { agent: agent(), build: build(), tokens: tokens(3030), turns: turns(11) },
          links: { b: L("agent", "build", { heads: "both" }) },
          flows: [ask("37 jobs")],
        },
      },
      {
        short: "Counting", chapter: "technique", title: "Let the tool do the counting",
        body: ["Switch on <b>pre-computed aggregates</b>: one line saying <i>27 passed, 0 failed, 10 skipped</i>. The agent no longer reads the whole list to count.", "Turns fall from 11 to 8 and the cost to <b>$0.046</b>, though each response grew by 30 tokens. <b>Fewer steps beats cheaper steps.</b>"],
        changes: ["+ Aggregates", "~ Turns: 11 to 8", "~ $0.078 to $0.046"],
        metrics: { tok: { v: "3,060 a response", tone: "red" }, turns: { v: "8", tone: "amber" }, cost: { v: "$0.046", tone: "amber" } },
        focus: ["build", "agent", "turns"],
        scene: (s) => { s.ents.build = build([{ text: "27 passed, 0 failed, 10 skipped", tone: "green" }]); s.ents.tokens = tokens(3060); s.ents.turns = turns(8);
          s.flows = [ask("the counts")]; return s; },
      },
      {
        short: "Fewer fields", chapter: "technique", title: "Four fields, with the names written once",
        body: ["A <b>minimal default schema</b> sends four fields per job and keeps the rest behind a flag: 3,060 tokens fall to 896.", "A <b>token-efficient format</b> writes the field names once, then plain rows: 530 tokens. The task now costs <b>$0.019</b>."],
        table: { head: ["Response", "Tokens", "Cost"], rows: [["Fourteen fields", "3,060", "$0.046"], ["Four fields", "896", "$0.023"], ["Four fields, names once", "530", "$0.019"]] },
        changes: ["+ Minimal default schema", "+ Token-efficient format", "~ 3,060 to 530 tokens"],
        metrics: { tok: { v: "530 a response", tone: "green" }, turns: { v: "8", tone: "amber" }, cost: { v: "$0.019", tone: "amber" } },
        focus: ["build", "tokens"],
        scene: (s) => { s.ents.build = build([{ text: "id, name, status, duration", tone: "green" }, { text: "27 passed, 0 failed, 10 skipped", tone: "muted" }]); s.ents.tokens = tokens(530); return s; },
      },
      {
        short: "No guessing", chapter: "technique", title: "Say what was cut, what is empty, what to run next",
        body: ["Four more habits: a <b>size hint</b> when output is cut, a clear <b>empty state</b>, <b>structured errors</b> that fail loudly, and <b>next-command hints</b>. Each spares the agent a turn of guessing.", "Two turns, <b>$0.004</b>. A browser tool saw the same: eleven turns at about 19 cents became two turns at under 5."],
        table: { head: ["Switched on", "Turns", "Cost"], rows: [["Size hint when cut", "6", "$0.013"], ["Definitive empty state", "5", "$0.011"], ["Structured errors", "3", "$0.006"], ["Next-command hints", "2", "$0.004"]] },
        metrics: { tok: { v: "575 a response", tone: "green" }, turns: { v: "2", tone: "green" }, cost: { v: "$0.004", tone: "green" } },
        focus: ["build", "agent", "turns"],
        scene: (s) => { s.ents.build = build([{ text: "suggests the next command", tone: "green" }, { text: "says what it cut", tone: "green" }]); s.ents.tokens = tokens(575); s.ents.turns = turns(2);
          s.flows = [ask("next command")]; return s; },
      },
      {
        short: "Fifty tools", chapter: "problem", title: "Fifty tool schemas in every prompt",
        body: ["Now an agent with <b>fifty tools</b>. Every tool's schema sits in every prompt: about <b>77 thousand tokens</b>, re-read on every turn.", "Past about thirty visible tools the model confuses them. At fifty it picks the right tool first time 70 percent of the time, and retries the rest. <b>$0.116</b> a task."],
        table: { head: ["Tools shown", "Right first time", "Tokens"], rows: [["15", "98%", "25,100"], ["30", "86%", "48,200"], ["50", "70%", "79,000"]] },
        metrics: { tok: { v: "79,000 a turn", tone: "red" }, turns: { v: "0.75 extra calls a task", tone: "red" }, cost: { v: "$0.116", tone: "red" } },
        focus: ["agent", "box"],
        scene: (s) => { s.ents.box = box(50 , "Tool schemas in every prompt: 50"); s.ents.box.tint = "amber";
          s.ents.agent = agent({ state: "hot", tags: [{ text: "right first time: 70%", tone: "red" }] });
          s.links.t = L("box", "agent", { style: "red" }); s.flows = [{ route: ["t"], kind: "heavy", label: "50 schemas", rate: 0.35 }]; return s; },
      },
      {
        short: "Retriever", chapter: "solution", title: "Show the four tools that fit",
        body: ["A <b>semantic tool retriever</b> matches the request against the tool descriptions and shows only the best four. All fifty stay available.", "Input falls to <b>8,160 tokens</b> a turn, about nine-tenths less. The agent picks right 96 percent of the time, and a task costs <b>$0.013</b>."],
        table: { head: ["", "All 50 shown", "Best 4 shown"], rows: [["Tokens a turn", "79,000", "8,160"], ["Right first time", "70%", "96%"], ["Cost per task", "$0.116", "$0.013"]] },
        changes: ["+ Semantic tool retriever", "~ 50 schemas to 4"],
        metrics: { tok: { v: "8,160 a turn", tone: "green" }, turns: { v: "0.10 extra calls a task", tone: "green" }, cost: { v: "$0.013", tone: "green" } },
        focus: ["agent", "ret", "box"],
        scene: (s) => { s.ents.box = box(Array.from({ length: 50 }, (_, i) => (i < 4 ? { t: "green", state: "good" } : null)), "Schemas in the prompt: 4 of 50");
          s.ents.ret = Object.assign({ type: "block", glyph: "FIT", label: "Tool retriever", tint: "teal", s: 1.0 }, at(8, -6));
          s.ents.agent = agent({ state: "lit", tags: [{ text: "right first time: 96%", tone: "green" }] });
          s.links.t = L("box", "ret", { style: "green" }); s.links.r = L("ret", "agent", { style: "green" });
          s.flows = [{ route: ["t", "r"], kind: "res", label: "best 4", rate: 0.35 }]; return s; },
      },
      {
        short: "The window", chapter: "problem", title: "Sixty turns fill the window",
        body: ["A sixty-turn coding session in a <b>200,000-token window</b>, each turn adding a tool output and some reasoning. With no policy, nothing is ever dropped.", "From turn 33 the context sits past 60 percent, in the <b>rot zone</b> where attention fades. From turn 57 the requests no longer fit."],
        table: { head: ["No policy", "Value"], rows: [["Turns in the rot zone", "28"], ["Requests over the window", "4"], ["Session cost", "$0.30"]] },
        metrics: { tok: { v: "6.76 million billed", tone: "red" }, turns: { v: "28 in the rot zone", tone: "red" }, cost: { v: "$0.30", tone: "amber" } },
        focus: ["agent", "win"],
        scene: (s) => { s.ents.agent = agent(); delete s.links.t; delete s.links.r; s.ents.ret = Object.assign({}, s.ents.ret, { state: "dim" });
          s.ents.win = win(Array.from({ length: 20 }, (_, i) => (i < 12 ? "teal" : { t: "rose", state: "bad" })), [{ text: "over the window from turn 57", tone: "red" }, { text: "past 60 percent: rot zone", tone: "amber" }]);
          s.links.w = L("agent", "win", { style: "red" }); s.flows = [{ route: ["w"], kind: "write", label: "+1 turn", rate: 0.5 }]; return s; },
      },
      {
        short: "Mask", chapter: "solution", title: "Mask old outputs, compact early",
        body: ["<b>Mask</b> first: old tool outputs become short typed placeholders while the reasoning stays word for word. About 95 percent less bloat, and no extra model call.", "Or <b>compact at 55 percent</b>, keeping decisions and open threads. Summarising at 90 percent spends a model call and loses the evidence."],
        table: { head: ["Policy", "Rot-zone turns", "Cost"], rows: [["None", "28", "$0.30"], ["Mask old outputs", "0", "$0.27"], ["Summarise at 90%", "19", "$0.32"], ["Compact at 55%", "0", "$0.22"]] },
        callout: { kind: "warn", text: "Keep the static blocks first. Put the per-turn context ahead of them and nothing caches: the same session costs $2.07 instead of $0.30." },
        metrics: { tok: { v: "3.82 million billed", tone: "green" }, turns: { v: "0 in the rot zone", tone: "green" }, cost: { v: "$0.27", tone: "green" } },
        focus: ["agent", "win"],
        scene: (s) => { s.ents.win = win(Array.from({ length: 20 }, (_, i) => (i < 1 ? "amber" : i < 3 ? "paper" : i < 9 ? "teal" : null)), [{ text: "never past half: 92,400 at most", tone: "green" }]);
          s.links.w = L("agent", "win", { style: "green" }); s.flows = [{ route: ["w"], kind: "write", label: "placeholder", rate: 0.4 }]; return s; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["An agent <b>re-reads everything</b> on every turn, so each extra turn re-buys the whole context.", "<b>Fewer steps beats cheaper steps</b>: aggregates, size hints, empty states, structured errors and next-command hints took 11 turns to 2.", "Four fields with the names written once: 3,030 tokens a response fell to 575.", "A <b>retriever</b> shows four tool schemas, not fifty: about nine-tenths fewer tokens and fewer wrong picks.", "<b>Mask</b> old outputs and <b>compact early</b>; keep the static blocks first."],
        metrics: { tok: { v: "575 a response", tone: "green" }, turns: { v: "2", tone: "green" }, cost: { v: "$0.004", tone: "green" } },
        frame: "all",
        scene: (s) => { s.ents.ret = Object.assign({}, s.ents.ret, { state: null }); s.links.t = L("box", "ret", { style: "green" }); s.links.r = L("ret", "agent", { style: "green" });
          s.flows = [ask("575 tokens"), { route: ["t", "r"], kind: "res", rate: 0.3 }, { route: ["w"], kind: "write", rate: 0.3 }]; return s; },
      },
    ],
  };
})();
