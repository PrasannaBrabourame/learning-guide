/* Walkthrough on the Gemini Enterprise lab's Change management tab: a perfect deployment that nobody uses has
   failed. Five phases in a fixed order (Prepare, Excite, Activate, Expand, Transform) bring in a sponsor,
   early adopters, day 1 value, two-way communications and training on real work, and objections become
   information. */
(window.WALKS = window.WALKS || {})["gemini-change"] = (function () {
  const PH = [["Prepare", "violet"], ["Excite", "blue"], ["Activate", "teal"], ["Expand", "amber"], ["Transform", "green"]];
  /* upto: phases done so far; the newest one is lit */
  const phases = (upto, extra) => Object.assign({ type: "timeline", x: -12, y: -18, s: 0.95, unit: 1.5, label: "Five phases, in order",
    segs: PH.map(([t, c], i) => ({ w: 3, text: t, tint: i < upto ? c : "slate", state: i === upto - 1 ? "lit" : undefined })) }, extra || {});
  const app = { type: "block", x: 0, y: 0, s: 1.35, glyph: "app", tint: "blue", label: "The assistant" };
  const people = { type: "crowd", x: 11, y: -3, s: 1.35, n: 5, tint: "sand", label: "Several thousand people" };
  const adoption = (v, tint, text, tone) => ({ type: "bar", x: 19, y: -7, v, max: 100, h: 46, w: 1.4, ghost: true, tint, label: "Adoption", tags: text ? [{ text, tone }] : [] });
  const security = { type: "person", x: 7, y: 17, s: 1.2, tint: "slate", label: "Security and networking" };
  const sponsor = { type: "person", x: -13, y: 1, s: 1.35, tint: "violet", label: "Executive sponsor" };
  const adopters = { type: "crowd", x: -5, y: 13, s: 1.1, n: 3, tint: "teal", label: "Early adopters" };
  const course = { type: "doc", x: 16, y: 8, s: 1.2, pile: 3, lines: 4, tint: "paper", label: "Training on real work" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const T = (text, tone) => ({ text, tone });
  return {
    title: "The half of the project that is not the product",
    summary: "You can deploy it perfectly and still fail. Five phases in a fixed order bring in identity and security early, a sponsor and early adopters, day 1 value, communications that listen, and training on real work.",
    plain: "several thousand people have a way of working that functions well enough, and a new tool asks them to change it. This walk follows one rollout through five phases in a fixed order, Prepare, Excite, Activate, Expand and Transform, and watches the adoption bar on the right.",
    reallife: "Moving a whole office to a new building. The building is ready long before the people are. Someone senior sets the date, a few teams move first and show it works, and everyone else follows once they can see why.",
    startby: "Press Next and watch the strip of five phases at the top light up in order, and the adoption bar on the right. Arrow keys work too.",
    terms: [
      ["deployment", "the product installed, connected and switched on"],
      ["way of working", "the habits and steps a team already uses to get its job done"],
      ["adoption", "whether people actually ended up using it"],
      ["change management", "the work of helping people move to a new way of working"],
      ["phase", "one stage of the plan, done in order"],
      ["offering", "what you are actually delivering, and how it is structured"],
      ["executive sponsor", "the senior person who authorises the change and makes people act"],
      ["early adopters", "enthusiastic people who prove it works and bring their colleagues along"],
      ["organisational analysis", "working out which groups are affected, what skills they need, and which workflows must change"],
      ["workflow", "the usual chain of steps a team follows to get something done"],
      ["capabilities", "what the product can do, set against what the business needs"],
      ["innovation matrix", "a grid that lines up what the product can do against business priorities"],
      ["rubric", "a scoring sheet that rates each idea on impact, feasibility, priority, readiness and size"],
      ["feasibility", "how practical it is to build"],
      ["readiness", "whether the people, data and access are in place yet"],
      ["identity provider", "the system where people prove who they are when signing in"],
      ["connector", "the link that brings one source system's data into the assistant"],
      ["connector permissions", "what each connector is allowed to read, and on whose behalf"],
      ["granular access control", "showing each person only the documents they may see"],
      ["natural-language query", "a question asked in ordinary words"],
      ["federation", "asking the source system live, at question time"],
      ["ingestion", "copying data into a Google data store ahead of time"],
      ["API", "a defined way for one system to ask another for something"],
      ["day 1 value", "something useful on the first day, before anything bespoke is built"],
      ["no-code agent", "an agent built from plain instructions, without programming"],
      ["communications", "the messages that make people aware of the change, and the channel back"],
      ["feedback channel", "a way for people to say what is and is not working for them"],
      ["top-down", "starting from business priorities and the most important use cases"],
      ["bottom-up", "teams sharing their own challenges and what worked for them"],
      ["eLearning", "online training courses people take on their own"],
      ["analytics", "the numbers that show whether adoption happened"],
      ["on-premises", "in the company's own building or data centre, not in the cloud"],
      ["critical path", "the chain of tasks that decides the finish date"],
      ["evaluation framework", "a repeatable way of testing quality against known-good answers"],
      ["objection", "a concern someone raises about the change"],
      ["prospect", "a customer who has not committed yet"],
    ],
    legend: [{ kind: "msg", label: "a message" }, { kind: "res", label: "value delivered" }, { kind: "slow", label: "not taken up" }, { kind: "req", label: "an objection" }],
    goals: [
      { text: "Why a perfect deployment can still fail", step: 1 },
      { text: "The five phases, and why the order is fixed", step: 2 },
      { text: "Who you need: a sponsor and early adopters", step: 4 },
      { text: "Talking both ways, training on real work", step: 7 },
      { text: "Risks, and objections as information", step: 8 },
    ],
    steps: [
      {
        short: "Unused", chapter: "problem", title: "A flawless deployment nobody uses has failed",
        body: ["You can deploy this perfectly and still have it fail. Several thousand people have a <b>way of working</b> that functions well enough.", "A new tool asks them to change: <b>effort</b>, for a benefit they have not experienced yet. Preventing that failure is <b>work of its own</b>."],
        focus: ["app", "people", "bar"],
        scene: {
          ents: { app: Object.assign({}, app, { tags: [T("deployed perfectly", "green")] }), people: Object.assign({}, people, { tags: [T("it works well enough", "muted")] }), bar: adoption(4, "red", "almost nobody", "red") },
          links: { u: L("app", "people", { style: "dashed" }) },
          flows: [{ route: ["u"], kind: "slow", label: "new tool", fail: 0.8, rate: 0.3, speed: 40 }],
        },
      },
      {
        short: "Five phases", chapter: "concept", title: "Five phases, in a fixed order",
        body: ["The method runs in <b>five phases</b>: Prepare, Excite, Activate, Expand, Transform. Everything after it depends on <b>Prepare</b>.", "Security and networking teams are engaged from <b>day one</b>, not at the end."],
        table: { head: ["Phase", "Main job"], rows: [["Prepare", "design the offering"], ["Excite", "sponsors and organisational analysis"], ["Activate", "day 1 value"], ["Expand", "communications"], ["Transform", "training and analytics"]] },
        callout: { kind: "warn", text: "The most common failure: starting at Activate because it is the fun one, then finding in Expand that nobody senior ever authorised the change." },
        focus: ["timeline", "app"],
        scene: (s) => {
          s.ents.app = app; s.ents.people.tags = [];
          s.ents.timeline = phases(0);
          return s;
        },
      },
      {
        short: "Prepare", chapter: "how", title: "Prepare: identity first, honest expectations",
        body: ["Two actions decide whether the project runs late. First, <b>identity and security</b> in the first week: identity providers and connector permissions cause the most significant delays.", "Second, set <b>connector expectations</b> early. Not every connector does granular access control or natural-language queries out of the box."],
        callout: { kind: "warn", text: "The known mistake: trying to complete every document template on day one. The two actions matter; a full set of paperwork does not." },
        focus: ["timeline", "security", "app"],
        scene: (s) => {
          s.ents.timeline = phases(1);
          s.ents.security = Object.assign({}, security, { tags: [T("first week", "violet")] });
          s.ents.app = Object.assign({}, app, { tags: [T("say what each connector can do", "violet")] });
          s.links.sec = L("security", "app");
          s.flows = [{ route: ["sec"], kind: "msg", rate: 0.3, speed: 45 }, { route: ["u"], kind: "slow", fail: 0.8, rate: 0.2, speed: 40 }];
          return s;
        },
      },
      {
        short: "Excite", chapter: "technique", title: "Excite: a sponsor, early adopters, and a rubric",
        body: ["The <b>executive sponsor</b> authorises the change, ties it to business strategy and gets people moving: the most critical role.", "<b>Early adopters</b> are enthusiastic ambassadors, and they need not be technical. An <b>organisational analysis</b> finds who is affected and what must change."],
        table: { head: ["Tool", "What it does"], rows: [["organisational analysis", "groups affected, skills they need, workflows that change"], ["innovation matrix", "lines capabilities up against business priorities"], ["rubric", "rates ideas on impact, feasibility, priority, readiness, size"]] },
        callout: { kind: "warn", text: "The known mistake: leaving security and networking until later. They may need to set up federation, and late involvement brings last-minute blockers." },
        focus: ["sponsor", "adopters", "timeline"],
        scene: (s) => {
          s.ents.timeline = phases(2);
          s.ents.security.tags = []; s.ents.app = app;
          s.ents.sponsor = Object.assign({}, sponsor, { tags: [T("authorises", "blue")] });
          s.ents.adopters = Object.assign({}, adopters, { tags: [T("need not be technical", "teal")] });
          s.links.sp = L("sponsor", "app");
          s.links.ad = L("adopters", "app", { style: "dashed" });
          s.flows = [{ route: ["sp"], kind: "msg", label: "go", rate: 0.3, speed: 45 }, { route: ["u"], kind: "slow", fail: 0.8, rate: 0.2, speed: 40 }];
          return s;
        },
      },
      {
        short: "Activate", chapter: "solution", title: "Activate: lead with day 1 value",
        body: ["Show something useful on day one: <b>connect data</b>, stand up a starter no-code agent, and get people using the built-in assistant.", "Prefer <b>ingestion</b> here. Federation depends on the source system's API, and a missing connector means <b>custom development</b>."],
        callout: { kind: "warn", text: "The known mistake: an ambitious first use case. This phase wants a visible win, quickly." },
        focus: ["app", "adopters", "bar"],
        scene: (s) => {
          s.ents.timeline = phases(3);
          s.ents.sponsor.tags = [];
          s.ents.adopters = adopters;
          s.ents.app = Object.assign({}, app, { state: "lit" });
          s.links.ad = L("app", "adopters");
          s.ents.bar = adoption(18, "amber");
          s.flows = [{ route: ["ad"], kind: "res", label: "day 1 value", rate: 0.35, speed: 45 }, { route: ["u"], kind: "slow", fail: 0.8, rate: 0.2, speed: 40 }];
          return s;
        },
      },
      {
        short: "Expand", chapter: "technique", title: "Expand: talk both ways, top-down and bottom-up",
        body: ["Communications do two jobs: raise <b>awareness</b>, and give people a <b>feedback channel</b>. Without the return path it is an announcement, not engagement.", "Run <b>top-down</b> and <b>bottom-up</b> at the same time."],
        pair: [{ title: "Top-down", text: "Start from business priorities and the key use cases. Alone, it gives alignment without traction." }, { title: "Bottom-up", text: "Teams share challenges and what worked. Alone, it gives traction without direction." }],
        focus: ["sponsor", "people", "adopters", "bar"],
        scene: (s) => {
          s.ents.timeline = phases(4);
          s.ents.adopters.tags = []; s.ents.app = app;
          s.links.aw = L("sponsor", "people", { via: [[-2, -8]] });
          s.links.fb = L("people", "app");
          s.links.u = L("app", "people", { style: "off" });
          s.links.wk = L("adopters", "people");
          s.ents.bar = adoption(45, "amber");
          s.flows = [{ route: ["aw"], kind: "msg", label: "awareness", rate: 0.3, speed: 45 }, { route: ["fb"], kind: "msg", label: "feedback", rate: 0.3, speed: 45 }, { route: ["wk"], kind: "res", rate: 0.3, speed: 45 }];
          return s;
        },
      },
      {
        short: "Transform", chapter: "technique", title: "Transform: train on real work, then measure",
        body: ["Train the wider organisation on <b>real use cases</b>, not feature tours, in the formats it already uses. If everyone takes eLearning courses, that is your channel.", "Training does not build <b>excitement</b>: the communications did that first. Then <b>measure</b> whether adoption happened."],
        focus: ["course", "people", "bar"],
        scene: (s) => {
          s.ents.timeline = phases(5);
          s.ents.course = Object.assign({}, course, { tags: [T("in formats they already use", "green")] });
          s.links.tr = L("course", "people");
          s.ents.bar = adoption(78, "green", "measured", "green");
          s.flows = [{ route: ["tr"], kind: "msg", rate: 0.35, speed: 45 }, { route: ["fb"], kind: "msg", rate: 0.25, speed: 45 }, { route: ["aw"], kind: "msg", rate: 0.25, speed: 45 }];
          return s;
        },
      },
      {
        short: "Risks", chapter: "tradeoff", title: "Five risks, and objections as information",
        body: ["Five things go wrong most often, and each has a known answer. When someone objects, treat it as <b>specific information</b> about their environment.", "Do not minimise the concern: <b>demonstrate</b> how the product handles it. A prospect with <b>no objections</b> is not a sign of high engagement."],
        table: { head: ["Risk", "What to do"], rows: [["identity and connector permissions surface late", "address them in the first week"], ["on-premises connectivity takes longer", "verify prerequisites, add buffer, treat it as critical path"], ["connector expectations set too high", "say plainly what each can and cannot do"], ["search quality disappoints on real data", "an evaluation framework with known-good datasets"], ["recurring defects stall delivery", "budget debugging cycles; keep a loop to the product teams"]] },
        focus: ["people", "app"],
        scene: (s) => {
          s.ents.course.tags = []; s.ents.bar.tags = [];
          s.flows = [{ route: ["fb"], kind: "req", label: "objection", back: "res", backLabel: "demonstrate", bounce: true, rate: 0.22, speed: 45 }, { route: ["tr"], kind: "msg", rate: 0.25, speed: 45 }];
          return s;
        },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A flawless deployment nobody uses is a <b>failed</b> deployment.", "Five phases in a fixed order: <b>Prepare</b>, Excite, Activate, Expand, Transform.", "Identity and security in week one; a <b>sponsor</b> and early adopters; <b>day 1 value</b> before ambition.", "Communications go both ways, <b>top-down and bottom-up</b> at once; training uses real work.", "Objections are <b>information</b>: demonstrate, do not minimise."],
        frame: "all",
        scene: (s) => {
          s.flows = [{ route: ["aw"], kind: "msg", rate: 0.25, speed: 45 }, { route: ["fb"], kind: "msg", rate: 0.25, speed: 45 }, { route: ["wk"], kind: "res", rate: 0.25, speed: 45 }, { route: ["tr"], kind: "msg", rate: 0.25, speed: 45 }];
          return s;
        },
      },
    ],
  };
})();
