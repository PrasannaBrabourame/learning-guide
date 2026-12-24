/* Walkthrough: one agent through the lab's six stages, S0 to S5, on the night the Coventry sorter fails. */
(window.WALKS = window.WALKS || {}).peakweek = (function () {
  const ops = { type: "crowd", x: -5, y: 13, s: 0.85, label: "The contact centre", tint: "sand", n: 3 };
  const agent = { type: "block", x: 0, y: 0, s: 1.3, label: "The agent", glyph: "agent", tint: "orange" };
  const runtime = { type: "zone", x: -4, y: -4, w: 8, d: 8, label: "your laptop", tint: "blue", labelAt: "front" };
  const parcels = { type: "db", x: -7, y: -9, label: "Plan and status", tint: "violet" };
  const plan = { type: "doc", x: -11, y: -1, lines: 6, s: 1.1, tint: "amber", label: "plan.md" };
  const memory = { type: "db", x: 1, y: -11, label: "Memory Bank", tint: "slate" };
  const roles = { type: "stack", x: -8, y: 6, n: 6, max: 6, s: 1.1, tint: "rose", label: "Roles it holds" };
  const judge = { type: "block", x: 10, y: 2, label: "Graded evaluation", glyph: "score", tint: "green", s: 0.95 };
  const score = (x, y, v, label) => ({ type: "bar", x, y, v, max: 1, h: 32, ghost: true, w: 1.2, s: 1, tint: v >= 0.8 ? "green" : "red", label, tags: [{ text: v.toFixed(2), tone: v >= 0.8 ? "green" : "red" }] });
  const first = score(13, -1, 0.5, "First run");
  const fixed = score(16, -4, 1, "After the fix");
  const app = { type: "device", x: 4, y: 10, label: "Gemini Enterprise", screen: "teal" };
  const L = (from, to, extra) => Object.assign({ from, to, heads: "both" }, extra);
  const asking = { tags: [{ text: "is my parcel coming?", tone: "violet" }] };
  return {
    title: "One agent, six stages, in order",
    summary: "The night the Coventry sorter fails. Follow one agent from an empty project to a chat the contact centre can use, through S0 to S5, and see which stages leave something a later one needs.",
    plain: "Groundwork and a working agent are the easy part. Getting it somewhere the contact centre can use it, safely, takes four more stages: six in all, S0 to S5, in order. Watch three hidden handoffs. Deploying lists the agent in the company catalogue. A wrapper pasted in at S2 is what lets S5 publish it. And the permissions are the one thing you have to check yourself.",
    reallife: "Opening a cafe. Stock the shelves and write the plan. Cook one good dish in your own kitchen. Move into the real premises, with a fridge that keeps things overnight. Change the locks and check who holds keys. Get a hygiene inspection with a score on the door. Then get on the map so people walk in. You can open without the locks or the inspection, and nothing looks wrong until a bad day.",
    startby: "Press Next to carry the agent from S0 to S5. Watch the tile that says who can use it: it only reaches the contact centre at the last stage. Arrow keys work too.",
    terms: [
      ["BigQuery", "Google’s data warehouse for very large tables"],
      ["Secret Manager", "the cloud service that keeps passwords and keys"],
      ["admin", "a role that can read, change and delete everything of one kind"],
      ["plan.md", "a plain text file holding the build plan as a checklist, each step tagged as the coding agent’s or yours"],
      ["groundwork", "the setup done before any building: tools checked, data downloaded, a checklist written"],
      ["coding agent", "an AI program that writes and runs the code for you, one prompt at a time"],
      ["routing plan", "the schedule that says which trunk runs should happen tonight"],
      ["depot-status feed", "the live record that says what is actually happening at each depot"],
      ["trunk run", "a scheduled lorry journey between two hubs"],
      ["tool", "an ordinary function the agent can choose to call to look something up"],
      ["system instruction", "the written brief the agent follows on every question"],
      ["rule three", "the instruction's rule: never invent a detail a tool did not return"],
      ["local playground", "a chat page on your own laptop for trying the agent before it is deployed"],
      ["deploy", "put the agent on a cloud service so it runs without your laptop"],
      ["deployment", "the agent running on that cloud service; S5 publishes this same one"],
      ["smoke test", "a quick run that proves the thing starts and answers once"],
      ["sessions", "memory that lasts for one chat"],
      ["sandbox", "a sealed-off place where code the model writes can run without reaching your systems"],
      ["Memory Bank", "the cloud memory that keeps facts about a user from one chat to the next"],
      ["wrapper", "a small file of tested code around the agent that fixes what the generated version gets wrong"],
      ["runtime wrapper", "the tested wrapper pasted in at S2; one of its fixes tidies the session id the S5 portal sends"],
      ["handoff", "the point where a later stage uses what an earlier one left behind"],
      ["catalogue entry", "the agent's listing in the company's register of agents, created by the deploy"],
      ["identity", "the agent's own verified account, which decides what it may reach"],
      ["session id", "the label that tells the agent which conversation a message belongs to"],
      ["role", "a bundle of permissions given to an account"],
      ["least privilege", "giving something only the access its job needs, and nothing more"],
      ["shield", "a filter in front of the agent that blocks attacks such as a jailbreak, an attempt to talk it out of its rules"],
      ["Model Armor", "the cloud service that acts as the shield, screening prompts and answers for attacks and personal data"],
      ["judge", "a second AI model that marks each sentence of an answer as backed by a tool result or not"],
      ["graded evaluation", "a fixed set of test cases scored the same way every time, so quality becomes a number"],
      ["pass mark", "the score below which a test case counts as failed, here 0.80"],
      ["grounded", "every claim traceable to something a tool actually returned"],
      ["publish", "list the existing deployment in the company chat app so colleagues can find it; no second copy"],
      ["Gemini Enterprise", "the company chat app where colleagues find agents in a list and talk to them"],
      ["portal", "the Gemini Enterprise chat that a colleague sees"],
      ["display name", "the name colleagues see for the agent in the list"],
    ],
    metrics: [{ k: "stage", label: "Stage" }, { k: "left", label: "What this stage leaves behind" }, { k: "who", label: "Who can use it" }],
    legend: [{ kind: "req", label: "a question" }, { kind: "res", label: "an answer" }, { kind: "write", label: "saved to memory" }, { kind: "ping", label: "a test case" }],
    goals: [
      { text: "What S0 sets up before any code", step: 2 },
      { text: "What deploying at S2 quietly sets up for later", step: 4 },
      { text: "Least privilege and a shield as the safety stage", step: 5 },
      { text: "How a judge catches an invented loading bay", step: 6 },
      { text: "Why publishing is not a second deploy", step: 7 },
    ],
    steps: [
      {
        short: "Peak night", chapter: "problem", title: "The busiest night of the year",
        body: ["Twenty past ten at the Coventry hub, and the main outbound sorter has failed. The 23:05 to Bristol is cancelled and other trunk runs are late. The contact centre hears one question a thousand ways: <em>is my parcel still going to arrive?</em>", "A chatbot answers <b>from memory</b>, warmly and wrongly. An agent with tools could <b>look it up</b>. Between that idea and the contact centre are six stages, S0 to S5."],
        callout: { kind: "idea", text: "The stages are not about making the agent clever. They are about making it safe to hand to people who did not build it." },
        metrics: { stage: "not started", left: "an idea", who: { v: "nobody", tone: "red" } },
        focus: ["ops", "parcels"],
        scene: { ents: { ops: Object.assign({}, ops, asking), parcels }, links: { q: L("ops", "parcels", { style: "off", label: "no way to look" }) }, flows: [] },
      },
      {
        short: "S0 Groundwork", chapter: "technique", title: "S0: groundwork",
        body: ["Twelve minutes, and <b>nothing gets built</b>. Give the coding agent access to current documentation. Write <b>plan.md</b>, a checklist with every step tagged as the coding agent&rsquo;s or yours. Check the tools are installed. Download the data: the routing plan, which says what should happen, and the depot-status feed, which says what is happening.", "Each item stops a specific failure later. Skip the data and you write a tool against a column that does not exist."],
        changes: ["+ A coding agent that reads current docs", "+ plan.md, one step per prompt", "+ The routing plan and the live feed"],
        metrics: { stage: "S0 · 1 of 6", left: "the data and a checklist", who: { v: "nobody yet", tone: "red" } },
        focus: ["plan", "parcels"],
        scene: (s) => { s.ents.ops = ops; s.ents.plan = Object.assign({}, plan, { tags: [{ text: "checklist", tone: "amber" }] }); s.ents.parcels = Object.assign({}, parcels, { tags: [{ text: "downloaded", tone: "green" }] }); return s; },
      },
      {
        short: "S1 Work", chapter: "technique", title: "S1: make it work",
        body: ["Four prompts in plain English. Scaffold the project. Add <b>three tools</b>: one reads the routing plan, one reads the depot-status feed, one finds a way round. Write the system instruction, five rules, the third being <em>never invent a detail a tool did not return</em>. Run it in the local playground.", "Ask about the 23:05 to Bristol. It looks up the plan, checks the feed, finds the run cancelled and works out another way through. <b>On your laptop only</b>: nobody else can reach it yet."],
        changes: ["+ Three tools and a five-rule instruction", "+ Tested in the local playground"],
        metrics: { stage: "S1 · 2 of 6", left: "three tools, five rules", who: { v: "you, on a laptop", tone: "amber" } },
        focus: ["agent", "parcels", "runtime"],
        scene: (s) => { delete s.ents.plan.tags; delete s.ents.parcels.tags; s.ents.runtime = runtime; s.ents.agent = agent;
          s.links.q = L("ops", "agent", { style: "off", label: "not yet" }); s.links.t = L("agent", "parcels");
          s.flows = [{ route: ["t"], bounce: true, rate: 0.4 }]; return s; },
      },
      {
        short: "S2 Survive", chapter: "technique", title: "S2: make it survive",
        body: ["Every change first, then <b>one deploy</b>. Add sessions, so it remembers within a chat, and Memory Bank, so it remembers across chats. Add a sandbox for arithmetic. Paste in the tested runtime wrapper. A ten-second smoke test on your laptop catches the bugs a deploy of five to ten minutes would only show afterwards.", "Deploying quietly does two more things: it lists the agent in the company <b>catalogue</b> and gives it an <b>identity</b>. The wrapper also tidies up the session id that the S5 portal will send. Nothing on screen tells you any of this."],
        pair: [{ title: "A smoke test", text: "Ten seconds, on your laptop, before the deploy." }, { title: "A deploy", text: "Five to ten minutes, and its bugs only show afterwards.", tone: "red" }],
        callout: { kind: "tip", text: "Three handoffs start here and pay off later: the catalogue entry and the identity at S3, the wrapper at S5." },
        changes: ["+ Deployed to the cloud, once", "+ Sessions, Memory Bank, a sandbox", "+ A catalogue entry and an identity, unasked"],
        metrics: { stage: "S2 · 3 of 6", left: "a deployment and a wrapper", who: { v: "you, from the cloud", tone: "amber" } },
        focus: ["agent", "memory", "runtime"],
        scene: (s) => { delete s.links.q; s.ents.runtime = Object.assign({}, runtime, { label: "deployed", tint: "teal" }); s.ents.memory = memory;
          s.ents.agent = Object.assign({}, agent, { tags: [{ text: "+ wrapper", tone: "green" }, { text: "catalogued, with an identity", tone: "muted" }] });
          s.links.l = L("agent", "memory", { heads: "end" }); s.flows = [{ route: ["t"], bounce: true, rate: 0.4 }, { route: ["l"], kind: "write", rate: 0.5 }]; return s; },
      },
      {
        short: "S3 Safe", chapter: "technique", title: "S3: make it safe",
        body: ["Mostly checking, not building. Find the catalogue entry and the identity that S2 created. Then audit the permissions: the deploy granted <b>six roles</b> and the agent needs <b>two</b>. Storage, BigQuery and Secret Manager admin go, and so does a publishing role only you need.", "Put a <b>Model Armor</b> shield in front. It blocks the <em>maintenance mode</em> jailbreak and a card number. A polite request to cancel a collection still passes, because it is not an attack. Stopping that is a separate rule about what the agent is for."],
        changes: ["- 4 roles the agent never used", "+ A Model Armor shield"],
        metrics: { stage: "S3 · 4 of 6", left: "2 roles and a shield", who: { v: "you, from the cloud", tone: "amber" } },
        focus: ["roles", "agent"],
        scene: (s) => { s.ents.agent = Object.assign({}, agent, { tags: [{ text: "shielded", tone: "green" }] });
          s.ents.roles = Object.assign({}, roles, { n: 2, tint: "green", tags: [{ text: "2 roles, not 6", tone: "green" }] }); s.links.r = L("roles", "agent", { heads: "end", style: "green" });
          s.flows = [{ route: ["l"], kind: "write", rate: 0.4 }]; return s; },
      },
      {
        short: "S4 Good", chapter: "technique", title: "S4: make it good",
        body: ["Stop reading answers and start <b>measuring</b> them. Run ten simulated scenarios, then grade four test cases with a judge. The judge is a second model that marks each sentence as backed by a tool result or not. The pass mark is 0.80. All of it runs on your laptop.", "Three cases pass. The fourth scores <b>0.50</b>: asked about the 01:55 to Bristol, the agent said <em>loading bay 10</em>, and there is no loading bay anywhere in the plan. Tighten rule three and that case scores <b>1.00</b>."],
        table: { head: ["Test case", "Score"], rows: [["Three of the four", "pass"], ["The 01:55 to Bristol, first run", "0.50"], ["The same case, rule three tightened", "1.00"]] },
        changes: ["+ Four graded test cases", "~ Loading bay case: 0.50, then 1.00"],
        metrics: { stage: "S4 · 5 of 6", left: "a reusable test suite", who: { v: "you, from the cloud", tone: "amber" } },
        focus: ["judge", "first", "fixed", "agent"],
        scene: (s) => { delete s.ents.roles.tags; delete s.ents.agent.tags; s.ents.judge = judge; s.ents.first = Object.assign({}, first, { tags: [{ text: "0.50: loading bay 10", tone: "red" }] }); s.ents.fixed = fixed;
          s.links.j = L("agent", "judge", { heads: "end" });
          s.flows = [{ route: ["j"], kind: "ping", label: "test case", back: "res", backLabel: "score", bounce: true, rate: 0.35 }]; return s; },
      },
      {
        short: "S5 Theirs", chapter: "solution", title: "S5: make it theirs",
        body: ["Publish the deployment you already have to <b>Gemini Enterprise</b>, the chat app your colleagues already use. There is <b>no second deploy</b>: publishing registers the S2 runtime under a display name.", "The portal sends the session id as a long path. The wrapper from S2 trims it, so the first chat works; without it the agent appears in the list and every chat fails. Now the contact centre can ask about the 23:05 and get a <b>grounded</b> answer."],
        callout: { kind: "idea", text: "S1 leaves a project shape that S2 deploys unchanged. S2 leaves the wrapper that lets S5 publish. S3 and S4 leave nothing a later stage needs, which is why they get skipped, and why a bad night needs them." },
        changes: ["+ Published in Gemini Enterprise", "~ The S2 wrapper trims the session id"],
        metrics: { stage: "S5 · 6 of 6", left: "a published agent", who: { v: "the contact centre", tone: "green" } },
        focus: ["ops", "app", "agent"],
        scene: (s) => { delete s.ents.first.tags; s.ents.ops = Object.assign({}, ops, asking); s.ents.app = app; delete s.links.j;
          s.links.q = L("ops", "app"); s.links.a = L("app", "agent");
          s.flows = [{ route: ["q", "a"], kind: "req", label: "the 23:05?", back: "res", backLabel: "a way round", bounce: true, rate: 0.3 }, { route: ["t"], bounce: true, rate: 0.3 }, { route: ["l"], kind: "write", rate: 0.4 }]; return s; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["<b>S0 Groundwork</b>: current docs for the coding agent, plan.md, the data.", "<b>S1 Make it work</b>: three tools, five rules, tested on a laptop. <b>S2 Make it survive</b>: memory, a sandbox, the wrapper, one deploy.", "<b>S3 Make it safe</b>: four spare roles removed, a shield in front.", "<b>S4 Make it good</b>: a judge that caught an invented loading bay.", "<b>S5 Make it theirs</b>: the same deployment, published. S3 and S4 are the stages you can skip, and the ones a bad night needs."],
        callout: { kind: "next", text: "The rest of this lab runs each stage in detail, then the whole arc, and where it breaks." },
        metrics: { stage: "S5 · 6 of 6", left: "a published agent", who: { v: "the contact centre", tone: "green" } },
        frame: "all",
        scene: (s) => { delete s.ents.ops.tags; s.links.j = L("agent", "judge", { heads: "end", style: "dashed" }); return s; },
      },
    ],
  };
})();
