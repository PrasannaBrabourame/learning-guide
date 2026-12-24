/* Walkthrough on the Found vs flagged tab: the lab's class of twenty, four of whom need reading support.
   Screener v1 flags Mira, Ben, Lena, Kai and Tara (precision 0.60, recall 0.75, Noor missed); screener v2
   flags only Mira and Ben (precision 1.00, recall 0.50, Lena and Noor missed). F1 is 0.667 for both, F2 falls
   from 0.714 to 0.556. A miss costs a term of help, a false flag twenty teacher minutes. All from the tab. */
(window.WALKS = window.WALKS || {})["metrics-mflag"] = (function () {
  /* the class, in the tab's grid order: the four who need support fill the front row */
  const NAMES = ["Mira", "Ben", "Lena", "Noor", "Kai", "Tara", "Ravi", "Suki", "Tom", "Ana", "Leo", "Zara", "Josh", "Emma", "Priya", "Sam", "Ivy", "Dan", "Yuki", "Rosa"];
  const NEED = new Set(["Mira", "Ben", "Lena", "Noor"]);
  const glyphs = NAMES.map((n, i) => (i < 6 ? n[0] : ""));
  /* violet: needs support; green: found; red: missed; amber: flagged without needing it; slate: fine, not flagged */
  const colour = (flags) => NAMES.map((n) => (flags ? (NEED.has(n) ? (flags.has(n) ? "green" : "red") : flags.has(n) ? "amber" : "slate") : NEED.has(n) ? "violet" : "slate"));
  const V1 = new Set(["Mira", "Ben", "Lena", "Kai", "Tara"]), V2 = new Set(["Mira", "Ben"]);
  const cls = { type: "cells", x: 0, y: 0, n: 20, cols: 5, s: 1.5, label: "The class of twenty", fill: colour(null), glyphs };
  const teacher = { type: "person", x: -7, y: -8, s: 1.3, tint: "sand", label: "Their teacher", tags: [{ text: "4 need help", tone: "violet" }] };
  const scr = (v, tag) => ({ type: "chip", x: -10, y: 5, s: 1.25, glyph: "AI", tint: "blue", label: "Screener " + v, tags: [{ text: tag, tone: "blue" }] });
  const bar = (x, y, label, v, tint, text, tone) => ({ type: "bar", x, y, v, max: 1, ghost: true, w: 1.3, s: 0.85, tint, label, tags: [{ text, tone }] });
  const rec = (v, tone, t) => bar(6, -6, "Recall", v, t || "green", v.toFixed(2), tone || "green");
  const prec = (v, tone, t) => bar(9, -9, "Precision", v, t || "amber", v.toFixed(2), tone || "amber");
  const f1 = (v) => bar(12, -12, "F1", v, "blue", v.toFixed(3), "blue");
  const f2 = (v, extra) => Object.assign(bar(15, -15, "F2", v, "violet", v.toFixed(3), "violet"), extra || {});
  const lost = (n) => ({ type: "stack", x: 13, y: 5, n, max: 2, s: 1.3, tint: "red", label: "Terms lost", tags: [{ text: n + (n === 1 ? " term" : " terms"), tone: "red" }] });
  const mins = (n) => ({ type: "stack", x: 18, y: 1, n, max: 2, s: 1.3, tint: "amber", label: "Teacher time", tags: [{ text: n * 20 + " min", tone: n ? "amber" : "green" }] });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const flagging = [{ route: ["sf"], kind: "req", label: "flag", rate: 0.5, speed: 46 }];
  return {
    title: "Two screeners, the same F1, twice the misses",
    summary: "The class of twenty, four of whom need reading support. Screener v1 finds three and flags two by mistake; screener v2 flags only sure cases and misses twice as many. Watch recall and precision move while F1 stays exactly where it was, then see F2 price the miss.",
    plain: "two numbers answer two different questions. Recall asks how many of the learners who needed help you found. Precision asks how many of the learners you flagged really needed it. This walk runs two versions of the screener over the lab's class of twenty. One blended score, F1, calls them equal, though one misses twice as many learners.",
    reallife: "Two fishing nets. One brings up three of the four fish you wanted, plus two old boots. The other brings up two fish and nothing else. A single net score can rate them the same, even though the second net lost twice as many fish.",
    startby: "Press Next to meet the class. Then watch the colours in the tray, the bars and the two piles as screener v1 is swapped for v2. Arrow keys work too.",
    terms: [
      ["screener", "the AI that reads each learner's notes and flags who may need reading support"],
      ["flag", "the screener says this learner needs support, so a teacher follows up"],
      ["found", "a learner who needed support and was flagged, in green"],
      ["missed", "a learner who needed support and was not flagged, in red"],
      ["false flag", "a learner flagged who did not need support, in amber: twenty minutes of a teacher's time"],
      ["recall", "of the learners who needed support, the share you found"],
      ["precision", "of the learners you flagged, the share who really needed support"],
      ["F1", "one number that blends precision and recall, and treats both mistakes as equally bad"],
      ["F2", "the same blend, but a miss counts four times as much as a false flag"],
      ["term of help", "a school term of reading support, lost when a learner who needs it is missed"],
      ["v1, v2", "version one and version two of the same screener"],
    ],
    metrics: [{ k: "ver", label: "Screener" }, { k: "miss", label: "Missed, of 4" }, { k: "f1", label: "F1" }, { k: "f2", label: "F2" }],
    legend: [{ kind: "req", label: "a learner being flagged" }],
    goals: [
      { text: "What recall and precision each count", step: 3 },
      { text: "Why a miss and a false flag have different bills", step: 4 },
      { text: "How F1 can tie two screeners that miss different numbers", step: 7 },
      { text: "What F2 changes, and why the pair still matters", step: 8 },
    ],
    steps: [
      {
        short: "The class", chapter: "problem", title: "Twenty learners, four who need help",
        body: ["One class of twenty. Their teacher says <b>four learners</b> genuinely need high reading support: Mira, Ben, Lena and Noor, the four violet ones in the tray.", "The other sixteen are fine. A screener will read every learner's notes and <b>flag</b> the ones it thinks need help."],
        table: { head: ["Learners", "Who"], rows: [["Need support", "Mira, Ben, Lena, Noor"], ["Fine", "the other 16"]] },
        metrics: { ver: "–", miss: "–", f1: "–", f2: "–" },
        focus: ["cls", "teacher"],
        scene: { ents: { cls, teacher, scr: scr("v1", "not run yet") }, links: { tc: L("teacher", "cls", { style: "dashed" }) }, flows: [] },
      },
      {
        short: "Screener v1", chapter: "how", title: "Screener v1 flags five learners",
        body: ["Screener v1 flags five. Three of them need help: <b>Mira, Ben and Lena</b>, now green. Two do not: Kai and Tara, in amber, are <b>false flags</b>.", "Noor needs help and was not flagged. She is <b>missed</b>, in red."],
        changes: ["+ 5 flagged: 3 found, 2 false flags", "- Noor missed"],
        metrics: { ver: "v1", miss: { v: "1", tone: "amber" }, f1: "–", f2: "–" },
        focus: ["cls", "scr"],
        scene: (p) => { p.ents.cls.fill = colour(V1); p.ents.scr = scr("v1", "flags 5"); delete p.links.tc; p.links.sf = L("scr", "cls"); p.flows = flagging; return p; },
      },
      {
        short: "Two numbers", chapter: "concept", title: "Found and flagged: recall and precision",
        body: ["<b>Recall</b> asks: of the four who needed help, how many did we find? Three, so 0.75.", "<b>Precision</b> asks: of the five we flagged, how many needed it? Three, so 0.60. Two questions, two numbers."],
        pair: [{ title: "Recall 0.75", text: "3 found, of the 4 who needed help." }, { title: "Precision 0.60", text: "3 right, of the 5 flagged." }],
        metrics: { ver: "v1", miss: { v: "1", tone: "amber" }, f1: "–", f2: "–" },
        focus: ["cls", "rec", "prec"],
        scene: (p) => { p.ents.rec = rec(0.75); p.ents.prec = prec(0.6); p.flows = []; return p; },
      },
      {
        short: "The bill", chapter: "insight", title: "Two mistakes, two very different bills",
        body: ["Recall 0.75 means <b>Noor gets no help this term</b>. Precision 0.60 means two of the five follow-ups were unnecessary: <b>forty teacher minutes</b>.", "One mistake costs a learner a term. The other costs a teacher twenty minutes. They are not the same size."],
        table: { head: ["Mistake", "Who", "Bill"], rows: [["Missed", "Noor", "1 term of help"], ["False flag", "Kai, Tara", "40 teacher minutes"]] },
        metrics: { ver: "v1", miss: { v: "1", tone: "amber" }, f1: "–", f2: "–" },
        focus: ["cls", "lost", "mins"],
        scene: (p) => { p.ents.lost = lost(1); p.ents.mins = mins(2); return p; },
      },
      {
        short: "One number", chapter: "technique", title: "F1 blends the two into one score",
        body: ["Committees like one number. <b>F1</b> blends precision and recall into a single score, and it treats both mistakes as <b>equally bad</b>.", "For screener v1, F1 is 0.667. Keep an eye on that bar."],
        metrics: { ver: "v1", miss: { v: "1", tone: "amber" }, f1: "0.667", f2: "–" },
        focus: ["rec", "prec", "f1"],
        scene: (p) => { p.ents.f1 = f1(0.667); return p; },
      },
      {
        short: "Screener v2", chapter: "tradeoff", title: "Screener v2: no false flags, more misses",
        body: ["A colleague tunes <b>screener v2</b> to stop false flags. It flags only Mira and Ben, both rightly, so precision rises to <b>1.00</b>.", "But Lena joins Noor on the missed list. Recall falls to <b>0.50</b>."],
        changes: ["~ Flagged: 5 → 2", "~ Precision: 0.60 → 1.00", "~ Recall: 0.75 → 0.50", "- Lena now missed too"],
        metrics: { ver: { v: "v2", tone: "amber" }, miss: { v: "2", tone: "red" }, f1: "0.667", f2: "–" },
        focus: ["cls", "scr", "rec", "prec"],
        scene: (p) => { p.ents.cls.fill = colour(V2); p.ents.scr = scr("v2", "flags 2"); p.ents.rec = rec(0.5, "red", "rose"); p.ents.prec = prec(1, "green", "green"); p.ents.lost = lost(2); p.ents.mins = mins(0); p.flows = flagging; return p; },
      },
      {
        short: "F1 is blind", chapter: "problem", title: "The missed learners doubled. F1 did not move.",
        body: ["Screener v1 scored F1 0.667. Screener v2 scores <b>0.667</b> too, identical to three decimals.", "Meanwhile the bill changed: <b>two terms of help lost</b> instead of one, to save forty teacher minutes. A score that prices both mistakes the same cannot see the difference."],
        table: { head: ["", "v1", "v2"], rows: [["Precision", "0.60", "1.00"], ["Recall", "0.75", "0.50"], ["F1", "0.667", "0.667"], ["Missed", "1", "2"]] },
        metrics: { ver: { v: "v2", tone: "amber" }, miss: { v: "2", tone: "red" }, f1: { v: "0.667, unchanged", tone: "red" }, f2: "–" },
        focus: ["f1", "lost", "mins"],
        scene: (p) => { p.ents.f1 = Object.assign(f1(0.667), { tags: [{ text: "0.667", tone: "blue" }, { text: "v1 was 0.667", tone: "red" }] }); p.flows = []; return p; },
      },
      {
        short: "F2", chapter: "solution", title: "F2 makes a miss cost more",
        body: ["<b>F2</b> is the same blend, but a miss counts <b>four times</b> as much as a false flag. It falls from 0.714 for v1 to 0.556 for v2: the only headline that noticed.", "F1 is not neutral. Weighing both mistakes equally is a cost decision somebody made for you. <b>Say the costs out loud</b>, then choose the weighting."],
        callout: { kind: "idea", text: "Track precision and recall as a pair. If someone wants one number for screening, give them F2, with the pair underneath." },
        metrics: { ver: { v: "v2", tone: "amber" }, miss: { v: "2", tone: "red" }, f1: "0.667", f2: { v: "0.714 → 0.556", tone: "green" } },
        focus: ["f1", "f2", "lost"],
        scene: (p) => { p.ents.f1 = f1(0.667); p.ents.f2 = f2(0.556, { tags: [{ text: "0.556", tone: "violet" }, { text: "v1 was 0.714", tone: "muted" }] }); return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["<b>Recall</b>: of those who needed help, how many you found. <b>Precision</b>: of those you flagged, how many needed it.", "A miss costs a learner a <b>term of help</b>; a false flag costs a teacher <b>twenty minutes</b>.", "<b>F1</b> weighs both mistakes the same, so v1 and v2 tie at 0.667 while the misses double.", "<b>F2</b> counts a miss four times a false flag. Flag less and precision rises; flag everyone and recall rises. Neither is free, so track the pair."],
        metrics: { ver: { v: "v2", tone: "amber" }, miss: { v: "2", tone: "red" }, f1: "0.667", f2: "0.556" },
        frame: "all",
        scene: (p) => { p.ents.f2 = f2(0.556); return p; },
      },
    ],
  };
})();
