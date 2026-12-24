/* Walkthrough on the Gemini Enterprise lab's Search quality tab: one question about a client dinner brings back
   an archived policy first. A filter removes, the Ranking API reorders, Check Grounding flags what no source
   says, NDCG puts a number on the order, and search tuning teaches the company's own words. */
(window.WALKS = window.WALKS || {})["gemini-search"] = (function () {
  const R0 = "red", R1 = "amber", R3 = "green";
  const it = (text, tint) => ({ text, tint, tone: tint });
  const results = (items, extra) => Object.assign({ type: "layers", x: 2.5, y: -2.5, s: 1.0, h: 6, taper: 0.42, items, label: "Results, in order" }, extra || {});
  const RAW = [it("Expenses policy 2019 (archived)", R0), it("Marketing blog", R0), it("Expenses policy 2026, current", R3), it("Travel booking tool FAQ", R1), it("Expenses policy 2023 (superseded)", R0)];
  const FILT = [it("Marketing blog", R0), it("Expenses policy 2026, current", R3), it("Travel booking tool FAQ", R1), it("Finance handbook §4", R3), it("Internal memo on per-head limits", R1)];
  const RANK = [it("Expenses policy 2026, current", R3), it("Finance handbook §4", R3), it("Internal memo on per-head limits", R1), it("Travel booking tool FAQ", R1), it("Marketing blog", R0)];
  const emp = { type: "person", x: -7, y: 13, s: 1.3, tint: "sand", label: "Employee" };
  const search = { type: "block", x: -3, y: 5, s: 1.3, glyph: "find", tint: "blue", label: "Search app" };
  const store = { type: "db", x: -18, y: 2, s: 1.15, tint: "violet", label: "Data store" };
  const removed = { type: "stack", x: 10, y: 12, s: 1.1, n: 3, tint: "slate", label: "Filtered out" };
  const answer = { type: "doc", x: 23, y: 2, s: 1.3, lines: 3, tint: "paper", label: "The answer" };
  const bar = (x, y, v, tint, label, text) => ({ type: "bar", x, y, v, max: 1, h: 42, w: 1.3, ghost: true, tint, label, tags: [{ text, tone: tint }] });
  const examples = { type: "doc", x: -14, y: -12, s: 1.15, pile: 4, lines: 5, tint: "paper", label: "Training examples" };
  const negatives = { type: "stack", x: -12, y: -18, s: 1.0, n: 12, tint: "slate", label: "Random negatives" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const T = (text, tone) => ({ text, tone });
  const ask = (label) => ({ route: ["q"], kind: "req", label: label || "client dinner?", back: "res", bounce: true, rate: 0.22, speed: 50 });
  const feed = { route: ["s"], kind: "msg", rate: 0.3, speed: 50 };
  const out = { route: ["r"], kind: "msg", rate: 0.3, speed: 50 };
  return {
    title: "Four complaints wearing one coat",
    summary: "One question about a client dinner brings back an archived policy first. A filter removes, the Ranking API reorders, Check Grounding flags what no source says, NDCG scores the order, and search tuning teaches the company's own words.",
    plain: "\"the search is not good enough\" is four separate complaints. The wrong documents come back. The right ones come back in the wrong order. The answer says things the documents never said. Or the search does not understand your own words. Each has its own tool, and reaching for the wrong one is how weeks disappear.",
    reallife: "A patient who says “I feel unwell”. It could be the heart, the lungs, the stomach or the ears, and each has its own specialist. Sending every case to the same one is how weeks disappear.",
    startby: "Press Next and watch the stepped pile of results: what sits on top, what disappears, and what moves. Arrow keys work too.",
    terms: [
      ["search app", "the search people use, over the company's data stores"],
      ["data store", "where the company's documents are indexed for search"],
      ["instrument", "one search tool with one job: a filter, a boost, a re-ranking or a grounding check"],
      ["serving controls", "rules applied when results are served: filters and boosts"],
      ["filter", "removes results entirely. They become ineligible"],
      ["ineligible", "not allowed in the results at all, rather than moved down"],
      ["archived", "kept for the record, no longer in use"],
      ["superseded", "replaced by a newer version"],
      ["boost", "leaves everything in, just moves some of it up"],
      ["Ranking API", "re-orders by what the query actually means, and scores each result"],
      ["API", "a defined way for one system to ask another for something"],
      ["score", "a number for how relevant a result is to this query"],
      ["Check Grounding API", "checks the answer against the documents it claims to come from"],
      ["grounding", "checking the answer against the documents it claims to come from"],
      ["evidence", "the passage in a source that supports a statement"],
      ["extractive answers", "a way of presenting a result as a quoted passage; it does not change which results you get"],
      ["relevance", "how useful a result is for this particular question, scored 0 to 3 here"],
      ["NDCG", "the order's score: what you got divided by the best possible, so 1 means the order could not be improved"],
      ["DCG", "the score you actually got, with later positions counting for less"],
      ["IDCG", "the best score that was possible with these documents"],
      ["logarithm", "a number that grows slowly, used here to shrink the credit for lower positions"],
      ["partial match", "the words, anywhere, as if AND sat between them"],
      ["exact match", "the phrase in quotes, exactly as written"],
      ["operators", "words that combine search terms: AND needs every word, OR needs any one; NOT is not supported"],
      ["structured data", "data in fixed fields, like a table"],
      ["unstructured data", "free text, such as documents and pages"],
      ["metadata", "labels about a document, such as its date or department"],
      ["meta tags", "labels inside a web page that later filters and boosts can use"],
      ["search tuning", "teaching search your vocabulary from example questions and answers"],
      ["fine-tuning", "retraining a model so every embedding moves"],
      ["embedding", "a number code that places text by meaning"],
      ["custom embeddings", "changing how the content itself is represented, not only where the query lands"],
      ["training queries", "questions you expect people to ask, in your own terms"],
      ["extractive segment", "a passage copied word for word from your documents that answers a query"],
      ["verbatim", "word for word, unchanged"],
      ["random negatives", "passages similar in style that answer no query, to teach what unrelated looks like"],
      ["relevance score", "a whole number per query and passage: 0 means irrelevant"],
    ],
    metrics: [{ k: "eligible", label: "Results returned" }, { k: "top", label: "First result" }, { k: "checked", label: "Answer checked" }],
    legend: [{ kind: "req", label: "the question" }, { kind: "res", label: "results" }, { kind: "msg", label: "documents" }, { kind: "write", label: "training examples" }],
    goals: [
      { text: "Filters remove; boosts and the Ranking API reorder", step: 3 },
      { text: "What Check Grounding does, and does not do", step: 4 },
      { text: "How NDCG scores an order", step: 5 },
      { text: "What search tuning needs from you", step: 8 },
    ],
    steps: [
      {
        short: "Wrong first", chapter: "problem", title: "An archived policy comes back first",
        body: ["An employee asks \"what can I claim for a client dinner?\" The <b>archived 2019 policy</b> is the first result.", "Nothing is wrong with the search. It matched the words. \"The search is not good enough\" is really <b>four complaints</b>, each with its own instrument."],
        table: { head: ["Complaint", "Instrument"], rows: [["\"wrong documents\"", "filters"], ["\"the right ones are buried\"", "boost, and the Ranking API"], ["\"it says things the documents do not\"", "Check Grounding API"], ["\"our own words confuse it\"", "search tuning, custom embeddings"]] },
        metrics: { eligible: "8", top: { v: "2019 policy, archived", tone: "red" }, checked: "no" },
        focus: ["results", "search", "emp"],
        scene: {
          ents: { emp, search, store, results: results(RAW, { tags: [T("archived, first", "red")] }) },
          links: { q: L("emp", "search"), s: L("store", "search"), r: L("search", "results") },
          flows: [ask(), feed, out],
        },
      },
      {
        short: "Filter", chapter: "solution", title: "A filter removes: gone, not demoted",
        body: ["A <b>filter</b> excludes archived and external documents. They are not moved down. They are gone from the set entirely: <b>ineligible</b>.", "That makes a filter the right tool when a document should <b>never</b> be returned."],
        changes: ["- Expenses policy 2019 (archived)", "- Expenses policy 2023 (superseded)", "- A supplier's public expenses guide"],
        metrics: { eligible: { v: "5", tone: "green" }, top: { v: "Marketing blog", tone: "red" }, checked: "no" },
        focus: ["results", "removed", "search"],
        scene: (s) => {
          s.ents.results = results(FILT);
          s.ents.search = Object.assign({}, search, { tags: [T("filter", "blue")] });
          s.ents.removed = Object.assign({}, removed, { tags: [T("ineligible", "muted")] });
          s.links.x = L("search", "removed", { style: "dashed" });
          s.flows = [ask(), { route: ["x"], kind: "bad", rate: 0.3, speed: 45 }, out];
          return s;
        },
      },
      {
        short: "Reorder", chapter: "technique", title: "Boost and the Ranking API change the order",
        body: ["A <b>boost</b> leaves everything in and lifts what your rules prefer, such as documents tagged current policy.", "The <b>Ranking API</b> re-orders by what the query means in context. It gives each result a <b>score</b> you can set a threshold on."],
        table: { head: ["Result", "Score"], rows: [["Expenses policy 2026, current", "1.00"], ["Finance handbook §4", "1.00"], ["Internal memo on per-head limits", "0.67"], ["Travel booking tool FAQ", "0.33"], ["Marketing blog", "0.00"]] },
        callout: { kind: "idea", text: "The trap: serving controls change the order; filters remove entries. Boost means \"prefer this\". A filter means \"never this\"." },
        metrics: { eligible: { v: "5", tone: "green" }, top: { v: "2026 policy, current", tone: "green" }, checked: "no" },
        focus: ["results", "search"],
        scene: (s) => {
          s.ents.results = results(RANK, { tags: [T("re-ordered, scored", "green")] });
          s.ents.search = Object.assign({}, search, { tags: [T("Ranking API", "violet"), T("filter", "blue")] });
          s.ents.removed.tags = [];
          s.flows = [ask(), out];
          return s;
        },
      },
      {
        short: "Grounding", chapter: "technique", title: "Check Grounding flags what no source says",
        body: ["The answer says three things. <b>Check Grounding</b> finds evidence for two: €50 per head in the finance handbook, director approval in the 2026 policy.", "\"Receipts within 14 days\" is in <b>no source</b>. The model added it. Check Grounding flags it but does not rewrite or delete: it tells you, and you decide."],
        callout: { kind: "tip", text: "Filter for eligibility, rank for order, ground for truthfulness. Each one is blind to what the others catch." },
        metrics: { eligible: { v: "5", tone: "green" }, top: { v: "2026 policy, current", tone: "green" }, checked: { v: "2 backed, 1 flagged", tone: "amber" } },
        focus: ["answer", "results"],
        scene: (s) => {
          s.ents.results.tags = [];
          s.ents.search = Object.assign({}, search, { tags: [T("Check Grounding", "green"), T("Ranking API", "violet"), T("filter", "blue")] });
          s.ents.answer = Object.assign({}, answer, { tags: [T("14 days: no source", "red"), T("director approval: 2026 policy", "green"), T("€50 per head: handbook §4", "green")] });
          s.links.a = L("results", "answer");
          s.flows = [ask(), out, { route: ["a"], kind: "res", rate: 0.3, speed: 50 }];
          return s;
        },
      },
      {
        short: "NDCG", chapter: "concept", title: "Score the order with NDCG",
        body: ["\"Better search\" needs a number. <b>NDCG</b> rewards putting relevant results high, because an answer in position nine is an answer nobody read.", "Each result's relevance, 0 to 3, is divided by a logarithm of its position. Sum them: <b>DCG</b>. The best possible order gives <b>IDCG</b>. NDCG is DCG divided by IDCG."],
        table: { head: ["Group", "Relevance, in order", "NDCG"], rows: [["B", "3, 3, 2, 0, 0", "1"], ["A", "3, 2, 0, 3, 0", "0.94249"], ["C", "2, 0, 3, 0, 3", "0.79089"]] },
        callout: { kind: "idea", text: "B and C hold the same documents, in a different order. NDCG of 1 means the order could not be improved, not that every result was relevant." },
        metrics: { eligible: { v: "5", tone: "green" }, top: { v: "2026 policy, current", tone: "green" }, checked: { v: "2 backed, 1 flagged", tone: "amber" } },
        focus: ["b", "a2", "c"],
        scene: (s) => {
          delete s.ents.removed; delete s.links.x;
          s.ents.b = bar(9, 17, 1, "green", "Group B", "1");
          s.ents.a2 = bar(13, 13, 0.94249, "amber", "Group A", "0.94249");
          s.ents.c = bar(17, 9, 0.79089, "red", "Group C", "0.79089");
          s.flows = [ask(), out];
          return s;
        },
      },
      {
        short: "Operators", chapter: "technique", title: "Quotes and operators: the cheapest fix",
        body: ["Before any tuning, users have two tools they mostly do not know. <b>Quotes</b> ask for an exact match. <b>AND</b> narrows and <b>OR</b> widens.", "NOT is not supported. Operators work over structured data, or unstructured data that carries metadata."],
        table: { head: ["Query", "What it means"], rows: [["Mary had a little lamb", "partial match, as if AND sat between the words"], ["\"Mary had a little lamb\"", "exact match: the phrase as written"], ["jazz AND piano", "both must appear: narrower"], ["rock OR pop", "either may appear: wider"]] },
        metrics: { eligible: { v: "5", tone: "green" }, top: { v: "2026 policy, current", tone: "green" }, checked: { v: "2 backed, 1 flagged", tone: "amber" } },
        focus: ["emp", "search"],
        scene: (s) => {
          delete s.ents.b; delete s.ents.a2; delete s.ents.c;
          s.ents.emp = Object.assign({}, emp, { tags: [T("quotes, AND, OR", "blue")] });
          s.flows = [ask("\"client dinner\""), out];
          return s;
        },
      },
      {
        short: "Tuning", chapter: "technique", title: "Search tuning teaches it your words",
        body: ["A general model has never heard your product code names. <b>Search tuning</b> learns by example: real queries, plus passages from your documents that answer them.", "It moves where the <b>query lands</b>. It only applies to <b>unstructured</b> data stores."],
        pair: [{ title: "Search tuning", text: "Adapts where the query lands. Cheaper, faster and far less disruptive." }, { title: "Fine-tuning", text: "Adapts the position of every embedding." }],
        metrics: { eligible: { v: "5", tone: "green" }, top: { v: "2026 policy, current", tone: "green" }, checked: { v: "2 backed, 1 flagged", tone: "amber" } },
        focus: ["examples", "search", "store"],
        scene: (s) => {
          s.ents.emp = emp;
          s.ents.examples = Object.assign({}, examples, { tags: [T("queries and answers", "violet")] });
          s.ents.store = Object.assign({}, store, { tags: [T("unstructured only", "muted")] });
          s.links.t = L("examples", "search");
          s.flows = [{ route: ["t"], kind: "write", rate: 0.35, speed: 45 }, ask(), feed];
          return s;
        },
      },
      {
        short: "Examples", chapter: "technique", title: "Examples long enough to be the answer",
        body: ["Each passage must be long enough to <b>be the answer</b>: 250 to 500 words, verbatim. \"Larry Page\" is not enough for \"who founded Google\".", "<b>Random negatives</b> teach what unrelated looks like, and people underestimate them. If tuning is not enough, <b>custom embeddings</b> go further, once tuning has been tried and measured."],
        table: { head: ["You provide", "How much"], rows: [["training queries", "the ones that matter most"], ["extractive segments, verbatim", "at least one per query, 250 to 500 words"], ["random negatives", "at least 10,000"], ["relevance scores", "at least 100 relevant ones"]] },
        metrics: { eligible: { v: "5", tone: "green" }, top: { v: "2026 policy, current", tone: "green" }, checked: { v: "2 backed, 1 flagged", tone: "amber" } },
        focus: ["examples", "negatives", "search"],
        scene: (s) => {
          s.ents.store.tags = [];
          s.ents.examples = Object.assign({}, examples, { tags: [T("250 to 500 words each", "violet")] });
          s.ents.negatives = Object.assign({}, negatives, { tags: [T("at least 10,000", "amber")] });
          s.links.n = L("negatives", "search");
          s.flows = [{ route: ["t"], kind: "write", rate: 0.35, speed: 45 }, { route: ["n"], kind: "write", rate: 0.35, speed: 45 }];
          return s;
        },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["\"Not good enough\" is four complaints, each with its own instrument.", "A <b>filter</b> removes results; a <b>boost</b> and the <b>Ranking API</b> change the order.", "<b>Check Grounding</b> flags statements no source supports, and leaves the decision to you.", "<b>NDCG</b> scores the order: what you got divided by the best possible.", "Quotes and AND or OR cost nothing. <b>Search tuning</b> needs verbatim passages, random negatives and scores."],
        frame: "all",
        scene: (s) => {
          s.ents.examples.tags = []; s.ents.negatives.tags = [];
          s.flows = [ask(), feed, out, { route: ["a"], kind: "res", rate: 0.3, speed: 50 }];
          return s;
        },
      },
    ],
  };
})();
