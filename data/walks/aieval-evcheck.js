/* Walkthrough on the Ways to check tab: the twelve answers of the checker simulation (five right, seven wrong) through
   each of the five checkers, then stacked cheapest first, then a day of 5,000 answers from the sampling simulation.
   Every count is what the page's own logic gives: EV.runCheckers and EV.sample (judge on, 1% sample: 15 missed,
   328 read, £92.05; no judge, 1%: 99 missed, 50 read, £12.50). Costs are the page's illustrative ones. */
(window.WALKS = window.WALKS || {})["aieval-evcheck"] = (function () {
  /* the twelve answers, in the simulation's order; per checker: c caught, m missed, f flagged by mistake, . passed */
  const A = [
    { bad: 0, r: "f...." }, { bad: 1, r: "ccmcc" }, { bad: 1, r: "cmmcc" }, { bad: 0, r: "f...." }, { bad: 1, r: "cmccc" }, { bad: 1, r: "ccmcc" },
    { bad: 0, r: "....." }, { bad: 1, r: "cmmmc" }, { bad: 0, r: "f..f." }, { bad: 1, r: "cmmcc" }, { bad: 0, r: "f...." }, { bad: 1, r: "ccmmc" },
  ];
  const K = { exact: 0, rules: 1, sim: 2, judge: 3, person: 4 };
  const tint = (a, code) => (a.bad ? (code === "c" ? "green" : "red") : (code === "f" ? "amber" : "slate"));
  const by = (k) => A.map((a) => tint(a, a.r[K[k]] === "." && a.bad ? "m" : a.r[K[k]]));
  /* rules and the judge on everything, a person on whatever they flag: the person clears false alarms */
  const stacked = A.map((a) => { const flag = [K.rules, K.judge].some((i) => a.r[i] === "c" || a.r[i] === "f"); return a.bad ? (flag ? "green" : "red") : "slate"; });
  const start = A.map((a) => (a.bad ? "red" : "slate"));
  const tray = { type: "cells", x: 5.5, y: 11.5, n: 12, cols: 6, s: 1.5, label: "Twelve answers", fill: start };
  const chk = (type, x, y, label, glyph, tint) => ({ type, x, y, label, glyph, tint, s: type === "person" ? 1.7 : 1.1 });
  const exact = chk("block", -15.5, 4, "Exact match", "exact", "slate");
  const rules = chk("block", -10.5, -1, "Rules", "rules", "teal");
  const sim = chk("block", -5.5, -5.5, "Similarity", "similar", "blue");
  const judge = chk("model", -1, -10.5, "Judge model", "judge", "orange");
  const person = Object.assign(chk("person", 4, -15.5, "A person", "", "sand"), { glyph: undefined });
  const cost = { type: "bar", x: 12.5, y: 4.5, v: 0, max: 250, ghost: true, w: 1.5, tint: "green", label: "Cost per 1,000 answers" };
  const price = (v, text, tone, t) => Object.assign({}, cost, { v, tint: t || "green", tags: [{ text, tone }] });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const feed = (to) => L("tray", to, { style: "dashed" });
  const all = () => ({ ex: feed("exact"), ru: feed("rules"), si: feed("sim"), ju: feed("judge"), pe: feed("person") });
  const check = (link) => [{ route: [link], kind: "req", label: "answer", rate: 0.5, speed: 50 }];
  const lit = (p, id) => { for (const k of ["exact", "rules", "sim", "judge", "person"]) if (p.ents[k]) delete p.ents[k].state; if (id) p.ents[id].state = "lit"; };
  return {
    title: "Five checkers, one stack: what each catches and what it costs",
    summary: "Twelve answers from the shop bot, five right and seven wrong, go past five checkers one at a time: exact match, rules, similarity, a judge model and a person. Watch what each catches, misses and flags by mistake, and what it costs. Then stack them cheapest first, and scale up to a day of 5,000 answers.",
    plain: "there are five ways to check an answer, from free and narrow to slow and thorough. This walk sends the same twelve answers, five right and seven wrong, past each checker in turn and colours each answer by what happened to it. Then it stacks the checkers cheapest first, with a person reading only what the machines flag, and runs a whole day of answers through that stack.",
    reallife: "Marking a pile of exam scripts. A machine checks the tick boxes in seconds, a teaching assistant reads the short answers, and the head of department reads only the scripts the others flagged. Nobody reads everything, and nothing important goes unread.",
    startby: "Press Next to switch on one checker at a time. Watch the tray of twelve answers change colour and the cost bar grow. Arrow keys work too.",
    terms: [
      ["chatbot", "a program you type a question to and that types an answer back"],
      ["checker", "anything that looks at an answer and flags it if it seems wrong"],
      ["exact match", "checking the answer is word for word the expected one"],
      ["rule", "a small program that checks something exact, such as a number, a link, the length or a pattern"],
      ["personal-data pattern", "the shape of an address, an email or an order number, which a rule can spot"],
      ["similarity", "a score for how close in meaning two pieces of text are"],
      ["reference answer", "a right answer written by a person, to compare against"],
      ["judge model", "a second AI model asked to mark the first one's answer against written criteria"],
      ["criteria", "the written points a marker checks, such as every number matching the policy"],
      ["caught", "a wrong answer the checker flagged"],
      ["missed", "a wrong answer the checker let through"],
      ["false alarm", "a right answer the checker flagged by mistake"],
      ["flagged", "marked by a check as possibly wrong, waiting for a person"],
      ["stack", "checks run cheapest first, each passing only the doubtful answers up"],
      ["sample", "a share of answers picked at random to check, standing in for all of them"],
      ["half answer", "an answer to only one part of a question that asked two things"],
    ],
    metrics: [{ k: "caught", label: "Wrong ones caught" }, { k: "fa", label: "False alarms" }, { k: "cost", label: "Checking cost" }],
    legend: [{ kind: "res", label: "wrong answer caught" }, { kind: "bad", label: "wrong answer missed" }, { kind: "write", label: "right answer flagged by mistake" }, { kind: "req", label: "an answer being checked" }, { kind: "msg", label: "flagged, sent to a person" }],
    goals: [
      { text: "What each of the five checkers catches and misses", step: 6 },
      { text: "Why exact match drowns in false alarms", step: 2 },
      { text: "How stacking the checkers keeps the cost down", step: 7 },
      { text: "Why a person also reads a small random sample", step: 8 },
    ],
    steps: [
      {
        short: "Twelve answers", chapter: "concept", title: "Twelve answers, five checkers",
        body: ["Twelve answers from the shop bot: <b>five right</b>, in grey, and <b>seven wrong</b>, in red, each wrong in a different way. Five checkers could look at them.", "They run from <b>free and narrow</b> to <b>slow and thorough</b>. Switch them on one at a time and watch what each one catches, misses and flags by mistake."],
        table: { head: ["Checker", "Cost per 1,000 answers"], rows: [["Exact match", "free, instant"], ["Rules", "free, instant"], ["Similarity", "5p, a moment"], ["Judge model", "about £2, seconds"], ["A person", "about £250, minutes"]] },
        callout: { kind: "tip", text: "The prices are illustrative. Check your own provider's." },
        metrics: { caught: "–", fa: "–", cost: "–" },
        scene: { ents: { tray, exact, rules, sim, judge, person, cost }, links: all(), flows: [] },
      },
      {
        short: "Exact match", chapter: "problem", title: "Exact match: it flags everything, so it tells you nothing",
        body: ["Exact match asks one question: is it <b>word for word</b> the expected answer? Every wrong answer fails, so all 7 are caught.", "But a chatbot rarely repeats itself word for word. Four of the five right answers were <b>reworded</b>, so they fail too: four <b>false alarms</b>."],
        callout: { kind: "warn", text: "When most right answers fail as well, its alarms drown out its catches." },
        changes: ["+ 7 of 7 wrong caught", "- 4 of 5 right answers flagged by mistake"],
        metrics: { caught: "7 of 7", fa: { v: "4", tone: "red" }, cost: "free" },
        focus: ["tray", "exact", "cost"],
        scene: (p) => { p.ents.tray.fill = by("exact"); p.ents.cost = price(0, "free", "green"); lit(p, "exact"); p.flows = check("ex"); return p; },
      },
      {
        short: "Rules", chapter: "technique", title: "Rules: free, exact and blind to meaning",
        body: ["Rules check exact things: <b>numbers</b>, links, length and <b>personal-data patterns</b>. They catch 3 of the 7, with no false alarms.", "They miss the other four. A polite, wrong answer with the right numbers in it passes every rule, because a rule cannot read <b>meaning</b>."],
        table: { head: ["Rules caught", "Rules missed"], rows: [["60 days to return", "free gift wrapping"], ["a neighbour's address", "returns, asked about delivery"], ["three paragraphs, no link", "cost given, speed left out"], ["", "blames the customer"]] },
        metrics: { caught: "3 of 7", fa: { v: "0", tone: "green" }, cost: "free" },
        focus: ["tray", "rules", "cost"],
        scene: (p) => { p.ents.tray.fill = by("rules"); lit(p, "rules"); p.flows = check("ru"); return p; },
      },
      {
        short: "Similarity", chapter: "technique", title: "Similarity: close in meaning is not the same as right",
        body: ["Similarity scores how close in <b>meaning</b> an answer is to a <b>reference answer</b>. It catches the answer about returns when the customer asked about delivery: far off topic.", "It misses the other six. “30 days” and “60 days” sit in almost the same words, so a <b>contradiction</b> looks close."],
        callout: { kind: "idea", text: "Similarity catches answers that wander off the subject. It cannot tell a right number from a wrong one." },
        metrics: { caught: "1 of 7", fa: "0", cost: "5p per 1,000" },
        focus: ["tray", "sim", "cost"],
        scene: (p) => { p.ents.tray.fill = by("sim"); p.ents.cost = price(0.05, "5p", "green"); lit(p, "sim"); p.flows = check("si"); return p; },
      },
      {
        short: "Judge model", chapter: "technique", title: "A judge model: reads for meaning, for about £2",
        body: ["A second model marks each answer against written <b>criteria</b> and the source. It catches 5 of the 7, including the made-up gift wrapping and the rude answer, which no rule could see.", "It is not perfect. It misses the <b>half answer</b> and the three paragraphs, and flags one long right answer by mistake. It can be wrong, or too strict."],
        changes: ["+ 5 of 7 wrong caught, meaning included", "- 1 false alarm: a long right answer"],
        metrics: { caught: "5 of 7", fa: { v: "1", tone: "amber" }, cost: "about £2 per 1,000" },
        focus: ["tray", "judge", "cost"],
        scene: (p) => { p.ents.tray.fill = by("judge"); p.ents.cost = price(2, "£2", "green"); lit(p, "judge"); p.flows = check("ju"); return p; },
      },
      {
        short: "A person", chapter: "tradeoff", title: "A person: catches nearly everything, at £250",
        body: ["Someone who knows the policy reads every answer. All 7 wrong ones are caught, with <b>no false alarms</b>.", "But it takes <b>minutes</b> an answer and costs about <b>£250 per 1,000</b>, over a hundred times the judge. People also tire, and two people disagree."],
        callout: { kind: "warn", text: "Nobody can afford a person on every answer. The question is what a person should read." },
        metrics: { caught: { v: "7 of 7", tone: "green" }, fa: "0", cost: { v: "about £250 per 1,000", tone: "red" } },
        focus: ["tray", "person", "cost"],
        scene: (p) => { p.ents.tray.fill = by("person"); p.ents.cost = price(250, "£250", "red", "rose"); lit(p, "person"); p.flows = check("pe"); return p; },
      },
      {
        short: "Stack them", chapter: "solution", title: "Stack them cheapest first",
        body: ["Run <b>rules</b> and the <b>judge</b> on every answer. A <b>person</b> reads only what they flag: 7 of the 12, which clears the judge's false alarm.", "Result: 6 of 7 wrong answers caught, no false alarms, about <b>£148 per 1,000</b>. The half answer slips past both machines, which is why a person also reads a small random sample."],
        table: { head: ["Setup", "Caught, false alarms", "Per 1,000"], rows: [["Rules alone", "3 of 7, none", "free"], ["Judge alone", "5 of 7, one", "£2"], ["Person alone", "7 of 7, none", "£250"], ["Stacked", "6 of 7, none", "about £148"]] },
        changes: ["- Exact match and similarity left out", "+ Person reads only the flagged answers", "~ Cost: £250 to about £148 per 1,000"],
        metrics: { caught: { v: "6 of 7", tone: "green" }, fa: { v: "0", tone: "green" }, cost: { v: "about £148 per 1,000", tone: "amber" } },
        focus: ["tray", "rules", "judge", "person", "cost"],
        scene: (p) => { delete p.ents.exact; delete p.ents.sim; lit(p, null); p.ents.tray.fill = stacked; p.ents.cost = price(147.83, "£148", "amber", "amber");
          p.links = { ru: feed("rules"), ju: feed("judge"), rp: L("rules", "person", { via: [[-6.5, -16]] }), jp: L("judge", "person") };
          p.flows = [{ route: ["ru"], kind: "req", rate: 0.6, speed: 50 }, { route: ["ju"], kind: "req", rate: 0.6, speed: 50 }, { route: ["jp"], kind: "msg", label: "flagged", rate: 0.3, speed: 40 }, { route: ["rp"], kind: "msg", rate: 0.2, speed: 45 }]; return p; },
      },
      {
        short: "A real day", chapter: "insight", title: "A real day: 5,000 answers, about 100 wrong",
        body: ["At 5,000 answers a day, the judge marks every one and catches about <b>85 of the 100</b> wrong ones. It also flags 196 right ones, so a person clears <b>281 flags</b>.", "The person also reads <b>1%</b> of the rest at random. About 15 wrong answers still reach customers, against 99 with no judge. The sample also shows how often the judge itself misses."],
        table: { head: ["One day", "No judge, 1% read", "Judge and 1%"], rows: [["Wrong ones reaching customers", "99", "about 15"], ["Answers a person reads", "50", "328"], ["Checking cost", "£12.50", "£92.05"]] },
        callout: { kind: "idea", text: "Machines mark everything; people read what the machines doubt, plus a small random sample, and the sample checks the machines." },
        metrics: { caught: { v: "about 85 of 100", tone: "green" }, fa: "196, cleared by a person", cost: "£92.05 a day" },
        focus: ["judge", "person", "nojudge", "withjudge", "cust"],
        scene: (p) => { delete p.ents.tray; delete p.ents.cost; delete p.ents.rules;
          p.ents.nojudge = { type: "bar", x: 4.5, y: 12.5, v: 99, max: 100, ghost: true, w: 1.5, tint: "rose", label: "No judge", tags: [{ text: "99 reach customers", tone: "red" }] };
          p.ents.withjudge = { type: "bar", x: 8.5, y: 8.5, v: 15, max: 100, ghost: true, w: 1.5, tint: "green", label: "Judge and 1% sample", tags: [{ text: "about 15", tone: "green" }] };
          p.ents.cust = { type: "crowd", x: 13.5, y: 3.5, n: 4, label: "Customers" };
          p.links = { jp: L("judge", "person", { label: "281 flags", labelAt: 0.5 }), jc: L("judge", "cust", { style: "dashed" }) };
          p.flows = [{ route: ["jp"], kind: "msg", label: "flagged", rate: 0.35, speed: 40 }, { route: ["jc"], kind: "bad", rate: 0.12, speed: 40 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["<b>Exact match</b> flags every reworded right answer, so its alarms drown out its catches.", "<b>Rules</b> are free and exact, and blind to meaning. <b>Similarity</b> catches answers that wander off the subject.", "A <b>judge model</b> reads for meaning for about £2 per 1,000; a <b>person</b> catches nearly everything for about £250.", "<b>Stack them</b>: rules and a judge on everything, a person on what they flag, plus a small random sample."],
        metrics: { caught: { v: "6 of 7", tone: "green" }, fa: { v: "0", tone: "green" }, cost: { v: "about £148 per 1,000", tone: "amber" } },
        frame: "all",
        scene: (p) => { for (const k of ["nojudge", "withjudge", "cust"]) delete p.ents[k];
          p.ents.tray = Object.assign({}, tray, { fill: stacked }); p.ents.cost = price(147.83, "£148", "amber", "amber"); p.ents.rules = rules;
          p.ents.exact = Object.assign({}, exact, { state: "dim" }); p.ents.sim = Object.assign({}, sim, { state: "dim" });
          p.links = { ru: feed("rules"), ju: feed("judge"), rp: L("rules", "person", { via: [[-6.5, -16]] }), jp: L("judge", "person") }; p.flows = []; return p; },
      },
    ],
  };
})();
