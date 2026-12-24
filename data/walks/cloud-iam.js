/* Walkthrough on the cloud lab's IAM & policy tab: the one sentence every permission writes, a
   grant flowing down a tree, the only two ways to take it back, five requests meeting five gates,
   machines without keys, the quiet escalation, and access that removes itself. Drawn by assets/walk.js. */
(window.WALKS = window.WALKS || {})["cloud-iam"] = (function () {
  /* lay things out in screen terms: d runs left to right, s runs back to front */
  const at = (d, s) => ({ x: (d + s) / 2, y: (s - d) / 2 });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const on = (e, extra) => Object.assign({}, e, extra);

  /* the sentence */
  const dev = Object.assign({ type: "person", label: "Developer", tint: "sand", s: 1.3 }, at(-10, 0));
  const bucket = Object.assign({ type: "db", label: "Reporting bucket", glyph: "data", tint: "violet", s: 1.2 }, at(10, 0));
  const cond = Object.assign({ type: "doc", label: "Condition", s: 1.2 }, at(0, 7));

  /* the tree: a grant made high flows down to everything beneath it */
  const org = Object.assign({ type: "block", label: "Organisation", glyph: "org", tint: "violet", s: 1.1 }, at(0, -16));
  const fProd = Object.assign({ type: "block", label: "Production folder", glyph: "prod", tint: "blue" }, at(-11, -4));
  const fSand = Object.assign({ type: "block", label: "Sandbox folder", glyph: "test", tint: "blue" }, at(11, -4));
  const cardDb = Object.assign({ type: "db", label: "Card database", glyph: "card", tint: "slate" }, at(-18, 9));
  const repB = Object.assign({ type: "db", label: "Reporting bucket", glyph: "data", tint: "slate" }, at(-4, 9));
  const testVm = Object.assign({ type: "rack", n: 2, label: "Test VM", tint: "slate" }, at(11, 9));
  const tree = () => ({ org, fProd, fSand, cardDb, repB, testVm });
  const branches = () => ({ o1: L("org", "fProd"), o2: L("org", "fSand"), f1: L("fProd", "cardDb"), f2: L("fProd", "repB"), f3: L("fSand", "testVm") });
  const GREEN = { tint: "green" }, RED = { tint: "red" };
  const flowDown = (routes) => routes.map((r, i) => ({ route: r, kind: "res", rate: 0.35, speed: 45 + i * 4 }));

  /* five gates in a row, checked in order */
  const gate = (x, glyph, label, extra) => Object.assign({ type: "block", x, y: 0, glyph, label, tint: "slate", s: 0.85 }, extra);
  const asker = { type: "person", x: -16, y: 0, label: "Developer", tint: "sand", tags: [{ text: "role: admin", tone: "violet" }] };
  const g1 = gate(-10, "1", "1 Explicit deny", { tags: [{ text: "delete prod: denied", tone: "red" }] });
  const g2 = gate(-5, "2", "2 Guardrail", { tags: [{ text: "ap-south-1: refused", tone: "red" }] });
  const g3 = gate(0, "3", "3 Grant");
  const g4 = gate(5, "4", "4 Boundary");
  const g5 = gate(10, "5", "5 Condition", { tags: [{ text: "no MFA: refused", tone: "red" }] });
  const done = { type: "block", x: 16, y: 0, glyph: "yes", label: "Allowed", tint: "green", s: 0.9 };
  const ROW = ["l0", "l1", "l2", "l3", "l4", "l5"];

  /* machines: an attached identity instead of a key */
  const vm = Object.assign({ type: "rack", n: 3, label: "Your app's VM", tint: "blue", tags: [{ text: "runs as: app role", tone: "green" }] }, at(-17, -6));
  const keyLife = { type: "timeline", x: -1, y: -9, unit: 1.5, label: "A key in a file", segs: [{ w: 12, tint: "red", text: "never expires" }] };
  const tokLife = { type: "timeline", x: 4, y: 2, unit: 1.5, label: "An attached identity", segs: [{ w: 3, tint: "green", text: "token" }, { w: 3, tint: "green", text: "token" }, { w: 3, tint: "green", text: "token" }, { w: 3, tint: "green", text: "token" }] };

  /* the quiet escalation */
  const deployer = Object.assign({ type: "person", label: "Developer", tint: "sand", tags: [{ text: "may attach an identity", tone: "amber" }] }, at(-17, -3));
  const adminId = Object.assign({ type: "doc", label: "Admin identity", s: 1.1, tags: [{ text: "admin", tone: "red" }] }, at(1, -15));
  const newVm = Object.assign({ type: "rack", n: 2, label: "New VM", tint: "slate" }, at(1, 4));
  const jewels = Object.assign({ type: "db", label: "Card database", glyph: "card", tint: "slate" }, at(18, 4));

  /* access that removes itself */
  const team = Object.assign({ type: "crowd", n: 3, label: "Payments team", tags: [{ text: "role: reader", tone: "green" }] }, at(-12, -8));
  const joiner = Object.assign({ type: "person", label: "New starter", tint: "sand" }, at(-24, 2));
  const payData = Object.assign({ type: "db", label: "Payments data", glyph: "data", tint: "violet" }, at(10, -12));
  const elevate = { type: "timeline", x: 6, y: 2, unit: 1.3, label: "Admin, only when needed", segs: [{ w: 3, tint: "amber", text: "request" }, { w: 3, tint: "green", text: "approved" }, { w: 4, tint: "violet", text: "admin" }, { w: 3, tint: "slate", text: "expired" }] };

  return {
    title: "Who may do what: one sentence, one tree, five gates",
    summary: "Write one permission, watch a grant flow down a company's tree, take it back the only two ways there are, and send five requests through the gates that decide them. Then see how machines prove who they are, how a small permission becomes admin, and how access can remove itself.",
    plain: "IAM, identity and access management, is the part of every cloud that decides who may do what. Every rule says the same thing: somebody may do something to a particular thing, sometimes only under conditions. Grants made high in the tree reach everything below, and grants only ever add; only a deny or a guardrail takes anything back. This walk follows one developer's requests through all of it, then shows the two habits that keep it safe: machines that carry no keys, and access that expires by itself.",
    reallife: "A master key handed out at head office. It opens every branch and every cupboard in them, and nobody at the branch was asked. Giving someone a smaller key later changes nothing; only changing a lock, or a company rule that no branch may open at night, takes anything back.",
    startby: "Press Next and watch the colours: green means reachable, red means refused. The tiles above count how much of the estate a grant reaches. Arrow keys work too.",
    terms: [
      ["IAM", "identity and access management: the part of a cloud that decides who may do what"],
      ["permission", "one rule saying who may do what, to which thing, and when"],
      ["condition", "an extra test a request must pass, such as having logged in with MFA"],
      ["MFA", "multi-factor authentication: a second proof of identity, like a code on your phone"],
      ["AWS", "Amazon Web Services"],
      ["GCP", "Google Cloud Platform"],
      ["Azure", "Microsoft's cloud, the third of the big three providers"],
      ["config", "a settings file a program reads when it starts"],
      ["JSON", "a plain-text format for structured data, used for AWS policy documents"],
      ["binding", "a GCP grant: a member gets a role at one point in the tree"],
      ["role assignment", "an Azure grant: a person or group, a role, and the scope it applies to"],
      ["role", "a named bundle of permissions, such as reader or admin"],
      ["grant", "giving a role or permission to someone"],
      ["organisation", "the whole company as the cloud sees it, at the top of the tree"],
      ["folder", "a group of projects or accounts in the tree, such as everything in production"],
      ["storage admin", "a role that may do anything to storage"],
      ["flows down", "applies automatically to everything beneath, in the tree"],
      ["explicit deny", "a rule that says no outright; it beats every grant"],
      ["guardrail", "a rule above the account that nobody inside can override, whoever they are"],
      ["boundary", "a ceiling on what one identity may do, whatever it has been granted; AWS only"],
      ["VM", "virtual machine: a computer rented as software"],
      ["region", "a cloud provider's data centres in one part of the world"],
      ["eu-west-1", "the name of one cloud region"],
      ["ap-south-1", "the name of another cloud region"],
      ["access key", "a long-lived secret that works as a password for a program"],
      ["token", "a short-lived proof of identity the platform hands a machine"],
      ["attached identity", "an identity given to the machine itself: an AWS role, a GCP service account, an Azure managed identity"],
      ["PassRole", "the AWS permission to attach an identity to something; GCP calls it actAs"],
      ["actAs", "the GCP permission to run something as a service account"],
      ["group", "a named set of people; grants go to the group, so joining it is the whole of onboarding"],
      ["break glass", "an emergency account nobody uses, sealed, and loud when opened"],
      ["config file", "a settings file that a program reads when it starts"],
    ],
    metrics: [{ k: "grant", label: "The grant" }, { k: "reach", label: "What it reaches" }, { k: "by", label: "Decided by" }],
    legend: [{ kind: "req", label: "a request" }, { kind: "res", label: "a grant, or a yes" }, { kind: "fail", label: "where it was refused" }],
    goals: [
      { text: "The four parts every permission has", step: 1 },
      { text: "Why a grant made high reaches everything, and less never means less", step: 3 },
      { text: "Why a guardrail stops even an administrator", step: 5 },
      { text: "Why the permission to hand out an identity is the permission to become it", step: 7 },
      { text: "How to make access remove itself", step: 8 },
    ],
    steps: [
      {
        short: "The sentence", chapter: "concept", title: "Every permission is one sentence with four parts",
        body: ["<b>Who</b> may do <b>what</b>, to <b>which thing</b>, and sometimes <b>when</b>. The developer may read the reporting bucket, only after logging in with MFA.", "All three clouds write this sentence; they disagree about the grammar."],
        table: { head: ["Part", "Here"], rows: [["Who", "the developer"], ["What", "read"], ["Which thing", "the reporting bucket"], ["When", "only with MFA"]] },
        callout: { kind: "idea", text: "AWS writes it as a JSON document you attach. GCP and Azure write it as a binding or a role assignment at a point in a tree, and it flows down. That one difference explains most of what follows." },
        metrics: { grant: "read, with MFA", reach: "1 bucket", by: "the sentence" },
        focus: ["dev", "bucket", "cond"],
        scene: { ents: { dev: on(dev, { tags: [{ text: "who", tone: "blue" }] }), bucket: on(bucket, { tags: [{ text: "which thing", tone: "violet" }] }), cond: on(cond, { tags: [{ text: "when: only with MFA", tone: "amber" }] }) }, links: { r: L("dev", "bucket", { label: "what: may read", labelTone: "teal" }) }, flows: [{ route: ["r"], kind: "req", bounce: true, rate: 0.4, speed: 55 }] },
      },
      {
        short: "Flows down", chapter: "how", title: "Grant it at the top, and it reaches everything beneath",
        body: ["Grant <b>storage admin</b> at the organisation. On GCP and Azure it <b>flows down</b>: every folder and everything in them lights up, automatically and silently.", "Nobody at the bottom was asked, and nobody will remember this grant next quarter."],
        callout: { kind: "warn", text: "AWS is the exception. Its grants live inside each account and are not inherited from above; AWS uses the tree only to restrict." },
        changes: ["+ Storage admin, granted at the organisation", "~ Everything beneath it, reachable"],
        metrics: { grant: "storage admin, at the top", reach: { v: "3 of 3 resources", tone: "red" }, by: "the tree" },
        scene: { ents: Object.assign(tree(), { org: on(org, { tint: "green", tags: [{ text: "grant: storage admin", tone: "green" }] }), fProd: on(fProd, GREEN), fSand: on(fSand, GREEN), cardDb: on(cardDb, GREEN), repB: on(repB, GREEN), testVm: on(testVm, GREEN) }), links: branches(), flows: flowDown([["o1", "f1"], ["o1", "f2"], ["o2", "f3"]]) },
      },
      {
        short: "Less is not less", chapter: "problem", title: "A smaller grant changes nothing. Only a deny takes it back",
        body: ["Try to fence the card database by granting a <b>smaller role</b> on it. Nothing changes: grants only ever add.", "An <b>explicit deny</b> on the card database does work, on that one thing. Everything else beneath the grant is still reachable."],
        pair: [{ title: "A smaller grant, lower down", text: "Ignored. The big grant above still reaches it." }, { title: "An explicit deny", text: "Wins over every grant, on that one resource.", tone: "green" }],
        changes: ["+ An explicit deny on the card database"],
        metrics: { grant: "storage admin, at the top", reach: { v: "2 of 3 resources", tone: "amber" }, by: "a deny, on one" },
        focus: ["cardDb", "fProd", "repB"],
        scene: (s) => { s.ents.cardDb = on(cardDb, { tint: "red", tags: [{ text: "explicit deny", tone: "red" }, { text: "smaller role: no effect", tone: "amber" }] }); s.flows = flowDown([["o1", "f2"], ["o2", "f3"]]).concat([{ route: ["o1", "f1"], kind: "res", fail: 0.86, rate: 0.35, speed: 45 }]); return s; },
      },
      {
        short: "Guardrail", chapter: "technique", title: "A guardrail cuts off the whole folder, even for an admin",
        body: ["Put a <b>guardrail</b> on the Production folder instead. Everything inside it is cut off, and it never asks who is asking.", "So even an organisation administrator is refused there. That is the point: a guardrail is a rule <b>above</b> everyone, not a permission anyone holds."],
        changes: ["- The deny on the card database", "+ A guardrail on the Production folder"],
        metrics: { grant: "storage admin, at the top", reach: { v: "1 of 3 resources", tone: "green" }, by: "a guardrail, on a folder" },
        focus: ["fProd", "cardDb", "repB", "org"],
        scene: (s) => { s.ents.fProd = on(fProd, { tint: "red", tags: [{ text: "guardrail: even admins", tone: "red" }] }); s.ents.cardDb = on(cardDb, RED); s.ents.repB = on(repB, RED); s.flows = flowDown([["o2", "f3"]]).concat([{ route: ["o1", "f1"], kind: "res", fail: 0.48, rate: 0.35, speed: 45 }]); return s; },
      },
      {
        short: "Five gates", chapter: "how", title: "Five requests, five gates, checked in order",
        body: ["Give the developer <b>admin</b> and send five requests through the AWS checks, in order. Read a bucket, and create a VM in eu-west-1: both allowed.", "Delete the production database: the <b>explicit deny</b> wins. A VM in ap-south-1: the <b>guardrail</b> refuses, and admin does not help. Grant themselves a role: refused, no MFA."],
        table: { head: ["Request", "Stopped at"], rows: [["Delete production", "1, explicit deny"], ["VM in ap-south-1", "2, guardrail"], ["VM in eu-west-1", "allowed"], ["Grant themselves a role", "5, no MFA"]] },
        callout: { kind: "tip", text: "Take admin away and the VM in eu-west-1 stops at gate 3: nothing grants it. That is an absence, not a denial, and from outside the two look the same." },
        changes: ["+ The developer, now an admin", "+ The five checks, in the order AWS runs them"],
        metrics: { grant: "admin", reach: "2 of 5 requests", by: { v: "deny, guardrail, condition", tone: "amber" } },
        scene: { ents: { asker, g1, g2, g3, g4, g5, done }, links: { l0: L("asker", "g1"), l1: L("g1", "g2"), l2: L("g2", "g3"), l3: L("g3", "g4"), l4: L("g4", "g5"), l5: L("g5", "done") },
          flows: [{ route: ROW, kind: "req", label: "delete prod", fail: 0.16, rate: 0.16, speed: 42 }, { route: ROW, kind: "req", label: "ap-south-1", fail: 0.33, rate: 0.16, speed: 50 }, { route: ROW, kind: "req", label: "new role", fail: 0.83, rate: 0.14, speed: 58 }, { route: ROW, kind: "req", label: "read", rate: 0.14, speed: 66 }] },
      },
      {
        short: "No keys", chapter: "solution", title: "Machines carry no keys: the platform vouches for them",
        body: ["A program cannot type a password. The wrong answer is an <b>access key</b> in a config file: it never expires, it gets committed, and it works from anywhere.", "The right answer is an <b>attached identity</b>. The platform hands the code a <b>token</b> that expires within the hour, renews it, and it is worthless anywhere else."],
        pair: [{ title: "A key in a file", text: "Never expires. Most cloud breaches start with one in a repository." }, { title: "An attached identity", text: "AWS role, GCP service account, Azure managed identity. Nothing stored.", tone: "green" }],
        changes: ["+ A VM that runs as its own identity", "+ Two lifetimes, side by side"],
        metrics: { grant: "the app's own role", reach: "one VM's work", by: "the platform, every hour" },
        focus: ["vm", "keyLife", "tokLife"],
        scene: { ents: { vm, keyLife, tokLife }, links: {}, flows: [] },
      },
      {
        short: "Escalation", chapter: "insight", title: "The quiet way to admin: hand a machine a powerful identity",
        body: ["Nobody grants the developer admin. But they may deploy, and they may <b>attach an identity</b> to what they deploy. So they start a new VM running as the admin identity.", "Now everything that VM does, it does as admin, and the developer controls the VM."],
        callout: { kind: "warn", text: "The permission to hand out an identity is the permission to become it. On AWS it is PassRole; on GCP, actAs; on Azure, assigning a managed identity. Restrict which identities may be passed." },
        changes: ["+ A new VM, running as admin"],
        metrics: { grant: "deploy, and attach", reach: { v: "everything admin reaches", tone: "red" }, by: "the identity on the VM" },
        focus: ["deployer", "adminId", "newVm", "jewels"],
        scene: { ents: { deployer, adminId, newVm: on(newVm, { tint: "red", tags: [{ text: "runs as admin", tone: "red" }] }), jewels }, links: { d1: L("deployer", "newVm", { label: "deploys" }), d2: L("adminId", "newVm", { style: "dashed", label: "attached" }), d3: L("newVm", "jewels") }, flows: [{ route: ["d1"], kind: "req", rate: 0.3, speed: 50 }, { route: ["d3"], kind: "req", label: "as admin", rate: 0.3, speed: 50 }] },
      },
      {
        short: "Expires", chapter: "solution", title: "Make removal automatic: groups, and admin that expires",
        body: ["Grant to <b>groups</b>, never to people. A new starter joins the payments team and gets its access; leaving is one change, not a hunt.", "Make admin <b>temporary</b>: request it, get it approved, use it, and it expires by itself. Keep a sealed break-glass account for the day a guardrail blocks something you need."],
        callout: { kind: "idea", text: "Permissions only ever pile up unless something removes them. Anything that relies on a person remembering will not survive the year." },
        changes: ["+ A team that carries the access", "+ Admin on a timer"],
        metrics: { grant: "reader, to a group", reach: "the payments data", by: { v: "membership and a timer", tone: "green" } },
        focus: ["team", "joiner", "elevate", "payData"],
        scene: { ents: { team, joiner, payData, elevate }, links: { j: L("joiner", "team", { label: "joins: one change" }), t: L("team", "payData") }, flows: [{ route: ["t"], kind: "req", bounce: true, rate: 0.35, speed: 55 }] },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Every permission is one sentence: <b>who</b>, what, which thing, when.", "On GCP and Azure a grant <b>flows down</b> the tree; on AWS it stays in its account.", "Grants only add. Only an <b>explicit deny</b> or a <b>guardrail</b> takes anything back, and a guardrail stops even an admin.", "Requests meet the gates <b>in order</b>: deny, guardrail, grant, boundary, conditions.", "Machines get <b>tokens</b>, not keys. Watch who may attach an identity, and make access <b>expire</b>."],
        callout: { kind: "next", text: "The cards below let you grant at any level of the tree, flip the guardrail and the MFA condition, and see the same rules in all three clouds." },
        metrics: { grant: "storage admin, at the top", reach: "1 of 3, with a guardrail", by: "deny, guardrail, grant" },
        frame: "all",
        scene: { ents: Object.assign(tree(), { org: on(org, { tint: "green", tags: [{ text: "grant: storage admin", tone: "green" }] }), fProd: on(fProd, { tint: "red", tags: [{ text: "guardrail", tone: "red" }] }), fSand: on(fSand, GREEN), cardDb: on(cardDb, RED), repB: on(repB, RED), testVm: on(testVm, GREEN) }), links: branches(), flows: flowDown([["o2", "f3"]]).concat([{ route: ["o1", "f1"], kind: "res", fail: 0.48, rate: 0.3, speed: 45 }]) },
      },
    ],
  };
})();
