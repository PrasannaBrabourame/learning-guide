/* Walkthrough on the Gemini Enterprise lab's Tune & govern tab: teaching the assistant how the company talks
   (synonyms, a private knowledge graph, standing orders, its own brand), switching on prompt logging in the
   right order, and proving it worked by linking adoption to a number the business already tracks. */
(window.WALKS = window.WALKS || {})["gemini-govern"] = (function () {
  const emp = { type: "person", x: -6, y: 14, s: 1.3, tint: "sand", label: "Employee" };
  const app = { type: "block", x: -1, y: 5, s: 1.35, glyph: "find", tint: "blue", label: "Web app" };
  const syn = { type: "panel", x: -16, y: -2, dx: -70, dy: -44, title: "Synonym group", lines: ["PTO (paid time off)", "leave", "vacation", "annual leave"] };
  const policy = { type: "doc", x: 12, y: 4, s: 1.2, lines: 4, tint: "paper", label: "Annual leave policy" };
  const jane = { type: "person", x: -9, y: -15, s: 1.25, tint: "violet", label: "Jane" };
  const team = { type: "crowd", x: 0, y: -16, s: 0.9, n: 4, tint: "violet", label: "Jane's team" };
  const apollo = { type: "doc", x: 11, y: -7, s: 1.25, pile: 3, lines: 4, tint: "paper", label: "Project Apollo documents" };
  const rules = { type: "doc", x: 16, y: 10, s: 1.2, lines: 4, tint: "paper", label: "Custom LLM instructions" };
  const seg = (text, st) => ({ w: 3, text, tint: st === "ok" ? "green" : st === "bad" ? "red" : "slate" });
  const chain = (a, b, c, d, extra) => Object.assign({ type: "timeline", x: -6, y: -14, s: 1.1, unit: 1.5, label: "Logging, in order",
    segs: [seg("tracing", a), seg("consent", b), seg("log prompts", c), seg("restrict", d)] }, extra || {});
  const log = { type: "db", x: 10, y: -2, s: 1.2, tint: "violet", label: "Prompt log" };
  const consent = { type: "doc", x: -17, y: -3, s: 1.15, lines: 4, tint: "paper", label: "Consents and policies" };
  const reviewer = { type: "person", x: 18, y: -6, s: 1.2, tint: "teal", label: "Reviewer" };
  const adopt = { type: "bar", x: 13, y: 17, v: 78, max: 100, h: 40, w: 1.4, ghost: true, tint: "green", label: "Adoption" };
  const ttr = { type: "bar", x: 23, y: 9, v: 30, max: 100, h: 40, w: 1.4, ghost: true, tint: "amber", label: "Time-to-resolution" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const T = (text, tone) => ({ text, tone });
  const ask = (label, backLabel, back) => ({ route: ["q"], kind: "req", label, back: back || "res", backLabel, bounce: true, rate: 0.22, speed: 50 });
  return {
    title: "Teach it your words, then govern what it says",
    summary: "Out of the box it understands English, not your English. Synonyms, a private knowledge graph, standing orders and your own brand close that gap. Then prompt logging goes on in the right order, and adoption is tied to a number the business already tracks.",
    plain: "four configuration features turn \"it does not understand us\" into daily use. Then, to know what it actually said to people, you switch on logging, which has an order of operations: one step the platform enforces, and one legal step it does not. Last, two families of number tell you whether any of it worked.",
    reallife: "A new receptionist learning the company’s own words for things, then asked to keep a record of every call. The phone can record by itself. Telling callers they are being recorded is a step the phone will not take for you.",
    startby: "Press Next. The first four steps teach the assistant the company's words. From step five, watch the strip of four slices at the top turn green in the right order. Arrow keys work too.",
    terms: [
      ["web app", "the web application where employees search and chat"],
      ["custom synonyms", "words grouped so that any of them finds all of them"],
      ["synonym group", "one set of words that mean the same thing here"],
      ["PTO", "paid time off"],
      ["jargon", "words only insiders use"],
      ["private knowledge graph", "a map of who works on what, built from internal people data and kept confidential"],
      ["public knowledge graph", "one that knows about the world and nothing about you"],
      ["people directory", "the company's internal list of who is who and who reports to whom"],
      ["Q3", "the third quarter of the year"],
      ["LLM", "large language model: the AI that writes the answers"],
      ["custom LLM instructions", "standing orders for the language model: house style, what to refuse, when to point at a human"],
      ["house style", "the company's way of writing: tone, terms, format"],
      ["white-labelling", "putting your own branding on the web app"],
      ["adoption", "people actually taking up the product and coming back to it"],
      ["logging", "keeping a record of what happened"],
      ["tracing", "recording each request's journey through the system"],
      ["instrumentation", "the plumbing that emits traces and logs at all"],
      ["prompt", "what a person types in"],
      ["response", "what the assistant sends back"],
      ["prompt content", "the words a person actually wrote, treated as their data"],
      ["consent", "permission to hold what people typed"],
      ["data-handling policy", "the written rules for how collected data is stored and used"],
      ["observability", "being able to see what the system did and said"],
      ["compliant", "within the law and the company's rules"],
      ["performant", "fast and reliable enough for daily use"],
      ["adoption metrics", "numbers for how people use the product over time"],
      ["usage and quality metrics", "numbers for what happens inside each interaction"],
      ["user events", "records of what people did: searches, clicks, follow-ups"],
      ["click-through rate", "the share of results that people actually open"],
      ["time-to-resolution", "how long it takes to sort out a question or a case"],
    ],
    legend: [{ kind: "req", label: "a question" }, { kind: "res", label: "a useful answer" }, { kind: "slow", label: "no match" }, { kind: "write", label: "a record written" }],
    goals: [
      { text: "Why synonyms and a knowledge graph find what plain search misses", step: 3 },
      { text: "Standing orders and your own branding", step: 4 },
      { text: "The order for switching on prompt logging", step: 7 },
      { text: "Which numbers prove it worked", step: 8 },
    ],
    steps: [
      {
        short: "Your words", chapter: "problem", title: "It knows English, not your English",
        body: ["Out of the box it understands English. It does not understand <b>your</b> English: the acronym that means something specific here, or who runs which team.", "An employee searches for <b>PTO</b>. The policy says annual leave, so nothing useful comes back. Four <b>configuration features</b> close the gap."],
        table: { head: ["Feature", "The problem it solves"], rows: [["custom synonyms", "the same thing said four ways"], ["private knowledge graph", "who works on what is never written down"], ["custom LLM instructions", "generic tone and boundaries"], ["white-labelling", "it looks like somebody else's product"]] },
        focus: ["emp", "app", "policy"],
        scene: {
          ents: { emp, app, policy },
          links: { q: L("emp", "app"), p: L("app", "policy", { style: "dashed" }) },
          flows: [ask("PTO?", "no match", "slow")],
        },
      },
      {
        short: "Synonyms", chapter: "solution", title: "Custom synonyms: four words, one meaning",
        body: ["A <b>synonym group</b> ties together PTO (paid time off), leave, vacation and annual leave.", "Now <b>any of them</b> finds all of it, whatever corporate jargon someone happens to use."],
        changes: ["+ Synonym group: PTO, leave, vacation, annual leave", "~ \"PTO?\" now finds the annual leave policy"],
        focus: ["syn", "app", "policy"],
        scene: (s) => {
          s.ents.syn = syn;
          s.ents.policy = Object.assign({}, policy, { tags: [T("found by any of the four", "green")] });
          s.links.p = L("app", "policy");
          s.flows = [ask("PTO?", "annual leave policy"), { route: ["p"], kind: "msg", rate: 0.3, speed: 50 }];
          return s;
        },
      },
      {
        short: "Who owns what", chapter: "concept", title: "A private knowledge graph knows who owns what",
        body: ["Someone searches \"Jane's Q3 projects\". Jane's name appears nowhere on the Project Apollo documents.", "The <b>private knowledge graph</b>, built from internal people data, knows Jane <b>manages</b> the team that <b>owns</b> Apollo. So the Apollo documents come back."],
        callout: { kind: "idea", text: "That relationship lives in your directory, not in the file. A public knowledge graph knows about the world and nothing about you." },
        scene: (s) => {
          delete s.ents.policy; delete s.links.p;
          s.ents.jane = Object.assign({}, jane, { tags: [T("from people data", "violet")] });
          s.ents.team = team; s.ents.apollo = apollo;
          s.links.k = L("app", "jane", { style: "dashed" });
          s.links.g1 = L("jane", "team", { label: "manages" });
          s.links.g2 = L("team", "apollo", { label: "owns", labelAt: 0.62 });
          s.flows = [ask("Jane's Q3 projects?"), { route: ["k", "g1", "g2"], kind: "msg", rate: 0.3, speed: 60 }];
          return s;
        },
      },
      {
        short: "House rules", chapter: "technique", title: "Standing orders, and your own brand",
        body: ["<b>Custom LLM instructions</b> are standing orders for the model: house style, what to refuse, and when to point at a human.", "<b>White-labelling</b> puts your branding on the web app. It matters more for <b>adoption</b> than anyone technical expects."],
        changes: ["+ Standing orders for the model", "~ Web app: your branding"],
        focus: ["rules", "app", "emp"],
        scene: (s) => {
          for (const k of ["jane", "team", "apollo"]) delete s.ents[k];
          for (const k of ["k", "g1", "g2"]) delete s.links[k];
          s.ents.rules = Object.assign({}, rules, { tags: [T("point at a human", "violet"), T("what to refuse", "violet"), T("house style", "violet")] });
          s.ents.app = Object.assign({}, app, { glyph: "logo", tint: "teal", tags: [T("your branding", "green")] });
          s.links.o = L("rules", "app", { style: "dashed" });
          s.flows = [{ route: ["o"], kind: "write", rate: 0.3, speed: 45 }, ask("leave policy?", "in house style")];
          return s;
        },
      },
      {
        short: "Tracing first", chapter: "how", title: "Logging has an order: tracing first",
        body: ["To answer \"what did it actually say to people?\" you need <b>logging</b>. Logging full prompts and responses needs tracing and logging <b>instrumentation</b> first.", "Try it the other way round and the option is simply not offered. The platform <b>enforces</b> this order: the friendly failure."],
        focus: ["chain", "log", "app"],
        scene: (s) => {
          delete s.ents.syn; delete s.ents.rules; delete s.links.o;
          s.ents.app = Object.assign({}, app, { glyph: "logo", tint: "teal" });
          s.ents.chain = chain("off", "off", "bad", "off");
          s.ents.log = Object.assign({}, log, { state: "dim", tags: [T("log prompts: not offered yet", "red")] });
          s.links.w = L("app", "log", { style: "dashed" });
          s.flows = [ask()];
          return s;
        },
      },
      {
        short: "Consent", chapter: "problem", title: "Consent before content, and nothing enforces it",
        body: ["Before you log what people typed, <b>user consents</b> and data-handling policies must be in place. This blocker is legal, not technical.", "<b>Nothing enforces it.</b> Logging works perfectly, and you are recording user data you have <b>no agreement</b> to hold."],
        callout: { kind: "warn", text: "Prompts are user data, and often hold more personal information than anyone expected. An engineer working alone will miss this step." },
        focus: ["chain", "log", "app"],
        scene: (s) => {
          s.ents.chain = chain("ok", "bad", "ok", "off");
          s.ents.log = Object.assign({}, log, { state: "hot", tags: [T("no agreement to hold this", "red")] });
          s.links.w = L("app", "log");
          s.flows = [ask(), { route: ["w"], kind: "write", rate: 0.45, speed: 50 }];
          return s;
        },
      },
      {
        short: "Restrict", chapter: "solution", title: "Consent first, then restrict who can read it",
        body: ["With <b>consents</b> and policies in place, logging prompts is legitimate. A log of every question every employee asked is sensitive in its own right.", "So <b>restrict access</b>: fewer people should read the log than use the product."],
        callout: { kind: "idea", text: "The point is a deployment that stays secure, compliant, performant and demonstrably valuable as it scales. Not traces for their own sake, and not logging everything because it is possible." },
        changes: ["+ Consents and data-handling policies", "~ Log readers: anyone → a reviewer"],
        focus: ["consent", "chain", "log", "reviewer"],
        scene: (s) => {
          s.ents.consent = Object.assign({}, consent, { tags: [T("before content", "green")] });
          s.ents.chain = chain("ok", "ok", "ok", "ok");
          s.ents.log = Object.assign({}, log, { tags: [T("few readers", "green")] });
          s.ents.reviewer = reviewer;
          s.links.rv = L("log", "reviewer");
          s.flows = [{ route: ["w"], kind: "write", rate: 0.45, speed: 50 }, { route: ["rv"], kind: "msg", rate: 0.3, speed: 45 }];
          return s;
        },
      },
      {
        short: "Measure", chapter: "insight", title: "Two families of number, and the one that settles it",
        body: ["<b>Adoption metrics</b> show how people use it over time. <b>Usage and quality metrics</b> show what happens inside each interaction, and come from <b>user events</b>.", "The number that settles arguments links one of them to something the business already tracks: adoption climbing while <b>time-to-resolution</b> falls."],
        table: { head: ["Family", "Answers", "For example"], rows: [["adoption", "did the change management work?", "more people this month, people coming back"], ["usage and quality", "what happens inside the interactions?", "search count, click-through rate"]] },
        callout: { kind: "tip", text: "Adoption climbing is encouraging. Adoption climbing alongside a fall in time-to-resolution is an argument for the next phase of funding." },
        focus: ["adopt", "ttr", "emp"],
        scene: (s) => {
          s.ents.consent.tags = []; s.ents.log.tags = [];
          s.ents.adopt = Object.assign({}, adopt, { tags: [T("climbing", "green")] });
          s.ents.ttr = Object.assign({}, ttr, { tags: [T("falling", "amber")] });
          s.flows = [ask(), { route: ["w"], kind: "write", rate: 0.45, speed: 50 }];
          return s;
        },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["<b>Custom synonyms</b> let any of four words find all of it.", "A <b>private knowledge graph</b> knows who owns what, from internal people data.", "<b>Custom LLM instructions</b> set house style and limits; <b>white-labelling</b> helps adoption.", "Logging order: tracing first (enforced), <b>consent</b> before content (not enforced), then restrict readers.", "Tie <b>adoption</b> to a number the business already tracks, such as time-to-resolution."],
        frame: "all",
        scene: (s) => { s.ents.adopt.tags = []; s.ents.ttr.tags = []; return s; },
      },
    ],
  };
})();
