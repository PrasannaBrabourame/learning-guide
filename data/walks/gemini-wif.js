/* Walkthrough on the Gemini Enterprise lab's Federation tab: Alice from a partner company signs in at her
   own Okta and carries a badge across five boundaries into Google Cloud. Then it breaks at step three and
   at step five, a SAML certificate quietly expires, and a ninety-minute script runs out of session. */
(window.WALKS = window.WALKS || {})["gemini-wif"] = (function () {
  const alice = { type: "person", x: -17, y: -1, s: 1.35, tint: "sand", label: "Alice" };
  const okta = { type: "block", x: -9, y: -1, s: 1.15, glyph: "ID", tint: "slate", label: "Okta" };
  const sts = { type: "block", x: 0, y: 0, s: 1.3, glyph: "STS", tint: "blue", label: "Security token service" };
  const iam = { type: "block", x: 9, y: 1, s: 1.15, glyph: "IAM", tint: "teal", label: "IAM check" };
  const proj = { type: "db", x: 17, y: 1, s: 1.1, tint: "violet", label: "The project" };
  const pool = { type: "zone", x: -6, y: -15, w: 11, d: 9, tint: "blue", label: "Workforce pool", labelAt: "back" };
  const prov = { type: "block", x: -0.5, y: -10.5, s: 0.95, glyph: "trust", tint: "violet", label: "Provider: trust Okta" };
  const G = (text, tint) => ({ w: 2, tint: tint || "slate", text });
  const stripOf = (n, bad) => ({ type: "timeline", x: 1, y: 11, s: 1.05, unit: 1.6, label: "One sign-in, five steps",
    segs: ["1 sign in", "2 badge", "3 exchange", "4 access", "5 IAM"].map((t, i) => G(t, bad === i + 1 ? "red" : bad && i + 1 > bad ? "slate" : i < n ? "green" : "slate")) });
  const cert = { type: "doc", x: 6, y: -13, s: 1.1, lines: 4, tint: "paper", label: "SAML certificate" };
  const script = { type: "block", x: -17, y: 8, s: 1.1, glyph: "job", tint: "amber", label: "A 90-minute script" };
  const session = (late) => ({ type: "timeline", x: -8, y: 19, s: 1.15, unit: 1.5, label: "Minutes, 15 a slice",
    segs: [{ w: 1, tint: "green", text: "15" }, { w: 1, tint: "green", text: "30" }, { w: 1, tint: "green", text: "45" }, { w: 1, tint: "green", text: "60" }, { w: 1, tint: late ? "red" : "slate", text: "75" }, { w: 1, tint: late ? "red" : "slate", text: "90" }] });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const T = (text, tone) => ({ text, tone });
  const chain = { a: L("alice", "okta"), b: L("okta", "sts"), c: L("sts", "iam"), d: L("iam", "proj") };
  return {
    title: "A borrowed badge, across five boundaries",
    summary: "Alice from a partner company signs in at her own Okta and walks into Google Cloud on a badge Google agrees to honour. Watch it cross five steps, then fail at step three and at step five, a certificate expire, and a session cut a long script short.",
    plain: "a company already has a place where people prove who they are, such as Okta. Workforce Identity Federation means Google holds no accounts at all, only a trust: whoever that system vouches for, Google believes. This walk follows one sign-in through its five steps, shows where each kind of failure happens, and ends with two traps: a certificate nobody renewed, and a session that ends mid-job.",
    reallife: "Showing your passport at a border. The country never issued it and holds no file on you. It trusts the country that did, checks the passport is genuine and meant for this journey, and only then decides where you may go.",
    startby: "Press Next to set up the trust. Then watch the badge travel left to right, and the strip of five steps fill in green. Arrow keys work too.",
    terms: [
      ["federation", "letting Google trust the sign-in system a company already has, rather than making new accounts"],
      ["Workforce Identity Federation", "federation for people: employees, contractors, a vendor's testers"],
      ["Workload Identity Federation", "the same idea for machines, such as a build-and-release pipeline (CI/CD) deploying without a stored key"],
      ["Okta", "a popular sign-in service companies use for all their staff"],
      ["identity provider", "the system where people prove who they are when signing in"],
      ["pool", "a container for outside identities, one per environment, holding settings such as session duration"],
      ["provider", "inside the pool, one per identity source: where you say \"trust Okta\" and set the protocol, issuer, audience and mapping"],
      ["token", "the digital badge itself, valid for a short time"],
      ["subject token", "the badge the person's own sign-in system mints, stamped with an issuer and an audience"],
      ["issuer", "who issued the badge, written as a web address (the issuer URI); must match exactly, character for character"],
      ["audience", "who the badge was issued for; stops one being reused elsewhere"],
      ["security token service", "Google's exchange that checks the badge and swaps it for a Google access token"],
      ["STS", "short for security token service"],
      ["access token", "a short-lived pass a system presents to prove it may call another"],
      ["session duration", "how long the access token lasts before it stops, set on the pool"],
      ["IAM", "the permissions system: who and what may do which things"],
      ["attribute mapping", "turning their words for things into words Google understands, written Google name = their claim"],
      ["claim", "a fact the sign-in system asserts about a person, like their email"],
      ["principal", "one named person in a permission rule; a principalSet is a group sharing an attribute"],
      ["attribute condition", "a yes-or-no test on the incoming claims, checked before any permission rule"],
      ["OIDC", "a modern sign-in protocol built on top of ordinary web requests"],
      ["SAML", "an older sign-in protocol that exchanges signed XML documents"],
      ["discovery URL", "a public address where a provider publishes its current signing keys"],
      ["certificate", "the file that proves a signed document is genuine, and that expires"],
      ["key rotation", "replacing signing keys before they expire"],
      ["project", "a Google Cloud container for resources and the permissions on them"],
      ["metadata", "a file describing the sign-in system: its address and its certificate"],
      ["client id and secret", "the name and password the app uses to identify itself to the sign-in service"],
      ["config", "a settings file a program reads when it starts"],
      ["workforce pool", "the provider-side setting that says which outside identity provider to trust, and how to read its tokens"],
    ],
    metrics: [{ k: "step", label: "Furthest step reached" }, { k: "google", label: "Passwords Google holds" }, { k: "state", label: "Result" }],
    legend: [{ kind: "req", label: "the sign-in and its badge" }, { kind: "res", label: "a Google access token" }, { kind: "ping", label: "a trust check" }, { kind: "bad", label: "refused" }],
    goals: [
      { text: "What Google holds instead of accounts", step: 1 },
      { text: "Pool and provider", step: 2 },
      { text: "The five steps of one sign-in", step: 5 },
      { text: "Which errors belong to step three, and which to step five", step: 6 },
      { text: "Two traps: an expired certificate, and a session that ends", step: 8 },
    ],
    steps: [
      {
        short: "Borrowed desk", chapter: "concept", title: "Google holds a trust, not the accounts",
        body: ["Alice works for a partner company. She already signs in at <b>Okta</b>, and nobody wants her to have a second account.", "With <b>Workforce Identity Federation</b>, Google holds no account for her at all. It holds a <b>trust</b>: whoever Okta vouches for, Google will believe."],
        callout: { kind: "tip", text: "Workforce is for people. Workload Identity Federation is the same idea for machines, such as a pipeline that deploys without a stored key." },
        metrics: { step: "–", google: { v: "0", tone: "green" }, state: "not signed in" },
        focus: ["alice", "okta", "sts"],
        scene: {
          ents: { alice: Object.assign({}, alice, { tags: [T("alice@partner.com", "muted")] }), okta, sts, iam: Object.assign({}, iam, { state: "dim" }), proj: Object.assign({}, proj, { state: "dim" }) },
          links: { a: chain.a, t: L("okta", "sts", { style: "dashed", label: "trusted", labelAt: 0.5 }) },
          flows: [{ route: ["t"], kind: "ping", rate: 0.35 }],
        },
      },
      {
        short: "Pool", chapter: "how", title: "A pool, and a provider inside it",
        body: ["The trust lives in two pieces. A <b>pool</b> is a container for outside identities, one per environment, with settings that apply to everyone in it, including <b>session duration</b>.", "Inside it, a <b>provider</b> per identity source. This is where you say \"trust Okta\", and set the protocol, the issuer, the audience, and how Okta's claims become attributes Google understands."],
        pair: [{ title: "Pool", text: "One per environment. Holds settings for everyone, such as session duration." }, { title: "Provider", text: "One per identity source. Protocol, issuer, audience, mapping." }],
        metrics: { step: "–", google: { v: "0", tone: "green" }, state: "not signed in" },
        focus: ["pool", "prov", "sts", "okta"],
        scene: (s) => {
          s.ents.pool = pool; s.ents.prov = prov;
          s.links.t = L("okta", "prov", { style: "dashed" });
          s.links.p = L("prov", "sts", { style: "dashed" });
          s.flows = [{ route: ["t"], kind: "ping", rate: 0.35 }];
          return s;
        },
      },
      {
        short: "Badge", chapter: "how", title: "Steps one and two: sign in, and a badge is minted",
        body: ["<b>Step 1</b>: Alice signs in at Okta, exactly as she always has. Nothing Google-related has happened yet.", "<b>Step 2</b>: Okta mints a <b>subject token</b>, a badge saying who she is, stamped with an <b>issuer</b> (who made it) and an <b>audience</b> (who it is for)."],
        changes: ["+ Step 1 passed: signed in at Okta", "+ Step 2 passed: a badge, with issuer and audience"],
        metrics: { step: "2 of 5", google: { v: "0", tone: "green" }, state: "badge in hand" },
        focus: ["alice", "okta", "strip"],
        scene: (s) => {
          s.ents.strip = stripOf(2);
          s.ents.okta = Object.assign({}, okta, { tags: [T("issuer + audience", "violet")] });
          s.flows = [{ route: ["a"], kind: "req", label: "sign in", back: "req", backLabel: "badge", bounce: true, rate: 0.3 }];
          return s;
        },
      },
      {
        short: "Exchange", chapter: "how", title: "Steps three and four: the exchange",
        body: ["<b>Step 3</b>: the badge goes to Google's <b>security token service</b>. It checks the issuer and the audience against the provider you configured, then swaps the badge for a Google one.", "<b>Step 4</b>: Google returns a short-lived <b>access token</b>. The session clock starts now, and it runs for the pool's session duration."],
        changes: ["+ Step 3 passed: issuer and audience match", "+ Step 4: an access token, session clock started"],
        metrics: { step: "4 of 5", google: { v: "0", tone: "green" }, state: "token in hand" },
        focus: ["okta", "sts", "prov", "strip"],
        scene: (s) => {
          s.ents.strip = stripOf(4);
          s.ents.okta.tags = [];
          s.ents.sts = Object.assign({}, sts, { state: "lit", tags: [T("issuer ok, audience ok", "green")] });
          s.links.b = chain.b;
          s.flows = [{ route: ["b"], kind: "req", label: "badge", back: "res", backLabel: "access token", bounce: true, rate: 0.3 }, { route: ["p"], kind: "ping", rate: 0.4 }];
          return s;
        },
      },
      {
        short: "IAM", chapter: "how", title: "Step five: only now, what may she do?",
        body: ["<b>Step 5</b>: only now does Google ask what Alice is allowed to do. Her <b>mapped attributes</b> become the principal that permission rules are written against.", "Mapping is written Google's name on the left: <code>google.subject = assertion.email</code>. Rules aimed at a group, such as department 101, stay correct as people join and leave."],
        table: { head: ["Okta's claim", "Google's attribute"], rows: [["assertion.email", "google.subject"], ["assertion.cost_center", "attribute.department"]] },
        changes: ["+ Step 5 passed: the IAM check", "+ Alice reaches the project"],
        metrics: { step: { v: "5 of 5", tone: "green" }, google: { v: "0", tone: "green" }, state: { v: "signed in", tone: "green" } },
        focus: ["sts", "iam", "proj", "strip"],
        scene: (s) => {
          s.ents.strip = stripOf(5);
          s.ents.sts = Object.assign({}, sts, { tags: [] });
          s.ents.iam = Object.assign({}, iam, { state: "lit", tags: [T("department 101: may read", "green")] });
          s.ents.proj = Object.assign({}, proj, { state: undefined });
          s.links.c = chain.c; s.links.d = chain.d;
          s.flows = [{ route: ["a", "b", "c", "d"], kind: "req", label: "Alice", back: "res", bounce: true, rate: 0.22, speed: 60 }];
          return s;
        },
      },
      {
        short: "Breaks", chapter: "problem", title: "Where it breaks says what is wrong",
        body: ["Every failure has its own error, and the step it happens at is most of the diagnosis. A trailing slash on the issuer, or a missing audience, fails at <b>step 3</b>: a mismatch between you and the provider.", "A claim that is not a string, or no permission granted, fails at <b>step 5</b>: the identity was fine, the mapping or the permissions are not."],
        table: { head: ["Error", "Step", "What is really wrong"], rows: [["Invalid Issuer", "3", "one character differs, often a trailing slash"], ["Invalid Audience", "3", "the badge was not minted for Google"], ["[google.subject] must be a string", "5", "a mapping error"], ["logged in, then denied", "5", "no permission, or the wrong project"]] },
        callout: { kind: "tip", text: "An attribute condition also refuses at step 3, before any permission rule is read." },
        metrics: { step: { v: "3 of 5", tone: "red" }, google: { v: "0", tone: "green" }, state: { v: "Invalid Issuer", tone: "red" } },
        focus: ["sts", "iam", "strip", "okta"],
        scene: (s) => {
          s.ents.strip = stripOf(2, 3);
          s.ents.sts = Object.assign({}, sts, { state: "hot", tags: [T("step 3: config mismatch", "red")] });
          s.ents.iam = Object.assign({}, iam, { state: "dim", tags: [T("step 5: mapping, permissions", "amber")] });
          s.ents.proj = Object.assign({}, proj, { state: "dim" });
          s.flows = [{ route: ["a", "b"], kind: "req", label: "badge", fail: 0.97, rate: 0.3, speed: 60 }];
          return s;
        },
      },
      {
        short: "Keys", chapter: "tradeoff", title: "OIDC renews its keys; SAML waits for a person",
        body: ["The provider speaks <b>OIDC</b> or <b>SAML</b>. With OIDC, Google keeps checking the provider's <b>discovery URL</b> and picks up new signing keys by itself.", "With SAML, somebody must upload a new <b>certificate</b> before the old one expires. Miss it, and every federated user is locked out at once, on a date nobody has in their diary."],
        pair: [{ title: "OIDC", text: "Issuer URI and client ID. New keys fetched by itself. Works for mobile apps.", tone: "green" }, { title: "SAML 2.0", text: "A metadata XML file. A certificate to renew by hand. No mobile apps." }],
        metrics: { step: { v: "5 of 5", tone: "green" }, google: { v: "0", tone: "green" }, state: { v: "until the certificate expires", tone: "amber" } },
        focus: ["prov", "cert", "okta", "pool"],
        scene: (s) => {
          s.ents.strip = stripOf(5);
          s.ents.sts = Object.assign({}, sts, { tags: [] }); s.ents.iam = Object.assign({}, iam, { tags: [] }); s.ents.proj.state = undefined;
          s.ents.prov = Object.assign({}, prov, { tags: [T("OIDC: keys fetched itself", "green")] });
          s.ents.cert = Object.assign({}, cert, { tags: [T("SAML: expires, renew by hand", "red")] });
          s.links.t = L("okta", "prov", { style: "dashed", label: "discovery URL", labelAt: 0.5 });
          s.links.k = L("cert", "prov", { style: "red" });
          s.flows = [{ route: ["t"], kind: "msg", label: "new keys", rate: 0.3 }];
          return s;
        },
      },
      {
        short: "Session", chapter: "problem", title: "The session is a hard stop",
        body: ["Say the pool's session is one hour. A <b>90-minute script</b> run on Alice's session fails at the sixty-minute mark. Sessions do not renew because work is in progress.", "Long-running jobs need a <b>workload identity</b>, not a person's session. And \"logged in, then permission denied\" is usually the wrong <b>project</b>: check it before any permission rule."],
        callout: { kind: "warn", text: "A one-hour session and a ninety-minute job: the job fails at minute sixty, every time." },
        changes: ["+ A 90-minute script on a one-hour session", "- Stopped at minute 60"],
        metrics: { step: { v: "5 of 5", tone: "green" }, google: { v: "0", tone: "green" }, state: { v: "script stopped at 60 min", tone: "red" } },
        focus: ["script", "session", "alice"],
        scene: (s) => {
          s.ents.prov.tags = []; s.ents.cert.tags = []; delete s.links.t.label;
          s.ents.script = Object.assign({}, script, { state: "hot", tags: [T("stops at minute 60", "red")] });
          s.ents.session = Object.assign(session(true), { tags: [T("session: 60 minutes", "green")] });
          s.links.sj = L("alice", "script", { style: "dashed" });
          s.flows = [{ route: ["sj"], kind: "bad", rate: 0.35, fail: 0.9 }];
          return s;
        },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["<b>Federation</b>: Google holds a trust in Okta, not Alice's account.", "A <b>pool</b> per environment, a <b>provider</b> per identity source.", "Five steps: sign in, badge, <b>exchange</b> (issuer and audience), access token, <b>IAM check</b>.", "Fails at step 3: a configuration mismatch. Fails at step 5: mapping or permissions.", "<b>OIDC</b> renews its keys; a <b>SAML</b> certificate needs an owner. Long jobs need a <b>workload identity</b>."],
        metrics: { step: { v: "5 of 5", tone: "green" }, google: { v: "0", tone: "green" }, state: { v: "signed in", tone: "green" } },
        frame: "all",
        scene: (s) => { s.ents.script.tags = []; s.ents.session.tags = []; s.ents.script.state = undefined; s.flows = [{ route: ["a", "b", "c", "d"], kind: "req", back: "res", bounce: true, rate: 0.22, speed: 60 }]; return s; },
      },
    ],
  };
})();
