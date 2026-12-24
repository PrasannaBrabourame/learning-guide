/* Walkthrough on The four habits tab: the returns page goes round the loop. Delegation splits the job, a bare
   request comes back with seven faults, each fault points at a gap in the brief, five pieces leave one, nine lines
   are read for three kinds of fault, and diligence puts a name on the page. Numbers are the tab's simulations'. */
(window.WALKS = window.WALKS || {})["claude-chabits"] = (function () {
  const lead = { type: "person", x: 2, y: 2, label: "Team lead", tint: "sand", s: 1.3 };
  const claude = { type: "chip", x: -8, y: -8, label: "Claude", glyph: "Claude", tint: "violet", s: 1.4 };
  const site = { type: "block", x: 14, y: 2, label: "Shop website", glyph: "site", tint: "green" };
  const rules = { type: "doc", x: -1, y: 7, lines: 4, label: "The four rules", tint: "amber", s: 1.1 };
  const brief = { type: "doc", x: -9, y: 3, lines: 1, label: "The brief", s: 1.3 };
  const draft = { type: "doc", x: 2, y: -8, lines: 4, label: "The draft", s: 1.3 };
  const faults = { type: "stack", x: 2.5, y: -13.5, n: 7, max: 7, tint: "red", label: "Faults", s: 1.2 };
  const r = (tint) => ({ w: 1, tint, text: "" });
  const time = { type: "timeline", x: 3, y: 11, unit: 1.1, segs: [r("red"), r("red"), r("red"), r("red"), r("red"), r("red"), r("red"), r("red")], label: "Rounds, about 4 min each" };
  const D = ["green", "amber", "amber", "green", "violet", "violet", "rose", "rose", "green"];
  const lines = (k) => ({ type: "cells", x: 11, y: -9, n: 9, cols: 3, s: 1.4, fill: D.map((t, i) => (i < k ? t : null)), glyphs: ["1", "2", "3", "4", "5", "6", "7", "8", "9"], label: "Nine lines" });
  const tag = (e, text, tone, more) => Object.assign({}, e, { tags: [{ text, tone }].concat(more || []) });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const lb = L("lead", "brief"), bc = L("brief", "claude"), cd = L("claude", "draft");
  return {
    title: "Four habits, and the loop in the middle",
    summary: "The team lead's returns page, taken through the four habits. Delegation splits the job, description and discernment go round a loop until the page is right, and diligence puts a name on it.",
    plain: "the four habits are what a good manager does with any capable new colleague. This walk takes the team lead's returns policy page through them in order. Delegation decides who does which part. Then comes a loop: describe what you want, judge what comes back, describe better. Each fault in a draft points at something the brief left out. Last comes diligence: the team lead checks the page and puts her name on it.",
    reallife: "Briefing a new colleague on their first day. Their first attempt shows you what you forgot to tell them, so you tell them, and they try again. Before that, you decided which part of the job was theirs. After it, you check the result and sign it, because it goes out under your name.",
    startby: "Press Next to take the returns page round the loop. Watch the pile of faults shrink and the strip of rounds get shorter. Arrow keys work too.",
    terms: [
      ["Claude", "an AI model made by Anthropic that reads and writes text and can use tools it is given"],
      ["4D framework", "the four habits of working well with AI, each with three parts: delegation, description, discernment and diligence"],
      ["AI fluency", "skill at working with AI; the 4D framework is a way of describing it"],
      ["delegation", "the first habit: deciding what you do yourself, what you do with AI and what you hand over to it"],
      ["automation", "AI carries out a task you specify: you say exactly what you want, it does it, you check it"],
      ["augmentation", "you and AI think a problem through together"],
      ["agency", "you set AI up to act on its own for you later, with instructions, tools and limits chosen in advance"],
      ["description", "the second habit: saying what you want clearly enough to get it"],
      ["brief", "everything you give the AI before it starts: the request, the facts and how you want the job done; engineers call it a prompt"],
      ["draft", "a first version, handed back for you to judge"],
      ["round", "one message from you and one reply; each fault you spot costs another"],
      ["discernment", "the third habit: judging what comes back, and how it was reached, before you use it"],
      ["product", "what the result should be; when you judge it, whether it is accurate, fitting and complete"],
      ["process", "how the AI goes about the job; when you judge it, whether a step was skipped or a check claimed but not done"],
      ["performance", "how the AI behaves while working with you; when you judge it, whether that was useful or only agreeable"],
      ["assumption", "something the AI decided for itself because nobody told it"],
      ["diligence", "the fourth habit: owning the result of work that AI had a hand in"],
      ["creation", "choosing with care which AI tools you use, what you give them and how you work with them"],
      ["transparency", "being honest about AI's part in the work with everyone who needs to know"],
      ["deployment", "putting AI-made work to use or sending it out, after checking it and being ready to vouch for it"],
    ],
    metrics: [{ k: "brief", label: "Pieces in the brief" }, { k: "faults", label: "Faults in the first draft" }, { k: "mins", label: "Minutes to a good page" }, { k: "read", label: "Lines read closely" }],
    legend: [{ kind: "req", label: "the brief going in" }, { kind: "res", label: "a draft coming back" }, { kind: "msg", label: "a judgement" }, { kind: "write", label: "a checked page going live" }],
    goals: [
      { text: "The four habits, and the question each one asks", step: 1 },
      { text: "How to split the work, and the three ways of working", step: 2 },
      { text: "Why describing and judging are one loop", step: 5 },
      { text: "The three kinds of fault to read for", step: 7 },
      { text: "What owning the result takes", step: 8 },
    ],
    steps: [
      {
        short: "Four habits", chapter: "concept", title: "Four habits, three parts each",
        body: ["The <b>4D framework</b> for AI fluency names four habits and gives each one three parts. None is about a particular product, and none is technical.", "They are what a good manager does with any capable new colleague. Here they take the team lead's <b>returns policy page</b> from a request to the shop's website."],
        table: { head: ["Habit", "It asks"], rows: [["Delegation", "who should do which part?"], ["Description", "have I said what I want?"], ["Discernment", "is what came back any good?"], ["Diligence", "am I prepared to own this?"]] },
        metrics: { brief: "0 of 5", faults: null, mins: null, read: null },
        scene: { ents: { lead, claude, site: tag(site, "no returns page yet", "muted") }, links: {}, flows: [] },
      },
      {
        short: "Delegation", chapter: "technique", title: "Delegation: decide who does which part",
        body: ["Before any typing, the team lead splits the job. Delegation has three parts: <b>know your goal</b>, <b>know the tool</b>, and <b>split the work</b> sensibly.", "Claude drafts and tidies. The team lead supplies the shop's four rules and decides what is fair to customers."],
        table: { head: ["Way of working", "What it means"], rows: [["Automation", "AI carries out a task you specify, and you check it"], ["Augmentation", "you and AI think it through together"], ["Agency", "AI acts for you later, with limits set in advance"]] },
        callout: { kind: "tip", text: "Choosing between these three ways of working, or choosing none, is delegation too." },
        changes: ["+ Claude: drafts and tidies", "+ Team lead: the four rules, and what is fair"],
        metrics: { brief: "0 of 5", faults: null, mins: null, read: null },
        focus: ["lead", "rules", "claude"],
        scene: (p) => { p.ents.rules = rules; p.ents.lead = tag(lead, "keeps the rules", "amber"); p.ents.claude = tag(claude, "drafts and tidies", "violet"); return p; },
      },
      {
        short: "Bare request", chapter: "problem", title: "Describe: the bare request",
        body: ["The team lead types what most people type: \"Write a returns policy page for our shop.\" A <b>one-line brief</b>.", "The draft comes back at once with <b>seven faults</b>. The first draft is one <b>round</b> and each fault costs another, at about four minutes a round: 8 rounds, 32 minutes."],
        changes: ["+ A one-line brief", "+ A first draft with 7 faults", "+ 8 rounds, about 32 minutes"],
        metrics: { brief: "0 of 5", faults: { v: 7, tone: "red" }, mins: { v: 32, tone: "red" }, read: null },
        focus: ["brief", "claude", "draft", "faults", "time"],
        scene: (p) => { delete p.ents.rules; p.ents.lead = Object.assign({}, lead); p.ents.claude = Object.assign({}, claude);
          p.ents.site = Object.assign({}, site); p.ents.brief = tag(brief, "one line", "muted"); p.ents.draft = draft; p.ents.faults = tag(faults, "7", "red"); p.ents.time = tag(time, "32 min", "red");
          p.links = { lb, bc, cd }; p.flows = [{ route: ["lb", "bc"], kind: "req", label: "brief", rate: 0.35 }, { route: ["cd"], kind: "res", label: "draft", rate: 0.35 }]; return p; },
      },
      {
        short: "Judge", chapter: "insight", title: "Judge: each fault points at a gap in the brief",
        body: ["Description and discernment are not two steps. They are a <b>loop</b>: describe, judge, describe better.", "Reading the first draft shows what the brief left out. Six of the seven faults point at a missing piece. The seventh is different, as the next step shows."],
        table: { head: ["In the first draft", "What the brief left out"], rows: [["a 14-day window; free returns on everything", "the shop's real rules"], ["900 words of legal language", "the product"], ["a rule on gifts, made up", "the process"], ["a clash between rules, settled in silence", "the performance"], ["a stiff, formal voice", "an example to match"]] },
        callout: { kind: "idea", text: "The first draft tells you what your brief left out. A good second message is usually worth more than a perfect first one." },
        metrics: { brief: "0 of 5", faults: { v: 7, tone: "red" }, mins: { v: 32, tone: "red" }, read: null },
        focus: ["draft", "faults", "lead", "brief"],
        scene: (p) => { p.ents.lead = tag(lead, "what did I leave out?", "amber"); p.links.dl = L("draft", "lead", { style: "dashed", label: "judge", labelAt: 0.25 });
          p.flows = [{ route: ["dl"], kind: "msg", label: "7 faults", rate: 0.3, speed: 45 }]; return p; },
      },
      {
        short: "Describe better", chapter: "solution", title: "Describe better: five pieces, nine minutes",
        body: ["The team lead adds what the draft showed was missing. First the shop's <b>real rules</b>, then the <b>product</b>, the <b>process</b>, the <b>performance</b> and an <b>example</b> to match. Nine minutes of writing.", "The rules alone take the faults from 7 to 5. All five pieces leave just one, and the page looks right in 2 rounds."],
        table: { head: ["Brief", "Faults", "Rounds", "Minutes"], rows: [["one line", "7", "8", "32"], ["+ the rules", "5", "6", "27"], ["all five pieces", "1", "2", "17"]] },
        callout: { kind: "warn", text: "One fault survives every brief. The draft says refunds take 5 days, and the rule says 5 working days. Only reading finds it." },
        changes: ["~ Brief: one line → five pieces", "~ Faults: 7 → 1", "~ Time: 32 → 17 minutes, writing included"],
        metrics: { brief: { v: "5 of 5", tone: "green" }, faults: { v: 1, tone: "amber" }, mins: { v: 17, tone: "green" }, read: null },
        focus: ["brief", "claude", "draft", "faults", "time"],
        scene: (p) => { p.ents.lead = Object.assign({}, lead); p.ents.brief = tag(Object.assign({}, brief, { lines: 4 }), "5 pieces, 9 min", "green");
          p.ents.faults = tag(Object.assign({}, faults, { n: 1, tint: "amber" }), "1", "amber");
          p.ents.time = tag(Object.assign({}, time, { segs: [{ w: 2.25, tint: "blue", text: "brief" }, r("green"), r("green")] }), "17 min", "green");
          p.links.dl = L("draft", "lead", { style: "dashed" });
          p.flows = [{ route: ["lb", "bc"], kind: "req", label: "brief", rate: 0.35 }, { route: ["cd"], kind: "res", label: "draft", rate: 0.35 }]; return p; },
      },
      {
        short: "Read the page", chapter: "technique", title: "Discernment: hold the page against the rules",
        body: ["Discernment has the same three parts. Is the <b>product</b> accurate, fitting and complete? Was the <b>process</b> sound? Was the <b>performance</b> useful to work with?", "First the product: the page's four lines, each held against one rule. Two of them are wrong."],
        table: { head: ["Line", "The page says", "Verdict"], rows: [["1", "returns within 30 days", "fine"], ["2", "refunds within 5 days", "fault: 5 working days"], ["3", "sale items cannot be returned", "fault: exchange only"], ["4", "postage paid if faulty", "fine"]] },
        callout: { kind: "tip", text: "Line 3 is an assumption: Claude decided for itself what \"exchange only\" means." },
        changes: ["+ Four lines of the page, read against the four rules", "+ 2 product faults found"],
        metrics: { brief: "5 of 5", faults: 1, mins: 17, read: "4 of 9" },
        focus: ["lines", "draft"],
        scene: (p) => { p.ents.lines = tag(lines(4), "4 of 9 read", "muted", [{ text: "2 product faults", tone: "amber" }]); p.ents.draft = tag(draft, "the page: 4 lines", "muted");
          p.links.rd = L("draft", "lines", { style: "dashed" }); p.flows = [{ route: ["rd"], kind: "msg", label: "line by line", rate: 0.35 }]; return p; },
      },
      {
        short: "Read the rest", chapter: "technique", title: "Discernment: the process and the performance",
        body: ["Then Claude's note on how it worked, and the conversation. The note says it checked the live website, which a chat cannot open: a <b>process</b> fault.", "Asked whether 5 working days is slow, it answered with flattery: a <b>performance</b> fault. Six faults in nine lines, and four of them never show on the page."],
        table: { head: ["Kind of line", "Squares"], rows: [["Fine", "3, green"], ["Product fault", "2, amber"], ["Process fault", "2, violet"], ["Performance fault", "2, rose"]] },
        callout: { kind: "idea", text: "A product fault is fixed in the page. A process or performance fault is fixed in the brief." },
        changes: ["+ The note and the conversation, read as carefully as the page", "~ Faults found: 2 → 6"],
        metrics: { brief: "5 of 5", faults: 1, mins: 17, read: { v: "9 of 9", tone: "green" } },
        focus: ["lines", "draft", "claude"],
        scene: (p) => { p.ents.lines = tag(lines(9), "6 faults in 9 lines", "red"); p.ents.draft = tag(draft, "+ its note and the chat", "muted"); p.ents.claude = tag(claude, "its note is read too", "amber");
          p.flows = [{ route: ["rd"], kind: "msg", label: "line by line", rate: 0.35 }, { route: ["cd"], kind: "res", rate: 0.3 }]; return p; },
      },
      {
        short: "Own it", chapter: "solution", title: "Diligence: a name on the page",
        body: ["The two faulty lines are put right, and the page goes live with the team lead's name on it. Diligence has three parts: <b>creation</b>, <b>transparency</b> and <b>deployment</b>.", "Delegation came before the loop started. Diligence comes after it ends, which is why both are easy to forget."],
        table: { head: ["Part", "At the shop"], rows: [["Creation", "customer details kept out"], ["Transparency", "team told how it was made"], ["Deployment", "she answers for every line"]] },
        callout: { kind: "idea", text: "Whoever drafted it, the page is now hers. Whoever sends work out vouches for it." },
        changes: ["~ Lines 2 and 3 put right", "+ The page is live, with the team lead's name on it"],
        metrics: { brief: "5 of 5", faults: 1, mins: 17, read: "9 of 9" },
        focus: ["draft", "site", "lead"],
        scene: (p) => { p.ents.claude = Object.assign({}, claude); p.ents.draft = tag(draft, "2 lines put right", "green"); p.ents.lead = tag(lead, "answers for it", "green");
          p.ents.site = tag(site, "live, with her name on it", "green"); p.links.ds = L("draft", "site", { style: "green", label: "checked, then published", labelAt: 0.55 });
          p.flows = [{ route: ["ds"], kind: "write", rate: 0.45 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["<b>Delegation</b>: know your goal, know the tool, split the work. Claude drafts; the team lead keeps the rules.", "<b>Description</b> and <b>discernment</b> are one loop. The bare request left 7 faults and 32 minutes; five pieces left 1 fault and 17 minutes.", "Read all nine lines: 2 <b>product</b>, 2 <b>process</b> and 2 <b>performance</b> faults.", "<b>Diligence</b>: creation, transparency and deployment, with a name on the page.", "Delegation comes before the loop and diligence after it, which is why they are easy to forget."],
        callout: { kind: "next", text: "Below, build this brief yourself, check this draft line by line, and sort nine moments into the three parts of diligence." },
        metrics: { brief: "5 of 5", faults: 1, mins: 17, read: "9 of 9" },
        frame: "all",
      },
    ],
  };
})();
