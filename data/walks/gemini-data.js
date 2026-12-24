/* Walkthrough on the Gemini Enterprise lab's Data stores tab: sources are copied into a data store by
   default and SharePoint is asked live. Then a finance bucket is copied in with its default, everyone sees
   everything, until access control lists are switched on; and two shortcuts that look like controls leak. */
(window.WALKS = window.WALKS || {})["gemini-data"] = (function () {
  const B = "blue", S = "slate", A = "amber";
  const store = (fill) => ({ type: "cells", x: -1, y: 1, s: 1.35, n: 8, cols: 4, fill, tint: "teal", label: "Data store (the index)" });
  const app = { type: "block", x: 4, y: -9, s: 1.2, glyph: "ask", tint: "orange", label: "The app" };
  const wiki = { type: "db", x: -13, y: 4, s: 1.05, tint: "blue", label: "Wiki" };
  const old = { type: "db", x: -14, y: 12, s: 1.05, tint: "slate", label: "15-year-old system" };
  const bucket = { type: "db", x: 1, y: 14, s: 1.1, tint: "amber", label: "Finance bucket" };
  const sp = { type: "db", x: -8, y: -11, s: 1.05, tint: "violet", label: "SharePoint" };
  const carol = { type: "person", x: 13, y: -9, s: 1.3, tint: "teal", label: "Carol, Engineering" };
  /* five documents, each marked with its readers: F finance, H HR, E engineering, FH both, all */
  const DOCS = [{ t: "amber", g: "F" }, { t: "rose", g: "H" }, { t: "teal", g: "E" }, { t: "violet", g: "FH" }, { t: "green", g: "all" }];
  const results = (mode) => ({ type: "cells", x: 13, y: 1, s: 1.35, n: 5, cols: 5, label: "What Carol gets back",
    fill: DOCS.map((d, i) => { const hers = i >= 2 && i !== 3; if (mode === "acl") return hers ? { t: d.t, g: d.g, state: "good" } : null; return { t: d.t, g: d.g, state: hers ? "good" : "bad" }; }) });
  const onprem = { type: "db", x: -19, y: -5, s: 1.0, tint: "slate", label: "Database in your data centre" };
  const wall = { type: "rack", x: -12, y: -6, s: 1.0, n: 3, tint: "slate", label: "Firewall" };
  const pack = { type: "doc", x: -4, y: -17, s: 1.1, pile: 3, lines: 4, tint: "paper", label: "Security foundation package" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const T = (text, tone) => ({ text, tone });
  const M = (copied, live, sees, leaked) => ({ copied, live, sees, leaked });
  return {
    title: "Copy it in, or ask live, and who sees what",
    summary: "Five systems are connected to the assistant: most are copied into a data store, SharePoint is asked live. Then a finance bucket arrives with its default, everyone sees everything, until access control lists are switched on.",
    plain: "there are two ways to make a system searchable. Copy its content into a data store, an index on Google's side, or leave it where it is and ask the source live each time. Copying is usually the quicker win. The catch is who may see what: for some connectors the default is everyone. This walk connects the sources, then follows Carol from Engineering as she searches a finance bucket.",
    reallife: "Stocking a library. You can move the books in, or put up a sign saying which other building to walk to. Moving them is more work and far more reliable, as long as each book keeps its own list of who may borrow it.",
    startby: "Press Next to copy the first sources in. Watch the slots of the data store fill, then the five documents Carol gets back. Arrow keys work too.",
    terms: [
      ["data store", "the app's unit of connected data: a secure, AI-ready index on Google's side"],
      ["index", "the searchable copy of the content"],
      ["ingest", "copy the content in and index it here"],
      ["federate", "leave it where it is and ask the source system live, each time"],
      ["connector", "the pre-built link to a particular system"],
      ["API", "a defined way for one system to ask another for something; an API call is one such request"],
      ["SharePoint", "Microsoft's system for a company's shared files and pages"],
      ["Cloud Storage", "Google's file store in its cloud; content sits in buckets"],
      ["bucket", "a container of files in Cloud Storage, with permissions on the whole container"],
      ["BigQuery", "Google's warehouse for asking questions across huge history; like Cloud Storage, everyone sees everything by default"],
      ["ACL", "access control list: the set of people permitted to read one document"],
      ["access-controlled data store", "a store that checks each result against the reader list of the person searching"],
      ["identity provider", "the system that says who the searcher is; reader lists are matched against it"],
      ["bucket IAM", "permissions on the storage bucket: they say who may load documents in, not who may see a result"],
      ["metadata", "labels attached to a document, such as which department it belongs to"],
      ["soft control", "a rule the model is asked to follow, which the document has already slipped past by the time it applies"],
      ["prompt injection", "instructions smuggled in as data, to override the real ones"],
      ["leak", "a document returned to someone not on its reader list"],
      ["F, H, E, FH", "the reader marks on each document: Finance, HR, Engineering, or Finance and HR together; all means everyone"],
      ["security foundation package", "a ready-made set of settings and guidelines for connecting personal or confidential data safely"],
    ],
    metrics: [{ k: "copied", label: "Sources copied in" }, { k: "live", label: "Asked live" }, { k: "sees", label: "Carol's results" }, { k: "leaked", label: "Not hers" }],
    legend: [{ kind: "write", label: "content copied in" }, { kind: "msg", label: "a question asked live" }, { kind: "res", label: "a result" }, { kind: "bad", label: "a result she may not see" }],
    goals: [
      { text: "Copying in versus asking live", step: 1 },
      { text: "Why copying is the default for quick value", step: 2 },
      { text: "The default that shows everyone everything", step: 4 },
      { text: "Reader lists, checked against the person asking", step: 5 },
      { text: "Two shortcuts that only look like controls", step: 6 },
    ],
    steps: [
      {
        short: "Two ways", chapter: "concept", title: "Copy it in, or go and ask",
        body: ["<b>Ingestion</b> copies a system's content into a <b>data store</b>: a secure, AI-ready index on Google's side. <b>Federation</b> copies nothing; every question is passed to the source, which answers live.", "Federation sounds better: nothing duplicated, permissions stay where they were written. But its quality and speed are at the mercy of the source's <b>API</b>."],
        pair: [{ title: "Ingestion", text: "Choose it when no connector exists, or results are needed by a date. Costs storage, time, a copy to keep in step." }, { title: "Federation", text: "Choose it when a good connector exists and the data must not be copied. Costs: someone else's API decides quality and speed." }],
        metrics: M("0", "0", "–", "–"),
        focus: ["wiki", "store", "app"],
        scene: {
          ents: { store: store(0), app, wiki: Object.assign({}, wiki, { tags: [T("copy, or ask?", "muted")] }) },
          links: { w: L("wiki", "store", { label: "copy in", labelAt: 0.5 }), s: L("store", "app"), q: L("app", "wiki", { style: "dashed", label: "ask live", labelAt: 0.35, via: [["wiki", "app"]] }) },
          flows: [{ route: ["w"], kind: "write", rate: 0.4 }, { route: ["q"], kind: "msg", back: "res", bounce: true, rate: 0.3 }],
        },
      },
      {
        short: "Copy", chapter: "technique", title: "Copy in by default",
        body: ["For value on day one the guidance runs one way: <b>copy it in</b>. The public wiki everyone can already read: copy it, nothing to restrict.", "The <b>15-year-old system</b> has no connector. Federating it means somebody writes one first and then owns it. Copying it in is what <b>ingestion</b> is for."],
        table: { head: ["Source", "Connect it by", "Why"], rows: [["Public wiki", "copying in", "everyone can already read it"], ["15-year-old system", "copying in", "no connector exists"]] },
        changes: ["+ Wiki copied in", "+ The old system copied in"],
        metrics: M("2", "0", "–", "–"),
        focus: ["wiki", "old", "store"],
        scene: (s) => {
          delete s.links.q; s.links.w = L("wiki", "store");
          s.ents.wiki = wiki;
          s.ents.old = Object.assign({}, old, { tags: [T("no connector", "amber")] });
          s.ents.store = store([B, B, S, S, null, null, null, null]);
          s.links.o = L("old", "store");
          s.flows = [{ route: ["w"], kind: "write", label: "copy", rate: 0.4 }, { route: ["o"], kind: "write", label: "copy", rate: 0.35 }];
          return s;
        },
      },
      {
        short: "Ask live", chapter: "technique", title: "Ask live when the source already does the job",
        body: ["<b>SharePoint</b> is different. Its permissions were set with care, and a good connector exists. So it is <b>federated</b>: each question goes to SharePoint, which answers it and applies its own permissions at that moment.", "Nothing is copied, and the permission work already done stays the one source of truth."],
        changes: ["+ SharePoint, asked live, nothing copied"],
        metrics: M("2", "1", "–", "–"),
        focus: ["sp", "app", "store"],
        scene: (s) => {
          s.ents.old.tags = [];
          s.ents.sp = Object.assign({}, sp, { tags: [T("permissions set with care", "violet")] });
          s.links.f = L("app", "sp", { style: "dashed", label: "asked live", labelAt: 0.5 });
          s.flows = [{ route: ["f"], kind: "msg", back: "res", bounce: true, rate: 0.35 }];
          return s;
        },
      },
      {
        short: "Everyone", chapter: "problem", title: "The finance bucket, and a default of everyone",
        body: ["Now a <b>Cloud Storage</b> bucket of finance documents is copied in. It holds five documents, each meant for certain readers. Carol from Engineering searches \"compensation and planning documents\".", "She gets all five. For Cloud Storage and BigQuery, <b>everyone who uses the app sees everything</b> those connectors brought in, unless access control lists are switched on. Nothing warned anyone."],
        callout: { kind: "warn", text: "This is the documented default, not a bug you would spot. On a finance dataset it is one setting away from an incident." },
        changes: ["+ Finance bucket copied in, access lists off", "- Three documents Carol may not read, shown to her"],
        metrics: M("3", "1", "5 of 5", { v: "3", tone: "red" }),
        focus: ["bucket", "store", "results", "carol"],
        scene: (s) => {
          s.ents.sp.tags = [];
          s.ents.bucket = Object.assign({}, bucket, { tags: [T("access lists off", "red")] });
          s.ents.store = store([B, B, S, S, A, A, A, null]);
          s.links.b = L("bucket", "store");
          s.ents.carol = Object.assign({}, carol, { tags: [T("sees everything", "red")] });
          s.ents.results = results("all");
          s.links.c = L("app", "carol"); s.links.r = L("store", "results");
          s.flows = [{ route: ["b"], kind: "write", label: "copy", rate: 0.4 }, { route: ["r"], kind: "bad", rate: 0.6 }];
          return s;
        },
      },
      {
        short: "Reader lists", chapter: "solution", title: "Switch on the reader lists",
        body: ["Turn on <b>access control lists</b>. Each document now carries its list of readers, and the <b>access-controlled data store</b> checks every result against the person asking. The <b>identity provider</b> says who that is.", "Carol gets back the payments design, which Engineering may read, and the all-hands notes everyone may read. Two of five."],
        table: { head: ["Document", "Readers", "Carol sees it"], rows: [["Q3 financial results", "Finance", "no"], ["Salary bands 2026", "HR", "no"], ["Payments architecture design", "Engineering", "yes"], ["Board minutes", "Finance, HR", "no"], ["All-hands notes", "everyone", "yes"]] },
        changes: ["~ Access control lists: off → on", "~ Carol's results: 5 → 2"],
        metrics: M("3", "1", { v: "2 of 5", tone: "green" }, { v: "0", tone: "green" }),
        focus: ["results", "carol", "store"],
        scene: (s) => {
          s.ents.bucket = Object.assign({}, bucket, { tags: [T("access lists on", "green")] });
          s.ents.carol = Object.assign({}, carol, { tags: [T("sees only hers", "green")] });
          s.ents.results = results("acl");
          s.flows = [{ route: ["r"], kind: "res", rate: 0.5 }];
          return s;
        },
      },
      {
        short: "Shortcuts", chapter: "tradeoff", title: "Two shortcuts that only look like control",
        body: ["<b>Bucket IAM</b> decides who may load documents in, not who may see a result. Use it instead of reader lists, and the three documents leak again.", "A prompt that says \"hide other departments\" is a <b>soft control</b>: the three documents are fetched into the model first, then it is asked to hide them. A slip, or a prompt injection, shows them."],
        pair: [{ title: "Bucket IAM only", text: "3 documents leaked. The wrong layer for who sees a result." }, { title: "A prompt to hide them", text: "3 documents fetched, then hidden. An instruction is not an access control." }],
        changes: ["~ Reader lists swapped for a prompt: 3 fetched again"],
        metrics: M("3", "1", { v: "5 fetched", tone: "amber" }, { v: "3", tone: "amber" }),
        focus: ["results", "carol", "app"],
        scene: (s) => {
          s.ents.bucket.tags = [];
          s.ents.carol = Object.assign({}, carol, { tags: [T("3 fetched, \"please hide\"", "amber")] });
          s.ents.results = results("all");
          s.ents.app = Object.assign({}, app, { tags: [T("hide other departments", "amber")] });
          s.flows = [{ route: ["r"], kind: "bad", rate: 0.6 }];
          return s;
        },
      },
      {
        short: "Expectations", chapter: "insight", title: "Say what each connector can do, on day one",
        body: ["Connectors vary a lot. Not every one supports <b>fine-grained permissions</b> or questions in plain language out of the box. Say so in the first conversation, not in a demo.", "The database in your own data centre is still copied in, and there the <b>network</b> is the hard part. For personal or confidential data, use the <b>security foundation package</b> rather than building it by hand."],
        callout: { kind: "tip", text: "Copy in by default, ask live when a good connector already enforces permissions, and decide access every single time." },
        changes: ["+ Reader lists back on", "+ An on-premises database, behind its firewall"],
        metrics: M("4", "1", { v: "2 of 5", tone: "green" }, { v: "0", tone: "green" }),
        focus: ["onprem", "wall", "pack", "store"],
        scene: (s) => {
          s.ents.app = Object.assign({}, app, { tags: [] });
          s.ents.carol = Object.assign({}, carol, { tags: [] });
          s.ents.results = results("acl");
          s.ents.store = store([B, B, S, S, A, A, A, S]);
          s.ents.onprem = onprem;
          s.ents.wall = Object.assign({}, wall, { lit: ["ok", "busy", "ok"], tags: [T("the hard part", "amber")] });
          s.ents.pack = Object.assign({}, pack, { tags: [T("for personal data", "green")] });
          s.links.p1 = L("onprem", "wall"); s.links.p2 = L("wall", "store");
          s.flows = [{ route: ["p1", "p2"], kind: "write", label: "copy", rate: 0.3, speed: 45 }, { route: ["r"], kind: "res", rate: 0.4 }];
          return s;
        },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["<b>Ingestion</b> copies into a data store; <b>federation</b> asks the source live.", "Copy in by default for quick value; ask live when a good connector already enforces permissions.", "Cloud Storage and BigQuery show <b>everyone everything</b> until access control lists are on.", "<b>Reader lists</b>, checked against the person asking, are the only real per-document control.", "Bucket IAM and a <b>prompt</b> to hide are not access controls."],
        metrics: M("4", "1", { v: "2 of 5", tone: "green" }, { v: "0", tone: "green" }),
        frame: "all",
        scene: (s) => { s.ents.wall.tags = []; s.ents.pack.tags = []; delete s.links.f.label; return s; },
      },
    ],
  };
})();
