/* Walkthrough on the Acting as the user tab: an inbox assistant first reads mail with its own
   permission over every mailbox, so the mail system cannot apply anyone's own permissions. Then
   Priya lends it her identity through the three-legged handover: she signs in and consents, a
   single-use code comes back through her browser, the agent swaps it for a token server to server,
   and the mail system applies her permissions. Last, an auth manager and connectors run the same
   handover for each system on the other end. */
(window.WALKS = window.WALKS || {})["govern-delegate"] = (function () {
  const box = (t, state) => (state ? { t, state } : { t });
  const open6 = [box("amber", "lit"), box("amber", "lit"), box("amber", "lit"), box("red", "bad"), box("amber", "lit"), box("amber", "lit")];
  const closed = [box("blue"), box("slate"), box("slate"), box("slate"), box("slate"), box("slate")];
  const hers = [box("green", "good"), box("slate"), box("slate"), box("slate"), box("slate"), box("slate")];
  const priya = { type: "person", x: -1.5, y: 13.5, s: 1.25, tint: "blue", label: "Priya" };
  const browser = { type: "device", x: -7, y: 5, s: 1.1, label: "Priya's browser" };
  const agent = { type: "block", x: 1, y: 1, s: 1.35, tint: "violet", label: "Inbox assistant" };
  const mail = { type: "cells", x: -5, y: -17, n: 6, cols: 3, s: 1.4, tint: "slate", fill: open6, label: "Mail system" };
  const catalogue = { type: "db", x: 6, y: -14, s: 1.1, tint: "sand", label: "Product catalogue" };
  const auth = { type: "block", x: -14, y: -6, s: 1.2, tint: "amber", glyph: "sign in", label: "Authorisation server" };
  const token = { type: "doc", x: 10, y: 0, s: 1.1, lines: 3, tint: "green", label: "Token: read Priya's mail", tags: [{ text: "time-limited", tone: "amber" }] };
  const mgr = { type: "block", x: 1, y: -7, s: 1.1, tint: "teal", label: "Auth manager" };
  const calendar = { type: "db", x: 6, y: -14, s: 1.1, tint: "blue", label: "Calendar" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const T = (e, tags) => Object.assign({}, e, { tags });
  const legs = ["pb", "sb", "ba", "as"];
  const m3 = { open: { v: "0 of 6", tone: "amber" }, holds: "nothing yet", asked: { v: "1", tone: "green" } };
  const m6 = { open: { v: "1 of 6: hers", tone: "green" }, holds: { v: "a token for Priya's mail", tone: "green" }, asked: { v: "1", tone: "green" } };
  return {
    title: "Reading Priya's inbox as Priya, without her password",
    summary: "An inbox assistant first reads mail with its own permission over every mailbox, so the mail system cannot apply the user's permissions. Then it borrows Priya's identity. She signs in where she always does and says yes, a single-use code comes back through her browser, and the agent swaps it for a token from its own back end. Her password never moves.",
    plain: "an agent that reads your email must not hold a permission to read everyone's. This walk gives it that permission first, to show what goes wrong. Then it swaps it for a pass borrowed from the user, handed over in a few steps. Watch the password: it never leaves the sign-in page.",
    reallife: "Checking into a hotel. You show your passport at reception, once. The porter carrying your bags gets a key card for your room only, and it stops working at checkout. He never sees your passport.",
    startby: "Press Next to see what goes wrong when the agent can read every mailbox. Then follow the handover one step at a time and watch where the password goes. Arrow keys work too.",
    terms: [
      ["agent", "a program that uses an AI model to decide what to do next, then does it"],
      ["model", "the AI inside the agent, which reads text and decides what to do"],
      ["identity", "who a program or person is, as far as the systems it calls can tell"],
      ["own identity", "the agent's own login, the same whoever it is working for"],
      ["permission", "something an identity is allowed to do, such as read mail"],
      ["delegated identity", "the agent acting as you, so your permissions still apply"],
      ["authorisation", "deciding what someone is allowed to do"],
      ["authorisation server", "the sign-in service that owns Priya's account and asks for her consent"],
      ["consent", "the moment you are shown what is being asked and say yes"],
      ["redirect", "the sign-in service sending the browser back to the agent's application, carrying the code"],
      ["authorisation code", "a single-use voucher that the agent swaps for a token"],
      ["token", "a temporary pass giving access to specific things"],
      ["back end", "the part of the agent that runs on its own servers, out of the browser's reach"],
      ["server to server", "sent directly between two back ends, never through a browser"],
      ["three-legged", "named after the handover's three parties: the user, the agent and the authorisation server"],
      ["auth manager", "a ready-made piece that runs these sign-in handovers for the agent"],
      ["connector", "a ready-made link from the agent to one system, using the same handover"],
      ["protocol", "an agreed series of steps that two systems follow"],
    ],
    metrics: [{ k: "open", label: "Mailboxes it can open" }, { k: "holds", label: "The agent holds" }, { k: "asked", label: "Times Priya is asked" }],
    legend: [{ kind: "req", label: "a request" }, { kind: "res", label: "a reply" }, { kind: "bad", label: "mail she should not see" }, { kind: "msg", label: "her password" }, { kind: "write", label: "a code or a token" }],
    goals: [
      { text: "Why read-everyone's-mail is the wrong permission", step: 1 },
      { text: "When to use the agent's own identity, and when to borrow the user's", step: 2 },
      { text: "Why the code and the token travel by different routes", step: 5 },
      { text: "What each of the three parties never sees", step: 7 },
      { text: "What an auth manager and connectors save you", step: 8 },
    ],
    steps: [
      {
        short: "Everyone's mail", chapter: "problem", title: "A permission to read every mailbox",
        body: ["Priya asks an <b>inbox assistant</b> to summarise her email. The quick way to allow it: give the agent its own permission to <b>read everyone's mail</b>.", "Now the mail system hands over any mailbox, even ones Priya was never allowed to see. Every user gets the same, widest view. The only guard left is the agent's judgement: <b>a model reading text</b>."],
        callout: { kind: "warn", text: "The trouble is not that this is too powerful in the abstract. It is that the mail system now has no way to apply Priya's permissions." },
        metrics: { open: { v: "6 of 6", tone: "red" }, holds: { v: "read-all-mail permission", tone: "red" }, asked: "0" },
        focus: ["browser", "agent", "mail"],
        scene: {
          ents: { priya, browser, agent: T(agent, [{ text: "only guard: a model reading text", tone: "red" }]), mail: T(mail, [{ text: "cannot apply Priya's permissions", tone: "red" }]) },
          links: { pb: L("priya", "browser"), ba: L("browser", "agent"), am: L("agent", "mail") },
          flows: [
            { route: ["pb", "ba", "am"], kind: "req", label: "summarise my inbox", back: "res", bounce: true, rate: 0.25 },
            { route: ["am"], reverse: true, kind: "bad", label: "a colleague's mail", rate: 0.2 },
          ],
        },
      },
      {
        short: "Who's asking?", chapter: "concept", title: "Does the answer depend on who asks?",
        body: ["One question picks the identity: <b>does the answer depend on who asks?</b>", "A product catalogue: no, so the agent's <b>own identity</b> is right. Priya's inbox: yes. So the agent drops its mail permission and borrows Priya's: a <b>delegated identity</b>."],
        table: { head: ["Data", "Whose identity"], rows: [["Product catalogue", "the agent's own"], ["Public knowledge base", "the agent's own"], ["Pricing table", "the agent's own"], ["Priya's inbox", "Priya's, borrowed"]] },
        changes: ["- The read-all-mail permission", "+ A product catalogue, read with the agent's own identity"],
        metrics: { open: { v: "0 of 6", tone: "amber" }, holds: "nothing for mail", asked: "0" },
        focus: ["agent", "catalogue", "mail"],
        scene: (p) => {
          p.ents.agent = agent; p.ents.mail = Object.assign({}, mail, { fill: closed }); p.ents.catalogue = catalogue;
          p.links.am = L("agent", "mail", { style: "off" });
          p.links.ac = L("agent", "catalogue", { style: "green", label: "own identity" });
          p.flows = [{ route: ["ac"], kind: "req", label: "look up a product", back: "res", bounce: true, rate: 0.3 }];
          return p;
        },
      },
      {
        short: "Sign in", chapter: "how", title: "Priya signs in where she always does",
        body: ["The agent sends Priya to sign in. Not to the agent: to the <b>authorisation server</b>, the service that owns her mail account.", "She types her <b>password</b> there, as she always has. Next she is shown exactly what is asked: this agent wants to read your mail. She says yes.", "That <b>consent</b> is the only moment a human decides anything."],
        changes: ["+ The authorisation server, where Priya signs in", "+ Her password, typed there and nowhere else", "+ Her yes"],
        metrics: m3,
        focus: ["priya", "browser", "auth"],
        scene: (p) => {
          p.ents.auth = auth;
          p.ents.browser = T(browser, [{ text: "Allow: read your mail?", tone: "amber" }]);
          p.ents.priya = T(priya, [{ text: "yes", tone: "green" }]);
          p.links.ac = L("agent", "catalogue");
          p.links.sb = L("auth", "browser", { heads: "both" });
          p.flows = [{ route: ["sb"], reverse: true, kind: "msg", label: "password", rate: 0.3 }];
          return p;
        },
      },
      {
        short: "Redirect", chapter: "how", title: "Sent back, carrying a code",
        body: ["The authorisation server sends Priya's browser back to the agent. This is the <b>redirect</b>, and it carries a single-use <b>authorisation code</b>, not a token.", "The code travels <b>through the browser</b>, where it can be seen. On its own it is nearly worthless."],
        callout: { kind: "next", text: "This is the step people ask about. Why not hand over the token straight away? The next step shows why the code and the token take different routes." },
        changes: ["+ A single-use code, passed through the browser to the agent"],
        metrics: Object.assign({}, m3, { holds: { v: "a single-use code", tone: "amber" } }),
        focus: ["auth", "browser", "agent"],
        scene: (p) => {
          p.ents.priya = priya;
          p.ents.browser = T(browser, [{ text: "code seen here, useless alone", tone: "amber" }]);
          p.flows = [{ route: ["sb", "ba"], kind: "write", label: "code", rate: 0.3 }];
          return p;
        },
      },
      {
        short: "Swap", chapter: "how", title: "Code in, token out, server to server",
        body: ["From its own <b>back end</b>, not the browser, the agent hands the code to the authorisation server. That proves it is the application the code was issued to.", "Back comes a <b>token</b>: read Priya's mail, for a limited time. It never passes through the browser, where it could be read."],
        pair: [{ title: "The code", text: "Goes through the browser. Exposed, but useless alone." }, { title: "The token", text: "Goes straight to the back end. Valuable, so never exposed.", tone: "green" }],
        changes: ["+ A direct line from the agent's back end to the authorisation server", "+ A token, held by the agent", "~ The browser is out of the loop"],
        metrics: Object.assign({}, m3, { holds: { v: "a token for Priya's mail", tone: "green" } }),
        focus: ["agent", "auth", "token"],
        scene: (p) => {
          p.ents.browser = browser;
          p.ents.agent = T(agent, [{ text: "from its back end", tone: "violet" }]);
          p.ents.token = token;
          p.links.as = L("agent", "auth", { heads: "both", label: "server to server" });
          p.flows = [{ route: ["as"], kind: "write", label: "code", back: "write", backLabel: "token", bounce: true, rate: 0.3 }];
          return p;
        },
      },
      {
        short: "Her permissions", chapter: "solution", title: "The mail system applies Priya's permissions",
        body: ["The agent calls the mail system with the token. The mail system sees a request <b>on Priya's behalf</b> and does what it always does: shows what she may see.", "Nothing new had to be built. The agent <b>cannot exceed</b> what Priya could have done by hand."],
        table: { head: ["What the agent got", ""], rows: [["Read Priya's mail", "yes, for a limited time"], ["Priya's password", "no"], ["Anyone else's mailbox", "no"], ["Permission to send", "no"]] },
        changes: ["~ One mailbox opens: Priya's", "~ The mail system decides, not the model"],
        metrics: m6,
        focus: ["agent", "mail", "token"],
        scene: (p) => {
          p.ents.agent = agent;
          p.ents.mail = Object.assign({}, mail, { fill: hers, tags: [{ text: "applies Priya's permissions", tone: "green" }] });
          p.links.am = L("agent", "mail");
          p.flows = [{ route: ["am"], kind: "req", label: "token", back: "res", backLabel: "Priya's mail", bounce: true, rate: 0.3 }];
          return p;
        },
      },
      {
        short: "Three legs", chapter: "insight", title: "Three parties, and what each never sees",
        body: ["Three parties took part: Priya, the agent and the authorisation server. That is why this handover is called <b>three-legged</b>.", "Look at what never moved. The agent never saw her <b>password</b>, and the authorisation server never handed it out: only a code, then a token."],
        table: { head: ["Party", "What it is", "Never"], rows: [["Priya", "whose data it is; the only one who can consent", "has anything hidden from her"], ["The agent", "the one acting on her behalf", "sees her password"], ["Authorisation server", "where she signs in and consents", "hands out her password"]] },
        changes: ["~ The three legs light up: Priya, the agent and the authorisation server"],
        metrics: m6,
        focus: ["priya", "browser", "agent", "auth"],
        scene: (p) => {
          p.ents.mail = Object.assign({}, mail, { fill: hers });
          p.ents.priya = T(priya, [{ text: "the only one who can consent", tone: "blue" }]);
          p.ents.agent = T(agent, [{ text: "never sees: the password", tone: "green" }]);
          p.ents.auth = T(auth, [{ text: "hands out: a code, then a token", tone: "amber" }]);
          for (const k of legs) p.links[k].style = "green";
          p.flows = [];
          return p;
        },
      },
      {
        short: "Ready-made", chapter: "technique", title: "An auth manager runs the handover for you",
        body: ["You do not build this handover by hand for every system. An <b>auth manager</b> and a set of <b>connectors</b> run it for each system you connect.", "The pattern is the same every time. What changes is <b>which system is on the other end</b>: the mail system today, a calendar tomorrow."],
        pair: [{ title: "By hand", text: "Each new system is a bespoke build of a protocol with sharp edges.", tone: "red" }, { title: "Ready-made", text: "The same handover every time. Only the other end changes.", tone: "green" }],
        changes: ["+ An auth manager, with a connector to each system", "+ A calendar: a second system on the other end", "- The product catalogue"],
        metrics: m6,
        focus: ["agent", "mgr", "mail", "calendar"],
        scene: (p) => {
          p.ents.priya = priya; p.ents.agent = agent; p.ents.auth = auth;
          for (const k of legs) delete p.links[k].style;
          delete p.links.as.label;
          delete p.ents.catalogue; delete p.links.ac; delete p.links.am;
          p.ents.mgr = T(mgr, [{ text: "a connector for each system", tone: "green" }]); p.ents.calendar = calendar;
          p.links.gm = L("agent", "mgr");
          p.links.mm = L("mgr", "mail");
          p.links.mc = L("mgr", "calendar");
          p.flows = [
            { route: ["gm", "mm"], kind: "req", back: "res", bounce: true, rate: 0.25 },
            { route: ["gm", "mc"], kind: "req", back: "res", bounce: true, rate: 0.25 },
          ];
          return p;
        },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: [
          "Never give an agent <b>read everyone's mail</b>: the mail system can then no longer apply the user's permissions.",
          "Use the agent's <b>own identity</b> for shared, impersonal data, and <b>the user's</b> whenever the answer depends on who asks.",
          "Priya signs in at the <b>authorisation server</b> and consents. Her password never moves.",
          "A single-use <b>code</b> goes through the browser; the <b>token</b> goes server to server, to the agent's back end.",
          "The mail system applies her permissions, and an <b>auth manager</b> with connectors runs the handover for each system.",
        ],
        metrics: m6,
        frame: "all",
        scene: (p) => {
          p.ents.mgr = mgr;
          p.flows = [{ route: ["gm", "mm"], kind: "req", label: "token", back: "res", backLabel: "Priya's mail", bounce: true, rate: 0.25 }];
          return p;
        },
      },
    ],
  };
})();
