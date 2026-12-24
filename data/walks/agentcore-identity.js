/* Walkthrough on the AgentCore lab's Identity tab: Alice asks a calendar agent for help. Her pass is
   checked at the door, Identity writes a badge with two names on it, the agent borrows a calendar
   token from the vault without ever seeing the secret, and the call is logged against both names. */
(window.WALKS = window.WALKS || {})["agentcore-identity"] = (function () {
  const alice = { type: "person", x: -5, y: 11, s: 1.3, label: "Alice" };
  const stranger = { type: "person", x: -13, y: 3, s: 1.2, tint: "rose", label: "A stranger" };
  const door = { type: "block", x: -3.5, y: 3.5, glyph: "door", tint: "blue", s: 1, label: "The door (authoriser)" };
  const agent = { type: "block", x: 2, y: -2, glyph: "agent", tint: "orange", s: 1.4, label: "calendar-agent" };
  const idsvc = { type: "block", x: -7, y: -11, glyph: "ID", tint: "teal", s: 0.95, label: "AgentCore Identity" };
  const jwt = { type: "doc", x: -13.5, y: 1.5, lines: 6, s: 1.2, tint: "paper", label: "Alice's pass (a JWT)" };
  const badge = { type: "doc", x: -8, y: -4, lines: 3, s: 1.1, tint: "amber", label: "Workload access token",
    tags: [{ text: "for: alice@corp.com", tone: "blue" }, { text: "agent: calendar-agent", tone: "amber" }] };
  const vault = { type: "cells", x: 0, y: -14, n: 4, cols: 2, s: 1.5, tray: "slate", fill: [{ t: "blue", g: "A" }, { t: "violet", g: "B" }, null, null], label: "Token vault", tags: [{ text: "the secret stays inside", tone: "amber" }, { text: "an entry per user", tone: "blue" }] };
  const cal = { type: "db", x: 9, y: -5, s: 1.1, tint: "violet", label: "Alice's calendar" };
  const audit = { type: "doc", x: 13, y: 3, pile: 2, lines: 4, s: 1.1, tint: "paper", label: "Audit trail" };
  const weather = { type: "block", x: 0, y: -14, glyph: "API", tint: "green", s: 0.95, label: "Weather service" };
  const bucket = { type: "db", x: 13, y: 3, s: 1, tint: "amber", label: "S3 bucket" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const ask = { route: ["in", "go"], kind: "req", label: "JWT", back: "res", backLabel: "answer", bounce: true, rate: 0.3 };
  return {
    title: "Two doors, two locks: who may call, and what the agent may touch",
    summary: "Alice asks a calendar agent to book a meeting. Her pass is checked at the door, Identity writes a badge with two names on it, the agent borrows a calendar token from the vault without ever seeing the secret, and the call is logged against both the agent and Alice.",
    plain: "an agent faces two separate questions. Inbound: is this person allowed to call this agent? Outbound: is this agent allowed to touch this system, for that person? Identity answers both. It checks the caller's pass at the door, gives the agent a short-lived badge naming the agent and the person it acts for, and keeps every password in a vault the agent never opens. This walk follows one request through both doors.",
    reallife: "A hotel concierge. The front desk checks your room key before the concierge will help you at all. When the concierge books you a table, they use the hotel's account with the restaurant, kept in the back office; they never learn the password, and the booking is written down as made by the concierge, for you.",
    startby: "Press Next to send Alice's request to the door. Watch the passes and the badge on the floor, and the tiles above. Arrow keys work too.",
    terms: [
      ["API", "the way one program asks another for data or actions; the weather service offers one"],
      ["agent", "an AI program that does tasks for a person by calling tools, here one that manages calendars"],
      ["inbound", "the request coming in to the agent; the question is whether the caller may use the agent at all"],
      ["outbound", "the agent's own calls out to other systems; the question is whether it may touch them for this user"],
      ["authoriser", "the check at the agent's door that validates the caller's pass before anything runs"],
      ["JWT", "a signed digital pass saying who you are, who issued it, what it allows and when it expires"],
      ["AWS", "Amazon Web Services, Amazon's cloud"],
      ["runtime", "the managed place an agent runs"],
      ["sign-in service", "the service where users log in and get their pass, such as Cognito, Entra or Okta (an identity provider)"],
      ["SigV4", "a request signed with AWS credentials instead of carrying a pass"],
      ["IAM", "AWS's own permission system, used when no other authoriser is set"],
      ["401", "the answer for no pass, or a pass that is not valid"],
      ["403", "the answer for a valid pass that lacks the permission this needs"],
      ["scope", "the part of a pass that says what it permits, such as read:calendar"],
      ["signature", "the seal on a pass, made with a private key; anyone holding the matching public key can check it is genuine"],
      ["private key", "the secret half of a key pair, used to sign"],
      ["public key", "the shareable half, used to check a signature"],
      ["AgentCore Identity", "the managed service that checks passes, issues badges and keeps the secrets"],
      ["workload access token", "the short-lived badge naming the agent and the person it is acting for, issued with each request"],
      ["token", "a short-lived pass that proves who is calling and what they may do"],
      ["token vault", "where the secrets live: AWS Secrets Manager plus KMS, its encryption-key service"],
      ["OAuth", "the standard sign-in handshake that turns a stored secret and a user's consent into a token"],
      ["broker", "the part of Identity that does the OAuth handshake on its own servers and hands back a ready token"],
      ["client_secret", "the password an app uses with a service like Google; it never leaves the vault"],
      ["audit trail", "the record of what was done, by which agent, for which person"],
      ["2LO", "two-legged: the agent acts as itself, machine to machine"],
      ["3LO", "three-legged: the agent acts for a user who has agreed to it"],
      ["consent", "the user's own yes to letting the agent act for them"],
      ["S3 bucket", "a folder in Amazon's file store"],
      ["aud", "the one service the token may be shown to"],
      ["callback", "code of yours that runs at a fixed point in the process"],
      ["exp", "when the token stops working"],
    ],
    metrics: [{ k: "caller", label: "Caller checked" }, { k: "names", label: "Names on the agent's badge" }, { k: "secret", label: "Secrets the agent holds" }],
    legend: [{ kind: "req", label: "a request with its pass" }, { kind: "res", label: "a reply" }, { kind: "bad", label: "turned away" }, { kind: "write", label: "a line in the trail" }],
    goals: [
      { text: "The two questions: who may call, and what the agent may touch", step: 1 },
      { text: "What the door does with a pass, and what 401 and 403 mean", step: 2 },
      { text: "Why one badge carries two names", step: 4 },
      { text: "How the agent gets a token without ever seeing the secret", step: 5 },
      { text: "The three shapes of outbound sign-in", step: 7 },
    ],
    steps: [
      {
        short: "Two doors", chapter: "concept", title: "One request, two different questions",
        body: ["Alice opens her calendar app and asks the agent to book a meeting. Before it can, two separate questions need answers.", "<b>Inbound</b>: is Alice allowed to call this agent? <b>Outbound</b>: is this agent allowed to touch Alice's calendar, for her?"],
        pair: [{ title: "Inbound asks", text: "Is this user allowed to call this agent?" }, { title: "Outbound asks", text: "Is this agent allowed to touch this system, on that user's behalf?" }],
        callout: { kind: "warn", text: "Treat them as one question and the agent ends up with far more access than any of its users have." },
        metrics: { caller: "not yet", names: "0", secret: "?" },
        focus: ["alice", "door", "agent", "cal"],
        scene: { ents: { alice, door: Object.assign({}, door, { tags: [{ text: "may Alice call it?", tone: "blue" }] }), agent, cal: Object.assign({}, cal, { tags: [{ text: "may the agent touch it?", tone: "violet" }] }) }, links: { in: L("alice", "door", { label: "inbound", labelAt: 0.5 }), go: L("door", "agent"), out: L("agent", "cal", { label: "outbound", labelAt: 0.5, style: "dashed" }) }, flows: [{ route: ["in", "go"], kind: "req", rate: 0.3 }] },
      },
      {
        short: "The door", chapter: "how", title: "The door checks the pass",
        body: ["Alice's app sends a <b>JWT</b>: a signed pass from the sign-in service, such as Cognito, Entra or Okta. The <b>authoriser</b> at the door checks it before any agent code runs.", "A stranger with no pass is turned away with <b>401</b>. A valid pass without the right permission gets <b>403</b>."],
        table: { head: ["The caller sends", "The door answers"], rows: [["no pass, or an invalid one", "401, turned away"], ["a valid pass, wrong scope", "403, turned away"], ["a valid pass, right scope", "let in"]] },
        callout: { kind: "tip", text: "If no authoriser is set, Runtime falls back to IAM: requests signed with AWS credentials (SigV4)." },
        metrics: { caller: { v: "Alice, valid", tone: "green" }, names: "0", secret: "?" },
        focus: ["alice", "stranger", "door"],
        scene: (p) => { p.ents.cal = cal; p.ents.stranger = stranger; p.ents.door = Object.assign({}, door, { state: "lit", tags: [{ text: "403: wrong scope", tone: "red" }, { text: "401: no pass", tone: "red" }] });
          p.links.s = L("stranger", "door");
          p.flows = [ask, { route: ["s"], kind: "bad", label: "no pass", fail: 0.85, rate: 0.35 }]; return p; },
      },
      {
        short: "The pass", chapter: "how", title: "What is written on the pass",
        body: ["The JWT is plain text the door can read: <b>who</b> it is about, who issued it, who it is for, <b>when it expires</b> and what it allows.", "The <b>signature</b> is the seal. It was made with the issuer's private key, so anyone with the public key can check the pass is genuine."],
        table: { head: ["Field", "What it says"], rows: [["sub", "who the pass is about: user123"], ["iss", "who issued it"], ["aud", "who it is for: my-api"], ["exp", "when it expires"], ["scope", "what it permits: read:calendar"]] },
        metrics: { caller: { v: "Alice, valid", tone: "green" }, names: "0", secret: "?" },
        focus: ["jwt", "door", "alice"],
        scene: (p) => { delete p.ents.stranger; delete p.links.s; p.links.in = L("alice", "door"); p.links.out = L("agent", "cal", { style: "dashed" });
          p.ents.door = Object.assign({}, door, { state: "lit", tags: [{ text: "signature checked", tone: "green" }] });
          p.ents.jwt = Object.assign({}, jwt, { tags: [{ text: "scope: read:calendar", tone: "blue" }, { text: "sub: user123", tone: "blue" }] });
          p.links.j = L("jwt", "door", { style: "dashed" });
          p.flows = [ask]; return p; },
      },
      {
        short: "A badge", chapter: "how", title: "A badge with two names on it",
        body: ["Once Alice is in, <b>AgentCore Identity</b> issues the agent a <b>workload access token</b>. It names the agent, calendar-agent, and the person it is acting for, alice@corp.com.", "It is short-lived: issued with each request, never stored as a secret. Your code passes no username around; the badge travels with the session."],
        callout: { kind: "idea", text: "One pass, two names. That pairing is what makes per-user tokens and per-user audit possible." },
        changes: ["+ Workload access token, issued for this request", "~ The agent now knows who it is working for"],
        metrics: { caller: { v: "Alice, valid", tone: "green" }, names: { v: "2: agent + Alice", tone: "green" }, secret: "?" },
        focus: ["idsvc", "badge", "agent", "door"],
        scene: (p) => { delete p.ents.jwt; delete p.links.j;
          p.ents.door = Object.assign({}, door);
          p.ents.idsvc = idsvc; p.ents.badge = badge;
          p.links.b = L("idsvc", "agent");
          p.flows = [ask, { route: ["b"], kind: "write", label: "badge", rate: 0.3 }]; return p; },
      },
      {
        short: "The vault", chapter: "technique", title: "Borrow a token from the vault",
        body: ["To read Alice's calendar the agent needs a token Google will accept. It holds no password. It shows its badge to the <b>token vault</b> and asks.", "The vault's broker does the <b>OAuth</b> handshake on its own servers and hands back a ready, short-lived token. The <b>client_secret</b> never leaves the vault: not to the agent's code, not to the model."],
        table: { head: ["Without it, you build", "Identity gives"], rows: [["a secret store kept away from the model", "the token vault"], ["the OAuth handshake and refresh, per service", "a broker on its own servers"], ["a public address for sign-in replies", "a callback address, made for you"], ["separate tokens for Alice and Bob", "a vault entry per user"]] },
        metrics: { caller: { v: "Alice, valid", tone: "green" }, names: { v: "2: agent + Alice", tone: "green" }, secret: { v: "0", tone: "green" } },
        focus: ["agent", "vault", "badge", "idsvc"],
        scene: (p) => { p.ents.vault = vault;
          p.links.v = L("agent", "vault");
          p.flows = [{ route: ["v"], kind: "req", label: "badge", back: "res", backLabel: "token", bounce: true, rate: 0.3 }]; return p; },
      },
      {
        short: "The call", chapter: "solution", title: "The call is made, and logged with both names",
        body: ["With a borrowed, scoped, short-lived token the agent books the meeting in Alice's calendar.", "The <b>audit trail</b> records both names: calendar-agent, acting for alice@corp.com. It can answer <b>who authorised this</b>, not only which service did it."],
        callout: { kind: "idea", text: "Nothing long-lived ever sat in the agent. The token expires on its own; the secret never left the vault." },
        changes: ["+ Meeting booked in Alice's calendar", "+ A line in the audit trail with both names"],
        metrics: { caller: { v: "Alice, valid", tone: "green" }, names: { v: "2: agent + Alice", tone: "green" }, secret: { v: "0", tone: "green" } },
        focus: ["agent", "cal", "audit"],
        scene: (p) => { p.ents.audit = Object.assign({}, audit, { tags: [{ text: "calendar-agent, for Alice", tone: "green" }] });
          p.links.out = L("agent", "cal", { label: "token", labelAt: 0.5 });
          p.links.a = L("agent", "audit", { style: "dashed" });
          p.flows = [ask, { route: ["out"], kind: "req", label: "book", back: "res", backLabel: "booked", bounce: true, rate: 0.3 }, { route: ["a"], kind: "write", rate: 0.4 }]; return p; },
      },
      {
        short: "Three shapes", chapter: "technique", title: "Three shapes of outbound sign-in",
        body: ["Not every call is made for a person. Asking a weather service, the agent acts as itself: <b>2LO</b>, machine to machine.", "Reading Alice's calendar, it acts for her, with her consent: <b>3LO</b>. Reading an S3 bucket, it signs an AWS request directly: <b>SigV4</b>, with no token swap at all."],
        table: { head: ["Sign-in shape", "The agent acts, for example"], rows: [["2LO", "as itself: an internal knowledge base, a weather service"], ["3LO", "for a user who agreed: that user's Google Calendar or Slack"], ["SigV4", "with signed AWS requests: an S3 bucket, or another runtime"]] },
        metrics: { caller: { v: "Alice, valid", tone: "green" }, names: { v: "2: agent + Alice", tone: "green" }, secret: { v: "0", tone: "green" } },
        focus: ["agent", "weather", "cal", "bucket"],
        scene: (p) => { delete p.ents.vault; delete p.links.v; delete p.ents.audit; delete p.links.a;
          p.ents.weather = weather; p.ents.bucket = bucket;
          p.links.w = L("agent", "weather", { label: "2LO", labelAt: 0.55 });
          p.links.out = L("agent", "cal", { label: "3LO", labelAt: 0.55 });
          p.links.k = L("agent", "bucket", { label: "SigV4", labelAt: 0.55 });
          p.flows = [{ route: ["w"], kind: "req", back: "res", bounce: true, rate: 0.3 }, { route: ["out"], kind: "req", back: "res", bounce: true, rate: 0.3 }, { route: ["k"], kind: "req", back: "res", bounce: true, rate: 0.3 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Two questions: <b>inbound</b>, may this user call the agent; <b>outbound</b>, may the agent touch this system for them.", "The <b>door</b> checks the JWT before any code runs: 401 for no pass, 403 for the wrong scope.", "Identity gives the agent a short-lived <b>badge</b> naming the agent and the person it acts for.", "The <b>vault</b> does the OAuth handshake; the secret never reaches the agent's code or the model.", "Outbound comes in three shapes: <b>2LO</b> as itself, <b>3LO</b> for a user, <b>SigV4</b> signed AWS calls."],
        metrics: { caller: { v: "Alice, valid", tone: "green" }, names: { v: "2: agent + Alice", tone: "green" }, secret: { v: "0", tone: "green" } },
        scene: (p) => { delete p.ents.weather; delete p.ents.bucket; delete p.links.w; delete p.links.k;
          p.ents.vault = Object.assign({}, vault, { tags: [{ text: "secret stays inside", tone: "amber" }] }); p.ents.audit = Object.assign({}, audit, { tags: [{ text: "agent, for Alice", tone: "green" }] });
          p.ents.badge = Object.assign({}, badge, { tags: [{ text: "agent + Alice", tone: "amber" }] });
          p.links.v = L("agent", "vault"); p.links.a = L("agent", "audit", { style: "dashed" }); p.links.out = L("agent", "cal");
          p.flows = [ask, { route: ["v"], kind: "req", back: "res", bounce: true, rate: 0.25 }, { route: ["out"], kind: "req", back: "res", bounce: true, rate: 0.3 }, { route: ["a"], kind: "write", rate: 0.3 }]; return p; },
        frame: "all",
      },
    ],
  };
})();
