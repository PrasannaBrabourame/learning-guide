/* Walkthrough on the Gemini Enterprise lab's Identity choice tab: a company arrives with a preference
   for its sign-in, and its data sources overrule it. A Google Workspace company is settled by one question;
   a Microsoft 365 company that copies its files in is forced onto federation, and mobile forces OIDC. */
(window.WALKS = window.WALKS || {})["gemini-identity"] = (function () {
  const pref = { type: "doc", x: -18, y: -2, s: 1.35, lines: 5, tint: "paper", label: "Our standard" };
  const gid = { type: "block", x: -6, y: 0, s: 1.25, glyph: "G", tint: "blue", label: "Google Identity" };
  const wif = { type: "block", x: 5, y: -5, s: 1.25, glyph: "trust", tint: "violet", label: "Federation" };
  const own = { type: "block", x: 3, y: -17, s: 0.9, glyph: "ID", tint: "slate", label: "Their own sign-in" };
  const ws = { type: "db", x: -11, y: 11, s: 1.15, tint: "blue", label: "Google Workspace" };
  const m365 = { type: "db", x: 1, y: 11, s: 1.15, tint: "violet", label: "Microsoft 365" };
  const files = (n) => ({ type: "cells", x: 10, y: 5, s: 1.1, n: 6, cols: 3, fill: n, tint: "violet", label: "Copied index" });
  const phone = { type: "phone", x: 18, y: -6, s: 1.2, screen: "violet", label: "Mobile app" };
  const web = { type: "device", x: 12, y: -14, s: 0.85, screen: "blue", label: "Web app" };
  const secT = { type: "person", x: -18, y: 8, s: 1.2, tint: "rose", label: "Security team" };
  const idT = { type: "person", x: -16, y: 0, s: 1.2, tint: "blue", label: "Identity team" };
  const conT = { type: "person", x: -12, y: -14, s: 1.2, tint: "teal", label: "Connector work" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const T = (text, tone) => ({ text, tone });
  const M = (identity, protocol, rule) => ({ identity, protocol, rule });
  return {
    title: "Your data sources choose your sign-in",
    summary: "A company arrives saying \"we use Okta for everything\". Its data sources overrule it: Google sources force Google Identity, Microsoft 365 files copied in force federation with Entra ID, and a mobile app forces OIDC.",
    plain: "before anything is connected, you decide which sign-in system proves who is asking. Most companies arrive with a favourite. It often does not matter, because the systems you connect the assistant to decide it for you. This walk asks the questions in order, and shows the two answers that are hard rules with no alternative.",
    reallife: "Choosing a lock for a front door when the building already has fire regulations. You may have a favourite brand. The regulations decide it for you, and it is better to read them before you order the lock.",
    startby: "Press Next to meet the company's favourite. Then watch each data source draw a line to the sign-in it forces. Arrow keys work too.",
    terms: [
      ["identity provider", "the system where people prove who they are when signing in"],
      ["sign-in", "proving who you are to a system, so it knows what you may see"],
      ["Okta", "a popular sign-in service companies use for all their staff"],
      ["Google Identity", "accounts that live in Google; the simplest path, with the fewest moving parts"],
      ["federation", "letting Google trust the sign-in system you already have, rather than making new accounts"],
      ["Workforce Identity Federation", "Google's way of trusting a company's own sign-in system for its people"],
      ["Entra ID", "Microsoft's sign-in system, which holds the permissions on Microsoft 365 content"],
      ["ADFS", "an older Microsoft sign-in server a company runs itself"],
      ["Google Workspace", "Google's office apps for a company: Gmail, Drive, Calendar, Docs"],
      ["first-party source", "a data source Google itself runs, such as BigQuery or Cloud Storage"],
      ["BigQuery", "Google's warehouse for asking questions across huge history"],
      ["Cloud Storage", "Google's file store in its cloud"],
      ["Google Cloud", "Google's cloud, often written GCP for Google Cloud Platform"],
      ["Microsoft 365", "Microsoft's office suite for companies: SharePoint, OneDrive, Outlook"],
      ["permissions", "which files a given person is allowed to see"],
      ["ingestion", "copying content in so it can be searched; the copy is called an index"],
      ["index", "the searchable copy of the content, kept on Google's side"],
      ["federated connector", "asks the source live, with the user's own token, at query time; nothing is copied"],
      ["token", "a short-lived digital pass that proves who you are"],
      ["SAML / OIDC", "two standard languages sign-in systems speak to each other in"],
      ["certificate", "the file that proves a signed message is genuine, and that expires"],
      ["discovery URL", "a public address where a sign-in system publishes its current keys"],
      ["web app", "the assistant opened in a browser, as opposed to the mobile app"],
      ["key rotation", "replacing the keys that sign each sign-in message before they expire"],
    ],
    metrics: [{ k: "identity", label: "Sign-in" }, { k: "protocol", label: "Protocol" }, { k: "rule", label: "Is it a choice?" }],
    legend: [{ kind: "ping", label: "a permission check" }, { kind: "msg", label: "content asked live" }, { kind: "write", label: "content copied in" }],
    goals: [
      { text: "The two kinds of sign-in, and how they differ", step: 2 },
      { text: "Why Google sources leave no alternative", step: 3 },
      { text: "Asked live or copied in: why it changes the answer", step: 5 },
      { text: "Why a mobile app forces OIDC", step: 6 },
      { text: "Why this is settled in week one", step: 7 },
    ],
    steps: [
      {
        short: "A favourite", chapter: "problem", title: "\"We use Okta for everything\"",
        body: ["Most companies arrive with a <b>preference</b>: \"we use Okta for everything\", or \"we are a Microsoft shop\". It sounds like the identity question is a matter of taste.", "It is often overruled by something nobody thought to check: <b>which systems</b> the assistant will be connected to."],
        callout: { kind: "idea", text: "You do not get to choose your identity provider. Your data sources choose it for you." },
        metrics: M({ v: "Okta?", tone: "amber" }, "–", "–"),
        focus: ["pref", "own"],
        scene: {
          ents: { pref: Object.assign({}, pref, { tags: [T("we use Okta for everything", "amber")] }), own: Object.assign({}, own, { x: -11, y: -9, s: 1.1, label: "Okta", tags: [T("what we sign in with", "muted")] }) },
          links: { o: { from: "pref", to: "own", style: "dashed", heads: "none" } }, flows: [],
        },
      },
      {
        short: "Two kinds", chapter: "concept", title: "Two ways for Google to know who is asking",
        body: ["<b>Google Identity</b>: the accounts live in Google. The simplest path, with the fewest moving parts.", "<b>Workforce Identity Federation</b>: people keep signing in where they always have, at Okta, Entra ID or a company ADFS server, and Google trusts that system instead of holding the accounts."],
        pair: [{ title: "Google Identity", text: "Accounts live in Google. Simplest, fewest moving parts." }, { title: "Federation", text: "People keep their own sign-in; Google trusts it. Speaks SAML 2.0 or OIDC." }],
        metrics: M({ v: "Okta?", tone: "amber" }, "–", "–"),
        focus: ["gid", "wif", "own"],
        scene: (s) => {
          s.ents.gid = Object.assign({}, gid, { tags: [T("accounts in Google", "blue")] });
          s.ents.wif = Object.assign({}, wif, { tags: [T("trusts their sign-in", "violet")] });
          s.ents.own = Object.assign({}, own, { tags: [T("Okta, Entra ID, ADFS", "muted")] });
          s.ents.pref = Object.assign({}, pref, { state: "dim" }); delete s.links.o;
          s.links.t = L("own", "wif", { style: "dashed" });
          s.flows = [{ route: ["t"], kind: "ping", rate: 0.4 }];
          return s;
        },
      },
      {
        short: "Google sources", chapter: "technique", title: "Question one: any Google sources? Then it is settled",
        body: ["A company that connects <b>Google Workspace</b>, Gmail, Drive or Calendar, or a Google Cloud source such as BigQuery, has its answer after one question: <b>Google Identity</b>.", "Those sources check each person's permissions against a Google identity. There is nothing for a federated identity to map onto. Okta or not, this is a requirement."],
        callout: { kind: "warn", text: "No alternative. Tell the security team in week one, before anyone designs a federation that cannot be used." },
        changes: ["+ Google Workspace connected", "~ The preference: overruled"],
        metrics: M({ v: "Google Identity", tone: "blue" }, "–", { v: "no alternative", tone: "red" }),
        focus: ["ws", "gid", "pref"],
        scene: (s) => {
          s.ents.pref = Object.assign({}, pref, { state: "dead", tags: [T("overruled", "red")] });
          s.ents.ws = Object.assign({}, ws, { tags: [T("Gmail, Drive, Calendar", "blue")] });
          s.ents.gid = Object.assign({}, gid, { state: "lit", tags: [T("no alternative", "red")] });
          s.ents.wif = Object.assign({}, wif, { state: "dim", tags: [] });
          s.ents.own = Object.assign({}, own, { state: "dim", tags: [] });
          s.links.w = L("ws", "gid", { label: "permissions checked", labelAt: 0.5 });
          s.flows = [{ route: ["w"], kind: "ping", back: "ping", bounce: true, rate: 0.4 }];
          return s;
        },
      },
      {
        short: "Asked live", chapter: "technique", title: "Question two: copied in, or asked live?",
        body: ["Now a company with no Google sources. Its <b>Microsoft 365</b> content is reached through <b>federated connectors</b>: every question is asked live, and Microsoft answers it, applying its own permissions at that moment.", "Far less identity plumbing has to cross over, so <b>Google Identity</b> is enough. Federation stays available as the backup."],
        changes: ["- Google Workspace: not in this company", "+ Microsoft 365, asked live"],
        metrics: M({ v: "Google Identity", tone: "blue" }, "–", { v: "a choice", tone: "green" }),
        focus: ["m365", "gid", "wif"],
        scene: (s) => {
          delete s.ents.ws; delete s.links.w;
          s.ents.m365 = Object.assign({}, m365, { tags: [T("asked live, its own permissions", "blue")] });
          s.ents.gid = Object.assign({}, gid, { state: "lit", tags: [T("enough here", "green")] });
          s.ents.wif = Object.assign({}, wif, { tags: [T("backup", "amber")] });
          s.ents.own.state = "dim";
          s.links.q = L("m365", "gid", { style: "dashed" });
          s.flows = [{ route: ["q"], kind: "msg", back: "res", bounce: true, rate: 0.4 }];
          return s;
        },
      },
      {
        short: "Copied in", chapter: "technique", title: "Question three: copied in from Microsoft 365? Then it is forced",
        body: ["Same company, but now it <b>ingests</b>: the SharePoint, OneDrive and Outlook files are copied into an index on Google's side. The permissions on that content belong to <b>Entra ID</b>.", "Keeping who-can-see-what through the copy means carrying the Entra identity across. That is <b>Workforce Identity Federation with Entra ID</b>, and there is no alternative."],
        callout: { kind: "warn", text: "This is the longest path in the deployment. Start it first." },
        table: { head: ["Microsoft 365 content", "Sign-in it needs"], rows: [["asked live", "Google Identity, federation as backup"], ["copied in", "federation with Entra ID, forced"], ["copied in, from elsewhere", "Google Identity, federation as backup"]] },
        changes: ["~ Microsoft 365: asked live → copied in", "+ Federation with Entra ID, forced"],
        metrics: M({ v: "Federation, Entra ID", tone: "violet" }, "–", { v: "no alternative", tone: "red" }),
        focus: ["m365", "files", "wif", "own"],
        scene: (s) => {
          delete s.links.q;
          s.ents.m365 = Object.assign({}, m365, { tags: [T("copied in", "amber")] });
          s.ents.files = Object.assign(files(6), { tags: [T("Entra's reader lists", "violet")] });
          s.ents.gid = Object.assign({}, gid, { state: "dim", tags: [] });
          s.ents.wif = Object.assign({}, wif, { state: "lit", tags: [T("no alternative", "red")] });
          s.ents.own = Object.assign({}, own, { state: undefined, label: "Entra ID", tags: [] });
          s.links.c = L("m365", "files");
          s.links.f = L("files", "wif");
          s.links.t = L("own", "wif", { style: "dashed" });
          s.flows = [{ route: ["c"], kind: "write", label: "copy", rate: 0.5 }, { route: ["t"], kind: "ping", rate: 0.4 }];
          return s;
        },
      },
      {
        short: "Mobile", chapter: "technique", title: "Question four: is there a mobile app?",
        body: ["Federation still needs a protocol, and one question can settle it. <b>SAML</b> works by bouncing a browser between web pages. A <b>mobile app</b> needs the token flow that <b>OIDC</b> provides, so mobile means OIDC.", "Web only? Both work. OIDC lets Google fetch new signing keys from a discovery URL by itself. SAML needs someone to upload a fresh certificate before the old one expires."],
        pair: [{ title: "Mobile app", text: "OIDC. SAML will not do.", tone: "green" }, { title: "Web app only", text: "SAML or OIDC. The key-rotation difference decides it for most." }],
        changes: ["+ A mobile app: OIDC, forced"],
        metrics: M({ v: "Federation, Entra ID", tone: "violet" }, { v: "OIDC", tone: "green" }, { v: "forced by mobile", tone: "red" }),
        focus: ["wif", "phone", "web"],
        scene: (s) => {
          s.ents.files.tags = []; s.ents.m365.tags = [];
          s.ents.wif = Object.assign({}, wif, { state: "lit", tags: [T("which protocol?", "violet")] });
          s.ents.phone = Object.assign({}, phone, { tags: [T("OIDC only", "green")] });
          s.ents.web = Object.assign({}, web, { tags: [T("SAML or OIDC", "blue")] });
          s.links.p = L("phone", "wif", { label: "token flow", labelAt: 0.5 });
          s.links.b = L("web", "wif", { style: "dashed" });
          s.flows = [{ route: ["p"], kind: "ping", label: "token", back: "ping", bounce: true, rate: 0.3 }, { route: ["b"], kind: "ping", back: "ping", bounce: true, rate: 0.3 }];
          return s;
        },
      },
      {
        short: "Week one", chapter: "insight", title: "Settle it in week one",
        body: ["The answer unblocks three groups at once: the <b>security team</b>, the <b>identity team</b> and the <b>connector work</b>. All three are waiting on it.", "Two of the tree's four answers are hard rules, and both take weeks of work with teams outside your own. Find out in month three, and all three redo their work."],
        pair: [{ title: "Decided in week one", text: "Three teams start on the right path at once.", tone: "green" }, { title: "Found in month three", text: "Security, identity and connector work all redone." }],
        metrics: M({ v: "Federation, Entra ID", tone: "violet" }, { v: "OIDC", tone: "green" }, { v: "settled in week one", tone: "green" }),
        focus: ["secT", "idT", "conT", "wif"],
        scene: (s) => {
          s.ents.phone.tags = []; s.ents.web.tags = []; delete s.links.p.label; delete s.ents.pref;
          s.ents.wif = Object.assign({}, wif, { state: "lit", tags: [T("decided", "green")] });
          s.ents.secT = Object.assign({}, secT, { tags: [T("unblocked", "green")] });
          s.ents.idT = Object.assign({}, idT, { tags: [T("unblocked", "green")] });
          s.ents.conT = Object.assign({}, conT, { tags: [T("unblocked", "green")] });
          s.links.a1 = L("wif", "secT"); s.links.a2 = L("wif", "idT"); s.links.a3 = L("wif", "conT");
          s.flows = [{ route: ["a1"], kind: "msg", rate: 0.35 }, { route: ["a2"], kind: "msg", rate: 0.35 }, { route: ["a3"], kind: "msg", rate: 0.35 }];
          return s;
        },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A <b>preference</b> for a sign-in system is often overruled by the data sources.", "<b>Google Identity</b>: accounts in Google. <b>Federation</b>: Google trusts the sign-in you already have.", "Any <b>Google source</b>: Google Identity, no alternative.", "<b>Microsoft 365 copied in</b>: federation with Entra ID, no alternative. Asked live: Google Identity is enough.", "A <b>mobile app</b> forces OIDC. Settle all of it in <b>week one</b>."],
        metrics: M({ v: "Federation, Entra ID", tone: "violet" }, { v: "OIDC", tone: "green" }, { v: "settled in week one", tone: "green" }),
        frame: "all",
        scene: (s) => { for (const k of ["secT", "idT", "conT", "wif"]) s.ents[k].tags = [];  s.flows = [{ route: ["c"], kind: "write", rate: 0.4 }, { route: ["p"], kind: "ping", back: "ping", bounce: true, rate: 0.3 }]; return s; },
      },
    ],
  };
})();
