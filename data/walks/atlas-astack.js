/* Walkthrough on the Build a stack tab: build an AI agent platform, swap the cloud under it twice,
   read the bill of materials, then find the hollow boxes in a mobile app backend.
   Names, pros, cons and gaps are the tab's own (data/services.json rows, as of 2026-12-03). */
(window.WALKS = window.WALKS || {})["atlas-astack"] = (function () {
  const at = (X, Z) => ({ x: (Z + X) / 2, y: (Z - X) / 2 }); /* X runs left to right on screen, Z back to front */
  const TINT = { aws: "orange", gcp: "blue", az: "teal" }, GLYPH = { aws: "AWS", gcp: "Google", az: "Azure" };
  /* the stack: one layer per band, top first, labelled with the band and how many parts it holds */
  const AGENT = [["models", 3], ["the agent", 3], ["what it knows", 3], ["prove it", 2], ["glue", 2]];
  const MOBILE = [["the app", 3], ["sign in", 1], ["run the code", 1], ["keep the data", 2], ["reach people", 2]];
  const parts = (n) => n + (n === 1 ? " part" : " parts");
  const stack = (bands, cloud, label, odd) => Object.assign({
    type: "layers", s: 1.15, taper: 0.62, label,
    items: bands.map(([b, n]) => (odd && odd[b] ? { text: b + ": " + odd[b], tint: TINT[cloud], tone: "red" } : { text: b + ": " + parts(n), tint: TINT[cloud] })),
  }, at(-12, -6));
  const part = (cloud, name, tags, where, extra) => Object.assign({ type: "block", glyph: GLYPH[cloud], tint: TINT[cloud], label: name, tags, s: 1.05 }, where, extra || {});
  const P1 = at(6, -13), P2 = at(6, 4), P3 = at(17, -4);
  const bom = (tags) => Object.assign({ type: "doc", lines: 5, pile: 3, s: 1.3, label: "Bill of materials", tags }, at(-14, 10));
  const sec = (cloud, name, pro, con, X) => part(cloud, name, [{ text: pro, tone: "green" }, { text: con, tone: "red" }], at(X, 17));
  const drop = (p, ids) => { for (const k of ids) delete p.ents[k]; return p; };
  return {
    title: "Swap the cloud under a stack: the shape stays, the small print moves",
    summary: "Build an AI agent platform on AWS, swap the cloud to Google Cloud and then Azure, read the bill of materials, follow one box's small print across all three, then find the hollow boxes in a mobile app backend.",
    plain: "a stack is the set of services a system is built from, drawn in layers. This tab builds one from the atlas rows, then swaps the cloud underneath it. This walk swaps an AI agent platform across all three clouds and reads the bill each time. The boxes stay put; the names, the costs and the catches move.",
    reallife: "Moving a family recipe to a kitchen abroad. The steps stay the same: chop, fry, bake. Every ingredient has a local brand with its own quirks, and one ingredient is not sold there at all, so you make it from other things.",
    startby: "Press Next to build the AI agent platform on AWS, then swap the cloud twice. Watch the stack keep its shape while the names and the small print change. Arrow keys work too.",
    terms: [
      ["AWS, Google Cloud, Azure", "the three big clouds: Amazon Web Services, Google's cloud and Microsoft's cloud"],
      ["workload", "one kind of system you might build, such as a web app or a data platform"],
      ["stack", "the set of services a system is built from, drawn as layers"],
      ["layer", "one band of the stack, holding the parts that do one kind of work"],
      ["part", "one box in the stack: one job, filled by one service on the chosen cloud"],
      ["swap cloud", "the tab's button that relabels every box with the next cloud's service for the same job"],
      ["twin", "the service in another cloud that does the same job"],
      ["no twin", "the cloud has nothing for that job, so the box stays hollow rather than guessing"],
      ["bill of materials", "the list under the diagram: every part, with one thing it buys you and one thing it bills you"],
      ["buys you, bills you", "one advantage and one cost or catch of a service, taken from its atlas row"],
      ["cross-cloud trap", "a warning on the atlas row about a difference that catches people moving between clouds"],
      ["sticker", "the status chip beside a name: GA, preview, retiring or retired"],
      ["retiring", "closed to new customers or given an end date"],
      ["AI agent platform", "a workload for building, running and checking AI agents"],
      ["agent", "an AI program that plans steps and uses tools to finish a task"],
      ["models, the agent, what it knows, prove it, glue", "the five layers: the AI models, the agent itself, the data it searches, the tests and traces that check it, and the services holding it all together"],
      ["model hub", "short here for the foundation model API and model hub: one place to call many ready-made AI models"],
      ["foundation model", "a large AI model trained on broad data, ready to use or adapt"],
      ["Amazon Bedrock, Model Garden, Foundry Models", "the model hubs of AWS, Google Cloud and Azure"],
      ["secrets", "passwords, keys and tokens that programs need and people must not see"],
      ["rotation", "changing a secret on a schedule, so a leaked one stops working"],
      ["AWS Secrets Manager, Secret Manager, Azure Key Vault", "the secrets stores of AWS, Google Cloud and Azure"],
      ["object storage", "a store for whole files, each kept with a name and fetched over the web"],
      ["Amazon S3, Cloud Storage", "the object storage of AWS and of Google Cloud"],
      ["vector search", "finding stored text by meaning, using lists of numbers that capture what it says"],
      ["enterprise search", "searching across a company's own documents and data"],
      ["Foundry IQ", "Azure's service for vector search and enterprise search"],
      ["mobile app backend", "the services behind a phone app: sign-in, data, messages and email"],
      ["app backend", "short here for the mobile and web app backend: a ready-made kit of backend services for apps"],
      ["Firebase", "Google's kit for building app backends"],
      ["application email", "email a program sends, such as receipts and password resets"],
      ["Gmail", "Google's email for people, not for programs sending mail in bulk"],
      ["Azure Communication Services", "Azure's service for sending email, text messages and calls from programs; retiring"],
      ["App Center", "Microsoft's old service for building and testing mobile apps; retired in March 2025"],
    ],
    metrics: [{ k: "parts", label: "Parts" }, { k: "gaps", label: "With no twin" }, { k: "traps", label: "Carry a trap" }],
    goals: [
      { text: "Read a stack as layers of jobs", step: 1 },
      { text: "Swap the cloud and see only the names change", step: 3 },
      { text: "Read the bill of materials: buys you, bills you", step: 4 },
      { text: "Compare one part's small print across three clouds", step: 5 },
      { text: "Spot a hollow box: a job with no twin", step: 7 },
    ],
    steps: [
      {
        short: "One stack",
        chapter: "problem",
        title: "An AI agent platform, built on AWS",
        body: [
          "Pick a <b>workload</b> and the tab builds it from atlas rows, layer by layer. AI agent platform has 5 layers and 13 parts.",
          "Here it is on <b>AWS</b>. Watch two of its parts: the model hub, Amazon Bedrock, and the secrets store, AWS Secrets Manager.",
          "The question: what is this same stack on Google Cloud and Azure, and what <b>changes</b>?",
        ],
        table: { head: ["Layer", "Parts"], rows: [["models", "3"], ["the agent", "3"], ["what it knows", "3"], ["prove it", "2"], ["glue", "2"]] },
        metrics: { parts: 13, gaps: 0, traps: 13 },
        focus: ["stack", "p1", "p2"],
        scene: {
          ents: {
            stack: stack(AGENT, "aws", "AI agent platform on AWS"),
            p1: part("aws", "Amazon Bedrock", ["model hub"], P1),
            p2: part("aws", "AWS Secrets Manager", ["secrets"], P2),
            bom: bom(["AWS: 13 parts"]),
          },
        },
      },
      {
        short: "Swap cloud",
        chapter: "how",
        title: "Swap cloud: the same boxes, new names",
        body: [
          "Press <b>swap cloud</b>. Every box stays where it was and relabels itself with its Google Cloud <b>twin</b>.",
          "Amazon Bedrock becomes Model Garden. AWS Secrets Manager becomes Secret Manager. The stack's <b>shape</b> does not change at all.",
        ],
        table: { head: ["Box", "AWS", "Google Cloud"], rows: [["model hub", "Amazon Bedrock", "Model Garden"], ["secrets", "AWS Secrets Manager", "Secret Manager"], ["object storage", "Amazon S3", "Cloud Storage"]] },
        changes: ["~ Every layer turns Google Cloud blue", "~ 13 boxes relabel; none of them moves"],
        metrics: { parts: 13, gaps: 0, traps: 13 },
        focus: ["stack", "p1", "p2"],
        scene: (p) => {
          p.ents.stack = stack(AGENT, "gcp", "AI agent platform on Google Cloud");
          p.ents.p1 = part("gcp", "Model Garden", ["model hub"], P1);
          p.ents.p2 = part("gcp", "Secret Manager", ["secrets"], P2);
          p.ents.bom.tags = ["Google Cloud: 13 parts"];
          return p;
        },
      },
      {
        short: "Swap again",
        chapter: "technique",
        title: "Swap again: Azure, where one name fills two boxes",
        body: [
          "Press swap cloud once more for <b>Azure</b>. The model hub reads Foundry Models; the secrets box reads Azure Key Vault.",
          "One name now fills two boxes. <b>Foundry IQ</b> is Azure's service for both vector search and enterprise search.",
        ],
        table: { head: ["Box", "Azure"], rows: [["model hub", "Foundry Models"], ["secrets", "Azure Key Vault"], ["vector search", "Foundry IQ"], ["enterprise search", "Foundry IQ"]] },
        changes: ["~ Every layer turns Azure teal", "+ Foundry IQ, filling two boxes"],
        metrics: { parts: 13, gaps: 0, traps: 13 },
        focus: ["stack", "p1", "p2", "p3"],
        scene: (p) => {
          p.ents.stack = stack(AGENT, "az", "AI agent platform on Azure");
          p.ents.p1 = part("az", "Foundry Models", ["model hub"], P1);
          p.ents.p2 = part("az", "Azure Key Vault", ["secrets"], P2);
          p.ents.p3 = part("az", "Foundry IQ", [{ text: "fills 2 boxes", tone: "amber" }], P3);
          p.ents.bom.tags = ["Azure: 13 parts"];
          return p;
        },
      },
      {
        short: "The bill",
        chapter: "how",
        title: "Read the bill of materials",
        body: [
          "Under the diagram sits the <b>bill of materials</b>: every part, with one thing it buys you and one thing it bills you.",
          "Its header counts parts and traps. On all three clouds: 13 parts, none missing, and all 13 carry a <b>cross-cloud trap</b>.",
          "So the count never changes. What changes is the <b>small print</b> on each line.",
        ],
        table: { head: ["Cloud", "Parts", "Carry a trap"], rows: [["AWS", "13", "13"], ["Google Cloud", "13", "13"], ["Azure", "13", "13"]] },
        metrics: { parts: 13, gaps: 0, traps: 13 },
        focus: ["bom", "stack"],
        scene: (p) => {
          p.ents.bom.tags = ["Azure: 13 parts", { text: "13 carry a trap", tone: "amber" }];
          return p;
        },
      },
      {
        short: "Small print",
        chapter: "tradeoff",
        title: "One box, three bills: secrets",
        body: [
          "Follow the <b>secrets</b> box through all three bills.",
          "AWS rotates database passwords for you, but charges a monthly fee per secret. Google Cloud keeps it simple, but only sends a reminder to rotate.",
          "Azure has no per-secret fee, but you build <b>rotation</b> yourself. The box kept its place; the <b>cons</b> changed completely.",
        ],
        table: { head: ["Cloud", "Buys you", "Bills you"], rows: [["AWS", "rotation built in", "fee per secret"], ["Google Cloud", "one simple service", "reminder only"], ["Azure", "no per-secret fee", "you build rotation"]] },
        callout: { kind: "idea", text: "The jobs stay put and the names always change. The real decision lives in the cons." },
        metrics: { parts: 13, gaps: 0, traps: 13 },
        focus: ["sAws", "sGcp", "sAz"],
        scene: (p) => {
          drop(p, ["p1", "p2", "p3"]);
          p.ents.bom.tags = ["Azure: 13 parts"];
          p.ents.sAws = sec("aws", "AWS Secrets Manager", "rotation built in", "fee per secret", -6);
          p.ents.sGcp = sec("gcp", "Secret Manager", "one simple service", "reminder only", 5);
          p.ents.sAz = sec("az", "Azure Key Vault", "no per-secret fee", "you build rotation", 16);
          return p;
        },
      },
      {
        short: "Hollow box",
        chapter: "problem",
        title: "Mobile app backend: a box goes hollow",
        body: [
          "Now pick <b>Mobile app backend</b>: 5 layers, 9 parts. On AWS, every box has a name.",
          "Swap to Google Cloud and one box goes <b>hollow</b>: sending email has <b>no twin</b>.",
          "Its line in the bill explains: Google has no application email service, and Gmail is for people. Teams use an outside email service.",
        ],
        table: { head: ["Layer", "Parts"], rows: [["the app", "3"], ["sign in", "1"], ["run the code", "1"], ["keep the data", "2"], ["reach people", "2"]] },
        metrics: { parts: 9, gaps: 1, traps: 9 },
        focus: ["stack", "email"],
        scene: (p) => {
          drop(p, ["sAws", "sGcp", "sAz"]);
          p.ents.stack = stack(MOBILE, "gcp", "Mobile app backend on Google Cloud", { "reach people": "email has no twin" });
          p.ents.email = { type: "block", tint: "paper", state: "dead", label: "Sending email: no twin", s: 1.05, x: P2.x, y: P2.y };
          p.ents.bom.tags = ["Google Cloud: 9 parts", { text: "1 with no twin", tone: "red" }];
          return p;
        },
      },
      {
        short: "Azure's gap",
        chapter: "insight",
        title: "On Azure, a different box is hollow",
        body: [
          "Swap to <b>Azure</b>. Email has a name again, Azure Communication Services, but its sticker says <b>retiring</b>.",
          "Now the top box is hollow: the app <b>backend</b>. App Center retired in March 2025, so teams assemble a backend from four other Azure services.",
          "Like the recipe abroad: same steps, but one ingredient is not sold there.",
        ],
        table: { head: ["Box", "On Azure"], rows: [["app backend", "no twin"], ["sending email", "Azure Communication Services, retiring"]] },
        metrics: { parts: 9, gaps: 1, traps: 9 },
        focus: ["stack", "email", "backend"],
        scene: (p) => {
          p.ents.stack = stack(MOBILE, "az", "Mobile app backend on Azure", { "the app": "backend has no twin" });
          p.ents.email = part("az", "Azure Communication Services", [{ text: "retiring", tone: "red" }], P2);
          p.ents.backend = { type: "block", tint: "paper", state: "dead", label: "App backend: no twin", s: 1.05, x: P1.x, y: P1.y };
          p.ents.bom.tags = ["Azure: 9 parts", { text: "1 with no twin", tone: "red" }];
          return p;
        },
      },
      {
        short: "Recap",
        chapter: "recap",
        title: "Recap",
        frame: "all",
        recap: [
          "A <b>workload</b> is built from atlas rows, layer by layer: AI agent platform has 5 layers and 13 parts.",
          "<b>Swap cloud</b> relabels every box in place. The shape never changes.",
          "The <b>bill of materials</b> gives each part one thing it buys you and one thing it bills you.",
          "The secrets box shows it: the same job has a different con on every cloud.",
          "A <b>hollow box</b> means no twin: email on Google Cloud, the app backend on Azure.",
        ],
        callout: { kind: "next", text: "The stack builder is just below. Choose AI agent platform, press swap cloud twice, and read the cons each time." },
        metrics: { parts: 9, gaps: 1, traps: 9 },
        scene: (p) => p,
      },
    ],
  };
})();
