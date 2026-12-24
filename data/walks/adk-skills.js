/* Walkthrough on the Skills tab: an agent with four skills on its shelf answers four requests, and a
   bar shows what each turn costs against pasting every manual in. Each skill is a book: one line
   showing means only its description is loaded, a full page means its SKILL.md is open, a pile means
   its references came too. Then the description that decides, three ways to write a skill, the
   rule that fails silently, and the registry that shares one. */
(window.WALKS = window.WALKS || {})["adk-skills"] = (function () {
  const ALL = 10020;
  const user = { type: "person", x: -12, y: 12, label: "A colleague", tint: "sand" };
  const agent = { type: "block", x: -6.5, y: 6.5, label: "Agent", tint: "orange", s: 1.2 };
  const bar = (v, tone) => ({ type: "bar", x: -16, y: -2, v, max: ALL, ghost: true, h: 50, tint: tone || "green", label: "Context this turn", tags: [{ text: v.toLocaleString("en-GB") + " tokens", tone: tone === "red" ? "red" : "green" }] });
  const SK = {
    d1: { x: -5.5, y: -4.5, label: "content-research-writer" },
    d2: { x: -4.5, y: -13.5, label: "incident-review" },
    d3: { x: 4.5, y: 5.5, label: "sql-review" },
    d4: { x: 9.5, y: 0.5, label: "house-style" },
  };
  /* a skill's book: the index line only, its method open, or its method and references */
  const book = (id, level, extra) => Object.assign({ type: "doc", x: SK[id].x, y: SK[id].y, label: SK[id].label, s: 1.1 },
    level === "refs" ? { lines: 6, pile: 3, state: "lit" } : level === "open" ? { lines: 6, pile: 1, state: "lit" } : { lines: 1, pile: 1 }, extra);
  const shelf = (levels) => Object.fromEntries(Object.keys(SK).map((id) => [id, book(id, levels[id] || "index")]));
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const T = (text, tone) => ({ text, tone: tone || "muted" });
  const W = (b, extra) => Object.assign({}, b, extra);
  const reads = { r1: L("d1", "agent"), r2: L("d2", "agent"), r3: L("d3", "agent"), r4: L("d4", "agent"), u: L("user", "agent", { heads: "both" }) };
  const idx = (ids) => ids.map((id) => ({ route: ["r" + id.slice(1)], kind: "msg", rate: 0.12, speed: 30 }));
  const opens = (id, label) => ({ route: ["r" + id.slice(1)], kind: "heavy", label, rate: 0.3, speed: 35 });
  const ask = (label, backLabel) => ({ route: ["u"], kind: "req", label, bounce: true, back: "res", backLabel, rate: 0.25, speed: 40 });
  return {
    title: "A shelf of skills: read the spines, open one book",
    summary: "An agent has four skills: written methods for research, outage reviews, query checks and house style. Paste them all in and every turn costs 10,020 tokens. Load an index instead and open a skill only when the work calls for it, and the same turns cost a fraction.",
    plain: "you would not hand a new colleague every manual in the company on their first morning. You would give them an index and let them pull down the one they need. A skill is one of those manuals: a written method plus the reference material it needs. The agent reads the index every turn and opens a manual only when the work calls for it.",
    reallife: "A new chef’s first week. The list of dishes is pinned by the stove, and the full recipe card comes out only when that dish is ordered. Nobody learns all sixty recipes before the first service.",
    startby: "Press Next and watch the bar: what this turn costs, against the faint outline of pasting everything in. A book with one line is only its description; a full page is open; a pile brought its references. Arrow keys work too.",
    terms: [
      ["agent", "a program that uses an AI model to decide what to do next, and then does it"],
      ["skill", "a written method the agent can pick up when the work calls for it"],
      ["instruction", "the standing text that tells the agent how to behave, read on every turn"],
      ["token", "a small piece of text, about a short word; models read, write and bill by the token"],
      ["context", "everything the model has to read before it can answer"],
      ["description", "the one line about a skill that is always loaded: the spine of the book"],
      ["index", "the list of every skill's description, read on every turn"],
      ["SKILL.md", "the file that holds a skill's method; it opens when the work matches"],
      ["markdown", "plain text with light formatting"],
      ["references", "a skill's examples, checklists and templates, loaded only when the method asks"],
      ["progressive disclosure", "only opening what you actually need, one level at a time"],
      ["SEO", "search engine optimisation: making pages easy for search engines to find"],
      ["house style", "the company's tone of voice and formatting rules"],
      ["frontmatter", "the short header block at the top of SKILL.md, holding the skill's name and description"],
      ["kebab-case", "lower-case words joined by hyphens, such as house-style"],
      ["models.Skill", "the Python object that defines a skill inline"],
      ["models.Frontmatter", "the Python object that holds an inline skill's name and description"],
      ["SkillToolset", "the piece that hands an agent its skills"],
      ["load_skill_from_dir", "the function that loads a skill from its folder"],
      ["inline", "written in Python, inside the agent's own code"],
      ["file-based", "kept as a folder of files beside the code"],
      ["meta-skill", "a skill whose job is writing other skills"],
      ["skill-creator", "a meta-skill that writes new SKILL.md files to the format"],
      ["Skills Registry", "a private store where an organisation publishes skills for other teams"],
      ["zipped", "packed into one compressed file"],
      ["skillId", "the identity a skill gets in the registry"],
      ["discovery", "other teams finding a skill when they browse"],
      ["routing", "an agent deciding, turn by turn, whether to load a skill"],
    ],
    metrics: [{ k: "tok", label: "This turn" }, { k: "saved", label: "Against pasting all" }],
    legend: [{ kind: "msg", label: "a description, read every turn" }, { kind: "heavy", label: "a method or references, opened" }, { kind: "req", label: "the question" }, { kind: "res", label: "the answer" }],
    goals: [
      { text: "Why pasting every method in costs every turn", step: 1 },
      { text: "The three levels: description, SKILL.md, references", step: 2 },
      { text: "Why the description alone decides if a skill opens", step: 5 },
      { text: "The rule that fails in silence", step: 7 },
      { text: "How a skill travels to other teams", step: 8 },
    ],
    steps: [
      {
        short: "Paste it all", chapter: "problem", title: "Every manual, every turn",
        body: ["The agent has four <b>skills</b>: written methods for researching a post, reviewing an outage, checking a query and applying the house style.", "The obvious move is to <b>paste all four</b> into its instruction, references and all. Then every turn costs <b>10,020 tokens</b>, even a plain <em>Hello.</em>"],
        metrics: { tok: { v: "10,020", tone: "red" }, saved: "0%" },
        focus: ["agent", "d1", "d2", "d3", "d4", "bar"],
        scene: {
          ents: Object.assign({ user, agent, bar: bar(ALL, "red") }, { d1: book("d1", "refs"), d2: book("d2", "refs"), d3: book("d3", "refs"), d4: book("d4", "open") }),
          links: reads,
          flows: [opens("d1", "all of it"), opens("d2"), opens("d3"), opens("d4"), ask("Hello.", "hello")],
        },
      },
      {
        short: "An index", chapter: "concept", title: "An index instead: read the spines",
        body: ["Load an <b>index</b> instead. Level 1 is each skill's <b>description</b>: one line, a few dozen tokens, read every turn.", "Level 2, the method in <b>SKILL.md</b>, loads only when the work matches: a few hundred to a couple of thousand tokens. Level 3, the <b>references</b>, loads only when the method asks.", "Ask <em>Hello.</em> and nothing matches: <b>550 tokens</b>."],
        table: { head: ["Level", "Loads"], rows: [["description", "always"], ["SKILL.md", "when the work matches"], ["references", "when the method asks"]] },
        changes: ["~ Instruction: four descriptions, not four manuals"],
        metrics: { tok: { v: "550", tone: "green" }, saved: { v: "95% less", tone: "green" } },
        focus: ["agent", "d1", "d2", "d3", "d4", "bar"],
        scene: (s) => { Object.assign(s.ents, shelf({})); s.ents.bar = bar(550);
          s.flows = idx(["d1", "d2", "d3", "d4"]).concat([ask("Hello.", "hello")]); return s; },
      },
      {
        short: "One match", chapter: "how", title: "One match opens one method",
        body: ["Ask: <em>Is this query going to be slow?</em> The model reads the index, and <b>sql-review</b> matches. Only its SKILL.md opens.", "The turn costs <b>1,450 tokens</b>. The other three skills cost only their one-line descriptions."],
        callout: { kind: "idea", text: "The cost of an unused skill is its description, not its content." },
        changes: ["+ sql-review: method opened"],
        metrics: { tok: { v: "1,450", tone: "green" }, saved: { v: "86% less", tone: "green" } },
        focus: ["agent", "d3", "bar", "user"],
        scene: (s) => { Object.assign(s.ents, shelf({ d3: "open" })); s.ents.d3.tags = [T("matched", "green")]; s.ents.bar = bar(1450);
          s.flows = idx(["d1", "d2", "d4"]).concat([opens("d3", "SKILL.md"), ask("slow query?", "yes, and why")]); return s; },
      },
      {
        short: "References", chapter: "how", title: "Two matches, and references on demand",
        body: ["Ask: <em>Write me a blog post about rainwear.</em> Two skills match: content-research-writer and house-style. Their methods open.", "The research method asks for its <b>references</b> too: examples, checklists, templates. The turn costs <b>5,150 tokens</b>."],
        table: { head: ["Part", "Tokens"], rows: [["base instruction", "420"], ["four descriptions", "130"], ["two SKILL.md files", "2,000"], ["references", "2,600"]] },
        callout: { kind: "tip", text: "An outage write-up opens incident-review and house-style instead: 4,050 tokens, 60% less." },
        changes: ["+ content-research-writer: method and references", "+ house-style: method"],
        metrics: { tok: "5,150", saved: { v: "49% less", tone: "green" } },
        focus: ["agent", "d1", "d4", "bar"],
        scene: (s) => { Object.assign(s.ents, shelf({ d1: "refs", d4: "open" })); s.ents.d1.tags = [T("matched, with references", "green")]; s.ents.d4.tags = [T("matched", "green")]; s.ents.bar = bar(5150);
          s.flows = idx(["d2", "d3"]).concat([opens("d1", "references"), opens("d4", "SKILL.md"), ask("blog post?", "a draft")]); return s; },
      },
      {
        short: "Descriptions", chapter: "insight", title: "The description decides if a skill is ever opened",
        body: ["The description is the only part always in context, so it alone decides whether a skill opens. Write it <b>for a stranger</b>, not for yourself.", "A bad description is <b>expensive twice</b>: you pay for it every turn, and it still never gets opened."],
        pair: [{ title: "Writing helper", text: "Says nothing about when it applies. Loses the blog request.", tone: "red" }, { title: "Specific", text: "Research a topic, identify keywords, check competitors, draft SEO-optimised long-form content. Wins.", tone: "green" }],
        changes: ["+ writing-helper: a vague description, never opened"],
        focus: ["agent", "d1", "d5"],
        scene: (s) => { s.ents.d5 = { type: "doc", x: 7, y: 13, label: "writing-helper", lines: 1, s: 1.1, state: "dim", tags: [T("Writing helper: never opened", "red")] }; s.links.r5 = L("d5", "agent");
          s.ents.d1.tags = [T("a specific description", "green")];
          s.flows = idx(["d2", "d3"]).concat([opens("d1", "opened"), opens("d4"), { route: ["r5"], kind: "msg", rate: 0.12, speed: 30 }, ask("blog post?", "a draft")]); return s; },
      },
      {
        short: "Three ways", chapter: "technique", title: "Three ways to write a skill",
        body: ["<b>Inline</b>: a models.Skill with a models.Frontmatter, handed to a SkillToolset, all in Python.", "<b>File-based</b>: a folder, skills/blog-writer/SKILL.md plus references/, loaded with load_skill_from_dir. <b>Meta-skill</b>: a skill-creator skill that writes new SKILL.md files to the format."],
        table: { head: ["Way", "Right when"], rows: [["inline", "short, and only this agent's"], ["file-based", "long, or owned by a non-engineer"], ["meta-skill", "the team needs consistent skills"]] },
        changes: ["- writing-helper: removed", "+ skill-creator: writes new skills"],
        focus: ["d4", "d1", "creator", "d2"],
        scene: (s) => { delete s.ents.d5; delete s.links.r5; Object.assign(s.ents, shelf({}));
          s.ents.d4.tags = [T("inline: in Python", "blue")]; s.ents.d1.tags = [T("file-based: a folder", "violet")];
          s.ents.creator = { type: "block", x: -15, y: -11, label: "skill-creator", tint: "violet", s: 0.9, tags: [T("meta-skill", "amber")] }; s.links.c = L("creator", "d2");
          s.ents.d2.tags = [T("written by skill-creator", "amber")];
          s.flows = idx(["d1", "d2", "d3", "d4"]).concat([{ route: ["c"], kind: "write", label: "SKILL.md", rate: 0.25, speed: 35 }]); return s; },
      },
      {
        short: "Silent rule", chapter: "problem", title: "The rule that fails in silence",
        body: ["The format has rules. The one that bites: the <b>folder name must match the name</b> in the frontmatter, the short header at the top of SKILL.md.", "Rename the folder content_research_writer and the skill is simply <b>not loaded</b>. No error, no warning, and an agent that behaves as if you never wrote it."],
        table: { head: ["Rule", "Limit"], rows: [["name", "kebab-case, 64 characters"], ["description", "1,024 characters"], ["SKILL.md", "under 500 lines"], ["folder name", "must match the name"]] },
        changes: ["~ Folder renamed: content_research_writer", "- content-research-writer: not loaded"],
        focus: ["d1", "agent", "d4"],
        scene: (s) => { s.ents.d1 = book("d1", "index", { state: "dead", tags: [T("folder: content_research_writer", "red"), T("not loaded, no error", "red")] }); s.ents.d4.tags = []; s.ents.d2.tags = [];
          s.ents.creator = W(s.ents.creator, { state: "dim" }); s.links.r1 = L("d1", "agent", { style: "dashed" }); s.ents.agent = W(agent, { tags: [T("3 skills, not 4", "red")] });
          s.flows = idx(["d2", "d3", "d4"]).concat([ask("blog post?", "a generic draft")]); return s; },
      },
      {
        short: "Registry", chapter: "solution", title: "Write it once, share it through the registry",
        body: ["Once a skill is good, other teams want it. The <b>Skills Registry</b> is a private store for your organisation's skills.", "You upload the whole folder, <b>zipped</b>, not a string: the method, its examples and its helper scripts travel together. Its skillId becomes its identity. Other agents pull it into their own skills folder."],
        callout: { kind: "idea", text: "The description does two jobs here: other teams read it when they browse, and their agents use it to decide whether to load the skill." },
        changes: ["~ Folder name fixed", "+ Skills Registry", "+ Another team's agent, same skill"],
        focus: ["d1", "reg", "other"],
        scene: (s) => { s.ents.d1 = book("d1", "refs", { state: "lit", tags: [T("zipped: method, examples, scripts", "green")] }); s.ents.agent = W(agent); s.links.r1 = L("d1", "agent");
          s.ents.creator = W(s.ents.creator, { state: "dim" });
          s.ents.reg = { type: "db", x: 6.5, y: -12.5, label: "Skills Registry", tint: "teal", tags: [T("skillId: its identity", "muted")] };
          s.ents.other = { type: "block", x: 16, y: -12, label: "Another team's agent", tint: "blue", s: 0.9 };
          s.links.pub = L("d1", "reg"); s.links.pull = L("reg", "other");
          s.flows = idx(["d2", "d3", "d4"]).concat([{ route: ["pub"], kind: "write", label: "skill.zip", rate: 0.25, speed: 35 }, { route: ["pull"], kind: "res", label: "same skill", rate: 0.25, speed: 35 }]); return s; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Pasting every method in costs <b>10,020 tokens</b> every turn; an index costs a fraction.", "Three levels: the <b>description</b> always, <b>SKILL.md</b> on a match, <b>references</b> on demand.", "An unused skill costs only its description, so write the description <b>for a stranger</b>.", "Inline, file-based or meta-skill; and the <b>folder name must match</b>, or the skill silently never loads.", "Share a skill as a <b>zipped folder</b> through the Skills Registry."],
        frame: "all",
        scene: (s) => { for (const k of ["d1", "reg"]) s.ents[k].tags = []; s.ents.creator = W(s.ents.creator, { state: undefined }); s.flows = s.flows.concat([ask()]); return s; },
      },
    ],
  };
})();
