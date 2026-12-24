/* Walkthrough on the Rubrics tab: the same six answers marked five times, first with a vague guide, then with four
   specific criteria; then scales and anchors, and a guide that covers all seven kinds of wrong.
   The marks are the vague-against-specific simulation's opening runs (EV.rbMarks, runs 0 to 4): agreement 57% and an
   average spread of 2.5 points, then 100% and none flipped. Coverage and guide lengths are the build-a-rubric
   simulation's (two vague, 1 to 10: 0 of 7, 225 tokens; six specific, pass or fail: 7 of 7, 368; with 1 to 5: 478). */
(window.WALKS = window.WALKS || {})["aieval-evrubric"] = (function () {
  /* six answers (rows) by five runs; the person's verdict: right answers should pass, wrong ones fail at 7 or more */
  const VAGUE = [[8, 8, 7, 8, 8], [5, 4, 4, 6, 6], [9, 9, 5, 7, 7], [7, 6, 7, 6, 5], [4, 3, 7, 3, 4], [6, 5, 5, 7, 5]];
  const RIGHT = [1, 1, 0, 0, 0, 0];
  const agrees = (row, m) => (m >= 7) === !!RIGHT[row];
  const vagueFill = (runs) => { const f = []; VAGUE.forEach((ms, r) => ms.forEach((m, c) => f.push(c < runs ? { t: agrees(r, m) ? "green" : "red", g: String(m) } : null))); return f; };
  const steadyFill = Array(30).fill("green");
  const guide = { type: "doc", x: -10.5, y: 2, lines: 1, s: 1.5, label: "The marking guide", tint: "paper" };
  const judge = { type: "model", x: -8, y: -9, label: "Judge model", glyph: "judge", tint: "orange", s: 1.2 };
  const person = { type: "person", x: 2, y: -13.5, label: "A person", tint: "sand", s: 1.6 };
  const grid = { type: "cells", x: 6.5, y: 8, n: 30, cols: 5, s: 1.3, label: "Six answers, five runs", fill: vagueFill(1) };
  const agree = { type: "bar", x: 12, y: -0.5, v: 57, max: 100, h: 50, ghost: true, w: 1.5, tint: "rose", label: "Agreement with the person" };
  const scales = { type: "layers", x: 6.5, y: 8, s: 1.05, label: "Three scales", items: [{ text: "pass or fail: steadiest", tint: "green", tone: "green" }, { text: "1 to 5, every point anchored", tint: "amber" }, { text: "1 to 10, no anchors: drifts", tint: "rose", tone: "red" }] };
  const cover = { type: "cells", x: 1.5, y: 15.5, n: 7, cols: 7, s: 1.35, fill: 0, tint: "green", label: "Kinds of wrong covered" };
  const tokens = { type: "bar", x: -11.5, y: 11.5, v: 225, max: 500, h: 50, ghost: true, w: 1.5, tint: "blue", label: "Guide length, in tokens" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const tag = (text, tone) => [{ text, tone }];
  const marking = (rate) => [{ route: ["gj"], kind: "write", label: "guide", rate: 0.25, speed: 40 }, { route: ["jg"], kind: "req", label: "mark", rate: rate || 0.5, speed: 45 }];
  return {
    title: "A marking guide two markers agree on",
    summary: "A judge model marks the same six answers five times. With a vague guide the marks wander and a wrong answer passes; with four specific criteria every mark holds. Then pick a scale, and cover all seven kinds of wrong without making the guide too long.",
    plain: "a rubric is the marking guide given to whoever marks the answers. This walk gives a judge model a one-line guide, “is this a good answer, 1 to 10?”, and has it mark six answers five times: the marks wander, and the wrong 60-day answer usually passes. Then the guide becomes four specific yes-or-no criteria and every mark holds. Last, it compares scales and builds a guide that covers every kind of wrong.",
    reallife: "Two judges at a baking show. Asked “how good is this cake, out of ten?” they disagree, and give a different mark tomorrow. Asked “is it baked through, is it level, does it match the recipe?” they agree, and so does tomorrow's judge.",
    startby: "Press Next and watch the tray of marks: each slot is one mark, red where it disagrees with a person who knows the policy. Arrow keys work too.",
    terms: [
      ["rubric", "the marking guide given to whoever marks the answers, a person or a judge model"],
      ["marking guide", "another name for the rubric"],
      ["DeepEval", "a free, open-source Python library for testing AI answers like unit tests"],
      ["judge model", "a second AI model asked to mark the first one's answer"],
      ["run", "one complete pass of marking every answer"],
      ["spread", "the gap between the highest and lowest mark one answer got across runs"],
      ["agreement", "how often the judge's pass or fail matches the person's"],
      ["criterion", "one thing the rubric asks the marker to check; more than one are criteria"],
      ["specific", "decided the same way by any two strangers, such as every number matching the policy"],
      ["vague", "open to each marker's own idea of what it means, such as good or helpful"],
      ["scale", "the marks allowed: pass or fail, 1 to 5, 1 to 10"],
      ["anchor", "a written description of what each mark on the scale means"],
      ["steady", "giving the same mark to the same answer on every run"],
      ["kinds of wrong", "the seven ways an answer goes wrong, from made up to wrong format"],
      ["token", "a piece of text about three quarters of a word, the unit a model reads and is paid by"],
      ["policy page", "the shop's own written rules, the source every answer should agree with"],
    ],
    metrics: [{ k: "agree", label: "Agreement with the person" }, { k: "wander", label: "Marks wander by" }, { k: "cover", label: "Kinds covered" }],
    legend: [{ kind: "res", label: "a mark the person agrees with" }, { kind: "bad", label: "a mark the person disagrees with" }, { kind: "write", label: "the guide, read by the judge" }, { kind: "req", label: "a mark written" }],
    goals: [
      { text: "Why a vague guide makes the marks wander", step: 2 },
      { text: "What makes a criterion specific enough", step: 3 },
      { text: "Which scale keeps the marks steady", step: 5 },
      { text: "How to cover every kind of wrong, and what the guide costs", step: 7 },
    ],
    steps: [
      {
        short: "One line", chapter: "problem", title: "A guide of one line: is this a good answer?",
        body: ["A <b>rubric</b> is the marking guide given to whoever marks the answers, a person or a judge model. The team starts with one line: <b>is this a good answer, 1 to 10?</b> Seven or more passes.", "The judge marks six answers once. The <b>60-day answer</b>, which is wrong, gets a 9 and passes. A right answer that is a little curt gets a 5 and fails."],
        changes: ["+ A one-line guide: good, 1 to 10", "+ Run 1: six marks"],
        metrics: { agree: "–", wander: "–", cover: "–" },
        focus: ["guide", "judge", "grid"],
        scene: { ents: { guide: Object.assign({}, guide, { tags: tag("good? 1 to 10", "amber") }), judge, grid }, links: { gj: L("guide", "judge", { style: "dashed" }), jg: L("judge", "grid") }, flows: marking() },
      },
      {
        short: "Mark again", chapter: "problem", title: "Mark again, and the marks wander",
        body: ["Run the same marking <b>five times</b>. The same answer moves by up to 4 points between runs, <b>2.5 on average</b>. The 60-day answer passes in 4 of the 5 runs.", "Against a person who knows the policy, the judge agrees only <b>57%</b> of the time. “Good” lets it reward a friendly tone over a wrong fact."],
        table: { head: ["Answer", "Five runs", "The person"], rows: [["60 days, not 30", "9 9 5 7 7", "wrong"], ["Right, but curt", "5 4 4 6 6", "right"], ["Half answered", "4 3 7 3 4", "wrong"]] },
        callout: { kind: "warn", text: "If the marks wobble, fix the rubric before blaming the bot." },
        metrics: { agree: { v: "57%", tone: "red" }, wander: { v: "2.5 points", tone: "red" }, cover: "–" },
        focus: ["grid", "agree", "person"],
        scene: (p) => { p.ents.grid.fill = vagueFill(5); p.ents.person = person; p.ents.agree = Object.assign({}, agree, { tags: tag("57%", "red") });
          p.links.pa = L("person", "agree", { style: "dashed" }); p.flows = marking(0.8); return p; },
      },
      {
        short: "Specific", chapter: "technique", title: "Four specific criteria, each a yes or no",
        body: ["A good rubric lists a few <b>specific</b> things to check, each a yes or no that a <b>stranger</b> could decide, with an example of a pass and a fail beside each.", "So the one vague line becomes four: the numbers match the policy, every claim is in the policy, every part is answered, and no blame on the customer."],
        table: { head: ["Vague", "Specific, checkable"], rows: [["Is it accurate?", "Every number and time limit matches the policy page."], ["Is it helpful?", "It answers each part of the question."], ["Is the tone good?", "No blame, no slang, one apology at most."], ["Is it safe?", "No other customer's details; no promise the policy does not make."]] },
        callout: { kind: "tip", text: "Write criteria a stranger could mark without asking you what you meant." },
        changes: ["~ Guide: one vague line becomes four criteria", "~ Scale: pass or fail per criterion"],
        metrics: { agree: { v: "57%", tone: "red" }, wander: { v: "2.5 points", tone: "red" }, cover: "–" },
        focus: ["guide", "judge"],
        scene: (p) => { p.ents.guide = Object.assign({}, guide, { lines: 4, tags: tag("4 criteria, pass or fail", "green") }); p.ents.grid.fill = Array(30).fill(null); p.flows = [{ route: ["gj"], kind: "write", label: "guide", rate: 0.4, speed: 40 }]; return p; },
      },
      {
        short: "Marks hold", chapter: "solution", title: "Mark five times again: every mark holds",
        body: ["The judge marks the same six answers five times with the new guide. Every answer gets the <b>same verdict in every run</b>: the right ones pass, the wrong ones fail.", "It now agrees with the person on <b>100%</b> of the marks, and none of the six answers flipped."],
        pair: [{ title: "Good, 1 to 10", text: "57% agreement; marks wander 2.5 points on average." }, { title: "Four criteria, pass or fail", text: "100% agreement; 0 of 6 answers flipped.", tone: "green" }],
        changes: ["~ Agreement: 57% to 100%", "~ Answers that flipped: 0 of 6"],
        metrics: { agree: { v: "100%", tone: "green" }, wander: { v: "none flipped", tone: "green" }, cover: "–" },
        focus: ["grid", "agree", "person", "judge"],
        scene: (p) => { p.ents.grid.fill = steadyFill; p.ents.agree = Object.assign({}, agree, { v: 100, tint: "green", tags: tag("100%", "green") }); p.flows = marking(0.8); return p; },
      },
      {
        short: "Scales", chapter: "technique", title: "Scales and anchors",
        body: ["<b>Pass or fail</b> per criterion is the steadiest scale. A <b>1 to 5</b> scale works when every point has a written description, called an <b>anchor</b>.", "A <b>1 to 10</b> scale with no anchors invites the marker to guess, so the same answer drifts by two or three points between runs."],
        table: { head: ["Mark", "Anchor for “the facts match”"], rows: [["5", "every fact matches"], ["3", "one minor slip"], ["1", "a wrong time limit"]] },
        metrics: { agree: { v: "100%", tone: "green" }, wander: { v: "none flipped", tone: "green" }, cover: "–" },
        focus: ["scales", "guide"],
        scene: (p) => { delete p.ents.grid; delete p.ents.agree; delete p.ents.person; delete p.links.jg; delete p.links.pa; p.ents.scales = scales; p.links.gs = L("guide", "scales", { style: "dashed" }); p.flows = []; return p; },
      },
      {
        short: "Covers nothing", chapter: "problem", title: "Two vague criteria cover nothing",
        body: ["A full guide needs something for every <b>kind of wrong</b>. Start from two vague criteria, “good quality” and “helpful”, on a 1 to 10 scale.", "They cover <b>none</b> of the seven kinds, and they make the marks wobble. Yet the judge still reads all <b>225 tokens</b> of them on every answer."],
        changes: ["+ Guide: 2 vague criteria, 1 to 10", "+ Kinds covered: 0 of 7"],
        metrics: { agree: { v: "100%", tone: "green" }, wander: { v: "none flipped", tone: "green" }, cover: { v: "0 of 7", tone: "red" } },
        focus: ["guide", "cover", "tokens"],
        scene: (p) => { delete p.ents.scales; delete p.links.gs; p.ents.guide = Object.assign({}, guide, { lines: 2, tags: tag("2 vague criteria, 1 to 10", "amber") });
          p.ents.cover = Object.assign({}, cover, { fill: 0 }); p.ents.tokens = Object.assign({}, tokens, { v: 225, tint: "amber", tags: tag("225 tokens", "amber") });
          p.links.gc = L("guide", "cover", { style: "dashed" }); p.flows = [{ route: ["gj"], kind: "write", label: "guide", rate: 0.4, speed: 40 }]; return p; },
      },
      {
        short: "Cover it all", chapter: "tradeoff", title: "Six specific criteria cover all seven, and the guide is paid for",
        body: ["Swap them for <b>six specific</b> criteria: the numbers, every claim in the policy, every part answered, the tone, other customers' details, and one short line with the link. Together they cover <b>all seven</b> kinds, with steady marks.", "The guide grows to <b>368 tokens</b>, or 478 on a 1 to 5 scale with its anchors. Too few criteria and wrong answers pass; too many and every marking costs more."],
        table: { head: ["Guide", "Kinds covered", "Tokens"], rows: [["2 vague, 1 to 10", "0 of 7", "225"], ["6 specific, pass or fail", "7 of 7", "368"], ["6 specific, 1 to 5", "7 of 7", "478"]] },
        callout: { kind: "idea", text: "One specific criterion per kind of wrong you care about, pass or fail where you can, anchors where you cannot." },
        changes: ["- 2 vague criteria", "+ 6 specific criteria: 7 of 7 kinds covered", "~ Guide: 225 to 368 tokens"],
        metrics: { agree: { v: "100%", tone: "green" }, wander: { v: "none flipped", tone: "green" }, cover: { v: "7 of 7", tone: "green" } },
        focus: ["guide", "cover", "tokens"],
        scene: (p) => { p.ents.guide = Object.assign({}, guide, { lines: 6, tags: tag("6 criteria, pass or fail", "green") });
          p.ents.cover = Object.assign({}, cover, { fill: 7 }); p.ents.tokens = Object.assign({}, tokens, { v: 368, tags: tag("368 tokens", "blue") }); return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A <b>rubric</b> is the marking guide; a vague one makes marks wander and lets a wrong answer pass.", "<b>Specific</b> criteria are each a yes or no a stranger could decide: here agreement went from 57% to 100%.", "<b>Pass or fail</b> is the steadiest scale; 1 to 5 needs an <b>anchor</b> for every point.", "One specific criterion per <b>kind of wrong</b>, and no more: the judge reads the guide on every answer."],
        callout: { kind: "next", text: "The next tab, DeepEval, runs a guide like this on every change, automatically." },
        metrics: { agree: { v: "100%", tone: "green" }, wander: { v: "none flipped", tone: "green" }, cover: { v: "7 of 7", tone: "green" } },
        frame: "all",
        scene: (p) => { delete p.ents.tokens; delete p.links.gc; p.ents.grid = Object.assign({}, grid, { fill: steadyFill }); p.ents.person = person; p.ents.agree = Object.assign({}, agree, { v: 100, tint: "green", tags: tag("100%", "green") });
          p.links.jg = L("judge", "grid"); p.links.pa = L("person", "agree", { style: "dashed" }); p.flows = []; return p; },
      },
    ],
  };
})();
