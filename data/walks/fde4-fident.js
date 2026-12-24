/* Walkthrough on day four's Who gets in tab: one employee signs in to the company app. Four questions,
   four different deciders (identity provider, IAM, the licence, the source), then the second kind of pass
   (a federated pool, one extra hop), the two ways it breaks, how the advice flipped to the provider's own
   directory, and the three reasons left to federate. Drawn by assets/walk.js. */
(window.WALKS = window.WALKS || {})["fde4-fident"] = (function () {
  const at = (sx, sy) => ({ x: sy + sx / 2, y: sy - sx / 2 }); /* place by screen position: across, down */
  const emp = Object.assign({ type: "person", label: "An employee", tint: "sand", s: 1.4 }, at(-22, -1));
  const admin = Object.assign({ type: "person", label: "An admin", tint: "rose", s: 1.2 }, at(-20, -11));
  const consol = Object.assign({ type: "device", label: "Cloud console", screen: "blue", s: 0.9 }, at(-9, -14));
  const idp = Object.assign({ type: "block", label: "Identity provider", glyph: "ID", tint: "blue", s: 1.2 }, at(-12, -7));
  const dir = Object.assign({ type: "db", label: "Provider's directory", tint: "green", s: 1.1 }, at(-1, -12));
  const sts = Object.assign({ type: "block", label: "Token service", glyph: "STS", tint: "amber", s: 1.05 }, at(-1, -2));
  const pc = at(-1, -2);
  const pool = { type: "zone", x: pc.x - 4.5, y: pc.y - 4.5, w: 9, d: 9, label: "Workforce pool", labelAt: "left", tint: "amber" };
  const iam = Object.assign({ type: "chip", label: "IAM", glyph: "IAM", tint: "slate", s: 1.25 }, at(8, -7));
  const app = Object.assign({ type: "block", label: "The app", glyph: "APP", tint: "orange", s: 1.2 }, at(16, -9));
  const lic = Object.assign({ type: "doc", label: "Her licence", tint: "paper", s: 1.1, lines: 4 }, at(14, -1));
  const src = Object.assign({ type: "db", label: "The drive", tint: "violet" }, at(24, -6));
  const groups = Object.assign({ type: "cells", n: 18, cols: 6, s: 1.25, label: "Her 180 groups, 10 a block",
    fill: Array.from({ length: 18 }, (_, i) => (i < 15 ? "blue" : { t: "red", state: "bad" })), tags: [{ text: "limit: 150", tone: "amber" }] }, at(1, 7));
  const oldMe = Object.assign({ type: "person", label: "Old address", tint: "sand", s: 1.3 }, at(-15, 8));
  const newMe = Object.assign({ type: "person", label: "New address", tint: "sand", s: 1.3, tags: [{ text: "a stranger: nothing", tone: "red" }] }, at(-2, 8));
  const stuff = Object.assign({ type: "doc", pile: 4, lines: 4, s: 1.2, label: "Licence, history, notebooks", tint: "paper", tags: [{ text: "stays with the old one", tone: "red" }] }, at(-9, 12));
  const advice = Object.assign({ type: "timeline", unit: 2.2, label: "The advice, end of 2024 to spring 2026",
    segs: [{ w: 2.4, tint: "slate", text: "copies only" }, { w: 2.4, tint: "amber", text: "pool for Microsoft" }, { w: 2.4, tint: "teal", text: "federated" }, { w: 2.4, tint: "green", text: "directory" }] }, at(-6, 11));
  const bar = (sx, sy, v, tint, label, tag) => Object.assign({ type: "bar", v, max: 240, h: 46, ghost: true, w: 1.4, tint, label, tags: [{ text: tag, tone: tint === "red" ? "red" : "green" }] }, at(sx, sy));
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const signIn = { route: ["e"], kind: "req", label: "sign in", rate: 0.35 };
  return {
    title: "Who gets in, and who decides what they see",
    summary: "One employee signs in to the company app. Four questions are answered by four different systems: who she is, what she may do, whether the app serves her and what she may read. Then the second kind of pass, the two ways it breaks, and why the provider's own directory became the default.",
    plain: "every sign-in answers four questions, and a different system answers each. Who are you: the company's identity provider. What may you do: IAM, the cloud's permission system. Will the app serve you: your licence. Which documents may you read: the source itself, live. There are two kinds of pass: an account in the provider's own directory, or a pass federated from the company's identity provider with no account behind it. This walk signs one person in both ways and shows where the second one breaks.",
    reallife: "A conference. The registration desk checks your ID. Your lanyard says which rooms you may enter, and your ticket says whether the conference serves you at all. Each speaker still decides who sees their slides. Some conferences print their own badges; others accept your employer's pass at the door, and if the name on that pass changes, the desk thinks a stranger has arrived.",
    startby: "Press Next to sign the employee in. Watch the packets carry an assertion, a token and a 403, and watch the groups tray overflow. Arrow keys work too.",
    terms: [
      ["admin", "a person who sets the app up in the cloud console, rather than using it"],
      ["cloud console", "the provider's web page for configuring cloud projects and services"],
      ["API", "a defined way for one program to ask another for something"],
      ["identity provider", "the company's own sign-in system, such as Okta, Entra, Ping or ADFS, where people prove who they are"],
      ["Okta, Entra, Ping, ADFS", "four widely used identity providers; Entra is the Microsoft directory"],
      ["authentication", "proving who you are; the identity provider's job"],
      ["authorisation", "deciding what you may do; IAM's job"],
      ["assertion", "the signed statement the identity provider sends back about who the user is"],
      ["token", "a short-lived pass a system presents to show who it is and what it may do"],
      ["provider's directory", "the cloud provider's own list of user accounts, called Cloud Identity; accounts there work for every product the provider makes"],
      ["Cloud Identity", "the provider's own directory of accounts"],
      ["synced", "copied across automatically and kept up to date, here people and groups from the company's directory"],
      ["IAM", "identity and access management: the cloud's permission system, which decides who holds which role"],
      ["enterprise-user role", "the IAM role that lets a person use the company app"],
      ["licence", "the paid right for one person to use the app, bought on the billing account and given at a project and a location"],
      ["federated connector", "a link to a source that asks it live, as the person asking; nothing is copied"],
      ["403", "the code a system sends back for refused: it knows who you are, and you may not do this"],
      ["access list", "who may read what, as the source system records it"],
      ["Workforce Identity Federation", "letting staff in with the company's own pass, with no account created on the provider's side"],
      ["workforce pool", "the provider-side setting that says which outside identity provider to trust, and how to read its tokens"],
      ["security token service", "the exchange that checks an outside token against the pool and hands back a cloud token IAM can read"],
      ["STS", "short for security token service"],
      ["groups claim", "the list of a person's groups carried inside the token; above 150 it is removed entirely"],
      ["redacted", "removed from the token, not trimmed"],
      ["provisioning", "syncing users and groups from the identity provider into the pool, so the pool has a list of its own"],
      ["subject", "the attribute the pool treats as the person's identity; licences, history and shares are keyed on it"],
      ["immutability", "staying the same: a directory account is the same object even when its email address changes"],
      ["ingested", "copied into the provider's own store ahead of time, with the source's access lists"],
      ["session timeout", "how long an idle session lasts before the person must sign in again; sixty minutes on the directory's free tier"],
      ["idle timeout", "the session timeout: how long a session may sit unused before the person must sign in again"],
      ["premium tier", "the paid level of the provider's directory, where the session timeout can be changed"],
    ],
    metrics: [{ k: "pass", label: "Her pass" }, { k: "in", label: "Can she work?" }],
    legend: [{ kind: "req", label: "a sign-in or a request" }, { kind: "msg", label: "an assertion or a token" }, { kind: "res", label: "an answer" }, { kind: "bad", label: "a refusal" }],
    goals: [
      { text: "The four questions every sign-in answers, and who answers each", step: 3 },
      { text: "The two kinds of pass, and the extra hop", step: 4 },
      { text: "Two ways the federated pass breaks", step: 6 },
      { text: "Why the provider's directory became the default, and when to federate", step: 8 },
    ],
    steps: [
      {
        short: "Two people", chapter: "concept", title: "Two kinds of people, two places to sign in",
        body: ["<b>Admins</b> sign in to the cloud console, the command line or the API to set the app up. They need an identity that can log in to the cloud, and admin roles.", "<b>End users</b> sign in to the app's web page to search, build agents and run actions. Each needs three things: an identity, the <b>enterprise-user role</b> and a <b>licence</b>."],
        table: { head: ["An end user needs", "Where it comes from"], rows: [["An identity that can log in", "the identity provider"], ["The enterprise-user role", "IAM, the permission system"], ["A licence", "bought on the billing account, given at a project and a location"]] },
        metrics: { pass: "–", in: "–" },
        focus: ["admin", "consol", "emp", "app"],
        scene: {
          ents: { admin: Object.assign({}, admin, { tags: [{ text: "sets the app up", tone: "red" }] }), consol, emp: Object.assign({}, emp, { tags: [{ text: "identity · role · licence", tone: "blue" }] }), app: Object.assign({}, app, at(-6, -5)) },
          links: { a: L("admin", "consol", { heads: "end" }), c: L("consol", "app", { style: "dashed", heads: "end" }), u: L("emp", "app", { heads: "end" }) },
          flows: [{ route: ["u"], kind: "req", label: "use it", rate: 0.3 }, { route: ["c"], kind: "msg", rate: 0.3 }],
        },
      },
      {
        short: "Who you are", chapter: "how", title: "Authentication: who are you?",
        body: ["She opens the app's page. The login service asks the company's <b>identity provider</b> to check her, and gets back an <b>assertion</b>: a signed statement of who she is. She types her password only there, at her own company.", "With the <b>provider's directory</b>, an account for her already exists, synced in from the company's directory. The login service checks the two match, starts a session and issues a token."],
        callout: { kind: "idea", text: "Proving who you are is the identity provider's job, and only its job. Nothing else on this floor asks for a password." },
        changes: ["- The admin and the console", "+ The identity provider", "+ The provider's directory, with her account"],
        metrics: { pass: "directory account", in: "signing in" },
        focus: ["emp", "idp", "dir"],
        scene: {
          ents: { emp, idp, dir: Object.assign({}, dir, { tags: [{ text: "her account, synced in", tone: "green" }] }) },
          links: { e: L("emp", "idp", { heads: "end" }), d: L("idp", "dir", { heads: "end", label: "assertion", labelAt: 0.45 }) },
          flows: [signIn, { route: ["d"], kind: "msg", label: "assertion", rate: 0.35 }],
        },
      },
      {
        short: "May you?", chapter: "how", title: "Authorisation: the role, the licence, then the source",
        body: ["<b>IAM</b>, the cloud's permission system, reads her groups from the directory and grants the <b>enterprise-user role</b>. Then the <b>licence</b> check: no licence, no service.", "Inside the app, a federated connector asks the drive live, as her. The <b>drive decides</b> which files she may read, and a refusal, a 403, is passed straight back. The app never keeps an access list of its own."],
        table: { head: ["Question", "Answered by"], rows: [["Who are you?", "the identity provider"], ["What may you do?", "IAM"], ["Will the app serve you?", "your licence"], ["Which files may you read?", "the drive, live"]] },
        metrics: { pass: "directory account", in: { v: "yes", tone: "green" } },
        focus: ["iam", "lic", "app", "src"],
        scene: (s) => {
          s.ents.dir = dir; s.ents.iam = Object.assign({}, iam, { tags: [{ text: "role: enterprise user", tone: "green" }] }); s.ents.lic = lic; s.ents.app = app;
          s.links.i = L("dir", "iam", { heads: "end" }); s.links.p = L("iam", "app", { heads: "end" }); s.links.l = L("lic", "app", { heads: "end", style: "dashed" }); s.links.s = L("app", "src", { heads: "both" }); s.ents.src = Object.assign({}, src, { tags: [{ text: "decides, live", tone: "violet" }] });
          s.flows = [{ route: ["i", "p"], kind: "msg", label: "token", rate: 0.3 }, { route: ["s"], kind: "req", back: "res", bounce: true, rate: 0.35 }, { route: ["s"], kind: "req", back: "bad", backLabel: "403", bounce: true, rate: 0.2 }];
          return s;
        },
      },
      {
        short: "Other pass", chapter: "technique", title: "The other pass: federation, with one extra hop",
        body: ["<b>Workforce Identity Federation</b> brings the company's own pass. Nothing is synced and no account is created on the provider's side. The identity provider returns a token carrying her attributes.", "That token goes to the <b>security token service</b>, which checks it against the company's <b>workforce pool</b> and mints a cloud token for IAM to read. Same role check, same licence check: one extra hop."],
        pair: [{ title: "Provider's directory", text: "An account exists on the provider's side. It works for every product the provider makes." }, { title: "Federated pool", text: "No account, only a pool. It works for specific cloud products only." }],
        metrics: { pass: { v: "federated pool", tone: "amber" }, in: { v: "yes", tone: "green" } },
        focus: ["idp", "sts", "pool", "iam"],
        scene: (s) => {
          s.ents.dir = Object.assign({}, dir, { state: "dim" }); delete s.links.d; delete s.links.i;
          s.ents.pool = pool; s.ents.sts = sts;
          s.links.t = L("idp", "sts", { heads: "end" }); s.links.m = L("sts", "iam", { heads: "end" });
          s.flows = [signIn, { route: ["t", "m"], kind: "msg", label: "token", rate: 0.3 }, { route: ["s"], kind: "req", back: "res", bounce: true, rate: 0.3 }];
          return s;
        },
      },
      {
        short: "180 groups", chapter: "problem", title: "Too many groups, and the groups vanish",
        body: ["A power user belongs to <b>180 groups</b>. Above 150, the groups list is <b>redacted</b> from the token entirely: not trimmed, removed.", "IAM sees no groups, the role granted by group never matches, and she gets a 403 at the app. A <b>provisioning</b> sync of users and groups into the pool gives it a list of its own, and the role matches again."],
        callout: { kind: "tip", text: "With the provider's directory this never happens: her group membership is synced into the directory, so the role granted by group applies." },
        changes: ["+ 180 groups in her token", "- All of them, above the limit of 150", "~ IAM: role not matched, a 403"],
        metrics: { pass: { v: "federated pool", tone: "amber" }, in: { v: "403", tone: "red" } },
        focus: ["groups", "sts", "iam"],
        scene: (s) => {
          s.ents.groups = groups; s.ents.sts = sts;
          s.ents.iam = Object.assign({}, iam, { state: "hot", tags: [{ text: "no groups: no role", tone: "red" }] });
          s.links.g = L("groups", "sts", { style: "dashed", heads: "end" });
          s.links.m = L("sts", "iam", { heads: "end", style: "red" });
          s.flows = [{ route: ["g"], kind: "write", rate: 0.5 }, { route: ["m"], kind: "bad", label: "no groups", rate: 0.35 }, { route: ["p"], kind: "bad", label: "403", rate: 0.3, fail: 0.85 }];
          return s;
        },
      },
      {
        short: "Renamed", chapter: "problem", title: "A new email address makes a stranger",
        body: ["In this pool the person's <b>subject</b> is her email address. She marries and her address changes, so the pool sees a <b>new person</b>: no licence, an empty chat history, and her notebooks and shares still belong to the old address.", "In the provider's directory her account is the same object with a new address, so everything follows her. That is <b>immutability</b>, and it is a quiet reason to prefer the directory."],
        pair: [{ title: "Federated pool", text: "New address, new person. Licence, history and shares stay behind." }, { title: "Provider's directory", text: "Same account, new address. Everything follows her.", tone: "green" }],
        metrics: { pass: { v: "federated pool", tone: "amber" }, in: { v: "as a stranger", tone: "red" } },
        focus: ["oldMe", "newMe", "stuff"],
        scene: (s) => {
          delete s.ents.groups; delete s.links.g; s.ents.iam = iam;
          s.links.m = L("sts", "iam", { heads: "end" });
          s.ents.oldMe = Object.assign({}, oldMe, { state: "dim" }); s.ents.newMe = newMe; s.ents.stuff = stuff;
          s.links.o = L("oldMe", "stuff", { style: "dashed", heads: "none" }); s.links.n = L("newMe", "stuff", { style: "red", heads: "end", label: "not hers now", labelTone: "red" });
          s.flows = [{ route: ["n"], kind: "bad", rate: 0.35, fail: 0.8 }];
          return s;
        },
      },
      {
        short: "The flip", chapter: "insight", title: "How the advice flipped to the directory",
        body: ["The app launched at the end of 2024 with copied connectors only. Copying from the Microsoft suite needed a pool federated with that directory, to read its group ids. By autumn 2025, <b>federated connectors</b> were the recommended way.", "A federated connector signs the user in again at the source and checks permissions live, so no access lists need mapping. Now the directory only has to protect the app itself. By spring 2026 the <b>provider's directory is the default</b>, and federation is the exception."],
        table: { head: ["When", "The advice"], rows: [["End of 2024", "launch: copied connectors only"], ["Months later", "federate for the Microsoft connectors"], ["Autumn 2025", "federated connectors, generally"], ["Spring 2026", "the provider's directory by default"]] },
        metrics: { pass: { v: "directory account", tone: "green" }, in: { v: "yes", tone: "green" } },
        focus: ["advice"],
        scene: (s) => {
          for (const k of ["oldMe", "newMe", "stuff"]) delete s.ents[k]; delete s.links.o; delete s.links.n;
          s.ents.advice = advice; s.ents.dir = Object.assign({}, dir, { state: "lit", tags: [{ text: "the default now", tone: "green" }] });
          s.ents.sts = Object.assign({}, sts, { state: "dim" });
          s.links.i = L("dir", "iam", { heads: "end" });
          s.flows = [{ route: ["i", "p"], kind: "msg", label: "token", rate: 0.3 }];
          return s;
        },
      },
      {
        short: "Still federate", chapter: "tradeoff", title: "The three reasons left to federate",
        body: ["<b>Copied connectors from the Microsoft suite</b>: their access lists carry group ids only that directory can read. A <b>session timeout</b> beyond the free tier's sixty minutes: changing it needs the premium tier, at about six dollars per user per month. And <b>the customer insists</b>, who is mostly right.", "Choose once. The identity type is locked to the app's location, and changing it later changes every user's subject."],
        table: { head: ["Reason to federate", "Why"], rows: [["Microsoft suite, copied in", "group ids only that directory can read"], ["A session longer than 60 minutes", "the directory's premium tier, about $6 per user a month"], ["The customer insists", "they are mostly right"]] },
        callout: { kind: "warn", text: "A four-hour session for 10,000 users at the premium tier is about $720,000 a year. That is a real line in a budget." },
        metrics: { pass: { v: "directory account", tone: "green" }, in: { v: "yes", tone: "green" } },
        focus: ["free", "want"],
        scene: (s) => {
          delete s.ents.advice;
          s.ents.free = bar(4, 9, 60, "green", "Free tier: idle timeout", "60 minutes");
          s.ents.want = bar(12, 11, 240, "red", "Asked for: 4 hours", "about $6 a user a month");
          return s;
        },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Four questions, four deciders: the <b>identity provider</b> (who), <b>IAM</b> (what), the <b>licence</b> (served at all) and the <b>source</b>, live (which files).", "Two passes: an account in the <b>provider's directory</b>, or a <b>federated pool</b> with an extra hop through the token service.", "The pool breaks above <b>150 groups</b> and when the <b>email changes</b>; provisioning fixes the first, only the directory fixes the second.", "The <b>directory is the default</b>. Federate for copied Microsoft connectors, a longer session, or because the customer insists."],
        metrics: { pass: { v: "directory account", tone: "green" }, in: { v: "yes", tone: "green" } },
        frame: "all",
        scene: (s) => { delete s.ents.free; delete s.ents.want; s.ents.emp = emp; s.ents.advice = advice; s.links.e = L("emp", "idp", { heads: "end" }); s.ents.dir = dir; s.ents.sts = sts; s.ents.pool = pool;
          s.links.d = L("idp", "dir", { heads: "end" }); s.links.t = L("idp", "sts", { heads: "end", style: "dashed" }); s.links.m = L("sts", "iam", { heads: "end", style: "dashed" });
          s.flows = [signIn, { route: ["d", "i", "p"], kind: "msg", label: "token", rate: 0.3 }, { route: ["s"], kind: "req", back: "res", bounce: true, rate: 0.3 }]; return s; },
      },
    ],
  };
})();
