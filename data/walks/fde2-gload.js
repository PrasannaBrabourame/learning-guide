/* Walkthrough on day two's "Under load" tab: a hundred sessions lean on one shared refund system; it slows from
   one second to fifteen, the model retries, each retry re-sends a longer history, and the blast shows up as cost,
   quota errors, invented answers and saturation. A circuit breaker, a fallback and an incident contain it; cost is
   measured on every span and governed at three altitudes. Numbers are the tab's cascade at its defaults
   (100 sessions, 3 retries). Drawn by assets/walk.js. */
(window.WALKS = window.WALKS || {})["fde2-gload"] = (function () {
  const put = (e, extra) => Object.assign({}, e, extra);
  const crowd = { type: "crowd", x: -9, y: 6, n: 5, s: 1.1, label: "100 sessions" };
  const agent = { type: "block", x: -2, y: 2, glyph: "agent", tint: "orange", s: 1.2, label: "Refund agent" };
  const model = { type: "model", x: -10, y: -6, glyph: "AI", tint: "violet", s: 1, label: "Model API" };
  const dep = { type: "db", x: 6, y: -2, s: 1.1, tint: "violet", label: "Shared refund system" };
  const waitb = { type: "bar", x: 2, y: -12, v: 1, max: 61, h: 50, ghost: true, tint: "teal", label: "A customer waits" };
  const tokb = { type: "bar", x: 7, y: -14, v: 2000, max: 17000, h: 50, ghost: true, tint: "amber", label: "Tokens per request" };
  const clock = { type: "timeline", x: 1, y: 12, unit: 0.95, segs: [{ w: 3, tint: "green", text: "normal" }, { w: 5, tint: "red", text: "degraded" }, { w: 4, tint: "green", text: "normal" }], label: "12 minutes" };
  const breaker = { type: "block", x: 2, y: 0, glyph: "stop", tint: "rose", s: 0.95, label: "Circuit breaker" };
  const said = (lines) => ({ type: "panel", x: -10, y: -6, dx: 36, dy: -40, title: "tool result, in the model's context", lines });
  const human = { type: "person", x: 12, y: 6, tint: "sand", label: "Person on call" };
  const transcript = { type: "doc", x: 7, y: 9, s: 1.1, label: "Transcript" };
  const prices = { type: "doc", x: 2, y: -12, s: 1.3, lines: 4, tint: "paper", label: "Published prices" };
  const cost = (lines) => ({ type: "panel", x: -10, y: -6, dx: 36, dy: -40, title: "after-model callback", lines });
  const heights = { type: "layers", x: -22, y: -6, s: 1.25, items: [{ text: "organisation", tint: "violet" }, { text: "project or team", tint: "blue" }, { text: "session", tint: "teal" }], label: "Three altitudes" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const T = (text, tone, more) => [Object.assign({ text, tone }, more || {})];
  return {
    title: "One slow system, a hundred sessions, and a bill twenty times bigger",
    summary: "A hundred sessions of a refund agent lean on one shared refund system. When it slows from one second to fifteen, the model retries, every retry re-sends a longer history, and the damage shows up as cost, quota errors, invented answers and a saturated runtime. A circuit breaker, a fallback and an incident contain it; then cost is measured on every span and governed at three altitudes.",
    plain: "when many copies of an agent share one slow system, they all retry at once, each retry costs more than the last, and the slow system gets slower. The fix is to stop calling it after a few failures, tell the model plainly that it is down, give it a safe plan B, and page a person. Then put a price on every model call and set budgets for a session, a team and the whole company.",
    reallife: "A call centre where one supplier's phone line goes slow. Every operator redials three times, so the supplier gets four times the calls and goes slower still, and operators start guessing answers to clear the queue. The breaker is the supervisor announcing \"the supplier is down, stop redialling, use the printed price list or take a callback number\".",
    startby: "Press Next and watch the two bars on the right: how long a customer waits, and how many tokens one request burns. They shoot up when the shared system slows, and fall when the breaker opens. Arrow keys work too.",
    terms: [
      ["session", "one customer's conversation with the agent"],
      ["shared dependency", "a system that many sessions all rely on, here the refund system"],
      ["dependency", "another system the agent's tools must call to do their job"],
      ["fleet", "all the running copies of the agent together"],
      ["timeout", "giving up on a call that took too long to answer"],
      ["retry", "making the same call again after a failure"],
      ["vicious cycle", "retries add load, the system slows further, which causes more retries"],
      ["token", "a chunk of text, about three quarters of a word; models are paid for by the token"],
      ["context growth", "each retry re-sends the whole history plus the error, so attempts get dearer"],
      ["fan-out", "one request becoming several calls"],
      ["model API", "the service the agent calls to run the model"],
      ["API", "a defined way for one system to ask another for something"],
      ["quota", "the most tokens or calls a shared account may use in a period"],
      ["429", "the error code a service sends back when the shared quota is used up"],
      ["hallucination", "a confident answer the model made up"],
      ["invented answer", "a confident reply with no tool result behind it"],
      ["runtime", "the platform the agent's code runs on"],
      ["saturation", "the runtime running out of room to take more work"],
      ["throughput", "how much real work the fleet completes per minute"],
      ["circuit breaker", "a switch in the tool that stops calling a dependency after it has failed a few times"],
      ["tool result", "what a tool hands back to the model, read as part of its context"],
      ["context", "everything the model reads before it answers"],
      ["telemetry", "the records a system keeps about itself: logs, traces and numbers"],
      ["fallback ladder", "the ordered list of what to do instead"],
      ["cached answer", "an earlier answer kept for reuse: stale but true"],
      ["transcript", "the written record of the conversation so far"],
      ["incident", "a recorded outage with someone responsible for fixing it"],
      ["first-line agent", "an agent that investigates a problem first and reports to a person"],
      ["span", "one timed step inside a trace, such as one model call"],
      ["trace", "the step-by-step record of one request"],
      ["after-model callback", "your code that the framework runs right after each model call"],
      ["input tokens", "the text sent to the model, counted in tokens"],
      ["output tokens", "what comes back from the model; usually priced several times higher than input"],
      ["dry run", "a call that only reports what something would cost, without doing it"],
      ["tenant", "one customer or team sharing the platform"],
      ["token budget", "a cap on tokens one session may consume"],
      ["step budget", "a cap on how many steps or tool calls one session may take"],
      ["cost-aware routing", "sending easy requests to a cheaper model"],
      ["reserved capacity", "model throughput bought in advance; a capacity guarantee, not a saving"],
      ["billing export", "the itemised bill landing in a warehouse table"],
      ["warehouse", "a database built for storing and analysing large amounts of records"],
      ["chargeback", "billing each team for its own usage"],
    ],
    metrics: [{ k: "wait", label: "A customer waits" }, { k: "tok", label: "Tokens, at peak" }, { k: "inv", label: "Invented answers" }, { k: "quota", label: "Minutes over quota" }],
    legend: [{ kind: "req", label: "a request" }, { kind: "slow", label: "a slow call, or a retry" }, { kind: "bad", label: "a timeout or an error" }, { kind: "msg", label: "a plain message back" }, { kind: "write", label: "a hand-off" }],
    goals: [
      { text: "Why retries make a slow system slower", step: 2 },
      { text: "Why twice the traffic can cost twenty times the tokens", step: 3 },
      { text: "The breaker, the fallback ladder and the incident", step: 6 },
      { text: "Where cost is measured, and the three altitudes that govern it", step: 8 },
    ],
    steps: [
      {
        short: "A fleet", chapter: "problem", title: "One agent is cheap. A hundred share one system",
        body: ["One agent costs a few dollars a month. A fleet does not simply cost more of the same, because every <b>session</b> leans on the same <b>shared dependency</b>.", "Here 100 sessions all reach one refund system, which answers in about a second. When it degrades, the fleet behaves in a way no spreadsheet predicts."],
        metrics: { wait: "about 1 s", tok: "normal", inv: 0, quota: 0 },
        scene: { ents: { crowd, agent, model, dep: put(dep, { tags: T("about 1 s per call", "green") }), waitb: put(waitb, { tags: T("about 1 s", "muted") }), tokb: put(tokb, { tags: T("2,000", "muted") }) },
          links: { ca: L("crowd", "agent"), am: L("agent", "model"), ad: L("agent", "dep") },
          flows: [{ route: ["ca"], kind: "req", rate: 0.5 }, { route: ["ad"], kind: "req", back: "res", bounce: true, rate: 0.45 }, { route: ["am"], kind: "req", back: "res", bounce: true, rate: 0.3 }] },
      },
      {
        short: "It slows", chapter: "problem", title: "The shared system slows, and the model blames itself",
        body: ["Between minutes 4 and 8 the refund system slows from <b>one second to fifteen</b>. The model cannot tell a <b>timeout</b> from its own mistake, so it assumes it did something wrong and <b>retries</b>.", "Each retry adds load to the slow system, which gets slower, which causes more retries: the <b>vicious cycle</b>. With 3 retries a customer waits up to 61 seconds."],
        callout: { kind: "warn", text: "A timeout says nothing about who was wrong. The model guesses it was its own fault, and tries again." },
        changes: ["~ Refund system: 1 s → 15 s per call", "~ A customer waits up to 61 s"],
        metrics: { wait: { v: "61 s", tone: "red" }, tok: { v: "climbing", tone: "amber" }, inv: 0, quota: 0 },
        focus: ["agent", "dep", "waitb", "clock"],
        scene: (p) => { p.ents.dep = put(dep, { tint: "rose", state: "hot", tags: T("15 s per call", "red") }); p.ents.agent = put(agent, { tags: T("retry, retry, retry", "amber") }); p.ents.waitb = put(waitb, { v: 61, tint: "red", tags: T("61 s", "red") }); p.ents.clock = clock;
          p.flows = [{ route: ["ca"], kind: "req", rate: 0.5 }, { route: ["ad"], kind: "slow", label: "retry", back: "bad", backLabel: "timeout", bounce: true, rate: 0.8 }]; return p; },
      },
      {
        short: "Dearer tries", chapter: "concept", title: "Every retry re-sends the whole history",
        body: ["A retry is not a cheap repeat. It re-sends the <b>whole history</b> plus the error, so each attempt costs more than the last: <b>context growth</b>.", "With 3 retries one request costs <b>17,000 tokens instead of 2,000</b>. Multiply by <b>fan-out</b>, one request becoming several calls, and by the traffic: twice the traffic becomes twenty times the tokens."],
        table: { head: ["What", "Tokens"], rows: [["One request, healthy", "2,000"], ["One request, 3 retries", "17,000"], ["The fleet, at peak", "8.5 times normal"]] },
        changes: ["~ Tokens per request: 2,000 → 17,000"],
        metrics: { wait: { v: "61 s", tone: "red" }, tok: { v: "8.5 times", tone: "red" }, inv: 0, quota: 0 },
        focus: ["agent", "model", "tokb"],
        scene: (p) => { p.ents.tokb = put(tokb, { v: 17000, tint: "red", tags: T("17,000", "red") }); p.ents.agent = put(agent, { tags: T("re-sends it all, 4 times", "amber") });
          p.flows = [{ route: ["ca"], kind: "req", rate: 0.5 }, { route: ["ad"], kind: "slow", back: "bad", bounce: true, rate: 0.8 }, { route: ["am"], kind: "heavy", label: "history + error", rate: 0.6 }]; return p; },
      },
      {
        short: "The blast", chapter: "problem", title: "The blast has four faces",
        body: ["The damage spreads four ways. The model API answers <b>429</b> once the shared quota is used up. After the third failed attempt the model <b>invents the balance</b> rather than admit it has nothing.", "And the <b>runtime</b> is not infinitely elastic: it saturates, and real work drops to 100 interactions a minute."],
        table: { head: ["Face", "In this run"], rows: [["Cost", "8.5 times the tokens at peak"], ["Quota", "429 errors for 5 minutes"], ["Hallucination", "150 invented answers"], ["Saturation", "100 interactions a minute"]] },
        changes: ["+ 429: quota used up", "+ 150 invented answers"],
        metrics: { wait: { v: "61 s", tone: "red" }, tok: { v: "8.5 times", tone: "red" }, inv: { v: 150, tone: "red" }, quota: { v: 5, tone: "red" } },
        focus: ["crowd", "agent", "model", "dep"],
        scene: (p) => { p.ents.model = put(model, { tint: "rose", tags: T("429: quota used up", "red") }); p.ents.agent = put(agent, { tint: "rose", tags: T("invents a balance", "red") }); p.ents.crowd = put(crowd, { tags: T("150 told a made-up balance", "red") });
          p.flows = [{ route: ["ca"], kind: "req", back: "bad", bounce: true, rate: 0.5 }, { route: ["ad"], kind: "slow", back: "bad", bounce: true, rate: 0.8 }, { route: ["am"], kind: "heavy", back: "bad", backLabel: "429", bounce: true, rate: 0.6 }]; return p; },
      },
      {
        short: "Breaker", chapter: "technique", title: "A circuit breaker cuts the blind call",
        body: ["Put a <b>circuit breaker</b> in the tool. After three failures it opens and stops calling the slow system.", "Instead of a timeout, the tool returns a plain message: unavailable, do not retry, follow the fallback. It reaches the model as an ordinary <b>tool result</b> and is recorded in telemetry, so the model tells the truth, fast."],
        callout: { kind: "idea", text: "Now the model can say: \"I verified your account; our refund system is currently unavailable, so I cannot…\" True, and quick." },
        changes: ["+ Circuit breaker: opens after three failures", "~ A customer waits: 61 s → 2.4 s", "~ Invented answers: 150 → 60"],
        metrics: { wait: { v: "2.4 s", tone: "green" }, tok: "1.8 times", inv: { v: 60, tone: "amber" }, quota: { v: 0, tone: "green" } },
        focus: ["agent", "breaker", "said", "waitb"],
        scene: (p) => { p.ents.breaker = put(breaker, { tags: T("open", "red") }); delete p.links.ad; p.links.ab = L("agent", "breaker"); p.links.bd = L("breaker", "dep", { style: "red" });
          p.ents.said = said(["status: unavailable", "dependency: refund system", "do not retry", "= follow the fallback"]);
          p.ents.model = model; p.ents.agent = put(agent, { tags: T("no fallback: improvises", "amber") }); p.ents.crowd = put(crowd, { tags: T("60 still invented", "amber") });
          p.ents.waitb = put(waitb, { v: 2.4, tint: "green", tags: T("2.4 s", "green") }); p.ents.tokb = put(tokb, { v: 2300, tint: "green", tags: T("retries stopped", "green") });
          p.flows = [{ route: ["ca"], kind: "req", rate: 0.5 }, { route: ["ab"], kind: "req", back: "msg", backLabel: "unavailable", bounce: true, rate: 0.6 }, { route: ["am"], kind: "req", back: "res", bounce: true, rate: 0.35 }]; return p; },
      },
      {
        short: "Fallback", chapter: "technique", title: "A fallback ladder, and someone to fix it",
        body: ["The <b>fallback ladder</b> says what to do instead, and it differs by failure. A model or quota problem steps down to a smaller, faster model. A data problem serves a <b>cached answer</b>, or hands off to a person with the <b>transcript</b>.", "Then open an <b>incident</b>. The model cannot fix the refund system, so raise the log to an error and alert someone, or let a first-line agent investigate and report to a human."],
        table: { head: ["The problem", "Fallback"], rows: [["Model or quota", "a smaller, faster model"], ["Data or a dependency", "a cached answer, or a person with the transcript"], ["Either way", "open an incident"]] },
        changes: ["+ Hand-off to a person, with the transcript", "~ Invented answers: 60 → 0"],
        metrics: { wait: { v: "2.4 s", tone: "green" }, tok: "1.8 times", inv: { v: 0, tone: "green" }, quota: { v: 0, tone: "green" } },
        focus: ["agent", "human", "transcript", "dep"],
        scene: (p) => { delete p.ents.said; p.ents.human = put(human, { tags: T("incident open", "amber") }); p.ents.transcript = transcript; p.ents.agent = agent; p.ents.crowd = put(crowd, { tags: T("told the truth, fast", "green") });
          p.links.ah = L("agent", "transcript"); p.links.th = L("transcript", "human"); p.links.dh = L("dep", "human", { style: "dashed" });
          p.flows = [{ route: ["ca"], kind: "req", rate: 0.5 }, { route: ["ab"], kind: "req", back: "msg", bounce: true, rate: 0.5 }, { route: ["ah", "th"], kind: "write", label: "hand-off", rate: 0.4 }, { route: ["dh"], kind: "bad", label: "alert", rate: 0.3 }]; return p; },
      },
      {
        short: "Price it", chapter: "how", title: "Put a price on every model call",
        body: ["The number to track is <b>tokens</b>: per model call, per session, per tenant. The platform records inputs, outputs and latency, but not cost.", "So add cost yourself, in the <b>after-model callback</b>: input and output tokens times the published price, written on each <b>span</b>. A <b>dry run</b> pricing call costs nothing."],
        changes: ["+ A price on every span", "+ Published prices, read with a free dry run"],
        metrics: { wait: { v: "2.4 s", tone: "green" }, tok: "1.8 times", inv: { v: 0, tone: "green" }, quota: { v: 0, tone: "green" } },
        focus: ["model", "cost", "prices", "agent"],
        scene: (p) => { delete p.ents.waitb; delete p.ents.tokb; delete p.ents.clock; delete p.ents.transcript; delete p.ents.human; delete p.links.ah; delete p.links.th; delete p.links.dh;
          p.ents.crowd = crowd; p.ents.prices = prices; p.ents.cost = cost(["input tokens × input price", "output tokens × output price", "= cost, written on the span"]);
          p.links.pm = L("prices", "model", { style: "dashed" });
          p.flows = [{ route: ["ca"], kind: "req", rate: 0.5 }, { route: ["am"], kind: "req", back: "res", bounce: true, rate: 0.5 }, { route: ["pm"], kind: "ping", label: "dry run: free", rate: 0.3 }]; return p; },
      },
      {
        short: "Altitudes", chapter: "solution", title: "Govern the cost at three altitudes",
        body: ["The <b>session</b> contains the blast locally: a token and step budget stops one runaway session mid-flight. The <b>project or team</b> shapes spend: cost-aware routing between a large and a small model, and sizing reserved capacity.", "The <b>organisation</b> governs globally: billing export to the warehouse with labels, chargeback to each team, and alerts and quotas per tenant."],
        table: { head: ["Altitude", "Controls"], rows: [["Session", "token and step budget"], ["Project or team", "cost-aware routing, reserved capacity"], ["Organisation", "billing export, chargeback, quotas per tenant"]] },
        changes: ["+ Three altitudes of control"],
        metrics: { wait: { v: "2.4 s", tone: "green" }, tok: "1.8 times", inv: { v: 0, tone: "green" }, quota: { v: 0, tone: "green" } },
        focus: ["heights", "crowd", "agent"],
        scene: (p) => { delete p.ents.cost; delete p.ents.prices; delete p.links.pm; p.ents.heights = heights; p.ents.crowd = put(crowd, { tags: T("1 runaway session stopped", "amber") });
          p.flows = [{ route: ["ca"], kind: "req", rate: 0.5 }, { route: ["ab"], kind: "req", back: "msg", bounce: true, rate: 0.4 }, { route: ["am"], kind: "req", back: "res", bounce: true, rate: 0.4 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Many sessions share one dependency, so one slow system hits the whole <b>fleet</b>.", "The model reads a timeout as its own mistake and <b>retries</b>; each retry re-sends the history, so 2,000 tokens become 17,000.", "The blast has four faces: <b>cost</b>, <b>429</b> quota errors, <b>invented answers</b> and saturation.", "A <b>circuit breaker</b> returns a plain \"unavailable, do not retry\" as a tool result; a <b>fallback</b> and an <b>incident</b> finish the job.", "Price every span in the after-model callback, then govern at the session, the team and the organisation."],
        metrics: { wait: { v: "2.4 s", tone: "green" }, tok: "1.8 times", inv: { v: 0, tone: "green" }, quota: { v: 0, tone: "green" } },
        frame: "all",
      },
    ],
  };
})();
