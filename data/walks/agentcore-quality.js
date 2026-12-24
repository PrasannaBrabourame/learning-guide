/* Walkthrough on the AgentCore lab's Observe & prove tab: one request becomes a trace that shows where
   the time went and which step broke, a second comes back as a clean 200 that was wrong, linked spans
   and an evaluator prove it, and a prompt change that raises the average is still blocked at the gate. */
(window.WALKS = window.WALKS || {})["agentcore-quality"] = (function () {
  const cust = { type: "person", x: -6, y: 12, s: 1.3, label: "A customer" };
  const agent = { type: "block", x: -5, y: 5, glyph: "agent", tint: "orange", s: 1.3, label: "The agent" };
  const model = { type: "chip", x: -9, y: -5, glyph: "model", s: 1.1, label: "The model" };
  const tool = { type: "block", x: -3.5, y: -8.5, tint: "amber", s: 1.05, label: "A tool" };
  const retr = { type: "db", x: -3.5, y: -8.5, tint: "teal", label: "Retriever" };
  const S = (w, tint, text, state) => ({ w, tint, text: text || "", state });
  const strip = (segs, label, tags) => ({ type: "timeline", x: 9, y: 1, unit: 0.55, s: 1.2, segs, label, tags });
  /* slices as long as the steps took, in hundreds of milliseconds: the small steps before the model,
     the model choosing a tool, the policy check and the tool call, the model writing, memory saving */
  const base = (lit) => [S(1.7, "blue", "", lit && "dim"), S(6.2, "violet", "model", lit && "lit"), S(2.69, "amber", "tool", lit && "dim"), S(5.4, "violet", "model", lit && "lit"), S(0.35, "blue", "", lit && "dim")];
  const failed = [S(1.7, "blue"), S(6.2, "violet", "model"), S(2.69, "red", "tool"), S(9, "violet", "retry"), S(5.4, "violet", "model"), S(0.35, "blue")];
  const stored = (n) => [S(2, "amber"), S(2, "orange"), S(2, "violet"), S(2, "teal", "", "hot"), S(2, "slate"), S(2, "red")].slice(0, n);
  const coll = { type: "block", x: 7, y: 13, tint: "teal", s: 0.95, label: "Collector" };
  const back = { type: "db", x: 15, y: 9, tint: "slate", label: "Backend: trace store" };
  const judge = { type: "block", x: 17, y: 1, tint: "violet", s: 1.05, label: "Evaluator" };
  const gate = { type: "block", x: 5, y: 7, glyph: "gate", tint: "slate", s: 1.25, label: "The gate" };
  const bar = (x, v, tint, label, text, tone) => ({ type: "bar", x, y: 0, v, max: 1, ghost: true, w: 1.3, tint, label, tags: [{ text, tone }] });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const ask = { route: ["c"], kind: "req", label: "question", back: "res", bounce: true, rate: 0.3 };
  const think = { route: ["m"], kind: "req", back: "res", bounce: true, rate: 0.3 };
  const call = { route: ["t"], kind: "req", back: "res", bounce: true, rate: 0.3 };
  return {
    title: "See it, then prove it: one request, traced and scored",
    summary: "One request is traced step by step to find where the time went and which step broke. A second comes back fast with a clean 200 and is still wrong, and only linked spans and an evaluator show it. Then a prompt change lifts the average while the scores that matter fall, and the gate blocks it.",
    plain: "observability answers one question: what did the agent actually do? Evaluation answers another: was that any good, and is it getting better? A trace shows every step of a request and how long each took. An evaluator scores the answer. This walk follows one request through both, then one change through the gate that decides whether it ships.",
    reallife: "A parcel tracking page. Each scan says where the parcel is and how long it sat there, so the delay turns out to be one depot, not the whole journey. And a parcel marked delivered can still be at the wrong door, so someone has to check it arrived right.",
    startby: "Press Next to send one request. Watch its trace appear as a strip of slices, one colour per kind of step, and see which slices are widest. Arrow keys work too.",
    terms: [
      ["observability", "seeing what the agent actually did, step by step, with timings"],
      ["evaluation", "scoring whether what it did was any good, and whether it is getting better"],
      ["agent", "a program that uses a model to decide what to do, and calls tools to do it"],
      ["model", "the AI that reads the request, reasons, and writes the answer"],
      ["tool", "an ordinary function the model can choose to call, such as looking up an order"],
      ["ms", "milliseconds: thousandths of a second; 1634 ms is about a second and a half"],
      ["trace", "the record of one whole request, end to end"],
      ["span", "one step inside a trace, with its own start and end time"],
      ["session", "the whole conversation, which can hold many requests"],
      ["cold start", "the extra wait while a fresh sealed machine starts up for a new session"],
      ["identity", "the step that checks who is calling and hands the agent its pass"],
      ["memory", "what the agent still knows from earlier: read at the start, written at the end"],
      ["gateway", "the single door the agent reaches its tools through"],
      ["policy", "the rules that decide whether a tool call is allowed"],
      ["CPU", "the computer's processor; it sits idle while the agent waits on the model, so that time is not billed"],
      ["HTTP 200", "the success status code: the request completed. It says nothing about whether the answer was right"],
      ["dashboard", "a screen of charts that shows whether a service looks healthy"],
      ["metric", "a number counted over time, such as latency or error rate: cheap and always on, but averaged over many requests"],
      ["latency", "how long the user waits"],
      ["log", "a line of text a service writes as it runs: detailed, but hard to connect across services"],
      ["retriever", "the step that fetches documents for the model"],
      ["stale", "out of date: a document that no longer reflects the truth"],
      ["OpenTelemetry", "a vendor-neutral standard for sending traces, so any tool can read them"],
      ["traceparent", "the header that carries the trace id from service to service, so every service's spans join the same trace"],
      ["trace id", "the shared number that ties every span of one request together"],
      ["collector", "the service that receives spans, processes them, and passes them to a backend"],
      ["backend", "where traces are stored and viewed"],
      ["attribute", "a labelled fact attached to a span: which model, how many tokens, which document"],
      ["tokens", "the pieces of text a model reads and writes; you are billed per token"],
      ["orphan fragment", "a span with no parent trace to attach to"],
      ["sampling", "keeping only a fraction of traces to save cost"],
      ["head sampling", "deciding whether to keep a trace before the request finishes"],
      ["tail sampling", "deciding after the trace is complete, so the slow and the wrong can be kept"],
      ["evaluator", "a check that scores the answer's quality and adds its own span to the trace"],
      ["ground truth", "the known-correct answer you score against"],
      ["LLM judge", "a large language model used to grade an answer"],
      ["assertions", "free-text facts the answer must satisfy, such as \"price is present\""],
      ["expected_response", "what the final answer should say"],
      ["expected_trajectory", "the tools the agent must call, in order"],
      ["trajectory", "the sequence of steps the agent actually took"],
      ["goal success rate", "how often a whole session got the user what they came for"],
      ["correctness", "whether the answer is right"],
      ["faithfulness", "sticking to the facts the agent was given instead of making things up"],
      ["helpfulness", "how useful the answer is to the person asking"],
      ["conciseness", "saying it in as few words as it needs"],
      ["tool selection accuracy", "how often the agent picks the right tool"],
      ["leaderboard", "a public ranking of models by their scores on fixed test questions"],
      ["dataset", "a set of test cases, here built from your own traffic"],
      ["gate", "the rule that decides whether a change is allowed to ship"],
      ["critical metric", "a score the gate checks on its own; here a fall of more than 0.03 blocks the change"],
      ["regression", "something that used to work and now works less well"],
      ["prompt", "the written instructions the agent's model works from"],
      ["on-demand", "evaluation run on a dataset in the build pipeline, before a change ships"],
      ["online", "evaluation run on sampled live traffic, all the time, after a change ships"],
      ["drift", "quality slowly sliding after a release, with no error to show it"],
    ],
    metrics: [{ k: "time", label: "Total time" }, { k: "model", label: "Waiting on the model" }, { k: "bad", label: "Failed spans" }, { k: "score", label: "Answer quality" }],
    legend: [{ kind: "req", label: "a request or a call" }, { kind: "res", label: "a reply" }, { kind: "write", label: "spans sent on" }, { kind: "bad", label: "a failure or a block" }],
    goals: [
      { text: "What a trace and a span are", step: 2 },
      { text: "Why the model sets the floor on speed", step: 3 },
      { text: "How a broken step shows up in a trace", step: 4 },
      { text: "Why a clean 200 can still be wrong, and what it takes to see it", step: 6 },
      { text: "Why a gate checks each critical metric, not the average", step: 8 },
    ],
    steps: [
      {
        short: "Black box", chapter: "problem", title: "An answer came back. Where did the time go?",
        body: ["A customer asks the agent a question. The answer arrives after <b>1634 ms</b>, about a second and a half.", "From outside you see only the wait. Was it the model, the tool or the agent's own code? Without a view inside, you can only guess."],
        callout: { kind: "warn", text: "A system that can answer differently each time, and that you cannot see inside, is one you can only apologise for." },
        metrics: { time: "1634 ms", model: { v: "unknown", tone: "amber" }, bad: { v: "unknown", tone: "amber" }, score: { v: "not measured", tone: "amber" } },
        focus: ["cust", "agent", "model", "tool"],
        scene: { ents: { cust: Object.assign({}, cust, { tags: [{ text: "waited 1634 ms", tone: "amber" }] }), agent, model, tool },
          links: { c: L("cust", "agent"), m: L("agent", "model"), t: L("agent", "tool") }, flows: [ask, think, call] },
      },
      {
        short: "Spans", chapter: "concept", title: "Turn the request into a trace",
        body: ["Switch on tracing, and the request becomes a <b>trace</b>: the record of one whole request, end to end.", "Each step inside it is a <b>span</b>, with its own start and end. This request has 11 spans. On the strip, the longer a slice, the longer its steps took."],
        table: { head: ["Word", "What it means here"], rows: [["Session", "the whole conversation"], ["Trace", "one request through the agent, end to end"], ["Span", "one step inside it: a model call, a tool call, a look in memory"]] },
        changes: ["+ A trace of 11 spans, laid out by time"],
        metrics: { time: "1634 ms", bad: { v: "0", tone: "green" }, score: { v: "not measured", tone: "amber" } },
        focus: ["agent", "model", "tool", "trace"],
        scene: (p) => { p.ents.cust = cust; p.ents.trace = strip(base(false), "This request's trace");
          p.links.tr = L("agent", "trace", { style: "dashed" });
          p.flows = [ask, think, call, { route: ["tr"], kind: "write", rate: 0.45 }]; return p; },
      },
      {
        short: "The floor", chapter: "insight", title: "The model is the floor",
        body: ["Read the widest slices. Both violet ones are the model: reasoning and choosing a tool (620 ms), then writing the answer (540 ms).", "That is <b>1160 ms, 71%</b> of the wait. The tools take 314 ms. Everything else is small change: <b>the model is the floor</b>."],
        table: { head: ["Spans in this trace", "Time"], rows: [["Runtime: a cold start", "40 ms"], ["Identity: check the caller, issue the agent's pass", "12 + 18 ms"], ["Memory: read at the start, write at the end", "55 + 35 ms"], ["Gateway: search 8 tools, policy check, call the tool", "45 + 9 + 260 ms"], ["Model: reason, then write the answer", "620 + 540 ms"]] },
        callout: { kind: "tip", text: "CPU is billed only for the time the agent is not waiting on the model: about 474 ms of this request." },
        changes: ["~ The two model slices lit: 1160 of 1634 ms"],
        metrics: { time: "1634 ms", model: { v: "1160 ms (71%)", tone: "violet" }, bad: { v: "0", tone: "green" }, score: { v: "not measured", tone: "amber" } },
        focus: ["model", "trace", "agent"],
        scene: (p) => { p.ents.trace = strip(base(true), "This request's trace");
          p.ents.model = Object.assign({}, model, { state: "lit", tags: [{ text: "1160 ms: 71%", tone: "violet" }] }); return p; },
      },
      {
        short: "Red span", chapter: "technique", title: "When a step breaks, its span turns red",
        body: ["Now the tool call fails. Its span turns <b>red</b>, and a new model span follows it: the model recovering and retrying, 900 ms more.", "The trace says exactly which span failed and what ran after it. No guessing, and no reading every log."],
        table: { head: ["Break this", "The trace shows"], rows: [["The tool call fails", "a red tool span, then 900 ms of the model retrying"], ["The tool has a slow day", "the tool span grows from 260 to 4200 ms: the tool is the problem, not your agent"], ["Policy says no to the call", "a red policy span, then 380 ms of the model explaining the refusal"]] },
        changes: ["~ The tool span turns red", "+ Model: recover and retry, 900 ms"],
        metrics: { time: { v: "2534 ms", tone: "amber" }, model: { v: "2060 ms (81%)", tone: "violet" }, bad: { v: "1", tone: "red" }, score: { v: "not measured", tone: "amber" } },
        focus: ["tool", "trace", "agent", "model"],
        scene: (p) => { p.ents.model = model; p.ents.tool = Object.assign({}, tool, { state: "dead", tags: [{ text: "call failed", tone: "red" }] });
          p.ents.trace = strip(failed, "This request's trace");
          p.flows = [ask, { route: ["t"], kind: "bad", fail: 0.8, rate: 0.3 }, think, { route: ["tr"], kind: "write", rate: 0.45 }]; return p; },
      },
      {
        short: "200 OK", chapter: "problem", title: "A clean 200, and a wrong answer",
        body: ["Another request, which uses a <b>retriever</b> to fetch documents. It comes back in <b>1.12 s</b> with <b>HTTP 200</b> and no errors. Every dashboard is green.", "But the answer quotes an old figure. The retriever fetched a stale document, and nothing on the dashboards can say so."],
        pair: [{ title: "Metrics", text: "Latency and error rate: cheap and always on, but averaged over many requests. Blind to one wrong answer." }, { title: "Logs", text: "Detailed lines from each service, but hard to connect into one request.", tone: "amber" }],
        changes: ["- The tool", "+ A retriever that fetches documents", "+ Reply: HTTP 200 in 1.12 s"],
        metrics: { time: { v: "1.12 s", tone: "green" }, bad: { v: "0", tone: "green" }, score: { v: "not measured", tone: "amber" } },
        focus: ["cust", "agent", "retr", "model"],
        scene: (p) => { delete p.ents.tool; delete p.ents.trace; delete p.links.t; delete p.links.tr;
          p.ents.retr = retr; p.links.r = L("agent", "retr");
          p.ents.agent = Object.assign({}, agent, { tags: [{ text: "HTTP 200, 1.12 s", tone: "green" }] });
          p.ents.cust = Object.assign({}, cust, { tags: [{ text: "an old figure", tone: "red" }] });
          p.flows = [ask, think, { route: ["r"], kind: "req", label: "fetch", back: "res", bounce: true, rate: 0.3 }]; return p; },
      },
      {
        short: "Plumbing", chapter: "how", title: "Link the spans, collect them, keep them",
        body: ["Every service sends its spans in the <b>OpenTelemetry</b> standard. A <b>traceparent</b> header carries one trace id along, so all the spans join a single trace.", "A <b>collector</b> receives them and passes them to a backend that stores them: one linked trace, 5 spans.", "Attributes on each span carry the detail. The retriever's span names doc#4172, published 2023-04: there is the stale document."],
        table: { head: ["If this breaks", "The backend shows"], rows: [["The collector is down", "0 spans. The app still returned 200, so nobody is alerted: a silent failure"], ["No traceparent passed on", "4 orphan fragments that cannot be joined into one request"], ["Head sampling keeps 1%", "nothing: the one slow, wrong trace was thrown away"]] },
        callout: { kind: "tip", text: "Tail sampling waits until a trace is complete, then keeps the interesting ones: the slow and the wrong." },
        changes: ["+ Collector and backend", "+ One linked trace, 5 spans", "~ The retriever's span: doc#4172, published 2023-04"],
        metrics: { time: { v: "1.12 s", tone: "green" }, bad: { v: "0", tone: "green" }, score: { v: "not measured", tone: "amber" } },
        focus: ["agent", "coll", "back", "trace", "retr"],
        scene: (p) => { p.ents.agent = agent; p.ents.coll = coll; p.ents.back = back;
          p.ents.retr = Object.assign({}, retr, { tags: [{ text: "doc#4172, published 2023-04", tone: "amber" }] });
          p.ents.trace = strip(stored(5), "Stored: one linked trace, 5 spans");
          p.links.ac = L("agent", "coll", { style: "dashed" }); p.links.cb = L("coll", "back");
          p.flows = [ask, { route: ["ac", "cb"], kind: "write", label: "spans", rate: 0.4 }]; return p; },
      },
      {
        short: "Score it", chapter: "solution", title: "An evaluator scores the answer",
        body: ["Observability shows what happened. <b>Evaluation</b> asks whether it was any good. An <b>evaluator</b> scores the answer and adds its own span to the trace.", "This one scores <b>0.31: FAIL</b>. The answer cites a 2023 figure, and the ground truth was updated in 2025. Now the clean 200 is proven wrong."],
        table: { head: ["Evaluator, by level", "Ground truth it needs"], rows: [["Session: goal success rate", "assertions: facts the answer must satisfy"], ["Trace: correctness", "expected_response: what the answer should say"], ["Trace: helpfulness, faithfulness and more", "none: an LLM judge grades it"], ["Tool: trajectory match", "expected_trajectory: the tools, in order"]] },
        callout: { kind: "idea", text: "Public leaderboards test single answers: no actions, no tool choice, no recovery from an error. Only a dataset built from your own traffic measures your agent." },
        changes: ["+ Evaluator span: 0.31, FAIL", "~ Stored trace: 6 spans"],
        metrics: { time: { v: "1.12 s", tone: "green" }, bad: { v: "0", tone: "green" }, score: { v: "0.31 FAIL", tone: "red" } },
        focus: ["back", "trace", "judge", "retr"],
        scene: (p) => { p.ents.judge = Object.assign({}, judge, { tags: [{ text: "0.31: FAIL", tone: "red" }] });
          p.ents.trace = strip(stored(6), "Stored: one linked trace, 6 spans");
          p.links.bj = L("back", "judge", { style: "dashed" });
          p.flows = [{ route: ["ac", "cb"], kind: "write", rate: 0.4 }, { route: ["bj"], kind: "req", label: "score", back: "bad", bounce: true, rate: 0.3 }]; return p; },
      },
      {
        short: "The gate", chapter: "tradeoff", title: "The average rose, and the change is still blocked",
        body: ["You change the <b>prompt</b> and run the test set. Helpfulness and conciseness jump, so the <b>average</b> rises from 0.840 to 0.848.", "But faithfulness falls 0.09 and the trajectory changes. The <b>gate</b> checks each critical metric on its own, and a fall of more than 0.03 blocks the change.", "A gate that watched only the average would ship it: an agent that is more helpful, and makes things up."],
        table: { head: ["Score on the test set", "Before", "After"], rows: [["Faithfulness, critical", "0.88", "0.79"], ["Trajectory exact order, critical", "1.00", "0.85"], ["Tool selection accuracy, critical", "0.92", "0.90"], ["Conciseness", "0.69", "0.83"], ["Average of all six scores", "0.840", "0.848"]] },
        callout: { kind: "tip", text: "Run this gate on-demand, in the build pipeline, before a change ships. Run evaluators online too, on sampled live traffic, to catch drift after it ships." },
        changes: ["- The trace, collector and evaluator", "+ Three scores and the gate", "- The new prompt, blocked"],
        metrics: { score: { v: "faithfulness down 0.09", tone: "red" } },
        focus: ["agent", "gate", "avg", "faith", "traj"],
        scene: (p) => { for (const k of ["retr", "model", "coll", "back", "trace", "judge"]) delete p.ents[k];
          for (const k of ["r", "m", "tr", "ac", "cb", "bj"]) delete p.links[k];
          p.ents.cust = cust; p.ents.agent = Object.assign({}, agent, { tags: [{ text: "a new prompt", tone: "violet" }] });
          p.ents.gate = Object.assign({}, gate, { tags: [{ text: "BLOCKED", tone: "red" }] });
          p.ents.avg = bar(8, 0.848, "blue", "Average", "0.840 to 0.848", "green");
          p.ents.faith = bar(13, 0.79, "red", "Faithfulness", "0.88 to 0.79", "red");
          p.ents.traj = bar(18, 0.85, "red", "Trajectory, exact order", "1.00 to 0.85", "red");
          p.links.g = L("agent", "gate");
          p.flows = [{ route: ["g"], kind: "bad", label: "the change", fail: 0.85, rate: 0.35 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["<b>Observability</b> shows what the agent did; <b>evaluation</b> scores whether it was any good.", "A <b>trace</b> is one request, and each step is a <b>span</b> sized by how long it took. Here the model took 71% of it.", "A broken step shows as a red span, followed by whatever ran after it.", "A clean <b>HTTP 200</b> can still be wrong. Link the spans, keep the collector running, sample with care, and score the answer.", "Gate a change on each <b>critical metric</b>, not on the average."],
        metrics: { score: { v: "faithfulness down 0.09", tone: "red" } },
        frame: "all",
      },
    ],
  };
})();
