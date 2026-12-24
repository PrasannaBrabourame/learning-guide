/* Walkthrough on the Antigravity & skills tab: a coding agent asked for an ADK 2.0 graph workflow writes
   tidy, outdated 1.x code until seven skill files land where it looks at startup; then a long chat dilutes
   them and stale skills break it again, and the session-start prompt and an update put each right. */
(window.WALKS = window.WALKS || {})["agentbuild-anti"] = (function () {
  const room = { type: "zone", x: -4, y: -6, w: 15, d: 15, label: "the folder you opened", labelAt: "front", tint: "amber" };
  const you = { type: "person", x: -4, y: 11, label: "You", tint: "sand", s: 1.2 };
  const coder = { type: "block", x: 1, y: 3, label: "Coding agent", glyph: "code", tint: "orange", s: 1.35 };
  const code = { type: "doc", x: 8, y: -2, pile: 3, lines: 5, label: "agent.py", tint: "paper", s: 1.3 };
  const keys = { type: "db", x: 14, y: -2, label: "Password and key files", tint: "rose", s: 0.95 };
  const skills = { type: "cells", x: -7, y: -7, n: 7, cols: 7, fill: 0, tint: "green", s: 1.25, label: "~/.agents/skills/" };
  const ctx = { type: "bar", x: -12, y: 2, v: 20, max: 100, ghost: true, w: 1.3, tint: "violet", s: 1.1, label: "Context used" };
  const adk = { type: "block", x: 3, y: -13, label: "Installed ADK", glyph: "ADK", tint: "blue", s: 1.0 };
  const toml = { type: "doc", x: 9, y: 6, lines: 3, label: "pyproject.toml", tint: "paper", s: 1.0 };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const T = (text, tone) => ({ text, tone });
  const G = (n, of) => Array.from({ length: of }, (_, i) => (i < n ? "green" : null));
  return {
    title: "Seven skill files stop the agent writing yesterday's code",
    summary: "Ask a coding agent for an ADK 2.0 graph workflow and watch it write tidy, outdated 1.x code. Then see one setup command fix it with seven skill files, a long chat undo it, and stale skills break it again, with the fix for each.",
    plain: "a coding agent knows general programming well, but not the newest version of the kit you build agents with. Asked for something only the new version can do, it confidently writes the old version, and nothing errors. This walk follows the fix: seven skill files the agent reads at startup, loading only the ones each phase needs, opening every session the same way, and keeping the skills as new as the kit.",
    reallife: "A locum doctor who trained a few years ago. Excellent, confident, and prescribing from the formulary they remember. Hand them this year's formulary on day one, remind them at the start of every shift, and swap the copy when it changes.",
    startby: "Press Next to ask for a graph workflow and watch the tag on agent.py. Arrow keys work too.",
    terms: [
      ["Antigravity", "an IDE where a coding agent edits the files and runs the commands itself; it works with Gemini, Claude and other models"],
      ["IDE", "integrated development environment: a code editor with the tools for running and testing code built in"],
      ["coding agent", "an AI program that reads what you want, writes the code and runs it, going round until it works"],
      ["artifact", "something the agent made that you can open and check: a task list, a plan, a file, a screenshot, a test summary"],
      ["ADK", "the Agent Development Kit, the code library the expense agent is built with"],
      ["ADK 1.x and 2.0", "the older version of the kit, which has no graph routing, and the newer one this project uses"],
      ["API", "a defined way for one program to ask another for something; here, the names and functions a library offers"],
      ["API surface", "the exact set of names and functions one version of a library offers"],
      ["graph workflow", "the agent's steps drawn in advance as boxes and arrows, so the same input always takes the same path"],
      ["skill file", "a structured document of up-to-date reference material that every coding agent on the machine reads at startup"],
      ["agents-cli", "the command-line tool that installs the skill files and runs the build steps"],
      ["agent.py", "the file that holds the expense agent's own code"],
      ["deploy target", "a place the finished agent can be sent to run, away from your laptop"],
      ["credentials", "the keys and passwords that prove who you are to a service"],
      ["terminal", "the text window where you type commands for the computer to run"],
      ["Python", "a popular programming language; the expense agent is written in it"],
      ["compile", "turn code into a form the computer can run; code that compiles can still do the wrong thing"],
      ["routing", "deciding where each expense claim goes next: approved at once, or sent on for review"],
      ["session state", "what the agent keeps between steps, such as a claim that is waiting for a person"],
      ["session", "one working conversation with the coding agent"],
      ["context window", "the fixed amount of text the model can be handed at once; a long chat fills it and dilutes what came first"],
      ["drift", "the agent sliding back to what it remembers instead of what is true now"],
      ["vibecoding", "describing what you want in plain language and letting a coding agent write the code"],
      ["session-start prompt", "the same opening message for every session: which skills to load and which API version to use"],
      ["deprecated", "retired by the library: still recognisable, but no longer accepted"],
      ["pyproject.toml", "the project's settings file, where the exact version of each library is written down"],
      ["pin", "write down one exact version, so every install gets the same release"],
      ["ADK 2.0", "the version of ADK that lets a workflow be drawn as a graph"],
    ],
    metrics: [{ k: "skills", label: "Skill files" }, { k: "writes", label: "What it writes" }, { k: "right", label: "Does what you asked?" }],
    legend: [{ kind: "req", label: "what you ask" }, { kind: "write", label: "code written" }, { kind: "msg", label: "skills read" }, { kind: "bad", label: "blocked, or wrong" }],
    goals: [
      { text: "Why the agent writes the old version and nothing warns you", step: 2 },
      { text: "What one setup command puts where, and who reads it", step: 3 },
      { text: "Load only the skills the phase needs", step: 4 },
      { text: "The session-start pattern, and why it beats debugging drift", step: 6 },
      { text: "Keep the skills as new as the kit, and pin each project", step: 8 },
    ],
    steps: [
      {
        short: "The IDE", chapter: "concept", title: "An editor where the agent does the typing",
        body: ["<b>Antigravity</b> is an IDE that also holds the agent. It edits the files, runs the terminal commands and shows you what it did as <b>artifacts</b>: task lists, plans, files, screenshots, test summaries.", "It works only inside <b>the folder you opened</b>. Anything outside, such as installing a tool for the whole machine or opening a file of keys, waits for your permission."],
        table: { head: ["Feature", "What it means for you"], rows: [["Editor view", "write code yourself, or hand it one function or a whole task"], ["Manager surface", "start several agents and watch them work; each reports back"], ["Refer by name", "“continue from the agent.py you just made” keeps it precise"]] },
        metrics: { skills: "none yet", writes: null, right: null },
        focus: ["coder", "code", "keys"],
        scene: {
          ents: { room, you, coder, code: Object.assign({}, code, { tags: [T("an artifact you can open", "muted")] }), keys: Object.assign({}, keys, { tags: [T("asks you first", "amber")] }) },
          links: { ask: L("you", "coder"), w: L("coder", "code"), out: L("coder", "keys", { style: "off", heads: "end" }) },
          flows: [{ route: ["ask"], kind: "req", rate: 0.3 }, { route: ["w"], kind: "write", rate: 0.45 }, { route: ["out"], kind: "bad", rate: 0.3, fail: 0.55 }],
        },
      },
      {
        short: "Wrong API", chapter: "problem", title: "It writes the old version, and nothing warns you",
        body: ["Ask for an <b>ADK 2.0 graph workflow</b>. Out of the box the agent writes fine general Python, but it does not know the 2.0 graph API. So it writes the <b>1.x style</b> it saw most in training.", "The code compiles and runs. It just cannot do the graph routing or the session state you asked for. Nothing errors, so nothing tells you."],
        pair: [{ title: "Does it compile?", text: "Yes, every time.", tone: "green" }, { title: "Does it do what you asked?", text: "No. Wrong API entirely.", tone: "red" }],
        metrics: { skills: { v: "0 of 7", tone: "red" }, writes: { v: "ADK 1.x", tone: "red" }, right: { v: "no", tone: "red" } },
        focus: ["you", "coder", "code"],
        scene: (p) => {
          delete p.ents.keys; delete p.links.out;
          p.ents.you.tags = [T("an ADK 2.0 graph, please", "violet")];
          p.ents.code = Object.assign({}, code, { state: "hot", tags: [T("ADK 1.x style", "red")] });
          p.flows = [{ route: ["ask"], kind: "req", label: "graph workflow", rate: 0.3 }, { route: ["w"], kind: "write", rate: 0.45 }];
          return p;
        },
      },
      {
        short: "Skills", chapter: "solution", title: "One command, seven skill files",
        body: ["<code>uvx google-agents-cli setup</code> checks your credentials, installs agents-cli, and drops <b>seven skill files</b> into <code>~/.agents/skills/</code>.", "Every supported coding agent on the machine <b>reads that folder at startup</b>. The ADK vocabulary, patterns and project layout are in front of it, so you never explain them again."],
        table: { head: ["Setup step", "What it does"], rows: [["1", "checks your credentials"], ["2", "installs agents-cli for the whole machine"], ["3", "downloads the seven skill files"], ["Then", "<code>agents-cli info</code> should list all seven"]] },
        changes: ["+ Seven skill files, read at startup", "~ agent.py: ADK 1.x → ADK 2.0 graph"],
        metrics: { skills: { v: "7 of 7", tone: "green" }, writes: { v: "ADK 2.0 graph", tone: "green" }, right: { v: "yes", tone: "green" } },
        focus: ["skills", "coder", "code"],
        scene: (p) => {
          delete p.ents.you.tags;
          p.ents.skills = Object.assign({}, skills, { fill: 7, tags: [T("7 files, read at startup", "green")] });
          p.ents.code = Object.assign({}, code, { tags: [T("ADK 2.0 graph", "green")] });
          p.links.sk = L("skills", "coder", { style: "dashed" });
          p.flows = [{ route: ["sk"], kind: "msg", label: "skills", rate: 0.35 }, { route: ["w"], kind: "write", rate: 0.45 }];
          return p;
        },
      },
      {
        short: "By phase", chapter: "technique", title: "Load only what this phase needs",
        body: ["<b>workflow</b> is always active. Name the two or three others the phase needs: <b>adk-code</b> while writing agent.py, eval for the test harness, deploy for moving off your laptop.", "Loading only those keeps the context focused, so advice from one phase does not leak into another: deploy advice into code generation, for instance."],
        table: { head: ["Skill", "Load it when"], rows: [["workflow", "always: the big picture"], ["adk-code", "writing or editing agent.py"], ["scaffold", "starting a project, or adding a deploy target"], ["eval", "building the evaluation"], ["deploy", "moving the agent off your laptop"]] },
        callout: { kind: "tip", text: "The other two, observability and publish, matter once it runs somewhere real and when you share it." },
        metrics: { skills: { v: "2 of 7 loaded", tone: "green" }, writes: { v: "ADK 2.0 graph", tone: "green" }, right: { v: "yes", tone: "green" } },
        focus: ["skills", "coder"],
        scene: (p) => {
          const on = { t: "green", state: "lit" };
          p.ents.skills = Object.assign({}, skills, { fill: [on, on, "slate", "slate", "slate", "slate", "slate"], tags: [T("workflow + adk-code", "green")] });
          p.flows = [{ route: ["sk"], kind: "msg", label: "2 skills", rate: 0.35 }, { route: ["w"], kind: "write", rate: 0.4 }];
          return p;
        },
      },
      {
        short: "Long chat", chapter: "problem", title: "Forty messages later, it slides back",
        body: ["A long session fills the <b>context window</b>, and the skill instructions get diluted. Early on, the agent wrote the 2.0 graph. Forty messages later, in the same session, it quietly goes back to the 1.x style.", "This <b>drift</b> is the most common failure in vibecoding, and it never announces itself."],
        changes: ["~ Context used: 20% → 90%", "~ agent.py: ADK 2.0 graph → back to 1.x"],
        metrics: { skills: { v: "2 of 7 loaded", tone: "green" }, writes: { v: "slid back to 1.x", tone: "amber" }, right: { v: "no", tone: "red" } },
        focus: ["ctx", "coder", "code"],
        scene: (p) => {
          p.ents.ctx = Object.assign({}, ctx, { v: 90, tint: "amber", tags: [T("90%", "amber")] });
          p.ents.code = Object.assign({}, code, { state: "hot", tags: [T("back to 1.x", "amber")] });
          p.links.cx = L("ctx", "coder", { style: "dashed" });
          p.flows = [{ route: ["ask"], kind: "req", label: "message 40", rate: 0.3 }, { route: ["w"], kind: "write", rate: 0.4 }];
          return p;
        },
      },
      {
        short: "Session start", chapter: "solution", title: "Open every session the same way",
        body: ["Start each session with the same <b>session-start prompt</b>: load the adk-code and workflow skills, say this project uses ADK 2.0, and ask for the graph Workflow API, not the 1.x style.", "If it slides back mid-session, send it again; that costs seconds. Naming the <b>API surface</b> up front is far faster than debugging drift spread through several files."],
        pair: [{ title: "Debug the drift", text: "Hunt a wrong pattern copied through several files." }, { title: "Re-anchor", text: "Send the session-start prompt again. Seconds.", tone: "green" }],
        metrics: { skills: { v: "2 of 7 loaded", tone: "green" }, writes: { v: "ADK 2.0 graph", tone: "green" }, right: { v: "yes", tone: "green" } },
        focus: ["you", "coder", "code", "ctx"],
        scene: (p) => {
          p.ents.you.tags = [T("use ADK 2.0, graph API", "violet")];
          p.ents.code = Object.assign({}, code, { tags: [T("ADK 2.0 graph", "green")] });
          p.flows = [{ route: ["ask"], kind: "req", label: "start prompt", rate: 0.3 }, { route: ["w"], kind: "write", rate: 0.4 }];
          return p;
        },
      },
      {
        short: "Stale skills", chapter: "problem", title: "Old skills against a newer ADK",
        body: ["The ADK and its skills change together. Upgrade the installed ADK but not the skills, and the agent writes <b>the right shape with fields the new version dropped</b>.", "It compiles, then fails when it runs, in ways that do not point at the cause. The old skill files describe <b>deprecated</b> patterns the installed version has retired."],
        changes: ["~ Installed ADK: upgraded", "~ Skill files: now older than the ADK", "~ agent.py: 2.0 shape, dropped fields"],
        metrics: { skills: { v: "7, out of date", tone: "amber" }, writes: { v: "2.0, dropped fields", tone: "amber" }, right: { v: "fails when it runs", tone: "red" } },
        focus: ["adk", "skills", "coder", "code"],
        scene: (p) => {
          delete p.ents.you.tags; delete p.links.cx;
          delete p.ents.ctx;
          p.ents.adk = Object.assign({}, adk, { tags: [T("newer version", "blue")] });
          p.ents.skills = Object.assign({}, skills, { fill: 7, tint: "amber", tags: [T("older skills", "amber")] });
          p.ents.code = Object.assign({}, code, { state: "hot", tags: [T("fields that no longer exist", "red")] });
          p.flows = [{ route: ["sk"], kind: "msg", label: "old skills", rate: 0.35 }, { route: ["w"], kind: "write", rate: 0.4 }];
          return p;
        },
      },
      {
        short: "Update, pin", chapter: "solution", title: "Update the skills, restart, pin each project",
        body: ["<code>agents-cli update</code> refreshes the skill files; <code>uv tool upgrade google-agents-cli</code> upgrades the tool as well. Then <b>restart the coding agent</b> so it reads the skills from disk again.", "The skills are global, in your home folder, not tied to any project. So <b>pin google-adk</b> in each project's pyproject.toml. That pin is your only guard against a mismatch."],
        changes: ["~ Skill files: refreshed", "+ google-adk pinned in pyproject.toml", "~ agent.py: correct again"],
        metrics: { skills: { v: "7, current", tone: "green" }, writes: { v: "ADK 2.0 graph", tone: "green" }, right: { v: "yes", tone: "green" } },
        focus: ["skills", "coder", "code", "toml"],
        scene: (p) => {
          p.ents.skills = Object.assign({}, skills, { fill: 7, tags: [T("refreshed", "green")] });
          p.ents.adk.tags = [T("matches the skills", "green")];
          p.ents.code = Object.assign({}, code, { tags: [T("ADK 2.0 graph", "green")] });
          p.ents.toml = Object.assign({}, toml, { tags: [T("google-adk pinned", "green")] });
          p.flows = [{ route: ["sk"], kind: "msg", label: "re-read", rate: 0.35 }, { route: ["w"], kind: "write", rate: 0.4 }];
          return p;
        },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Antigravity's agent types, inside <b>the folder you opened</b>, and shows its work as <b>artifacts</b>.", "Without skills it writes the <b>old API</b>: it compiles, and nothing errors.", "One setup command puts <b>seven skill files</b> where every coding agent reads them at startup; load only what the phase needs.", "Long chats <b>drift</b>: open every session with the same prompt, and send it again when the output slides.", "Update the skills with the ADK, restart, and <b>pin google-adk</b> in each project."],
        metrics: { skills: { v: "7, current", tone: "green" }, writes: { v: "ADK 2.0 graph", tone: "green" }, right: { v: "yes", tone: "green" } },
        frame: "all",
        scene: (p) => { p.flows = [{ route: ["sk"], kind: "msg", rate: 0.3 }, { route: ["ask"], kind: "req", rate: 0.25 }, { route: ["w"], kind: "write", rate: 0.35 }]; return p; },
      },
    ],
  };
})();
