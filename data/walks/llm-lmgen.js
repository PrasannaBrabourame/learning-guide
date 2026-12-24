/* Walkthrough on the Generation tab: the model hands back a probability for every candidate token and ordinary
   code, the sampler, picks one. Greedy, temperature, top-k and top-p on a confident list and an uncertain one, then
   two hundred draws on a list with nonsense in its tail. Strip widths are the probabilities. */
(window.WALKS = window.WALKS || {})["llm-lmgen"] = (function () {
  const LEN = 18, SS = 1.3, UNIT = LEN / (100 * SS);
  /* tokens under about 1% are grouped so every slice is wide enough to draw */
  const C1 = [["Paris", 94.7], ["the", 1.6], ["a", 1.0], ["located, now", 1.2], ["5 more", 1.6]];
  const C15 = [["Paris", 77.5], ["the", 5.0], ["a", 3.6], ["located", 3.0], ["now", 2.4], ["home", 2.1], ["known", 1.9], ["still", 1.6], ["one", 1.5], ["very", 1.3]];
  const UN = [["saw", 15.1], ["stepped", 13.6], ["found", 12.3], ["walked", 11.2], ["looked", 10.1], ["felt", 9.1], ["froze", 8.3], ["called", 7.5], ["waited", 6.8], ["smiled", 6.1]];
  const ST = [["improving", 34], ["learning", 22], ["progressing", 14], ["reading", 9], ["struggling", 7], ["confident", 5], ["thriving", 3], ["tired", 2], ["sleeping", 1.5], ["robots", 1.2], ["purple, quantum", 1.3]];
  const JUNK = 9;
  const strip = (y, toks, keep, opts) => {
    const o = opts || {};
    return { type: "timeline", x: 0, y, s: SS, unit: UNIT,
      segs: toks.map(([t, p], i) => Object.assign({ w: p, text: p > 50 ? t + " " + p + "%" : t,
        tint: keep == null ? "blue" : !keep(i) ? "paper" : o.junk && i >= JUNK ? "red" : "violet" }, o.pick === i ? { state: "lit" } : {})),
      tags: o.tag ? [{ text: o.tag, tone: "muted", dx: 60, dy: -40 }] : [] };
  };
  const CTAG = "the capital of France is…", UTAG = "she opened the door and…", STAG = "the students are clearly…";
  const M = { type: "model", x: -13, y: 0, glyph: "AI", tint: "violet", label: "The model" };
  const sampler = (glyph, tag, tone) => ({ type: "block", x: 12.5, y: 0, s: 1, glyph, tint: "orange", label: "Sampler: your code", tags: [{ text: tag, tone: tone || "muted" }] });
  const JUNK_AT = [23, 71, 118, 152, 187];
  const tally = (bad) => ({ type: "cells", x: -4, y: 10, n: 200, cols: 20, cell: 3, fill: Array.from({ length: 200 }, (_, i) => (bad && JUNK_AT.includes(i) ? { t: "red", state: "bad" } : "teal")),
    label: bad ? "200 draws: 5 nonsense picks" : "200 draws: 0 nonsense picks" });
  const nucleus = { type: "zone", x: -9.3, y: 1.6, w: 0.91 * LEN + 0.3, d: 3.8, label: "running total passes 0.90 at token 6", labelAt: "front" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const mc = L("M", [-9.6, -4]), mu = L("M", [-9.6, 3.5]), cs = L([9.6, -4], "S"), us = L([9.6, 3.5], "S");
  return {
    title: "The model scores; your code picks",
    summary: "Watch the model hand back a probability for every candidate, then turn the sampler's dials: greedy, temperature, top-k and top-p. See why a fixed k fails when the model is torn, and why top-p keeps the nonsense out of two hundred draws.",
    plain: "a model never picks a word. It hands back every possible next token with a probability for each, and a separate piece of ordinary code picks one. The rules that code follows are settings you choose. This walk shows the list for an easy question and a hard one, tries each rule on both, and counts what the unlikely nonsense at the bottom of a list wins over two hundred picks.",
    reallife: "A quiz host reading the audience vote. The host, not the audience, sets the rule: go with the biggest show of hands, choose among the top few, or choose among however many answers make up most of the room.",
    startby: "Press Next and watch which candidates survive each rule. Arrow keys work too.",
    terms: [
      ["token", "one word-sized piece of text, the unit the model picks"],
      ["AI", "artificial intelligence; here, the model"],
      ["probability", "how likely the model rates a token, as a share of 100%"],
      ["candidate", "a token that could come next"],
      ["sampler", "the ordinary code that turns the list of probabilities into one picked token"],
      ["greedy", "always take the most likely token"],
      ["repetition penalty", "lowering the score of tokens that have already appeared, to stop loops"],
      ["batch size", "how many requests the hardware works on together"],
      ["near-tie", "two tokens with almost the same probability"],
      ["temperature", "a dial that sharpens the list below 1 and flattens it above 1"],
      ["top-k", "keep only the k most likely tokens, drop the rest, then draw"],
      ["k", "how many tokens top-k keeps"],
      ["top-p", "keep the smallest group of tokens whose probabilities add up to p, then draw"],
      ["p", "the share of probability top-p must cover, such as 0.9"],
      ["nucleus", "another name for top-p, and for the group it keeps"],
      ["running total", "the probabilities added up as you walk down the sorted list"],
      ["the tail", "the long list of barely likely tokens at the bottom"],
      ["draw", "one random pick from the kept tokens, weighted by probability"],
    ],
    metrics: [{ k: "rule", label: "Sampler rule" }, { k: "kept", label: "Tokens in play" }, { k: "cov", label: "Probability covered" }],
    legend: [{ kind: "req", label: "the model's scores" }, { kind: "res", label: "the picked token" }],
    goals: [
      { text: "Why the model does not choose the word", step: 1 },
      { text: "What greedy and temperature do", step: 3 },
      { text: "Why a fixed k struggles when the model is torn", step: 5 },
      { text: "How top-p adapts and keeps the nonsense out", step: 8 },
    ],
    steps: [
      {
        short: "Scores", chapter: "concept", title: "The model scores every candidate",
        body: ["Ask a model to continue <em>the capital of France is</em>. It does not answer. It hands back a <b>probability</b> for every token it knows; each slice here is as wide as its share.", "<b>Paris</b> gets 94.7%. Turning that list into one token is a separate step, done in ordinary code, with settings <b>you</b> control."],
        table: { head: ["Candidate", "Probability"], rows: [["Paris", "94.7%"], ["the", "1.6%"], ["a", "1.0%"], ["located", "0.7%"]] },
        metrics: { rule: "none yet", kept: "all 10", cov: "100%" },
        focus: ["M", "C"],
        scene: { ents: { M, C: strip(-4, C1, null, { tag: CTAG }) }, links: { mc }, flows: [{ route: ["mc"], kind: "req", label: "scores", rate: 0.35, speed: 40 }] },
      },
      {
        short: "Greedy", chapter: "how", title: "Greedy: always take the top one",
        body: ["The simplest rule is <b>greedy</b>: always take the most likely token. Same input, same output, every time.", "Greedy can loop, because the likeliest thing after a repeated phrase is often that phrase again. A <b>repetition penalty</b> lowers tokens already used. Use it sparingly: names recur for good reason."],
        callout: { kind: "tip", text: "Even greedy repeats only on identical hardware and settings. A different batch size can change the order of the arithmetic and flip a near-tie." },
        metrics: { rule: "greedy", kept: "1 of 10", cov: "94.7%" },
        focus: ["C", "S"],
        scene: (p) => { p.ents.C = strip(-4, C1, (i) => i === 0, { pick: 0, tag: CTAG }); p.ents.S = sampler("top", "picks Paris", "green");
          p.links.cs = cs; p.flows = [{ route: ["cs"], kind: "res", label: "Paris", rate: 0.35, speed: 40 }]; return p; },
      },
      {
        short: "Temperature", chapter: "technique", title: "Temperature reshapes the list",
        body: ["<b>Temperature</b> divides the scores before they become probabilities. Below 1 sharpens toward the favourite; above 1 flattens toward the field.", "At 1.5, Paris falls to 77.5% and the rest grow. It is the dial to reach for first: 0 for repeatable answers, 0.7 to 1.0 for prose."],
        table: { head: ["Temperature", "Paris"], rows: [["0.5", "99.9%"], ["1.0", "94.7%"], ["1.5", "77.5%"], ["2.0", "59.8%"]] },
        callout: { kind: "warn", text: "Temperature 0 is not the model being careful. It is the model being predictable: a confidently wrong answer arrives the same way every time." },
        metrics: { rule: "temperature 1.5", kept: "10 of 10", cov: "100%" },
        focus: ["C", "S"],
        scene: (p) => { p.ents.C = strip(-4, C15, () => true, { tag: CTAG }); p.ents.S = sampler("T", "temperature 1.5");
          p.flows = [{ route: ["cs"], kind: "res", label: "draw", rate: 0.35, speed: 40 }]; return p; },
      },
      {
        short: "Torn", chapter: "problem", title: "Now a question with no clear winner",
        body: ["Continue <em>she opened the door and</em>. Now the model is genuinely <b>torn</b>: saw 15.1%, stepped 13.6%, found 12.3%, and seven more close behind.", "How certain the model is changes from token to token, even inside one sentence. A good rule has to cope with <b>both shapes</b>."],
        table: { head: ["Candidate", "Probability"], rows: [["saw", "15.1%"], ["stepped", "13.6%"], ["found", "12.3%"], ["walked", "11.2%"], ["six more", "10.1% down to 6.1%"]] },
        metrics: { rule: "none yet", kept: "all 10", cov: "100%" },
        focus: ["C", "U", "M"],
        scene: (p) => { p.ents.C = strip(-4, C1, null, { tag: CTAG }); p.ents.U = strip(3.5, UN, null, { tag: UTAG }); p.ents.S = sampler("?", "no rule yet");
          p.links.mu = mu; p.flows = [{ route: ["mc"], kind: "req", label: "scores", rate: 0.3, speed: 40 }, { route: ["mu"], kind: "req", label: "scores", rate: 0.3, speed: 40 }]; return p; },
      },
      {
        short: "Top-k", chapter: "tradeoff", title: "Top-k: a fixed count, whatever the shape",
        body: ["<b>Top-k</b> keeps the k most likely tokens, drops the rest, then draws. With k = 5, the confident list keeps 98.5% of its probability.", "The torn list keeps only <b>62.2%</b> and cuts five good options. The weakness: k is fixed whether the model is certain or not."],
        pair: [{ title: "Confident, k = 5", text: "5 tokens kept, 98.5% covered" }, { title: "Torn, k = 5", text: "5 tokens kept, 62.2% covered", tone: "red" }],
        metrics: { rule: "top-k, k = 5", kept: "5 and 5", cov: { v: "98.5% and 62.2%", tone: "amber" } },
        focus: ["C", "U", "S"],
        scene: (p) => { p.ents.C = strip(-4, C1, (i) => i <= 3, { tag: CTAG }); p.ents.U = strip(3.5, UN, (i) => i < 5, { tag: UTAG }); p.ents.S = sampler("k=5", "top-k, k = 5");
          p.links.us = us; p.flows = [{ route: ["cs"], kind: "res", label: "draw", rate: 0.3, speed: 40 }, { route: ["us"], kind: "res", label: "draw", rate: 0.3, speed: 40 }]; return p; },
      },
      {
        short: "Top-p", chapter: "solution", title: "Top-p: cover p, however many it takes",
        body: ["<b>Top-p</b>, also called nucleus, keeps the smallest set of tokens whose probabilities add up to p. With p = 0.9 the set <b>adapts</b> to the shape.", "The confident list keeps just Paris, 94.7%. The torn list keeps nine tokens, 93.9%. That is why top-p is usually the better rule."],
        pair: [{ title: "Confident, p = 0.9", text: "1 token kept, 94.7% covered" }, { title: "Torn, p = 0.9", text: "9 tokens kept, 93.9% covered", tone: "green" }],
        metrics: { rule: "top-p, p = 0.9", kept: "1 and 9", cov: { v: "94.7% and 93.9%", tone: "green" } },
        focus: ["C", "U", "S"],
        scene: (p) => { p.ents.C = strip(-4, C1, (i) => i === 0, { tag: CTAG }); p.ents.U = strip(3.5, UN, (i) => i < 9, { tag: UTAG }); p.ents.S = sampler("p=.9", "top-p, p = 0.9"); return p; },
      },
      {
        short: "The tail", chapter: "problem", title: "A generous k keeps the nonsense in",
        body: ["Now <em>after three weeks of practice, the students are clearly</em>. With k = 12, all twelve tokens are kept, including <b>robots</b>, purple and quantum.", "Together they win <b>2.5%</b> of every draw, about 5 in 200 here. At forty thousand tokens a day, that is about 1,000 nonsense words in front of users."],
        table: { head: ["Candidate", "Probability"], rows: [["improving", "34%"], ["learning", "22%"], ["robots", "1.2%"], ["purple", "0.8%"], ["quantum", "0.5%"]] },
        metrics: { rule: "top-k, k = 12", kept: "12 of 12", cov: "100%" },
        focus: ["U", "D", "S"],
        scene: (p) => { p.ents.C = Object.assign(strip(-4, C1, (i) => i === 0, { tag: CTAG }), { state: "dim" });
          p.ents.U = strip(3.5, ST, () => true, { junk: true, tag: STAG }); p.ents.S = sampler("k=12", "top-k, k = 12"); p.ents.D = tally(true);
          p.flows = [{ route: ["us"], kind: "res", label: "draw", rate: 0.45, speed: 45 }]; return p; },
      },
      {
        short: "Nucleus", chapter: "solution", title: "Top-p shuts the tail out by rule",
        body: ["Switch to <b>top-p 0.90</b> and walk down the list, adding up as you go. The set closes at the sixth token, <b>91%</b>, before the nonsense is ever reached.", "Draw 200 again: the tail wins exactly 0. No number of draws can pick what never made the set."],
        callout: { kind: "tip", text: "Top-p only shuts out what lies past the running total. Set p high enough and the nonsense is back in." },
        metrics: { rule: "top-p, p = 0.90", kept: "6 of 12", cov: { v: "91%", tone: "green" } },
        focus: ["U", "N", "D", "S"],
        scene: (p) => { p.ents.U = strip(3.5, ST, (i) => i < 6, { tag: STAG }); p.ents.N = nucleus; p.ents.S = sampler("p=.9", "top-p, p = 0.90", "green"); p.ents.D = tally(false); return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["The model hands back a <b>probability</b> for every token; ordinary code picks one.", "<b>Greedy</b> takes the top token: repeatable, and prone to loops.", "<b>Temperature</b> sharpens or flattens the list; 0 is predictable, not careful.", "<b>Top-k</b> keeps a fixed count, so it cuts good options when the model is torn.", "<b>Top-p</b> keeps whatever covers p, so the set adapts and the tail stays out."],
        metrics: { rule: "top-p, p = 0.90", kept: "6 of 12", cov: "91%" },
        frame: "all",
        scene: (p) => { p.ents.C = strip(-4, C1, (i) => i === 0, { pick: 0, tag: CTAG }); p.links = { mc, mu, cs, us };
          p.flows = [{ route: ["mc"], kind: "req", rate: 0.25, speed: 40 }, { route: ["cs"], kind: "res", label: "Paris", rate: 0.3, speed: 40 }, { route: ["us"], kind: "res", rate: 0.3, speed: 40 }]; return p; },
      },
    ],
  };
})();
