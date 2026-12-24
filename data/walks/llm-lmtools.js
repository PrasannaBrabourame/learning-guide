/* Walkthrough on the Calling tools tab: one question that needs live data. The model writes two structured calls,
   your code checks them, runs them side by side and sends the results back by call id, and the model finishes the
   answer. Then the tool is taken away (a confident guess) and the checks are skipped (a well-formed, hostile call). */
(window.WALKS = window.WALKS || {})["llm-lmtools"] = (function () {
  const you = { type: "person", x: -14, y: 0, label: "You" };
  const model = { type: "model", x: -6, y: 0, glyph: "AI", tint: "violet", label: "The model" };
  const cat = (empty) => ({ type: "doc", x: -6, y: -7, s: 1.1, pile: empty ? 1 : 2, label: "Tool catalogue", tags: [empty ? { text: "empty", tone: "red" } : { text: "get_weather(city: text)", tone: "muted" }] });
  const calls = (tags, extra) => Object.assign({ type: "doc", x: 0, y: 0, s: 1.1, pile: 2, label: "Two calls", tags }, extra || {});
  const CALL_TAGS = [{ text: "a2: city Oslo", tone: "violet" }, { text: "a1: city Paris", tone: "violet" }];
  const gate = (tag, extra) => Object.assign({ type: "block", x: 6, y: 0, glyph: "check", tint: "teal", label: "Your code", tags: tag ? [tag] : [] }, extra || {});
  const tool = (tags, extra) => Object.assign({ type: "block", x: 13, y: 0, glyph: "°C", tint: "blue", label: "get_weather", tags: tags || [] }, extra || {});
  /* the model's context as slots: Q question, a1 and a2 calls, a1 and a2 results, A answer */
  const SLOT = { Q: ["Q", "blue"], c1: ["a1", "violet"], c2: ["a2", "violet"], r1: ["a1", "green"], r2: ["a2", "green"], A: ["A", "teal"] };
  const ctx = (keys, bad) => ({ type: "cells", x: -6, y: 7, n: 6, cols: 6, cell: 7, label: "The model's context",
    fill: Array.from({ length: 6 }, (_, i) => { const k = keys[i]; if (!k) return null; const [g, t] = SLOT[k]; return bad && bad.includes(k) ? { t: "red", g, state: "bad" } : { t, g }; }) });
  const page = { type: "doc", x: -12, y: -7, s: 1, tint: "rose", state: "hot", label: "A retrieved page", tags: [{ text: "hidden command inside", tone: "red" }] };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const LINKS = () => ({ um: L("you", "model"), cm: L("cat", "model", { style: "dashed" }), mc: L("model", "calls"), cg: L("calls", "gate"), gt: L("gate", "tool"), tr: L("tool", "ctx", { via: [[8, 9]] }) });
  return {
    title: "The model asks; your code acts",
    summary: "Follow one question that needs live data. The model writes two requests, your code checks them, runs them side by side and hands the results back. Then take the tool away and watch the model guess, and skip the checks to see a perfect-looking request do harm.",
    plain: "a model cannot do anything in the world. Given a list of tools it may use, it can reply with a neatly filled-in request instead of prose: run this tool with these inputs. Your code reads that request, checks it, runs the real tool and passes the result back so the model can finish its answer. This walk follows one weather question round that loop, then breaks it twice.",
    reallife: "A restaurant order slip. The waiter writes the order in a fixed format; the kitchen checks it makes sense and is allowed, cooks it, and sends the plate back with the table number on it. The waiter never touches the stove.",
    startby: "Press Next and follow the weather question round the loop. Arrow keys work too.",
    terms: [
      ["AI", "artificial intelligence; here, the model"],
      ["tool", "something the model can ask to run, such as a function or a search; it never runs it itself"],
      ["tool catalogue", "the list your app hands the model each turn: each tool's name, description and argument schema"],
      ["get_weather", "the example tool here: current weather for a city"],
      ["argument", "an input a tool needs, such as the city"],
      ["argument schema", "the shape the arguments must take, like city: text"],
      ["structured call", "the model's output when it wants a tool: a name and arguments, not prose"],
      ["call id", "a tag on each call, such as a1, so its result can be paired back to it"],
      ["function calling", "the older name for the same idea; a function is one kind of tool"],
      ["validation", "your code checking a call is well formed, permitted and safe before running it"],
      ["approved list", "the tools your code allows to run"],
      ["parallel", "run at the same time, because neither call needs the other's answer"],
      ["latency", "the wait before an answer comes back"],
      ["context", "everything the model reads before writing: the question, its own calls and the results"],
      ["tool call", "the model's written request for a tool to be run, with its arguments"],
      ["tool result", "what your code sends back into the context after running the tool"],
      ["retrieved page", "a web page or document fetched into the model's context"],
      ["DROP accounts", "a hidden command that would delete data, smuggled in as a city name"],
      ["untrusted", "not to be believed or obeyed without checking"],
    ],
    metrics: [{ k: "calls", label: "Calls written" }, { k: "ok", label: "Passed your checks" }, { k: "ans", label: "The answer" }],
    legend: [{ kind: "req", label: "a request" }, { kind: "res", label: "a result" }, { kind: "bad", label: "something hostile or made up" }],
    goals: [
      { text: "What a tool catalogue gives the model", step: 1 },
      { text: "Who actually runs a tool call", step: 3 },
      { text: "How results find their way back", step: 5 },
      { text: "Why the checks have to be yours", step: 8 },
    ],
    steps: [
      {
        short: "Catalogue", chapter: "concept", title: "Hand the model a list of tools",
        body: ["You ask <em>what is the weather in Paris and Oslo?</em> The model has no live data. So your app sends a <b>tool catalogue</b> along with the question.", "Each tool has a name, a description and an <b>argument schema</b>, the shape its inputs must take. Here there is one: <b>get_weather</b>(city: text)."],
        table: { head: ["Part", "Here"], rows: [["name", "get_weather"], ["description", "current weather for a city"], ["argument schema", "city: text"]] },
        metrics: { calls: "0", ok: "–", ans: "–" },
        focus: ["you", "model", "cat"],
        scene: { ents: { you, model, cat: cat(false), ctx: ctx(["Q"]) }, links: { um: L("you", "model"), cm: L("cat", "model", { style: "dashed" }) },
          flows: [{ route: ["um"], kind: "req", label: "question", rate: 0.35, speed: 40 }, { route: ["cm"], kind: "msg", label: "get_weather", rate: 0.25, speed: 30 }] },
      },
      {
        short: "Request", chapter: "how", title: "The model writes a request, not an answer",
        body: ["Instead of prose, the model replies with two <b>structured calls</b>: a tool name and arguments for each city. Each carries a <b>call id</b>, a1 and a2.", "It runs <b>nothing</b>; it only proposes. Function calling is the older name for this same idea."],
        table: { head: ["Call id", "Tool", "Arguments"], rows: [["a1", "get_weather", "city: Paris"], ["a2", "get_weather", "city: Oslo"]] },
        metrics: { calls: "2", ok: "–", ans: "–" },
        focus: ["model", "calls", "ctx"],
        scene: (p) => { p.ents.calls = calls(CALL_TAGS); p.ents.ctx = ctx(["Q", "c1", "c2"]); p.links.mc = L("model", "calls");
          p.flows = [{ route: ["mc"], kind: "req", label: "a1", rate: 0.3, speed: 35 }, { route: ["mc"], kind: "req", label: "a2", rate: 0.3, speed: 35 }]; return p; },
      },
      {
        short: "Check", chapter: "technique", title: "Your code checks every call",
        body: ["Before anything runs, <b>your code</b> checks each call. The city is text, the tool is on your approved list, and this caller may read weather.", "Both calls pass. This gate is <b>yours</b>, never the model's."],
        table: { head: ["Check", "a1 and a2"], rows: [["city is text, as the schema says", "pass"], ["tool is on the approved list", "pass"], ["this caller may read weather", "pass"]] },
        metrics: { calls: "2", ok: { v: "2 of 2", tone: "green" }, ans: "–" },
        focus: ["calls", "gate"],
        scene: (p) => { p.ents.gate = gate({ text: "both calls pass", tone: "green" }); p.links.cg = L("calls", "gate");
          p.flows = [{ route: ["cg"], kind: "req", label: "a1", rate: 0.3, speed: 35 }, { route: ["cg"], kind: "req", label: "a2", rate: 0.3, speed: 35 }]; return p; },
      },
      {
        short: "Run", chapter: "how", title: "Run both at once",
        body: ["The two calls do not depend on each other, so your code runs them <b>in parallel</b>. The wait is the slower of the two, not the sum.", "The real tool answers: a1 <b>14°C, cloud</b>; a2 <b>6°C, clear</b>."],
        metrics: { calls: "2", ok: { v: "2 of 2", tone: "green" }, ans: "–" },
        focus: ["gate", "tool"],
        scene: (p) => { p.ents.tool = tool([{ text: "a2: 6°C, clear", tone: "green" }, { text: "a1: 14°C, cloud", tone: "green" }]); p.links.gt = L("gate", "tool");
          p.flows = [{ route: ["gt"], kind: "req", label: "Paris", rate: 0.4, speed: 30 }, { route: ["gt"], kind: "req", label: "Oslo", rate: 0.4, speed: 30 }]; return p; },
      },
      {
        short: "Back", chapter: "how", title: "Results go back, matched by call id",
        body: ["Each result is tagged with its <b>call id</b> and added to the model's <b>context</b>. So a2's 6°C lands against the Oslo call, not Paris.", "The model now reads the question, its own two calls and both results, and carries on writing."],
        table: { head: ["Call id", "Asked for", "Result"], rows: [["a1", "Paris", "14°C, cloud"], ["a2", "Oslo", "6°C, clear"]] },
        metrics: { calls: "2", ok: { v: "2 of 2", tone: "green" }, ans: "–" },
        focus: ["tool", "ctx", "model"],
        scene: (p) => { p.ents.ctx = ctx(["Q", "c1", "c2", "r1", "r2"]); p.links.tr = L("tool", "ctx", { via: [[8, 9]] });
          p.flows = [{ route: ["tr"], kind: "res", label: "a1: 14°C", rate: 0.3, speed: 40 }, { route: ["tr"], kind: "res", label: "a2: 6°C", rate: 0.3, speed: 40 }]; return p; },
      },
      {
        short: "Answer", chapter: "solution", title: "The model finishes the answer",
        body: ["The model writes: <em>Paris is 14°C and cloudy; Oslo is 6°C and clear.</em>", "It only ever wrote <b>text</b>. Everything that touched the world, the checking and the fetching, was done by <b>your code</b>."],
        metrics: { calls: "2", ok: { v: "2 of 2", tone: "green" }, ans: { v: "fetched facts", tone: "green" } },
        focus: ["model", "you", "ctx"],
        scene: (p) => { p.ents.ctx = ctx(["Q", "c1", "c2", "r1", "r2", "A"]); p.ents.you = Object.assign({}, you, { tags: [{ text: "14°C cloudy, 6°C clear", tone: "green" }] });
          p.flows = [{ route: ["um"], kind: "res", label: "answer", reverse: true, rate: 0.35, speed: 40 }]; return p; },
      },
      {
        short: "No tool", chapter: "problem", title: "Take the tool away: a confident guess",
        body: ["Empty the catalogue and ask again. The model does the only thing it can: predict likely next words. With no live data, it <b>invents</b> plausible numbers.", "Fluent, specific and made up. This is why tools exist: to replace a <b>guess</b> with a fact."],
        pair: [{ title: "With the tool", text: "Paris is 14°C and cloudy; Oslo is 6°C and clear.", tone: "green" }, { title: "No tool", text: "Paris is around 18°C and sunny; Oslo about 11°C.", tone: "red" }],
        metrics: { calls: "0", ok: "–", ans: { v: "invented", tone: "red" } },
        focus: ["model", "cat", "you"],
        scene: (p) => { p.ents.cat = cat(true); p.ents.ctx = Object.assign(ctx(["Q", "A"], ["A"]), { state: "dim" });
          for (const k of ["calls", "gate", "tool"]) p.ents[k] = Object.assign({}, p.ents[k], { state: "dim", tags: [] });
          p.ents.you = Object.assign({}, you, { tags: [{ text: "18°C sunny, 11°C: made up", tone: "red" }] });
          p.flows = [{ route: ["um"], kind: "bad", label: "a guess", reverse: true, rate: 0.35, speed: 40 }]; return p; },
      },
      {
        short: "No checks", chapter: "problem", title: "Skip the checks: a perfect call does harm",
        body: ["A <b>retrieved page</b> slipped a hidden command into the context. The model writes a well-formed call: city <em>Paris; DROP accounts</em>, a command that would delete data.", "With no checks, the tool receives it exactly as written. <b>Structure is not truth</b>: a correctly shaped request can still be hostile."],
        callout: { kind: "warn", text: "Treat the model as an untrusted source. Check the schema, who is asking, what they may do and the values, on every call." },
        metrics: { calls: "1", ok: { v: "checks skipped", tone: "red" }, ans: { v: "hostile call ran", tone: "red" } },
        focus: ["page", "calls", "gate", "tool"],
        scene: (p) => { p.ents.cat = cat(false); p.ents.page = page; p.ents.you = you;
          p.ents.calls = calls([{ text: "a1: city Paris; DROP accounts", tone: "red" }], { pile: 1, label: "One call", state: "hot" });
          p.ents.gate = gate({ text: "checks skipped", tone: "red" }, { state: "dead" });
          p.ents.tool = tool([{ text: "runs it as written", tone: "red" }], { state: "hot" });
          p.ents.ctx = Object.assign(ctx(["Q", "c1"], ["c1"]), { state: "dim" });
          p.links.pm = L("page", "model", { style: "red" });
          p.flows = [{ route: ["pm"], kind: "bad", label: "hidden command", rate: 0.3, speed: 35 }, { route: ["mc", "cg", "gt"], kind: "bad", label: "DROP", rate: 0.35, speed: 40 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["The model <b>never runs</b> anything; it writes a structured request.", "You hand it a <b>catalogue</b>: a name, a description and an argument schema for each tool.", "<b>Your code</b> checks every call, runs the real tool and sends the result back.", "<b>Call ids</b> pair each result with its call; independent calls run in parallel.", "No tool means a <b>guess</b>; no checks means a hostile call runs. Structure is not truth."],
        metrics: { calls: "2", ok: { v: "2 of 2", tone: "green" }, ans: { v: "fetched facts", tone: "green" } },
        frame: "all",
        scene: (p) => { delete p.ents.page; p.ents.calls = calls(CALL_TAGS); p.ents.gate = gate({ text: "both calls pass", tone: "green" }); p.ents.tool = tool([]);
          p.ents.ctx = ctx(["Q", "c1", "c2", "r1", "r2", "A"]); p.ents.you = you; p.links = LINKS();
          p.flows = [{ route: ["mc", "cg", "gt"], kind: "req", rate: 0.3, speed: 40 }, { route: ["tr"], kind: "res", rate: 0.3, speed: 40 }, { route: ["um"], kind: "res", label: "answer", reverse: true, rate: 0.25, speed: 40 }]; return p; },
      },
    ],
  };
})();
