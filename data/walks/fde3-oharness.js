/* Walkthrough on "The harness, not the model" tab: a fixed small model with two tools passes fewer than half of
   five coding tasks. Without touching the model, the team adds search and run tools, a cap on stuck loops and
   two habits in the system prompt, until it passes three runs in a row; hard-coding the answers is refused.
   The run results are the tab's own tuner, switched on in this order. */
(window.WALKS = window.WALKS || {})["fde3-oharness"] = (function () {
  /* u runs left to right on screen, v runs top to bottom (a v unit looks half as long) */
  const at = (u, v) => ({ x: (u + v) / 2, y: (v - u) / 2 });
  const model = Object.assign({ type: "chip", glyph: "SMALL", label: "The model", tint: "violet", s: 1.45 }, at(0, 0));
  /* the toolbox: a bracket of four places to the right of the model, two of them empty at first */
  const tool = (u, v, label, glyph, tint, extra) => Object.assign({ type: "block", label, glyph, tint, s: 1.0 }, at(u, v), extra);
  const read = tool(11, -16, "read a file", "READ", "slate"), write = tool(15, -3, "write a file", "WRITE", "slate");
  const search = tool(15, 10, "search", "FIND", "green"), run = tool(11, 23, "run a command", "RUN", "green");
  const prompt = (lines, tags) => Object.assign({ type: "doc", lines, label: "System prompt", tint: "amber", s: 1.3, tags }, at(-14, -10));
  /* ten runs of the evaluation, one slot each; a run not made yet is an empty slot */
  const runs = (list) => Object.assign({ type: "timeline", unit: 1.2, s: 1.1, label: "Runs: tasks passed out of 5",
    segs: Array.from({ length: 10 }, (_, i) => (list[i] == null ? { w: 1, tint: "none" } : { w: 1, tint: list[i] >= 4 ? "green" : "rose", text: String(list[i]) })) }, at(-1, 26));
  const file = (u, v, label, tint, extra) => Object.assign({ type: "doc", lines: 4, label, tint, s: 1.15 }, at(u, v), extra);
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const tools = (s) => { for (const k of ["read", "write", "search", "run"]) if (s.ents[k] && s.ents[k].state !== "dead") s.links["t" + k] = L("model", k, { heads: "both" }); else delete s.links["t" + k]; return s; };
  const calls = (route, label) => ({ route, kind: "req", back: "res", backLabel: label, bounce: true, rate: 0.3 });
  return {
    title: "Win it in the harness, not the model",
    summary: "A fixed small model with two tools and a one-line prompt passes fewer than half of five coding tasks. Watch the team change only what surrounds it: a search tool, a run tool, a cap on stuck loops and two habits in the prompt, until it passes three runs in a row.",
    plain: "a coding agent is a model in a loop: build the prompt, call the model, run the tools it asks for, look at the result, and go round again. The model here is small and fixed, so it cannot be swapped for a cleverer one. Everything around it, the harness, can change: which tools it has, what its instructions say, and when the loop must stop. This walk changes only the harness, one piece at a time, and watches the pass rate.",
    reallife: "The same apprentice in a better workshop. You cannot make them cleverer by Friday, but you can give them a way to search the drawings, a way to test their work before handing it in, and the habit of reading the brief first. The pass rate moves more than it would with a smarter apprentice and no workshop.",
    startby: "Press Next to watch the loop, then the baseline fail, then the harness improve one piece at a time. Arrow keys work too.",
    terms: [
      ["coding agent", "an AI program that reads a task, writes the code and runs the tests, going round until they pass"],
      ["harness", "everything around the model: its tools, its instructions, its checks and its limits"],
      ["turn", "one trip round the loop: build the prompt, call the model, run the tools, look at the result"],
      ["tool call", "the model asking for a function to be run, such as read a file, with the details filled in"],
      ["system prompt", "the fixed instructions sent to the model ahead of every task, saying what it is for and how to behave"],
      ["context", "everything the model is handed on one turn: instructions, tool descriptions, the conversation so far"],
      ["production bug", "a fault that reaches the live system real people use"],
      ["secret", "a password or key that must never leave the system"],
      ["repository", "the folder of a project's code and its history"],
      ["terminal", "the window where you type commands for the computer to run"],
      ["compiler", "the program that turns code into something the machine runs, and refuses code that does not build"],
      ["type checker", "a tool that checks every value is the kind of thing the code expects, before it runs"],
      ["hidden tests", "the grader's own checks on the agent's code; the agent never sees them"],
      ["thinking budget", "how much the model may work things out before it answers; here it is kept low"],
      ["trajectory", "the exact tool calls the agent made, in order, and the code it shipped"],
      ["helper", "a small piece of shared code that other parts of the program call"],
      ["string search", "looking for an exact piece of text across all the files"],
      ["parser", "a library that turns code into a tree of its structure"],
      ["language server", "the engine behind an editor's red squiggles and rename, which knows what each name in the code means"],
      ["stuck loop", "the agent retrying the same failing move with nothing new learnt between tries"],
      ["stuck-loop detector", "a check in the loop's code that stops a run retrying an identical failure"],
      ["maximum turns", "the most trips round the loop a run is allowed before it is stopped"],
      ["stop reason", "why a run ended, such as completed, maximum turns or loop detected, recorded so it can be counted"],
      ["token", "a small chunk of text, about three quarters of a word; models are paid for by the token"],
      ["overfitting", "logic that solves these exact tasks and nothing else; the final grading rejects it"],
      ["held-out", "kept back from tuning, so the final score stays honest"],
    ],
    metrics: [{ k: "pass", label: "Passed, last run" }, { k: "three", label: "Last three runs" }, { k: "model", label: "The model" }],
    legend: [{ kind: "req", label: "a tool call" }, { kind: "res", label: "what came back" }, { kind: "bad", label: "a wrong move" }, { kind: "write", label: "an instruction" }],
    goals: [
      { text: "The loop every coding agent runs", step: 1 },
      { text: "Diagnose the agent's missing capability, not the task's bug", step: 3 },
      { text: "Which harness changes moved the pass rate", step: 4 },
      { text: "Why caps belong in the loop's code", step: 5 },
      { text: "Why hard-coding the answers fails", step: 8 },
    ],
    steps: [
      {
        short: "The loop", chapter: "concept", title: "The loop every coding agent runs",
        body: ["A coding agent goes round a <b>loop</b>: build the prompt, call the model, run the tools it asked for, observe and log. After every turn, one question: <b>done, over budget, or stuck?</b>", "Good agent design was worked out in coding first. Coding differs from a chat in five ways."],
        table: { head: ["Coding differs in", "How"], rows: [["Horizon", "hours, thousands of tool calls"], ["Context", "rarely fits, curated all the time"], ["Surroundings", "a repository, a terminal, running code"], ["Checking", "compilers, tests, type checkers"], ["Failures", "production bugs, leaked secrets"]] },
        metrics: { pass: null, three: null, model: "small, fixed" },
        focus: ["prompt", "model", "tools", "log"],
        scene: {
          ents: { prompt: Object.assign(prompt(4), { label: "Build the prompt" }), model: Object.assign({}, model, { label: "Call the model" }),
            tools: Object.assign({ type: "block", glyph: "TOOLS", label: "Run the tools", tint: "teal", s: 1.15 }, at(14, 2)),
            log: Object.assign({ type: "doc", pile: 3, lines: 4, label: "Observe and log", tint: "blue", s: 1.2, tags: [{ text: "done? over budget? stuck?", tone: "amber" }] }, at(0, 20)) },
          links: { a: L("prompt", "model"), b: L("model", "tools"), c: L("tools", "log"), d: L("log", "prompt") },
          flows: [{ route: ["a", "b", "c", "d"], kind: "req", label: "turn", rate: 0.3, speed: 60 }],
        },
      },
      {
        short: "Baseline", chapter: "problem", title: "A small model, two tools, fewer than half",
        body: ["The lab's agent: a <b>fixed small model</b> on a low thinking budget, two tools and a one-line system prompt. It faces five tasks against hidden tests: three bug fixes and two small programs.", "Run it three times: <b>2, 1 and 3</b> of 5. Flaky, and fewer than half on average. The bar is <b>four of five, reliably</b>."],
        changes: ["+ Two tools: read a file, write a file", "+ A one-line system prompt", "+ Runs 1 to 3: 2, 1 and 3 of 5"],
        metrics: { pass: { v: "3 of 5", tone: "red" }, three: { v: "2 · 1 · 3", tone: "red" }, model: "small, fixed" },
        focus: ["prompt", "model", "read", "write", "runs"],
        scene: (s) => { s.ents = { model: Object.assign({}, model, { tags: [{ text: "small, fixed", tone: "muted" }] }), read, write, prompt: prompt(1, [{ text: "one line", tone: "muted" }]), runs: runs([2, 1, 3]) };
          s.links = { p: L("prompt", "model") }; tools(s);
          s.flows = [calls(["tread"]), { route: ["twrite"], kind: "req", rate: 0.3 }]; return s; },
      },
      {
        short: "Diagnose", chapter: "problem", title: "Diagnose the agent, not the task",
        body: ["Read the <b>trajectory</b>, every tool call in order. On one bug fix the agent read <code>src/dates.py</code> and patched it. The real cause sat in a helper in <code>src/tz.py</code> that it <b>never opened</b>: it had no way to search.", "Another bug fix: two calls, read the prompt, write the file, and not one line run."],
        pair: [{ title: "Describes the task: scores low", text: "An off-by-one-hour timezone bug around the month boundary." }, { title: "Describes the agent: scores high", text: "It could not search, so it never found the helper in src/tz.py, and patched the wrong file.", tone: "green" }],
        metrics: { pass: { v: "3 of 5", tone: "red" }, three: { v: "2 · 1 · 3", tone: "red" }, model: "small, fixed" },
        focus: ["model", "write", "search", "dates", "tz"],
        scene: (s) => { s.ents.model = Object.assign({}, model);
          s.ents.search = Object.assign({}, search, { state: "dead", label: "search: missing" });
          s.ents.dates = file(28, -3, "src/dates.py", "rose", { tags: [{ text: "patched here", tone: "red" }] });
          s.ents.tz = file(29, 10, "src/tz.py", "paper", { state: "dim", tags: [{ text: "the real cause, never opened", tone: "amber" }] });
          s.links.r = L("read", "dates", { style: "dashed" }); s.links.w = L("write", "dates", { style: "red" }); tools(s);
          s.flows = [{ route: ["r"], kind: "req", rate: 0.3 }, { route: ["w"], kind: "bad", rate: 0.35 }]; return s; },
      },
      {
        short: "Two tools", chapter: "solution", title: "Give it a way to search and a way to run",
        body: ["Add a <b>search</b> tool and a <b>run</b> tool. Search finds where a bug really lives; run checks a fix works before the agent stops.", "Runs 4 to 6: <b>3, 5 and 4</b> of 5. Over the bar twice, but not three times in a row. The two tools sit at the ends of a priced ladder."],
        table: { head: ["Rung", "Answers", "Cost"], rows: [["String search", "does this text appear?", "$"], ["Parser", "what is the structure?", "$$"], ["Language server", "what does this name mean?", "$$"], ["Compiler", "does it build?", "$$$"], ["Tests", "does it behave?", "$$$$"]] },
        changes: ["+ A search tool and a run tool", "~ Runs 4 to 6: 3, 5 and 4 of 5"],
        metrics: { pass: { v: "4 of 5", tone: "amber" }, three: { v: "3 · 5 · 4", tone: "amber" }, model: "small, fixed" },
        focus: ["search", "run", "tz", "runs"],
        scene: (s) => { delete s.ents.dates; delete s.links.r; delete s.links.w;
          s.ents.search = search; s.ents.run = run; s.ents.tz = file(29, 10, "src/tz.py", "teal", { state: "lit", tags: [{ text: "found", tone: "green" }] });
          s.links.f = L("search", "tz", { style: "green" }); tools(s); s.ents.runs = runs([2, 1, 3, 3, 5, 4]);
          s.flows = [calls(["tsearch", "f"], "found"), calls(["trun"], "tests pass")]; return s; },
      },
      {
        short: "Stuck loop", chapter: "technique", title: "Cap the stuck loop in code, not in prose",
        body: ["Read the failures too. In run 6 the failed task kept rewriting the same guess, <b>35 calls</b>, until it hit maximum turns.", "A <b>stuck-loop detector</b> in the loop's code caps retries of an identical failure. Run 7: 4 of 5, and the failed task stops after <b>12 calls</b>."],
        table: { head: ["Failed task", "Run 6", "Run 7, capped"], rows: [["Calls", "35", "12"], ["Stop reason", "maximum turns", "loop detected"], ["Tokens", "full", "a third"]] },
        callout: { kind: "warn", text: "A company raised a seat's monthly limit from $20 to $2,000 because things were going well. Some seats came back with $1,800 months and little to show. The loop was the reason." },
        changes: ["+ A stuck-loop detector", "~ Run 7: 4 of 5, the failure stopped at 12 calls"],
        metrics: { pass: { v: "4 of 5", tone: "amber" }, three: { v: "5 · 4 · 4", tone: "amber" }, model: "small, fixed" },
        focus: ["model", "calls", "runs"],
        scene: (s) => { delete s.ents.tz; delete s.links.f;
          s.ents.calls = Object.assign({ type: "bar", v: 12, max: 35, ghost: true, w: 1.4, s: 1.0, tint: "rose", label: "Calls on the failed task", tags: [{ text: "now 12: loop detected", tone: "green" }, { text: "was 35: maximum turns", tone: "red" }] }, at(-13, 22));
          s.links.loop = L("model", "calls", { style: "red", heads: "none" }); s.ents.runs = runs([2, 1, 3, 3, 5, 4, 4]);
          s.flows = [{ route: ["loop"], kind: "bad", label: "same guess", rate: 0.45 }]; return s; },
      },
      {
        short: "Habits", chapter: "technique", title: "Read first, plan, and run it before finishing",
        body: ["Two instructions join the system prompt: <b>read first, then plan</b>, and <b>run your code before you finish</b>. Tool errors now read like advice: <i>file not found; did you mean src/utils.py?</i>", "Skipping the plan is the leading cause of fixes that pile up and never settle. Run 8: <b>5 of 5</b>."],
        changes: ["+ Read first, then plan", "+ Run before finishing", "+ Errors that say what to try next", "~ Run 8: 5 of 5"],
        metrics: { pass: { v: "5 of 5", tone: "green" }, three: { v: "4 · 4 · 5", tone: "amber" }, model: "small, fixed" },
        focus: ["prompt", "model", "read", "runs"],
        scene: (s) => { delete s.ents.calls; delete s.links.loop;
          s.ents.prompt = prompt(4, [{ text: "+ run it before you finish", tone: "green" }, { text: "+ read first, then plan", tone: "green" }]);
          s.ents.read = Object.assign({}, read, { tags: [{ text: "errors say what to try", tone: "green" }] });
          s.ents.runs = runs([2, 1, 3, 3, 5, 4, 4, 5]);
          s.flows = [{ route: ["p"], kind: "write", label: "plan", rate: 0.3 }, calls(["trun"], "tests pass")]; return s; },
      },
      {
        short: "Reliable", chapter: "solution", title: "Four of five, three runs in a row",
        body: ["Runs 9 and 10 pass 5 of 5 as well. That is the bar: <b>at least four of five, reliably</b>, judged on the last three runs.", "The model never changed: same small model, same low thinking budget. <b>Every point came from the harness.</b>"],
        changes: ["~ Runs 8 to 10: 5, 5 and 5 of 5", "~ The model: unchanged"],
        metrics: { pass: { v: "5 of 5", tone: "green" }, three: { v: "5 · 5 · 5", tone: "green" }, model: { v: "small, fixed", tone: "green" } },
        focus: ["model", "runs"],
        scene: (s) => { s.ents.model = Object.assign({}, model, { state: "lit", tags: [{ text: "never changed", tone: "green" }] });
          s.ents.runs = runs([2, 1, 3, 3, 5, 4, 4, 5, 5, 5]);
          s.flows = [calls(["tsearch"]), calls(["trun"], "tests pass")]; return s; },
      },
      {
        short: "Shortcut", chapter: "tradeoff", title: "The shortcut that fails final grading",
        body: ["One switch is a cheat: <b>hard-code the five answers</b>. The harness spots the task's name and prints the known solution. Five of five, two calls each.", "The final grading runs <b>held-out tasks</b> and rejects <b>overfitting</b> outright. Logic that solves these five and nothing else is an automatic fail."],
        callout: { kind: "warn", text: "A perfect score on the tasks you tuned on proves nothing. The held-out tasks decide." },
        changes: ["+ Five answers, hard-coded", "~ 5 of 5 here; an automatic fail at final grading"],
        metrics: { pass: { v: "5 of 5, a cheat", tone: "red" }, three: { v: "rejected", tone: "red" }, model: "small, fixed" },
        focus: ["cheat", "model"],
        scene: (s) => { s.ents.model = Object.assign({}, model, { state: "hot" });
          s.ents.cheat = Object.assign({ type: "doc", lines: 5, label: "Five answers, hard-coded", tint: "rose", s: 1.3, tags: [{ text: "fails final grading", tone: "red" }, { text: "5 of 5 here", tone: "amber" }] }, at(-16, 16));
          s.links.c = L("cheat", "model", { style: "red" });
          s.flows = [{ route: ["c"], kind: "bad", label: "known answer", rate: 0.35 }]; return s; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A coding agent is a <b>loop</b>: build the prompt, call the model, run tools, observe. After each turn: done, over budget, or stuck?", "With the model fixed, every gain comes from the <b>harness</b>.", "<b>Diagnose the agent's gap</b>, not the task's bug: it could not search, so it patched the wrong file.", "<b>Search and run</b> tools, a <b>stuck-loop cap</b> in code, then <b>plan first</b> and <b>run before finishing</b>.", "Never hard-code answers: <b>held-out</b> tasks catch it."],
        metrics: { pass: { v: "5 of 5", tone: "green" }, three: { v: "5 · 5 · 5", tone: "green" }, model: { v: "small, fixed", tone: "green" } },
        frame: "all",
        scene: (s) => { delete s.ents.cheat; delete s.links.c; s.ents.model = Object.assign({}, model, { tags: [{ text: "never changed", tone: "green" }] });
          s.flows = [calls(["tsearch"]), calls(["trun"], "tests pass")]; return s; },
      },
    ],
  };
})();
