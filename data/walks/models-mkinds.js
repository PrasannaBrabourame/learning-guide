/* Walkthrough on The kinds tab: the 310 models offered today on one shelf, sorted by two questions,
   what goes in and what comes out. The counts per kind, the 100 that take a picture and give back text,
   the 38 that take text and give back a picture, the look-alike jobs and the "two models in a row" advice
   are the tab's own (data/models.json, as of 17 December 2026). */
(window.WALKS = window.WALKS || {})["models-mkinds"] = (function () {
  /* place things by where they sit on screen: a = across (left to right), d = down (back to front) */
  const at = (a, d, e) => Object.assign({ x: (a + d) / 2, y: (d - a) / 2 }, e);
  /* the shelf: one slot per model offered today, in the order of the tab's table, one section per kind */
  const KINDS = [["chat", 44, "blue"], ["reasoning", 30, "violet"], ["vision", 12, "teal"], ["image", 35, "orange"], ["video", 22, "rose"],
    ["stt", 35, "green"], ["tts", 19, "amber"], ["live", 19, "red"], ["music", 12, "sand"], ["emb", 31, "violet"], ["rerank", 9, "teal"],
    ["code", 5, "slate"], ["small", 24, "green"], ["mod", 13, "paper"]];
  /* light some of each section in its kind's colour: spec maps a kind to a count, or true for all of it */
  const lit = (spec) => { const f = []; for (const [k, n, t] of KINDS) { const m = spec === "all" ? n : spec[k] === true ? n : spec[k] || 0; for (let i = 0; i < n; i++) f.push(i < m ? t : null); } return f; };
  const shelfBase = at(0, -4, { type: "cells", n: 310, cols: 20, s: 0.6, tint: "blue", label: "310 models offered today" });
  const shelf = (fill, tag, tone) => Object.assign({}, shelfBase, fill ? { fill } : {}, tag ? { tags: [{ text: tag, tone: tone || "amber" }] } : {});
  const you = at(-24, -13, { type: "person", s: 1.2, label: "You", tint: "sand" });
  const plugBase = at(-16, -4, { type: "block", glyph: "in", label: "Goes in", tint: "blue", s: 1.1 });
  const sockBase = at(16, -4, { type: "block", glyph: "out", label: "Comes out", tint: "green", s: 1.1 });
  const plug = (t, tone) => Object.assign({}, plugBase, t ? { tags: [{ text: t, tone: tone || "blue" }] } : {});
  const sock = (t, tone) => Object.assign({}, sockBase, t ? { tags: [{ text: t, tone: tone || "green" }] } : {});
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const io = (inW, outW) => [{ route: ["pin"], kind: "req", label: inW, rate: 0.4, speed: 45, max: 2 }, { route: ["pout"], kind: "res", label: outW, rate: 0.4, speed: 45, max: 2 }];
  /* the bench in front of the shelf: each look-alike job set out on its own */
  const BENCH = ["phone", "stt", "notes", "tts", "hours", "live", "docs", "emb", "results", "rerank", "best", "chat", "quick", "reason", "steps", "small", "tablet", "pdf", "reader", "speaker", "line"];
  const clear = (p) => { for (const k of BENCH) delete p.ents[k]; for (const k of Object.keys(p.links)) if (k !== "pin" && k !== "pout") delete p.links[k]; return p; };
  const think = (text) => ({ w: 1, tint: "violet", text });
  return {
    title: "Two questions sort 310 models",
    summary: "Sort the 310 models offered today with two questions: what goes in, and what comes out. Watch a picture in and text out light 100 of them, the swap light 38, jobs that sound alike split into different kinds, and two models in a row do a job no single model does.",
    plain: "the quickest way to tell models apart is to ask what you give one and what it gives back. This walk puts the 310 models offered today on one shelf, sets a plug (what goes in) and a socket (what comes out), and watches only the models that fit stay lit. Then it splits jobs that sound alike, and joins two models when no single one fits.",
    reallife: "A drawer of travel adaptors. You do not read the brand on each one: you look for the one whose pins fit your charger and whose holes fit the wall. Only then do you choose between the few that fit.",
    startby: "Press Next to set the plug and the socket, and watch the shelf of 310 go dark except for the models that fit. Arrow keys work too.",
    terms: [
      ["model", "a program that learned its job from examples, such as writing, drawing or listening"],
      ["kind", "the sort of job a model does, decided by what goes in and what comes out"],
      ["offered today", "current or in preview on 17 December 2026: models you can use now"],
      ["goes in, comes out", "what you give a model, and what it gives back: text, a picture, a voice, a video or a list of numbers"],
      ["plug and socket", "this walk's picture for the two questions: the plug is what goes in, the socket what comes out"],
      ["chat", "a model that reads and writes text: the everyday assistant"],
      ["reasoning", "a model that thinks in steps before answering, for maths, code and hard problems; slower and dearer per answer"],
      ["VLM", "vision-language model: one that reads pictures, screenshots and documents as well as text"],
      ["image maker", "a model that draws or edits pictures from a written description"],
      ["speech to text", "a model that listens to audio and writes down what was said"],
      ["text to speech", "a model that reads text aloud in a natural voice"],
      ["live voice", "a model that holds a spoken conversation in real time, listening and talking back"],
      ["embeddings", "a model that turns text into a list of numbers, so similar meanings sit close together; the engine behind search"],
      ["reranker", "a model that re-orders search results so the most relevant come first"],
      ["small, on-device", "a model small enough to run cheaply, or on a phone, laptop or tablet with no internet"],
      ["PDF", "a document file that keeps its page layout"],
    ],
    metrics: [{ k: "in", label: "Goes in" }, { k: "out", label: "Comes out" }, { k: "fit", label: "Fit today" }],
    legend: [{ kind: "req", label: "what goes in" }, { kind: "res", label: "what comes out" }],
    goals: [
      { text: "The two questions that sort any model", step: 2 },
      { text: "How they narrow 310 models to a few dozen", step: 4 },
      { text: "Why jobs that sound alike need different kinds", step: 5 },
      { text: "What decides when the plug and socket match", step: 7 },
      { text: "What to do when no single model fits", step: 8 },
    ],
    steps: [
      {
        short: "310 models", chapter: "problem", title: "310 models, and you need one",
        body: ["The shelf holds every model offered today: <b>310</b> of them, from dozens of companies. Reading 310 names one by one gets you nowhere.", "You need a way to <b>sort</b> them before you read a single name."],
        table: { head: ["On the shelf today", ""], rows: [["Models offered today", "310"], ["Kinds of model", "14"], ["The biggest kind", "Chat, 44 models"]] },
        metrics: { in: null, out: null, fit: "310" },
        focus: ["shelf", "you"],
        scene: { ents: { shelf: shelf(null, "which one?", "muted"), you }, links: {}, flows: [] },
      },
      {
        short: "Two questions", chapter: "concept", title: "Two questions sort the whole shelf",
        body: ["Ask two questions of any job. <b>What goes in</b>: text, a photo, a recording or a video? <b>What comes out</b>: text, a picture, a voice or a list of numbers?", "The answers sort the shelf into <b>14 kinds</b>. Each colour on the shelf is one kind; the biggest sections are chat, image makers and speech to text."],
        table: { head: ["Kind", "Offered today"], rows: [["Chat", "44"], ["Makes images", "35"], ["Speech to text", "35"], ["Embeddings", "31"], ["Reasoning", "30"]] },
        changes: ["~ The shelf: sorted into 14 kinds, one colour each", "+ The plug: what goes in", "+ The socket: what comes out"],
        metrics: { in: "?", out: "?", fit: "310 in 14 kinds" },
        focus: ["shelf", "plug", "sock"],
        scene: (p) => { p.ents.shelf = shelf(lit("all")); p.ents.plug = plug("?", "muted"); p.ents.sock = sock("?", "muted");
          p.links.pin = L("plug", "shelf"); p.links.pout = L("shelf", "sock"); return p; },
      },
      {
        short: "Picture in", chapter: "how", title: "A picture in, text out: 100 fit",
        body: ["Set the plug to <b>image</b> and the socket to <b>text</b>. Only the models that take a picture and give back text stay lit: <b>100</b> of the 310.", "They come from <b>11 kinds</b>, not one. A picture in and text out is a vision model's trade, but most flagship chat models do it too."],
        table: { head: ["Kind", "Fit"], rows: [["Chat", "35"], ["Reasoning", "20"], ["Sees images (VLM)", "11"], ["Small and on-device", "10"], ["Seven more kinds", "8 or fewer each"]] },
        callout: { kind: "idea", text: "What goes in and what comes out narrows hundreds of models to a few dozen before you read a single name." },
        changes: ["+ Plug: image", "+ Socket: text", "~ Fit today: 310 → 100"],
        metrics: { in: "image", out: "text", fit: { v: "100", tone: "amber" } },
        focus: ["shelf", "plug", "sock"],
        scene: (p) => { p.ents.shelf = shelf(lit({ chat: 35, reasoning: 20, vision: 11, small: 10, mod: 8, live: 7, image: 4, music: 2, video: 1, code: 1, rerank: 1 }), "100 fit");
          p.ents.plug = plug("image"); p.ents.sock = sock("text"); p.flows = io("image", "text"); return p; },
      },
      {
        short: "Swap", chapter: "how", title: "Swap them: text in, a picture out: 38 fit",
        body: ["Swap the two. Now the plug is <b>text</b> and the socket is <b>image</b>, and 38 models fit.", "35 of the 38 are <b>image makers</b>. The other three are one chat, one reasoning and one vision model that can also give back a picture."],
        table: { head: ["Kind", "Fit"], rows: [["Makes images", "35"], ["Chat", "1"], ["Reasoning", "1"], ["Sees images (VLM)", "1"]] },
        callout: { kind: "tip", text: "The kind is decided by the plug and the socket, not by the brand." },
        changes: ["~ Plug: image → text", "~ Socket: text → image", "~ Fit today: 100 → 38"],
        metrics: { in: "text", out: "image", fit: { v: "38", tone: "amber" } },
        focus: ["shelf", "plug", "sock"],
        scene: (p) => { p.ents.shelf = shelf(lit({ image: 35, chat: 1, reasoning: 1, vision: 1 }), "38 fit");
          p.ents.plug = plug("text"); p.ents.sock = sock("image"); p.flows = io("text", "image"); return p; },
      },
      {
        short: "Phone line", chapter: "technique", title: "One phone line, three kinds",
        body: ["Three phone jobs sound alike. <b>Write down what callers said</b>: a voice goes in, text comes out. <b>Read the opening hours aloud</b>: text in, a voice out.", "<b>Take orders in a spoken back-and-forth</b>: a voice in and a voice out, live. Three directions, so three kinds, and three sections of the shelf."],
        table: { head: ["Job", "In → out", "Kind, offered today"], rows: [["Write down callers", "voice → text", "Speech to text, 35"], ["Read the hours aloud", "text → voice", "Text to speech, 19"], ["Take orders, live", "voice ⇄ voice", "Live voice, 19"]] },
        callout: { kind: "warn", text: "Sounding alike is not working alike. Follow the arrows: which way do the voice and the text travel?" },
        metrics: { in: "voice, or text", out: "text, or voice", fit: "35, 19 and 19" },
        focus: ["phone", "stt", "notes", "tts", "hours", "live"],
        scene: (p) => { clear(p); p.ents.shelf = shelf(lit({ stt: true, tts: true, live: true })); p.ents.plug = plug(); p.ents.sock = sock(); p.flows = [];
          p.ents.phone = at(0, 19, { type: "phone", s: 1.6, label: "The phone line", screen: "green" });
          p.ents.stt = at(-11, 12, { type: "model", glyph: "hear", label: "Speech to text", tint: "green", s: 1.2 });
          p.ents.notes = at(-18, 23, { type: "doc", lines: 4, label: "Written note" });
          p.ents.tts = at(11, 12, { type: "model", glyph: "say", label: "Text to speech", tint: "amber", s: 1.2 });
          p.ents.hours = at(18, 23, { type: "doc", lines: 3, label: "Opening hours" });
          p.ents.live = at(0, 32, { type: "model", glyph: "talk", label: "Live voice", tint: "red", s: 1.2 });
          p.links.p1 = L("phone", "stt"); p.links.p2 = L("stt", "notes"); p.links.p3 = L("hours", "tts"); p.links.p4 = L("tts", "phone"); p.links.p5 = L("phone", "live", { heads: "both" });
          p.flows = [{ route: ["p1"], kind: "req", label: "voice", rate: 0.35, speed: 40, max: 2 }, { route: ["p2"], kind: "res", label: "text", rate: 0.35, speed: 40, max: 2 },
            { route: ["p3"], kind: "req", label: "text", rate: 0.35, speed: 40, max: 2 }, { route: ["p4"], kind: "res", label: "voice", rate: 0.35, speed: 40, max: 2 },
            { route: ["p5"], kind: "req", label: "voice", back: "res", backLabel: "voice", bounce: true, rate: 0.3, speed: 40, max: 2 }]; return p; },
      },
      {
        short: "Search", chapter: "technique", title: "Search: find by meaning, then put in order",
        body: ["<b>Find the right recipe in 400 old documents by meaning</b>. An embeddings model turns text into a list of numbers, so similar meanings sit close together. It writes nothing; it finds.", "<b>Put the best three of fifty results at the top</b>: a reranker re-orders the results so the most relevant come first. Both jobs are search, and they are two kinds."],
        table: { head: ["Job", "In → out", "Kind, offered today"], rows: [["Find by meaning", "text → numbers", "Embeddings, 31"], ["Best three of fifty", "text → text, re-ordered", "Rerankers, 9"]] },
        metrics: { in: "text", out: "numbers, or an order", fit: "31 and 9" },
        focus: ["docs", "emb", "results", "rerank", "best"],
        scene: (p) => { clear(p); p.ents.shelf = shelf(lit({ emb: true, rerank: true }));
          p.ents.docs = at(-17, 10, { type: "doc", pile: 3, lines: 4, s: 1.1, label: "400 old documents" });
          p.ents.emb = at(-8, 17, { type: "db", glyph: "find", label: "Embeddings", tint: "violet", s: 1.2 });
          p.ents.results = at(1, 24, { type: "cells", n: 50, cols: 10, s: 0.7, tint: "violet", label: "50 results" });
          p.ents.rerank = at(10, 31, { type: "model", glyph: "sort", label: "Reranker", tint: "teal", s: 1.2 });
          p.ents.best = at(19, 38, { type: "stack", n: 3, tint: "teal", s: 1.3, label: "The best three" });
          p.links.s1 = L("docs", "emb"); p.links.s2 = L("emb", "results"); p.links.s3 = L("results", "rerank"); p.links.s4 = L("rerank", "best");
          p.flows = [{ route: ["s1"], kind: "req", label: "text", rate: 0.35, speed: 40, max: 2 }, { route: ["s2"], kind: "res", label: "numbers", rate: 0.35, speed: 40, max: 2 },
            { route: ["s3"], kind: "req", label: "50", rate: 0.35, speed: 40, max: 2 }, { route: ["s4"], kind: "res", label: "best 3", rate: 0.35, speed: 40, max: 2 }]; return p; },
      },
      {
        short: "Same plug", chapter: "tradeoff", title: "Same plug, same socket, three kinds",
        body: ["Text in and text out fits three jobs that need different kinds. <b>Answer customers' written questions</b>: chat. <b>A tricky pricing problem, step by step</b>: reasoning, which thinks in steps first, so it is slower and dearer per answer.", "<b>Suggest replies on the shop's tablet with no internet</b>: a <b>small, on-device</b> model, small enough to run on the tablet itself."],
        table: { head: ["Job", "Kind", "Offered today"], rows: [["Written questions", "Chat", "44"], ["Pricing, step by step", "Reasoning", "30"], ["Tablet, no internet", "Small and on-device", "24"]] },
        callout: { kind: "idea", text: "When the plug and the socket match, ask one more question: how must the job be done?" },
        metrics: { in: "text", out: "text", fit: "44, 30 and 24" },
        focus: ["chat", "quick", "reason", "steps", "small", "tablet"],
        scene: (p) => { clear(p); p.ents.shelf = shelf(lit({ chat: true, reasoning: true, small: true })); p.ents.plug = plug("text"); p.ents.sock = sock("text");
          p.ents.chat = at(-17, 16, { type: "chip", glyph: "chat", label: "Chat", tint: "blue", s: 1.2 });
          p.ents.quick = at(-17, 26, { type: "timeline", unit: 2.4, segs: [{ w: 1, tint: "blue", text: "answer" }], label: "Answers at once" });
          p.ents.reason = at(0, 16, { type: "chip", glyph: "think", label: "Reasoning", tint: "violet", s: 1.2 });
          p.ents.steps = at(0, 27, { type: "timeline", unit: 2.4, segs: [think("think"), think("think"), think("think"), { w: 1, tint: "blue", text: "answer" }], label: "Thinks in steps first" });
          p.ents.small = at(17, 16, { type: "chip", glyph: "small", label: "Small, on-device", tint: "green", s: 0.85 });
          p.ents.tablet = at(17, 26, { type: "device", s: 1.1, label: "Shop tablet, no internet", screen: "green" });
          p.links.t1 = L("small", "tablet"); p.flows = io("text", "text").concat([{ route: ["t1"], kind: "res", label: "reply", rate: 0.35, speed: 30, max: 2 }]); return p; },
      },
      {
        short: "Two in a row", chapter: "insight", title: "Nothing fits? Put two in a row",
        body: ["Set the plug to <b>PDF</b> and the socket to <b>voice</b>: nothing offered today does exactly that, and the shelf goes dark.", "<b>Two models in a row</b> do it. One reads the PDF and gives back text; another reads that text aloud. Text is the usual middle step."],
        callout: { kind: "tip", text: "No exact fit? One model turns the input into text, a second turns the text into the output." },
        changes: ["~ Fit today: 0", "+ A model that reads the PDF", "+ A text-to-speech model after it"],
        metrics: { in: "PDF", out: "voice", fit: { v: "0", tone: "red" } },
        focus: ["pdf", "reader", "speaker", "line"],
        scene: (p) => { clear(p); p.ents.shelf = shelf(lit({}), "0 fit", "red"); p.ents.plug = plug("PDF"); p.ents.sock = sock("voice"); p.flows = [];
          p.ents.pdf = at(-15, 10, { type: "doc", lines: 5, s: 1.2, label: "PDF price list" });
          p.ents.reader = at(-5, 18, { type: "model", glyph: "read", label: "Reads the PDF", tint: "teal", s: 1.25 });
          p.ents.speaker = at(5, 26, { type: "model", glyph: "say", label: "Text to speech", tint: "amber", s: 1.25 });
          p.ents.line = at(15, 34, { type: "phone", s: 1.6, label: "Read aloud on the phone", screen: "amber" });
          p.links.c1 = L("pdf", "reader"); p.links.c2 = L("reader", "speaker"); p.links.c3 = L("speaker", "line");
          p.flows = [{ route: ["c1"], kind: "req", label: "PDF", rate: 0.35, speed: 40, max: 2 }, { route: ["c2"], kind: "res", label: "text", rate: 0.35, speed: 40, max: 2 }, { route: ["c3"], kind: "res", label: "voice", rate: 0.35, speed: 40, max: 2 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["Two questions sort any model: <b>what goes in</b> and <b>what comes out</b>.", "They cut the <b>310</b> offered today to <b>100</b> for a picture in and text out, and to <b>38</b> for text in and a picture out.", "Jobs that <b>sound alike</b> can need different kinds: listening, speaking and talking live are three.", "When the plug and the socket match, ask <b>how</b> the job must be done: chat, reasoning or small.", "No single model fits? Put <b>two in a row</b>, with text in the middle."],
        callout: { kind: "next", text: "The table above counts all 14 kinds. The job sorter and the plug-and-socket filter below let you try it yourself." },
        metrics: { in: "PDF", out: "voice", fit: "two in a row" },
        frame: "all",
        scene: (p) => { p.ents.shelf = shelf(lit("all")); return p; },
      },
    ],
  };
})();
