/* Walkthrough on the Gemini Enterprise lab's Provisioning tab: the engine underneath is switched on,
   the app appears, and six people are each given the smallest role that does their job. Most get User,
   one engineer gets Admin, two need neither, and Admin handed out to fix a login is the classic mistake. */
(window.WALKS = window.WALKS || {})["gemini-provision"] = (function () {
  const api = { type: "chip", x: -6.5, y: 3.5, s: 1.4, glyph: "API", tint: "slate", label: "Discovery Engine API" };
  const app = { type: "block", x: 0, y: -1, s: 1.3, glyph: "ask", tint: "orange", label: "The app" };
  const eng = { type: "person", x: -13, y: 8, s: 1.3, tint: "blue", label: "Engineer" };
  const roles = { type: "layers", x: -4, y: -12, s: 1.05, items: [{ text: "Admin: a handful", tint: "rose", tone: "red" }, { text: "User: every employee", tint: "green", tone: "green" }], h: 8, taper: 0.45, label: "Two roles" };
  const sales = { type: "person", x: 2, y: 14, s: 1.25, tint: "sand", label: "Salesperson" };
  const exec = { type: "person", x: 8, y: 11, s: 1.25, tint: "sand", label: "Executive" };
  const temp = { type: "person", x: 14, y: 8, s: 1.25, tint: "sand", label: "Contractor" };
  const m365 = { type: "db", x: 8, y: -9, s: 1.1, tint: "violet", label: "Microsoft 365" };
  const reviewer = { type: "person", x: 17, y: -2, s: 1.25, tint: "teal", label: "Security reviewer" };
  const logs = { type: "doc", x: 21, y: -6, s: 1.1, pile: 2, lines: 4, label: "Audit logs" };
  const job = { type: "block", x: -13, y: -4, s: 0.95, glyph: "job", tint: "slate", label: "Nightly script" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const T = (text, tone) => ({ text, tone });
  return {
    title: "One switch, then the smallest key for each person",
    summary: "The engine under Gemini Enterprise is switched on, then six people each get the smallest role that does their job: User for most, Admin for the one engineer, and neither for a reviewer and a script.",
    plain: "before anyone can use the assistant, one service has to be switched on: the Discovery Engine API, the engine underneath it. Then come two roles with similar names and very different powers. User lets a person open the app and ask things. Admin lets a person decide what the whole company can search. This walk switches the engine on and hands six people the right key.",
    reallife: "Keys in an office. Almost everyone needs the key to the front door. Only one or two people need the key to the room where the locks are changed, and the cleaning robot needs a key to one cupboard, not to the building.",
    startby: "Press Next to switch the engine on. Then watch each person step into the zone for the role they are given, and the counts above. Arrow keys work too.",
    terms: [
      ["API", "a defined way for one system to ask another for something; an API call is one such request"],
      ["Discovery Engine API", "the engine underneath Gemini Enterprise's search and agents; until it is switched on there is no app to set up"],
      ["enable", "switch a cloud service on for a project, so it can be used and set up"],
      ["IAM role", "a named bundle of permissions you grant to somebody; IAM is the cloud's permissions system"],
      ["Discovery Engine User", "the role for every employee who uses the app: open it and ask things, nothing more"],
      ["Discovery Engine Admin", "the role for the few who set it up: create data connectors, set up the interface and agentic actions"],
      ["data connector", "a link that makes another system's content searchable by everyone who uses the app"],
      ["data source", "a system whose content the assistant can search, such as a wiki or Microsoft 365"],
      ["agentic actions", "things the assistant can do in other systems for a person, such as drafting an email"],
      ["Microsoft 365", "Microsoft's office suite for companies: Outlook, SharePoint, OneDrive and the rest"],
      ["audit logs", "the record of who did what and when, which a security reviewer reads"],
      ["Cloud Logging", "Google Cloud's service for storing and reading logs; access to it is granted separately"],
      ["service account", "a login used by a program rather than a person"],
    ],
    metrics: [{ k: "engine", label: "Engine" }, { k: "user", label: "Given User" }, { k: "admin", label: "Given Admin" }, { k: "none", label: "Given neither" }],
    legend: [{ kind: "req", label: "a question" }, { kind: "res", label: "an answer" }, { kind: "write", label: "a change to the set-up" }, { kind: "bad", label: "power that should not be there" }],
    goals: [
      { text: "Why one switch blocks everything, and proves little", step: 2 },
      { text: "The two roles, and what each one lets a person do", step: 3 },
      { text: "Who gets User, and who gets Admin", step: 5 },
      { text: "Why Admin must never fix a login", step: 6 },
      { text: "Who needs neither role", step: 8 },
    ],
    steps: [
      {
        short: "Switched off", chapter: "problem", title: "Nothing to set up yet",
        body: ["The engineer opens the project to set up the assistant, and there is nothing to configure. Its search and its agents run on the <b>Discovery Engine API</b>, the engine underneath.", "That engine is <b>switched off</b>. Until it is on, there is no app at all."],
        callout: { kind: "idea", text: "Gemini Enterprise is built on top of this one service. No engine, no app." },
        metrics: { engine: { v: "off", tone: "red" }, user: "0", admin: "0", none: "0" },
        focus: ["api", "app", "eng"],
        scene: {
          ents: { api: Object.assign({}, api, { state: "dim", tags: [T("switched off", "red")] }), app: Object.assign({}, app, { state: "dim", tags: [T("nothing to configure", "muted")] }), eng },
          links: { e: L("eng", "api", { style: "dashed" }), a: L("api", "app", { style: "off" }) },
          flows: [],
        },
      },
      {
        short: "Switch on", chapter: "how", title: "Two minutes, and it blocks everything",
        body: ["The engineer <b>enables the API</b>. It takes about two minutes, and the app appears, ready to be set up.", "Nothing else could start until it was done, so it is a <b>blocker</b>. It is also a poor <b>measure of progress</b>: the switch is on, and nothing is built yet."],
        callout: { kind: "warn", text: "\"The API is on\" says almost nothing about how far along the project is." },
        changes: ["+ Discovery Engine API enabled", "+ The app, empty, ready to set up"],
        metrics: { engine: { v: "on", tone: "green" }, user: "0", admin: "0", none: "0" },
        focus: ["api", "app", "eng"],
        scene: (s) => {
          s.ents.api = Object.assign({}, api, { state: "lit", tags: [T("on", "green")] });
          s.ents.app = Object.assign({}, app, { tags: [T("ready to set up", "green")] });
          s.links.e = L("eng", "api"); s.links.a = L("api", "app");
          s.flows = [{ route: ["e"], kind: "write", label: "enable", rate: 0.35 }, { route: ["a"], kind: "msg", rate: 0.6 }];
          return s;
        },
      },
      {
        short: "Two roles", chapter: "concept", title: "Two roles that sound alike",
        body: ["Now the permissions, and the names do you no favours. <b>Admin</b> decides what the system can see and do. <b>User</b> opens the app and asks things, and that is the whole role.", "Picture it as a pyramid: a small top layer of Admins, a wide base of Users. Most of the work is getting people into the right layer."],
        table: { head: ["Role", "Who gets it", "What it lets them do"], rows: [["Discovery Engine Admin", "the deployment engineer, very few others", "create data connectors, set up the interface and agentic actions"], ["Discovery Engine User", "every employee who uses the app", "open it and ask things"]] },
        metrics: { engine: { v: "on", tone: "green" }, user: "0", admin: "0", none: "0" },
        focus: ["roles", "app"],
        scene: (s) => {
          s.ents.roles = roles;
          s.ents.api.tags = []; s.ents.app.tags = [];
          s.flows = [];
          return s;
        },
      },
      {
        short: "User", chapter: "technique", title: "User for nearly everyone",
        body: ["A salesperson who wants to search the product wiki gets <b>User</b>. So does the executive who only wants the adoption dashboard: seniority is not a technical need.", "So does the contractor on a three-month project. What they can see comes from the <b>data-source permissions</b>, not from this role. It is the role you grant in bulk."],
        table: { head: ["Person", "Role", "Why"], rows: [["Salesperson", "User", "search and ask, nothing more"], ["Executive", "User", "reading usage needs no power over connectors"], ["Contractor", "User", "what they see comes from the source's permissions"]] },
        changes: ["+ Three people given User"],
        metrics: { engine: { v: "on", tone: "green" }, user: { v: "3", tone: "green" }, admin: "0", none: "0" },
        focus: ["sales", "exec", "temp", "app"],
        scene: (s) => {
          s.ents.sales = Object.assign({}, sales, { tags: [T("User", "green")] });
          s.ents.exec = Object.assign({}, exec, { tags: [T("User", "green")] });
          s.ents.temp = Object.assign({}, temp, { tags: [T("User", "green")] });
          s.links.u1 = L("sales", "app"); s.links.u2 = L("exec", "app"); s.links.u3 = L("temp", "app");
          s.flows = [{ route: ["u1"], kind: "req", back: "res", bounce: true, rate: 0.4 }, { route: ["u2"], kind: "req", back: "res", bounce: true, rate: 0.3 }, { route: ["u3"], kind: "req", back: "res", bounce: true, rate: 0.35 }];
          return s;
        },
      },
      {
        short: "Admin", chapter: "technique", title: "Admin for the one who builds it",
        body: ["The engineer setting up the <b>Microsoft 365 connector</b> is the one case where Admin is right. Creating connectors, setting up the interface and agentic actions all live in the <b>Admin</b> role.", "With User they could not create the connector, which is the entire job."],
        callout: { kind: "idea", text: "A data connector is a decision about what the whole company can suddenly search." },
        changes: ["+ The engineer given Admin", "+ A Microsoft 365 connector"],
        metrics: { engine: { v: "on", tone: "green" }, user: { v: "3", tone: "green" }, admin: { v: "1", tone: "amber" }, none: "0" },
        focus: ["eng", "app", "m365", "api"],
        scene: (s) => {
          s.ents.eng = Object.assign({}, eng, { tags: [T("Admin", "red")] });
          s.ents.m365 = Object.assign({}, m365, { tags: [T("new connector", "violet")] });
          s.links.c = L("m365", "app");
          s.links.e = L("eng", "app", { via: [["app", "eng"]] });
          s.flows = [{ route: ["e"], kind: "write", label: "set up", rate: 0.35 }, { route: ["c"], kind: "msg", rate: 0.5 }];
          return s;
        },
      },
      {
        short: "Wrong key", chapter: "problem", title: "Admin, handed out to fix a login",
        body: ["The salesperson cannot get in, and someone grants <b>Admin</b> to make the problem go away. It works, and it hands over far more than a login.", "They can now connect any data source, which means they decide what the <b>whole company</b> can search."],
        callout: { kind: "warn", text: "Fix a login with User. Admin is about connectors and set-up, not about getting in." },
        changes: ["~ Salesperson: User → Admin", "+ Power to connect any source, for everyone"],
        metrics: { engine: { v: "on", tone: "green" }, user: { v: "2", tone: "amber" }, admin: { v: "2", tone: "red" }, none: "0" },
        focus: ["sales", "app", "m365"],
        scene: (s) => {
          s.ents.sales = Object.assign({}, sales, { state: "hot", tags: [T("Admin, to fix a login", "red")] });
          s.ents.m365.tags = [T("any source they like", "red")];
          s.links.u1 = L("sales", "app", { style: "red" });
          s.flows = [{ route: ["u1"], kind: "bad", rate: 0.45 }, { route: ["c"], kind: "msg", rate: 0.5 }];
          return s;
        },
      },
      {
        short: "Logs", chapter: "technique", title: "The reviewer needs logs, not a role",
        body: ["The salesperson goes back to User. Next, a <b>security reviewer</b> who needs to read the audit logs. Neither app role gives them the logs: log access is granted separately in <b>Cloud Logging</b>.", "Admin would be precisely backwards. It does not open the logs, and it does let them change the system they are auditing."],
        callout: { kind: "tip", text: "Don't reach for an app role to solve a logging problem." },
        changes: ["~ Salesperson: Admin → User", "+ Reviewer: log access only, in Cloud Logging"],
        metrics: { engine: { v: "on", tone: "green" }, user: { v: "3", tone: "green" }, admin: { v: "1", tone: "green" }, none: { v: "1", tone: "green" } },
        focus: ["reviewer", "logs"],
        scene: (s) => {
          s.ents.sales = Object.assign({}, sales, { tags: [T("User", "green")] });
          s.ents.m365.tags = [];
          s.links.u1 = L("sales", "app");
          s.ents.reviewer = Object.assign({}, reviewer, { tags: [T("neither role", "blue")] });
          s.ents.logs = Object.assign({}, logs, { tags: [T("Cloud Logging", "blue")] });
          s.links.r = L("reviewer", "logs");
          s.flows = [{ route: ["r"], kind: "msg", label: "read", rate: 0.35 }, { route: ["u2"], kind: "req", back: "res", bounce: true, rate: 0.3 }];
          return s;
        },
      },
      {
        short: "Script", chapter: "technique", title: "A script is not a person",
        body: ["Last, the nightly reporting script. It signs in as a <b>service account</b>, and it gets a <b>narrow permission</b> for exactly the API it calls.", "Not User: that role is built around a person opening an app, and it outlives the script. Not Admin: an unattended script that can create connectors."],
        pair: [{ title: "Right", text: "One narrow permission, for the one API the script calls.", tone: "green" }, { title: "Wrong", text: "Admin on a script. This is the shape of most real incidents." }],
        changes: ["+ Script: one narrow permission, as a service account"],
        metrics: { engine: { v: "on", tone: "green" }, user: { v: "3", tone: "green" }, admin: { v: "1", tone: "green" }, none: { v: "2", tone: "green" } },
        focus: ["job", "api"],
        scene: (s) => {
          s.ents.reviewer.tags = []; s.ents.logs.tags = [];
          s.ents.job = Object.assign({}, job, { tags: [T("one API only", "blue")] });
          s.links.j = L("job", "api", { style: "dashed" });
          s.flows = [{ route: ["j"], kind: "req", back: "res", bounce: true, rate: 0.35 }, { route: ["u2"], kind: "req", back: "res", bounce: true, rate: 0.3 }];
          return s;
        },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["The <b>Discovery Engine API</b> is the engine underneath. Two minutes to switch on, and nothing starts without it.", "A switch that is on is a poor <b>measure of progress</b>.", "<b>User</b> for every employee: open the app and ask. What they see comes from each source's permissions.", "<b>Admin</b> for the handful who build it: connectors, interface, agentic actions. Never Admin to fix a login.", "<b>Neither</b> for logs (Cloud Logging) or a script (one narrow permission)."],
        metrics: { engine: { v: "on", tone: "green" }, user: { v: "3", tone: "green" }, admin: { v: "1", tone: "green" }, none: { v: "2", tone: "green" } },
        frame: "all",
        scene: (s) => {
          for (const k of ["reviewer", "logs", "job", "m365", "api", "app"]) s.ents[k].tags = [];
          s.flows = [{ route: ["u2"], kind: "req", back: "res", bounce: true, rate: 0.3 }, { route: ["c"], kind: "msg", rate: 0.4 }];
          return s;
        },
      },
    ],
  };
})();
