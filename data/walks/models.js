/* Walkthrough on the Start here tab: one bakery hands six jobs to six kinds of model.
   Every model named here is a current entry in data/models.json, as of 17 December 2026. */
(window.WALKS = window.WALKS || {}).models = (function () {
  const owner = { type: "person", x: -26, y: 0, label: "The bakery", tint: "sand" };
  const jobs = { type: "queue", x: -14, y: 0, label: "Six jobs", tint: "slate" };
  const chat = { type: "model", x: 4, y: -20, label: "Chat", glyph: "chat", tint: "blue", s: 0.85 };
  const vis = { type: "model", x: 4, y: -12, label: "Vision", glyph: "see", tint: "teal", s: 0.85 };
  const img = { type: "model", x: 4, y: -4, label: "Image", glyph: "draw", tint: "orange", s: 0.85 };
  const stt = { type: "model", x: 4, y: 4, label: "Speech to text", glyph: "hear", tint: "green", s: 0.85 };
  const tts = { type: "model", x: 4, y: 12, label: "Text to speech", glyph: "say", tint: "rose", s: 0.85 };
  const emb = { type: "db", x: 4, y: 20, label: "Embeddings", glyph: "find", tint: "violet", s: 0.85 };
  const cust = { type: "crowd", x: 22, y: 0, label: "Customers", tint: "sand", n: 4 };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const tag = (e, text, tone) => Object.assign({}, e, { tags: [{ text, tone }] });
  const board = (lines, title) => ({ type: "panel", x: -14, y: 0, dx: -150, dy: -150, title: title || "the jobs", lines });
  const ask = L("owner", "jobs", { style: "dashed" });
  const ALL = { chat, vis, img, stt, tts, emb };
  const scene = (lit, lines, title, kind) => {
    const ents = { owner, jobs, cust, sum: board(lines, title) }, links = { ask }, flows = [];
    Object.keys(ALL).forEach((k) => {
      const t = lit[k];
      ents[k] = t ? tag(ALL[k], t[0], t[1]) : ALL[k];
      if (t) { links["j" + k] = L("jobs", k); links["o" + k] = L(k, "cust"); flows.push({ route: ["j" + k, "o" + k], kind: kind || "req", rate: 0.5, speed: 70 }); }
    });
    return { ents, links, flows };
  };
  return {
    title: "One bakery, six jobs, six kinds of model",
    summary: "Hand six jobs at a small bakery to six kinds of AI model, chosen by what goes in and what comes out, using current models from the catalogue.",
    plain: "a small bakery wants help with six jobs: answering messages, typing up delivery notes, making product photos, writing down phone orders, a voice for the phone line, and finding old recipes. Each needs a different kind of model, because each takes in and gives out something different.",
    reallife: "Hiring for a shop. You would not ask the baker to fix the van, or the driver to decorate cakes. Each worker has a trade, and the skill is matching the job to the trade.",
    startby: "Press Next to hand the six jobs over one at a time, and watch the boxes above the scene. Arrow keys work too.",
    terms: [
      ["model", "a program that learned its job from examples, such as writing, drawing or listening"],
      ["chat model", "a model that reads and writes text"],
      ["vision model", "a model that also reads pictures and documents; also called a VLM"],
      ["VLM", "vision-language model: one that understands both pictures and words"],
      ["image model", "a model that draws or edits pictures from a description"],
      ["speech to text", "a model that writes down what was said"],
      ["text to speech", "a model that reads text aloud in a natural voice"],
      ["embedding", "a list of numbers standing for the meaning of a text, so similar meanings sit close together"],
      ["moderation", "checking text or pictures for harmful content"],
      ["PDF", "a document file that keeps its page layout"],
    ],
    metrics: [{ k: "job", label: "The job" }, { k: "in", label: "Goes in" }, { k: "out", label: "Comes out" }, { k: "who", label: "A current model" }],
    legend: [{ kind: "req", label: "a job handed over and done" }, { kind: "bad", label: "a job given to the wrong kind" }],
    goals: [
      { text: "Why one business needs several kinds of model", step: 2 },
      { text: "How to pick the kind by what goes in and comes out", step: 5 },
      { text: "What an embedding model does without writing anything", step: 7 },
      { text: "Why a guard model sits on top", step: 8 },
    ],
    steps: [
      {
        short: "Six jobs", chapter: "problem", title: "“Use AI” is six different requests",
        body: ["The owner of a small bakery wants help with six jobs that eat the week.", "Answer customers' messages. Type up photographed delivery notes. Make product photos for the website. Write down phone orders. Give the phone line a voice. Find old recipes in 400 documents."],
        callout: { kind: "idea", text: "Before naming any model, ask two questions of each job: what goes in, and what must come out." },
        metrics: { job: "six, unsorted", in: null, out: null, who: null },
        scene: { ents: { owner, jobs: tag(jobs, "6 jobs waiting", "amber"), sum: board(["1  answer messages", "2  type up delivery notes", "3  make product photos", "4  write down phone orders", "5  a voice for the phone", "6  find old recipes"], "the six jobs") }, links: { ask }, flows: [] },
      },
      {
        short: "Chat", chapter: "technique", title: "Job 1: messages in, replies out, a chat model",
        body: ["Customers write in about delivery, allergens and orders. Text goes in and text comes out, which is a chat model's trade.", "Claude Sonnet 5.5 is one current choice: it reads up to 1M tokens at once and writes up to 128K, far more than a customer message needs."],
        callout: { kind: "tip", text: "For short messages the smallest sibling in a family often does as well, faster and cheaper." },
        changes: ["+ Messages answered by a chat model"],
        metrics: { job: "answer messages", in: "text", out: "text", who: "Claude Sonnet 5.5" },
        scene: scene({ chat: ["messages", "blue"] }, ["job 1  text in, text out", "kind   chat", "e.g.   Claude Sonnet 5.5"], "job 1"),
      },
      {
        short: "Vision", chapter: "technique", title: "Job 2: a photo in, typed text out, a vision model",
        body: ["The driver photographs each delivery note. A picture goes in and typed text comes out, so the model must read images: a vision model, or VLM.", "OCR 4.1 from Mistral AI reads scanned pages and PDF files and turns them into clean, structured text."],
        changes: ["+ Delivery notes typed up from photos"],
        metrics: { job: "type up notes", in: "image, PDF", out: "text", who: "OCR 4.1" },
        scene: scene({ chat: ["messages", "green"], vis: ["delivery notes", "blue"] }, ["job 2  picture in, text out", "kind   vision (VLM)", "e.g.   OCR 4.1"], "job 2"),
      },
      {
        short: "Image", chapter: "technique", title: "Job 3: a description in, a picture out, an image model",
        body: ["The website needs a photo of a lemon cake on a marble table. Words go in and a picture comes out: an image model.", "GPT-Image-2.6 Sunburst from OpenAI makes and edits detailed pictures from a written description."],
        callout: { kind: "warn", text: "A chat model can describe a picture beautifully and cannot draw one. Same company, different trade." },
        changes: ["+ Product photos made from descriptions"],
        metrics: { job: "product photos", in: "text", out: "image", who: "GPT-Image-2.6 Sunburst" },
        scene: scene({ chat: ["messages", "green"], vis: ["delivery notes", "green"], img: ["product photos", "blue"] }, ["job 3  words in, picture out", "kind   image", "e.g.   GPT-Image-2.6 Sunburst"], "job 3"),
      },
      {
        short: "Listen", chapter: "technique", title: "Job 4: a recording in, text out, speech to text",
        body: ["Phone orders arrive as voicemails. A recording goes in and written text comes out: a speech-to-text model.", "Scribe v3 from ElevenLabs writes down recordings in more than 90 languages and labels up to 32 speakers."],
        changes: ["+ Phone orders written down"],
        metrics: { job: "write down orders", in: "audio", out: "text", who: "Scribe v3" },
        scene: scene({ chat: ["messages", "green"], vis: ["notes", "green"], img: ["photos", "green"], stt: ["phone orders", "blue"] }, ["job 4  sound in, text out", "kind   speech to text", "e.g.   Scribe v3"], "job 4"),
      },
      {
        short: "Speak", chapter: "technique", title: "Job 5: text in, a voice out, text to speech",
        body: ["The phone line should read out opening hours and today's specials. Text goes in and a voice comes out: the reverse of job 4.", "Eleven v4 from ElevenLabs reads text aloud with emotion in more than 90 languages."],
        callout: { kind: "idea", text: "Jobs 4 and 5 are mirror images. Listening and speaking are separate trades, usually separate models." },
        changes: ["+ A natural voice on the phone line"],
        metrics: { job: "phone voice", in: "text", out: "audio", who: "Eleven v4" },
        scene: scene({ chat: ["messages", "green"], vis: ["notes", "green"], img: ["photos", "green"], stt: ["orders", "green"], tts: ["phone voice", "blue"] }, ["job 5  text in, voice out", "kind   text to speech", "e.g.   Eleven v4"], "job 5"),
      },
      {
        short: "Find", chapter: "technique", title: "Job 6: documents in, numbers out, an embedding model",
        body: ["400 old recipe documents, and a baker who asks for “that rye loaf with caraway Nan made”. No document contains those words.", "An embedding model turns each document and each question into a list of numbers, so things that mean the same sit close together. Gemini Embedding 2 from Google does it for text, pictures, sound and PDFs. It writes nothing: it finds."],
        callout: { kind: "tip", text: "This is the first half of almost every system that answers from your own documents: find with embeddings, then let a chat model write the answer." },
        changes: ["+ Recipes found by meaning, not exact words"],
        metrics: { job: "find recipes", in: "text, PDF", out: { v: "numbers", tone: "violet" }, who: "Gemini Embedding 2" },
        scene: scene({ chat: ["messages", "green"], vis: ["notes", "green"], img: ["photos", "green"], stt: ["orders", "green"], tts: ["voice", "green"], emb: ["recipe search", "blue"] }, ["job 6  text in, numbers out", "kind   embeddings", "e.g.   Gemini Embedding 2"], "job 6"),
      },
      {
        short: "Guard", chapter: "insight", title: "One more: a guard on everything customers see",
        body: ["Reviews and messages from the public go on the website. A moderation model checks text and pictures for harmful content before they appear.", "omni-moderation from OpenAI flags text or images that may be harmful, and it is free."],
        callout: { kind: "warn", text: "A guard is cheap insurance. It does not replace the chat model's own care; it catches what slips through." },
        changes: ["+ A moderation check before anything goes public"],
        metrics: { job: "check content", in: "text, image", out: "a flag", who: "omni-moderation" },
        scene: scene({ chat: ["messages", "green"], vis: ["notes", "green"], img: ["photos", "green"], stt: ["orders", "green"], tts: ["voice", "green"], emb: ["search", "green"] }, ["guard  text in, a flag out", "kind   moderation", "e.g.   omni-moderation"], "the guard"),
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["One business, <b>six kinds</b> of model: chat, vision, image, speech to text, text to speech, embeddings, plus a <b>guard</b>.", "Pick the kind by <b>what goes in</b> and <b>what comes out</b>, then pick a model.", "<b>Embeddings</b> write nothing: they turn meaning into numbers so search can find it.", "Each model named here is <b>current</b> today; the Lifecycle tab shows that will change."],
        callout: { kind: "next", text: "The Kinds tab sorts every kind by what goes in and comes out; the Catalogue tab lists every model of each kind." },
        metrics: { job: "all six, and a guard", in: "text, picture, sound", out: "text, picture, voice, numbers", who: "six current models" },
      },
    ],
    page: "models", pane: "mstart",
  };
})();
