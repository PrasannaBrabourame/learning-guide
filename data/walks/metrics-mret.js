/* Walkthrough on The retrieval ceiling tab: before the model writes about Mira, a search fetches curriculum
   passages. The right one (Blending sounds) is at rank 4; rank 2 is a table separator row. A window of three
   grounds the report in letter recognition and letter formation, and the groundedness judge still passes it.
   Recall@3 0.00; at four, Recall@4 1.00 and nDCG 0.43; chunk health 2/3 then 3/4. About fifty real profiles,
   each with the passage a specialist says is right: one afternoon of expert time. All from the tab. */
(window.WALKS = window.WALKS || {})["metrics-mret"] = (function () {
  const P = [["Letter recognition", 0, 0], ["Table row (noise)", 0, 1], ["Letter formation", 0, 0], ["Blending sounds", 1, 0], ["Listening", 0, 0]];
  /* k: how many passages the prompt carries (null: not yet chosen) */
  const items = (k, marked) => P.map(([text, right, noise], i) => {
    if (!marked) return { text, tint: "slate", tone: "muted" };
    const inWin = k != null && i < k;
    return { text, tint: right ? (k == null ? "green" : inWin ? "green" : "red") : noise ? (inWin ? "amber" : "slate") : inWin ? "blue" : "slate", tone: right ? "green" : noise ? "amber" : inWin ? "blue" : "muted" };
  });
  const results = (k, marked, tag) => ({ type: "layers", x: -5, y: 1, s: 1, size: 44, h: 7, taper: 0.5, label: "What the search returned", items: items(k, marked), tags: tag ? [tag] : [] });
  const notes = { type: "doc", x: -13, y: 7, s: 1.35, lines: 4, tint: "paper", label: "Mira's notes", tags: [{ text: "about blending sounds", tone: "violet" }] };
  const win = (k, tag) => ({ type: "cells", x: 7, y: -4, n: k, cols: k, s: 1.5, label: "The prompt's window", glyphs: ["1", "2", "3", "4"],
    fill: [["blue"], ["amber"], ["blue"], ["green"]].slice(0, k).map((t) => t[0]), tags: tag ? [tag] : [] });
  const report = (good) => ({ type: "doc", x: 13, y: -10, s: 1.35, lines: 5, tint: "paper", label: "Mira's report", tags: [{ text: good ? "about blending" : "about letters", tone: good ? "green" : "red" }] });
  const judge = (tag) => ({ type: "chip", x: 18, y: -4, s: 1.2, glyph: "JUDGE", tint: "orange", label: "Groundedness judge", tags: [tag] });
  const bar = (x, y, label, v, tint, text, tone) => ({ type: "bar", x, y, v, max: 1, ghost: true, w: 1.3, s: 0.8, tint, label, tags: [{ text, tone }] });
  const profiles = { type: "doc", x: -4, y: 13, s: 1.35, pile: 4, lines: 4, tint: "paper", label: "50 real profiles", tags: [{ text: "one afternoon", tone: "green" }, { text: "measures Recall@k", tone: "green" }] };
  const expert = { type: "person", x: -10, y: 15, s: 1.3, tint: "sand", label: "A specialist" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const T = (text, tone) => ({ text, tone });
  return {
    title: "The right evidence is fourth, and the window takes three",
    summary: "Before the model writes Mira's report, a search fetches curriculum passages. The right one comes back fourth and the prompt carries three, so the report is grounded in the wrong evidence and every later check still passes. Two numbers would have caught it.",
    plain: "before an AI writes a report, a search step fetches passages for it to work from. If the right passage is not among the ones it is handed, the report is written fluently from the wrong evidence. Every check after it still passes, because each check only sees what was fetched. This walk follows Mira's report, finds the number that would have caught it, and the label-free count nobody was watching.",
    reallife: "A clerk fetches three files from a cabinet for a case worker writing an assessment. If the right file was fourth in the drawer, the assessment is written beautifully from the wrong files. The case worker did nothing wrong and cannot see the problem.",
    startby: "Press Next to run the search. Then watch the coloured layers, the slots in the prompt's window and the report's tag as the window grows from three to four. Arrow keys work too.",
    terms: [
      ["search step", "the retrieval step that fetches passages before the model writes a word"],
      ["passage", "one fetched piece of a curriculum document, also called a chunk"],
      ["rank", "a passage's place in the search results, best match first"],
      ["noise", "a fetched chunk that is page furniture, such as a table's separator row, not content"],
      ["the prompt's window", "the context window: how many passages the model can be handed at once"],
      ["grounded", "every claim in the report traceable to something that was actually fetched"],
      ["judge", "a model that scores another model's output; here the groundedness judge scores the report against the passages it was given"],
      ["the judge's verdict", "PASS means the judge found the report sticks to what it was given"],
      ["Recall@k", "was the right passage anywhere in the top k passages fetched: 1.00 yes, 0.00 no"],
      ["nDCG", "credit for ranking the right passage near the top, not just finding it: 1.00 if it came first"],
      ["chunk health", "the share of fetched chunks that are real content, not page furniture; needs no labels"],
      ["query set", "real learner profiles, each paired with the passage a specialist says is right"],
      ["search index", "the store the search looks passages up in; rebuilding it can reshuffle the ranks"],
      ["specialist", "a curriculum expert who knows which passage each profile should fetch"],
    ],
    metrics: [{ k: "win", label: "Window takes" }, { k: "rec", label: "Recall@k" }, { k: "ndcg", label: "nDCG" }, { k: "judge", label: "Judge says" }],
    legend: [{ kind: "req", label: "the search" }, { kind: "msg", label: "the report being written" }, { kind: "res", label: "the judge's verdict" }],
    goals: [
      { text: "Why a wrong window grounds the report in the wrong evidence", step: 3 },
      { text: "Why every check after the search still passes", step: 4 },
      { text: "What Recall@k and nDCG would have said", step: 6 },
      { text: "The count that needs no labels, and the query set that does", step: 8 },
    ],
    steps: [
      {
        short: "Search", chapter: "concept", title: "Before a word is written, a search runs",
        body: ["Mira's teacher's notes are about <b>blending sounds</b>. Before the model writes her report, a <b>search step</b> fetches curriculum passages for it to work from.", "The search returns five passages, best match first."],
        metrics: { win: "–", rec: "–", ndcg: "–", judge: "–" },
        focus: ["notes", "results"],
        scene: { ents: { notes, results: results(null, false) }, links: { s: L("notes", "results") }, flows: [{ route: ["s"], kind: "req", label: "search", rate: 0.45, speed: 42 }] },
      },
      {
        short: "Five back", chapter: "how", title: "The right passage comes back fourth",
        body: ["Read the results. The right passage, <b>Blending sounds</b>, is at <b>rank 4</b>. Three others outranked it.", "And rank 2 is not content at all: it is a table's separator row, <b>page furniture</b> chopped out of a document."],
        table: { head: ["Rank", "Passage"], rows: [["1", "Letter recognition (reading, unit 1)"], ["2", "a table separator row: noise"], ["3", "Letter formation (writing, unit 3)"], ["4", "Blending sounds (reading, unit 2): the right one"], ["5", "Listening comprehension (oral, unit 1)"]] },
        metrics: { win: "–", rec: "–", ndcg: "–", judge: "–" },
        focus: ["results", "notes"],
        scene: (p) => { p.ents.results = results(null, true); p.flows = []; return p; },
      },
      {
        short: "Top 3", chapter: "problem", title: "The window takes three",
        body: ["The prompt's window carries the <b>top three</b>: letter recognition, the table row and letter formation. Blending sounds, at rank 4, is left out, in red.", "So Mira's report is grounded in <b>letter recognition and letter formation</b>. Fluent, confident, and about the wrong thing."],
        changes: ["+ Window: ranks 1 to 3", "- Blending sounds left out", "+ Report written about letters"],
        metrics: { win: "top 3", rec: "–", ndcg: "–", judge: "–" },
        focus: ["results", "win", "report"],
        scene: (p) => { p.ents.results = results(3, true); p.ents.win = win(3); p.ents.report = report(false);
          p.links.w = L("results", "win"); p.links.r = L("win", "report"); p.flows = [{ route: ["r"], kind: "msg", label: "writes", rate: 0.4, speed: 40 }]; return p; },
      },
      {
        short: "Still passes", chapter: "problem", title: "Every check after it still passes",
        body: ["The <b>groundedness judge</b> checks the report against what it was given. The report matches it perfectly, so the judge says <b>PASS</b>.", "No judge can see evidence that was never fetched. The prose is fluent and consistent, and still wrong. Retrieval is the <b>ceiling</b> on everything after it."],
        callout: { kind: "warn", text: "A passing judge downstream of a bad search is not good news. It is the failure, wearing a green tick." },
        metrics: { win: "top 3", rec: "–", ndcg: "–", judge: { v: "PASS", tone: "red" } },
        focus: ["win", "report", "judge"],
        scene: (p) => { p.ents.judge = judge(T("PASS", "green")); p.links.j = L("report", "judge"); p.flows = [{ route: ["j"], kind: "res", label: "PASS", rate: 0.4, speed: 40 }]; return p; },
      },
      {
        short: "Recall@3", chapter: "technique", title: "Recall@3: was the right one in the top three?",
        body: ["<b>Recall@k</b> asks one question: was the right passage anywhere in the top k? With k = 3, no. <b>Recall@3 is 0.00</b>.", "That number measures the search itself, before the model writes a word, so it sees what every later check cannot."],
        metrics: { win: "top 3", rec: { v: "Recall@3: 0.00", tone: "red" }, ndcg: "–", judge: { v: "PASS", tone: "red" } },
        focus: ["results", "win", "rk"],
        scene: (p) => { p.ents.rk = bar(-1, -15, "Recall@k", 0, "rose", "Recall@3: 0.00", "red"); p.flows = []; return p; },
      },
      {
        short: "Top 4", chapter: "tradeoff", title: "Widen to four: found, barely",
        body: ["Widen the window to <b>four</b>. Blending sounds is in, the report is about blending, and this time the judge's PASS is deserved. <b>Recall@4 is 1.00</b>.", "But <b>nDCG</b>, which gives credit for ranking the right passage near the top, says <b>0.43</b>: three wrong ones outranked it. A ranking that only just works is one search-index rebuild away from not working."],
        table: { head: ["Window", "Recall@k, nDCG", "Report about"], rows: [["top 3", "0.00, 0.00", "letters"], ["top 4", "1.00, 0.43", "blending sounds"]] },
        changes: ["~ Window: 3 → 4 passages", "+ Blending sounds carried", "~ Report now about blending"],
        metrics: { win: "top 4", rec: { v: "Recall@4: 1.00", tone: "green" }, ndcg: { v: "0.43", tone: "amber" }, judge: { v: "PASS", tone: "green" } },
        focus: ["win", "rk", "nd", "report"],
        scene: (p) => { p.ents.results = results(4, true); p.ents.win = win(4); p.ents.report = report(true); p.ents.judge = judge(T("PASS, deserved", "green"));
          p.ents.rk = bar(-1, -15, "Recall@k", 1, "green", "Recall@4: 1.00", "green"); p.ents.nd = bar(2, -18, "nDCG", 0.43, "amber", "0.43", "amber"); return p; },
      },
      {
        short: "Chunk health", chapter: "insight", title: "The count nobody was watching",
        body: ["The window also paid for one slot of <b>page furniture</b>: the table row, in amber. <b>Chunk health</b> counts fetched chunks that are real content: 2 of 3 before, 3 of 4 now.", "It needs <b>no labels at all</b>. Without it, this failure is found the slow way, by a person reading fetched chunks one at a time."],
        metrics: { win: "top 4", rec: { v: "Recall@4: 1.00", tone: "green" }, ndcg: { v: "0.43", tone: "amber" }, judge: { v: "PASS", tone: "green" } },
        focus: ["win", "results"],
        scene: (p) => { p.ents.win = Object.assign(win(4, T("chunk health 3/4", "amber")), { fill: ["blue", { t: "amber", state: "bad" }, "blue", "green"] }); return p; },
      },
      {
        short: "Query set", chapter: "solution", title: "Fifty profiles, one afternoon",
        body: ["To measure Recall@k you need a small <b>query set</b>: about <b>fifty real profiles</b>, each with the passage a specialist says is correct.", "That is <b>one afternoon</b> of expert time, needs no per-learner labels, and opens up the one layer nothing else can see into."],
        callout: { kind: "idea", text: "Check the search first. Everything downstream is only as good as what it was handed." },
        metrics: { win: "top 4", rec: { v: "Recall@4: 1.00", tone: "green" }, ndcg: { v: "0.43", tone: "amber" }, judge: { v: "PASS", tone: "green" } },
        focus: ["profiles", "expert", "notes"],
        scene: (p) => { p.ents.profiles = profiles; p.ents.expert = expert; p.links.e = L("expert", "profiles", { style: "dashed", label: "marks the right passage", labelTone: "green" }); return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["A <b>search</b> runs before the model writes; the right passage came back <b>fourth</b>.", "A window of three grounded Mira's report in the <b>wrong evidence</b>, and the judge still said PASS: retrieval is the ceiling.", "<b>Recall@3</b> 0.00 would have caught it; at four, Recall@4 is 1.00 but <b>nDCG 0.43</b> says found, barely.", "<b>Chunk health</b> needs no labels; a <b>query set</b> of fifty profiles is one afternoon of expert time."],
        metrics: { win: "top 4", rec: { v: "Recall@4: 1.00", tone: "green" }, ndcg: { v: "0.43", tone: "amber" }, judge: { v: "PASS", tone: "green" } },
        frame: "all",
        scene: (p) => { delete p.ents.profiles; delete p.ents.expert; delete p.links.e; return p; },
      },
    ],
  };
})();
