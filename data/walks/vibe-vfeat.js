/* Walkthrough on the Add AI tab: a smart calculator promises today's exchange rates, which the language model on its
   own cannot know. The verb in the request names the feature: search grounding keeps the promise. Extra features pile
   up as things to test and pay for, so start with the one the promise needs, and let it write the prompt's AI layer. */
(window.WALKS = window.WALKS || {})["vibe-vfeat"] = (function () {
  const user = { type: "person", x: -8, y: 12, label: "Your user", s: 1.3 };
  const app = (tag, tone) => ({ type: "device", x: -1, y: 5, s: 1.3, label: "Smart calculator", screen: "teal", tags: tag ? [{ text: tag, tone: tone || "green" }] : [] });
  const model = { type: "model", x: -12, y: 2, label: "The language model", glyph: "AI", tint: "violet", tags: [{ text: "knows only what it learnt", tone: "muted" }] };
  const search = (state) => Object.assign({ type: "block", x: -6, y: -6, label: "Search grounding", glyph: "web", tint: "teal", tags: [{ text: "today's facts", tone: "green" }] }, state ? { state } : {});
  const fast = { type: "block", x: 7, y: -1, label: "Fast responses", glyph: "fast", tint: "blue", s: 0.9, state: "dim", tags: [{ text: "worth adding later", tone: "muted" }] };
  /* the pile of features switched on: each one is another thing to test and pay for */
  const pile = (n, tone) => ({ type: "stack", x: 2, y: -12, n, max: 4, s: 1.3, tint: tone === "red" ? "amber" : "green", label: "To test and pay for", tags: [{ text: n === 1 ? "1 feature" : n + " features", tone: tone || "green" }] });
  const extra = (x, y, label, glyph) => ({ type: "block", x, y, label, glyph, tint: "rose", s: 0.85, tags: [{ text: "not needed", tone: "red" }] });
  const prompt = { type: "doc", x: 12, y: -6, s: 1.3, lines: 4, label: "Your prompt", tags: [{ text: "the AI layer", tone: "violet" }] };
  const L = (from, to, extra) => Object.assign({ from, to }, extra);
  const links = { u: L("user", "app"), m: L("app", "model") };
  return {
    title: "Find the verb, add one feature, keep the promise",
    summary: "A smart calculator promises today's exchange rates. Find the verb in the request, switch on the one AI feature that keeps the promise, resist the rest of the list, and let the choice write the \"does it need AI?\" layer of your prompt.",
    plain: "an app can do more than show buttons: it can read a photo, speak, listen, search the web, find places or make a video. Each of those is a separate AI feature, and each request needs the one that matches its verb. This walk takes a smart calculator that promises today's exchange rates, finds the one feature it cannot do without, shows why piling on extras is a mistake, and turns the choice into the AI layer of your prompt.",
    reallife: "Packing for a trip. The forecast says rain, so you pack the umbrella: that is the one thing this trip needs. Packing the snorkel, the skis and the tent as well, just in case, only makes the bag heavier to carry.",
    startby: "Press Next to see what the calculator can and cannot answer. Watch which feature lights up, and the pile of things to test and pay for. Arrow keys work too.",
    terms: [
      ["AI feature", "one thing the AI inside an app can do, such as read a photo or search the web"],
      ["promise", "the one thing an app says it will do for its users"],
      ["language model", "the AI that reads and writes text"],
      ["learnt", "what the model took in when it was built; it knows nothing newer"],
      ["exchange rate", "how much one currency is worth in another, which changes every day"],
      ["verb", "the doing word in a request, such as read, speak or find"],
      ["search grounding", "the AI looking up current information on the web before it answers"],
      ["image analysis", "the AI reading a picture: text on a receipt, numbers on a graph"],
      ["image editing", "the AI changing a photo when you describe the change"],
      ["speech generation", "turning text into a natural-sounding voice"],
      ["transcription", "turning recorded or live speech into written text"],
      ["maps grounding", "the AI using real map data: places, opening hours, routes"],
      ["video generation", "making a short video clip from a script or a description"],
      ["fast responses", "a small, quick model for instant replies, such as finishing a sentence as you type"],
      ["chatbot memory", "a conversation that remembers what was said earlier"],
      ["starter app", "a simple app idea you can build in about fifteen minutes and grow from"],
      ["test", "check that a feature really works before people use it"],
      ["prompt", "the instructions you type to the build tool"],
      ["AI layer", "the part of your prompt that says whether the app needs AI, and for what"],
      ["AI", "artificial intelligence: software that does tasks that normally need human judgement"],
    ],
    metrics: [{ k: "feat", label: "AI features on" }, { k: "promise", label: "The promise: today's rates" }],
    legend: [{ kind: "req", label: "a question" }, { kind: "res", label: "a good answer" }, { kind: "bad", label: "an out-of-date answer" }, { kind: "msg", label: "a web lookup" }],
    goals: [
      { text: "Why the model alone cannot know today's facts", step: 1 },
      { text: "How the verb in a request names the feature", step: 2 },
      { text: "All ten features, and when no extra feature is needed", step: 4 },
      { text: "Why one feature beats four at once", step: 6 },
      { text: "How the features you pick write the AI layer of your prompt", step: 7 },
    ],
    steps: [
      {
        short: "A promise", chapter: "problem", title: "A promise it cannot keep",
        body: ["The smart calculator promises a currency converter with <b>today's rates</b>. A user asks for today's rate, and the app asks the <b>language model</b>.", "But the model only knows what it learnt when it was built, and that is always <b>out of date</b>. With no AI feature switched on, the app cannot keep its promise."],
        metrics: { feat: 0, promise: { v: "not kept", tone: "red" } },
        scene: { ents: { user, app: app("promise: today's rates", "amber"), model }, links, flows: [{ route: ["u", "m"], kind: "req", label: "today's rate?", back: "bad", backLabel: "out of date", bounce: true, rate: 0.3, speed: 50 }] },
      },
      {
        short: "The verb", chapter: "concept", title: "Find the verb",
        body: ["Every request has a <b>verb</b>, and the verb names the feature: read a picture, change a picture, speak, listen, look up today's facts.", "Here the verb is <b>today's</b>: current information from the web. That is <b>search grounding</b>."],
        table: { head: ["The request", "The feature"], rows: [["Snap a receipt and fill in the amounts", "image analysis"], ["Remove the bin from this photo", "image editing"], ["Read the day's plan aloud", "speech generation"], ["Turn my voice notes into minutes", "transcription"], ["Discuss this week's news", "search grounding"]] },
        metrics: { feat: 0, promise: { v: "not kept", tone: "red" } },
        focus: ["user", "app", "model", "search"],
        scene: (p) => { p.ents.search = search("dim"); p.links.s = L("model", "search", { style: "dashed" }); return p; },
      },
      {
        short: "Search", chapter: "solution", title: "Switch on search grounding",
        body: ["Switch on <b>search grounding</b>. Now the model looks up current information on the web before it answers.", "Today's rate comes back and the promise is kept. <b>One feature</b> did it."],
        changes: ["+ Search grounding: on", "~ The answer: out of date → today's rate"],
        metrics: { feat: 1, promise: { v: "kept", tone: "green" } },
        focus: ["app", "model", "search", "pile"],
        scene: (p) => { p.ents.search = search(); p.links.s = L("model", "search"); p.ents.app = app("today's rates"); p.ents.pile = pile(1);
          p.flows = [{ route: ["u", "m"], kind: "req", label: "today's rate?", back: "res", backLabel: "today's rate", bounce: true, rate: 0.3, speed: 50 }, { route: ["s"], kind: "msg", label: "look it up", back: "res", bounce: true, rate: 0.35 }]; return p; },
      },
      {
        short: "Five more", chapter: "concept", title: "Five more verbs, ten features",
        body: ["Five more verbs complete the ten features: find a place, make a clip, answer instantly, remember, and plain text, which needs <b>no extra feature</b> at all.", "For this calculator, <b>fast responses</b> is worth adding later, so answers appear as the user types."],
        table: { head: ["The request", "The feature"], rows: [["Vegetarian places open now, a short walk away", "maps grounding"], ["Turn a product description into an advert clip", "video generation"], ["Finish the sentence as the user types", "fast responses"], ["Remember what was said five messages ago", "chatbot memory"], ["Sort comments into praise, complaints and questions", "the language model alone"]] },
        metrics: { feat: 1, promise: { v: "kept", tone: "green" } },
        focus: ["app", "fast", "pile", "search"],
        scene: (p) => { p.ents.fast = fast; p.links.f = L("app", "fast", { style: "dashed" }); p.flows = [{ route: ["u", "m"], kind: "req", back: "res", bounce: true, rate: 0.25, speed: 50 }]; return p; },
      },
      {
        short: "Too many", chapter: "problem", title: "The catalogue trap",
        body: ["The list is tempting, so you tick three more: <b>video generation</b>, <b>image editing</b> and <b>speech generation</b>. None of them helps convert money.", "Each extra feature is another thing to <b>test and pay for</b>. The pile is up to four, and the warning says: start with one, get it working, then add the next."],
        changes: ["+ Video generation", "+ Image editing", "+ Speech generation", "~ Features on: 1 → 4"],
        metrics: { feat: { v: 4, tone: "amber" }, promise: { v: "kept", tone: "green" } },
        focus: ["app", "e1", "e2", "e3", "pile"],
        scene: (p) => { p.ents.e1 = extra(1, 15, "Video generation", "clip"); p.ents.e2 = extra(8, 10, "Image editing", "edit"); p.ents.e3 = extra(14, 4, "Speech generation", "voice");
          for (const k of ["e1", "e2", "e3"]) p.links[k] = L("app", k); p.ents.pile = pile(4, "red"); p.ents.app = app("4 features at once", "amber");
          p.flows = [{ route: ["e1"], kind: "write", rate: 0.3 }, { route: ["e2"], kind: "write", rate: 0.3 }, { route: ["e3"], kind: "write", rate: 0.3 }]; return p; },
      },
      {
        short: "Start with one", chapter: "solution", title: "Start with the one feature the promise needs",
        body: ["Take the extras off. Keep <b>search grounding</b>, get it working, then add fast responses.", "Every starter app has a promise that hangs on <b>one feature</b>. Find that one first: two that suit the app beat seven that fight each other."],
        table: { head: ["Starter app", "Its promise", "Needs"], rows: [["Retro arcade game", "a talking announcer", "speech generation"], ["Productivity utility", "a to-do list you can speak to", "transcription"], ["Personal portfolio", "polished photos", "image editing"], ["Event countdown", "directions to the venue", "maps grounding"], ["Daily habit log", "a coach that remembers you", "chatbot memory"]] },
        changes: ["- Video generation, image editing, speech generation", "~ Features on: 4 → 1"],
        metrics: { feat: { v: 1, tone: "green" }, promise: { v: "kept", tone: "green" } },
        focus: ["app", "search", "pile", "fast"],
        scene: (p) => { for (const k of ["e1", "e2", "e3"]) { delete p.ents[k]; delete p.links[k]; } p.ents.pile = pile(1); p.ents.app = app("today's rates");
          p.flows = [{ route: ["u", "m"], kind: "req", back: "res", bounce: true, rate: 0.3, speed: 50 }, { route: ["s"], kind: "msg", back: "res", bounce: true, rate: 0.3 }]; return p; },
      },
      {
        short: "AI layer", chapter: "insight", title: "The choice writes your prompt's AI layer",
        body: ["The feature you picked becomes the <b>does it need AI?</b> layer of your prompt: <em>Use AI so that the app looks up current information first.</em>", "With no features at all, the layer still gets a line: <b>no AI needed</b> for the first version. Either way, the build tool has nothing to guess."],
        pair: [{ title: "With a feature", text: "\"Use AI so that the app looks up current information first.\"", tone: "green" }, { title: "With none", text: "\"No AI needed for the first version.\" Still the AI layer." }],
        metrics: { feat: { v: 1, tone: "green" }, promise: { v: "kept", tone: "green" } },
        focus: ["prompt", "model", "search", "app"],
        scene: (p) => { p.ents.prompt = prompt; p.links.p = L("search", "prompt", { style: "dashed" }); p.flows = [{ route: ["p"], kind: "write", label: "look it up first", rate: 0.3 }, { route: ["s"], kind: "msg", back: "res", bounce: true, rate: 0.25 }]; return p; },
      },
      {
        short: "Recap", chapter: "recap", title: "Recap",
        recap: ["The model alone knows only what it <b>learnt</b>: today's facts need <b>search grounding</b>.", "<b>Find the verb</b>: read a picture, change one, speak, listen, today's facts, places, a clip, instant, remember.", "Plain text needs <b>no extra feature</b>: the language model alone.", "Each extra feature is one more thing to <b>test and pay for</b>. Start with the one the promise needs.", "The features you pick write the <b>AI layer</b> of your prompt."],
        callout: { kind: "next", text: "The last tab puts the app online and checks it before a stranger gets the link." },
        metrics: { feat: { v: 1, tone: "green" }, promise: { v: "kept", tone: "green" } },
        frame: "all",
      },
    ],
  };
})();
