/* Walkthrough on the Renamed lately tab: check four names from 2024 notes against the change log.
   Entries are the tab's own (data/services.json changes, as of 2026-12-03): 362 changes, newest first,
   with the renames of QuickSight, Azure AI Studio and Vertex AI and the retirement of Amazon Q Business. */
(window.WALKS = window.WALKS || {})["atlas-anew"] = (function () {
  const at = (X, Z) => ({ x: (Z + X) / 2, y: (Z - X) / 2 }); /* X runs left to right on screen, Z back to front */
  /* the log as a strip of years; the last slice holds the retirements announced for later years */
  const YEARS = ["2024", "2025", "2026", "later"];
  const log = (tint, tags) => Object.assign({
    type: "timeline", unit: 0.8, label: "The change log", tags: tags || [],
    segs: YEARS.map((t, i) => ({ w: i === 3 ? 3 : 4, text: t, tint: (tint && tint[t]) || "paper" })),
  }, at(-3, -20));
  const name = (glyph, tint, label, where, tags, extra) => Object.assign({ type: "block", glyph, tint, label, tags: tags || [], s: 1.05 }, where, extra || {});
  const QS = at(-10, -4), QB = at(9, -4), ST = at(-10, 12), VX = at(9, 12);
  const was = (old, how) => [{ text: "was " + old, tone: "muted" }, { text: how, tone: "amber" }];
  const check = (p, to, label) => { for (const k of ["lq", "lb", "ls", "lv", "pt"]) delete p.links[k]; p.links[to] = { from: "log", to: { lq: "qs", lb: "qb", ls: "studio", lv: "vertex" }[to], style: "dashed" }; p.flows = [{ route: [to], kind: label === "retiring" ? "bad" : "msg", label }]; return p; };
  return {
    title: "Check old notes against the change log",
    summary: "Four names written in 2024 are checked against the log of 362 changes: one renamed three times, one retiring with a pointer to its replacement, one renamed twice, and one renamed in a reorganisation.",
    plain: "cloud names go stale. Services get renamed, folded into bigger brands, or retired. This tab is the log of every launch, rename and retirement since 2024, newest first. This walk checks four names from old notes against it, and finds that none of them is the right name for new work today.",
    reallife: "An old street map of a city that has renamed some streets. Most roads are still there under new names. One bridge is closing, with a sign pointing to the new one. You check the map against the list of changes before you give anyone directions.",
    startby: "Press Next to check four names from 2024 notes against the change log, one at a time. Watch each name update, or turn red. Arrow keys work too.",
    terms: [
      ["AWS, Google Cloud, Azure", "the three big clouds: Amazon Web Services, Google's cloud and Microsoft's cloud"],
      ["change log", "this tab's list of every launch, rename and retirement since 2024, newest first"],
      ["launched", "new since 2024, sometimes still in preview"],
      ["preview", "usable now, but not yet promised"],
      ["renamed", "the same service, now sold under a new name"],
      ["retiring", "closed to new customers or given an end date that has not yet arrived"],
      ["retired", "no longer sold; existing customers may have a deadline to leave"],
      ["later", "the slice of the log for retirements announced for 2027 or after"],
      ["current name", "what the provider calls the service today"],
      ["was", "the service's former name, before a rename"],
      ["filter", "a button that hides every entry except one cloud or one kind of change"],
      ["maintenance", "kept running and supported, but with no new features"],
      ["pointer", "the part of a retirement entry that says what to use instead"],
      ["out of date", "a name that is no longer the right one for new work"],
      ["regrouping", "moving a product under a bigger brand, usually with a new name"],
      ["replacement", "the service a provider now points customers to"],
      ["AI", "artificial intelligence: software that does tasks that seem to need human thinking"],
      ["agent", "an AI program that plans steps and uses tools to finish a task"],
      ["Amazon QuickSight, Amazon Quick Suite, Amazon Quick, AWS Quick", "one AWS service under four names, oldest first; today an AI assistant and suite for dashboards, research and automation"],
      ["Amazon Q Business", "AWS's AI assistant for company work; retiring"],
      ["Azure AI Studio, Azure AI Foundry, Microsoft Foundry", "one Azure service under three names, oldest first: a platform to build and run AI apps and agents"],
      ["Product Terms", "Microsoft's official document of licensing terms"],
      ["Vertex AI, Gemini Enterprise Agent Platform", "Google Cloud's platform for AI models and agents, under its old and new names"],
      ["Vertex AI Agent Engine, Agent Runtime", "Google Cloud's service that runs deployed agents, old and new names"],
      ["Vertex AI Search, Agent Search", "Google Cloud's search service for agents, old and new names"],
      ["Azure Data Share", "an Azure service for sharing data with other organisations; retiring in November 2029"],
    ],
    metrics: [{ k: "checked", label: "Names checked" }, { k: "stale", label: "Out of date" }],
    legend: [{ kind: "msg", label: "a rename found in the log" }, { kind: "bad", label: "a retirement found in the log" }],
    goals: [
      { text: "Read the change log: kinds, counts and order", step: 2 },
      { text: "Follow one name through several renames", step: 3 },
      { text: "Treat a retirement as a pointer to its replacement", step: 4 },
      { text: "Tell a regrouping from a replacement", step: 7 },
    ],
    steps: [
      {
        short: "Old notes",
        chapter: "problem",
        title: "Four names from 2024 notes",
        body: [
          "A page of notes from 2024 names four services: <b>Amazon QuickSight</b>, Amazon Q Business, Azure AI Studio and Vertex AI.",
          "Before putting them in a new design, check each one against the tab's <b>change log</b>.",
        ],
        table: { head: ["Name in the notes", "Cloud"], rows: [["Amazon QuickSight", "AWS"], ["Amazon Q Business", "AWS"], ["Azure AI Studio", "Azure"], ["Vertex AI", "Google Cloud"]] },
        metrics: { checked: 0, stale: 0 },
        scene: {
          ents: {
            log: log(),
            notes: Object.assign({ type: "doc", lines: 5, pile: 2, s: 1.2, label: "Notes from 2024" }, at(-22, 6)),
            qs: name("AWS", "orange", "Amazon QuickSight", QS),
            qb: name("AWS", "orange", "Amazon Q Business", QB),
            studio: name("Azure", "teal", "Azure AI Studio", ST),
            vertex: name("Google", "blue", "Vertex AI", VX),
          },
        },
      },
      {
        short: "The log",
        chapter: "concept",
        title: "The log: 362 changes, newest first",
        body: [
          "The log lists every <b>launch</b>, <b>rename</b> and <b>retirement</b> since 2024: 362 changes. AWS has 175, Azure 117, Google Cloud 70.",
          "It is sorted by date, with retirements announced for later years at the top. The first entry is Azure Data Share, retiring in November 2029.",
          "Two filters narrow it: one cloud, and one kind of change.",
        ],
        table: { head: ["Kind", "Changes"], rows: [["launched", "113"], ["preview", "30"], ["renamed", "48"], ["retiring", "96"], ["retired", "75"]] },
        metrics: { checked: 0, stale: 0 },
        focus: ["log"],
        scene: (p) => {
          p.ents.log = log({ later: "red" }, ["362 changes", "newest first"]);
          return p;
        },
      },
      {
        short: "Renamed",
        chapter: "how",
        title: "Amazon QuickSight: renamed three times",
        body: [
          "Filter to AWS and <b>renamed</b>. QuickSight moved three times in just over a year.",
          "October 2025: Amazon Q Business and QuickSight evolved into Amazon Quick Suite. April 2026: shortened to Amazon Quick. November 2026: renamed <b>AWS Quick</b>.",
          "So the note is three names behind.",
        ],
        table: { head: ["When", "New name"], rows: [["2025-10", "Amazon Quick Suite"], ["2026-04", "Amazon Quick"], ["2026-11", "AWS Quick"]] },
        metrics: { checked: 1, stale: 1 },
        focus: ["log", "qs"],
        scene: (p) => {
          p.ents.log = log({ 2025: "orange", 2026: "orange" }, ["filter: AWS, renamed"]);
          p.ents.qs = name("AWS", "orange", "AWS Quick", QS, was("Amazon QuickSight", "renamed 3 times"));
          return check(p, "lq", "renamed");
        },
      },
      {
        short: "Retiring",
        chapter: "how",
        title: "Amazon Q Business: retiring, with a pointer",
        body: [
          "Filter to <b>retired or retiring</b>. Amazon Q Business moved to maintenance in June 2026 and closed to new customers on 30 July 2026.",
          "The entry also says where to go: customers are directed to Amazon Quick, which the last step showed is now <b>AWS Quick</b>.",
          "So do not start new work on it. Follow the <b>pointer</b> instead.",
        ],
        table: { head: ["When", "What happened"], rows: [["2026-06", "moved to maintenance"], ["30 July 2026", "closed to new customers"], ["points to", "Amazon Quick, now AWS Quick"]] },
        metrics: { checked: 2, stale: 2 },
        focus: ["log", "qb", "qs"],
        scene: (p) => {
          p.ents.log = log({ 2026: "red" }, ["filter: retired or retiring"]);
          p.ents.qs.tags = [];
          p.ents.qb = name("AWS", "orange", "Amazon Q Business", QB, [{ text: "retiring", tone: "red" }], { state: "hot" });
          check(p, "lb", "retiring");
          p.links.pt = { from: "qb", to: "qs", style: "green", label: "points to" };
          return p;
        },
      },
      {
        short: "Two renames",
        chapter: "technique",
        title: "Azure AI Studio: renamed twice",
        body: [
          "Filter to Azure. In November 2024, Azure AI Studio became <b>Azure AI Foundry</b>.",
          "A year later, in November 2025, it was renamed <b>Microsoft Foundry</b>. The name was formalised in Microsoft's Product Terms on 1 January 2026.",
        ],
        table: { head: ["When", "New name"], rows: [["2024-11", "Azure AI Foundry"], ["2025-11", "Microsoft Foundry"]] },
        metrics: { checked: 3, stale: 3 },
        focus: ["log", "studio"],
        scene: (p) => {
          p.ents.log = log({ 2024: "teal", 2025: "teal" }, ["filter: Azure, renamed"]);
          p.ents.qb.state = undefined;
          p.ents.studio = name("Azure", "teal", "Microsoft Foundry", ST, was("Azure AI Studio", "renamed twice"));
          return check(p, "ls", "renamed");
        },
      },
      {
        short: "Reorganised",
        chapter: "technique",
        title: "Vertex AI: renamed in a reorganisation",
        body: [
          "Filter to Google Cloud. In April 2026, Vertex AI was renamed <b>Gemini Enterprise Agent Platform</b> and reorganised around agents.",
          "Its neighbours moved in the same month: Vertex AI Agent Engine became Agent Runtime, and Vertex AI Search became Agent Search.",
          "Now all four names in the notes are <b>out of date</b>.",
        ],
        table: { head: ["From", "To"], rows: [["Vertex AI", "Gemini Enterprise Agent Platform"], ["Vertex AI Agent Engine", "Agent Runtime"], ["Vertex AI Search", "Agent Search"]] },
        metrics: { checked: 4, stale: 4 },
        focus: ["log", "vertex"],
        scene: (p) => {
          p.ents.log = log({ 2026: "blue" }, ["filter: Google Cloud, renamed"]);
          p.ents.studio.tags = [];
          p.ents.vertex = name("Google", "blue", "Gemini Enterprise Agent Platform", VX, was("Vertex AI", "renamed"));
          return check(p, "lv", "renamed");
        },
      },
      {
        short: "Read the signal",
        chapter: "insight",
        title: "A rename regroups; a retirement replaces",
        body: [
          "Three of the four were <b>renamed</b>. Each moved under a bigger brand: AWS Quick, Microsoft Foundry, Gemini Enterprise Agent Platform.",
          "One is <b>retiring</b>, and its entry points to a replacement. Find that pointer before you delete the old name from your notes.",
          "Then update the notes: every name now has its <b>current</b> form.",
        ],
        pair: [
          { title: "Renamed", text: "Usually a regrouping: the product moved under a bigger brand. Learn the new name." },
          { title: "Retiring", text: "Usually a replacement: follow what the provider now points to, then drop the old name." },
        ],
        metrics: { checked: 4, stale: 4 },
        changes: ["~ The notes now carry four current names"],
        scene: (p) => {
          for (const k of ["lq", "lb", "ls", "lv"]) delete p.links[k];
          p.flows = [];
          p.ents.log = log();
          p.ents.vertex.tags = [];
          p.ents.qs.tags = [{ text: "regrouped", tone: "green" }];
          p.ents.studio.tags = [{ text: "regrouped", tone: "green" }];
          p.ents.vertex.tags = [{ text: "regrouped", tone: "green" }];
          p.ents.qb.tags = [{ text: "replaced", tone: "red" }];
          p.ents.notes = Object.assign({}, p.ents.notes, { label: "Notes, updated", tags: [{ text: "4 of 4 fixed", tone: "green" }] });
          return p;
        },
      },
      {
        short: "Recap",
        chapter: "recap",
        title: "Recap",
        frame: "all",
        recap: [
          "The <b>change log</b> lists 362 launches, renames and retirements since 2024, newest first.",
          "Filter by cloud and by kind to check one name at a time.",
          "Amazon QuickSight is now <b>AWS Quick</b>, Azure AI Studio is now <b>Microsoft Foundry</b>, and Vertex AI is now Gemini Enterprise Agent Platform.",
          "Amazon Q Business is <b>retiring</b>; its entry points to Amazon Quick, now AWS Quick.",
          "A rename usually regroups and a retirement usually replaces. Follow the pointer before deleting a name.",
        ],
        callout: { kind: "next", text: "Below the log, eight quick rounds ask which name is current. Answer from memory first, then read the one-line reason." },
        metrics: { checked: 4, stale: 4 },
        scene: (p) => p,
      },
    ],
  };
})();
