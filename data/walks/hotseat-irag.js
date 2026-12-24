/* Walkthrough on the RAG from 10,000 PDFs tab: the seven stages built one at a time over 10,000 PDFs, then the
   chunk-size lever and re-ranking. Every figure is what the tab's own pipeline model gives: 800-token chunks with
   10% overlap make 55,556 chunks and 0.2 GB; top-5 recall 87%, quality 67%, $1,593 a month at 3,000 questions a
   day; 1,600-token chunks 84%, 64%, $2,673; 400-token chunks 89%, 37%; top-12 98%, $3,105; 40 re-ranked to 5
   97%, 74%, $1,629. */
(window.WALKS = window.WALKS || {})["hotseat-irag"] = (function () {
  const docs = { type: "doc", x: -16, y: -6, pile: 4, lines: 6, s: 1.4, label: "10,000 PDFs" };
  const text = { type: "doc", x: -6, y: -6, pile: 1, lines: 8, s: 1.3, tint: "teal", label: "Clean text", tags: [{ text: "40 million tokens", tone: "violet" }] };
  /* the same text cut three ways: the tray keeps its size, the pieces change */
  const cut = { 800: { n: 12, cols: 6, cell: 8.5 }, 1600: { n: 6, cols: 3, cell: 12 }, 400: { n: 24, cols: 8, cell: 6 } };
  const chunks = (size, tags) => Object.assign({ type: "cells", x: -6, y: -6, s: 1.3, tint: "teal", label: "Chunks", tags }, cut[size]);
  const store = { type: "db", x: 4, y: -6, s: 1.3, tint: "violet", label: "Vector store", tags: [{ text: "0.2 GB", tone: "violet" }] };
  const user = { type: "person", x: 15, y: -6, s: 1.3, label: "A user" };
  /* the fetched chunks: the one that holds the answer is green, the rest is padding */
  const fetched = (n, right, cell, extra) => Object.assign({ type: "cells", x: 4, y: 6, s: 1.3, n, cols: Math.min(n, 8), cell: cell || 8.5, label: "Fetched for this question",
    fill: Array.from({ length: n }, (_, i) => (i === right ? { t: "green", state: "good" } : "slate")) }, extra);
  const model = { type: "model", x: 17, y: 6, s: 1.3, glyph: "AI", tint: "violet", label: "The model" };
  const recall = (v, tone) => ({ type: "bar", x: 2, y: 12, v, max: 100, ghost: true, w: 1.5, s: 1.2, tint: tone === "green" ? "green" : tone === "amber" ? "amber" : "blue", label: "Recall", tags: [{ text: v + "%", tone: tone || "blue" }] });
  const rerank = { type: "chip", x: 11.5, y: 6, s: 1.1, glyph: "re-rank", tint: "amber", label: "Re-ranker" };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const ask = { route: ["ask"], kind: "msg", label: "question", rate: 0.35, speed: 45 };
  const top5 = { route: ["fetch"], kind: "res", label: "nearest 5", rate: 0.35, speed: 45 };
  const write = [{ route: ["feed"], kind: "req", label: "5 chunks", rate: 0.35, speed: 45 }, { route: ["ans"], kind: "res", label: "answer", rate: 0.35, speed: 45 }];
  return {
    title: "From a pile of PDFs to an answer with its sources",
    summary: "10,000 PDFs become 55,556 chunks in a vector store; a question fetches the nearest 5, and only then does the model write. Build the seven stages one at a time, pull the chunk-size lever, and watch re-ranking lift recall from 87% to 97% for almost nothing.",
    plain: "RAG means fetch first, then write. Once, before any question, the text is taken out of the files, cleaned, cut into pieces, turned into numbers and stored. Then, for every question, the nearest pieces are fetched and re-sorted, and only then does the model write its answer from them. This walk builds that pipeline over 10,000 PDFs, one stage per step, with the numbers from the simulation below.",
    reallife: "A barrister's court bundle. Months before the trial a clerk copies every document, cuts it into tabbed sections and indexes them by subject. In court, a question sends the clerk to the index for the five closest tabs, and the barrister answers from those, naming the page.",
    startby: "Press Next to add one stage at a time. Watch the tray of chunks, the green chunk that holds the answer, and the recall bar. Arrow keys work too.",
    terms: [
      ["RAG", "retrieval-augmented generation: fetch the right passages from your own documents first, then let the model write its answer from them"],
      ["chatbot", "a program that answers typed questions, here by calling a model"],
      ["PDF", "a document file; some hold real text, some are only pictures of scanned pages"],
      ["pipeline", "a chain of stages, each one handing its result to the next"],
      ["lever", "a setting you can change at one stage, such as the chunk size"],
      ["parse", "get the text out of a file"],
      ["OCR", "optical character recognition: reading the text in a picture of a page"],
      ["boilerplate", "text repeated on every page, such as headers, footers and menus"],
      ["token", "a small piece of text, about four letters; models read, write and bill by the token"],
      ["chunk", "one piece a document is cut into, measured in tokens"],
      ["overlap", "how much each chunk repeats the end of the one before, so no sentence is cut in half"],
      ["embedding", "a list of numbers that captures what a chunk means, so chunks about the same thing get similar numbers"],
      ["index", "store the embeddings so the nearest ones can be found quickly"],
      ["vector store", "a database that keeps the embeddings and finds the nearest ones to a question quickly"],
      ["GB", "gigabyte, a thousand million bytes of storage"],
      ["fetched", "the chunks the store returns for one question"],
      ["nearest 5", "the five chunks closest in meaning to the question; also called top-5"],
      ["retrieval", "the fetching half of RAG: finding the chunks that hold the answer"],
      ["labelled questions", "test questions where you already know which chunk holds the answer"],
      ["prompt", "the instructions and text sent to the model"],
      ["recall", "how often the chunk that holds the answer is among the ones fetched"],
      ["context", "the fetched text handed to the model along with the question"],
      ["padding", "fetched text the model does not need for this answer, which it still reads and you still pay for"],
      ["re-ranker", "a second, more careful model that reads the fetched chunks properly and re-sorts them"],
      ["answer quality", "here, a teaching model's score for how often the answer is right; real numbers come from your own test questions"],
    ],
    metrics: [{ k: "chunks", label: "Chunks stored" }, { k: "recall", label: "Recall" }, { k: "quality", label: "Answer quality (teaching model)" }, { k: "bill", label: "Cost a month" }],
    legend: [{ kind: "msg", label: "a question" }, { kind: "req", label: "text on its way in" }, { kind: "res", label: "chunks or an answer coming back" }],
    goals: [
      { text: "The seven stages, in order, and what each one does", step: 6 },
      { text: "Why recall is measured on its own, before the answers", step: 5 },
      { text: "Chunk size: too big blurs, too small loses the sentence", step: 7 },
      { text: "Why re-ranking beats fetching more", step: 8 },
    ],
    steps: [
      {
        short: "The pile", chapter: "problem", title: "10,000 PDFs, and answers only from them",
        body: ["The question: <b>walk me through RAG for 10,000 PDFs</b>. A chatbot must answer from these documents and nothing else.", "RAG means <b>fetch first, then write</b>. The answer is a pipeline of <b>seven stages</b>, and each stage has a lever that trades cost against accuracy. Name the stages, and one lever each."],
        table: { head: ["The job", "Size"], rows: [["Files", "10,000 PDFs"], ["Questions", "3,000 a day"], ["Stages to name", "7"]] },
        metrics: { chunks: null, recall: null, quality: null, bill: null },
        focus: ["docs", "user", "model"],
        scene: { ents: { docs, user: Object.assign({}, user, { x: -9, y: 9 }), model: Object.assign({}, model, { x: -1, y: 1 }) },
          links: { q: L("user", "model"), src: L("docs", "model", { style: "dashed", label: "answer only from these", labelTone: "amber" }) },
          flows: [{ route: ["q"], kind: "msg", label: "question", back: "res", backLabel: "answer", bounce: true, rate: 0.3, speed: 40 }] },
      },
      {
        short: "Text out", chapter: "how", title: "Stages 1 and 2: get the text out, then clean it",
        body: ["<b>Parse</b>: take the text out of every file. Scanned pages are only pictures, so <b>OCR</b> reads the words off them.", "<b>Clean</b>: strip the headers, footers and menus that repeat on every page. What is left is about <b>40 million tokens</b> of real text."],
        changes: ["+ Text taken out of 10,000 files", "- Headers, footers and menus stripped"],
        metrics: { chunks: null, recall: null, quality: null, bill: null },
        focus: ["docs", "text"],
        scene: (p) => { p.ents.docs.lines = 4; p.ents.docs.tags = [{ text: "OCR for scans", tone: "muted" }]; p.ents.text = text; delete p.ents.user; delete p.ents.model;
          p.links = { pt: L("docs", "text") }; p.flows = [{ route: ["pt"], kind: "req", label: "page", rate: 0.6, speed: 40 }]; return p; },
      },
      {
        short: "Chunk", chapter: "how", title: "Stage 3: cut the text into chunks",
        body: ["Cut the text into pieces of about <b>800 tokens</b>, each repeating the last tenth of the one before. That <b>overlap</b> means no sentence is cut in half.", "10,000 files become <b>55,556 chunks</b>. The size of a chunk is the first lever: hold on to it for step 7."],
        changes: ["- One long text", "+ 55,556 chunks of 800 tokens", "~ 10% overlap"],
        metrics: { chunks: "55,556", recall: null, quality: null, bill: null },
        focus: ["docs", "chunks"],
        scene: (p) => { delete p.ents.text; delete p.ents.docs.tags; p.ents.chunks = chunks(800, [{ text: "800 tokens each", tone: "muted" }]);
          p.links = { pt: L("docs", "chunks") }; p.flows = [{ route: ["pt"], kind: "req", label: "text", rate: 0.6, speed: 40 }]; return p; },
      },
      {
        short: "Embed, store", chapter: "how", title: "Stages 4 and 5: turn each chunk into numbers, and store them",
        body: ["<b>Embed</b>: each chunk becomes a list of <b>768 numbers</b> that captures what it means. Chunks about the same thing get similar numbers.", "<b>Index</b>: keep the numbers in a <b>vector store</b>, so similar chunks sit together and the nearest ones are quick to find. All this happens <b>once</b>, before any question."],
        table: { head: ["Built once", "Here"], rows: [["Chunks", "55,556"], ["Numbers per chunk", "768"], ["Size of the store", "0.2 GB"], ["Cost to embed them all", "about $1"]] },
        metrics: { chunks: "55,556", recall: null, quality: null, bill: null },
        focus: ["chunks", "store"],
        scene: (p) => { p.ents.store = store; p.links.cs = L("chunks", "store"); p.flows = [{ route: ["cs"], kind: "write", label: "768 numbers", rate: 0.5, speed: 40 }]; return p; },
      },
      {
        short: "Fetch", chapter: "how", title: "Stage 6: a question fetches the nearest 5",
        body: ["A user asks. The store finds the <b>5 chunks nearest in meaning</b> to the question. How many to fetch is the second lever.", "<b>Recall</b> asks one thing: is the chunk that holds the answer among the 5? Here it is for <b>87%</b> of questions. In the tray, it is the green one; the rest is padding."],
        callout: { kind: "idea", text: "Measure recall on labelled questions, on its own, before you touch the prompt. When the answers are bad, retrieval is the first suspect." },
        changes: ["+ A question arrives", "+ 5 chunks fetched", "+ Recall: 87%"],
        metrics: { chunks: "55,556", recall: "87%", quality: null, bill: null },
        focus: ["user", "store", "fetched", "recall"],
        scene: (p) => { p.ents.user = user; p.ents.fetched = fetched(5, 2); p.ents.recall = recall(87);
          p.links = { pt: L("docs", "chunks"), cs: L("chunks", "store"), ask: L("user", "store"), fetch: L("store", "fetched") };
          p.flows = [ask, top5]; return p; },
      },
      {
        short: "Write", chapter: "how", title: "Stage 7: only now does the model write",
        body: ["The model gets the question and the <b>5 chunks</b>, 4,000 tokens of <b>context</b>, and writes the answer from them, naming the source of each fact.", "Most of what it reads is <b>padding</b>: 93% of the fetched tokens are not needed for this answer, and you pay for all of them."],
        table: { head: ["Each question", "Here"], rows: [["Context read", "4,000 tokens"], ["Padding", "93%"], ["Cost", "$0.018"], ["A month, 3,000 a day", "about $1,593"]] },
        metrics: { chunks: "55,556", recall: "87%", quality: "67%", bill: "$1,593" },
        focus: ["fetched", "model", "user"],
        scene: (p) => { p.ents.model = model; p.links.feed = L("fetched", "model"); p.links.ans = L("model", "user");
          p.ents.fetched.tags = [{ text: "4,000 tokens", tone: "muted" }]; p.flows = [ask, top5, ...write]; return p; },
      },
      {
        short: "Chunk size", chapter: "tradeoff", title: "The chunk-size lever cuts both ways",
        body: ["Double the chunks to <b>1,600 tokens</b>: half as many, and each list of numbers now averages several ideas. That <b>blurs</b> the match, so recall falls to 84%. The model also reads 8,000 tokens a question instead of 4,000: $2,673 a month.", "Halve them to <b>400</b> and recall looks fine, but the piece fetched often <b>lacks the sentence</b> that completes the answer: quality falls to 37%."],
        table: { head: ["Chunk size", "Chunks", "Recall", "Quality"], rows: [["400 tokens", "111,111", "89%", "37%"], ["800 tokens", "55,556", "87%", "67%"], ["1,600 tokens", "27,778", "84%", "64%"]] },
        callout: { kind: "warn", text: "Neither way is free. The size is tuned against measured recall, not guessed." },
        changes: ["~ Chunks: 800 → 1,600 tokens", "~ Recall: 87% → 84%", "~ Cost: $1,593 → $2,673 a month"],
        metrics: { chunks: { v: "27,778", tone: "amber" }, recall: { v: "84%", tone: "amber" }, quality: { v: "64%", tone: "amber" }, bill: { v: "$2,673", tone: "red" } },
        focus: ["chunks", "store", "fetched", "recall"],
        scene: (p) => { p.ents.chunks = chunks(1600, [{ text: "1,600 tokens each", tone: "amber" }]); p.ents.fetched = fetched(5, 2, 12, { tags: [{ text: "8,000 tokens", tone: "amber" }] });
          p.ents.recall = recall(84, "amber"); p.ents.store.tags = [{ text: "0.1 GB", tone: "violet" }]; return p; },
      },
      {
        short: "Re-rank", chapter: "technique", title: "Fetch wide, then re-rank to a handful",
        body: ["Back to 800-token chunks. Fetching <b>12</b> lifts recall to 98%, but buys it with padding: $3,105 a month.", "Instead, fetch <b>40</b> and let a <b>re-ranker</b>, a second model, read them properly and keep the <b>best 5</b>. Recall rises from 87% to 97%, and the bill barely moves."],
        table: { head: ["Fetch", "Recall", "A month"], rows: [["Nearest 5", "87%", "$1,593"], ["Nearest 12", "98%", "$3,105"], ["40, re-ranked to 5", "97%", "$1,629"]] },
        callout: { kind: "idea", text: "The shape most working pipelines settle on: moderate chunks, a wide fetch, re-ranked to a handful, and a bill that stays flat." },
        changes: ["+ Re-ranker reads 40, keeps 5", "~ Recall: 87% → 97%", "~ Quality: 67% → 74%"],
        metrics: { chunks: "55,556", recall: { v: "97%", tone: "green" }, quality: { v: "74%", tone: "green" }, bill: "$1,629" },
        focus: ["store", "fetched", "rerank", "model", "recall"],
        scene: (p) => { p.ents.chunks = chunks(800, [{ text: "800 tokens each", tone: "muted" }]); p.ents.store.tags = [{ text: "0.2 GB", tone: "violet" }];
          p.ents.fetched = fetched(40, 21, 8.5, { s: 1, label: "40 fetched" }); p.ents.recall = recall(97, "green"); p.ents.rerank = rerank;
          p.links.feed = L("fetched", "rerank"); p.links.best = L("rerank", "model");
          p.flows = [ask, Object.assign({}, top5, { label: "nearest 40" }), { route: ["feed"], kind: "req", label: "40", rate: 0.35, speed: 45 }, { route: ["best"], kind: "req", label: "best 5", rate: 0.35, speed: 45 }, write[1]]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["<b>Once</b>: parse with OCR, clean the boilerplate, chunk with overlap, embed, index in a vector store.", "<b>Every question</b>: fetch the nearest, re-rank to a handful, and only then let the model write, with sources.", "<b>Chunk size</b> cuts both ways: too big blurs the match, too small loses the sentence.", "<b>Re-ranking</b> lifts recall more cheaply than fetching more.", "Measure <b>recall</b> on labelled questions, on its own, before touching the prompt."],
        metrics: { chunks: "55,556", recall: { v: "97%", tone: "green" }, quality: { v: "74%", tone: "green" }, bill: "$1,629" },
        frame: "all",
      },
    ],
  };
})();
