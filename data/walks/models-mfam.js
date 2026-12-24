/* Walkthrough on the Families tab: a support team sends every job to GPT-6.3 Astra, meets the GPT-6 family
   (Astra, Sol, Terra, Luna, Cyber), sees that the siblings all read 1.05M tokens and write 128K, gives each job
   the smallest sibling that does it, then reads Amazon's Nova family, where the small one gives something up.
   Names, numbers and "what it is for" lines are the tab's own (data/models.json, as of 17 December 2026). */
(window.WALKS = window.WALKS || {})["models-mfam"] = (function () {
  /* place things by where they sit on screen: a = across (left to right), d = down (back to front) */
  const at = (a, d, e) => Object.assign({ x: (a + d) / 2, y: (d - a) / 2 }, e);
  const team = at(-27, 0, { type: "person", s: 1.25, label: "Support team", tint: "sand" });
  /* jobs stacked hardest at the back to simplest at the front, level with the sibling each one ends up with */
  const JOBS = {
    hard: at(-15, -12, { type: "doc", pile: 3, lines: 5, s: 1.15, label: "Hard cases", tint: "amber" }),
    replies: at(-15, 0, { type: "doc", lines: 4, s: 1.15, label: "Customer replies" }),
    tickets: at(-15, 12, { type: "queue", n: 6, s: 1.1, label: "Sorting tickets", tint: "slate" }),
  };
  /* the GPT-6 family, big at the back to small at the front; Cyber is in the table, for approved security teams only */
  const sib = (a, d, glyph, label, s, tint) => at(a, d, { type: "chip", glyph, label, s, tint });
  const FAM = { astra: sib(5, -16, "Astra", "GPT-6.3 Astra", 1.5, "violet"), sol: sib(10, -4, "Sol", "GPT-6.2 Sol", 1.2, "blue"),
    terra: sib(15, 8, "Terra", "GPT-6.1 Terra", 1.2, "teal"), luna: sib(20, 20, "Luna", "GPT-6 Luna", 0.9, "green") };
  const win = (a, d, v, max, text, tint) => at(a, d, { type: "bar", v, max, h: 40, ghost: true, w: 1.1, tint: tint || "blue", tags: [{ text, tone: "blue" }] });
  const WIN = { wastra: win(10, -22, 1050, 1050, "1.05M in"), wsol: win(15, -10, 1050, 1050, "1.05M in"), wterra: win(20, 2, 1050, 1050, "1.05M in"), wluna: win(25, 14, 1050, 1050, "1.05M in") };
  const NOVA = { pro: sib(-17, -9, "Pro", "Nova Pro", 1.3, "orange"), lite: sib(-13, 2, "Lite", "Nova Lite", 1.1, "orange"), micro: sib(-9, 13, "Micro", "Nova Micro", 0.85, "orange") };
  const NWIN = { wpro: win(-12, -15, 300, 300, "300K in", "orange"), wlite: win(-8, -4, 300, 300, "300K in", "orange"), wmicro: win(-4, 7, 128, 300, "128K in", "red") };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const send = (route, label) => ({ route: [route], kind: "req", label, rate: 0.3, speed: 45, max: 2 });
  const route = (p, t, r, h) => { p.links = { lt: L("tickets", t), lr: L("replies", r), lh: L("hard", h) }; p.flows = [send("lt", "ticket"), send("lr", "reply"), send("lh", "case")]; return p; };
  const tag = (e, text, tone) => Object.assign({}, e, { tags: [{ text, tone: tone || "muted" }] });
  /* plain cards again, once the size tags have done their job */
  const untag = (p) => { for (const k of Object.keys(FAM)) p.ents[k] = FAM[k]; return p; };
  return {
    title: "Start with the smallest sibling",
    summary: "A support team sends every job to GPT-6.3 Astra, the biggest of its family. Meet the GPT-6 siblings, see that they read and write the same amounts, give each job the smallest sibling that does it, and check what a small sibling can give up in Amazon's Nova family.",
    plain: "most providers sell a family of models in sizes: a big one for hard work, a middle one for everyday work, and a small one for cheap, fast, high-volume work. This walk follows a support team that sends everything to the biggest by habit. It meets the rest of the family, tries the smallest first on each job, and moves up only where the answers fall short.",
    reallife: "A family of hammers from one maker: a sledgehammer, a claw hammer and a tack hammer. You would not hang a picture with the sledgehammer, and the tack hammer will not knock down a wall.",
    startby: "Press Next to meet the family, then watch each job move to the smallest sibling that does it. Arrow keys work too.",
    terms: [
      ["family", "models from one provider sold under one line name, in different sizes or versions"],
      ["sibling", "another member of the same family"],
      ["GPT", "generative pre-trained transformer: the name OpenAI gives its main model line"],
      ["GPT-6", "OpenAI's current family: Astra, Sol, Terra, Luna and Cyber"],
      ["Nova", "a family of Amazon models: Pro, Lite and Micro"],
      ["high-volume", "many small requests, all day long"],
      ["ticket", "a customer's request for help, logged so it can be sorted and answered"],
      ["context window", "the most text a model can read at once, counted in tokens"],
      ["token", "a piece of text about three quarters of a word"],
      ["M, K", "million and thousand, as in 1.05M tokens or 128K tokens"],
      ["in", "on a tag, how much a model reads at once, such as 1.05M in"],
      ["max output", "the longest single reply a model will write"],
      ["mini, nano, flash, lite, haiku", "words providers use for a smaller, cheaper size"],
    ],
    metrics: [{ k: "astra", label: "Jobs on Astra" }, { k: "used", label: "Siblings in use" }],
    legend: [{ kind: "req", label: "a job sent to a model" }],
    goals: [
      { text: "What a model family is, and how its sizes differ", step: 2 },
      { text: "Why the numbers rarely tell siblings apart", step: 3 },
      { text: "Start small, move up only where answers fall short", step: 5 },
      { text: "What a smaller sibling can give up", step: 6 },
    ],
    steps: [
      {
        short: "Biggest", chapter: "problem", title: "Every job goes to the biggest",
        body: ["A support team sends every job to <b>GPT-6.3 Astra</b>: sorting tickets, customer replies and the hard cases.", "Astra is the top OpenAI model, for the hardest coding, research and design work, <b>where quality matters more than cost</b>. Sorting tickets is not that kind of work."],
        callout: { kind: "warn", text: "The usual mistake: reaching for the biggest by habit, when a smaller sibling does the job for a fraction of the cost." },
        metrics: { astra: { v: 3, tone: "amber" }, used: 1 },
        focus: ["team", "tickets", "replies", "hard", "astra"],
        scene: (p) => { Object.assign(p.ents, { team }, JOBS); p.ents.astra = tag(FAM.astra, "gets everything", "amber"); return route(p, "astra", "astra", "astra"); },
      },
      {
        short: "The family", chapter: "concept", title: "One family, five siblings",
        body: ["Astra has siblings. Most providers sell a <b>family</b> in sizes. A big one does hard work, a middle one everyday work, and a small one <b>cheap, fast, high-volume</b> work.", "The GPT-6 family offered today has five. Cyber is only for approved security teams, so four are open to this team. Other providers call the small size mini, nano, flash, lite or haiku."],
        table: { head: ["Sibling", "What it is for"], rows: [["GPT-6.3 Astra", "the hardest work, quality over cost"], ["GPT-6.2 Sol", "the everyday workhorse, at a fair price"], ["GPT-6.1 Terra", "a fast middle option"], ["GPT-6 Luna", "the cheapest, for simple, repetitive jobs"], ["GPT-6 Cyber", "approved security teams only"]] },
        changes: ["+ GPT-6.2 Sol", "+ GPT-6.1 Terra", "+ GPT-6 Luna"],
        metrics: { astra: 3, used: 1 },
        focus: ["astra", "sol", "terra", "luna"],
        scene: (p) => { p.flows = []; Object.assign(p.ents, FAM); p.ents.astra = tag(FAM.astra, "big", "violet"); p.ents.sol = tag(FAM.sol, "middle", "blue"); p.ents.terra = tag(FAM.terra, "middle", "blue"); p.ents.luna = tag(FAM.luna, "small", "green"); return p; },
      },
      {
        short: "Same habits", chapter: "insight", title: "Same habits: they read and write the same",
        body: ["Lay the four cards side by side. Every one reads <b>1.05M tokens</b> at once and writes up to <b>128K</b>. All take text and pictures; Astra also listens to audio.", "So the window does not tell the siblings apart. <b>The size sets the price and the speed</b>, not how much they can read."],
        table: { head: ["Sibling", "Reads at once", "Writes up to"], rows: [["GPT-6.3 Astra", "1.05M", "128K"], ["GPT-6.2 Sol", "1.05M", "128K"], ["GPT-6.1 Terra", "1.05M", "128K"], ["GPT-6 Luna", "1.05M", "128K"]] },
        callout: { kind: "idea", text: "Same family, same habits; the size sets the price and the speed." },
        metrics: { astra: 3, used: 1 },
        focus: ["astra", "sol", "terra", "luna", "wastra", "wsol", "wterra", "wluna"],
        scene: (p) => { Object.assign(p.ents, WIN); return p; },
      },
      {
        short: "Smallest first", chapter: "technique", title: "Try the smallest first",
        body: ["Start with the <b>smallest that does the job</b>. Luna is the cheapest current model, for simple, repetitive jobs like sorting, summarising and pulling facts out of text.", "The team tries Luna on its own past tickets. It sorts them as well as Astra did, so <b>sorting moves to Luna</b>."],
        changes: ["~ Sorting tickets: Astra → Luna"],
        metrics: { astra: { v: 2, tone: "green" }, used: { v: 2, tone: "green" } },
        focus: ["tickets", "luna", "astra", "replies", "hard"],
        scene: (p) => { for (const k of Object.keys(WIN)) delete p.ents[k]; return route(untag(p), "luna", "astra", "astra"); },
      },
      {
        short: "Move up", chapter: "technique", title: "Move up only where answers fall short",
        body: ["Replies next. On the team's own examples, Luna's replies <b>fall short</b>: too thin for upset customers. So replies move up one size, to <b>Sol</b>, the everyday workhorse for writing at a fair price.", "The hard cases really are the hardest work, so they <b>stay with Astra</b>. Each job now has the smallest sibling that does it well."],
        table: { head: ["Job", "Smallest that does it"], rows: [["Sorting tickets", "GPT-6 Luna"], ["Customer replies", "GPT-6.2 Sol"], ["Hard cases", "GPT-6.3 Astra"]] },
        changes: ["~ Customer replies: Astra → Sol", "~ Hard cases: still Astra"],
        metrics: { astra: { v: 1, tone: "green" }, used: { v: 3, tone: "green" } },
        focus: ["tickets", "replies", "hard", "luna", "sol", "astra"],
        scene: (p) => route(p, "luna", "sol", "astra"),
      },
      {
        short: "Gives up", chapter: "tradeoff", title: "In some families, the small one gives something up",
        body: ["Read Amazon's <b>Nova</b> family the same way. Nova Pro and Nova Lite read text, pictures and video, up to 300K tokens at once.", "<b>Nova Micro</b> is very fast and very cheap, but it reads <b>text only</b>, and up to 128K. Before moving a job down a size, check what the smaller sibling drops."],
        table: { head: ["Sibling", "Goes in", "Reads at once"], rows: [["Nova Pro", "text, image, video", "300K"], ["Nova Lite", "text, image, video", "300K"], ["Nova Micro", "text only", "128K"]] },
        callout: { kind: "warn", text: "Smaller can mean fewer kinds of input or a smaller window, not only a lower price. Read the card before you move down." },
        metrics: { astra: 1, used: 3 },
        focus: ["pro", "lite", "micro", "wpro", "wlite", "wmicro"],
        scene: (p) => { for (const k of ["team", "tickets", "replies", "hard"]) delete p.ents[k]; p.links = {}; p.flows = [];
          Object.assign(p.ents, NOVA, NWIN); p.ents.pro = tag(NOVA.pro, "text, pictures, video", "muted"); p.ents.micro = tag(NOVA.micro, "text only", "red"); return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Most providers sell a <b>family</b> in sizes: big for hard work, middle for everyday, small for cheap, fast, high-volume work.", "Siblings often read and write the <b>same amounts</b>; the size sets the price and the speed.", "Start with the <b>smallest</b> that does the job on your own examples.", "<b>Move up</b> only where its answers fall short.", "Check what a smaller sibling <b>gives up</b>: kinds of input, or window."],
        callout: { kind: "next", text: "Pick a family with three or more members in the picker above, and compare the biggest with the smallest." },
        metrics: { astra: 1, used: 3 },
        frame: "all",
        scene: (p) => { for (const k of Object.keys(NOVA).concat(Object.keys(NWIN))) delete p.ents[k]; Object.assign(p.ents, { team }, JOBS); return route(p, "luna", "sol", "astra"); },
      },
    ],
  };
})();
