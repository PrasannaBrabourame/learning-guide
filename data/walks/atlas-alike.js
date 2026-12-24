/* Walkthrough on the Look-alikes tab: two jobs on Google Cloud, Pub/Sub or Eventarc for each.
   Facts are the tab's own (data/services.json look-alike gcp-pubsub-eventarc: what they share, the question
   that decides, when to pick each, the trap, the decider's dials and the "both" advice; the sorting office shapes). */
(window.WALKS = window.WALKS || {})["atlas-alike"] = (function () {
  const at = (X, Z) => ({ x: (Z + X) / 2, y: (Z - X) / 2 }); /* X runs left to right on screen, Z back to front */
  const ent = (type, label, where, extra) => Object.assign({ type, label }, where, extra || {});
  const votes = (n, label, tags) => ent("stack", label, label === "Pub/Sub's side" ? at(-8, 27) : at(5, 27), { n, max: 4, s: 1.2, tint: "blue", tags });
  const L = (from, to, extra) => Object.assign({ from, to }, extra || {});
  const clear = (p) => { p.flows = []; return p; };
  return {
    title: "Two jobs, two look-alikes: Pub/Sub or Eventarc?",
    summary: "A Google Cloud team has two jobs: tell three services about every order, and resize every uploaded image. The walk reads the question that decides between Pub/Sub and Eventarc, answers both jobs, meets the trap, works the decider, and sees the same split in the other two clouds.",
    plain: "every cloud sells pairs of services that sound like the same thing. The names never settle which to use; one question does. This walk takes a real pair on Google Cloud, Pub/Sub and Eventarc, gives each a job it fits, and shows the question that tells them apart in every cloud.",
    reallife: "Two keys on the same ring, nearly the same shape. One opens the front door, the other the garden gate. Staring at the keys never helps; asking which door you are standing at does.",
    startby: "Press Next to meet the two jobs and the two look-alikes. Watch which way each job's messages flow, then watch the decider's votes pile up. Arrow keys work too.",
    terms: [
      ["AWS, Google Cloud, Azure", "the three big clouds: Amazon Web Services, Google's cloud and Microsoft's cloud"],
      ["look-alike", "two services in the same cloud that overlap on a job and are easily mistaken for each other"],
      ["Pub/Sub", "Google Cloud's messaging service: your code publishes messages and every subscription gets a copy"],
      ["Eventarc", "Google Cloud's event router: it reacts to things happening in Google Cloud services and delivers them"],
      ["event", "a short message saying something happened, such as a new order or a new file"],
      ["publish", "send a message to a topic, for every listener to receive"],
      ["topic", "a named channel your code announces to; every listener gets its own copy"],
      ["subscription", "one listener's own copy of everything published to a topic"],
      ["fan-out", "one message copied to many listeners"],
      ["replay", "reading messages again from an earlier point, here last week's orders"],
      ["retained messages", "messages Pub/Sub keeps after delivery, so they can be read again"],
      ["order 77, new file", "the messages in the picture: one new order, one newly uploaded image"],
      ["Cloud Storage bucket", "a named container for files in Google Cloud"],
      ["Cloud Run", "Google Cloud's service that runs your code on demand and scales it for you"],
      ["Cloud Run functions", "small pieces of code that run on Cloud Run when something calls them"],
      ["Workflows", "Google Cloud's service for running a series of steps in order"],
      ["BigQuery", "Google Cloud's data warehouse, for questions over very large tables"],
      ["trigger", "an Eventarc rule: when a matching event happens, deliver it to a chosen service"],
      ["filter", "the condition a trigger matches, such as one particular bucket"],
      ["CloudEvent", "a standard format for describing an event, which many tools understand"],
      ["wiring code", "code you would otherwise write just to connect one service to another"],
      ["routing", "passing each event on to wherever it should go"],
      ["message bus", "a shared channel that programs publish messages to"],
      ["transport", "the system that actually carries the messages underneath"],
      ["Cloud Audit Logs", "Google Cloud's records of who did what; most Eventarc service triggers depend on them"],
      ["audit-logged API call", "a request to a Google Cloud service that is written into the audit logs"],
      ["decider", "the tab's card with three questions about your situation; a bar leans towards one service"],
      ["decides", "the question that outweighs the other two; it counts double here"],
      ["side, vote", "the pile for each service on the decider: one block per point an answer gives it"],
      ["both, stacked", "running the two together, each for its own kind of event"],
      ["router", "a service that watches the cloud's own events, filters them and delivers them"],
      ["shape", "the pattern a messaging service follows; the tab names four: router, queue, topic and stream"],
      ["Amazon EventBridge, Amazon SNS", "AWS's event router and AWS's topic service"],
      ["Azure Event Grid, Service Bus topic", "Azure's event router and Azure's topic, inside Azure Service Bus"],
    ],
    metrics: [{ k: "pubsub", label: "Votes for Pub/Sub" }, { k: "eventarc", label: "Votes for Eventarc" }],
    legend: [{ kind: "msg", label: "a message or event on its way" }],
    goals: [
      { text: "Find the one question that decides between a pair", step: 2 },
      { text: "Match each job to the service its question picks", step: 4 },
      { text: "Know the trap before you choose", step: 5 },
      { text: "See why one question outweighs two others", step: 7 },
      { text: "Carry the question to the other clouds", step: 8 },
    ],
    steps: [
      {
        short: "Two jobs",
        chapter: "problem",
        title: "Two jobs, two look-alikes on Google Cloud",
        body: [
          "Two jobs land on a Google Cloud team. First, an order service must tell inventory, billing and analytics about every new order, and analytics wants to <b>replay</b> last week.",
          "Second, resize every image the moment it lands in a Cloud Storage bucket, with no wiring code.",
          "The candidates sound alike: <b>Pub/Sub</b> and <b>Eventarc</b>. Which one for which job?",
        ],
        pair: [
          { title: "Job one", text: "Tell three services about every order; analytics replays last week." },
          { title: "Job two", text: "Resize every image uploaded to a bucket, with no wiring code." },
        ],
        scene: {
          ents: {
            order: ent("block", "Order service", at(-18, -10), { glyph: "code", tint: "slate" }),
            bucket: ent("db", "Cloud Storage bucket", at(-18, 13), { glyph: "files", tint: "blue" }),
            pubsub: ent("block", "Pub/Sub", at(-1, -10), { glyph: "Google", tint: "blue", s: 1.15 }),
            eventarc: ent("block", "Eventarc", at(-1, 13), { glyph: "Google", tint: "blue", s: 1.15 }),
            inv: ent("block", "Inventory", at(13, -24), { tint: "sand", s: 0.8 }),
            bill: ent("block", "Billing", at(20, -12), { tint: "sand", s: 0.8 }),
            ana: ent("block", "Analytics", at(13, 5), { tint: "sand", s: 0.8 }),
            run: ent("block", "Cloud Run service", at(15, 20), { glyph: "Run", tint: "blue" }),
          },
        },
      },
      {
        short: "The question",
        chapter: "concept",
        title: "Read the question before the cards",
        body: [
          "The pair <b>shares</b> a lot. Both move events between services without the sender knowing who listens, and Eventarc even rides on Pub/Sub underneath.",
          "So the tab asks the one question that decides: <b>who produces the event</b>? Your own code publishing messages, or a Google Cloud service doing something?",
        ],
        table: { head: ["Who produces it", "Pick"], rows: [["your own code", "Pub/Sub"], ["a Google Cloud service", "Eventarc"]] },
        focus: ["order", "bucket", "pubsub", "eventarc"],
        scene: (p) => {
          p.ents.order.tags = [{ text: "your own code", tone: "violet" }];
          p.ents.bucket.tags = [{ text: "a Google Cloud service", tone: "violet" }];
          p.ents.eventarc.tags = [{ text: "rides on Pub/Sub", tone: "violet" }];
          p.links.ride = L("eventarc", "pubsub", { style: "dashed" });
          return p;
        },
      },
      {
        short: "Job one",
        chapter: "how",
        title: "Job one: your code publishes, so Pub/Sub",
        body: [
          "The order service is <b>your own code</b>, so job one goes to Pub/Sub. The service publishes each order once.",
          "Each listener has its own <b>subscription</b>, so inventory, billing and analytics each get a copy. Retained messages let analytics replay last week.",
        ],
        table: { head: ["Job one needs", "Pub/Sub gives"], rows: [["three listeners", "fan-out to many subscribers"], ["replay last week", "replay from retained messages"], ["your code to publish", "a topic to publish to"]] },
        scene: (p) => {
          delete p.links.ride;
          p.ents.eventarc.tags = [];
          p.links.op = L("order", "pubsub", { label: "publish" });
          p.links.pi = L("pubsub", "inv");
          p.links.pb = L("pubsub", "bill");
          p.links.pa = L("pubsub", "ana");
          p.ents.ana.tags = [{ text: "replays last week", tone: "green" }];
          p.flows = [
            { route: ["op", "pi"], kind: "msg", label: "order 77" },
            { route: ["op", "pb"], kind: "msg" },
            { route: ["op", "pa"], kind: "msg" },
          ];
          return p;
        },
      },
      {
        short: "Job two",
        chapter: "how",
        title: "Job two: a cloud service acts, so Eventarc",
        body: [
          "In job two, nobody's code publishes anything. A file lands in the bucket: a <b>Google Cloud service</b> produced the event.",
          "An Eventarc <b>trigger</b> filtered on that bucket delivers it to the Cloud Run service as a <b>CloudEvent</b>. You write a filter instead of wiring code.",
        ],
        table: { head: ["Eventarc", "For example"], rows: [["reacts to", "a file landing, a BigQuery job finishing"], ["delivers to", "Cloud Run, Cloud Run functions, Workflows"], ["you write", "filters, not wiring code"]] },
        focus: ["bucket", "eventarc", "run"],
        scene: (p) => {
          p.ents.ana.tags = [];
          p.ents.eventarc.tags = [{ text: "trigger: this bucket", tone: "violet" }];
          p.links.be = L("bucket", "eventarc");
          p.links.er = L("eventarc", "run", { label: "CloudEvent" });
          p.flows = [{ route: ["be", "er"], kind: "msg", label: "new file" }];
          return p;
        },
      },
      {
        short: "The trap",
        chapter: "tradeoff",
        title: "The trap: Eventarc is routing, not a bus",
        body: [
          "Eventarc is <b>routing</b>, not a message bus your code can publish to. It uses Pub/Sub as its transport.",
          "So the <b>Pub/Sub bill</b> and limits still apply. And most service triggers only fire when the matching <b>Cloud Audit Logs</b> are switched on.",
        ],
        callout: { kind: "warn", text: "A trigger that never fires may be waiting for audit logs that are switched off." },
        focus: ["eventarc", "pubsub", "logs"],
        scene: (p) => {
          p.ents.eventarc.tags = [{ text: "routing, not a bus", tone: "red" }];
          p.ents.pubsub.tags = [{ text: "the transport underneath", tone: "violet" }, { text: "its bill and limits apply", tone: "amber" }];
          p.ents.logs = ent("doc", "Cloud Audit Logs", at(-6, 29), { lines: 4, s: 1.1, tags: [{ text: "on for most triggers", tone: "amber" }] });
          p.links.ride = L("eventarc", "pubsub", { style: "dashed" });
          p.flows = [{ route: ["ride"], kind: "msg" }];
          return p;
        },
      },
      {
        short: "Decides",
        chapter: "technique",
        title: "The decider: answer the question that decides",
        body: [
          "On the decider card, answer only the question marked <b>decides</b>: a Google Cloud service does something.",
          "That answer counts <b>double</b>, so Eventarc's side gets two votes. The bar leans to Eventarc, and the verdict names it.",
        ],
        table: { head: ["Question", "Answer", "Votes"], rows: [["who produces it?", "a cloud service", "Eventarc 2"]] },
        metrics: { pubsub: 0, eventarc: 2 },
        focus: ["vP", "vE", "pubsub", "eventarc"],
        scene: (p) => {
          for (const k of ["inv", "bill", "ana", "logs"]) delete p.ents[k];
          for (const k of ["pi", "pb", "pa", "ride"]) delete p.links[k];
          p.ents.eventarc.tags = [];
          p.ents.pubsub.tags = [];
          p.ents.vP = votes(0, "Pub/Sub's side", ["0"]);
          p.ents.vE = votes(2, "Eventarc's side", [{ text: "2: decides", tone: "green" }]);
          return clear(p);
        },
      },
      {
        short: "Run both",
        chapter: "insight",
        title: "Two answers pull back: run both, stacked",
        body: [
          "Now answer the other two against it: several consumers want replay, and your own services receive. Each adds <b>one</b> vote to Pub/Sub.",
          "The bar sits in the middle, two against two, yet the deciding question still names Eventarc. The verdict adds: <b>not alone</b>.",
          "Use Pub/Sub for your events and Eventarc for the cloud's events, and let <b>both</b> land on the same Cloud Run service.",
        ],
        table: { head: ["Question", "Answer", "Votes"], rows: [["who produces it?", "a cloud service", "Eventarc 2"], ["replay?", "yes, several", "Pub/Sub 1"], ["delivered where?", "my own services", "Pub/Sub 1"]] },
        metrics: { pubsub: 2, eventarc: 2 },
        scene: (p) => {
          p.ents.vP = votes(2, "Pub/Sub's side", ["1 + 1"]);
          p.links.pr = L("pubsub", "run");
          p.flows = [
            { route: ["op", "pr"], kind: "msg", label: "order 77" },
            { route: ["be", "er"], kind: "msg", label: "new file" },
          ];
          return p;
        },
      },
      {
        short: "Other clouds",
        chapter: "technique",
        title: "The names change; the question does not",
        body: [
          "The sorting office card shows the pattern. These look-alikes are two <b>shapes</b> with similar names: a <b>router</b> for the cloud's own events, and a <b>topic</b> your code announces to.",
          "On AWS the same split is Amazon EventBridge and Amazon SNS. On Azure it is Azure Event Grid and a Service Bus topic. The question stays the same: who produces the event?",
        ],
        table: { head: ["Cloud", "Router", "Topic"], rows: [["Google Cloud", "Eventarc", "Pub/Sub"], ["AWS", "Amazon EventBridge", "Amazon SNS"], ["Azure", "Azure Event Grid", "Service Bus topic"]] },
        metrics: { pubsub: 2, eventarc: 2 },
        focus: ["pubsub", "eventarc", "order", "bucket"],
        scene: (p) => {
          delete p.ents.vP; delete p.ents.vE;
          delete p.links.er.label;
          p.ents.pubsub.tags = [{ text: "AWS: Amazon SNS", tone: "muted" }, { text: "Azure: Service Bus topic", tone: "muted" }];
          p.ents.eventarc.tags = [{ text: "AWS: Amazon EventBridge", tone: "muted" }, { text: "Azure: Azure Event Grid", tone: "muted" }];
          p.ents.order.tags = [{ text: "your own code", tone: "violet" }];
          p.ents.bucket.tags = [{ text: "a cloud service", tone: "violet" }];
          return clear(p);
        },
      },
      {
        short: "Recap",
        chapter: "recap",
        title: "Recap",
        frame: "all",
        recap: [
          "Look-alikes <b>share</b> a lot: Pub/Sub and Eventarc both move events, and Eventarc rides on Pub/Sub.",
          "One question <b>decides</b>: who produces the event, your own code or a Google Cloud service?",
          "Your code telling several listeners, with replay: Pub/Sub. A file, a job or an API call inside the cloud: Eventarc.",
          "The <b>trap</b>: Eventarc is routing, not a bus. Pub/Sub's bill and limits still apply, and most triggers need Cloud Audit Logs on.",
          "When the other answers pull back, run <b>both</b> and land them on one Cloud Run service.",
        ],
        callout: { kind: "next", text: "The side-by-side card is just above. Pick Google Cloud, open Pub/Sub vs Eventarc, and read the question before the cards." },
        metrics: { pubsub: 2, eventarc: 2 },
        scene: (p) => {
          p.ents.pubsub.tags = [];
          p.ents.eventarc.tags = [];
          return p;
        },
      },
    ],
  };
})();
