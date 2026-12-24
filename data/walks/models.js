/* Walkthrough on the Start here tab: one bakery hands six jobs to six kinds of model.
   Every model named here is a current entry in data/models.json, as of 17 December 2026.
   The six kinds stand in a ring round the bakery's job board; each job turns the colour of the kind that takes it. */
(window.WALKS = window.WALKS || {}).models = (function () {
  /* place things by where they sit on screen: a = across (left to right), d = down (back to front) */
  const at = (a, d, e) => Object.assign({ x: (a + d) / 2, y: (d - a) / 2 }, e);
  const WAIT = "paper";
  const KIND = {
    chat: { pos: [-8, -16], label: "Chat", glyph: "chat", tint: "blue", model: "Claude Sonnet 5.5", in: "message", out: "reply" },
    vis: { pos: [8, -16], label: "Vision", glyph: "see", tint: "teal", model: "OCR 4.1", in: "photo", out: "text" },
    img: { pos: [16, 0], label: "Image", glyph: "draw", tint: "orange", model: "GPT-Image-2.6 Sunburst", in: "words", out: "picture" },
    stt: { pos: [8, 16], label: "Speech to text", glyph: "hear", tint: "green", model: "Scribe v3", in: "voicemail", out: "text" },
    tts: { pos: [-8, 16], label: "Text to speech", glyph: "say", tint: "rose", model: "Eleven v4", in: "text", out: "voice" },
    emb: { pos: [-16, 0], label: "Embeddings", glyph: "find", tint: "violet", model: "Gemini Embedding 2", in: "recipe", out: "numbers" },
  };
  const ORDER = ["chat", "vis", "img", "stt", "tts", "emb"];
  const chipOf = (k) => { const c = KIND[k]; return at(c.pos[0], c.pos[1], { type: "chip", glyph: c.glyph, label: c.label, tint: c.tint, s: 1.2, tags: [{ text: c.model, tone: "muted" }] }); };
  /* the job board: six numbered jobs, white while waiting, then the colour of the kind that took each one */
  const board = (done) => at(0, 0, { type: "cells", n: 6, cols: 3, s: 1.6, label: "The bakery's six jobs", glyphs: ["1", "2", "3", "4", "5", "6"],
    fill: ORDER.map((k, i) => (i < done ? KIND[k].tint : WAIT)) });
  const pub = at(-13, 32, { type: "crowd", n: 3, label: "The public" });
  const guard = at(0, 32, { type: "chip", glyph: "check", label: "Moderation", tint: "red", s: 1.1, tags: [{ text: "omni-moderation", tone: "muted" }] });
  const site = at(13, 32, { type: "device", screen: "orange", label: "The website" });
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const job = (k, labels) => ({ route: ["l" + k], kind: "req", label: labels ? KIND[k].in : undefined, bounce: true, back: "res", backLabel: labels ? KIND[k].out : undefined, rate: labels ? 0.45 : 0.25, speed: 55, max: 2 });
  /* hand over the first n jobs: their kinds stand in the ring, linked to the board; only the newest one moves */
  const hand = (n) => (p) => {
    p.ents.board = board(n);
    p.links = Object.assign({}, p.links);
    ORDER.slice(0, n).forEach((k) => { p.ents[k] = chipOf(k); p.links["l" + k] = L("board", k); });
    p.flows = [job(ORDER[n - 1], true)];
    return p;
  };
  return {
    title: "One bakery, six jobs, six kinds of model",
    summary: "Hand six jobs at a small bakery to six kinds of AI model, chosen by what goes in and what comes out, using current models from the catalogue.",
    plain: "a small bakery wants help with six jobs: answering messages, typing up delivery notes, making product photos, writing down phone orders, a voice for the phone line, and finding old recipes. Each needs a different kind of model, because each takes in and gives out something different.",
    reallife: "Hiring for a shop. You would not ask the baker to fix the van, or the driver to decorate cakes. Each worker has a trade, and the skill is matching the job to the trade.",
    startby: "Press Next to hand the six jobs over one at a time, and watch each job take the colour of the kind that does it. Arrow keys work too.",
    terms: [
      ["model", "a program that learned its job from examples, such as writing, drawing or listening"],
      ["chat model", "a model that reads and writes text"],
      ["vision model", "a model that also reads pictures and documents; also called a VLM"],
      ["VLM", "vision-language model: one that understands both pictures and words"],
      ["OCR", "optical character recognition: reading the text inside a picture or scan"],
      ["image model", "a model that draws or edits pictures from a description"],
      ["speech to text", "a model that writes down what was said"],
      ["text to speech", "a model that reads text aloud in a natural voice"],
      ["embedding", "a list of numbers standing for the meaning of a text, so similar meanings sit close together"],
      ["moderation", "checking text or pictures for harmful content"],
      ["flag", "a mark that says a piece of content may be harmful and needs a look"],
      ["token", "a piece of text about three quarters of a word"],
      ["M, K", "million and thousand, as in 1M tokens or 128K tokens"],
      ["PDF", "a document file that keeps its page layout"],
    ],
    metrics: [{ k: "jobs", label: "Jobs handed over" }, { k: "kinds", label: "Kinds of model" }],
    legend: [{ kind: "req", label: "what goes in" }, { kind: "res", label: "what comes out" }, { kind: "bad", label: "harmful content, stopped" }],
    goals: [
      { text: "Why one business needs several kinds of model", step: 2 },
      { text: "How to pick the kind by what goes in and comes out", step: 5 },
      { text: "What an embedding model does without writing anything", step: 7 },
      { text: "Why a guard model sits on top", step: 8 },
    ],
    steps: [
      {
        short: "Six jobs", chapter: "problem", title: "“Use AI” is six different requests",
        body: ["The owner of a small bakery wants help with <b>six jobs</b> that eat the week.", "Answer customers' messages. Type up photographed delivery notes. Make product photos for the website. Write down phone orders. Give the phone line a voice. Find old recipes in 400 documents."],
        callout: { kind: "idea", text: "Before naming any model, ask two questions of each job: what goes in, and what must come out." },
        metrics: { jobs: { v: "0 of 6", tone: "amber" }, kinds: 0 },
        focus: ["board"],
        scene: (p) => { p.ents = { board: Object.assign(board(0), { tags: [{ text: "6 jobs waiting", tone: "amber" }] }) }; p.links = {}; p.flows = []; return p; },
      },
      {
        short: "Chat", chapter: "technique", title: "Job 1: messages in, replies out, a chat model",
        body: ["Customers write in about delivery, allergens and orders. <b>Text goes in and text comes out</b>, which is a chat model's trade.", "<b>Claude Sonnet 5.5</b> is one current choice: it reads up to 1M tokens at once and writes up to 128K, far more than a customer message needs."],
        table: { head: ["Job 1", "Claude Sonnet 5.5"], rows: [["Goes in", "text: a customer's message"], ["Comes out", "text: a reply"], ["Reads at once", "up to 1M tokens"], ["Writes up to", "128K tokens"]] },
        callout: { kind: "tip", text: "For short messages the smallest sibling in a family often does as well, faster and cheaper." },
        changes: ["+ Messages answered by a chat model"],
        metrics: { jobs: "1 of 6", kinds: 1 },
        focus: ["board", "chat"],
        scene: hand(1),
      },
      {
        short: "Vision", chapter: "technique", title: "Job 2: a photo in, typed text out, a vision model",
        body: ["The driver photographs each delivery note. <b>A picture goes in and typed text comes out</b>, so the model must read images: a <b>vision model</b>, or VLM.", "<b>OCR 4.1</b> from Mistral AI reads scanned pages and PDF files and turns them into clean, structured text."],
        table: { head: ["Job 2", "OCR 4.1"], rows: [["Goes in", "an image: a photo of the note"], ["Comes out", "clean, structured text"], ["Also reads", "scanned pages and PDF files"]] },
        changes: ["+ Delivery notes typed up from photos"],
        metrics: { jobs: "2 of 6", kinds: 2 },
        focus: ["board", "vis"],
        scene: hand(2),
      },
      {
        short: "Image", chapter: "technique", title: "Job 3: a description in, a picture out, an image model",
        body: ["The website needs a photo of a lemon cake on a marble table. <b>Words go in and a picture comes out</b>: an <b>image model</b>.", "<b>GPT-Image-2.6 Sunburst</b> from OpenAI makes and edits detailed pictures from a written description."],
        table: { head: ["Job 3", "GPT-Image-2.6 Sunburst"], rows: [["Goes in", "text: a written description"], ["Comes out", "an image"], ["Can also", "edit a picture"]] },
        callout: { kind: "warn", text: "A chat model can describe a picture beautifully and cannot draw one. Same company, different trade." },
        changes: ["+ Product photos made from descriptions"],
        metrics: { jobs: "3 of 6", kinds: 3 },
        focus: ["board", "img"],
        scene: hand(3),
      },
      {
        short: "Listen", chapter: "technique", title: "Job 4: a recording in, text out, speech to text",
        body: ["Phone orders arrive as voicemails. <b>A recording goes in and written text comes out</b>: a <b>speech-to-text</b> model.", "<b>Scribe v3</b> from ElevenLabs writes down recordings in more than 90 languages and labels up to 32 speakers."],
        table: { head: ["Job 4", "Scribe v3"], rows: [["Goes in", "audio: a voicemail"], ["Comes out", "text: the order"], ["Languages", "more than 90"], ["Speakers it labels", "up to 32"]] },
        changes: ["+ Phone orders written down"],
        metrics: { jobs: "4 of 6", kinds: 4 },
        focus: ["board", "stt"],
        scene: hand(4),
      },
      {
        short: "Speak", chapter: "technique", title: "Job 5: text in, a voice out, text to speech",
        body: ["The phone line should read out opening hours and today's specials. <b>Text goes in and a voice comes out</b>: the reverse of job 4.", "<b>Eleven v4</b> from ElevenLabs reads text aloud with emotion in more than 90 languages."],
        table: { head: ["Job 5", "Eleven v4"], rows: [["Goes in", "text: hours and specials"], ["Comes out", "audio: a natural voice"], ["Languages", "more than 90"]] },
        callout: { kind: "idea", text: "Jobs 4 and 5 are mirror images. Listening and speaking are separate trades, usually separate models." },
        changes: ["+ A natural voice on the phone line"],
        metrics: { jobs: "5 of 6", kinds: 5 },
        focus: ["board", "tts", "stt"],
        scene: hand(5),
      },
      {
        short: "Find", chapter: "technique", title: "Job 6: documents in, numbers out, an embedding model",
        body: ["400 old recipe documents, and a baker who asks for “that rye loaf with caraway Nan made”. No document contains those words.", "An <b>embedding model</b> turns each document and each question into a <b>list of numbers</b>, so things that mean the same sit close together. Gemini Embedding 2 from Google does it for text, pictures, sound and PDFs. It writes nothing: <b>it finds</b>."],
        table: { head: ["Job 6", "Gemini Embedding 2"], rows: [["Goes in", "400 recipes, and the question"], ["Comes out", "a list of numbers for each"], ["Also reads", "pictures, sound and PDFs"]] },
        callout: { kind: "tip", text: "This is the first half of almost every system that answers from your own documents: find with embeddings, then let a chat model write the answer." },
        changes: ["+ Recipes found by meaning, not exact words"],
        metrics: { jobs: { v: "6 of 6", tone: "green" }, kinds: 6 },
        focus: ["board", "emb"],
        scene: hand(6),
      },
      {
        short: "Guard", chapter: "insight", title: "One more: a guard on everything customers see",
        body: ["Reviews and messages from <b>the public</b> go on the website. A <b>moderation model</b> checks text and pictures for harmful content before they appear.", "omni-moderation from OpenAI <b>flags</b> text or images that may be harmful, and it is free."],
        table: { head: ["The guard", "omni-moderation"], rows: [["Goes in", "text or an image"], ["Comes out", "a flag: may be harmful"], ["Price", "free"]] },
        callout: { kind: "warn", text: "A guard is cheap insurance. It does not replace the chat model's own care; it catches what slips through." },
        changes: ["+ A moderation check before anything goes public"],
        metrics: { jobs: "6 of 6", kinds: { v: "6 + a guard", tone: "green" } },
        focus: ["pub", "guard", "site"],
        scene: (p) => { Object.assign(p.ents, { pub, guard, site }); p.links = Object.assign({}, p.links, { pg: L("pub", "guard"), gs: L("guard", "site") });
          p.flows = [{ route: ["pg", "gs"], kind: "req", label: "review", rate: 0.45, speed: 55, max: 2 }, { route: ["pg", "gs"], kind: "bad", label: "harmful", fail: 0.5, rate: 0.22, speed: 55, max: 1 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["One business, <b>six kinds</b> of model: chat, vision, image, speech to text, text to speech, embeddings, plus a <b>guard</b>.", "Pick the kind by <b>what goes in</b> and <b>what comes out</b>, then pick a model.", "<b>Embeddings</b> write nothing: they turn meaning into numbers so search can find it.", "Each model named here is <b>current</b> today; the Lifecycle tab shows that will change."],
        callout: { kind: "next", text: "The Kinds tab sorts every kind by what goes in and comes out; the Catalogue tab lists every model of each kind." },
        metrics: { jobs: "6 of 6", kinds: "6 + a guard" },
        frame: "all",
        scene: (p) => { p.flows = ORDER.map((k) => job(k, false)).concat([{ route: ["pg", "gs"], kind: "req", rate: 0.35, speed: 55, max: 2 }]); return p; },
      },
    ],
    page: "models", pane: "mstart",
  };
})();
