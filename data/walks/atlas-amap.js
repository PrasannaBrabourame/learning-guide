/* Walkthrough on the atlas tab: someone who knows Azure Service Bus searches the atlas for "queue",
   opens the Message queues row, reads the three names with what each buys and bills, finds the small
   print, then sets a home cloud. Every name and fact is the tab's own (data/services.json, row "queue"). */
(window.WALKS = window.WALKS || {})["atlas-amap"] = (function () {
  const N = 175, HITS = [5, 134], QROW = 134; /* "queue" matches rows 5 (Batch job scheduling) and 134 (Message queues) */
  const only = (idx, tint) => Array.from({ length: N }, (_, i) => (idx.includes(i) ? tint : null));
  const atlas = { type: "cells", x: -12, y: -4, n: N, cols: 14, s: 0.55, tint: "blue", label: "The atlas: 175 jobs" };
  const you = { type: "person", x: -11, y: 6, label: "You", tint: "sand", s: 1.2 };
  const batch = { type: "doc", x: -5, y: 3, lines: 3, label: "Batch job scheduling", s: 0.9 };
  const job = { type: "queue", x: -1, y: -3, n: 5, dir: [1, 0], s: 1.3, label: "Message queues", tint: "slate" };
  const sqs = { type: "block", x: 1, y: 11, label: "Amazon SQS", glyph: "AWS", tint: "orange" };
  const pubsub = { type: "block", x: 8, y: 4, label: "Pub/Sub", glyph: "Google", tint: "blue" };
  const sbus = { type: "block", x: 15, y: -3, label: "Azure Service Bus", glyph: "Azure", tint: "teal" };
  const qstore = { type: "block", x: 23, y: -5, label: "Azure Queue Storage", glyph: "Azure", tint: "teal", s: 0.8 };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const tag = (e, list) => Object.assign({}, e, { tags: list });
  const row = (p) => { p.ents.job = Object.assign({}, job, { tags: [{ text: "core", tone: "muted" }] }); p.ents.sqs = sqs; p.ents.pubsub = pubsub; p.ents.sbus = sbus;
    p.links.a = L("job", "sqs", { heads: "end" }); p.links.b = L("job", "pubsub", { heads: "end" }); p.links.c = L("job", "sbus", { heads: "end" }); return p; };
  return {
    title: "One name you know, read across three clouds",
    summary: "Someone who knows Azure Service Bus searches the atlas for queue, opens the Message queues row, reads the three names with what each buys and bills, and finds the small print that makes them not quite the same.",
    plain: "the atlas is one big table: every job a cloud can do, one row each, with what each of the three providers calls it. This walk follows someone who knows one name, Azure Service Bus, as they find its row, read across to the other two clouds, and stop at the part that matters most: where the three are not the same thing.",
    reallife: "Ordering abroad from a menu with two columns. You find the dish you know, read the other column for its local name, then check the line underneath: here it comes with chilli. The name translated; the dish did not, quite.",
    startby: "Press Next to search the atlas for queue. Watch the tray of 175 jobs empty out to two, then read across the row that opens. Arrow keys work too.",
    terms: [
      ["AWS, Google Cloud, Azure", "the three big clouds: Amazon Web Services, Google's cloud and Microsoft's cloud"],
      ["the atlas", "one table of every job a cloud can do, with each provider's name for it in its own column"],
      ["job", "the thing you need done, in words no cloud owns, such as a message queue; one row of the atlas"],
      ["family", "one of 14 groups of jobs used across this lab, such as Storage or Databases"],
      ["batch job scheduling", "a queue that takes thousands of separate jobs, finds machines to run them and retries the ones that fail"],
      ["message queue", "a to-do tray between programs: one drops work in, another picks it up later, so neither waits for the other"],
      ["Amazon SQS", "Amazon Simple Queue Service, AWS's message queue"],
      ["Pub/Sub", "Google Cloud's messaging service: one program sends, and every subscription receives"],
      ["KB", "kilobyte: about a thousand characters of data; Pub/Sub bills each message as at least 1 KB"],
      ["Azure Service Bus", "Azure's full message broker, with queues, sessions and transactions"],
      ["Azure Queue Storage", "Azure's second, cheaper queue: simple, with no ordering and no transactions"],
      ["GA", "generally available: sold and supported, not a preview"],
      ["core", "a job almost every system needs; the other two levels are common and niche"],
      ["buys you, bills you", "what you gain from one cloud's version, and what you pay for it in money, time or freedom"],
      ["pick when", "the situation in which one of the three is the obvious choice"],
      ["not the same thing", "the cross-cloud trap: where equivalent services behave differently in a way that changes a design"],
      ["decoupling", "letting two programs work without either one waiting for the other"],
      ["push and pull", "two ways to receive: the service hands each message over, or your program asks for the next one"],
      ["fan out", "copy one message to many receivers at once"],
      ["subscription", "a named feed on Pub/Sub; each one receives its own copy of every message"],
      ["Premium", "Service Bus's top tier, billed by the hour whether or not messages arrive"],
      ["Standard queue", "SQS's default kind: very fast, but a message may arrive twice or out of order"],
      ["session", "Service Bus's way of keeping related messages together and in order"],
      ["transaction", "a group of steps that all happen, or none of them do"],
      ["region", "one geographic area of a cloud's data centres"],
      ["Lambda", "AWS's service that runs your code only when something calls it"],
      ["≈ tag", "a dashed tag after a name: the same cloud sells a look-alike that is easily confused with it"],
      ["home cloud", "the provider you know best; the atlas puts it first on every row"],
      ["translation", "the same job's name in another cloud, read from the one you know"],
    ],
    metrics: [{ k: "rows", label: "Jobs showing" }, { k: "home", label: "Home cloud" }, { k: "read", label: "Reading" }],
    legend: [{ kind: "msg", label: "what you typed" }, { kind: "req", label: "what you need" }],
    goals: [
      { text: "Find any job from a name you already know", step: 2 },
      { text: "Read a row: three names, and what each buys and bills", step: 4 },
      { text: "When one of the three is the obvious pick", step: 5 },
      { text: "The small print that makes equivalents differ", step: 7 },
      { text: "What a home cloud changes, and what it does not", step: 8 },
    ],
    steps: [
      {
        short: "One name", chapter: "problem", title: "You know one name. The team uses two others",
        body: ["You know <b>Azure Service Bus</b>. Your new team keeps saying SQS and Pub/Sub. Are they the same thing, or three different things?", "The <b>atlas</b> answers that. It is one table of 175 <b>jobs</b> in 14 families, with each cloud's name for every job in its own column."],
        table: { head: ["The atlas holds", ""], rows: [["Jobs, one row each", "175"], ["Families of jobs", "14"], ["Clouds, one column each", "3"], ["Core, common, niche jobs", "37, 72, 66"]] },
        metrics: { rows: "175 of 175", home: "none", read: "–" },
        focus: ["atlas", "you"],
        scene: { ents: { atlas, you: tag(you, [{ text: "I know Service Bus", tone: "violet" }]) }, links: {}, flows: [] },
      },
      {
        short: "Search", chapter: "how", title: "Search with a word you already know",
        body: ["Type any <b>name</b> you know, from any cloud, or a <b>job word</b>. The atlas hides every row that does not match.", "<b>queue</b> leaves 2 of the 175 jobs standing: Batch job scheduling, and Message queues."],
        changes: ["~ Jobs showing: 175 → 2", "+ Batch job scheduling", "+ Message queues"],
        metrics: { rows: { v: "2 of 175", tone: "amber" }, home: "none", read: "the search" },
        focus: ["atlas", "you", "batch", "job"],
        scene: (p) => { p.ents.atlas = Object.assign({}, atlas, { fill: only(HITS, "amber") }); p.ents.batch = batch; p.ents.job = job;
          p.links.s = L("you", "atlas", { style: "dashed" }); p.links.pb = L("atlas", "batch", { style: "dashed", heads: "end" }); p.links.pj = L("atlas", "job", { style: "dashed", heads: "end" }); p.flows = [{ route: ["s"], kind: "msg", label: "queue", rate: 0.4, speed: 40 }]; return p; },
      },
      {
        short: "Open the row", chapter: "concept", title: "Open the row: one job, three names",
        body: ["Click <b>Message queues</b>. The row opens into three cards, one per cloud: <b>Amazon SQS</b>, <b>Pub/Sub</b> and <b>Azure Service Bus</b>.", "The job comes first, in words no cloud owns: a to-do tray between programs, so neither has to wait for the other. It is a core job: almost every system needs one."],
        table: { head: ["Cloud", "Its name", "Status"], rows: [["AWS", "Amazon SQS", "GA"], ["Google Cloud", "Pub/Sub", "GA"], ["Azure", "Azure Service Bus", "GA"]] },
        metrics: { rows: "1 open", home: "none", read: "the three names" },
        focus: ["job", "sqs", "pubsub", "sbus"],
        scene: (p) => { p.ents.atlas = Object.assign({}, atlas, { fill: only([QROW], "amber") }); delete p.ents.batch; for (const k of ["s", "pb", "pj"]) delete p.links[k];
          p.flows = [{ route: ["a"], kind: "msg", rate: 0.35 }, { route: ["b"], kind: "msg", rate: 0.35 }, { route: ["c"], kind: "msg", rate: 0.35 }]; return row(p); },
      },
      {
        short: "Buys, bills", chapter: "how", title: "What each one buys you, and bills you",
        body: ["Each card lists what that cloud's version <b>buys you</b> and what it <b>bills you</b>, in money, time or freedom.", "Here is one of each from every card. Read across: three names for one job, and already three different bargains."],
        table: { head: ["", "Buys you", "Bills you"], rows: [["SQS", "pay per request", "repeats, reorders"], ["Pub/Sub", "global by default", "1 KB minimum"], ["Service Bus", "transactions", "bills when idle"]] },
        metrics: { rows: "1 open", home: "none", read: "buys you, bills you" },
        focus: ["sqs", "pubsub", "sbus"],
        scene: (p) => { p.ents.sqs = tag(sqs, [{ text: "+ pay per request", tone: "green" }, { text: "− may repeat, reorder", tone: "red" }]);
          p.ents.pubsub = tag(pubsub, [{ text: "+ global", tone: "green" }, { text: "− 1 KB minimum", tone: "red" }]);
          p.ents.sbus = tag(sbus, [{ text: "+ sessions, transactions", tone: "green" }, { text: "− bills when idle", tone: "red" }]); p.flows = []; return p; },
      },
      {
        short: "Pick when", chapter: "technique", title: "Pick when: the line that names a winner",
        body: ["For plain decoupling the three are <b>interchangeable</b>. Below the cards, the row's <b>pick when</b> line says when one is the obvious choice.", "Sessions or transactions: Service Bus. Senders and receivers in different regions: Pub/Sub. A Lambda function reading the queue, and the smallest bill: SQS."],
        table: { head: ["You need", "Pick"], rows: [["sessions or transactions", "Azure Service Bus"], ["senders and receivers in different regions", "Pub/Sub"], ["Lambda reading it, smallest bill", "Amazon SQS"]] },
        metrics: { rows: "1 open", home: "none", read: "pick when" },
        focus: ["you", "sqs", "pubsub", "sbus"],
        scene: (p) => { p.ents.sqs = tag(sqs, [{ text: "for the smallest bill", tone: "green" }]); p.ents.pubsub = tag(pubsub, [{ text: "for different regions", tone: "green" }]); p.ents.sbus = tag(sbus, [{ text: "for transactions", tone: "green" }]);
          p.links.n1 = L("you", "sqs", { style: "dashed", heads: "end" }); p.links.n2 = L("you", "pubsub", { style: "dashed", heads: "end" }); p.links.n3 = L("you", "sbus", { style: "dashed", heads: "end" });
          p.flows = [{ route: ["n1"], kind: "req", rate: 0.5, speed: 50 }, { route: ["n2"], kind: "req", rate: 0.5, speed: 50 }, { route: ["n3"], kind: "req", rate: 0.5, speed: 50 }]; return p; },
      },
      {
        short: "Two queues", chapter: "tradeoff", title: "Not the same thing: Azure sells two queues",
        body: ["The box that matters most is <b>not the same thing</b>. Azure sells <b>two queues</b> where the others sell one.", "Service Bus is for ordered, transactional work. <b>Queue Storage</b> is the cheap and simple one. The dashed ≈ tag beside Service Bus points at it, because the two are easily confused."],
        pair: [{ title: "Azure Service Bus", text: "sessions keep order; transactions; Premium bills by the hour, even idle" }, { title: "Azure Queue Storage", text: "cheap and simple: millions of messages, no ordering, no transactions" }],
        changes: ["+ Azure Queue Storage: Azure's second queue"],
        metrics: { rows: "1 open", home: "none", read: { v: "not the same thing", tone: "amber" } },
        focus: ["sbus", "qstore"],
        scene: (p) => { for (const k of ["n1", "n2", "n3"]) delete p.links[k]; p.flows = []; p.ents.sqs = sqs; p.ents.pubsub = pubsub;
          p.ents.qstore = tag(qstore, [{ text: "cheap and simple", tone: "amber" }]); p.links.q = L("sbus", "qstore", { style: "dashed", heads: "both" });
          p.ents.sbus = tag(sbus, [{ text: "ordered, transactional", tone: "amber" }, { text: "≈ Queue Storage", tone: "violet" }]); return p; },
      },
      {
        short: "Fan-out", chapter: "tradeoff", title: "Not the same thing: one Pub/Sub, and a queue that repeats",
        body: ["Google Cloud uses one <b>Pub/Sub</b> for push and pull, so a queue there <b>fans out</b>: every subscription gets its own copy of every message.", "And an SQS <b>Standard</b> queue may deliver a message twice, or out of order. Names that translate, behaviour that does not."],
        callout: { kind: "warn", text: "Read the small print before you trust a translation. It sits on every row for exactly this reason." },
        changes: ["~ Pub/Sub: three subscriptions, three copies", "~ SQS Standard: may repeat or reorder"],
        metrics: { rows: "1 open", home: "none", read: { v: "not the same thing", tone: "amber" } },
        focus: ["pubsub", "copies", "sqs"],
        scene: (p) => { p.ents.sbus = sbus; p.ents.qstore = qstore;
          p.ents.copies = { type: "stack", x: 16, y: 14, n: 3, tint: "blue", label: "3 subscriptions, 3 copies" };
          p.links.f = L("pubsub", "copies", { heads: "end" }); p.flows = [{ route: ["f"], kind: "msg", label: "copy", rate: 0.6, speed: 40 }];
          p.ents.pubsub = tag(pubsub, [{ text: "every subscription gets every message", tone: "amber" }]);
          p.ents.sqs = tag(sqs, [{ text: "Standard: may deliver twice", tone: "amber" }]); return p; },
      },
      {
        short: "Home cloud", chapter: "solution", title: "Put your home cloud first",
        body: ["Set your <b>home cloud</b> to Azure. The atlas moves Azure to the first column on every row, so SQS and Pub/Sub read as <b>translations</b> of the name you know.", "The small print does not move. It was never about which column you read first."],
        changes: ["~ Azure: third column → first", "~ The small print: unchanged"],
        metrics: { rows: "1 open", home: { v: "Azure", tone: "green" }, read: "translations" },
        focus: ["you", "sbus", "sqs", "pubsub"],
        scene: (p) => { delete p.ents.copies; delete p.links.f; delete p.ents.qstore; delete p.links.q; p.flows = []; p.ents.sbus = tag(Object.assign({}, sbus, { x: sqs.x, y: sqs.y }), [{ text: "you know: Azure", tone: "green" }]);
          p.ents.sqs = tag(Object.assign({}, sqs, { x: pubsub.x, y: pubsub.y }), [{ text: "translation", tone: "muted" }]);
          p.ents.pubsub = tag(Object.assign({}, pubsub, { x: sbus.x, y: sbus.y }), [{ text: "translation", tone: "muted" }]);
          p.ents.you = tag(you, [{ text: "home cloud: Azure", tone: "green" }]); return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["The atlas is one table: 175 <b>jobs</b>, and each cloud's <b>name</b> for each job.", "<b>Search</b> with any name you know, from any cloud, or with a job word.", "An open row gives three cards: what each <b>buys you</b> and <b>bills you</b>, then <b>pick when</b>.", "Read <b>not the same thing</b> before you trust a translation.", "A <b>home cloud</b> reorders the columns, never the small print."],
        callout: { kind: "next", text: "The atlas itself is just below: type queue, open the row and read the cards for yourself." },
        metrics: { rows: "1 open", home: { v: "Azure", tone: "green" }, read: "the whole row" },
        frame: "all",
        scene: (p) => { for (const k of ["sqs", "pubsub", "you", "job"]) delete p.ents[k].tags; return p; },
      },
    ],
  };
})();
