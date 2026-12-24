/* Walkthrough on day two's "Skills and the registry" tab: an incident-review skill is written as a folder,
   fails silently because its name and folder differ, gets a description that makes agents choose it, loses
   the lines the model already knows, and is published to the company registry as frozen revisions that a
   default label hands out. Drawn by assets/walk.js. */
(window.WALKS = window.WALKS || {})["fde2-gskill"] = (function () {
  const put = (e, extra) => Object.assign({}, e, extra);
  const skill = { type: "doc", x: 3, y: -3, pile: 4, lines: 4, s: 2, label: "incident-postmortem" };
  const agent = { type: "block", x: -5, y: 5, glyph: "agent", tint: "orange", s: 1.15, label: "Support agent" };
  const user = { type: "person", x: -9, y: 9, tint: "sand", label: "An engineer" };
  const fm = (lines) => ({ type: "panel", x: 3, y: -3, dx: 40, dy: -118, title: "front matter", lines });
  const BAD = ["name: Incident_Postmortem", "description: This skill reads", "  the incident tracker and", "  generates a postmortem."];
  const GOOD = ["= name: incident-postmortem", "description: Use this skill", "  when the user wants to review", "  an outage or write a postmortem."];
  const meta = { type: "bar", x: 9, y: 19, h: 46, v: 10000, max: 10000, ghost: true, tint: "violet", label: "Always", tags: [{ text: "10,000 tokens", tone: "violet" }] };
  const body = { type: "bar", x: 14, y: 14, h: 46, v: 6500, max: 10000, ghost: true, tint: "amber", label: "On a match", tags: [{ text: "6,500 tokens", tone: "amber" }] };
  const res = { type: "bar", x: 19, y: 9, h: 46, v: 0, max: 10000, ghost: true, tint: "green", label: "On demand", tags: [{ text: "only when used", tone: "muted" }] };
  const registry = { type: "db", x: 14, y: 14, s: 1.4, tint: "violet", label: "Skills registry" };
  const finance = { type: "block", x: 25, y: 13, glyph: "agent", tint: "teal", s: 0.95, label: "Finance agent" };
  const coding = { type: "block", x: 8, y: 24, glyph: "agent", tint: "blue", s: 0.95, label: "Coding agent" };
  const r1 = { type: "doc", x: 17, y: 5, lines: 4, s: 1.2, label: "rev 1" };
  const r2 = { type: "doc", x: 21, y: 1, lines: 4, s: 1.2, label: "rev 2" };
  const sticker = (text, tone) => [{ text, tone }];
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  return {
    title: "Write one skill, publish it once, and let each agent load the right version",
    summary: "An incident-review skill is written as a folder, fails silently because its name and folder differ, gets a description that makes agents choose it, and loses the lines the model already knows. Then it goes to the company registry as frozen revisions, and a label decides which one each agent loads.",
    plain: "a skill is a folder that teaches an agent how your team does one job. At the top of its instructions sit two fields that matter most: a name, which must match the folder, and a description, which is all the agent reads when deciding to use it. Only names and descriptions stay in front of the model; the instructions load when a task matches, and scripts load when the instructions reach for them. At company scale, skills live in a registry as revisions that never change, and a label says which revision each agent gets.",
    reallife: "A senior engineer joins your team. They can already code; what they lack is how you do things. A skill is the handover session written down, in a labelled binder on a shared shelf. The label decides whether anyone picks it up, the binder is opened only when the job needs it, and the library keeps every printed edition with a sticker on the current one.",
    startby: "Press Next and watch the folder on the left: its name tag turns red, then green. Then the bars show what each stage costs, and the strip of revisions shows which one every agent loads. Arrow keys work too.",
    terms: [
      ["skill", "a folder that teaches an agent one job: one required instructions file, plus optional scripts, reference documents and templates"],
      ["front matter", "the small block of fields at the top of the skill's instructions file"],
      ["name field", "the skill's name: at most 64 lowercase letters, digits and hyphens, and exactly the folder's name"],
      ["description", "at most 1,024 characters saying what the skill does and when to use it; the agent chooses skills by it"],
      ["token", "the unit a model reads and bills by, roughly four to six characters of text"],
      ["context", "everything the model is handed for one turn; every token in it costs money and attention"],
      ["activate", "the agent deciding this task needs a skill, which loads its full instructions"],
      ["soft limit", "guidance rather than a hard refusal; here about 5,000 tokens of instructions"],
      ["gotcha", "a fact about the environment that defies a reasonable assumption"],
      ["template", "the exact shape the output must take"],
      ["validation loop", "do the work, run a checker, fix what it reports, repeat until it passes"],
      ["skills registry", "the company's private, central home for skills, with access control and an audit of every change"],
      ["coding agent", "an agent that writes and changes code"],
      ["IAM", "the cloud's permission system: which identity may do what on which resource"],
      ["search skills", "the registry tool that returns only the names and descriptions matching a question"],
      ["load skill", "the registry tool that fetches one skill and keeps it for the rest of the session"],
      ["session", "one run of an agent; a skill it loaded stays as it was until the run ends"],
      ["revision", "a frozen snapshot of a skill; it never changes once created"],
      ["zip", "one compressed file holding the whole folder, the form a skill is uploaded in"],
      ["default revision", "the revision agents get when they do not ask for a particular one; a label you move"],
      ["pinned", "an agent set to load one named revision, whatever the default says"],
      ["container tag", "a label such as stable on one packaged version of an app; deployments follow the label"],
    ],
    metrics: [{ k: "loads", label: "Does it load" }, { k: "body", label: "Instructions, in tokens" }, { k: "def", label: "Default revision" }],
    legend: [{ kind: "req", label: "a request" }, { kind: "write", label: "a skill loading or uploading" }, { kind: "ping", label: "a search" }, { kind: "bad", label: "something that never arrives" }],
    goals: [
      { text: "What is inside a skill's folder", step: 1 },
      { text: "The name rule that fails silently", step: 2 },
      { text: "Why the description decides everything", step: 4 },
      { text: "Frozen revisions, a default label and a pin", step: 8 },
    ],
    steps: [
      {
        short: "A folder", chapter: "concept", title: "A skill is a folder that teaches one job",
        body: ["A senior engineer joins your team. They can already code; what they lack is how <i>your</i> team does things. A <b>skill</b> is that handover written down for an agent: a plain <b>folder</b> with one required instructions file and three optional folders.", "It needs no framework and works with any model. The agent finds it by its description and opens it only when a task matches."],
        table: { head: ["In the folder", "Needed"], rows: [["Instructions file", "always"], ["Scripts", "optional"], ["Reference documents", "optional"], ["Templates", "optional"]] },
        callout: { kind: "warn", text: "Not a dump of what the model already knows, not a fixed answer to one request, and not one giant skill that queries, administers and reports." },
        metrics: { loads: "–", body: "–", def: "–" },
        focus: ["skill", "agent"],
        scene: { ents: { skill: put(skill, { tags: [{ text: "1 file + 3 folders", tone: "muted" }] }), agent }, links: {}, flows: [] },
      },
      {
        short: "Name trap", chapter: "problem", title: "Two required fields, and a trap in the first",
        body: ["At the top of the instructions file sits the <b>front matter</b>: seven fields, two required. The <b>name</b> is at most 64 lowercase letters, digits and hyphens, and must be exactly the folder's name.", "This draft says <code>Incident_Postmortem</code> in a folder called <code>incident-postmortem</code>. The upload is accepted, and the agent <b>never loads</b> the skill. No error tells you."],
        table: { head: ["Field", "Needed", "At most"], rows: [["name", "yes", "64 characters"], ["description", "yes", "1,024 characters"], ["compatibility", "no", "500 characters"]] },
        callout: { kind: "tip", text: "Size limits fail loudly: a bad upload is refused with a reason. The name rule fails silently. Check the silent one first." },
        metrics: { loads: { v: "no", tone: "red" }, body: "–", def: "–" },
        focus: ["skill", "fm", "agent"],
        scene: (p) => { p.ents.skill = put(skill, { state: "dead", tags: [{ text: "name is not the folder", tone: "red" }] }); p.ents.fm = fm(BAD);
          p.links.ld = L("agent", "skill", { style: "red" }); p.flows = [{ route: ["ld"], kind: "write", label: "load", fail: 0.55, rate: 0.5 }]; return p; },
      },
      {
        short: "Description", chapter: "technique", title: "Write the description so it gets chosen",
        body: ["With the name fixed it loads, yet it is rarely chosen: the description explains mechanics, which the model can work out itself. Rewrite it <b>imperatively</b>, about the user's <b>intent</b>, and list every situation it fits.", "Now a question about last night's outage matches, and the instructions load. Agents reach for a skill when a task is beyond them; reading one PDF should not trigger one."],
        pair: [{ title: "Before", text: "This skill reads the incident tracker and generates a postmortem document." }, { title: "After", text: "Use this skill when the user wants to review an outage, write a postmortem, or asks what went wrong.", tone: "green" }],
        changes: ["~ name: Incident_Postmortem → incident-postmortem", "~ description: about mechanics → about the user's intent"],
        metrics: { loads: { v: "yes", tone: "green" }, body: "–", def: "–" },
        focus: ["skill", "fm", "agent", "user"],
        scene: (p) => { p.ents.skill = put(skill, { tags: [{ text: "name matches the folder", tone: "green" }] }); p.ents.fm = fm(GOOD); p.ents.user = user;
          p.links.ld = L("agent", "skill"); p.links.ask = L("user", "agent");
          p.flows = [{ route: ["ask"], kind: "req", label: "what went wrong?", rate: 0.3 }, { route: ["ld"], reverse: true, kind: "write", label: "instructions", rate: 0.4 }]; return p; },
      },
      {
        short: "Three stages", chapter: "how", title: "Three stages: only the description is always there",
        body: ["Every installed skill's name and description, about <b>100 tokens</b>, sits in front of the model all the time. The full <b>instructions</b> load only when the skill activates. Scripts and references load only when the instructions reach for them.", "A hundred skills cost 10,000 tokens before anyone types. And this draft's instructions are 6,500 tokens, more than they should be."],
        table: { head: ["Stage", "Loads", "Size"], rows: [["Name and description", "always", "about 100 tokens"], ["Instructions", "when it activates", "under about 5,000"], ["Scripts and references", "when the task needs them", "as large as needed"]] },
        metrics: { loads: { v: "yes", tone: "green" }, body: { v: "6,500", tone: "amber" }, def: "–" },
        focus: ["meta", "body", "res"],
        scene: (p) => { delete p.ents.fm; delete p.ents.user; delete p.links.ask; p.ents.meta = meta; p.ents.body = body; p.ents.res = res;
          delete p.links.ld; p.flows = []; return p; },
      },
      {
        short: "Cut it", chapter: "technique", title: "Cut every line the model already knows",
        body: ["Ask of every line: would the agent get this wrong without me? A paragraph on why postmortems matter fails that test, so it goes. Long material moves into references, which load only when read.", "What stays earns its place. Then <b>prove it</b>: run the same cases with and without the skill, and weigh the gain against the tokens it costs."],
        table: { head: ["Keep lines like", "For example"], rows: [["A gotcha", "the health page says fine while the queue is stuck"], ["A template", "Summary, Impact, Timeline, Root cause, Actions"], ["A checklist", "every action item has an owner"], ["A validation loop", "run the checker, fix, repeat until it passes"]] },
        changes: ["~ Instructions: 6,500 → 3,200 tokens", "- The paragraph the model already knew"],
        metrics: { loads: { v: "yes", tone: "green" }, body: { v: "3,200", tone: "green" }, def: "–" },
        focus: ["skill", "body", "meta"],
        scene: (p) => { p.ents.skill = put(skill, { tags: [{ text: "every line earns its place", tone: "green" }] }); p.ents.body = put(body, { v: 3200, tint: "green", tags: [{ text: "3,200 tokens", tone: "green" }] }); p.flows = []; return p; },
      },
      {
        short: "Registry", chapter: "concept", title: "Hundreds of skills need one governed home",
        body: ["A team has five or ten skills. A company has hundreds, shared by coding, sales and operations agents, and a poisoned skill reaches every agent that loads it. The <b>registry</b> is their private home: IAM decides who may change what, and every edit is audited.", "Agents never read the whole catalogue. <b>Search skills</b> returns the names and descriptions that match; <b>load skill</b> fetches the one chosen and keeps it for the session."],
        table: { head: ["Tool", "Returns"], rows: [["Search skills", "matching names and descriptions only"], ["Load skill", "the skill itself, kept for this session"]] },
        callout: { kind: "tip", text: "A local skill with the same name wins over the registry's, and with no network the agent falls back to its local skills." },
        metrics: { loads: { v: "yes", tone: "green" }, body: { v: "3,200", tone: "green" }, def: "–" },
        focus: ["registry", "agent", "finance", "coding"],
        scene: (p) => { delete p.ents.meta; delete p.ents.body; delete p.ents.res; delete p.links.ld; p.ents.skill = skill;
          p.ents.registry = registry; p.ents.finance = finance; p.ents.coding = coding;
          p.links.s = L("agent", "registry"); p.links.f = L("finance", "registry"); p.links.c = L("coding", "registry");
          p.flows = [{ route: ["s"], kind: "ping", label: "search", back: "res", backLabel: "names", bounce: true, rate: 0.3 }, { route: ["f"], kind: "ping", bounce: true, rate: 0.35 }, { route: ["c"], reverse: true, kind: "write", label: "load", rate: 0.3 }]; return p; },
      },
      {
        short: "Revisions", chapter: "technique", title: "Every upload becomes a revision that never changes",
        body: ["Publishing uploads the folder as a zip. Checks run in the background, and the new <b>revision</b> is usable only when they pass. From then on it is <b>frozen</b>: the same name, description and content for ever.", "So any two revisions differ exactly, like two saved versions of code. Editing revision 2 in place is refused: you publish revision 3."],
        table: { head: ["Upload limit", "At most"], rows: [["Zip file", "10 MB"], ["Unzipped", "500 MB"], ["Items in it", "under 10,000"], ["Folder depth", "8 levels"], ["Instructions", "500,000 characters"]] },
        changes: ["+ rev 2 uploaded, checks running", "~ default still rev 1"],
        metrics: { loads: { v: "yes", tone: "green" }, body: { v: "3,200", tone: "green" }, def: "rev 1" },
        focus: ["registry", "r1", "r2", "skill"],
        scene: (p) => { p.ents.r1 = put(r1, { tags: sticker("default", "green") }); p.ents.r2 = put(r2, { state: "dim", tags: sticker("checking", "amber") }); p.links.up = L("skill", "registry", { style: "dashed", label: "publish" });
          p.flows = [{ route: ["up"], kind: "write", label: "zip", rate: 0.35 }]; return p; },
      },
      {
        short: "Label, pin", chapter: "solution", title: "A label moves forward; a pin holds still",
        body: ["Rev 2 passes. Move the <b>default</b> label to it, the way a release follows a container tag. The support and coding agents load rev 2 on their next run; a session already running keeps the copy it loaded.", "The finance agent is <b>pinned</b> to rev 1, because its auditors want to know exactly which instructions ran. If rev 2 misbehaves, rolling back is moving the label back. Nothing is rebuilt."],
        pair: [{ title: "Follows the label", text: "Support and coding agents: rev 2 from their next run.", tone: "green" }, { title: "Pinned", text: "Finance agent: rev 1 until someone changes the pin." }],
        changes: ["~ Default label: rev 1 → rev 2", "~ Finance agent stays on rev 1"],
        metrics: { loads: { v: "yes", tone: "green" }, body: { v: "3,200", tone: "green" }, def: { v: "rev 2", tone: "green" } },
        focus: ["registry", "r1", "r2", "agent", "finance", "coding"],
        scene: (p) => { delete p.links.up; p.ents.r1 = r1; p.ents.r2 = put(r2, { tags: sticker("default", "green") });
          p.ents.agent = put(agent, { tags: [{ text: "rev 2", tone: "green" }] }); p.ents.coding = put(coding, { tags: [{ text: "rev 2", tone: "green" }] }); p.ents.finance = put(finance, { tags: [{ text: "pinned: rev 1", tone: "blue" }] });
          p.flows = [{ route: ["s"], reverse: true, kind: "write", label: "rev 2", rate: 0.3 }, { route: ["c"], reverse: true, kind: "write", rate: 0.3 }, { route: ["f"], reverse: true, kind: "write", label: "rev 1", rate: 0.3 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A <b>skill</b> is a folder: one instructions file, plus optional scripts, references and templates.", "The <b>name</b> must match the folder, or the skill silently never loads.", "The <b>description</b> is all the agent reads when choosing: imperative, about intent, listing every situation.", "Three stages: descriptions always, <b>instructions</b> on a match (under about 5,000 tokens), scripts on demand. Cut every line the model already knows.", "The <b>registry</b> keeps frozen <b>revisions</b>; a default label moves forward and back, and careful agents pin one."],
        metrics: { loads: { v: "yes", tone: "green" }, body: { v: "3,200", tone: "green" }, def: { v: "rev 2", tone: "green" } },
        frame: "all",
      },
    ],
  };
})();
