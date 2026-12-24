/* Walkthrough on day four's The perimeter tab: a valid role that works from anywhere, a service perimeter
   with one gate for the VPN, a country-wide access level that quietly undoes it, an egress pass for actions,
   head-office rules that refuse an unapproved connector, your own key on the copied data, and a logbook that
   is mostly off until you switch it on. Drawn by assets/walk.js. */
(window.WALKS = window.WALKS || {})["fde4-fperim"] = (function () {
  const K = 0.85, at = (sx, sy) => ({ x: K * (sy + sx / 2), y: K * (sy - sx / 2) }); /* place by screen position: across, down */
  const app = Object.assign({ type: "block", label: "The app", glyph: "APP", tint: "orange", s: 1.25 }, at(0, -2.5));
  const vpn = Object.assign({ type: "person", label: "On the VPN", tint: "teal", s: 1.3 }, at(-25, -9));
  const home = Object.assign({ type: "person", label: "At home", tint: "sand", s: 1.3 }, at(-28, 1.5));
  const hotel = Object.assign({ type: "person", label: "In a hotel abroad", tint: "sand", s: 1.3 }, at(-24, 11));
  const build = Object.assign({ type: "rack", n: 2, label: "Build server", tint: "slate", s: 1.1 }, at(-13.5, 10.5));
  const perim = { type: "zone", x: -7, y: -7, w: 14, d: 14, label: "Service perimeter", labelAt: "back", tint: "teal" };
  const gate = Object.assign({ type: "block", label: "Ingress: VPN only", glyph: "VPN", tint: "teal", s: 1.0 }, at(-17.5, 0));
  const lvl = Object.assign({ type: "doc", lines: 3, s: 1.2, label: "Access level: whole country", tint: "paper" }, at(-17, -9));
  const egr = Object.assign({ type: "block", label: "Egress: mail action", glyph: "OUT", tint: "teal", s: 1.0 }, at(17.5, 0));
  const mail = Object.assign({ type: "block", label: "Mail service", glyph: "MAIL", tint: "blue", s: 1.05 }, at(25, -5));
  const web = Object.assign({ type: "block", label: "Public web search", glyph: "WEB", tint: "slate", s: 1.05 }, at(24, 7));
  const org = Object.assign({ type: "layers", s: 0.8, items: [{ text: "Organisation: rules set here", tint: "violet" }, { text: "Folder", tint: "violet" }, { text: "Project", tint: "violet" }, { text: "Connector", tint: "violet" }] }, at(-12, -16));
  const admin = Object.assign({ type: "person", label: "App admin, full rights", tint: "sand", s: 1.3 }, at(5, -15));
  const tool = Object.assign({ type: "block", label: "mcp.example.com", glyph: "TOOL", tint: "rose", s: 1.0 }, at(18, -13));
  const chat = Object.assign({ type: "block", label: "Chat connector", glyph: "LINK", tint: "teal", s: 0.95 }, at(7.5, -4));
  const store = Object.assign({ type: "db", label: "Copied store", tint: "violet", s: 1.15 }, at(7, 3));
  const key = Object.assign({ type: "block", label: "Your key", glyph: "KEY", tint: "amber", s: 1.0 }, at(10.5, -8));
  const old = Object.assign({ type: "db", label: "Store made before the key", tint: "slate", s: 1.0 }, at(-5, 5));
  const sec = Object.assign({ type: "person", label: "Security team", tint: "sand", s: 1.3, tags: [{ text: "who emailed whom?", tone: "blue" }] }, at(-9, 19));
  const log = (label, sx, sy, on) => Object.assign({ type: "doc", lines: 4, s: 1.2, label, tint: on ? "green" : "paper" }, at(sx, sy));
  const mask = Object.assign({ type: "block", label: "Masking job", glyph: "MASK", tint: "green", s: 1.0 }, at(19, 11));
  const lake = Object.assign({ type: "db", label: "Data lake", tint: "blue", s: 1.1 }, at(26, 14));
  const L = (from, to, extra) => Object.assign({ from, to, heads: "end" }, extra);
  const ok = (route, label) => ({ route, kind: "req", label, rate: 0.3 });
  const no = (route, label) => ({ route, kind: "bad", label, rate: 0.3, fail: 0.9 });
  const tag = (e, text, tone) => Object.assign({}, e, { tags: [{ text, tone }] });
  return {
    title: "The perimeter: a fence, head-office rules, your own key and a logbook",
    summary: "Four controls sit outside the model. Watch a fence turn away everyone but the VPN, a well-meant pass undo it, actions get an exit pass, head office refuse an admin's new connector, your own key go on the copies, and the logbook switch on.",
    plain: "a valid role says who you are, never where you are. A service perimeter adds where: only the company network gets in, and nothing leaves unless a rule says so. Org policies from head office stop an admin creating a connector nobody approved. Your own key locks the copies the app keeps. And the logs, mostly off at the start, record who did what.",
    reallife: "A company site. A fence with one staffed gate lets in only vans on the company list. Head office says which suppliers any branch may sign with, and no branch manager can overrule it. Your own padlock goes on the storeroom where copies are kept. And the visitor book is the only record kept until someone switches on the cameras.",
    startby: "Press Next and count who reaches the app as the fence goes up. Arrow keys work too.",
    terms: [
      ["IAM", "identity and access management: the cloud's permission system, which decides who holds which role"],
      ["role", "a named set of permissions given to a person or a machine"],
      ["VPN", "virtual private network: the company's private network, reached from outside through an encrypted tunnel"],
      ["VPN range", "the addresses the company's private network uses"],
      ["build server", "a machine that builds and tests software automatically"],
      ["project", "the cloud's unit that holds an app, its data and its bills"],
      ["VPC Service Controls", "the cloud service that draws a perimeter round projects and controls what crosses it"],
      ["service perimeter", "a boundary round projects that decides which people, from which networks and places, may reach the services inside, and what may leave"],
      ["ingress rule", "who may come into the perimeter, from where, to do what"],
      ["egress rule", "what inside the perimeter may reach what outside"],
      ["geo-fence", "a rule that admits or refuses by where the request comes from"],
      ["access level", "a named condition, such as an address range or a country, that rules can use"],
      ["top-level access level", "an access level attached to the whole perimeter; it overrides the ingress rules"],
      ["action", "an agent writing out to another system, such as sending an email or creating a ticket"],
      ["grounding", "basing an answer on sources fetched for it, here a public web search"],
      ["connector", "the link that lets the app read a source such as mail, the drive or a ticket tracker"],
      ["org policy", "a rule set by head office at the top of the cloud's hierarchy and inherited by everything below"],
      ["inherited", "set once above and applied to every folder and project beneath"],
      ["tool server", "a server that offers an agent tools; a custom one is built by the customer"],
      ["mcp.example.com", "the web address of the custom tool server in this story"],
      ["retroactive", "applying to things that already exist; these rules do not"],
      ["encrypt", "scramble data so only a holder of the key can read it"],
      ["customer-managed key", "an encryption key the customer creates and controls; the provider locks the stored copy with it"],
      ["data store", "the app's unit of connected data; one connector, one store"],
      ["access token", "a short-lived pass a system shows to prove it may call another"],
      ["indexed content", "the searchable copy made when a source is ingested"],
      ["service agent", "the account the provider creates for the app's engine to run as"],
      ["federation", "asking the source live at question time; nothing is copied"],
      ["ingest", "copy a source's documents into the app ahead of time"],
      ["rotation", "replacing the key material on a schedule"],
      ["third-party connector", "a connector to a source outside the provider's own suite"],
      ["single-region key", "a key kept in one region rather than spread over several"],
      ["admin activity log", "the record of who configured what; always on"],
      ["data access log", "the record of who read which data or settings; off by default"],
      ["user prompt log", "the app's own record of what users asked and what agents did; off by default"],
      ["Model Armor", "the screening service that reads prompts and replies for attacks and sensitive data"],
      ["verdict log", "Model Armor's own record of each decision: which filter, how severe, prompt or reply"],
      ["retention", "how long a log is kept before it is deleted"],
      ["sink", "a route that copies logs to cheaper storage for longer keeping"],
      ["data lake", "a central store where a company pools data for analysts"],
      ["masking job", "a step that hides sensitive values, such as card numbers, before data moves on"],
      ["sensitive data", "personal or secret details, such as card numbers"],
    ],
    metrics: [{ k: "in", label: "Reaching the app" }, { k: "logs", label: "Logs switched on" }],
    legend: [{ kind: "req", label: "a request let through" }, { kind: "bad", label: "a request refused" }, { kind: "write", label: "a record being kept" }],
    goals: [
      { text: "Why a valid role alone lets anyone in, and what a perimeter adds", step: 2 },
      { text: "The one setting that quietly undoes the fence", step: 3 },
      { text: "How head office stops a connector nobody approved", step: 5 },
      { text: "When your own key matters, and the order to set it up", step: 6 },
      { text: "Which logs to switch on, and why to mask them", step: 8 },
    ],
    steps: [
      {
        short: "No fence", chapter: "problem", title: "A valid role works from anywhere",
        body: ["The app's web address is public. Four requests arrive: an employee on the <b>VPN</b>, one at home, one in a hotel abroad, and a build server in an unrelated project that holds a valid <b>role</b>.", "All four get in. <b>IAM</b> answers who you are, never where you are. The customer wants the app reachable only from the company network."],
        metrics: { in: { v: "4 of 4", tone: "red" }, logs: "–" },
        scene: {
          ents: { app, vpn, home, hotel, build },
          links: { v: L("vpn", "app"), h: L("home", "app"), o: L("hotel", "app"), b: L("build", "app") },
          flows: [ok(["v"]), ok(["h"]), ok(["o"]), ok(["b"])],
        },
      },
      {
        short: "The fence", chapter: "concept", title: "A perimeter with one gate: the VPN",
        body: ["<b>VPC Service Controls</b> draws a <b>service perimeter</b> round the project. Its one goal is to stop data being carried out to where it should not go, after IAM and everything else has passed.", "An <b>ingress rule</b> lets in only the VPN's addresses, at no extra charge. The employee in the hotel, fully allowed and on a managed laptop, sees <em>something went wrong</em>. Only the logs say the perimeter blocked it."],
        callout: { kind: "idea", text: "This is the geo-fence. However allowed the person is, the place decides." },
        changes: ["+ A perimeter round the project", "+ An ingress rule: VPN addresses only", "- Home, hotel and build server"],
        metrics: { in: { v: "1 of 4", tone: "green" }, logs: "–" },
        focus: ["gate", "app", "vpn", "home", "hotel"],
        scene: (s) => {
          s.ents.perim = perim; s.ents.gate = gate;
          s.ents.hotel = tag(hotel, "sees: something went wrong", "red");
          s.links = { v: L("vpn", "gate"), h: L("home", "gate"), o: L("hotel", "gate"), b: L("build", "gate"), g: L("gate", "app") };
          s.flows = [ok(["v", "g"]), no(["h"]), no(["o"]), no(["b"])];
          return s;
        },
      },
      {
        short: "Override", chapter: "tradeoff", title: "A country-wide pass undoes the gate",
        body: ["Someone adds a <b>top-level access level</b> to the perimeter: anyone in the country may come in. It reads like extra security.", "It <b>takes precedence over the ingress rules</b>. The employee at home on a public network in the same country now walks in, and the VPN rule is moot. A top-level access level is not recommended."],
        changes: ["+ A top-level access level: the whole country", "~ At home: let in"],
        metrics: { in: { v: "2 of 4", tone: "red" }, logs: "–" },
        focus: ["lvl", "gate", "home"],
        scene: (s) => {
          s.ents.lvl = tag(lvl, "overrides the VPN rule", "red");
          s.ents.home = tag(home, "same country", "amber");
          s.flows = [ok(["v", "g"]), ok(["h", "g"]), no(["o"]), no(["b"])];
          return s;
        },
      },
      {
        short: "Ways out", chapter: "how", title: "Exits need a pass of their own",
        body: ["The perimeter also blocks <b>actions</b> and data stores that leave the project, such as sending an email or creating a ticket. Each action needs its own allow on the <b>egress rule</b>.", "One path no perimeter can block: the app <b>grounding</b> an answer on public web search. And the fence can go up after the app exists: build the house first, put up the fence later."],
        changes: ["- The country-wide access level", "+ An egress rule for the mail action"],
        metrics: { in: { v: "1 of 4", tone: "green" }, logs: "–" },
        focus: ["app", "egr", "mail", "web"],
        scene: (s) => {
          delete s.ents.lvl; s.ents.home = home; s.ents.hotel = hotel;
          s.ents.egr = egr; s.ents.mail = mail; s.ents.web = tag(web, "passes any perimeter", "amber");
          s.links.e = L("app", "egr"); s.links.m = L("egr", "mail"); s.links.w = L("app", "web", { heads: "both" });
          s.flows = [ok(["v", "g"]), no(["h"]), { route: ["e", "m"], kind: "msg", label: "email", rate: 0.35 }, { route: ["w"], kind: "req", back: "res", bounce: true, rate: 0.3 }];
          return s;
        },
      },
      {
        short: "Head office", chapter: "technique", title: "Head-office rules for new connectors",
        body: ["An app admin could carry data out by creating a <b>connector</b> nobody approved. Three <b>org policies</b>, set from above and inherited from organisation to folder to project, refuse it, even for an admin with full project rights.", "The admin tries to add a custom <b>tool server</b>: refused, because that rule is on in every project by default. The chat connector made last month stays. The rules apply at creation and are not <b>retroactive</b>."],
        table: { head: ["Org policy", "On by default"], rows: [["Allowed data sources", "inside a perimeter"], ["Disable custom tool-server connectors", "in every project"], ["Allowed egress domains", "inside a perimeter"]] },
        metrics: { in: "1 of 4", logs: "–" },
        focus: ["org", "admin", "tool", "chat"],
        scene: (s) => {
          for (const k of ["egr", "mail", "web", "build"]) delete s.ents[k];
          s.ents.org = org; s.ents.admin = admin; s.ents.tool = tag(tool, "refused: rule on by default", "red"); s.ents.chat = tag(chat, "made last month: stays", "green");
          s.links = { v: L("vpn", "gate"), h: L("home", "gate"), g: L("gate", "app"), r: L("org", "admin", { style: "dashed" }), t: L("admin", "tool") };
          s.flows = [ok(["v", "g"]), no(["h"]), no(["t"], "new connector"), { route: ["r"], kind: "msg", rate: 0.25 }];
          return s;
        },
      },
      {
        short: "Your key", chapter: "how", title: "Your own key on the copies",
        body: ["The provider already encrypts everything it stores, and every hop in transit. A <b>customer-managed key</b> lets the customer hold the key to what is stored: access tokens, indexed content, permissions for actions, and prompts and replies kept 60 days.", "The order cannot be undone. A <b>data store</b> made before the key was registered can never be protected. Under federation the data stays at the source; your key matters when you <b>ingest</b> a copy."],
        table: { head: ["Order", "Step"], rows: [["1", "Register the key in project settings"], ["2", "Choose it when the data store is created"], ["3", "Assign the store to the app"], ["4", "Let the service agent encrypt and decrypt"]] },
        callout: { kind: "warn", text: "US or EU locations only, never global. The key on a store cannot be changed later. Rotating it breaks a third-party connector on a single-region key." },
        metrics: { in: "1 of 4", logs: "–" },
        focus: ["key", "store", "old", "app"],
        scene: (s) => {
          for (const k of ["org", "admin", "tool", "chat"]) delete s.ents[k]; delete s.links.r; delete s.links.t;
          s.ents.key = key; s.ents.store = tag(store, "under your key", "green"); s.ents.old = Object.assign(tag(old, "never protected", "red"), { state: "dim" });
          s.ents.app = tag(app, "agent may use the key", "amber");
          s.links.k = L("key", "store", { style: "dashed" }); s.links.a = L("app", "store", { heads: "both" }); s.links.x = L("app", "old", { heads: "both", style: "dashed" });
          s.flows = [ok(["v", "g"]), no(["h"]), { route: ["k"], kind: "write", rate: 0.25 }, { route: ["a"], kind: "req", back: "res", bounce: true, rate: 0.3 }];
          return s;
        },
      },
      {
        short: "Logs off", chapter: "problem", title: "Four logbooks, and only one is on",
        body: ["Security asks: which user sent an email through an agent, and to whom? Of four kinds of log, only the <b>admin activity</b> log is on. It records who configured what, and cannot be switched off.", "The <b>data access</b> log, the <b>user prompt</b> log and Model Armor's <b>verdict log</b> are all off by default. The email left no record the customer can read."],
        changes: ["+ Four logs: one on, three off"],
        metrics: { in: "1 of 4", logs: { v: "1 of 4", tone: "red" } },
        focus: ["sec", "l1", "l3", "l4"],
        scene: (s) => {
          s.ents.app = app; s.ents.store = store; delete s.ents.key; delete s.ents.old; delete s.links.k; delete s.links.x;
          s.ents.sec = sec;
          s.ents.l1 = Object.assign(log("Admin activity", -4, 13, true), { tags: [{ text: "always on", tone: "green" }] });
          s.ents.l2 = Object.assign(log("Data access", 2, 16, false), { tags: [{ text: "off", tone: "muted" }] });
          s.ents.l3 = Object.assign(log("User prompts", 8, 13, false), { tags: [{ text: "off: no record", tone: "red" }] });
          s.ents.l4 = Object.assign(log("Model Armor verdicts", 14, 16, false), { tags: [{ text: "off", tone: "muted" }] });
          s.links.q = L("sec", "l3", { style: "dashed" });
          s.flows = [ok(["v", "g"]), { route: ["q"], kind: "bad", label: "question", rate: 0.3, fail: 0.9 }];
          return s;
        },
      },
      {
        short: "Logbook", chapter: "solution", title: "Switch them on, keep them, mask them",
        body: ["Switch the three on. The user prompt log records each agent action: the agent's name, the action and its arguments, such as subject, body and recipients. Choose its <b>retention</b>, 30, 60 or 90 days, priced to match.", "For longer, <b>sink</b> a copy to cheaper storage. Sensitive data is not filtered out of these logs, so if they flow into a central <b>data lake</b>, a <b>masking job</b> must strip it first."],
        table: { head: ["Question", "Answered by"], rows: [["Who changed the sign-in set-up on Tuesday?", "admin activity log"], ["Who read the data-store settings last week?", "data access log"], ["Who emailed whom through an agent?", "user prompt log"], ["Why was that prompt blocked?", "Model Armor's verdict log"]] },
        changes: ["~ Three logs switched on", "+ A sink, through a masking job, to the data lake"],
        metrics: { in: "1 of 4", logs: { v: "4 of 4", tone: "green" } },
        focus: ["l3", "mask", "lake"],
        scene: (s) => {
          s.ents.sec = tag(sec, "who emailed whom: found", "green");
          s.ents.l2 = log("Data access", 2, 16, true);
          s.ents.l3 = Object.assign(log("User prompts", 8, 13, true), { tags: [{ text: "kept 30, 60 or 90 days", tone: "green" }] });
          s.ents.l4 = log("Model Armor verdicts", 14, 16, true);
          s.ents.mask = mask; s.ents.lake = tag(lake, "card numbers hidden", "green");
          s.links.s = L("l3", "mask"); s.links.d = L("mask", "lake");
          s.flows = [ok(["v", "g"]), { route: ["q"], kind: "req", back: "res", bounce: true, rate: 0.3 }, { route: ["s", "d"], kind: "write", label: "sink", rate: 0.3 }];
          return s;
        },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["<b>IAM</b> says who; a <b>service perimeter</b> adds where. An ingress rule for the VPN keeps everyone else out, even the right person in the wrong place.", "A <b>top-level access level</b> overrides the ingress rules. Leave it off.", "<b>Actions</b> leave only through an egress rule. Web grounding passes any fence. Build the house first, fence it later.", "<b>Org policies</b> from head office refuse a connector nobody approved, from creation on.", "<b>Your own key</b> protects the copies: register it before the store exists. Switch on three of the four <b>logs</b>, and mask them before the data lake."],
        metrics: { in: "1 of 4", logs: "4 of 4" },
        frame: "all",
        scene: {
          ents: { perim, gate, vpn, home, hotel, app, egr, mail, store, key, l3: log("User prompts", 8, 13, true), mask, lake },
          links: { v: L("vpn", "gate"), h: L("home", "gate"), o: L("hotel", "gate"), g: L("gate", "app"), e: L("app", "egr"), m: L("egr", "mail"), k: L("key", "store", { style: "dashed" }), a: L("app", "store", { heads: "both" }), s: L("l3", "mask"), d: L("mask", "lake") },
          flows: [ok(["v", "g"]), no(["h"]), no(["o"]), { route: ["e", "m"], kind: "msg", rate: 0.3 }, { route: ["k"], kind: "write", rate: 0.25 }, { route: ["s", "d"], kind: "write", rate: 0.3 }],
        },
      },
    ],
  };
})();
