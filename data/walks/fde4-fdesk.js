/* Walkthrough on day four's When it goes wrong tab: a wrong answer from a managed service, the assist token
   that lets the provider's engineers rebuild the conversation, what their trace shows, four complaints read
   from the numbers, and the fifth, which is an evaluation to run rather than a ticket. Drawn by assets/walk.js. */
(window.WALKS = window.WALKS || {})["fde4-fdesk"] = (function () {
  const K = 0.85, at = (sx, sy) => ({ x: K * (sy + sx / 2), y: K * (sy - sx / 2) }); /* place by screen position: across, down */
  const cust = Object.assign({ type: "person", label: "The customer", tint: "sand", s: 1.3, tags: [{ text: "the answer was wrong", tone: "red" }] }, at(-24, -3));
  const chat = Object.assign({ type: "device", label: "The chat", screen: "orange", s: 0.95 }, at(-16, -8));
  const app = Object.assign({ type: "block", label: "The app, run by the provider", glyph: "APP", tint: "orange", s: 1.2 }, at(-4, -12));
  const you = Object.assign({ type: "person", label: "You", tint: "teal", s: 1.3 }, at(-15, 2));
  const tok = Object.assign({ type: "doc", lines: 2, s: 1.15, label: "Assist token", tint: "amber" }, at(-7.5, -3));
  const ticket = Object.assign({ type: "doc", lines: 5, s: 1.25, label: "Support ticket", tint: "paper" }, at(0, 0));
  const eng = Object.assign({ type: "person", label: "Support engineer", tint: "blue", s: 1.3 }, at(7, -4));
  const dbg = Object.assign({ type: "block", label: "Internal debugger", glyph: "DEBUG", tint: "blue", s: 1.1 }, at(10, -12));
  const trace = Object.assign({ type: "doc", pile: 3, lines: 6, s: 1.3, label: "The trace", tint: "paper" }, at(16, -4));
  const rank = Object.assign({ type: "layers", s: 0.85, tags: [{ text: "threshold 0.75", tone: "red" }], items: [
    { text: "handbook 0.94, cited", tint: "green" }, { text: "leave policy 0.89, not cited", tint: "blue" }, { text: "onboarding FAQ 0.71, dropped", tint: "red", tone: "red" },
    { text: "benefits 0.38, dropped", tint: "slate" }, { text: "payroll 0.22, dropped", tint: "slate" }] }, at(3, 10));
  const ground = Object.assign({ type: "bar", v: 0.64, max: 1, h: 44, ghost: true, w: 1.5, tint: "amber", label: "Grounding score", tags: [{ text: "0.64", tone: "amber" }] }, at(-7, 11));
  const seg = (w, tint, text, state) => Object.assign({ w, tint, text: text || "" }, state ? { state } : {});
  const lanes = Object.assign({ type: "timeline", unit: 0.42, label: "33.1 seconds, lane by lane", segs: [seg(4.1, "slate", "start"), seg(3.2, "blue", "classify"), seg(1.8, "amber"), seg(3.2, "violet", "turn 1"), seg(2.1, "amber", "call"), seg(18.7, "rose", "turn 2: 36,263 tokens", "bad")] }, at(3, 11));
  const abroad = Object.assign({ type: "person", label: "A user, travelling", tint: "sand", s: 1.3, tags: [{ text: "sees: something went wrong", tone: "red" }] }, at(-8, 9));
  const applog = Object.assign({ type: "doc", lines: 3, s: 1.2, label: "The app's log", tint: "paper", tags: [{ text: "no entry", tone: "muted" }] }, at(3, 8));
  const audit = Object.assign({ type: "doc", lines: 5, s: 1.3, label: "The audit log", tint: "paper", tags: [{ text: "denied: perimeter, ingress", tone: "red" }] }, at(11, 11));
  const back = Object.assign({ type: "block", label: "Their backend", glyph: "BACK", tint: "sand", s: 1.05 }, at(-3, 11));
  const api = Object.assign({ type: "block", label: "The app's API", glyph: "API", tint: "blue", s: 1.05 }, at(9, 8));
  const portal = Object.assign({ type: "device", label: "Their portal", screen: "orange", s: 0.95, tags: [{ text: "still: Authorise", tone: "red" }] }, at(-10, 7));
  const appA = Object.assign({ type: "block", label: "App A", glyph: "A", tint: "violet", s: 1.05, tags: [{ text: "thinking off, policy search", tone: "violet" }] }, at(-4, 8));
  const appB = Object.assign({ type: "block", label: "App B", glyph: "B", tint: "teal", s: 1.05, tags: [{ text: "thinking low, general Q&A", tone: "blue" }] }, at(5, 13));
  const evalr = Object.assign({ type: "block", label: "Evaluation framework", glyph: "EVAL", tint: "green", s: 1.15 }, at(13, 7));
  const batch = Object.assign({ type: "stack", n: 6, tint: "amber", s: 1.0, label: "A batch of questions" }, at(19, 11));
  const L = (from, to, extra) => Object.assign({ from, to, heads: "end" }, extra);
  const tag = (e, text, tone) => Object.assign({}, e, { tags: [{ text, tone }] });
  const clear = (s, ids, links) => { for (const k of ids) delete s.ents[k]; for (const k of links || []) delete s.links[k]; return s; };
  return {
    title: "When it goes wrong: read the trace, then read the numbers",
    summary: "A customer says the answer was wrong. Watch an assist token turn into a support ticket and a full trace, then read four complaints from the numbers in that trace, and see why the fifth is an evaluation to run, not a ticket to raise.",
    plain: "the app is run by the provider, so when an answer goes wrong you cannot see inside it. Copy the chat's assist token into a support ticket, and the provider's engineers can rebuild the conversation: every source and score, every tool call, every second. Most causes are a number that is wrong or a line that says never called. Different answers to the same question are something to measure, not a fault.",
    reallife: "A mechanic's diagnostic printout. The customer says the car is slow; the printout says the engine is fine and the handbrake was on. Reading the printout is the skill; the complaint is only where you start.",
    startby: "Press Next, then read each trace's numbers before the words in the text. Arrow keys work too.",
    terms: [
      ["managed service", "software the provider runs for you; you use it but cannot look inside"],
      ["assist token", "the identifier of one conversation, which the provider's engineers use to rebuild it"],
      ["support ticket", "a request for help raised with the provider's support team"],
      ["support tier", "the level of support a customer pays for, which sets how fast the provider answers"],
      ["debugger", "a tool for looking inside a program to see what it did and why"],
      ["trace", "the step-by-step record of one request: what ran, in what order, how long each part took"],
      ["relevance score", "how well a source matches the question, from 0 to 1"],
      ["citation", "a link in the answer to the source it came from"],
      ["personal context", "what the engine assembles about the user: key people, projects, documents and vocabulary"],
      ["connector", "the link that lets the app read a source such as the drive or a ticket tracker"],
      ["tool call", "the model asking for a function to be run, with arguments"],
      ["token", "a word or part of a word: the unit models read, write and are billed in"],
      ["latency", "the waiting time between asking and getting something back"],
      ["latency timeline", "a strip showing how long each part of a request took, lane by lane"],
      ["lane", "one part of the work in the timeline, such as the classifier or a tool call"],
      ["planner", "the part of the agent that decides the next step"],
      ["agent runtime", "the provider's service for running agents you build and deploy yourself"],
      ["threshold", "the lowest score a source needs to be used"],
      ["grounding score", "how much of the answer is supported by the documents it cites, from 0 to 1"],
      ["FAQ", "frequently asked questions: a page of common questions and their answers"],
      ["rewrite", "the engine restating the question in other words before it searches"],
      ["tool response", "what a tool sends back to the model"],
      ["KB", "kilobyte: about a thousand characters of text"],
      ["cache", "keep a copy so it need not be fetched again"],
      ["tool list", "the list of tools a server offers, fetched every turn unless cached"],
      ["classifier", "a quick model that sorts a question before the main work starts"],
      ["audit log", "the cloud's record of who did what, including requests it refused"],
      ["perimeter", "a boundary round the project that refuses requests from outside the allowed range"],
      ["ingress", "coming in across the perimeter"],
      ["geo-fence", "a rule that admits or refuses by where the request comes from"],
      ["role", "a named set of permissions given to a person"],
      ["licence", "the paid right for one person to use the app"],
      ["backend", "the part of a system that runs on servers, out of sight of the user"],
      ["portal", "the company's own web page where staff already work"],
      ["Authorise", "the button the portal shows while a connector still needs the user's sign-in"],
      ["acquire-and-store", "the API call that swaps the sign-in code for tokens and stores them"],
      ["200", "the web's code for a request that succeeded"],
      ["engine user data", "the per-user record that marks a connector authorised"],
      ["widget configuration", "the API's per-user view of connectors and whether each is authorised"],
      ["API", "a defined way for one program to ask another for something"],
      ["deterministic", "always giving the same output for the same input; models are not"],
      ["evaluation", "measuring how well a set-up answers, over many questions, before choosing it"],
      ["evaluation framework", "an open-source tool that asks the app a batch of questions and scores the answers"],
      ["batch", "many questions sent in one run, each asked fresh with no memory of the last"],
      ["autograder", "a model that scores answers against a written rubric"],
      ["rubric", "a written list of what a good answer must contain"],
      ["container", "a packaged, ready-to-run program you deploy yourself"],
      ["config file", "a file that holds a program's settings, one per model and setting here"],
      ["thinking", "how much the model may deliberate before it answers"],
      ["thinking budget", "the setting for how much the model may deliberate; a budget of 0 means no thinking"],
      ["skill", "a packaged way of handling one kind of question, chosen by the app"],
      ["Q&A", "questions and answers"],
      ["cache hit", "finding the answer already stored, so no work is repeated"],
      ["enterprise app", "the company-wide assistant where agents are registered so staff can use them"],
    ],
    metrics: [{ k: "solved", label: "Complaints explained" }],
    legend: [{ kind: "req", label: "a request or a hand-over" }, { kind: "res", label: "what comes back" }, { kind: "bad", label: "refused or never sent" }, { kind: "write", label: "a record being kept" }],
    goals: [
      { text: "How to get the provider to rebuild a conversation", step: 2 },
      { text: "What a trace shows, and what it does not", step: 3 },
      { text: "Reading a cause from the numbers in a trace", step: 5 },
      { text: "Why different answers are an evaluation, not a defect", step: 8 },
    ],
    steps: [
      {
        short: "Black box", chapter: "problem", title: "A wrong answer, and no way to look inside",
        body: ["A customer says the app's answer was wrong. The app is a <b>managed service</b>: the provider runs it, so from the outside you may not be able to see why.", "Someone has to see the conversation as the engine saw it."],
        metrics: { solved: "0 of 5" },
        focus: ["cust", "chat", "app", "you"],
        scene: {
          ents: { cust, chat, app: tag(app, "no way to see inside", "muted"), you },
          links: { c: L("cust", "chat"), a: L("chat", "app", { heads: "both" }), y: L("cust", "you", { style: "dashed" }) },
          flows: [{ route: ["c", "a"], kind: "req", label: "question", back: "res", backLabel: "wrong answer", bounce: true, rate: 0.3 }, { route: ["y"], kind: "msg", label: "complaint", rate: 0.3 }],
        },
      },
      {
        short: "Token", chapter: "how", title: "Copy the assist token, raise a ticket",
        body: ["Open the chat and copy its <b>assist token</b>, the identifier of that one conversation. Raise a <b>support ticket</b> for the enterprise app and quote it.", "The provider's engineers have an <b>internal debugger</b> that rebuilds any conversation from its token. How fast they reply follows the support tier: a few hours on a standard channel, much tighter on a premium one."],
        changes: ["+ The assist token, copied from the chat", "+ A support ticket quoting it"],
        metrics: { solved: "0 of 5" },
        focus: ["chat", "tok", "ticket", "eng"],
        scene: (s) => {
          s.ents.app = app; s.ents.tok = tok; s.ents.ticket = ticket; s.ents.eng = eng; s.ents.dbg = dbg;
          s.links.t = L("chat", "tok", { style: "dashed" }); s.links.k = L("tok", "ticket"); s.links.e = L("ticket", "eng"); s.links.d = L("eng", "dbg"); s.links.r = L("dbg", "app", { style: "dashed" });
          s.flows = [{ route: ["t", "k"], kind: "msg", label: "copy", rate: 0.3 }, { route: ["e"], kind: "req", label: "ticket", rate: 0.3 }, { route: ["d", "r"], kind: "req", label: "token", rate: 0.3 }];
          return s;
        },
      },
      {
        short: "The trace", chapter: "concept", title: "What the engineer can see",
        body: ["The final answer, every source retrieved with its <b>relevance score</b>, and which were cited. The personal context the engine assembled, the connectors in play, and each <b>tool call</b> with its arguments and response size.", "Tokens and latency for each agent, the planner's steps in order, and a <b>latency timeline</b> by lane. Your users' content beyond that, they do not see."],
        table: { head: ["In the trace", "Tells you"], rows: [["Sources and scores", "what was found, what was cited"], ["Tool calls", "arguments and response sizes"], ["Model figures", "tokens, cache hits, time taken"], ["Planner steps", "which agent, skill and tool ran"]] },
        callout: { kind: "tip", text: "An agent you deployed yourself on the agent runtime needs no ticket: the same detail is in the runtime's own traces." },
        changes: ["+ The trace, rebuilt from the token"],
        metrics: { solved: "0 of 5" },
        focus: ["eng", "dbg", "trace"],
        scene: (s) => {
          s.ents.trace = tag(trace, "scores, tool calls, timings", "blue");
          s.links.o = L("dbg", "trace");
          s.flows = [{ route: ["d", "r"], kind: "req", label: "token", back: "res", bounce: true, rate: 0.3 }, { route: ["o"], kind: "write", label: "trace", rate: 0.3 }];
          return s;
        },
      },
      {
        short: "Half", chapter: "technique", title: "Complaint 1: half an answer",
        body: ["The trace lists five sources. The onboarding FAQ scored <b>0.71</b> and was dropped, because the <b>threshold</b> was 0.75. It held the other half of the answer.", "One citation, a <b>grounding score</b> of 0.64. The model invented nothing. Lower the threshold, or improve the rewrite so the document scores higher."],
        metrics: { solved: { v: "1 of 5", tone: "green" } },
        focus: ["rank", "ground"],
        scene: (s) => {
          s.ents.trace = trace; s.ents.rank = rank; s.ents.ground = ground;
          s.flows = [{ route: ["o"], kind: "write", rate: 0.25 }];
          return s;
        },
      },
      {
        short: "33 seconds", chapter: "technique", title: "Complaint 2: thirty-three seconds for one answer",
        body: ["The lanes add up to <b>33.1 seconds</b>. One lane is 18.7 of them: the agent's second turn, reading 36,263 tokens of a 55.79 KB <b>tool response</b>.", "The model did what it was given. Cap the tool response, <b>cache</b> the tool list, and run the two classifiers in parallel."],
        table: { head: ["Lane", "Seconds"], rows: [["Start, then classify and pick skills", "4.1 + 3.2"], ["Fetch the tool list, turn 1, the tool call", "1.8 + 3.2 + 2.1"], ["Turn 2, reading the tool response", "18.7"]] },
        metrics: { solved: { v: "2 of 5", tone: "green" } },
        focus: ["lanes"],
        scene: (s) => clear(Object.assign(s, { ents: Object.assign(s.ents, { lanes }) }), ["rank", "ground"]),
      },
      {
        short: "Went wrong", chapter: "technique", title: "Complaint 3: it just says something went wrong",
        body: ["The app's own log has no entry. The <b>audit log</b> has one: permission denied by the <b>perimeter</b>, an ingress from outside the corporate range.", "Role and licence are fine. The user is travelling or on a public network, and the bland error is by design: the <b>geo-fence</b>."],
        metrics: { solved: { v: "3 of 5", tone: "green" } },
        focus: ["abroad", "applog", "audit"],
        scene: (s) => {
          clear(s, ["lanes"]);
          s.ents.abroad = abroad; s.ents.applog = applog; s.ents.audit = audit;
          s.links.g = L("abroad", "applog"); s.links.u = L("applog", "audit", { style: "dashed", heads: "none" });
          s.flows = [{ route: ["g"], kind: "bad", label: "request", rate: 0.3, fail: 0.85 }];
          return s;
        },
      },
      {
        short: "Never called", chapter: "technique", title: "Complaint 4: still unauthorised after she agreed",
        body: ["The backend's log shows <b>acquire-and-store</b> returned 200: the tokens are stored. The call after it, <b>update engine user data</b>, was never made.", "So the widget configuration still says unauthorised, and the portal keeps offering the Authorise button. Make the second call."],
        pair: [{ title: "Acquire-and-store", text: "Sent. 200: tokens stored.", tone: "green" }, { title: "Update engine user data", text: "Never called. The state never flips." }],
        metrics: { solved: { v: "4 of 5", tone: "green" } },
        focus: ["portal", "back", "api"],
        scene: (s) => {
          clear(s, ["abroad", "applog", "audit"], ["g", "u"]);
          s.ents.portal = portal; s.ents.back = back; s.ents.api = tag(api, "200 stored", "green");
          s.links.p = L("portal", "back", { heads: "both" }); s.links.b = L("back", "api");
          s.flows = [{ route: ["b"], kind: "req", label: "acquire + store", rate: 0.3 }, { route: ["b"], kind: "bad", label: "update user data", rate: 0.3, fail: 0.2 }];
          return s;
        },
      },
      {
        short: "Evaluate", chapter: "insight", title: "Complaint 5: same question, different answers",
        body: ["The two runs went to <b>two apps</b> with different thinking settings and skills, and a model is not deterministic anyway. That is an <b>evaluation</b> to run, not a defect to report.", "An open-source <b>evaluation framework</b> asks the API a batch of questions, each fresh. It times the answers, checks grounding, scores with <b>autograder</b> rubrics or code, and runs in a container you deploy."],
        table: { head: ["Run", "Went to"], rows: [["1", "App A: thinking budget 0, policy-search skill"], ["2", "App B: thinking level low, general Q&A skill"]] },
        callout: { kind: "next", text: "Compare the app's set-ups with it before you hand one to the customer, one config file per model and setting." },
        metrics: { solved: { v: "5 of 5", tone: "green" } },
        focus: ["appA", "appB", "evalr", "batch"],
        scene: (s) => {
          clear(s, ["portal", "back", "api"], ["p", "b"]);
          s.ents.appA = appA; s.ents.appB = appB; s.ents.evalr = evalr; s.ents.batch = batch;
          s.links.q = L("batch", "evalr"); s.links.ea = L("evalr", "appA", { heads: "both" }); s.links.eb = L("evalr", "appB", { heads: "both" });
          s.flows = [{ route: ["q"], kind: "req", rate: 0.4 }, { route: ["ea"], kind: "req", back: "res", bounce: true, rate: 0.35 }, { route: ["eb"], kind: "req", back: "res", bounce: true, rate: 0.35 }];
          return s;
        },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["The app is a <b>managed service</b>: you cannot look inside, but the provider can.", "Copy the chat's <b>assist token</b> into a support ticket; the engineers rebuild the conversation from it.", "The <b>trace</b> shows sources and scores, tool calls and sizes, tokens and timings, step by step. On the agent runtime you have it yourself.", "Read the numbers first: a <b>threshold</b> that dropped a document, an 18.7-second turn, a perimeter line in the <b>audit log</b>, a call never made.", "Different answers to the same question: run an <b>evaluation</b>, compare set-ups, then choose."],
        metrics: { solved: "5 of 5" },
        frame: "all",
        scene: (s) => {
          s.ents.cust = cust; s.ents.app = app; s.ents.trace = trace; s.ents.appA = Object.assign({}, appA, { tags: [] }); s.ents.appB = Object.assign({}, appB, { tags: [] });
          s.flows = [{ route: ["t", "k"], kind: "msg", rate: 0.3 }, { route: ["e"], kind: "req", rate: 0.3 }, { route: ["d", "r"], kind: "req", back: "res", bounce: true, rate: 0.3 }, { route: ["o"], kind: "write", rate: 0.3 }, { route: ["ea"], kind: "req", back: "res", bounce: true, rate: 0.3 }, { route: ["eb"], kind: "req", back: "res", bounce: true, rate: 0.3 }];
          return s;
        },
      },
    ],
  };
})();
